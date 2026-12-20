import { INK, oval, path2d, seg, mixHex } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 25 functionally distinct hand poses with palm contour, opposing thumb, finger grouping & grip constraints
const HAND_SPECS = [
  ['HP01', 'Relaxed',         { palmShape: 'cupped', curl: [0.35, 0.42, 0.50, 0.58], thumb: 0.45, spread: 0.08, gripType: 'none',     wrap: false, fingerMode: 'mitt' }],
  ['HP02', 'Open palm',       { palmShape: 'wide',   curl: [0.04, 0.05, 0.06, 0.08], thumb: -0.65, spread: 0.36, gripType: 'flat',    wrap: false, fingerMode: 'spread' }],
  ['HP03', 'Pinch',           { palmShape: 'taper',  curl: [0.72, 0.58, 0.72, 0.80], thumb: 0.92, spread: 0.06, gripType: 'pinch',    wrap: true,  fingerMode: 'pinch', pinchTip: [8.2, -1.5] }],
  ['HP04', 'Wide pinch',      { palmShape: 'taper',  curl: [0.46, 0.48, 0.60, 0.70], thumb: 0.55, spread: 0.16, gripType: 'pinch',    wrap: true,  fingerMode: 'pinch', pinchTip: [9.0, -2.6] }],
  ['HP05', 'Cylinder grip',   { palmShape: 'cupped', curl: [0.85, 0.86, 0.88, 0.90], thumb: 0.75, spread: 0.05, gripType: 'cylinder', wrap: true,  fingerMode: 'wrap' }],
  ['HP06', 'Phone grip',      { palmShape: 'wide',   curl: [0.76, 0.76, 0.78, 0.80], thumb: 0.28, spread: 0.10, gripType: 'slab',     wrap: true,  fingerMode: 'wrap' }],
  ['HP07', 'Handle grip',     { palmShape: 'fist',   curl: [0.92, 0.94, 0.95, 0.96], thumb: 0.88, spread: 0.03, gripType: 'handle',   wrap: true,  fingerMode: 'wrap' }],
  ['HP08', 'Pencil grip',     { palmShape: 'taper',  curl: [0.68, 0.62, 0.82, 0.88], thumb: 0.88, spread: 0.05, gripType: 'tripod',   wrap: true,  fingerMode: 'pinch', pinchTip: [7.5, 0.9] }],
  ['HP09', 'Two hand support',{ palmShape: 'flat',   curl: [0.16, 0.18, 0.20, 0.22], thumb: 0.12, spread: 0.12, gripType: 'cradle',   wrap: false, fingerMode: 'mitt' }],
  ['HP10', 'Point',           { palmShape: 'fist',   curl: [0.02, 0.90, 0.92, 0.94], thumb: 0.72, spread: 0.06, gripType: 'none',     wrap: false, fingerMode: 'point', pointLen: 10.5 }],
  ['HP11', 'Fist',            { palmShape: 'fist',   curl: [0.96, 0.96, 0.97, 0.97], thumb: 0.96, spread: 0.02, gripType: 'none',     wrap: false, fingerMode: 'mitt' }],
  ['HP12', 'Thumbs up',       { palmShape: 'fist',   curl: [0.94, 0.95, 0.96, 0.96], thumb: -1.30, spread: 0.03, gripType: 'none',    wrap: false, fingerMode: 'mitt' }],
  ['HP13', 'Thumbs down',     { palmShape: 'fist',   curl: [0.94, 0.95, 0.96, 0.96], thumb: 1.38, spread: 0.03, gripType: 'none',     wrap: false, fingerMode: 'mitt' }],
  ['HP14', 'Wave',            { palmShape: 'wide',   curl: [0.06, 0.08, 0.10, 0.12], thumb: -0.52, spread: 0.42, gripType: 'none',    wrap: false, fingerMode: 'spread' }],
  ['HP15', 'Salute',          { palmShape: 'flat',   curl: [0.03, 0.04, 0.05, 0.05], thumb: 0.18, spread: 0.02, gripType: 'none',     wrap: false, fingerMode: 'mitt' }],
  ['HP16', 'Flat rest',       { palmShape: 'flat',   curl: [0.12, 0.14, 0.16, 0.18], thumb: 0.10, spread: 0.05, gripType: 'surface',  wrap: false, fingerMode: 'mitt' }],
  ['HP17', 'Catch cup',       { palmShape: 'cupped', curl: [0.45, 0.45, 0.48, 0.50], thumb: -0.25, spread: 0.18, gripType: 'catch',   wrap: true,  fingerMode: 'mitt' }],
  ['HP18', 'Throw release',   { palmShape: 'wide',   curl: [0.16, 0.18, 0.22, 0.28], thumb: -0.55, spread: 0.35, gripType: 'release', wrap: false, fingerMode: 'spread' }],
  ['HP19', 'Knuckle rest',    { palmShape: 'fist',   curl: [0.80, 0.82, 0.84, 0.86], thumb: 0.58, spread: 0.04, gripType: 'surface',  wrap: false, fingerMode: 'mitt' }],
  ['HP20', 'Hook carry',      { palmShape: 'cupped', curl: [0.84, 0.86, 0.88, 0.90], thumb: 0.30, spread: 0.05, gripType: 'hook',     wrap: true,  fingerMode: 'wrap' }],
  ['HP21', 'Palm offer',      { palmShape: 'flat',   curl: [0.10, 0.12, 0.14, 0.16], thumb: -0.35, spread: 0.22, gripType: 'tray',    wrap: false, fingerMode: 'mitt' }],
  ['HP22', 'Namaste',         { palmShape: 'flat',   curl: [0.02, 0.03, 0.03, 0.04], thumb: 0.15, spread: 0.02, gripType: 'none',     wrap: false, fingerMode: 'mitt' }],
  ['HP23', 'Push brace',      { palmShape: 'wide',   curl: [0.10, 0.12, 0.14, 0.16], thumb: -0.58, spread: 0.30, gripType: 'push',    wrap: false, fingerMode: 'spread' }],
  ['HP24', 'Pull grip',       { palmShape: 'fist',   curl: [0.88, 0.90, 0.92, 0.94], thumb: 0.72, spread: 0.04, gripType: 'pull',     wrap: true,  fingerMode: 'wrap' }],
  ['HP25', 'Soft touch',      { palmShape: 'taper',  curl: [0.14, 0.26, 0.34, 0.42], thumb: 0.22, spread: 0.14, gripType: 'touch',   wrap: false, fingerMode: 'point', pointLen: 8.2 }],
];

