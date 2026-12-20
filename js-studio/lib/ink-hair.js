import { INK, oval, path2d, quadSeg, mixHex } from './palette.js';
import { STATUS, strictResolve } from './registry.js';

// 35 distinct hairstyles matching library.json order
const HAIR_SPECS = [
  ['HR01', 'Bald',           { mode: 'bald', shine: true }],
  ['HR02', 'Buzz',           { mode: 'cap', h: 2, fringe: 'none' }],
  ['HR03', 'Crew cut',       { mode: 'cap', h: 6, fringe: 'short' }],
  ['HR04', 'Flat top',       { mode: 'flattop', h: 12 }],
  ['HR05', 'Side part',      { mode: 'part', side: -1, vol: 1.0 }],
  ['HR06', 'Centre part',    { mode: 'part', side: 0, vol: 1.0 }],
  ['HR07', 'High fade',      { mode: 'fade', h: 11 }],
  ['HR08', 'Curly crop',     { mode: 'curls', puffs: 7, drop: 0 }],
  ['HR09', 'Loose curls',    { mode: 'curls', puffs: 9, drop: 14 }],
  ['HR10', 'Fringe',         { mode: 'fringe', bangs: true }],
  ['HR11', 'Quiff',          { mode: 'quiff', h: 14 }],
  ['HR12', 'Slick back',     { mode: 'slick', lines: true }],
  ['HR13', 'Spikes',         { mode: 'spikes', n: 6 }],
  ['HR14', 'Receding',       { mode: 'receding' }],
  ['HR15', 'Silver temples', { mode: 'side_silver' }],
  ['HR16', 'Low bun',        { mode: 'bun', by: 16, bx: -30, part: true }],
  ['HR17', 'High bun',       { mode: 'bun', by: -26, bx: -18, part: true }],
  ['HR18', 'Messy bun',      { mode: 'bun', by: -22, bx: -21, messy: true }],
  ['HR19', 'Short bob',      { mode: 'bob', len: 14 }],
  ['HR20', 'Long bob',       { mode: 'bob', len: 30 }],
  ['HR21', 'Pixie',          { mode: 'pixie' }],
  ['HR22', 'Layered waves',  { mode: 'long', len: 42, wave: true }],
  ['HR23', 'Long straight',  { mode: 'long', len: 48, wave: false }],
  ['HR24', 'Short coils',    { mode: 'coils' }],
  ['HR25', 'Low pony',       { mode: 'pony', py: 12, px: -30 }],
  ['HR26', 'High pony',      { mode: 'pony', py: -20, px: -25 }],
  ['HR27', 'Side pony',      { mode: 'pony', py: 8, px: -27, side: true }],
  ['HR28', 'Twin tails',     { mode: 'twintails' }],
  ['HR29', 'Single braid',   { mode: 'braid', twin: false }],
  ['HR30', 'Twin braids',    { mode: 'braid', twin: true }],
  ['HR31', 'Fishtail braid', { mode: 'braid', twin: false, fish: true }],
  ['HR32', 'Braided bun',    { mode: 'bun', by: -10, bx: -31, braided: true }],
  ['HR33', 'Flower braid',   { mode: 'braid', twin: false, flower: true }],
  ['HR34', 'Top knot',       { mode: 'topknot' }],
  ['HR35', 'Shoulder curls', { mode: 'curls', puffs: 10, drop: 24 }],
];

export const HAIRSTYLES = HAIR_SPECS.map(([id, name, params], idx) => ({
  id,
  code: `H${String(idx + 1).padStart(3, '0')}`,
  name,
  params,
  status: STATUS.IMPLEMENTED,
}));

const BY_KEY = new Map();
for (const h of HAIRSTYLES) {
  BY_KEY.set(h.id.toLowerCase(), h);
  BY_KEY.set(h.code.toLowerCase(), h);
  BY_KEY.set(h.name.toLowerCase(), h);
}

export function resolveHair(key = 'Side part') {
  return strictResolve(BY_KEY, key, 'hair');
}

function drawBraidChain(c, x0, y0, count, col, hi, flower = false) {
  for (let i = 0; i < count; i++) {
    oval(c, x0 - i * 1.4, y0 + i * 9.5, 5.8 - i * 0.4, 5.5, col, 1.4);
  }
  oval(c, x0 - count * 1.3, y0 + count * 9.5, 2.5, 2.5, '#e8493c', 1.0);
  if (flower) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      oval(c, x0 + Math.cos(a) * 4.5, y0 - 2 + Math.sin(a) * 4.5, 2.8, 2.8, '#fff7dc', 0.8);
    }
    oval(c, x0, y0 - 2, 2.2, 2.2, '#f9be34', 0.7);
  }
}

