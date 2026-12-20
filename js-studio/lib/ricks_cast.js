/**
 * Reusable Ricks-Clips visual craftsmanship character engine (garrydoxx-js-webgl-1).
 * Fixes past stubby-leg, thick-outline, blocky-shoe, and oversized-glove issues:
 *  - Compact head (~23.5r vs 62u long slender legs & 36u slim tailored torso)
 *  - Fine organic ink lines (1.25-1.45px) instead of chunky uniform borders
 *  - Sculpted footwear with visible heel, arch, leather upper, sole & tongue
 *  - Thin arms with real sleeve cuffs + skin-colored forearms + small fingered hands (0.62 scale)
 */
import { oval, rrect, path2d, seg, quadSeg, lerp, mixHex } from './palette.js';
import { drawExpression } from './ink2-expressions.js';
import { solveIK2Link } from './ink2-rig.js';
import { drawHand } from './hands.js';
import { drawHairBack, drawHairFront } from './ink-hair.js';
import { drawGarry } from './ink2-garry.js';

const INK = '#1b1422';

export const RICKS_CHARACTERS = {
  NEW_DRIVER: {
    id: 'NEW_DRIVER',
    name: 'New Driver',
    headScale: 0.78,
    torsoW: 0.84,
    hipY: -62,
    shoulderY: -37,
    neck: 5.5,
    armSeg: 23,
    legThick: 2.6,
    armThick: 2.15,
    sleeveW: 4.5,
    hair: 'Side part',
    hairColor: '#2c1f29',
    headgear: 'driver_cap',
    headgearColor: '#1f3a5c',
    facialHair: 'none',
    glasses: 'none',
    skin: '#fcf9f2',
    skinShadow: '#d8d9e6',
    costume: {
      base: '#203b5c',
      shirt: '#d9ecfb',
      pants: '#1c2b40',
      collar: 'shirt_open',
      pocket: true,
      badge: '#e7be46',
      lanyard: '#d9a434',
      buttons: 3,
      belt: '#241a16',
      sleeve: 0.62,
      shoeStyle: 'work_boot',
      shoeColor: '#241e22',
      soleColor: '#69442b',
    },
  },
  SEN_CAPTAIN: {
    id: 'SEN_CAPTAIN',
    name: 'Senior Captain',
    headScale: 0.81,
    torsoW: 0.94,
    hipY: -63,
    shoulderY: -38,
    neck: 5.0,
    armSeg: 26.0,
    legThick: 2.8,
    armThick: 2.3,
    sleeveW: 4.9,
    hair: 'Side part',
    hairColor: '#261b24',
    headgear: 'captain_cap',
    headgearColor: '#f5f1e4',
    facialHair: 'handlebar',
    glasses: 'none',
    skin: '#fcf8ef',
    skinShadow: '#d6d4e2',
    costume: {
      base: '#f1ede0',
      pants: '#222b3d',
      collar: 'coat',
      tie: '#b82a2e',
      epaulettes: '#d9a834',
      badge: '#f0c44d',
      pocket: true,
      buttons: 4,
      belt: '#2a1c17',
      sleeve: 0.88,
      shoeStyle: 'oxford',
      shoeColor: '#5c2d1f',
      soleColor: '#211512',
    },
  },
  SPEC_SM: {
    id: 'SPEC_SM',
    name: 'Station Master',
    headScale: 0.78,
    torsoW: 0.82,
    hipY: -64,
    shoulderY: -38,
    neck: 6.0,
    armSeg: 20,
    legThick: 2.5,
    armThick: 2.1,
    sleeveW: 4.3,
    hair: 'Receding',
    hairColor: '#595561',
    headgear: 'station_cap',
    headgearColor: '#b5282c',
    facialHair: 'pencil',
    glasses: 'round_gold',
    skin: '#faf6ec',
    skinShadow: '#d6d5e0',
    costume: {
      base: '#f4f0e6',
      pants: '#2f3545',
      collar: 'shirt_open',
      scarf: '#c73432',
      pocket: true,
      buttons: 3,
      belt: '#2a201c',
      sleeve: 0.45,
      shoeStyle: 'oxford',
      shoeColor: '#2c2320',
      soleColor: '#191414',
    },
  },
  SPEC_VENDOR: {
    id: 'SPEC_VENDOR',
    name: 'Station Vendor',
    headScale: 0.79,
    torsoW: 0.90,
    hipY: -57,
    shoulderY: -35,
    neck: 4.5,
    armSeg: 19,
    legThick: 2.6,
    armThick: 2.2,
    sleeveW: 4.4,
    hair: 'Crew cut',
    hairColor: '#2f222a',
    headgear: 'none',
    facialHair: 'stubble',
    glasses: 'none',
    skin: '#f8f2e4',
    skinShadow: '#d4cfe0',
    costume: {
      base: '#d98c2b',
      pants: '#5c4636',
      collar: 'kurta',
      apron: '#c7c1b3',
      towel: '#efe5ce',
      pocket: true,
      sleeve: 0.42,
      shoeStyle: 'loafer',
      shoeColor: '#663c24',
      soleColor: '#2b1b13',
    },
  },
  SPEC_LADY: {
    id: 'SPEC_LADY',
    name: 'Commuter Lady',
    headScale: 0.76,
    torsoW: 0.80,
    hipY: -61,
    shoulderY: -36,
    neck: 5.5,
    armSeg: 19,
    legThick: 2.4,
    armThick: 2.0,
    sleeveW: 4.1,
    hair: 'Low bun',
    hairColor: '#251a24',
    headgear: 'none',
    facialHair: 'none',
    mark: 'bindi_red',
    glasses: 'none',
    skin: '#fcf7ee',
    skinShadow: '#dad6e5',
    costume: {
      base: '#2b7d73',
      pants: '#1d5850',
      sash: '#d9a438',
      border: '#f7d56a',
      collar: 'kurta',
      sleeve: 0.36,
      shoeStyle: 'loafer',
      shoeColor: '#5c2c24',
      soleColor: '#2b1512',
    },
  },
  SPEC_COMMUTER: {
    id: 'SPEC_COMMUTER',
    name: 'Glasses Commuter',
    headScale: 0.78,
    torsoW: 0.86,
    hipY: -62,
    shoulderY: -37,
    neck: 5.0,
    armSeg: 20,
    legThick: 2.55,
    armThick: 2.15,
    sleeveW: 4.4,
    hair: 'Centre part',
    hairColor: '#3a2b34',
    headgear: 'none',
    facialHair: 'none',
    glasses: 'square_dark',
    skin: '#fbf8f0',
    skinShadow: '#d8d7e4',
    costume: {
      base: '#f2ead8',
      vest: '#4e6344',
      pants: '#343b4a',
      collar: 'shirt_open',
      pocket: true,
      sleeve: 0.86,
      shoeStyle: 'oxford',
      shoeColor: '#3d281f',
      soleColor: '#1f1511',
    },
  },
};

