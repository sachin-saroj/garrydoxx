import { oval, path2d, seg, quadSeg, clamp } from './palette.js';
import { EXPRESSIONS as BASE_EXPRESSIONS, resolveExpression as resolveBaseExpression } from './ink-expressions.js';

const INK = '#1b1422';

// Upgraded Ink2 emotion specs & clear aliases for Neutral, Doubtful, Irritated, Laugh, Surprise
const INK2_OVERRIDES = {
  Neutral: {
    browY: -0.6, browTilt: 0.04, browArch: 0.9,
    eyeOpen: 0.94, eyeW: 4.5, eyeH: 5.4, sclera: true, pupil: 2.55, lidTop: 0.10,
    mouth: 'relaxed_curve', mouthW: 5.4,
  },
  Doubtful: {
    browY: 0.4, browTilt: -0.62, browR_off: -3.8, browArch: 1.4,
    eyeOpen: 0.64, eyeW: 4.7, eyeH: 5.2, sclera: true, pupil: 2.4, lidTop: 0.44,
    gazeX: 1.5, mouth: 'doubt_smirk', mouthW: 5.8,
  },
  Suspicious: {
    browY: 0.6, browTilt: -0.68, browR_off: -3.6, browArch: 1.1,
    eyeOpen: 0.56, eyeW: 4.7, eyeH: 5.1, sclera: true, pupil: 2.4, lidTop: 0.50,
    gazeX: 1.6, mouth: 'doubt_smirk', mouthW: 5.8,
  },
  Confused: {
    browY: -0.8, browTilt: -0.52, browR_off: -3.8, browArch: 1.8,
    eyeOpen: 0.96, eyeW: 4.6, eyeH: 5.5, sclera: true, pupil: 2.45, lidTop: 0.14,
    gazeX: 0.9, mouth: 'wavy', mouthW: 5.8,
  },
  Irritated: {
    browY: 2.2, browTilt: -0.98, browArch: 0.0,
    eyeOpen: 0.68, eyeW: 4.7, eyeH: 5.0, sclera: true, pupil: 2.4, lidTop: 0.36, lidBot: 0.18,
    mouth: 'grit_frown', mouthW: 6.8, anger: 0.72,
  },
  Angry: {
    browY: 2.4, browTilt: -1.08, browArch: 0.0,
    eyeOpen: 0.74, eyeW: 4.8, eyeH: 5.2, sclera: true, pupil: 2.45, lidTop: 0.34, lidBot: 0.16,
    mouth: 'snarl', mouthW: 7.0, anger: 0.85,
  },
  Frustrated: {
    browY: 2.1, browTilt: -0.92, browArch: 0.0,
    eyeOpen: 0.52, eyeW: 4.7, eyeH: 4.8, sclera: true, pupil: 2.35, lidTop: 0.42, lidBot: 0.22,
    mouth: 'grit_frown', mouthW: 6.8, anger: 0.65, sweat: 0.35,
  },
  Laugh: {
    browY: -3.2, browTilt: 0.36, browArch: 2.5,
    eyeOpen: 0.18, crescent: 'up', mouth: 'laugh_big', mouthW: 8.6, blush: 1.1, sparkle: true,
  },
  Delighted: {
    browY: -3.0, browTilt: 0.30, browArch: 2.3,
    eyeOpen: 1.08, eyeW: 4.8, eyeH: 5.7, sclera: true, pupil: 2.75,
    mouth: 'laugh_big', mouthW: 8.4, blush: 1.0, sparkle: true,
  },
  'Laughing tears': {
    browY: -3.2, browTilt: 0.42, browArch: 2.4,
    eyeOpen: 0.16, crescent: 'up', mouth: 'laugh_big', mouthW: 8.6, blush: 1.15, tear: 0.75,
  },
  Surprise: {
    browY: -5.2, browTilt: 0.35, browArch: 3.1,
    eyeOpen: 1.28, eyeW: 5.1, eyeH: 6.6, sclera: true, pupil: 2.15,
    mouth: 'o_big', mouthW: 5.4, sweat: 0.35,
  },
  Surprised: {
    browY: -4.8, browTilt: 0.32, browArch: 2.9,
    eyeOpen: 1.24, eyeW: 5.0, eyeH: 6.3, sclera: true, pupil: 2.25,
    mouth: 'oh_med', mouthW: 4.8,
  },
  Shocked: {
    browY: -5.4, browTilt: 0.38, browArch: 3.2,
    eyeOpen: 1.32, eyeW: 5.2, eyeH: 6.8, sclera: true, pupil: 1.95,
    mouth: 'o_big', mouthW: 5.8, sweat: 0.55,
  },
  Deadpan: {
    browY: 0.9, browTilt: 0.0, browArch: 0.0,
    eyeOpen: 0.56, eyeW: 4.7, eyeH: 4.9, sclera: true, pupil: 2.45, lidTop: 0.52,
    mouth: 'flat', mouthW: 5.4,
  },
  Focussed: {
    browY: 1.3, browTilt: -0.52, browArch: 0.2,
    eyeOpen: 0.80, eyeW: 4.6, eyeH: 5.2, sclera: true, pupil: 2.5, lidTop: 0.22, lidBot: 0.18,
    mouth: 'set_firm', mouthW: 5.2,
  },
  Startled: {
    browY: -4.6, browTilt: 0.42, browArch: 2.7,
    eyeOpen: 1.24, eyeW: 5.0, eyeH: 6.4, sclera: true, pupil: 2.1,
    mouth: 'oh_med', mouthW: 4.8, sweat: 0.3,
  },
  Worried: {
    browY: -1.4, browTilt: 0.85, browArch: 1.3,
    eyeOpen: 0.96, eyeW: 4.6, eyeH: 5.4, sclera: true, pupil: 2.35,
    mouth: 'frown', mouthW: 5.8, sweat: 0.55,
  },
  Happy: {
    browY: -2.0, browTilt: 0.28, browArch: 1.8,
    eyeOpen: 1.02, eyeW: 4.7, eyeH: 5.6, sclera: true, pupil: 2.65,
    mouth: 'smile', mouthW: 7.4, blush: 0.85,
  },
};

