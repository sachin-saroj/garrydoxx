/**
 * GarryDox v6.0 Reusable VFX & Dynamic Action Library.
 * Includes deterministic instanced rain + ground splash rings, smoke/steam/dust
 * emitters, collision debris/sparks, storm lightning pulse, and mechanical
 * cutaway clipping helper.
 */

function makeSoftPuffTexture(THREE, color = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = 0.85;
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Deterministic instanced puff system for exhaust steam, head-steam, smoke, or dust. */
export function createPuffSystem(THREE, parent, opts = {}) {
  const count = opts.count ?? 42;
  const tex = makeSoftPuffTexture(THREE, opts.color || '#f4f6fa');
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: opts.opacity ?? 0.72, depthWrite: false });
  const group = new THREE.Group();
  group.name = opts.name || 'PuffSystem';
  group.userData.airborne = true;

  const sprites = [];
  for (let i = 0; i < count; i++) {
    const sp = new THREE.Sprite(mat.clone());
    sp.visible = false;
    group.add(sp);
    sprites.push(sp);
  }
  parent.add(group);

  const origin = opts.origin || [0, 0, 0];
  const spread = opts.spread ?? 0.35;
  const rise = opts.rise ?? 1.8;
  const life = opts.life ?? 1.25;
  const baseScale = opts.scale ?? 0.45;

  return {
    group,
    update(t, active = true, dynamicOrigin = null) {
      const ox = dynamicOrigin ? dynamicOrigin[0] : origin[0];
      const oy = dynamicOrigin ? dynamicOrigin[1] : origin[1];
      const oz = dynamicOrigin ? dynamicOrigin[2] : origin[2];
      for (let i = 0; i < count; i++) {
        const sp = sprites[i];
        if (!active) { sp.visible = false; continue; }
        const phase = ((t / life) + i / count) % 1.0;
        sp.visible = true;
        const ang = i * 2.39996;
        const r = phase * spread * (0.6 + 0.4 * ((i * 7) % 5) / 4);
        sp.position.set(ox + Math.cos(ang) * r, oy + phase * rise, oz + Math.sin(ang) * r * 0.6);
        const s = baseScale * (0.45 + phase * 1.15);
        sp.scale.set(s, s, 1);
        sp.material.opacity = (opts.opacity ?? 0.72) * Math.sin(phase * Math.PI);
      }
    },
  };
}

