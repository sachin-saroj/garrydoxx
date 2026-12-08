// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M } from './motion.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land (reference "burst" moves)
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle (pops, arrivals)
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts, handheld for subtle breathing, fps for timing norm. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [], fps = 30, handheld = 0 } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'] || M.smooth, t = ease((f - a.f) / Math.max(1e-6, b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  const fNorm = 30 / Math.max(1, fps);
  // Bounded local interval creep so long (45-60s) shorts never collapse FOV below 92% at end of video!
  const segF = (f >= K[0].f && f < K[K.length - 1].f)
    ? Math.max(0, f - K[K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f)].f)
    : Math.max(0, f - K[K.length - 1].f);
  c.fov *= Math.max(0.91, 1 - creep * segF * fNorm * 0.22); // gentle push-in during holds
  const kickSpan = Math.max(7, Math.round(7 * (fps / 30)));
  for (const k of kicks) {
    const d = f - k.f;
    if (d >= 0 && d < kickSpan) {
      const s = Math.sin(d * (fps === 60 ? 1.55 : Math.PI) + 0.4) * k.a * (1 - d / kickSpan);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll = (c.roll || 0) + s * 20;
    }
  }
  if (handheld > 0) c = camHandheld(c, f / Math.max(1, fps), handheld);
  return c;
};
/** Organic dual-harmonic handheld camera float + subtle horizon breathing. */
export const camHandheld = (cam, sec, amp = 0.04) => ({
  ...cam,
  pos: [
    cam.pos[0] + amp * (0.65 * Math.sin(sec * 1.7) + 0.35 * Math.sin(sec * 3.9 + 1.2)),
    cam.pos[1] + amp * 0.7 * (Math.sin(sec * 2.1 + 0.7) + 0.3 * Math.cos(sec * 4.3)),
    cam.pos[2] + amp * 0.45 * Math.cos(sec * 1.4),
  ],
  roll: (cam.roll || 0) + amp * 11 * Math.sin(sec * 1.35 + 0.5),
});
/** Dynamic whip-pan cut helper between two camera states with mid-transition FOV punch & bank roll. */
export const camWhip = (a, b, u, rollDeg = 4.5, fovPunch = -4) => {
  const t = M.easeOut(u), s = Math.sin(clamp(u) * Math.PI);
  return {
    pos: lerp3(a.pos, b.pos, t),
    look: lerp3(a.look, b.look, t),
    fov: lerp(a.fov, b.fov, t) + fovPunch * s,
    roll: lerp(a.roll || 0, b.roll || 0, t) + rollDeg * s,
  };
};
/** Smooth circular crane/orbit camera around a target center. */
export const camOrbit = (center, radius, az0Deg, az1Deg, y0, y1, u, fov = 36) => {
  const t = M.smooth(u), az = lerp(az0Deg, az1Deg, t) * Math.PI / 180;
  return {
    pos: [center[0] + Math.sin(az) * radius, lerp(y0, y1, t), center[2] + Math.cos(az) * radius],
    look: center,
    fov,
    roll: 0,
  };
};
/** Idle life for a card: breathing bob + small sway, FPS-invariant per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1, fps = 30) => {
  const s = (f / Math.max(1, fps)) * 30;
  return {
    bob: 0.006 * Math.sin((s + seed * 11) * 0.11),
    tilt: 1.2 * Math.sin((s + seed * 7) * 0.05),
    headTilt: 1.5 * Math.sin((s + seed * 5) * 0.037 + 1),
  };
};
/** Blink: ~0.13s lid every 1.2-2.3s, FPS-invariant. */
export const blinkAt = (f, seed, fps = 30) => {
  const s = Math.floor((f / Math.max(1, fps)) * 30);
  const per = 38 + (seed * 17) % 31, ph = (s + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8, fps = 30) => {
  const t = Math.max(0, f - f0) / Math.max(1, fps);
  return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 };
};
/** Volume-preserving squash & stretch curve after an impact/pop beat (in seconds). */
export const squashAt = (sec, impactSec = 0, mag = 0.24, freq = 3.6, damp = 7.5) => {
  const dt = sec - impactSec;
  if (dt < 0 || dt > 1.2) return { sx: 1, sy: 1 };
  const w = Math.exp(-damp * dt) * Math.cos(freq * Math.PI * 2 * dt) * mag;
  const sy = clamp(1 - w, 0.72, 1.34);
  return { sx: Number((1 / Math.sqrt(sy)).toFixed(3)), sy: Number(sy.toFixed(3)) };
};
/** Smooth syllable-paced mouth openness (0..1) from words.json timestamps when speaking. */
export const talkAt = (words, sec) => {
  if (!Array.isArray(words) || !words.length) return 0;
  const w = words.find((x) => sec >= x.s && sec <= x.e);
  if (!w) return 0;
  const u = (sec - w.s) / Math.max(0.05, w.e - w.s);
  return clamp(Math.sin(u * Math.PI) * (0.62 + 0.38 * Math.abs(Math.sin(sec * 24))), 0, 1);
};
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