function drawSculptedShoe(c, x, y, angle, opts = {}) {
  const { style = 'oxford', col = '#4a291d', soleCol = '#211512', turn = 1 } = opts;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  // Clean pant cuff to shoe top without white ankle blocks
  if (style === 'work_boot') {
    // Rugged work boot: ankle collar + treaded sole + distinct heel
    path2d(c, 'M-4.2 -5.5 L2.6 -5.5 Q6.2 -5.0 9.4 -2.2 L9.4 -0.4 L-4.5 -0.4 Z', col, 1.05, INK);
    path2d(c, 'M-4.6 -0.8 L9.6 -0.8 L9.6 1.0 L1.8 1.0 L1.0 0.2 L-1.4 0.2 L-1.6 1.0 L-4.6 1.0 Z', soleCol, 0.85, INK);
    seg(c, 2.5, -4.4, 5.2, -3.4, 0.8, '#8a7a6d');
    seg(c, 3.0, -3.2, 5.6, -2.3, 0.8, '#8a7a6d');
  } else if (style === 'loafer') {
    // Slim open-instep loafer/sandal
    path2d(c, 'M-3.8 -4.0 L0.2 -4.0 Q2.0 -1.6 4.5 -3.6 L8.8 -2.0 L8.8 -0.3 L-4.0 -0.3 Z', col, 0.95, INK);
    path2d(c, 'M-4.1 -0.6 L9.0 -0.6 L8.8 0.8 L-4.1 0.8 Z', soleCol, 0.75, INK);
  } else {
    // Polished Oxford shoe with visible heel block & arched waist
    path2d(c, 'M-4.0 -4.8 L1.8 -4.8 Q5.4 -4.5 9.2 -1.8 L9.2 -0.3 L-4.2 -0.3 Z', col, 1.0, INK);
    path2d(c, 'M-4.3 -0.7 L9.3 -0.7 L9.2 0.8 L2.4 0.8 L1.6 0.1 L-1.2 0.1 L-1.5 1.0 L-4.3 1.0 Z', soleCol, 0.8, INK);
    seg(c, 3.8, -3.4, 6.8, -2.0, 0.7, mixHex(col, '#ffffff', 0.35));
  }
  c.restore();
}

