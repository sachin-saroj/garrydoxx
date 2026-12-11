// Shared biomechanical motion helpers: velocity-matched gait, one-shot anticipation->hold->settle, speech phrasing & head-lead.
const TAU = Math.PI * 2;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => {
  t = cl(t);
  return t * t * (3 - 2 * t);
};
const backOut = (t: number) => {
  t = cl(t);
  const c = 1.75;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Asymmetric human stride phase & amplitude synced to actual horizontal velocity (when supplied). */
export function gaitState(t: number, s: number, basePace: number, velSpeed?: number): {ph: number; ampScale: number} {
  const hasVel = velSpeed !== undefined;
  // Convert m/s -> natural step cycles/sec (~0.85..2.05 Hz) and smoothly zero stride when stationary
  const pace = hasVel ? cl(velSpeed * 1.15, 0.72, 2.05) : basePace;
  const ampScale = hasVel ? sm((velSpeed - 0.04) / 0.35) : 1;
  // Subtle harmonic double-bias makes swing slightly faster than plant (realistic stance hold)
  const raw = TAU * pace * t + s * 2;
  const ph = raw + 0.14 * Math.sin(raw);
  return {ph, ampScale};
}

/** One-shot organic human action envelope (anticipation dip -> fast strike -> natural hold -> smooth relax). Never loops! */
export function oneShotHold(lf: number, antFrames: number, strikeFrames: number, holdFrames: number, relaxFrames: number): {
  anticipation: number;
  k: number;
} {
  if (lf < antFrames) {
    return {anticipation: Math.sin((Math.PI * cl(lf / Math.max(1, antFrames)))), k: 0};
  }
  const u = lf - antFrames;
  if (u < strikeFrames) {
    return {anticipation: 0, k: backOut(u / Math.max(1, strikeFrames))};
  }
  const h = u - strikeFrames;
  if (h < holdFrames) {
    return {anticipation: 0, k: 1};
  }
  const r = h - holdFrames;
  if (relaxFrames <= 0) return {anticipation: 0, k: 1};
  return {anticipation: 0, k: 1 - sm(r / relaxFrames)};
}

/** Natural speech gesture phrasing: bursts of expressive hand movement punctuated by calm brief holds instead of robotic metronome loops. */
export function talkPhrase(f: number, s: number, energy = 1): {active: number; idx: number; u: number} {
  const beatLen = Math.round(18 / cl(energy, 0.65, 1.4));
  const q = Math.max(0, f) + s * 7;
  const bi = Math.floor(q / beatLen);
  const bt = (q % beatLen) / beatLen;
  // ~70% active phrasing beats, ~30% relaxed micro-holds based on deterministic beat hash
  const isPause = hash(bi * 1.37 + s * 0.9) > 0.72;
  const e = sm(cl(bt * 1.9));
  return {active: isPause ? 0.25 : 1, idx: bi, u: e};
}

/** Eyes track first, head turns slightly after, torso follows smoothly behind during gaze shifts. */
export function headLeadFactors(k: number): {eye: number; head: number; body: number} {
  return {eye: cl(k * 1.65), head: sm(k), body: sm(k * 0.8)};
}
