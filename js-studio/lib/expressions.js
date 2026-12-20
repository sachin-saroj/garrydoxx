import { INK, oval, path2d, seg, quadSeg } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 50 distinct authored facial expression specs matching library.json order
const SPEC_LIST = [
  ['EX01', 'Happy',         { browY: -1.5, browTilt: 0.25, browArch: 1.5, eyeOpen: 1.0, pupil: 1.05, mouth: 'smile', mouthW: 7.5, blush: 0.9 }],
  ['EX02', 'Confused',      { browY: -1.0, browTilt: -0.6, browR_off: -2.2, eyeOpen: 0.95, pupil: 0.95, mouth: 'wavy', mouthW: 5.5 }],
  ['EX03', 'Suspicious',    { browY: 2.0, browTilt: -0.55, eyeOpen: 0.52, lidTop: 0.45, pupil: 0.85, mouth: 'flat_side', mouthW: 6.0 }],
  ['EX04', 'Disgusted',     { browY: 1.8, browTilt: -0.7, eyeOpen: 0.62, lidBot: 0.35, pupil: 0.85, mouth: 'squig', mouthW: 6.5, noseScrunch: true }],
  ['EX05', 'Shocked',       { browY: -4.5, browTilt: 0.35, browArch: 2.5, eyeOpen: 1.25, pupil: 0.62, mouth: 'o_big', mouthW: 5.5, sweat: 0.4 }],
  ['EX06', 'Terrified',     { browY: -4.8, browTilt: 0.8, browArch: 2.8, eyeOpen: 1.3, pupil: 0.5, mouth: 'scream', mouthW: 6.8, sweat: 1.0 }],
  ['EX07', 'Embarrassed',   { browY: -1.5, browTilt: 0.6, eyeOpen: 0.78, pupil: 0.9, mouth: 'sheepish', mouthW: 6.0, blush: 1.4, sweat: 0.7 }],
  ['EX08', 'Proud',         { browY: -2.0, browTilt: 0.2, eyeOpen: 0.72, lidTop: 0.25, pupil: 1.0, mouth: 'smirk_big', mouthW: 7.5, sparkle: true }],
  ['EX09', 'Arrogant',      { browY: -1.2, browTilt: -0.35, browR_off: -2.0, eyeOpen: 0.65, lidTop: 0.35, mouth: 'smirk', mouthW: 6.5 }],
  ['EX10', 'Evil smile',    { browY: 1.2, browTilt: -0.9, eyeOpen: 0.85, pupil: 0.82, mouth: 'grin_sharp', mouthW: 8.5 }],
  ['EX11', 'Fake smile',    { browY: 0.2, browTilt: 0.3, eyeOpen: 0.85, lidBot: 0.2, pupil: 0.95, mouth: 'teeth_tight', mouthW: 7.5, sweat: 0.5 }],
  ['EX12', 'Nervous laugh', { browY: -1.8, browTilt: 0.7, eyeOpen: 0.75, lidBot: 0.3, pupil: 0.88, mouth: 'teeth_open', mouthW: 7.2, sweat: 0.9, blush: 0.7 }],
  ['EX13', 'Crying',        { browY: -1.2, browTilt: 0.9, eyeOpen: 0.35, mouth: 'wail', mouthW: 6.2, tear: 1.0 }],
  ['EX14', 'Laughing tears',{ browY: -2.5, browTilt: 0.4, eyeOpen: 0.22, mouth: 'laugh_big', mouthW: 8.5, tear: 0.7, blush: 1.0 }],
  ['EX15', 'Exhausted',     { browY: 1.5, browTilt: 0.45, eyeOpen: 0.42, lidTop: 0.5, pupil: 0.9, mouth: 'droop', mouthW: 5.5, bag: 1.0, sweat: 0.4 }],
  ['EX16', 'Realisation',   { browY: -3.8, browTilt: 0.25, eyeOpen: 1.18, pupil: 0.78, mouth: 'oh_small', mouthW: 3.4, sparkle: true }],
  ['EX17', 'Disappointed',  { browY: 1.4, browTilt: 0.5, eyeOpen: 0.6, lidTop: 0.38, mouth: 'frown', mouthW: 6.0 }],
  ['EX18', 'Deadpan',       { browY: 0.6, browTilt: 0.0, eyeOpen: 0.68, lidTop: 0.34, pupil: 0.98, mouth: 'flat', mouthW: 5.2 }],
  ['EX19', 'Angry',         { browY: 2.2, browTilt: -0.95, eyeOpen: 0.85, pupil: 0.85, mouth: 'snarl', mouthW: 6.8, anger: 0.6 }],
  ['EX20', 'Thinking',      { browY: -0.6, browTilt: -0.45, browR_off: -1.8, eyeOpen: 0.82, gazeY: -1.4, mouth: 'purse', mouthW: 3.5 }],
  ['EX21', 'Neutral',       { browY: 0.0, browTilt: 0.0, eyeOpen: 1.0, pupil: 1.0, mouth: 'soft_flat', mouthW: 5.5 }],
  ['EX22', 'Curious',       { browY: -2.4, browTilt: 0.35, browR_off: -1.2, eyeOpen: 1.08, pupil: 1.06, mouth: 'small_o', mouthW: 2.6 }],
  ['EX23', 'Delighted',     { browY: -2.8, browTilt: 0.2, browArch: 2.0, eyeOpen: 1.08, pupil: 1.12, mouth: 'laugh_big', mouthW: 8.0, blush: 1.1, sparkle: true }],
  ['EX24', 'Relieved',      { browY: -1.6, browTilt: 0.45, eyeOpen: 0.28, mouth: 'smile', mouthW: 6.5, sweat: 0.3 }],
  ['EX25', 'Hopeful',       { browY: -2.2, browTilt: 0.4, eyeOpen: 1.08, gazeY: -0.8, pupil: 1.12, mouth: 'smile_soft', mouthW: 6.2, sparkle: true }],
  ['EX26', 'Anxious',       { browY: -2.0, browTilt: 0.75, eyeOpen: 1.05, pupil: 0.74, mouth: 'wobble', mouthW: 5.8, sweat: 0.8 }],
  ['EX27', 'Puzzled',       { browY: -0.8, browTilt: -0.35, browR_off: -2.4, eyeOpen: 0.9, pupil: 0.95, mouth: 'flat_side', mouthW: 4.5 }],
  ['EX28', 'Jealous',       { browY: 1.6, browTilt: -0.75, eyeOpen: 0.58, lidTop: 0.4, gazeX: 1.6, mouth: 'frown_tight', mouthW: 5.2 }],
  ['EX29', 'Admiring',      { browY: -2.0, browTilt: 0.25, eyeOpen: 1.12, pupil: 1.18, mouth: 'smile_soft', mouthW: 6.5, blush: 1.0, sparkle: true }],
  ['EX30', 'Bored',         { browY: 1.2, browTilt: 0.1, eyeOpen: 0.44, lidTop: 0.55, mouth: 'flat', mouthW: 4.8 }],
  ['EX31', 'Drowsy',        { browY: 1.6, browTilt: 0.2, eyeOpen: 0.3, lidTop: 0.66, mouth: 'yawn_small', mouthW: 3.5, bag: 0.7 }],
  ['EX32', 'Determined',    { browY: 1.5, browTilt: -0.75, eyeOpen: 0.88, pupil: 0.96, mouth: 'set_firm', mouthW: 6.2 }],
  ['EX33', 'Focussed',      { browY: 1.2, browTilt: -0.45, eyeOpen: 0.8, lidBot: 0.22, pupil: 0.92, mouth: 'flat', mouthW: 4.5 }],
  ['EX34', 'Startled',      { browY: -4.2, browTilt: 0.4, eyeOpen: 1.22, pupil: 0.65, mouth: 'oh_med', mouthW: 4.6 }],
  ['EX35', 'Surprised',     { browY: -3.6, browTilt: 0.3, browArch: 2.0, eyeOpen: 1.16, pupil: 0.85, mouth: 'oh_med', mouthW: 4.4 }],
  ['EX36', 'Panicked',      { browY: -4.4, browTilt: 0.85, eyeOpen: 1.28, pupil: 0.52, mouth: 'wail', mouthW: 6.8, sweat: 1.1 }],
  ['EX37', 'Grateful',      { browY: -1.8, browTilt: 0.5, eyeOpen: 0.3, mouth: 'smile', mouthW: 6.8, blush: 0.9 }],
  ['EX38', 'Apologetic',    { browY: -1.4, browTilt: 0.72, eyeOpen: 0.82, pupil: 0.96, mouth: 'sheepish', mouthW: 5.5, sweat: 0.5 }],
  ['EX39', 'Frustrated',    { browY: 2.0, browTilt: -0.85, eyeOpen: 0.5, mouth: 'teeth_tight', mouthW: 6.8, anger: 0.5 }],
  ['EX40', 'Smug',          { browY: -1.2, browTilt: -0.35, browR_off: -1.4, eyeOpen: 0.68, lidTop: 0.3, mouth: 'smirk_big', mouthW: 7.2 }],
  ['EX41', 'Playful',       { browY: -1.8, browTilt: 0.3, eyeOpen: 0.95, eyeOpenR: 0.22, pupil: 1.05, mouth: 'grin_tongue', mouthW: 7.0, blush: 0.7 }],
  ['EX42', 'Grieving',      { browY: 0.5, browTilt: 0.95, eyeOpen: 0.4, lidTop: 0.5, mouth: 'frown', mouthW: 5.5, tear: 0.8, bag: 0.7 }],
  ['EX43', 'Worried',       { browY: -1.2, browTilt: 0.8, eyeOpen: 0.95, pupil: 0.82, mouth: 'frown', mouthW: 5.6, sweat: 0.5 }],
  ['EX44', 'Incredulous',   { browY: -2.4, browTilt: -0.5, browR_off: -2.6, eyeOpen: 1.08, pupil: 0.78, mouth: 'flat_side', mouthW: 5.5 }],
  ['EX45', 'Awestruck',     { browY: -4.0, browTilt: 0.25, browArch: 2.4, eyeOpen: 1.24, pupil: 1.2, mouth: 'o_big', mouthW: 5.2, sparkle: true }],
  ['EX46', 'Shy',           { browY: -1.0, browTilt: 0.55, eyeOpen: 0.78, gazeX: -1.2, gazeY: 0.8, mouth: 'smile_tiny', mouthW: 3.5, blush: 1.3 }],
  ['EX47', 'Impatient',     { browY: 1.4, browTilt: -0.5, eyeOpen: 0.58, lidTop: 0.4, gazeX: 1.4, mouth: 'puff', mouthW: 5.2 }],
  ['EX48', 'Regretful',     { browY: -0.4, browTilt: 0.78, eyeOpen: 0.62, gazeY: 1.2, mouth: 'wobble', mouthW: 5.0 }],
  ['EX49', 'Triumphant',    { browY: -2.4, browTilt: -0.4, eyeOpen: 1.05, pupil: 1.08, mouth: 'laugh_big', mouthW: 8.6, sparkle: true }],
  ['EX50', 'Concerned',     { browY: -0.9, browTilt: 0.68, eyeOpen: 0.92, pupil: 0.92, mouth: 'frown_soft', mouthW: 5.2 }],
];