export function drawHairBack(c, opts = {}) {
  const { hair = 'Side part', color = '#352330', headgear = 'none' } = opts;
  const spec = typeof hair === 'string' ? resolveHair(hair).params : hair;
  const hi = mixHex(color, '#ffffff', 0.22);

  if (headgear === 'turban') {
    oval(c, -6, -12, 34, 30, '#e95428', 1.8);
    return;
  }
  if (spec.mode === 'long' || spec.mode === 'bob') {
    const len = spec.len || 24;
    path2d(c, `M-33 -6 Q-39 ${len * 0.6} -24 ${len + 14} L22 ${len + 10} Q35 ${len * 0.5} 30 -8 Z`, color, 1.8);
  } else if (spec.mode === 'curls' && spec.drop > 0) {
    for (let k = 0; k < 4; k++) {
      oval(c, -28 + k * 5, 10 + k * 4.5, 9, 9, color, 1.5);
    }
  } else if (spec.mode === 'bun') {
    oval(c, spec.bx, spec.by, spec.messy ? 15 : 13, spec.messy ? 14 : 13, color, 1.7);
    if (spec.braided) {
      quadSeg(c, spec.bx - 7, spec.by - 4, spec.bx, spec.by, spec.bx + 7, spec.by + 4, 1.5, hi);
    }
  } else if (spec.mode === 'pony') {
    path2d(c, `M${spec.px + 4} ${spec.py - 2} Q${spec.px - 22} ${spec.py + 8} ${spec.px - 6} ${spec.py + 38} L${spec.px + 5} ${spec.py + 32} Q${spec.px - 8} ${spec.py + 12} ${spec.px + 7} ${spec.py + 4}Z`, color, 1.6);
    oval(c, spec.px + 2, spec.py + 1, 3.2, 4.2, '#f2554c', 1.0);
  } else if (spec.mode === 'twintails') {
    for (const s of [-1, 1]) {
      path2d(c, `M${s * 28} -6 Q${s * 42} 10 ${s * 33} 34 L${s * 24} 30 Q${s * 30} 10 ${s * 23} 0Z`, color, 1.5);
    }
  } else if (spec.mode === 'braid') {
    drawBraidChain(c, -26, 6, 4, color, hi, spec.flower);
    if (spec.twin) drawBraidChain(c, 26, 8, 4, color, hi, false);
  } else if (spec.mode === 'topknot') {
    oval(c, -8, -36, 10, 10, color, 1.7);
  }
}

