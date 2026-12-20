import { resolveLight } from './lights.js';

/**
 * Camera-in-set probe (ported from Master cam_check.ts):
 * Checks camera center + 6 axial points at `probeRadius` (default 6 cm) against `obstacleFn(x, y, z, frame)`.
 */
export function checkCameraClearance(camPosFn, obstacleFn, totalFrames, opts = {}) {
  const { probeRadius = 0.06, aerialY = 4.0 } = opts;
  const offsets = [
    [0, 0, 0],
    [probeRadius, 0, 0], [-probeRadius, 0, 0],
    [0, probeRadius, 0], [0, -probeRadius, 0],
    [0, 0, probeRadius], [0, 0, -probeRadius],
  ];
  const badFrames = [];
  for (let f = 0; f < totalFrames; f++) {
    const p = camPosFn(f);
    if (!p || p[1] > aerialY) continue;
    const hit = offsets.some(([dx, dy, dz]) => obstacleFn(p[0] + dx, p[1] + dy, p[2] + dz, f));
    if (hit) {
      badFrames.push({ f, at: p.map((v) => Number(v.toFixed(3))) });
    }
  }
  return {
    totalFrames,
    hitCount: badFrames.length,
    clean: badFrames.length === 0,
    badFrames,
  };
}

/**
 * Actor floor-grounding & 3-tier silhouette clearance check (ported from Master overlap_check.example.ts).
 */
export function checkActorBoundsClearance(actorSampleFn, floorFn, obstacleFn, totalFrames, opts = {}) {
  const { footTol = 0.012 } = opts;
  const tiers = [
    [0.018, 0.44, 0.12],
    [0.44, 1.16, 0.17],
    [1.16, 1.78, 0.19],
  ];
  const lateralSteps = [-1, -0.5, 0, 0.5, 1];
  const issues = [];

  for (let f = 0; f < totalFrames; f++) {
    const actors = actorSampleFn(f) || [];
    for (const a of actors) {
      const [x, y, z] = a.pos;
      const floorY = floorFn(x, z, f);
      if (!a.air && (floorY === undefined || floorY === null || Math.abs(y - floorY) > footTol)) {
        issues.push({ f, id: a.id, kind: 'unsupported_feet', y, floorY });
      }
      if (a.air && floorY !== undefined && floorY !== null && floorY > y + 0.02) {
        issues.push({ f, id: a.id, kind: 'under_floor', y, floorY });
      }
      if (a.lying) continue;
      const yaw = a.yaw ?? 0;
      const dx = Math.cos(yaw);
      const dz = -Math.sin(yaw);
      for (const [lo, hi, halfW] of tiers) {
        let hitTier = false;
        for (const s of lateralSteps) {
          const px = x + s * halfW * dx;
          const pz = z + s * halfW * dz;
          const midY = y + (lo + hi) * 0.5;
          if (obstacleFn(px, midY, pz, f)) {
            issues.push({ f, id: a.id, kind: 'body_clip', at: [px, midY, pz] });
            hitTier = true;
            break;
          }
        }
        if (hitTier) break;
      }
    }
  }
  return {
    totalFrames,
    hitCount: issues.length,
    clean: issues.length === 0,
    issues,
  };
}

/**
 * Combines js-studio LIGHT_PRESETS with Master LIGHT.md violet-shadow, rim, bloom & qa_gates L* targets.
 */
export function getLightEnvelope(key = 'Indoor warm') {
  const preset = resolveLight(key);
  const name = preset.name;
  let rimStrength = 1.0;
  let bloomMax = 0.25;
  let qaMood = 'auto';
  let lStarRange = [34, 64];

  if (name === 'Midday' || name === 'Overcast' || name === 'Hospital') {
    rimStrength = 0.0; // Master LIGHT.md rule: never put bright rim under overhead/daylight sun
    bloomMax = 0.14;
    qaMood = 'bright';
    lStarRange = [40, 64];
  } else if (name === 'Morning' || name === 'Golden hour' || name === 'Historical') {
    rimStrength = 0.6;
    bloomMax = 0.35;
    qaMood = 'auto';
  } else if (name === 'Indoor warm' || name === 'Industrial') {
    rimStrength = 2.5;
    bloomMax = 0.42;
    qaMood = 'interior';
    lStarRange = [32, 58];
  } else if (name === 'Night street' || name === 'Dramatic') {
    rimStrength = 3.0;
    bloomMax = 0.42;
    qaMood = 'night';
    lStarRange = [12, 40];
  }

  return {
    ...preset,
    violetShadowHex: '#1A0E38',
    contactPoolOpacity: 0.6,
    rimStrength,
    bloomMax,
    qaMood,
    lStarRange,
    dofApertureRange: [8, 18],
  };
}