function drawRicksLeg(c, hipX, hipY, footX, lift, opt = {}) {
  const { pants = '#243045', thick = 2.6, footAngle = 0, shoeStyle = 'oxford', shoeColor = '#4a291d', soleColor = '#211512' } = opt;
  const footY = -4 - lift;
  const halfLen = Math.abs(hipY) * 0.52;
  const ik = solveIK2Link([hipX, hipY], [footX, footY], halfLen, halfLen, 1);
  const cx = lerp((hipX + footX) * 0.5, ik.elbow[0], 0.88);
  const cy = lerp((hipY + footY) * 0.5, ik.elbow[1], 0.88);

  // Clean outer stroke + interior pants color (never double-black-pipe!)
  c.beginPath();
  c.moveTo(hipX, hipY);
  c.quadraticCurveTo(cx, cy, footX, footY);
  c.strokeStyle = INK;
  c.lineWidth = thick + 1.45;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = pants;
  c.lineWidth = thick;
  c.stroke();
  // Crisp pant cuff hem above ankle
  oval(c, footX, footY - 1.0, thick * 0.65, 1.3, mixHex(pants, '#ffffff', 0.12), 0.75, 0, INK);

  drawSculptedShoe(c, footX, -lift, footAngle, { style: shoeStyle, col: shoeColor, soleCol: soleColor });
}

function drawRicksArm(c, root, elbow, hand, sleeveCol, skinCol, sleeveRatio = 0.6, sleeveW = 4.4, armW = 2.15) {
  const mx = (root[0] + hand[0]) * 0.5;
  const my = (root[1] + hand[1]) * 0.5;
  const cx = lerp(mx, elbow[0], 0.90);
  const cy = lerp(my, elbow[1], 0.90);

  // Inner slender skin forearm (zero black noodle bug!)
  c.beginPath();
  c.moveTo(root[0], root[1]);
  c.quadraticCurveTo(cx, cy, hand[0], hand[1]);
  c.strokeStyle = INK;
  c.lineWidth = armW + 1.35;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = skinCol;
  c.lineWidth = armW;
  c.stroke();

  if (sleeveRatio > 0.08 && sleeveCol) {
    const tEnd = Math.min(0.92, Math.max(0.16, sleeveRatio));
    const sx = (1 - tEnd) * (1 - tEnd) * root[0] + 2 * (1 - tEnd) * tEnd * cx + tEnd * tEnd * hand[0];
    const sy = (1 - tEnd) * (1 - tEnd) * root[1] + 2 * (1 - tEnd) * tEnd * cy + tEnd * tEnd * hand[1];
    const ctrlX = lerp(root[0], cx, tEnd);
    const ctrlY = lerp(root[1], cy, tEnd);
    c.beginPath();
    c.moveTo(root[0], root[1]);
    c.quadraticCurveTo(ctrlX, ctrlY, sx, sy);
    c.strokeStyle = INK;
    c.lineWidth = sleeveW + 1.35;
    c.lineCap = 'round';
    c.stroke();
    c.strokeStyle = sleeveCol;
    c.lineWidth = sleeveW;
    c.stroke();
    oval(c, sx, sy, sleeveW * 0.44, sleeveW * 0.42, mixHex(sleeveCol, '#ffffff', 0.24), 0.7, 0, INK);
  }
}