export const HAND_POSES = HAND_SPECS.map(([id, name, params], idx) => ({
  id,
  code: `P${String(idx + 1).padStart(3, '0')}`,
  name,
  params,
  status: STATUS.IMPLEMENTED,
}));

const BY_KEY = new Map();
for (const h of HAND_POSES) {
  BY_KEY.set(h.id.toLowerCase(), h);
  BY_KEY.set(h.code.toLowerCase(), h);
  BY_KEY.set(h.name.toLowerCase(), h);
}

export function resolveHandPose(key = 'Relaxed') {
  return strictResolve(BY_KEY, key, 'hand_pose');
}

function drawJointedFinger(c, bx, by, ang, len, curl, fill, thickness = 2.1) {
  const s1 = len * 0.56;
  const s2 = len * 0.46;
  const jx = bx + Math.cos(ang) * s1;
  const jy = by + Math.sin(ang) * s1;
  const a2 = ang + curl * 1.25;
  const tx = jx + Math.cos(a2) * s2;
  const ty = jy + Math.sin(a2) * s2;
  c.beginPath();
  c.moveTo(bx, by);
  c.quadraticCurveTo(jx, jy, tx, ty);
  c.strokeStyle = INK;
  c.lineWidth = thickness + 1.5;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = fill;
  c.lineWidth = thickness;
  c.stroke();
  return [tx, ty];
}