export function drawHairFront(c, opts = {}) {
  const { hair = 'Side part', color = '#352330', headgear = 'none', headgearColor = '#e95428' } = opts;
  const spec = typeof hair === 'string' ? resolveHair(hair).params : hair;
  const hi = mixHex(color, '#ffffff', 0.22);

  if (headgear === 'turban') {
    path2d(c, 'M-33 -8 Q-34 -42 8 -36 Q32 -34 33 -10 L-16 -6 Z', headgearColor, 1.8);
    quadSeg(c, -29, -19, -9, -12, 23, -27, 2.2, mixHex(headgearColor, '#ffe280', 0.45));
    quadSeg(c, -28, -27, -14, -17, 30, -17, 2.0, mixHex(headgearColor, '#ffe280', 0.45));
    return;
  }
  if (headgear === 'gandhi_cap') {
    path2d(c, 'M-31 -9 L-24 -32 L27 -35 L31 -11 Z', '#ffffec', 1.8);
    return;
  }
  if (headgear === 'peaked_cap' || headgear === 'visor_cap') {
    path2d(c, 'M-31 -10 Q-29 -36 2 -35 Q28 -35 31 -11 Z', headgearColor, 1.7);
    path2d(c,'M-19 -24 Q0 -34 19 -24',null,1.5,'#ffdf9d');
    oval(c,5,-22,4,4,'#ffe6a4',.9);
    path2d(c, 'M6 -12 L38 -8 Q34 -4 6 -7 Z', mixHex(headgearColor, '#1a1520', 0.35), 1.5);
    return;
  }
  if (headgear === 'hard_hat') {
    path2d(c, 'M-33 -10 Q-32 -40 0 -41 Q32 -40 34 -10 L38 -8 L-35 -8 Z', '#f6c324', 1.8);
    path2d(c, 'M-6 -41 L6 -41 L8 -14 L-8 -14 Z', '#ffe066', 1.2);
    return;
  }
  if (headgear === 'hijab' || headgear === 'pallu_hood') {
    path2d(c, 'M-34 8 Q-38 -36 0 -37 Q34 -37 33 -10 Q14 -20 -16 -16 Q-28 0 -24 28 Z', headgearColor, 1.8);
    return;
  }
  if (headgear === 'helmet') {
    path2d(c, 'M-32 -5 Q-34 -38 2 -38 Q31 -38 32 -13 L13 -15 L-20 -7 Z', '#1c497c', 1.8);
    path2d(c,'M-24 -18 Q-16 -34 4 -33 M-29 -10 L-8 -15 L21 -19',null,2.4,'#72c2dc');
    path2d(c,'M-24 -9 L-16 15 Q-6 28 5 28',null,2.4,INK);
    for(let i=0;i<3;i++)oval(c,-8+i*8,-24,2,3,'#142945');
    return;
  }

  if (spec.mode === 'bald') {
    quadSeg(c, 8, -22, 16, -20, 21, -14, 2.0, '#ffffffb0');
    return;
  }
  if (spec.mode === 'receding') {
    path2d(c, 'M-31 2 Q-35 -20 -20 -24 Q-16 -14 -23 -8 L-24 2Z', color, 1.6);
    path2d(c, 'M22 -21 Q31 -18 31 -9 L24 -12 Z', color, 1.5);
    return;
  }
  if (spec.mode === 'side_silver') {
    path2d(c, 'M-32 2 Q-35 -29 -10 -32 Q16 -38 30 -15 Q10 -16 1 -24 Q-11 -12 -24 -10 L-25 1Z', color, 1.7);
    oval(c, -26, -6, 4.5, 7.5, '#d5d8de', 1.1);
    return;
  }
  if (spec.mode === 'cap') {
    const h = spec.h || 5;
    path2d(c, `M-31 -4 Q-32 ${-30 - h} 0 ${-31 - h} Q31 ${-30 - h} 31 -8 Q12 -18 -18 -14 L-25 -2 Z`, color, 1.7);
    return;
  }
  if (spec.mode === 'flattop') {
    path2d(c, 'M-31 -4 L-33 -37 L29 -39 L30 -12 Q10 -20 -18 -14 L-24 -2 Z', color, 1.8);
    return;
  }
  if (spec.mode === 'quiff') {
    path2d(c, 'M-31 0 Q-34 -26 -14 -31 Q6 -46 34 -25 Q22 -13 6 -21 Q-10 -12 -24 -10 Z', color, 1.7);
    quadSeg(c, -6, -32, 12, -37, 25, -24, 1.8, hi);
    return;
  }
  if (spec.mode === 'spikes') {
    path2d(c, 'M-30 -2 L-34 -24 L-22 -21 L-24 -38 L-10 -28 L-4 -42 L6 -29 L18 -40 L18 -24 L32 -28 L27 -11 Q8 -19 -22 -11 Z', color, 1.7);
    return;
  }
  if (spec.mode === 'curls' || spec.mode === 'coils') {
    path2d(c, 'M-29 2 Q-39 -12 -29 -22 Q-34 -31 -20 -29 Q-19 -41 -5 -34 Q6 -43 12 -34 Q29 -36 27 -25 Q39 -17 23 -11 Q15 -10 10 -17 Q5 -7 -7 -14 Q-16 -7 -21 -10 L-23 1Z', color, 1.8);
    quadSeg(c, -22, -23, -16, -27, -11, -24, 2.0, hi);
    quadSeg(c, -5, -29, 2, -32, 6, -27, 2.0, hi);
    return;
  }
  if (spec.mode === 'fringe') {
    path2d(c, 'M-32 1 Q-34 -33 0 -35 Q31 -34 32 -9 L23 -12 L18 -6 L11 -13 L4 -5 L-3 -13 L-11 -6 L-22 -10 L-25 1Z', color, 1.7);
    return;
  }
  if (spec.mode === 'fade') {
    path2d(c, 'M-27 -16 Q-24 -37 3 -38 Q28 -36 29 -14 Q10 -20 -22 -14 Z', color, 1.7);
    return;
  }
  if (spec.mode === 'slick') {
    path2d(c, 'M-31 1 Q-34 -32 -4 -35 Q24 -36 31 -14 Q10 -20 -18 -14 L-24 0 Z', color, 1.7);
    quadSeg(c, -18, -26, 2, -31, 20, -21, 1.6, hi);
    quadSeg(c, -16, -21, 0, -25, 16, -18, 1.4, hi);
    return;
  }
  if (spec.mode === 'pixie') {
    path2d(c, 'M-31 1 Q-36 -31 -4 -35 Q24 -36 32 -14 Q14 -16 4 -24 L-4 -10 L-23 -11 L-24 2 Z', color, 1.7);
    return;
  }
  if (spec.mode === 'part' && spec.side === 0) {
    path2d(c, 'M-32 2 Q-36 -32 -4 -34 Q0 -26 4 -34 Q32 -32 31 -11 Q12 -18 2 -26 Q-10 -14 -24 -10 L-25 2 Z', color, 1.7);
    return;
  }
  // Default classic side-part / ponytail / bun / braid front crown
  path2d(c, 'M-32 2 Q-35 -29 -10 -32 Q15 -38 30 -15 Q10 -16 1 -24 Q-11 -12 -24 -10 L-25 1Z', color, 1.7);
  quadSeg(c, -18, -26, -2, -29, 14, -22, 1.6, hi);
}