function drawRicksTorso(c, cost, torsoW = 0.86) {
  const wT = 12.2 * torsoW;
  const wB = 16.0 * torsoW;
  const col = cost.base;

  // Tailored hip / trouser waist
  rrect(c, -wB * 0.88, -9.5, wB * 1.76, 13, 4, cost.pants, 1.25, INK);

  // Slim tapered garment torso
  path2d(
    c,
    `M${-wT} -39 Q0 -44 ${wT} -39 Q${15.5 * torsoW} -37 ${15.5 * torsoW} -29 L${wB} -6 Q0 -1 ${-wB} -6 L${-15.5 * torsoW} -29 Q${-15.5 * torsoW} -37 ${-wT} -39`,
    col,
    1.35,
    INK,
  );
  // Subtle tailored flank shade
  path2d(
    c,
    `M${-13 * torsoW} -32 L${-9.5 * torsoW} -10 Q0 -4 ${wB - 2} -7 L${wB - 2} -6 Q0 -1 ${-wB + 1} -6 Z`,
    '#20142c1c',
  );

  // Optional vest / apron / sash
  if (cost.vest) {
    path2d(
      c,
      `M${-12.5 * torsoW} -39 L${-4.5 * torsoW} -22 L0 -22 L${4.5 * torsoW} -22 L${12.5 * torsoW} -39 L${15.5 * torsoW} -29 L${15.5 * torsoW} -6 L${-15.5 * torsoW} -6 L${-15.5 * torsoW} -29 Z`,
      cost.vest,
      1.15,
      INK,
    );
  }
  if (cost.apron) {
    rrect(c, -11 * torsoW, -27, 22 * torsoW, 24, 2.5, cost.apron, 1.1, INK);
    seg(c, -7.5 * torsoW, -38, -7.5 * torsoW, -27, 1.3, cost.apron);
    seg(c, 7.5 * torsoW, -38, 7.5 * torsoW, -27, 1.3, cost.apron);
  }
  if (cost.sash) {
    path2d(c, `M${-12 * torsoW} -39 Q${-9 * torsoW} -20 ${wB} -12 L${wB} -5 Q${-11 * torsoW} -8 ${-15 * torsoW} -29 Z`, cost.sash, 0.95, INK);
    if (cost.border) path2d(c, `M${-13 * torsoW} -38 Q${-8.5 * torsoW} -19 ${wB} -11`, null, 1.4, cost.border);
  }

  // Collars & lapels
  if (cost.collar === 'coat') {
    path2d(c, `M-5.5 -40 L0 -21 L5.5 -40 Z`, '#ffffff', 0.95, INK);
    path2d(c, `M-10 -39 L-3.5 -24 L-7.5 -22 Z M10 -39 L3.5 -24 L7.5 -22 Z`, mixHex(col, '#d8d5cc', 0.4), 0.9, INK);
  } else if (cost.collar === 'shirt_open') {
    const sc = cost.shirt || mixHex(col, '#ffffff', 0.35);
    path2d(c, `M${-12 * torsoW} -38 L${-6.5 * torsoW} -41 L0 -31 L${-7.5 * torsoW} -28 Z M${12 * torsoW} -38 L${6.5 * torsoW} -41 L0 -31 L${7.5 * torsoW} -28 Z`, sc, 0.9, INK);
  } else if (cost.collar === 'kurta') {
    seg(c, 0, -40, 0, -20, 1.1, INK);
  }

  if (cost.tie) path2d(c, 'M-2.0 -34 L2.0 -34 L3.2 -16 L0 -12 L-3.2 -16 Z', cost.tie, 0.85, INK);
  if (cost.scarf) path2d(c, `M${-9 * torsoW} -39 Q0 -31 ${9 * torsoW} -39 L${7 * torsoW} -29 Q0 -25 ${-7 * torsoW} -29 Z`, cost.scarf, 0.9, INK);
  if (cost.towel) rrect(c, -13 * torsoW, -41, 6, 15, 2, cost.towel, 0.9, INK);

  if (cost.epaulettes) {
    rrect(c, -13.5 * torsoW, -41, 7.5, 3.2, 1.2, cost.epaulettes, 0.8, INK);
    rrect(c, 6.0 * torsoW, -41, 7.5, 3.2, 1.2, cost.epaulettes, 0.8, INK);
  }
  if (cost.belt) {
    rrect(c, -wB, -9.5, wB * 2, 3.8, 1, cost.belt, 0.85, INK);
    rrect(c, -2.8, -10.0, 5.6, 4.8, 1, '#e8bc48', 0.75, INK);
  }
  if (cost.pocket) {
    rrect(c, -10.5 * torsoW, -27, 7.5, 7.5, 1.5, mixHex(col, '#ffffff', 0.20), 0.75, INK);
  }
  if (cost.lanyard) {
    quadSeg(c, -7 * torsoW, -26, -3 * torsoW, -19, 1 * torsoW, -32, 0.95, cost.lanyard);
  }
  if (cost.badge) {
    rrect(c, 4.2 * torsoW, -28, 7.0, 4.2, 1.0, cost.badge, 0.75, INK);
  }
  if (cost.buttons) {
    for (let k = 0; k < cost.buttons; k++) {
      oval(c, 1.2, -29 + k * 5.2, 1.05, 1.05, '#e8be4a', 0.55, 0, INK);
    }
  }
}