function drawPalmContour(c, shape, skin, skinShadow) {
  if (shape === 'fist') {
    path2d(c, 'M-4.8 -3.6 Q1 -5.2 5.4 -3.4 Q6.4 0 5.0 4.0 Q0 5.0 -4.8 3.6 Q-6.0 0 -4.8 -3.6 Z', skin, 1.35);
  } else if (shape === 'wide') {
    path2d(c, 'M-4.8 -4.0 Q1.5 -5.6 5.8 -4.2 Q6.6 0 5.6 4.4 Q0.5 5.4 -4.8 3.8 Q-6.0 0 -4.8 -4.0 Z', skin, 1.35);
  } else if (shape === 'taper') {
    path2d(c, 'M-4.6 -3.5 Q1.2 -4.8 5.2 -2.8 Q6.0 0.5 4.4 3.6 Q-0.5 4.6 -4.6 3.2 Q-5.6 0 -4.6 -3.5 Z', skin, 1.35);
  } else if (shape === 'flat') {
    path2d(c, 'M-5.2 -2.6 Q1.2 -3.8 6.0 -2.4 Q6.5 0.4 5.4 3.0 Q0.5 3.8 -5.0 2.6 Q-6.0 0 -5.2 -2.6 Z', skin, 1.35);
  } else {
    path2d(c, 'M-4.8 -3.8 Q1.2 -5.0 5.4 -3.6 Q6.2 0 5.0 3.8 Q0.2 4.8 -4.8 3.4 Q-5.8 0 -4.8 -3.8 Z', skin, 1.35);
  }
  oval(c, -0.6, 1.0, 3.3, 2.3, skinShadow);
}

/**
 * Anatomically logical stylized hand renderer:
 * - layer='back': renders rear fingers behind the prop
 * - layer='front': renders palm heel, curled wrap fingertips (if wrapping), and opposing thumb in front of the prop
 * - layer='all': renders complete hand when no prop is held
 */