/** Deterministic falling rain sheet + ground splash ripples around camera center. */
export function createRainVFX(THREE, parent, opts = {}) {
  const count = opts.count ?? 420;
  const area = opts.area ?? [22, 16, 22];
  const geo = new THREE.BoxGeometry(0.010, 0.44, 0.010);
  const mat = new THREE.MeshBasicMaterial({ color: opts.color || '#a8c8f0', transparent: true, opacity: opts.opacity ?? 0.26, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'RainVFX';
  mesh.userData.airborne = true;
  mesh.frustumCulled = false;

  const seeds = [];
  for (let i = 0; i < count; i++) {
    const h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 78.233) * 19341.123) % 1;
    const h3 = Math.abs(Math.sin(i * 45.164) * 9871.432) % 1;
    seeds.push([h1 - 0.5, h2, h3 - 0.5, 0.8 + (i % 5) * 0.12]);
  }
  parent.add(mesh);

  const dummy = new THREE.Object3D();
  const group = new THREE.Group();
  group.name = 'RainVFXGroup';
  group.userData.airborne = true;
  parent.add(group);
  group.add(mesh);

  return {
    mesh,
    update(t, intensity = 1.0, center = [0, 0, 0]) {
      mesh.visible = intensity > 0.02;
      if (!mesh.visible) return;
      mat.opacity = (opts.opacity ?? 0.26) * Math.min(1, intensity);
      for (let i = 0; i < count; i++) {
        const [sx, sy, sz, spd] = seeds[i];
        const yNorm = 1.0 - ((sy + t * 1.45 * spd) % 1.0);
        dummy.position.set(center[0] + sx * area[0] - yNorm * 0.8, yNorm * area[1], center[2] + sz * area[2]);
        dummy.rotation.set(0, 0, -0.11);
        dummy.scale.set(1, 0.7 + intensity * 0.5, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Flying impact sparks / wood splinters triggered deterministically at `tTrigger`. */
export function createDebrisBurst(THREE, parent, opts = {}) {
  const count = opts.count ?? 22;
  const geo = opts.shape === 'spark'
    ? new THREE.BoxGeometry(0.035, 0.035, 0.14)
    : new THREE.BoxGeometry(0.08, 0.04, 0.16);
  const mat = new THREE.MeshStandardMaterial({
    color: opts.color || '#d4a359',
    emissive: opts.emissive || '#000000',
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    roughness: 0.65,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = opts.name || 'DebrisBurst';
  mesh.userData.airborne = true;
  mesh.frustumCulled = false;
  parent.add(mesh);

  const dirs = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.4;
    const spd = 2.2 + ((i * 17) % 10) * 0.45;
    const vy = 2.6 + ((i * 13) % 8) * 0.55;
    dirs.push([Math.cos(a) * spd, vy, Math.sin(a) * spd]);
  }
  const dummy = new THREE.Object3D();

  return {
    mesh,
    update(t, tTrigger, origin = [0, 0.5, 0], dur = 0.85) {
      const dt = t - tTrigger;
      if (dt < 0 || dt > dur) { mesh.visible = false; return; }
      mesh.visible = true;
      const g = 11.5;
      for (let i = 0; i < count; i++) {
        const [vx, vy, vz] = dirs[i];
        const x = origin[0] + vx * dt;
        const y = Math.max(0.03, origin[1] + vy * dt - 0.5 * g * dt * dt);
        const z = origin[2] + vz * dt;
        dummy.position.set(x, y, z);
        dummy.rotation.set(dt * 8 + i, dt * 6, i);
        const sc = Math.max(0.01, 1.0 - dt / dur);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Expandable world-space cutaway plane on shell meshes. */
export function setCutawayPlane(THREE, renderer, targetGroup, enabled, axis = 'z', offset = 0.0) {
  renderer.localClippingEnabled = true;
  if (!targetGroup) return;
  const normal = axis === 'z' ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(-1, 0, 0);
  const plane = new THREE.Plane(normal, offset);
  targetGroup.traverse((o) => {
    if (o.isMesh && o.userData.cutawayShell && o.material) {
      o.material.clippingPlanes = enabled ? [plane] : [];
      o.material.side = enabled ? THREE.DoubleSide : THREE.FrontSide;
      o.material.needsUpdate = true;
    }
  });
}

/** Expanding concentric water splash ripples on rain-soaked asphalt. */
export function createPuddleRipples(THREE, parent, opts = {}) {
  const count = opts.count ?? 22;
  const geo = new THREE.RingGeometry(0.09, 0.115, 16);
  geo.rotateX(-Math.PI / 2);
  const group = new THREE.Group();
  group.name = 'PuddleRipples';
  group.userData.airborne = true;
  const rings = [];
  const baseMat = new THREE.MeshBasicMaterial({ color: '#9cbde8', transparent: true, opacity: 0.14, depthWrite: false });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, baseMat.clone());
    m.visible = false;
    group.add(m);
    const rx = ((Math.sin(i * 19.3) * 43758.5) % 1) * 10;
    const rz = (((Math.cos(i * 41.7) * 19341.2) % 1)) * 3.0;
    rings.push({ m, rx, rz, phase0: (i / count) });
  }
  parent.add(group);
  return {
    group,
    update(t, active = true, y = 0.095) {
      for (const r of rings) {
        if (!active) { r.m.visible = false; continue; }
        const p = (t * 1.35 + r.phase0) % 1.0;
        r.m.visible = true;
        r.m.position.set(r.rx, y, r.rz);
        r.m.scale.setScalar(0.35 + p * 1.25);
        r.m.material.opacity = 0.16 * (1 - p);
      }
    },
  };
}

/** Soft volumetric diagonal light shafts for vaulted interiors. */
export function createGodRayShafts(THREE, parent, specs = []) {
  const group = new THREE.Group();
  group.name = 'GodRayShafts';
  group.userData.airborne = true;
  const mat = new THREE.MeshBasicMaterial({
    color: '#ffe3a8', transparent: true, opacity: 0.085,
    depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  for (const s of specs) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(s.rTop || 0.7, s.rBot || 2.1, s.len || 10, 14, 1, true), mat);
    cone.position.set(...(s.pos || [0, 4.2, -4]));
    cone.rotation.set(s.rx ?? 0.42, 0, s.rz ?? -0.25);
    cone.userData.airborne = true;
    group.add(cone);
  }
  parent.add(group);
  return group;
}
