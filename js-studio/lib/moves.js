import { clamp, lerp, smooth } from './palette.js';
import { STATUS, strictResolve } from './registry.js';
import { walkCycle } from './rig.js';

// 72 reusable physical movements matching library.json M001..M072
// Each move defines anticipation -> action -> follow-through -> settle across phase p in [0, 1]
const MOVE_TABLE = [
  // Travel (M001..M008)
  ['M001', 'Walk', 'Travel', (p, o) => {
    const wc = walkCycle(p * Math.PI * 2 * (o.cycles || 1), 15, 8, 1);
    const s = Math.sin(p * Math.PI * 2 * (o.cycles || 1));
    return { feet: wc.feet, lift: wc.lift, footAngles: wc.footAngles, hipBob: wc.hipBob, tilt: wc.tilt, pelvisShift: s * 2.5, l: [-20 - wc.armSwing, -22 + s * 4], r: [22 + wc.armSwing, -22 - s * 4], lPose: 'Relaxed', rPose: 'Relaxed' };
  }],
  ['M002', 'Run', 'Travel', (p, o) => {
    const ph = p * Math.PI * 2 * (o.cycles || 1.5);
    const s = Math.sin(ph), c = Math.cos(ph);
    return { bend: 0.14, hipBob: Math.abs(c) * 4, feet: [s * 20, -s * 20], lift: [Math.max(0, c) * 14, Math.max(0, -c) * 14], footAngles: [s * 0.25, -s * 0.25], tilt: 0.14 + s * 0.08, l: [-18 - s * 15, -36 + s * 8], r: [22 + s * 15, -36 - s * 8], lPose: 'Fist', rPose: 'Fist' };
  }],
  ['M003', 'Turn', 'Travel', (p) => {
    const k = smooth(p);
    const stepLift = Math.sin(k * Math.PI) * 6;
    return { turn: k < 0.5 ? 1 : -1, feet: [-4 + k * 8, 4 - k * 8], lift: [stepLift, 0], headTilt: Math.sin(k * Math.PI) * 0.14, look: k < 0.5 ? 0.9 : -0.6, l: [-20, -22], r: [22, -22] };
  }],
  ['M004', 'Jump', 'Travel', (p) => {
    const crouch = p < 0.22 ? smooth(p / 0.22) : (p < 0.35 ? 1 - smooth((p - 0.22) / 0.13) : 0);
    const air = p >= 0.28 && p <= 0.78 ? Math.sin(((p - 0.28) / 0.5) * Math.PI) : 0;
    const land = p > 0.78 ? Math.sin(((p - 0.78) / 0.22) * Math.PI) * 0.45 : 0;
    return { bend: crouch * 0.65 + land, lift: [air * 26, air * 26], feet: [-4, 4], l: [-28 - air * 10, -42 - air * 35], r: [30 + air * 10, -42 - air * 35], lPose: 'Open palm', rPose: 'Open palm' };
  }],
  ['M005', 'StepBack', 'Travel', (p) => {
    const k = smooth(p);
    return { feet: [-k * 12, -k * 6], lift: [Math.sin(k * Math.PI) * 6, 0], tilt: -0.09 * Math.sin(k * Math.PI), l: [-28, -46], r: [26, -48], lPose: 'Push brace', rPose: 'Push brace', expr: 'Startled' };
  }],
  ['M006', 'Sidestep', 'Travel', (p) => {
    const k = Math.sin(smooth(p) * Math.PI);
    return { feet: [-12 * k, 12 * k], lift: [k * 7, 0], tilt: -0.05 * k, l: [-27, -43], r: [31, -43] };
  }],
  ['M007', 'ClimbStairs', 'Travel', (p, o) => {
    const ph = p * Math.PI * 2 * (o.cycles || 1);
    const a = Math.max(0, Math.sin(ph)), b = Math.max(0, -Math.sin(ph));
    return { bend: 0.12, feet: [-4 + a * 6, 6 - b * 6], lift: [a * 16, b * 16], tilt: 0.1, l: [-24, -44 - b * 10], r: [28, -44 - a * 10] };
  }],
  ['M008', 'StopShort', 'Travel', (p) => {
    const br = p < 0.45 ? smooth(p / 0.45) : 1 - smooth((p - 0.45) / 0.55) * 0.65;
    return { bend: br * 0.24, feet: [-6, 12], lift: [0, 0], tilt: -0.14 * br, l: [-29, -46 - br * 12], r: [34, -48 - br * 14], lPose: 'Open palm', rPose: 'Open palm', expr: 'Surprised' };
  }],

  // Posture (M009..M016)
  ['M009', 'Duck', 'Posture', (p) => {
    const d = Math.sin(smooth(p) * Math.PI);
    return { bend: d * 0.92, feet: [-5, 7], headTilt: 0.18 * d, l: [-22, -32 + d * 12], r: [24, -32 + d * 12], lPose: 'Flat rest', rPose: 'Flat rest', expr: 'Panicked' };
  }],
  ['M010', 'Kneel', 'Posture', (p) => {
    const k = smooth(Math.min(1, p * 1.4));
    return { bend: 0.86 * k, feet: [-10, 8], lift: [0, k * 4], tilt: 0.08 * k, l: [-20, -28], r: [28, -22], lPose: 'Relaxed', rPose: 'Pinch' };
  }],
  ['M011', 'Sit', 'Posture', (p) => {
    const k = smooth(Math.min(1, p * 1.3));
    return { bend: 0.72 * k, feet: [6 * k, 12 * k], tilt: -0.05 * k, l: [-18, -28], r: [22, -28], lPose: 'Flat rest', rPose: 'Flat rest' };
  }],
  ['M012', 'Lean', 'Posture', (p) => {
    const k = Math.sin(smooth(p) * Math.PI * 0.5);
    return { tilt: 0.16 * k, headTilt: -0.08 * k, feet: [-4, 8], l: [-22, -40], r: [34, -44], expr: 'Curious', look: 0.8 };
  }],
  ['M013', 'StandUp', 'Posture', (p) => {
    const k = 1 - smooth(p);
    return { bend: 0.78 * k, feet: [-3, 7], tilt: 0.12 * Math.sin(p * Math.PI), l: [-24, -38 - (1 - k) * 6], r: [28, -36 - (1 - k) * 8] };
  }],
  ['M014', 'Squat', 'Posture', (p) => {
    const k = Math.sin(smooth(p) * Math.PI);
    return { bend: 0.95 * k, feet: [-8, 10], tilt: 0.08 * k, l: [-18, -24], r: [22, -20], expr: 'Focussed' };
  }],
  ['M015', 'BendDown', 'Posture', (p) => {
    const k = smooth(p < 0.75 ? p / 0.75 : 1);
    return { bend: 0.88 * k, feet: [-2, 7], tilt: 0.14 * k, headTilt: 0.12 * k, l: [-17, -36], r: [48 * k + 26 * (1 - k), -8 * k - 40 * (1 - k)], rPose: 'Pinch', look: 0.7 };
  }],
  ['M016', 'RiseFromKneel', 'Posture', (p) => {
    const k = 1 - smooth(p);
    return { bend: 0.85 * k, feet: [-6, 8], tilt: 0.1 * k, l: [-20, -22], r: [23, -22] };
  }],

  // Greetings (M017..M024)
  ['M017', 'Wave', 'Greetings', (p) => {
    const up = smooth(Math.min(1, p * 3.5));
    const wag = Math.sin(p * Math.PI * 5) * up;
    return { feet: [-3, 5], l: [-24, -41], r: [34 + wag * 8, lerp(-21, -108, up)], rPose: 'Wave', rWrist: wag * 0.35, expr: 'Happy' };
  }],
  ['M018', 'Salute', 'Greetings', (p) => {
    const up = smooth(p < 0.25 ? p / 0.25 : (p > 0.8 ? (1 - p) / 0.2 : 1));
    return { feet: [-2, 2], l: [-20, -21], r: [lerp(22, 14, up), lerp(-21, -110, up)], rPose: 'Salute', rWrist: -0.45 * up, expr: 'Proud' };
  }],
  ['M019', 'Tiphat', 'Greetings', (p) => {
    const up = Math.sin(smooth(p) * Math.PI);
    return { feet: [-2, 4], headTilt: 0.12 * up, l: [-20, -21], r: [lerp(22, 12, up), lerp(-21, -116, up)], rPose: 'Pinch', expr: 'Happy' };
  }],
  ['M020', 'Namaste', 'Greetings', (p) => {
    const up = smooth(p < 0.3 ? p / 0.3 : (p > 0.85 ? (1 - p) / 0.15 : 1));
    return { bend: 0.08 * up, headTilt: 0.14 * up, feet: [-2, 2], l: [lerp(-20, -3, up), lerp(-21, -64, up)], r: [lerp(26, 5, up), lerp(-21, -64, up)], lPose: 'Namaste', rPose: 'Namaste', expr: 'Grateful' };
  }],
  ['M021', 'Handshake', 'Greetings', (p) => {
    const reach = smooth(p < 0.3 ? p / 0.3 : (p > 0.8 ? (1 - p) / 0.2 : 1));
    const pump = Math.sin(p * Math.PI * 4) * 5 * reach;
    return { feet: [-3, 7], tilt: 0.06 * reach, l: [-20, -21], r: [lerp(22, 52, reach), -48 + pump], rPose: 'Handle grip', expr: 'Happy' };
  }],
  ['M022', 'Beckon', 'Greetings', (p) => {
    const curl = Math.sin(p * Math.PI * 4);
    return { feet: [-3, 5], l: [-20, -21], r: [42, -74 + curl * 6], rPose: 'Pinch', rWrist: -0.4 + curl * 0.3, expr: 'Curious' };
  }],
  ['M023', 'Bow', 'Greetings', (p) => {
    const k = Math.sin(smooth(p) * Math.PI);
    return { bend: 0.55 * k, tilt: 0.28 * k, headTilt: 0.18 * k, feet: [-2, 3], l: [-18, -32], r: [20, -32], expr: 'Grateful' };
  }],
  ['M024', 'HighFive', 'Greetings', (p) => {
    const hit = p > 0.4 && p < 0.65 ? Math.sin(((p - 0.4) / 0.25) * Math.PI) : 0;
    const up = smooth(Math.min(1, p * 2.4));
    return { feet: [-4, 8], l: [-20, -22], r: [lerp(22, 42, up) - hit * 6, lerp(-21, -108, up)], rPose: 'Open palm', expr: 'Delighted' };
  }],

  // Conversation (M025..M032)
  ['M025', 'Talk', 'Conversation', (p) => {
    const g = Math.sin(p * Math.PI * 4);
    return { feet: [-3, 5], headTilt: g * 0.06, l: [-26, -46 + g * 5], r: [33 + g * 4, -58 - g * 7], lPose: 'Open palm', rPose: 'Palm offer', talk: 0.45 + 0.45 * Math.abs(g) };
  }],
  ['M026', 'Nod', 'Conversation', (p) => {
    const n = Math.sin(p * Math.PI * 4);
    return { feet: [-2, 4], headTilt: Math.max(0, n) * 0.18, l: [-20, -21], r: [22, -21], expr: 'Relieved' };
  }],
  ['M027', 'No', 'Conversation', (p) => {
    const s = Math.sin(p * Math.PI * 4);
    return { feet: [-3, 5], headTilt: s * 0.1, look: s * 0.6, l: [-20, -22], r: [35 + s * 8, -72], rPose: 'Open palm', rWrist: s * 0.35, expr: 'Disappointed' };
  }],
  ['M028', 'Shrug', 'Conversation', (p) => {
    const k = Math.sin(smooth(p) * Math.PI);
    return { feet: [-4, 6], headTilt: 0.12 * k, l: [-32 - 8 * k, -42 - 18 * k], r: [34 + 8 * k, -42 - 18 * k], lPose: 'Palm offer', rPose: 'Palm offer', lWrist: -0.35 * k, rWrist: 0.35 * k, expr: 'Puzzled' };
  }],
  ['M029', 'Point', 'Conversation', (p) => {
    const k = smooth(p < 0.3 ? p / 0.3 : (p > 0.85 ? (1 - p) / 0.15 : 1));
    return { feet: [-3, 7], tilt: 0.06 * k, look: 0.9 * k, l: [-20, -21], r: [lerp(22, 56, k), lerp(-22, -74, k)], rPose: 'Point', expr: 'Determined' };
  }],
  ['M030', 'Thumb', 'Conversation', (p) => {
    const k = smooth(Math.min(1, p * 2.8));
    return { feet: [-3, 5], l: [-20, -21], r: [34, lerp(-22, -74, k)], rPose: 'Thumbs up', expr: 'Happy' };
  }],
  ['M031', 'Explain', 'Conversation', (p) => {
    const g = Math.sin(p * Math.PI * 3);
    return { feet: [-3, 6], tilt: 0.04, l: [-32, -56 + g * 8], r: [36, -60 - g * 8], lPose: 'Open palm', rPose: 'Pinch', talk: 0.6, expr: 'Focussed' };
  }],
  ['M032', 'Interrupt', 'Conversation', (p) => {
    const k = smooth(Math.min(1, p * 3.5));
    return { feet: [-3, 8], tilt: 0.08 * k, l: [-20, -22], r: [lerp(22, 44, k), lerp(-22, -88, k)], rPose: 'Point', talk: 0.7, expr: 'Surprised' };
  }],

  // Reactions (M033..M040)
  ['M033', 'Flinch', 'Reactions', (p) => {
    const k = p < 0.2 ? smooth(p / 0.2) : 1 - smooth((p - 0.2) / 0.8);
    return { bend: 0.22 * k, tilt: -0.14 * k, headTilt: -0.16 * k, feet: [-4, 4], l: [-28, -56 * k - 38 * (1 - k)], r: [24, -60 * k - 38 * (1 - k)], lPose: 'Open palm', rPose: 'Open palm', expr: 'Startled' };
  }],
  ['M034', 'Gasp', 'Reactions', (p) => {
    const k = smooth(p < 0.3 ? p / 0.3 : 1);
    return { tilt: -0.09 * k, feet: [-3, 5], l: [lerp(-20, -10, k), lerp(-21, -68, k)], r: [lerp(26, 12, k), lerp(-21, -70, k)], lPose: 'Open palm', rPose: 'Open palm', expr: 'Shocked' };
  }],
  ['M035', 'Laugh', 'Reactions', (p) => {
    const bob = Math.sin(p * Math.PI * 8);
    return { bend: 0.08 + bob * 0.05, tilt: -0.06 + bob * 0.04, headTilt: -0.12 + bob * 0.05, feet: [-4, 6], l: [-18, -32 + bob * 4], r: [24, -44 + bob * 5], expr: 'Laughing tears' };
  }],
  ['M036', 'Cheer', 'Reactions', (p) => {
    const j = Math.abs(Math.sin(p * Math.PI * 3));
    return { lift: [j * 10, j * 10], feet: [-4, 6], l: [-28, -102 - j * 10], r: [32, -104 - j * 10], lPose: 'Fist', rPose: 'Fist', expr: 'Triumphant' };
  }],
  ['M037', 'Armsup', 'Reactions', (p) => {
    const k = smooth(Math.min(1, p * 2.6));
    return { feet: [-3, 5], l: [-26, lerp(-21, -108, k)], r: [28, lerp(-21, -108, k)], lPose: 'Open palm', rPose: 'Open palm', expr: 'Surprised' };
  }],
  ['M038', 'Fist', 'Reactions', (p) => {
    const k = smooth(p < 0.35 ? p / 0.35 : 1);
    return { tilt: 0.08 * k, feet: [-4, 8], l: [-20, -21], r: [lerp(22, 38, k), lerp(-21, -78, k)], rPose: 'Fist', expr: 'Determined' };
  }],
  ['M039', 'Recoil', 'Reactions', (p) => {
    const k = p < 0.25 ? smooth(p / 0.25) : Math.max(0.3, 1 - smooth((p - 0.25) / 0.75));
    return { bend: 0.16 * k, tilt: -0.22 * k, headTilt: -0.15 * k, feet: [-10 * k, 4], l: [-34, -56], r: [36, -58], lPose: 'Push brace', rPose: 'Push brace', expr: 'Terrified' };
  }],
  ['M040', 'DoubleTake', 'Reactions', (p) => {
    const snap = p < 0.4 ? 0 : (p < 0.55 ? smooth((p - 0.4) / 0.15) : 1);
    return { feet: [-3, 5], headTilt: snap * -0.14, look: p < 0.4 ? -0.5 : 0.95, l: [-20, -21], r: [28, lerp(-21, -64, snap)], expr: snap > 0.3 ? 'Incredulous' : 'Neutral' };
  }],

  // Body language (M041..M048)
  ['M041', 'Belly', 'Body language', (p) => {
    const rub = Math.sin(p * Math.PI * 4) * 5;
    return { tilt: -0.05, feet: [-4, 6], l: [-20, -21], r: [6 + rub, -32], rPose: 'Flat rest', expr: 'Exhausted' };
  }],
  ['M042', 'Feel', 'Body language', (p) => {
    const k = Math.sin(smooth(p) * Math.PI);
    return { tilt: -0.06 * k, headTilt: -0.1 * k, feet: [-2, 4], l: [-20, -21], r: [8, -56 - k * 4], rPose: 'Soft touch', expr: 'Relieved' };
  }],
  ['M043', 'Hips', 'Body language', (p) => {
    const k = smooth(Math.min(1, p * 2.5));
    return { feet: [-5, 7], l: [lerp(-20, -20, k), lerp(-21, -34, k)], r: [lerp(22, 22, k), lerp(-21, -34, k)], lPose: 'Knuckle rest', rPose: 'Knuckle rest', expr: 'Impatient' };
  }],
  ['M044', 'Pocket', 'Body language', (p) => {
    const k = smooth(Math.min(1, p * 2.5));
    return { tilt: -0.04 * k, feet: [-4, 6], l: [lerp(-20, -15, k), lerp(-21, -28, k)], r: [lerp(22, 17, k), lerp(-21, -28, k)], expr: 'Smug' };
  }],
  ['M045', 'FoldArms', 'Body language', (p) => {
    const k = smooth(Math.min(1, p * 2.4));
    return { feet: [-3, 5], l: [lerp(-20, 14, k), lerp(-21, -52, k)], r: [lerp(22, -14, k), lerp(-21, -54, k)], lPose: 'Flat rest', rPose: 'Flat rest', expr: 'Suspicious' };
  }],
  ['M046', 'ScratchHead', 'Body language', (p) => {
    const sc = Math.sin(p * Math.PI * 6) * 3;
    const k = smooth(Math.min(1, p * 2.8));
    return { feet: [-3, 5], headTilt: -0.1 * k, l: [-20, -21], r: [lerp(22, -6 + sc, k), lerp(-21, -108 + sc, k)], rPose: 'Soft touch', expr: 'Confused' };
  }],
  ['M047', 'WipeSweat', 'Body language', (p) => {
    const w = Math.sin(smooth(p) * Math.PI);
    return { feet: [-3, 5], headTilt: 0.08 * w, l: [-20, -21], r: [lerp(22, 8, w), lerp(-21, -96, w)], rPose: 'Flat rest', expr: 'Exhausted' };
  }],
  ['M048', 'Facepalm', 'Body language', (p) => {
    const k = smooth(Math.min(1, p * 2.6));
    return { bend: 0.1 * k, headTilt: 0.2 * k, feet: [-3, 5], l: [-20, -21], r: [lerp(22, 6, k), lerp(-21, -88, k)], rPose: 'Open palm', expr: 'Regretful' };
  }],

  // Prop handling (M049..M056)
  ['M049', 'PickUp', 'Prop handling', (p) => {
    const dip = p < 0.45 ? smooth(p / 0.45) : 1 - smooth((p - 0.45) / 0.55);
    const grasp = smooth((p - 0.3) / 0.18);
    return { bend: 0.85 * dip, feet: [-2, 7], tilt: 0.1 * dip, headTilt: 0.14 * dip, look: 0.8, l: [-20, -22], r: [lerp(22, 54, Math.sin(p * Math.PI)), lerp(-22, -8, dip) - (1 - dip) * grasp * 24], rPose: grasp > 0.5 ? 'Pinch' : 'Open palm' };
  }],
  ['M050', 'PutDown', 'Prop handling', (p) => {
    const dip = p < 0.5 ? smooth(p / 0.5) : 1 - smooth((p - 0.5) / 0.5);
    const rel = p > 0.55;
    return { bend: 0.52 * dip, feet: [-2, 6], tilt: 0.1 * dip, l: [-20, -22], r: [lerp(32, 52, Math.sin(p * Math.PI)), lerp(-64, -18, dip)], rPose: rel ? 'Open palm' : 'Pinch' };
  }],
  ['M051', 'Give', 'Prop handling', (p) => {
    const ext = p < 0.55 ? smooth(p / 0.55) : 1 - smooth((p - 0.55) / 0.45) * 0.4;
    return { tilt: 0.09 * ext, feet: [-3, 8], l: [-20, -22], r: [lerp(22, 58, ext), lerp(-46, -64, ext)], rPose: 'Palm offer', look: 0.7 };
  }],
  ['M052', 'Receive', 'Prop handling', (p) => {
    const reach = p < 0.45 ? smooth(p / 0.45) : 1 - smooth((p - 0.45) / 0.55) * 0.6;
    return { tilt: 0.06 * reach, feet: [-3, 6], l: [-20, -22], r: [lerp(22, 54, reach), lerp(-48, -62, reach)], rPose: p > 0.45 ? 'Pinch' : 'Catch cup', look: 0.75 };
  }],
  ['M053', 'Push', 'Prop handling', (p) => {
    const thrust = Math.sin(smooth(p) * Math.PI);
    return { bend: 0.14 * thrust, tilt: 0.22 * thrust, feet: [-8, 12], l: [-10 + thrust * 38, -56], r: [18 + thrust * 42, -58], lPose: 'Push brace', rPose: 'Push brace', expr: 'Determined' };
  }],
  ['M054', 'Pull', 'Prop handling', (p) => {
    const pull = Math.sin(smooth(p) * Math.PI);
    return { bend: 0.18 * pull, tilt: -0.24 * pull, feet: [-10, 12], l: [lerp(42, 12, pull), -54], r: [lerp(48, 18, pull), -56], lPose: 'Pull grip', rPose: 'Pull grip', expr: 'Focussed' };
  }],
  ['M055', 'Catch', 'Prop handling', (p) => {
    const k = p < 0.4 ? smooth(p / 0.4) : 1 - smooth((p - 0.4) / 0.6) * 0.5;
    return { bend: 0.22 * k, feet: [-6, 8], l: [lerp(-20, 16, k), lerp(-44, -68, k)], r: [lerp(22, 28, k), lerp(-44, -68, k)], lPose: 'Catch cup', rPose: 'Catch cup', expr: 'Surprised' };
  }],
  ['M056', 'Throw', 'Prop handling', (p) => {
    const back = p < 0.35 ? smooth(p / 0.35) : 0;
    const fwd = p >= 0.35 ? smooth((p - 0.35) / 0.3) : 0;
    return { tilt: -0.18 * back + 0.24 * fwd, feet: [-8, 12], l: [-28, -48], r: [lerp(22, -14, back) + fwd * 64, lerp(-54, -96, back) + fwd * 36], rPose: fwd > 0.4 ? 'Throw release' : 'Cylinder grip', expr: 'Determined' };
  }],

  // Work & shop (M057..M064)
  ['M057', 'Hammer', 'Work & shop', (p) => {
    const hit = Math.sin(p * Math.PI * 4);
    return { tilt: 0.08 + hit * 0.06, feet: [-4, 8], l: [-20, -44], r: [38 + hit * 10, -76 - hit * 24], rPose: 'Handle grip', rWrist: hit * 0.5, expr: 'Focussed' };
  }],
  ['M058', 'CountPackets', 'Work & shop', (p) => {
    const tap = Math.sin(p * Math.PI * 10);
    return { bend: 0.08, feet: [-2, 6], headTilt: 0.12, look: 0.65, l: [-18, -50], r: [24 + tap * 7, -52 + tap * 5], lPose: 'Two hand support', rPose: 'Pinch', expr: 'Focussed' };
  }],
  ['M059', 'SlideBack', 'Work & shop', (p) => {
    const push = smooth(p < 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5);
    return { tilt: -0.04 + 0.1 * push, feet: [-3, 6], headTilt: -0.05, l: [-20, -21], r: [lerp(26, 56, push), -46], rPose: 'Flat rest', expr: 'Disappointed' };
  }],
  ['M060', 'Sort', 'Work & shop', (p) => {
    const sw = Math.sin(p * Math.PI * 4);
    return { bend: 0.12, feet: [-3, 5], l: [-22 - sw * 8, -48], r: [28 + sw * 12, -48 + Math.abs(sw) * 8], lPose: 'Pinch', rPose: 'Pinch', expr: 'Focussed' };
  }],
  ['M061', 'Weigh', 'Work & shop', (p) => {
    const bal = Math.sin(p * Math.PI * 2) * 5;
    return { feet: [-3, 5], headTilt: 0.1, l: [-14, -68 + bal], r: [28, -68 - bal], lPose: 'Hook carry', rPose: 'Hook carry', expr: 'Thinking' };
  }],
  ['M062', 'PackBag', 'Work & shop', (p) => {
    const dip = Math.abs(Math.sin(p * Math.PI * 3));
    return { bend: 0.14, feet: [-3, 6], l: [-14, -48], r: [22, -62 + dip * 18], lPose: 'Wide pinch', rPose: 'Pinch', expr: 'Focussed' };
  }],
  ['M063', 'ScanItem', 'Work & shop', (p) => {
    const pass = Math.sin(smooth(p) * Math.PI * 2);
    return { feet: [-2, 4], l: [-22, -42], r: [28 + pass * 18, -54], rPose: 'Handle grip', expr: 'Neutral' };
  }],
  ['M064', 'PayCash', 'Work & shop', (p) => {
    const ext = smooth(p < 0.55 ? p / 0.55 : 1 - (p - 0.55) / 0.45 * 0.5);
    return { tilt: 0.08 * ext, feet: [-3, 6], l: [-20, -44], r: [lerp(24, 54, ext), -56], rPose: 'Pinch', expr: 'Neutral' };
  }],

  // Daily life (M065..M072)
  ['M065', 'Drink', 'Daily life', (p) => {
    const lift = smooth(p < 0.35 ? p / 0.35 : (p > 0.72 ? (1 - p) / 0.28 : 1));
    return { headTilt: -0.16 * lift, feet: [-3, 5], l: [-20, -21], r: [lerp(30, 14, lift), lerp(-46, -84, lift)], rPose: 'Cylinder grip', rWrist: -0.45 * lift, expr: lift > 0.6 ? 'Relieved' : 'Neutral' };
  }],
  ['M066', 'Eat', 'Daily life', (p) => {
    const lift = Math.abs(Math.sin(p * Math.PI * 2));
    return { feet: [-3, 5], l: [-16, -46], r: [lerp(24, 12, lift), lerp(-46, -78, lift)], rPose: 'Pinch', talk: lift * 0.4, expr: 'Happy' };
  }],
  ['M067', 'Read', 'Daily life', (p) => {
    const scan = Math.sin(p * Math.PI * 2) * 0.35;
    return { bend: 0.06, headTilt: 0.14, look: scan, feet: [-3, 5], l: [-16, -54], r: [22, -54], lPose: 'Two hand support', rPose: 'Two hand support', expr: 'Thinking' };
  }],
  ['M068', 'Write', 'Daily life', (p) => {
    const sc = Math.sin(p * Math.PI * 8) * 3;
    return { bend: 0.12, headTilt: 0.18, feet: [-3, 5], l: [-16, -46], r: [24 + sc, -48 + Math.cos(p * Math.PI * 8) * 2], lPose: 'Flat rest', rPose: 'Pencil grip', expr: 'Focussed' };
  }],
  ['M069', 'PhoneCall', 'Daily life', (p) => {
    const k = smooth(Math.min(1, p * 2.8));
    return { feet: [-3, 5], headTilt: -0.06 * k, l: [-20, -21], r: [lerp(22, 12, k), lerp(-22, -92, k)], rPose: 'Phone grip', talk: 0.5, expr: 'Curious' };
  }],
  ['M070', 'CarryBox', 'Daily life', (p, o) => {
    const sw = Math.sin(p * Math.PI * 2 * (o.cycles || 1));
    return { bend: 0.1, tilt: -0.08 + sw * 0.04, feet: [sw * 11, -sw * 11], lift: [Math.max(0, Math.cos(p * Math.PI * 2)) * 6, Math.max(0, -Math.cos(p * Math.PI * 2)) * 6], l: [14, -52], r: [34, -52], lPose: 'Two hand support', rPose: 'Two hand support', expr: 'Focussed' };
  }],
  ['M071', 'OpenDoor', 'Daily life', (p) => {
    const reach = p < 0.4 ? smooth(p / 0.4) : 1;
    const pull = p >= 0.4 ? smooth((p - 0.4) / 0.6) : 0;
    return { tilt: 0.1 * reach - 0.14 * pull, feet: [-4, 8], l: [-20, -21], r: [lerp(22, 52, reach) - pull * 26, -54], rPose: 'Handle grip', rWrist: pull * 0.35 };
  }],
  ['M072', 'Cycle', 'Daily life', (p, o) => {
    const ph = p * Math.PI * 2 * (o.cycles || 1.5);
    const s = Math.sin(ph), c = Math.cos(ph);
    return { bend: 0.34, tilt: 0.24, feet: [s * 11, -s * 11], lift: [11 + c * 7, 11 - c * 7], footAngles: [0.12, 0.12], l: [22, -46], r: [30, -46], lPose: 'Handle grip', rPose: 'Handle grip', expr: 'Focussed' };
  }],
];