function drawRailwayHeadgear(c, kind, col) {
  if (!kind || kind === 'none') return;
  if (kind === 'driver_cap') {
    path2d(c, 'M-26 -9 Q-25 -32 2 -32 Q25 -32 26 -10 Z', col, 1.35, INK);
    rrect(c, -25, -13, 50, 4.2, 1.2, '#13243b', 0.9, INK);
    oval(c, 4, -21, 3.8, 3.2, '#e8bd4a', 0.75, 0, INK);
    path2d(c, 'M4 -11 L34 -7 Q30 -3 4 -6 Z', '#141922', 1.2, INK);
    return;
  }
  if (kind === 'captain_cap') {
    path2d(c, 'M-28 -10 L-32 -30 Q0 -36 32 -28 L27 -10 Z', col, 1.35, INK);
    rrect(c, -27, -14, 54, 4.8, 1.2, '#b02428', 0.9, INK);
    path2d(c, 'M-6 -22 L14 -22 L10 -18 L-2 -18 Z', '#f4c74c', 0.75, INK);
    oval(c, 4, -22, 3.6, 4.0, '#f4c74c', 0.85, 0, INK);
    path2d(c, 'M4 -11 L35 -7 Q30 -2 4 -6 Z', '#1c181a', 1.25, INK);
    return;
  }
  if (kind === 'station_cap') {
    path2d(c, 'M-26 -9 Q-24 -30 1 -30 Q24 -30 25 -10 Z', col, 1.3, INK);
    rrect(c, -25, -13, 50, 4.0, 1.0, '#1e2433', 0.85, INK);
    path2d(c, 'M4 -11 L33 -7 Q29 -3 4 -6 Z', '#1c181c', 1.15, INK);
  }
}