export function drawHand(c, opts = {}) {
  const {
    x = 0,
    y = 0,
    pose = 'Relaxed',
    wristAngle = 0,
    skin = '#fff5ea',
    skinShadow = '#e6c2ae',
    mirror = 1,
    layer = 'all',
    scale = 1,
    gripPressure = 1,
  } = opts;

  const spec = typeof pose === 'string' ? resolveHandPose(pose).params : pose;
  c.save();
  c.translate(x, y);
  c.scale(mirror * scale, scale);
  c.rotate(wristAngle);

  const curlScale = 0.85 + 0.15 * gripPressure;
  const fLens = [spec.pointLen || 6.6, 7.2, 6.5, 5.4];

  if (layer === 'all' || layer === 'back') {
    if (spec.fingerMode === 'spread') {
      for (let i = 0; i < 4; i++) {
        const ang = -0.58 + i * (0.30 + spec.spread * 0.42);
        drawJointedFinger(c, 3.6, -2.8 + i * 1.8, ang, fLens[i], spec.curl[i], i >= 2 ? skinShadow : skin, 1.85);
      }
    } else if (spec.fingerMode === 'point') {
      // Extended index finger + tucked mitt for remaining 3 fingers
      drawJointedFinger(c, 4.0, -2.5, -0.1, fLens[0], spec.curl[0], skin, 2.0);
      for (let i = 1; i < 4; i++) {
        drawJointedFinger(c, 3.2, -1.0 + i * 1.4, 0.25 + i * 0.15, 4.8, spec.curl[i], skinShadow, 1.8);
      }
    } else if (spec.fingerMode === 'pinch') {
      // Index meets opposing thumb; middle/ring/pinky curl neatly behind
      drawJointedFinger(c, 3.8, -2.4, 0.22, 7.0, spec.curl[0] * curlScale, skin, 2.0);
      for (let i = 1; i < 4; i++) {
        drawJointedFinger(c, 3.0, -0.8 + i * 1.3, 0.42 + i * 0.12, 5.2, spec.curl[i], skinShadow, 1.75);
      }
    } else if (spec.fingerMode === 'wrap') {
      // Rear fingers extend out from palm back behind cylindrical/handle object
      for (let i = 0; i < 4; i++) {
        const ang = -0.25 + i * 0.16;
        drawJointedFinger(c, 3.6, -2.8 + i * 1.8, ang, fLens[i], spec.curl[i] * 0.55, i >= 2 ? skinShadow : skin, 1.9);
      }
    } else {
      // Grouped natural mitt (clean silhouette without crab-claw splay!)
      const avgCurl = spec.curl.reduce((a, b) => a + b, 0) / 4;
      const tipX = 5.4 + Math.cos(avgCurl * 1.1) * 4.2;
      const tipY = 0.4 + Math.sin(avgCurl * 1.1) * 3.8;
      path2d(c, `M2.5 -3.6 Q${tipX + 1.5} -3.4 ${tipX} ${tipY} Q${tipX - 1} ${tipY + 4.2} 2.2 3.8 Z`, skinShadow, 1.3);
      if (avgCurl > 0.35) {
        seg(c, 4.5, -0.5, tipX - 1.2, tipY + 0.2, 0.9, INK);
        seg(c, 4.0, 1.6, tipX - 1.6, tipY + 2.0, 0.9, INK);
      }
    }
  }

  if (layer === 'all' || layer === 'front') {
    drawPalmContour(c, spec.palmShape, skin, skinShadow);

    // When wrapping around a prop, draw curled near fingertip pads gripping front surface
    if (spec.wrap) {
      if (spec.fingerMode === 'pinch') {
        oval(c, 6.2, -1.6, 1.85, 1.3, skin, 0.95, 0.25);
      } else {
        for (let i = 0; i < 3; i++) {
          oval(c, 4.8, -2.0 + i * 2.1, 2.0, 1.3, skin, 0.95, 0.15);
        }
      }
    }

    // Jointed opposing thumb (metacarpal + tip pad)
    const tAng = spec.thumb;
    const tx1 = 0.6 + Math.cos(tAng * 0.65) * 3.2;
    const ty1 = -2.2 + Math.sin(tAng * 0.65) * 2.4;
    const tx2 = tx1 + Math.cos(tAng) * 3.2;
    const ty2 = ty1 + Math.sin(tAng) * 2.6;
    c.beginPath();
    c.moveTo(-1.2, -1.8);
    c.quadraticCurveTo(tx1, ty1, tx2, ty2);
    c.strokeStyle = INK;
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.stroke();
    c.strokeStyle = skin;
    c.lineWidth = 2.15;
    c.stroke();
    oval(c, tx2, ty2, 1.55, 1.2, skin, 0.85, tAng);
  }

  c.restore();

  const cos = Math.cos(wristAngle), sin = Math.sin(wristAngle);
  const toWorld = (lx, ly) => [
    x + mirror * scale * (lx * cos - ly * sin),
    y + scale * (lx * sin + ly * cos),
  ];
  const thumbLocal = [
    0.6 + Math.cos(spec.thumb * 0.65) * 3.2 + Math.cos(spec.thumb) * 3.2,
    -2.2 + Math.sin(spec.thumb * 0.65) * 2.4 + Math.sin(spec.thumb) * 2.6,
  ];
  const indexLocal = spec.pinchTip || [6.2, -1.8];
  return {
    palm: [x, y],
    thumbTip: toWorld(thumbLocal[0], thumbLocal[1]),
    indexTip: toWorld(indexLocal[0], indexLocal[1]),
    gripSocket: toWorld(4.2, 0.0),
    gripType: spec.gripType,
  };
}