export const MOVES = MOVE_TABLE.map(([id, name, group, evalFn]) => ({ id, name, group, evalFn, status: STATUS.IMPLEMENTED }));

const BY_KEY = new Map();
for (const m of MOVES) {
  BY_KEY.set(m.id.toLowerCase(), m);
  BY_KEY.set(m.name.toLowerCase(), m);
}

export function resolveMove(key = 'Walk') {
  return strictResolve(BY_KEY, key, 'move');
}

export function evalMove(moveKey, phase, opt = {}) {
  const m = resolveMove(moveKey);
  return m.evalFn(clamp(phase, 0, 1), opt);
}

export function blendPose(a, b, t) {
  const k = smooth(t);
  const pair = (va = [0, 0], vb = [0, 0]) => [lerp(va[0], vb[0], k), lerp(va[1], vb[1], k)];
  return {
    bend: lerp(a.bend || 0, b.bend || 0, k),
    tilt: lerp(a.tilt || 0, b.tilt || 0, k),
    headTilt: lerp(a.headTilt || 0, b.headTilt || 0, k),
    look: lerp(a.look || 0, b.look || 0, k),
    talk: lerp(a.talk || 0, b.talk || 0, k),
    turn: k < 0.5 ? (a.turn ?? 1) : (b.turn ?? 1),
    feet: pair(a.feet, b.feet),
    lift: pair(a.lift, b.lift),
    l: pair(a.l || [-20, -21], b.l || [-20, -21]),
    r: pair(a.r || [22, -21], b.r || [22, -21]),
    lWrist: lerp(a.lWrist || 0, b.lWrist || 0, k),
    rWrist: lerp(a.rWrist || 0, b.rWrist || 0, k),
    lPose: k < 0.5 ? (a.lPose || 'Relaxed') : (b.lPose || 'Relaxed'),
    rPose: k < 0.5 ? (a.rPose || 'Relaxed') : (b.rPose || 'Relaxed'),
    expr: k < 0.5 ? (a.expr || 'Neutral') : (b.expr || 'Neutral'),
  };
}

/**
 * Chain an ordered sequence of moves: [{ move, start, end, cycles }] -> evaluated pose at frame f.
 */
export function chainMoves(f, sequence) {
  if (!sequence || !sequence.length) return evalMove('Walk', 0);
  let active = sequence[0];
  for (let i = 0; i < sequence.length; i++) {
    const seg = sequence[i];
    if (f >= seg.start) active = seg;
  }
  const span = Math.max(1, active.end - active.start);
  const ph = clamp((f - active.start) / span, 0, 1);
  return evalMove(active.move, ph, active);
}