function drawRicksHead(c, spec, opts = {}) {
  const { turn = 1, lookX = 0, lookY = 0, expr = 'Neutral', blink = false, talk = 0, backView = false, chaiSplash = 0 } = opts;
  const rx = 26.8;
  const ry = 26.2;

  c.save();
  c.scale(turn, 1);
  drawHairBack(c, { hair: spec.hair, color: spec.hairColor, headgear: 'none' });
  oval(c, -rx + 1.5, 2.5, 3.6, 5.0, '#f3efe6', 1.15, 0, INK);

  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  const g = c.createRadialGradient(7, -9, 3, -2, 2, 32);
  g.addColorStop(0, spec.skin || '#fcf9f2');
  g.addColorStop(0.70, '#f5f1e8');
  g.addColorStop(1, '#dcdeea');
  c.fillStyle = g;
  c.fill();
  path2d(c, `M${-rx + 2} -5 Q${-rx + 6} ${ry - 2} 5 ${ry - 1} Q${-rx + 10} ${ry - 1} ${-rx + 2} -5 Z`, '#c4c8db66');
  c.strokeStyle = INK;
  c.lineWidth = 1.45;
  c.stroke();

  if (!backView) {
    drawExpression(c, { expr, lookX, lookY, blink, talk, eyeCenterX: 4.5, eyeCenterY: -1.5, eyeSpan: 8.8, scale: 0.90, skinColor: spec.skin || '#f6f2e9', blushColor: '#ffb5a475' });
    if (spec.mark === 'bindi_red') oval(c, 4.5, -9.5, 1.7, 1.7, '#d23634');
    if (spec.facialHair === 'handlebar') {
      path2d(c, 'M5 7.5 Q-2 4.0 -10 10.5 Q-6 14.0 5 9.5 Q14 15.0 19 9.5 Q13 5.0 5 7.5 Z', spec.hairColor, 0.95, INK);
    } else if (spec.facialHair === 'pencil') {
      quadSeg(c, 4.5, 7.5, 0, 6, -4, 9.5, 1.4, spec.hairColor);
      quadSeg(c, 4.5, 7.5, 9, 6, 13.5, 9.5, 1.4, spec.hairColor);
    } else if (spec.facialHair === 'stubble') {
      for (let i = -3; i <= 3; i++) oval(c, 4 + i * 3.8, 18 + Math.abs(i), 0.6, 0.6, '#4a3d4e80');
    }
    if (spec.glasses === 'round_gold') {
      oval(c, -4.3, -1.5, 6.2, 5.8, '#ffffff14', 1.2, 0, '#c9962c');
      oval(c, 13.3, -1.5, 6.2, 5.8, '#ffffff14', 1.2, 0, '#c9962c');
      seg(c, 1.9, -1.5, 7.1, -1.5, 1.1, '#c9962c');
    } else if (spec.glasses === 'square_dark') {
      rrect(c, -10.5, -6.5, 12.2, 10.0, 2.5, '#ffffff14', 1.25, '#2b303c');
      rrect(c, 7.1, -6.5, 12.2, 10.0, 2.5, '#ffffff14', 1.25, '#2b303c');
      seg(c, 1.7, -2.0, 7.1, -2.0, 1.15, '#2b303c');
    }
    if (chaiSplash > 0.15) {
      // Steaming brown chai splashes & dripping tea streaks across Captain's face!
      c.save();
      c.globalAlpha = Math.min(0.92, chaiSplash * 1.15);
      path2d(c, 'M-6 2 Q1 -4 9 3 Q14 10 5 15 Q-4 14 -6 2 Z', '#8c4a20');
      oval(c, 12, 8, 4.2, 2.8, '#7a3c16');
      oval(c, -2, -8, 2.8, 2.0, '#8c4a20');
      seg(c, 2, 12, 1, 21, 1.8, '#6e3412');
      seg(c, 10, 10, 11, 19, 1.5, '#6e3412');
      c.restore();
    }
  }

  if (spec.headgear && spec.headgear !== 'none') {
    drawHairFront(c, { hair: spec.hair, color: spec.hairColor, headgear: 'none' });
    drawRailwayHeadgear(c, spec.headgear, spec.headgearColor);
  } else {
    drawHairFront(c, { hair: spec.hair, color: spec.hairColor, headgear: 'none' });
  }
  c.restore();
}