export const EXPRESSIONS = BASE_EXPRESSIONS;

export function resolveExpression(key = 'Neutral') {
  if (typeof key === 'string' && INK2_OVERRIDES[key]) {
    return { id: key, name: key, params: INK2_OVERRIDES[key] };
  }
  const base = resolveBaseExpression(key);
  const override = INK2_OVERRIDES[base.name];
  if (override) {
    return { ...base, params: { ...base.params, ...override } };
  }
  return base;
}

export function drawExpression(c, opts = {}) {
  const {
    expr = 'Neutral',
    lookX = 0,
    lookY = 0,
    blink = false,
    talk = 0,
    eyeCenterX = 5,
    eyeCenterY = -1.5,
    eyeSpan = 9.8,
    skinColor = '#fbf9f6',
    blushColor = '#ffb4a28c',
    browColor = INK,
    scale = 1,
  } = opts;

  const resolved = typeof expr === 'string' ? resolveExpression(expr) : { params: expr };
  const spec = resolved.params || {};
  c.save();
  c.scale(scale, scale);

  const gx = clamp(lookX * 1.9 + (spec.gazeX || 0), -2.2, 2.2);
  const gy = clamp(lookY * 1.5 + (spec.gazeY || 0), -1.8, 1.8);

  if (spec.blush) {
    const ba = clamp(spec.blush * 0.55, 0.25, 0.9);
    c.save();
    c.globalAlpha = ba;
    oval(c, eyeCenterX - eyeSpan - 4.2, eyeCenterY + 9.2, 4.4, 2.5, blushColor);
    oval(c, eyeCenterX + eyeSpan + 4.2, eyeCenterY + 9.2, 4.4, 2.5, blushColor);
    c.restore();
  }

  for (const side of [-1, 1]) {
    const x = eyeCenterX + side * eyeSpan;
    const ey = eyeCenterY;
    const rawOpen = side === 1 && spec.eyeOpenR !== undefined ? spec.eyeOpenR : (spec.eyeOpen ?? 0.94);
    const open = blink ? 0.06 : clamp(rawOpen, 0.06, 1.38);
    const ew = (spec.eyeW || 4.6) * (side === 1 ? 0.95 : 1.0);
    const eh = (spec.eyeH || 5.4) * Math.max(0.45, Math.min(1.28, open));

    if (blink || open <= 0.22) {
      if (spec.crescent === 'up' && !blink) {
        quadSeg(c, x - 4.4, ey + 1.0, x, ey - 3.6, x + 4.4, ey + 1.0, 2.35, INK);
        seg(c, x - 3.6, ey + 2.4, x - 5.2, ey + 3.4, 1.1, '#7c768f');
      } else {
        quadSeg(c, x - 4.2, ey + 0.2, x, ey + 1.6, x + 4.2, ey + 0.2, 2.1, INK);
      }
    } else {
      // Crisp readable Rick's Clips style white eye sclera + bold upper lash + tracking pupil
      c.save();
      c.beginPath();
      c.ellipse(x, ey, ew, eh, 0, 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.fill();
      c.save();
      c.clip();

      const pr = spec.pupil || 2.45;
      oval(c, x + gx, ey + gy, pr, pr * 1.08, INK);
      oval(c, x + gx + 0.75, ey + gy - 0.85, Math.max(0.65, pr * 0.28), Math.max(0.65, pr * 0.28), '#ffffff');

      if (spec.lidTop > 0.05) {
        const lidDrop = clamp(spec.lidTop, 0, 0.72) * eh * 2.0;
        const topY = ey - eh - 1.5;
        const cutY = topY + lidDrop;
        const skew = (spec.browTilt || 0) * side * 1.4;
        path2d(c, `M${x - ew - 2} ${topY} L${x + ew + 2} ${topY} L${x + ew + 2} ${cutY + skew} L${x - ew - 2} ${cutY - skew} Z`, skinColor);
        seg(c, x - ew - 0.5, cutY - skew, x + ew + 0.5, cutY + skew, 1.85, INK);
      }
      if (spec.lidBot > 0.05) {
        const botRaise = clamp(spec.lidBot, 0, 0.45) * eh * 2.0;
        const botY = ey + eh + 1.5;
        const cutB = botY - botRaise;
        path2d(c, `M${x - ew - 2} ${cutB} L${x + ew + 2} ${cutB} L${x + ew + 2} ${botY} L${x - ew - 2} ${botY} Z`, skinColor);
        seg(c, x - ew - 0.5, cutB, x + ew + 0.5, cutB, 1.35, INK);
      }
      c.restore();

      c.beginPath();
      c.ellipse(x, ey, ew, eh, 0, 0, Math.PI * 2);
      c.strokeStyle = INK;
      c.lineWidth = 1.65;
      c.stroke();
      c.restore();
    }

    // Thick expressive brow silhouette (outer tip = x + side*4.8, inner nose tip = x - side*4.8)
    const bt = (spec.browTilt || 0) * 2.55;
    const arch = spec.browArch || 0.7;
    const rOff = side === 1 ? (spec.browR_off || 0) : 0;
    const by = ey - 8.4 + (spec.browY || 0) + rOff;
    const xOut = x + side * 4.9;
    const xIn = x - side * 4.9;
    quadSeg(c, xOut, by + bt, x, by - arch, xIn, by - bt, 2.6, browColor);
  }

  // Distinct mouths
  const mx = eyeCenterX + 0.8;
  const my = eyeCenterY + 13.8;
  const mw = spec.mouthW || 5.8;

  if (talk > 0.14) {
    const th = 2.0 + talk * 4.0;
    oval(c, mx, my + 0.5, mw * 0.72, th, '#4a1824', 1.45, 0, INK);
    if (th > 3.2) {
      oval(c, mx, my + th * 0.45, mw * 0.42, th * 0.35, '#e86f78');
    }
  } else {
    switch (spec.mouth) {
      case 'laugh_big':
        path2d(c, `M${mx - mw} ${my - 2.0} Q${mx} ${my + 0.4} ${mx + mw} ${my - 2.0} Q${mx + mw * 0.85} ${my + 8.6} ${mx} ${my + 8.6} Q${mx - mw * 0.85} ${my + 8.6} ${mx - mw} ${my - 2.0} Z`, '#511824', 1.55, INK);
        path2d(c, `M${mx - mw * 0.76} ${my - 1.2} Q${mx} ${my + 0.5} ${mx + mw * 0.76} ${my - 1.2} L${mx + mw * 0.65} ${my + 1.5} L${mx - mw * 0.65} ${my + 1.5} Z`, '#ffffff');
        oval(c, mx, my + 5.6, mw * 0.42, 2.1, '#ef6f7a');
        break;
      case 'smile':
      case 'smile_soft':
        quadSeg(c, mx - mw * 0.85, my - 1.0, mx, my + 3.8, mx + mw * 0.85, my - 1.2, 1.85, INK);
        break;
      case 'relaxed_curve':
        quadSeg(c, mx - mw * 0.72, my - 0.3, mx, my + 2.0, mx + mw * 0.72, my - 0.5, 1.65, INK);
        break;
      case 'doubt_smirk':
        path2d(c, `M${mx - mw * 0.75} ${my + 1.2} Q${mx - 1} ${my - 0.8} ${mx + mw * 0.45} ${my - 0.4} Q${mx + mw * 0.85} ${my - 1.4} ${mx + mw * 0.92} ${my - 2.4}`, null, 1.8, INK);
        break;
      case 'wavy':
        path2d(c, `M${mx - mw * 0.85} ${my + 0.5} Q${mx - mw * 0.35} ${my - 2.2} ${mx} ${my + 0.5} Q${mx + mw * 0.35} ${my + 3.0} ${mx + mw * 0.85} ${my}`, null, 1.75, INK);
        break;
      case 'grit_frown':
        path2d(c, `M${mx - mw * 0.78} ${my + 0.2} Q${mx} ${my - 2.2} ${mx + mw * 0.78} ${my + 0.2} Q${mx + mw * 0.82} ${my + 3.8} ${mx - mw * 0.78} ${my + 3.8} Z`, '#ffffff', 1.55, INK);
        seg(c, mx - 2.2, my - 0.3, mx - 2.2, my + 3.4, 1.1, INK);
        seg(c, mx + 2.2, my - 0.3, mx + 2.2, my + 3.4, 1.1, INK);
        break;
      case 'snarl':
        path2d(c, `M${mx - mw * 0.82} ${my + 3.6} Q${mx} ${my - 3.6} ${mx + mw * 0.82} ${my + 3.6} Z`, '#511824', 1.6, INK);
        break;
      case 'o_big':
        oval(c, mx, my + 1.5, 4.3, 5.8, '#4a1824', 1.65, 0, INK);
        oval(c, mx, my + 4.4, 2.1, 1.6, '#e56d77');
        break;
      case 'oh_med':
      case 'oh_small':
      case 'small_o':
        oval(c, mx, my + 1.0, 3.2, 4.1, '#4a1824', 1.6, 0, INK);
        break;
      case 'frown':
      case 'frown_soft':
      case 'frown_tight':
        quadSeg(c, mx - mw * 0.75, my + 2.2, mx, my - 1.6, mx + mw * 0.75, my + 2.2, 1.75, INK);
        break;
      case 'set_firm':
        seg(c, mx - mw * 0.75, my + 0.6, mx + mw * 0.75, my - 0.3, 1.9, INK);
        break;
      case 'smirk':
      case 'smirk_big':
        quadSeg(c, mx - mw * 0.65, my + 0.6, mx + 1.5, my + 2.2, mx + mw * 0.85, my - 2.2, 1.85, INK);
        break;
      default:
        seg(c, mx - mw * 0.7, my + 0.3, mx + mw * 0.7, my + 0.1, 1.75, INK);
    }
  }

  // Stylized comic accents
  if (spec.anger) {
    const ax = eyeCenterX + eyeSpan + 9.2;
    const ay = eyeCenterY - 12.2;
    path2d(c, `M${ax - 3.4} ${ay - 2.2} Q${ax - 0.5} ${ay} ${ax - 2.8} ${ay + 3.0}`, null, 1.55, '#d63e34');
    path2d(c, `M${ax + 3.4} ${ay - 2.2} Q${ax + 0.5} ${ay} ${ax + 2.8} ${ay + 3.0}`, null, 1.55, '#d63e34');
  }
  if (spec.sweat) {
    path2d(c, `M${eyeCenterX + eyeSpan + 11.5} ${eyeCenterY - 9} Q${eyeCenterX + eyeSpan + 15.2} ${eyeCenterY - 2} ${eyeCenterX + eyeSpan + 11.5} ${eyeCenterY + 1} Q${eyeCenterX + eyeSpan + 7.8} ${eyeCenterY - 2} ${eyeCenterX + eyeSpan + 11.5} ${eyeCenterY - 9} Z`, '#8ad8f5', 1.25, INK);
  }
  if (spec.tear) {
    path2d(c, `M${eyeCenterX - eyeSpan - 4.8} ${eyeCenterY + 1.5} Q${eyeCenterX - eyeSpan - 7.5} ${eyeCenterY + 6.5} ${eyeCenterX - eyeSpan - 4.4} ${eyeCenterY + 8.5} Q${eyeCenterX - eyeSpan - 2.0} ${eyeCenterY + 6.0} ${eyeCenterX - eyeSpan - 4.8} ${eyeCenterY + 1.5} Z`, '#7fd4f7', 1.1, INK);
  }

  c.restore();
}
