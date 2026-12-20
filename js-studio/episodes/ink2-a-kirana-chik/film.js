import { c } from './cast.js';
import { renderBackground, renderForeground, project, COUNTER_TOP_Y } from './market.js';
import {
  drawActor, draw2DProp, drawEffect, evalCrowdActor, computeEyeLead, walkCycle,
  palette, actorToScreen, screenToActor, contactDist, oval, rrect, path2d, seg,
} from './lib/ink2-index.js';

const { clamp, lerp, beat } = palette;
const CAPTIONS = await fetch('./assets/captions.json').then((r) => r.json()).catch(() => []);

function getPerturbPx() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('perturb');
  return Number(globalThis.__INK2_PERTURB_PX ?? (q || 0)) || 0;
}

function placeActor(id, x, z, height, t, opt) {
  const [u, v] = project(x, 0, z);
  const [, vTop] = project(x, height, z);
  const S = Math.max(0.1, (v - vTop) / 154);
  c.save();
  c.translate(u, v);
  c.scale(S, S);
  drawEffect(c, 'Contact shadow', t, { x: 6, y: 0, strength: 0.95 });
  const tel = drawActor(c, id, t, opt);
  c.restore();
  const turn = opt.turn ?? 1;
  return {
    u, v, S, turn, tel,
    handR: actorToScreen(tel.handR, u, v, S, turn),
    handL: actorToScreen(tel.handL, u, v, S, turn),
    palmR: actorToScreen(tel.palmR, u, v, S, turn),
    footL: actorToScreen(tel.footL, u, v, S, turn),
    footR: actorToScreen(tel.footR, u, v, S, turn),
  };
}

/**
 * Countable 5-wrapper fan drawn in world coordinates with crisp silhouettes so every wrapper reads 1-2-3-4-5.
 * Returns independent bottom-grip world coordinate [x, y].
 */
function drawCountableWrappers(ctx, x, y, count = 5, kind = 'mixed', opt = {}) {
  const { scale = 1.0, spread = 8.4, rot = 0 } = opt;
  const cols = kind === 'chik'
    ? ['#0b8b6d', '#0f9b79', '#0b8b6d', '#13a883', '#0a7d62']
    : ['#d93855', '#2a78bc', '#f08c1e', '#7c42ab', '#e23b2f'];
  const badges = kind === 'chik' ? ['CH', 'IK', '5x', 'CH', 'IK'] : ['★', '●', '◆', '▲', '5'];

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Subtle shadow under packet fan on tray/counter
  oval(ctx, 0, 4, 24, 5, '#1b142228');

  const mid = (count - 1) / 2;
  for (let i = 0; i < count; i++) {
    const dx = (i - mid) * spread;
    const tilt = (i - mid) * 0.14;
    ctx.save();
    ctx.translate(dx, -2 + Math.abs(i - mid) * 1.1);
    ctx.rotate(tilt);

    // Serrated sachet rectangle
    const col = cols[i % cols.length];
    path2d(ctx, 'M-7 -24 L-4 -26 0 -24 4 -26 7 -24 L7 0 L4 2 0 0 -4 2 -7 0 Z', col, 1.45, '#1b1422');
    seg(ctx, -6, -21, 6, -21, 1.1, kind === 'chik' ? '#ffd85b' : '#fff0bd');
    seg(ctx, -6, -3, 6, -3, 1.0, kind === 'chik' ? '#ffd85b' : '#fff0bd');
    oval(ctx, 0, -12, 5.2, 5.2, '#fff9df', 0.9, 0, '#1b1422');
    ctx.fillStyle = col;
    ctx.font = 'bold 6.5px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(badges[i], 0, -9.8);
    ctx.restore();
  }
  ctx.restore();
  return [x, y - 3];
}

function drawFreeChikSachet(ctx, x, y, rot = 0, scale = 1.05) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  path2d(ctx, 'M-10 -28 L-6 -30 0 -28 6 -30 10 -28 L10 0 L6 2 0 0 -6 2 -10 0 Z', '#0c9a76', 1.65, '#1b1422');
  rrect(ctx, -8.5, -24, 17, 7, 1.5, '#ffd44c', 1.0, '#1b1422');
  ctx.fillStyle = '#1b1422';
  ctx.font = 'bold 5.5px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('FREE', 0, -18.5);
  oval(ctx, 0, -10, 6.2, 6.2, '#fff9df', 1.0, 0, '#1b1422');
  ctx.fillStyle = '#0c9a76';
  ctx.font = 'bold 6px Arial';
  ctx.fillText('CHIK', 0, -7.8);
  ctx.restore();
  return [x, y - 8];
}