export const EXPRESSIONS = SPEC_LIST.map(([id, name, params], idx) => ({
  id,
  code: `E${String(idx + 1).padStart(3, '0')}`,
  name,
  params,
  status: STATUS.IMPLEMENTED,
}));

const BY_KEY = new Map();
for (const e of EXPRESSIONS) {
  BY_KEY.set(e.id.toLowerCase(), e);
  BY_KEY.set(e.code.toLowerCase(), e);
  BY_KEY.set(e.name.toLowerCase(), e);
}

export function resolveExpression(key = 'Neutral') {
  return strictResolve(BY_KEY, key, 'expression');
}

export function drawExpression(c, opts = {}) {
  const {
    expr = 'Neutral',
    lookX = 0,
    lookY = 0,
    blink = false,
    talk = 0,
    eyeCenterX = 5,
    eyeCenterY = -1,
    eyeSpan = 10,
    blushColor = '#ffb09a99',
    browColor = INK,
    scale = 1,
  } = opts;

  const spec = typeof expr === 'string' ? resolveExpression(expr).params : expr;
  c.save();
  c.scale(scale, scale);

  const gx = lookX * 1.9 + (spec.gazeX || 0);
  const gy = lookY * 1.6 + (spec.gazeY || 0);

  for (const side of [-1, 1]) {
    const x = eyeCenterX + side * eyeSpan;
    const y = eyeCenterY;
    const isRight = side === 1;
    const open = blink ? 0.05 : Math.max(0.05, isRight && spec.eyeOpenR !== undefined ? spec.eyeOpenR : (spec.eyeOpen ?? 1.0));
    const blush = spec.blush ?? 0.55;
    if (blush > 0.05) {
      oval(c, x + side * 4, y + 9, 5 * Math.min(1.4, blush), 2.35 * Math.min(1.4, blush), blushColor);
    }
    if (spec.bag) {
      quadSeg(c, x - 4.5, y + 7.2, x, y + 9.2, x + 4.5, y + 7.2, 1.1 * spec.bag, '#8c697888');
    }
    if (open <= 0.25) {
      const curve = open <= 0.1 ? 0 : (spec.mouth?.includes('laugh') || spec.mouth?.includes('smile') ? -2.2 : 1.6);
      quadSeg(c, x - 4.2, y, x, y + curve, x + 4.2, y, 1.8, INK);
    } else {
      const rx = 5.2;
      const ry = 5.85 * Math.min(1.22, open);
      oval(c, x, y, rx, ry, '#ffffff', 1.3);
      const pr = 2.65 * (spec.pupil ?? 1.0);
      const py = 3.45 * (spec.pupil ?? 1.0) * Math.min(1.15, open);
      oval(c, x + gx, y + gy, pr, py, INK);
      oval(c, x + 0.8 + gx, y - 1 + gy, Math.max(0.65, pr * 0.32), Math.max(0.75, py * 0.3), '#ffffff');
      if (spec.sparkle) {
        oval(c, x - 1.1 + gx, y + 1.1 + gy, 0.7, 0.7, '#fff7c4');
      }
      if (spec.lidTop) {
        const lidY = y - ry + ry * 2 * spec.lidTop;
        c.save();
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, Math.PI, 0, false);
        c.lineTo(x + rx, lidY);
        c.lineTo(x - rx, lidY);
        c.closePath();
        c.fillStyle = '#f2d9c9';
        c.fill();
        seg(c, x - rx, lidY, x + rx, lidY, 1.4, INK);
        c.restore();
      }
    }
    if (spec.tear && side === 1) {
      path2d(c, `M${x + 2} ${y + 5} Q${x + 6} ${y + 11} ${x + 3} ${y + 15} Q${x} ${y + 11} ${x + 2} ${y + 5}Z`, '#7fd2ff', 0.9, '#2c6890');
    }

    // Eyebrows
    const by = y - 9 + (spec.browY || 0) + (isRight ? (spec.browR_off || 0) : 0);
    const tilt = (spec.browTilt || 0) * 2.1 * side;
    const arch = spec.browArch || 0;
    quadSeg(c, x - 4.0, by - tilt, x, by - arch, x + 4.0, by + tilt, 2.0, browColor);
  }

  // Comic accents
  if (spec.sweat) {
    const sx = eyeCenterX - eyeSpan - 9;
    const sy = eyeCenterY - 6;
    path2d(c, `M${sx} ${sy} Q${sx + 3.5} ${sy + 5} ${sx} ${sy + 9} Q${sx - 3.5} ${sy + 5} ${sx} ${sy}Z`, '#90dcff', 1.0, '#2a5a7a');
  }
  if (spec.anger) {
    const ax = eyeCenterX + eyeSpan + 7;
    const ay = eyeCenterY - 12;
    path2d(c, `M${ax - 3} ${ay - 2} Q${ax} ${ay} ${ax - 3} ${ay + 2} M${ax + 3} ${ay - 2} Q${ax} ${ay} ${ax + 3} ${ay + 2}`, null, 1.4, '#d93732');
  }

  // Mouth (articulated + speech blend)
  const mx = eyeCenterX;
  const my = eyeCenterY + 13;
  const mw = spec.mouthW || 5.6;
  const mType = spec.mouth || 'soft_flat';

  if (talk > 0.12) {
    const openH = 2.0 + talk * 4.4;
    oval(c, mx, my + 1, mw * 0.72, openH, INK);
    if (openH > 2.8) {
      oval(c, mx, my + 1 + openH * 0.38, mw * 0.42, openH * 0.36, '#ff7774');
    }
    if (openH > 3.6) {
      path2d(c, `M${mx - mw * 0.45} ${my + 1 - openH * 0.45} L${mx + mw * 0.45} ${my + 1 - openH * 0.45}`, null, 1.3, '#ffffff');
    }
  } else if (mType === 'smile' || mType === 'smile_soft' || mType === 'smile_tiny') {
    const drop = mType === 'smile' ? 3.5 : 2.1;
    quadSeg(c, mx - mw * 0.65, my - 1, mx, my + drop, mx + mw * 0.65, my - 1, 1.55, INK);
  } else if (mType === 'laugh_big' || mType === 'grin_tongue') {
    path2d(c, `M${mx - mw * 0.72} ${my - 1} L${mx + mw * 0.72} ${my - 1} Q${mx} ${my + 9} ${mx - mw * 0.72} ${my - 1}Z`, INK, 1.2, INK);
    oval(c, mx, my + 3.5, mw * 0.38, 1.8, '#ff7774');
  } else if (mType === 'teeth_tight' || mType === 'teeth_open' || mType === 'grin_sharp') {
    path2d(c, `M${mx - mw * 0.65} ${my - 1.5} Q${mx} ${my + (mType === 'grin_sharp' ? 3 : 0.5)} ${mx + mw * 0.65} ${my - 1.5} Q${mx} ${my + 4.5} ${mx - mw * 0.65} ${my - 1.5}Z`, '#ffffff', 1.3, INK);
    seg(c, mx - mw * 0.5, my + 1, mx + mw * 0.5, my + 1, 0.9, INK);
  } else if (mType === 'smirk' || mType === 'smirk_big') {
    quadSeg(c, mx - mw * 0.4, my + 0.5, mx + mw * 0.25, my + 1.5, mx + mw * 0.75, my - 2.2, 1.6, INK);
  } else if (mType === 'frown' || mType === 'frown_soft' || mType === 'frown_tight' || mType === 'droop') {
    quadSeg(c, mx - mw * 0.6, my + 2.2, mx, my - 2.4, mx + mw * 0.6, my + 2.2, 1.55, INK);
  } else if (mType === 'o_big' || mType === 'oh_med' || mType === 'oh_small' || mType === 'small_o' || mType === 'purse' || mType === 'yawn_small') {
    const r = mType === 'o_big' ? 4.4 : (mType === 'oh_med' ? 3.2 : 2.1);
    oval(c, mx, my + 1, r * 0.85, r, INK);
    if (r >= 3.2) oval(c, mx, my + 2.3, r * 0.45, r * 0.45, '#ff7774');
  } else if (mType === 'scream' || mType === 'wail' || mType === 'snarl') {
    path2d(c, `M${mx - mw * 0.6} ${my + 3} Q${mx} ${my - 4} ${mx + mw * 0.6} ${my + 3} Q${mx} ${my + 7} ${mx - mw * 0.6} ${my + 3}Z`, INK, 1.2, INK);
    oval(c, mx, my + 3.2, mw * 0.3, 1.5, '#ff7774');
  } else if (mType === 'wavy' || mType === 'wobble' || mType === 'squig' || mType === 'sheepish') {
    path2d(c, `M${mx - mw * 0.65} ${my + 1} Q${mx - mw * 0.2} ${my - 2} ${mx} ${my + 1} Q${mx + mw * 0.25} ${my + 3.5} ${mx + mw * 0.65} ${my}`, null, 1.5, INK);
  } else if (mType === 'puff') {
    seg(c, mx - mw * 0.55, my + 0.5, mx + mw * 0.55, my + 0.5, 1.5, INK);
    quadSeg(c, mx - mw * 0.6, my - 1.5, mx - mw * 0.85, my + 0.5, mx - mw * 0.6, my + 2.5, 1.2, INK);
  } else if (mType === 'flat_side') {
    seg(c, mx - mw * 0.3, my + 0.8, mx + mw * 0.65, my + 0.2, 1.5, INK);
  } else {
    seg(c, mx - mw * 0.55, my + 0.6, mx + mw * 0.55, my + 0.6, 1.5, INK);
  }

  c.restore();
}
