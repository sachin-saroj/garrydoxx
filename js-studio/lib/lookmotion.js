import { clamp, smooth } from './palette.js';

/**
 * Three-part action envelope (Master LOOK_MOTION ported to GarryDoxx 30 fps JS):
 * Hold -> slow wind-up (6-12 f @ 1/4-1/6 speed) -> fast move (3-7 f) -> settle/dead-stop hold.
 */
export function actEnvelope(
  f,
  atFrame,
  windFrames = 8,
  hitFrames = 5,
  holdFrames = 12,
  opts = {},
) {
  const { windAmount = 0.22, impact = false } = opts;
  const wStart = atFrame - Math.max(1, windFrames);
  const hEnd = atFrame + Math.max(1, hitFrames);
  const end = hEnd + Math.max(0, holdFrames);

  if (f <= wStart) return 0;
  if (f < atFrame) {
    const p = smooth((f - wStart) / Math.max(1, windFrames));
    return -windAmount * p;
  }
  if (f < hEnd) {
    const u = clamp((f - atFrame) / Math.max(1, hitFrames));
    const curve = impact ? u : 1 - Math.pow(1 - u, 2.2);
    return -windAmount + (1 + windAmount) * curve;
  }
  if (f <= end || holdFrames === Infinity) return 1;
  return 1;
}

const _KER_CACHE = new Map();

/**
 * Critically damped FIR smoothing kernel: 1 - (1 + wn * k) * exp(-wn * k).
 * At wn = 1.1, settles ~95% in ~4 frames with strictly zero overshoot.
 */
export function criticallyDampedKernel(wn = 1.1, n = 26) {
  const key = `${wn}:${n}`;
  if (_KER_CACHE.has(key)) return _KER_CACHE.get(key);
  const step = (k) => 1 - (1 + wn * k) * Math.exp(-wn * k);
  const raw = [];
  let sum = 0;
  for (let k = 0; k < n; k++) {
    const v = Math.max(0, step(k + 1) - step(k));
    raw.push(v);
    sum += v;
  }
  const ker = raw.map((x) => (sum > 0 ? x / sum : 0));
  _KER_CACHE.set(key, ker);
  return ker;
}

/**
 * Stateless critically damped pose smoother.
 * Samples sampleFn(f - k) for k in 0..n-1 and smooths ONLY numeric `keys`,
 * leaving discrete enums (expr, eyes, mouth, rPose, lPose) unblended for crisp 1-frame swaps.
 */
export function criticallyDampedPose(
  sampleFn,
  f,
  keys = ['r', 'l', 'bend', 'tilt', 'headTilt', 'look'],
  wn = 1.1,
  n = 26,
) {
  const ker = criticallyDampedKernel(wn, n);
  const now = { ...(sampleFn(f) || {}) };
  const hist = [now];
  for (let k = 1; k < n; k++) {
    hist.push(sampleFn(Math.max(0, f - k)) || now);
  }
  for (const key of keys) {
    const cur = now[key];
    if (typeof cur === 'number' && Number.isFinite(cur)) {
      let acc = 0;
      for (let k = 0; k < n; k++) {
        const val = hist[k][key];
        acc += ker[k] * (typeof val === 'number' && Number.isFinite(val) ? val : cur);
      }
      now[key] = acc;
    } else if (Array.isArray(cur) && cur.every((v) => typeof v === 'number')) {
      now[key] = cur.map((cVal, idx) => {
        let acc = 0;
        for (let k = 0; k < n; k++) {
          const arr = hist[k][key];
          const val = Array.isArray(arr) && typeof arr[idx] === 'number' ? arr[idx] : cVal;
          acc += ker[k] * val;
        }
        return acc;
      });
    }
  }
  return now;
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return (h >>> 0) / 4294967296;
}

function seededUnit(a, b) {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const BLINK_SEQ = ['half', 'line', 'line', 'half'];

/**
 * Deterministic 2.3-5 s blink scheduler ([half, line, line, half] + 20% double blink +15 f).
 * Suppresses blinks when `isSteadyFn(f)` reports a nearby eye/expression change.
 */
export function deterministicBlink(actorId, f, isOpenEye = true, isSteadyFn = null) {
  if (!isOpenEye || f < 0) return null;
  if (typeof isSteadyFn === 'function' && !isSteadyFn(f)) return null;
  const seed = hashStr(String(actorId)) * 1000;
  let start = Math.floor(seededUnit(seed, 0) * 90);
  for (let n = 1; start <= f; n++) {
    if (f < start + 4) return BLINK_SEQ[f - start];
    if (seededUnit(seed, n + 0.5) < 0.2 && f >= start + 15 && f < start + 19) {
      return BLINK_SEQ[f - start - 15];
    }
    start += 69 + Math.floor(seededUnit(seed, n) * 81);
  }
  return null;
}

/**
 * Clamp head tilt: ±0.06 rad inside narrow corridors/stalls so cards never clip walls,
 * ±0.40 rad max in open sets.
 */
export function clampHeadTilt(rad, narrowSpace = false) {
  const lim = narrowSpace ? 0.06 : 0.40;
  return clamp(rad, -lim, lim);
}

/**
 * Verify 0% body scale pop across shock frames (Master LOOK_MOTION rule: face swaps on 1 f, body never scales up).
 */
export function validateNoScalePop(scales, shockFrames, tolerance = 1e-4) {
  const bad = [];
  for (const sf of shockFrames) {
    if (sf <= 0 || sf >= scales.length) continue;
    const base = scales[sf - 1];
    for (let d = 0; d <= 12 && sf + d < scales.length; d++) {
      if (Math.abs(scales[sf + d] - base) > tolerance) {
        bad.push({ frame: sf + d, base, actual: scales[sf + d] });
      }
    }
  }
  return { clean: bad.length === 0, violations: bad };
}
