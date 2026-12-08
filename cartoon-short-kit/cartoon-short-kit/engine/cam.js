/**
 * GarryDox v6.0 Cinematography Grammar & Smooth Camera Compiler.
 * Supports named shot templates (establishing, MCU, ECU, low-angle, overhead,
 * tracking, POV cockpit, foreground-framed, reveal pullback, cutaway) with
 * deterministic easing, subtle handheld breathing, and trauma impact kicks.
 */

export const EASINGS = {
  linear: (t) => t,
  smooth: (t) => t * t * (3 - 2 * t),
  easeIn: (t) => t * t * t,
  easeOut: (t) => 1 - Math.pow(1 - t, 3),
  easeInOutQuart: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
  back: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, u) => a + (b - a) * u;
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noiseSmooth(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash1(i), hash1(i + 1), u) * 2 - 1;
}

/** Named cinematography shot grammar presets relative to a subject target `[tx, ty, tz]`. */
export const SHOT_PRESETS = {
  establish: (t = [0, 1.2, 0], d = 9.0) => ({
    pos: [t[0] - d * 0.45, t[1] + d * 0.36, t[2] + d * 0.85],
    look: [t[0], t[1] + 0.35, t[2]],
    fov: 46,
    handheld: 0.015,
  }),
  mcuReact: (t = [0, 1.35, 0], side = 0.32) => ({
    pos: [t[0] + side * 2.2, t[1] + 0.14, t[2] + 2.35],
    look: [t[0], t[1] + 0.08, t[2]],
    fov: 35,
    handheld: 0.018,
  }),
  ecuDetail: (t = [0, 1.0, 0], dist = 1.35) => ({
    pos: [t[0] + 0.25, t[1] + 0.28, t[2] + dist],
    look: [t[0], t[1], t[2]],
    fov: 32,
    handheld: 0.012,
  }),
  lowAnglePower: (t = [0, 1.5, 0], dist = 4.2) => ({
    pos: [t[0] + 0.65, Math.max(0.28, t[1] - 1.1), t[2] + dist],
    look: [t[0], t[1] + 0.45, t[2]],
    fov: 44,
    handheld: 0.022,
  }),
  overhead: (t = [0, 0, 0], height = 9.5) => ({
    pos: [t[0], t[1] + height, t[2] + 2.8],
    look: [t[0], t[1], t[2]],
    fov: 42,
    handheld: 0.01,
  }),
  trackingFollow: (t = [0, 1.1, 0], lead = 1.2, dist = 4.6) => ({
    pos: [t[0] - lead * 0.9, t[1] + 1.15, t[2] + dist],
    look: [t[0] + lead * 0.6, t[1] + 0.3, t[2]],
    fov: 43,
    handheld: 0.028,
  }),
  povCockpit: (eye = [0, 1.25, 0.35], forward = [4, 1.05, 0]) => ({
    pos: eye,
    look: forward,
    fov: 54,
    handheld: 0.032,
  }),
  fgFramed: (t = [0, 1.3, 0], fgOffset = [-1.4, 0.4, 2.2]) => ({
    pos: [t[0] + fgOffset[0], t[1] + fgOffset[1], t[2] + fgOffset[2] + 2.8],
    look: [t[0], t[1] + 0.15, t[2]],
    fov: 38,
    handheld: 0.016,
  }),
  revealPullback: (t = [0, 1.5, 0], prog = 0) => ({
    pos: [t[0] - lerp(0.5, 4.2, prog), t[1] + lerp(0.3, 3.6, prog), t[2] + lerp(2.6, 9.8, prog)],
    look: [t[0], t[1] + lerp(0.1, 0.8, prog), t[2]],
    fov: lerp(36, 48, prog),
    handheld: 0.02,
  }),
  cutawayMacro: (t = [0, 1.25, 0], dist = 2.4) => ({
    pos: [t[0] + dist * 0.35, t[1] + 0.35, t[2] + dist],
    look: [t[0], t[1], t[2]],
    fov: 34,
    handheld: 0.01,
  }),
};

/**
 * Evaluate a timeline of camera keys at frame `f`.
 * Each key: `{ f, pos, look, fov?, roll?, ease?, handheld?, focus?, focusRange? }`.
 * Continuous creep, breathing, trauma kicks, and shot cross-dissolves keep pacing alive.
 */
export function evalCamKeys(keys, f, opts = {}) {
  const fps = Math.max(1, Number(opts.fps) || 30);
  const creep = opts.creep ?? 0.0022;
  const kicks = opts.kicks || [];
  const dissolves = opts.dissolves || [];

  if (!keys || keys.length === 0) {
    return { pos: [0, 2, 7], look: [0, 1, 0], fov: 44, roll: 0, dissolve: 0 };
  }

  let k0 = keys[0];
  let k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (f >= keys[i].f && f <= keys[i + 1].f) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
    if (f < keys[0].f) {
      k0 = k1 = keys[0];
      break;
    }
  }

  const span = Math.max(1e-5, k1.f - k0.f);
  const rawU = clamp01((f - k0.f) / span);
  const easeFn = EASINGS[k1.ease || k0.ease || 'smooth'] || EASINGS.smooth;
  const u = k0 === k1 ? 0 : easeFn(rawU);

  const pos = lerp3(k0.pos, k1.pos, u);
  const look = lerp3(k0.look, k1.look, u);
  const fov = lerp(k0.fov ?? 44, k1.fov ?? 44, u) - rawU * creep * 180;
  let roll = lerp(k0.roll ?? 0, k1.roll ?? 0, u);

  // Subtle camera breath + trauma handheld shake
  const t = f / fps;
  const hh = lerp(k0.handheld ?? opts.handheld ?? 0.018, k1.handheld ?? opts.handheld ?? 0.018, u);
  pos[0] += noiseSmooth(t * 1.4) * hh;
  pos[1] += Math.sin(t * 1.85) * (hh * 0.65) + noiseSmooth(t * 2.1 + 11.3) * (hh * 0.45);
  look[0] += noiseSmooth(t * 1.1 + 5.7) * (hh * 0.45);
  look[1] += noiseSmooth(t * 1.3 + 19.2) * (hh * 0.35);

  for (const k of kicks) {
    const dt = (f - k.f) / fps;
    if (dt >= 0 && dt < (k.dur || 0.42)) {
      const env = Math.exp(-dt * 9.5) * (k.a ?? 0.06);
      pos[0] += Math.sin(dt * 54) * env;
      pos[1] += Math.cos(dt * 63) * env * 0.85;
      roll += Math.sin(dt * 42) * env * 18;
    }
  }

  const dx = look[0] - pos[0];
  const dy = look[1] - pos[1];
  const dz = look[2] - pos[2];
  const autoFocus = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const focus = k0.focus !== undefined || k1.focus !== undefined
    ? lerp(k0.focus ?? autoFocus, k1.focus ?? autoFocus, u)
    : autoFocus;
  const focusRange = lerp(k0.focusRange ?? 14.0, k1.focusRange ?? 14.0, u);

  let dissolve = 0;
  let dissolveFrom;
  for (const d of dissolves) {
    if (f >= d.at && f < d.at + d.len) {
      dissolveFrom = d.at - 1;
      dissolve = (f - d.at + 1) / d.len;
      break;
    }
  }

  return { pos, look, fov, roll, focus, focusRange, dissolve, dissolveFrom };
}