function drawHeldProp(c, kind, opts = {}) {
  if (!kind) return;
  if (kind === 'tea_cup') {
    const spill = opts.spill || 0;
    c.save();
    c.translate(3.5, 0.5);
    c.rotate(spill * 1.15);
    // Ceramic chai cup with visible handle + saucer shadow
    oval(c, 7.2, 0, 2.8, 3.0, null, 1.2, 0, '#ded6c6');
    rrect(c, -1.0, -5.2, 8.0, 10.2, 2.0, '#f4efe4', 1.05, INK);
    rrect(c, -0.2, -4.5, 6.4, 2.2, 0.8, '#8a4c26', 0);
    seg(c, -0.8, -5.2, 7.2, -5.2, 1.0, '#d4b88c');
    if (spill > 0.15) {
      // Dynamic sloshing tea jet spraying straight up-right onto Captain's face!
      path2d(c, `M2 -5.2 Q${11 * spill} ${-19 * spill} ${20 * spill} ${-26 * spill} Q${16 * spill} ${-11 * spill} 6 -5.2 Z`, '#7a3f1d', 0.8, '#4a220c');
      oval(c, 19 * spill, -24 * spill, 2.8, 2.0, '#7a3f1d');
      oval(c, 23 * spill, -14 * spill, 2.0, 2.3, '#8c4a20');
    } else if (opts.steam !== false) {
      quadSeg(c, 2, -7, 0.5, -12, 3.5, -16, 1.0, '#ffffffb0');
      quadSeg(c, 4.5, -7, 6.0, -11, 4.0, -15, 0.9, '#ffffff90');
    }
    c.restore();
  } else if (kind === 'wrench') {
    c.save();
    c.translate(3, -1);
    c.rotate(0.45);
    rrect(c, -1.5, -9, 3.0, 16, 1.0, '#8d98a6', 0.95, INK);
    oval(c, 0, -9.5, 3.6, 3.2, '#8d98a6', 0.95, 0, INK);
    oval(c, 0, -10.5, 1.6, 2.0, '#fcf9f2');
    c.restore();
  } else if (kind === 'flag_green' || kind === 'flag_red') {
    c.save();
    c.translate(2, -1);
    seg(c, 0, 5, 0, -18, 1.6, '#5c3c24');
    rrect(c, 0.8, -18, 12, 8.5, 1.0, kind === 'flag_green' ? '#259e4b' : '#cf2e2e', 0.9, INK);
    c.restore();
  } else if (kind === 'kettle') {
    c.save();
    c.translate(4, 3);
    path2d(c, 'M-6 -4 L6 -4 L7 6 L-7 6 Z', '#c99338', 1.05, INK);
    quadSeg(c, -5, -4, 0, -11, 5, -4, 1.2, '#734f1e');
    seg(c, 6, 1, 10, -2, 1.8, '#c99338');
    c.restore();
  }
}