/**
 * Unclipped, elevated Kirana counter rule easel readable on mute (ANY 5 dots -> ONLY 5 CHIK + Red Cross over mixed).
 */
function drawRuleEasel(ctx, x, y, flipProg, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Brass easel stand legs resting cleanly on counter surface
  seg(ctx, -18, 0, -8, -28, 3.0, '#6e4726');
  seg(ctx, 18, 0, 8, -28, 3.0, '#6e4726');
  seg(ctx, -20, 0, 20, 0, 3.2, '#b88b32');

  const flipScaleX = Math.max(0.12, Math.abs(Math.cos(flipProg * Math.PI)));
  const isChik = flipProg >= 0.5;

  ctx.save();
  ctx.translate(0, -42);
  ctx.scale(flipScaleX, 1);

  rrect(ctx, -40, -28, 80, 52, 6, '#fff8e3', 2.2, '#1b1422');
  rrect(ctx, -37, -25, 74, 16, 3, isChik ? '#0e8569' : '#d6532c', 1.2, '#1b1422');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10.5px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(isChik ? 'SIRF CHIK x5!' : 'ANY 5 = 1 FREE', 0, -13.5);

  if (!isChik) {
    // 5 colorful mini wrappers = 1 free
    const cs = ['#d93855', '#2a78bc', '#f08c1e', '#7c42ab', '#0b8b6d'];
    for (let i = 0; i < 5; i++) {
      rrect(ctx, -31 + i * 11, -3, 8, 12, 1.5, cs[i], 1.1, '#1b1422');
    }
    ctx.fillStyle = '#1b1422';
    ctx.font = 'bold 9.5px Arial';
    ctx.fillText('MIX OK ✓', 0, 20);
  } else {
    // Crossed-out red/blue wrapper + green CHIK checkmark
    rrect(ctx, -32, -3, 9, 13, 1.5, '#d93855', 1.1, '#1b1422');
    seg(ctx, -33, -4, -22, 11, 2.5, '#c91f1f');
    seg(ctx, -22, -4, -33, 11, 2.5, '#c91f1f');

    ctx.fillStyle = '#1b1422';
    ctx.font = 'bold 11px Arial';
    ctx.fillText('→', -14, 7);

    rrect(ctx, -4, -3, 10, 14, 1.5, '#0c9a76', 1.1, '#1b1422');
    ctx.fillStyle = '#0c9a76';
    ctx.font = 'bold 9px Arial';
    ctx.fillText('CHIK x5', 22, 7);
    ctx.fillStyle = '#c91f1f';
    ctx.font = 'bold 8.5px Arial';
    ctx.fillText('NO MIX!', 0, 21);
  }
  ctx.restore();
  ctx.restore();
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();

  // Continuous motivated camera motion across every story beat (keeps 1-sec motion strong & dynamic!)
  const push1 = beat(f, 0, 62);
  const wide1 = beat(f, 64, 134);
  const cardFocus = beat(f, 135, 178);
  const push2 = beat(f, 180, 248);
  const endHold = beat(f, 250, 299);

  const camPos = [
    -0.28 + 0.24 * push1 + 0.28 * wide1 + 0.22 * cardFocus - 0.34 * push2 + 0.18 * endHold,
    1.18 - 0.08 * cardFocus + 0.06 * wide1 + 0.03 * Math.sin(t * 2.8),
    2.68 - 0.56 * push1 + 0.44 * wide1 - 0.46 * cardFocus + 0.36 * push2 - 0.34 * endHold,
  ];
  const camAim = [
    -0.02 + 0.12 * push1 + 0.18 * cardFocus - 0.16 * push2 + 0.08 * endHold,
    0.92 - 0.04 * cardFocus + 0.03 * wide1,
    -0.66,
  ];
  const fov = 47 - 5 * push1 + 4 * wide1 - 5 * cardFocus + 4 * push2 - 3 * endHold;

  renderBackground(c, t, camPos, camAim, fov);

  const [trayU, trayV] = project(0.02, COUNTER_TOP_Y, -0.48);
  const [rackU, rackV] = project(0.46, COUNTER_TOP_Y, -0.54);
  const [cardU, cardV] = project(0.44, COUNTER_TOP_Y, -0.44);
  const [binU, binV] = project(0.22, COUNTER_TOP_Y + 0.14, -0.58);

  // 1. Independent Prop States (purely world-driven, NEVER derived from hand telemetry)
  const ruleFlipProg = beat(f, 152, 174);

  // --- Mixed Pack 1 (Buyer 1: f0..f82) ---
  const b1Arrive = beat(f, 0, 32);
  const b1Place = beat(f, 32, 46);
  const b1SkTake = beat(f, 64, 82);
  const b1Exit = beat(f, 100, 140);
  const b1XCur = lerp(-0.82, -0.14, b1Arrive) - lerp(0, 1.05, b1Exit);
  const b1ZCur = lerp(-0.22, -0.34, b1Arrive);
  const [b1UPos, b1VPos] = project(b1XCur, 0, b1ZCur);
  const [, b1TopPos] = project(b1XCur, 1.46, b1ZCur);
  const b1SPos = (b1VPos - b1TopPos) / 154;

  const walkHandX = b1UPos + 16 * b1SPos;
  const walkHandY = b1VPos - 36 * b1SPos;
  let mix1Pos = null;
  let mix1Rot = 0;
  if (f < 82) {
    const onTrayX = b1UPos + 22 * b1SPos;
    const onTrayY = trayV - 4;
    const base = f < 32 ? [walkHandX, walkHandY]
      : f < 46 ? [lerp(walkHandX, onTrayX, b1Place), lerp(walkHandY, onTrayY, b1Place) - Math.sin(b1Place * Math.PI) * 8]
      : f < 64 ? [onTrayX, onTrayY]
      : [lerp(onTrayX, binU + 16, b1SkTake), lerp(onTrayY, binV + 34, b1SkTake)];
    mix1Pos = [base[0] + perturb, base[1]];
    mix1Rot = f < 46 ? lerp(-0.18, 0.04, b1Place) : 0.04;
  }

  // --- Free Reward 1 (Shopkeeper -> Buyer 1: f54..f140) ---
  let rew1Pos = null;
  const r1Hand = beat(f, 66, 86);
  const turnB1Cur = f >= 98 ? -1 : 1;
  if (f >= 54 && f <= 140) {
    const start = [rackU - 10, rackV - 12];
    const mid = [b1UPos + 16 * turnB1Cur * b1SPos, b1VPos - 38 * b1SPos];
    rew1Pos = f < 66 ? [start[0] + perturb, start[1]]
      : f < 86 ? [lerp(start[0], mid[0], r1Hand) + perturb, lerp(start[1], mid[1], r1Hand) - Math.sin(r1Hand * Math.PI) * 10]
      : [mid[0] + perturb, mid[1]];
  }

  // --- Mixed Pack 2 (Buyer 2 Kavya: f180..f299 — STAYS visibly on rejected corner, NO vanish!) ---
  const c2Arr = beat(f, 180, 212);
  const c2Place = beat(f, 212, 224);
  const skPushAside = beat(f, 232, 246);
  const c2XCur = lerp(0.88, 0.16, c2Arr);
  const [c2UPos, c2VPos] = project(c2XCur, 0, -0.34);
  const [, c2TopPos] = project(c2XCur, 1.60, -0.34);
  const c2SPos = (c2VPos - c2TopPos) / 154;

  let mix2Pos = null;
  if (f >= 180) {
    const handEntry = [c2UPos - 18 * c2SPos, c2VPos - 48 * c2SPos];
    const centerTray = [c2UPos - 24 * c2SPos, trayV - 4];
    const rejectedTray = [trayU + 64, trayV - 3];
    const base = f < 212 ? handEntry
      : f < 224 ? [lerp(handEntry[0], centerTray[0], c2Place), lerp(handEntry[1], centerTray[1], c2Place) - Math.sin(c2Place * Math.PI) * 8]
      : f < 232 ? centerTray
      : [lerp(centerTray[0], rejectedTray[0], skPushAside), lerp(centerTray[1], rejectedTray[1], skPushAside)];
    mix2Pos = [base[0] + perturb, base[1]];
  }

  // --- 5 CHIK Wrappers (Kavya pulls from pouch f248..f276 -> counter center!) ---
  const chikPull = beat(f, 248, 264);
  const chikPlace = beat(f, 264, 276);
  let chikPos = null;
  if (f >= 248) {
    const pouch = [c2UPos - 12 * c2SPos, c2VPos - 44 * c2SPos];
    const liftArc = [c2UPos - 18 * c2SPos, c2VPos - 52 * c2SPos];
    const centerSpot = [c2UPos - 24 * c2SPos, trayV - 4];
    const base = f < 264
      ? [lerp(pouch[0], liftArc[0], chikPull), lerp(pouch[1], liftArc[1], chikPull) - Math.sin(chikPull * Math.PI) * 6]
      : f < 276
      ? [lerp(liftArc[0], centerSpot[0], chikPlace), lerp(liftArc[1], centerSpot[1], chikPlace) - Math.sin(chikPlace * Math.PI) * 8]
      : centerSpot;
    chikPos = [base[0] + perturb, base[1]];
  }

  // --- Free Reward 2 (Shopkeeper -> Kavya f274..f299) ---
  const r2Hand = beat(f, 274, 288);
  let rew2Pos = null;
  if (f >= 274) {
    const start = [rackU - 10, rackV - 14];
    const dest = [c2UPos - 18 * c2SPos, c2VPos - 48 * c2SPos];
    rew2Pos = f < 288
      ? [lerp(start[0], dest[0], r2Hand) + perturb, lerp(start[1], dest[1], r2Hand) - Math.sin(r2Hand * Math.PI) * 10]
      : [dest[0] + perturb, dest[1]];
  }

  // 2. Shopkeeper C025 (distinct ochre shirt + maroon bib apron + spectacles!) behind counter
  const skX = 0.24, skZ = -1.02;
  const [skU, skV] = project(skX, 0, skZ);
  const [, skTop] = project(skX, 1.69, skZ);
  const skS = (skV - skTop) / 154;

  // Solve Shopkeeper right-hand target independently from actual prop positions
  let skRWorld = [skU + 22 * skS, skV - 40 * skS];
  let skRPose = 'Relaxed';
  if (f >= 52 && f < 66) {
    const k = beat(f, 52, 64);
    skRWorld = [lerp(skU + 24 * skS, rackU - 10, k), lerp(skV - 42 * skS, rackV - 14, k)];
    skRPose = k > 0.65 ? 'Pinch' : 'Open palm';
  } else if (f >= 66 && f < 88) {
    skRWorld = rew1Pos || [trayU - 42, trayV - 38];
    skRPose = f < 84 ? 'Pinch' : 'Open palm';
  } else if (f >= 146 && f < 178) {
    const k = beat(f, 146, 156) * (1 - beat(f, 170, 178));
    skRWorld = [lerp(skU + 22 * skS, cardU - 24, k), lerp(skV - 40 * skS, cardV - 46, k)];
    skRPose = k > 0.4 ? 'Pinch' : 'Relaxed';
  } else if (f >= 224 && f < 248) {
    const ptK = beat(f, 224, 232) * (1 - beat(f, 240, 248));
    skRWorld = [lerp(skU + 24 * skS, cardU - 18, ptK), lerp(skV - 42 * skS, cardV - 44, ptK)];
    skRPose = ptK > 0.35 ? 'Point' : 'Relaxed';
  } else if (f >= 274 && f <= 290) {
    skRWorld = rew2Pos || [rackU - 10, rackV - 14];
    skRPose = f < 288 ? 'Pinch' : 'Open palm';
  } else if (f > 290) {
    const k = beat(f, 290, 299);
    skRWorld = [lerp(trayU + 28, skU + 26 * skS, k), lerp(trayV - 36, skV - 42 * skS, k)];
    skRPose = 'Thumbs up';
  }

  let skLWorld = [skU - 24 * skS, skV - 40 * skS];
  let skLPose = 'Relaxed';
  if (f >= 62 && f < 86 && mix1Pos) {
    const k = beat(f, 62, 68);
    skLWorld = [lerp(skU - 24 * skS, mix1Pos[0] - perturb, k), lerp(skV - 40 * skS, mix1Pos[1] - 4, k)];
    skLPose = 'Pinch';
  } else if (f >= 230 && f < 252 && mix2Pos) {
    const k = beat(f, 230, 236) * (1 - beat(f, 246, 252));
    skLWorld = [lerp(skU - 24 * skS, mix2Pos[0] - perturb, k), lerp(skV - 40 * skS, mix2Pos[1] - 6, k)];
    skLPose = 'Push brace';
  }

  const skExpr = (f >= 36 && f < 86) ? 'Happy'
    : (f >= 86 && f < 142) ? 'Laugh'
    : (f >= 142 && f < 218) ? 'Irritated'
    : (f >= 218 && f < 268) ? 'Doubtful'
    : (f >= 268 && f < 286) ? 'Surprise'
    : 'Laugh';

  const skObj = placeActor('C025', skX, skZ, 1.69, t, {
    turn: -1,
    expr: skExpr,
    look: f < 145 ? [-0.6, 0.15] : [0.55, 0.15],
    talk: (f % 18 < 9 && f > 140) ? 0.4 : 0,
    r: screenToActor(skRWorld, skU, skV, skS, -1),
    l: screenToActor(skLWorld, skU, skV, skS, -1),
    rPose: skRPose,
    lPose: skLPose,
    tilt: -0.04 * beat(f, 146, 174),
  });

  // 3. Render Foreground Three.js Counter cleanly OVER Shopkeeper's legs/lower apron
  renderForeground(c);

  // Rule Card on counter pedestal (above counter top — never clipped!)
  drawRuleEasel(c, cardU, cardV - 2, ruleFlipProg, 1.0);

  // Countertop Props (render AFTER foreground counter so they sit squarely ON TOP of the wood slab!)
  if (mix1Pos && f >= 44 && f < 82) {
    drawCountableWrappers(c, mix1Pos[0], mix1Pos[1], 5, 'mixed', { scale: 0.94, rot: mix1Rot });
  }
  if (mix2Pos && f >= 222) {
    drawCountableWrappers(c, mix2Pos[0], mix2Pos[1], 5, 'mixed', { scale: 0.92 });
  }
  if (chikPos && f >= 272) {
    drawCountableWrappers(c, chikPos[0], chikPos[1], 5, 'chik', { scale: 0.96 });
  }

  // 4. Foreground Customer Actors (drawn cleanly in front of the counter)
  let buyerObj = null;
  let activeGripTarget = null;
  let activeHandPos = null;

  // --- Customer 1: C033 Arjun (0..140) ---
  if (f <= 140) {
    const b1X = b1XCur, b1Z = b1ZCur, bU = b1UPos, bV = b1VPos, bS = b1SPos;
    const walkMask1 = (f < 32 ? 1 - beat(f, 26, 32) : 0) + (f >= 100 ? beat(f, 100, 108) : 0);
    const wc = walkCycle(t * 7.2, 13, 7, walkMask1);

    let b1RWorld = [bU + 16 * turnB1Cur * bS, bV - 36 * bS];
    let b1RPose = 'Relaxed';
    if (f < 46 && mix1Pos) {
      b1RWorld = [mix1Pos[0] - perturb, mix1Pos[1]];
      b1RPose = 'Pinch';
      activeGripTarget = [mix1Pos[0], mix1Pos[1]];
    } else if (f >= 74 && rew1Pos) {
      const k = beat(f, 74, 86);
      const rDest = [bU + 16 * turnB1Cur * bS, bV - 38 * bS];
      b1RWorld = f >= 86
        ? rDest
        : [lerp(bU + 16 * turnB1Cur * bS, rew1Pos[0] - perturb, k), lerp(bV - 38 * bS, rew1Pos[1], k)];
      b1RPose = (f >= 86 || k > 0.55) ? 'Pinch' : 'Open palm';
      if (f >= 86) activeGripTarget = [rew1Pos[0], rew1Pos[1]];
    }

    const expr1 = f < 55 ? 'Happy' : f < 78 ? 'Surprise' : 'Laugh';

    buyerObj = placeActor('C033', b1X, b1Z, 1.46, t, {
      turn: turnB1Cur,
      feet: wc.feet,
      lift: wc.lift,
      footAngles: wc.footAngles,
      hipBob: wc.hipBob,
      expr: expr1,
      look: [0.55, -0.15],
      r: screenToActor(b1RWorld, bU, bV, bS, turnB1Cur),
      l: [-20 - wc.armSwing * 0.5, -26],
      rPose: b1RPose,
    });
    activeHandPos = buyerObj.handR;

    if (mix1Pos && f < 44) {
      drawCountableWrappers(c, mix1Pos[0], mix1Pos[1], 5, 'mixed', { scale: 0.90, rot: mix1Rot });
    }
    if (rew1Pos) {
      drawFreeChikSachet(c, rew1Pos[0], rew1Pos[1] + 6, -0.1, 1.0);
    }
  }

  // --- Customer 2: C032 Kavya (176..299) ---
  if (f >= 176) {
    const c2X = c2XCur, c2Z = -0.34, kU = c2UPos, kV = c2VPos, kS = c2SPos;
    const walkMask2 = f < 212 ? 1 - beat(f, 204, 212) : 0;
    const wc2 = walkCycle(t * 7.0, 12, 7, walkMask2);

    let c2RWorld = [kU - 18 * kS, kV - 48 * kS];
    let c2RPose = 'Relaxed';
    if (f < 224 && mix2Pos) {
      c2RWorld = [mix2Pos[0] - perturb, mix2Pos[1]];
      c2RPose = 'Pinch';
      activeGripTarget = [mix2Pos[0], mix2Pos[1]];
    } else if (f >= 248 && f < 276 && chikPos) {
      c2RWorld = [chikPos[0] - perturb, chikPos[1]];
      c2RPose = 'Pinch';
      activeGripTarget = [chikPos[0], chikPos[1]];
    } else if (f >= 276 && rew2Pos) {
      const k = beat(f, 276, 288);
      const rDest = [kU - 18 * kS, kV - 48 * kS];
      c2RWorld = f >= 288
        ? rDest
        : [lerp(rDest[0], rew2Pos[0] - perturb, k), lerp(rDest[1], rew2Pos[1], k)];
      c2RPose = (f >= 288 || k > 0.6) ? 'Pinch' : 'Open palm';
      if (f >= 288) activeGripTarget = [rew2Pos[0], rew2Pos[1]];
    }

    const expr2 = f < 224 ? 'Happy'
      : f < 246 ? 'Surprise'
      : f < 268 ? 'Doubtful'
      : f < 284 ? 'Focussed'
      : 'Laugh';

    buyerObj = placeActor('C032', c2X, c2Z, 1.60, t, {
      turn: -1,
      feet: wc2.feet,
      lift: wc2.lift,
      footAngles: wc2.footAngles,
      hipBob: wc2.hipBob,
      expr: expr2,
      look: [-0.65, -0.1],
      r: screenToActor(c2RWorld, kU, kV, kS, -1),
      l: [-20 - wc2.armSwing * 0.4, -30],
      rPose: c2RPose,
    });
    activeHandPos = buyerObj.handR;

    if (mix2Pos && f < 222) {
      drawCountableWrappers(c, mix2Pos[0], mix2Pos[1], 5, 'mixed', { scale: 0.90 });
    }
    if (chikPos && f < 272) {
      drawCountableWrappers(c, chikPos[0], chikPos[1], 5, 'chik', { scale: 0.92 });
    }
    if (rew2Pos) {
      drawFreeChikSachet(c, rew2Pos[0], rew2Pos[1] + 6, 0.08, 1.0);
    }
  }

  // 5. Vignette & Crisp Mobile Captions (safe band y=745)
  drawEffect(c, 'Vignette', t, { strength: 0.72 });
  const activeCap = CAPTIONS.filter((x) => x.f <= f).at(-1);
  if (activeCap && activeCap.text) {
    const pop = 1 + 0.06 * (1 - beat(f, activeCap.f, activeCap.f + 4));
    c.save();
    c.translate(270, 745);
    c.scale(pop, pop);
    c.font = '1000 35px Arial Black, Arial';
    c.textAlign = 'center';
    c.lineWidth = 9;
    c.strokeStyle = '#1b1422';
    c.strokeText(activeCap.text, 0, 0);
    c.fillStyle = /CHIK|PAANCH|RULE|SIRF/.test(activeCap.text) ? '#ffdc4c' : '#ffffff';
    c.fillText(activeCap.text, 0, 0);
    c.restore();
  }

  return {
    f,
    rule: ruleFlipProg >= 0.5 ? 'SIRF_CHIK' : 'ANY_5_MIXED',
    perturbPx: perturb,
    activeHandPos,
    activeGripTarget,
    contactErrorPx: activeHandPos && activeGripTarget ? Number(contactDist(activeHandPos, activeGripTarget).toFixed(3)) : null,
    shopkeeperHandR: skObj.handR,
    shopkeeperHandL: skObj.handL,
    counterTray: [trayU, trayV],
    counterCard: [cardU, cardV],
  };
}