export function drawRicksActor(c, charId, t, opt = {}) {
  if (charId === 'GARRY') {
    return drawGarry(c, t, { ...opt, handScale: 0.65 });
  }
  const spec = typeof charId === 'string' ? (RICKS_CHARACTERS[charId] || RICKS_CHARACTERS.NEW_DRIVER) : charId;
  const cost = opt.costume || spec.costume;

  const {
    bend = 0,
    turn = 1,
    feet = [0, 0],
    lift = [0, 0],
    footAngles = [0, 0],
    l = [-18, -28],
    r = [19, -28],
    lPose = 'Relaxed',
    rPose = 'Relaxed',
    lWrist = 0,
    rWrist = 0,
    tilt = 0,
    headTilt = 0,
    expr = 'Neutral',
    look = [0, 0],
    talk = 0,
    backView = false,
    heldL = null,
    heldR = null,
    spill = 0,
    hipBob = 0,
    pelvisShift = 0,
    idSeed = 0.37,
  } = opt;

  const hip = spec.hipY + bend * 18 - hipBob;
  const rot = tilt + bend * 0.48;
  const X = Math.sin(rot), Y = Math.cos(rot);
  const bone = (x, y) => [pelvisShift + x * Y - y * X, hip + x * X + y * Y];
  const shL = bone(-11.5 * spec.torsoW, spec.shoulderY);
  const shR = bone(11.5 * spec.torsoW, spec.shoulderY);
  const L1 = spec.armSeg, L2 = spec.armSeg * 0.94;
  const lookX = Array.isArray(look) ? look[0] : look;
  const lookY = Array.isArray(look) ? look[1] : 0;
  const blink = opt.blinkOverride !== undefined ? opt.blinkOverride : ((t * 1.35 + idSeed) % 4.1 < 0.09);

  c.save();
  c.scale(turn, 1);

  const legSpread = 5.8 * spec.torsoW;
  drawRicksLeg(c, pelvisShift - legSpread, hip, feet[0] - legSpread - 1.5, lift[0], {
    pants: cost.pants, thick: spec.legThick, footAngle: footAngles[0],
    shoeStyle: cost.shoeStyle, shoeColor: cost.shoeColor, soleColor: cost.soleColor,
  });
  drawRicksLeg(c, pelvisShift + legSpread, hip, feet[1] + legSpread + 1.5, lift[1], {
    pants: cost.pants, thick: spec.legThick, footAngle: footAngles[1],
    shoeStyle: cost.shoeStyle, shoeColor: cost.shoeColor, soleColor: cost.soleColor,
  });

  const ikL = solveIK2Link(shL, l, L1, L2, -1);
  drawRicksArm(c, shL, ikL.elbow, ikL.hand, cost.base, spec.skin, cost.sleeve, spec.sleeveW, spec.armThick);
  if (heldL) {
    c.save();
    c.translate(ikL.hand[0], ikL.hand[1]);
    c.rotate(lWrist);
    drawHeldProp(c, heldL, { spill });
    c.restore();
  }
  const hL = drawHand(c, { x: ikL.hand[0], y: ikL.hand[1], pose: lPose, wristAngle: lWrist, skin: spec.skin, skinShadow: spec.skinShadow, scale: 0.62 });

  c.save();
  c.translate(pelvisShift, hip);
  c.rotate(rot);
  drawRicksTorso(c, cost, spec.torsoW);
  rrect(c, -3.5, spec.shoulderY - 9 - spec.neck, 7.0, 5 + spec.neck, 2.5, spec.skinShadow, 1.0, INK);
  c.translate(0, spec.shoulderY - 26 - spec.neck);
  c.rotate(-rot * 0.55 + headTilt);
  c.scale(spec.headScale, spec.headScale);
  drawRicksHead(c, spec, { lookX, lookY, expr, blink, talk, backView, chaiSplash: spill });
  c.restore();

  const ikR = solveIK2Link(shR, r, L1, L2, 1);
  drawRicksArm(c, shR, ikR.elbow, ikR.hand, cost.base, spec.skin, cost.sleeve, spec.sleeveW, spec.armThick);
  if (heldR) {
    c.save();
    c.translate(ikR.hand[0], ikR.hand[1]);
    c.rotate(rWrist);
    drawHeldProp(c, heldR, { spill });
    c.restore();
  }
  const hR = drawHand(c, { x: ikR.hand[0], y: ikR.hand[1], pose: rPose, wristAngle: rWrist, skin: spec.skin, skinShadow: spec.skinShadow, scale: 0.62 });

  c.restore();

  return {
    shL, shR,
    elbowL: ikL.elbow, elbowR: ikR.elbow,
    handL: ikL.hand, handR: ikR.hand,
    palmL: hL.palm, palmR: hR.palm,
    footL: [feet[0] - legSpread - 1.5, -lift[0]],
    footR: [feet[1] + legSpread + 1.5, -lift[1]],
    hipY: hip,
  };
}
