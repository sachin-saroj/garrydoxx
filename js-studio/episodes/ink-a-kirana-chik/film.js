import { c } from './cast.js';
import { renderBackground, renderForeground, project } from './market.js';
import {
  drawActor, draw2DProp, drawEffect, evalCrowdActor, computeEyeLead, walkCycle, palette,
} from './lib/ink-index.js';

const { clamp, lerp, beat } = palette;
const CAPTIONS = await fetch('./assets/captions.json').then((r) => r.json()).catch(() => []);

function placeActor(id, x, z, height, t, opt) {
  const [u, v] = project(x, 0, z);
  const [, vTop] = project(x, height, z);
  const S = Math.max(0.1, (v - vTop) / 154);
  c.save();
  c.translate(u, v);
  c.scale(S, S);
  drawEffect(c, 'Contact shadow', t, { x: 8, y: 0, strength: 1.0 });
  if(opt.goal){
    const [tx,ty,w]=opt.goal;
    opt.r=[lerp(opt.r[0],(tx-u)/S*opt.turn,w),lerp(opt.r[1],(ty-v)/S,w)];
  }
  const tel = drawActor(c, id, t, opt);
  c.restore();
  const toScreen = (pt) => [u + S * (opt.turn === -1 ? -pt[0] : pt[0]), v + S * pt[1]];
  return {
    u, v, S, tel,
    handR: toScreen(tel.handR),
    handL: toScreen(tel.handL),
    palmR: toScreen(tel.palmR),
    thumbR: toScreen(tel.thumbR),
    footL: toScreen(tel.footL),
    footR: toScreen(tel.footR),
  };
}

function drawWrapperFan(ctx, x, y, count, kind = 'mixed', scale = 0.85, spread = 0.16) {
  const ids = kind === 'chik'
    ? ['PR077', 'PR077', 'PR077', 'PR077', 'PR077']
    : ['PR078', 'PR079', 'PR080', 'PR081', 'PR078'];
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(x + (i - (count - 1) / 2) * 5.2, y - 4 + Math.abs(i - 2) * 1.1);
    ctx.rotate((i - (count - 1) / 2) * spread);
    draw2DProp(ctx, ids[i], { scale });
    ctx.restore();
  }
}

export function draw(f) {
  const t = f / 30;
  // Camera choreography:
  // 0..76: Smooth push-in tracking Customer 1 approaching counter & trading 5 mixed empties for 1 sealed CHIK
  // 77..136: Wide pull-back showing bustling Kirana & street buyers as Customer 1 exits & Customer 2 approaches
  // 137..202: Close push onto counter rule card as Shopkeeper flips "ANY 5 FREE" -> "SIRF CHIK"
  // 203..299: Medium two-shot across counter for mixed-wrapper rejection + 5 CHIK wrapper acceptance + hero payoff push
  const pushIn0 = beat(f, 0, 68);
  const pullWide = beat(f, 68, 126) - beat(f, 128, 160);
  const pushRule = beat(f, 134, 186) - beat(f, 190, 232);
  const payoffPush = beat(f, 236, 299);

  const camPos = [
    lerp(-0.46, -0.04, pushIn0) - 0.50 * pullWide + 0.30 * pushRule - 0.24 * payoffPush,
    lerp(1.36, 1.22, pushIn0) + 0.30 * pullWide - 0.18 * pushRule - 0.12 * payoffPush,
    lerp(3.85, 2.85, pushIn0) + 1.50 * pullWide - 1.05 * pushRule - 0.88 * payoffPush,
  ];
  const camAim = [
    lerp(-0.34, 0.00, pushIn0) + 0.05 * pushRule - 0.16 * payoffPush,
    lerp(0.96, 0.91, pushIn0) + 0.06 * pullWide - 0.09 * pushRule + 0.07 * payoffPush,
    -0.55 - 0.15 * pushRule,
  ];

  // 1. Background 3D Kirana + Street
  renderBackground(c, t, camPos, camAim, 53);

  // 2. Background Crowd (individually paced & directed behind counter plane)
  for (const [slot, cid, bx, bz, bh, beh] of [
    [0, 'C001', -1.65, -2.25, 1.54, 'Browse'],
    [1, 'C005',  1.50, -2.45, 1.65, 'Queue'],
    [2, 'C017', -1.20, -3.15, 1.73, 'Look over'],
  ]) {
    const ca = evalCrowdActor(beh, t, slot, [bx, bz]);
    placeActor(cid, ca.x, ca.z, bh, t, { ...ca, idSeed: slot * 0.61 });
  }

  // 3. Shopkeeper (C025 Kirana malik, 1.69m) BEHIND the foreground counter (x = 0.44, z = -1.06)
  // NOTE: Counter top is world y = 0.88m -> ~80 logical units above floor, so reach hands use ry = -90..-98 (> 0.98m) to clear the counter cleanly!
  const skX = 0.38, skZ = -1.06;
  const skFlip = beat(f, 144, 172) - beat(f, 178, 200);
  const skReject = beat(f, 212, 236) - beat(f, 238, 252);

  const skGaze = f < 85
    ? computeEyeLead(f, 18, 42, -0.2, -0.85).look
    : (f < 204 ? computeEyeLead(f, 140, 162, -0.4, 0.1).look : computeEyeLead(f, 204, 224, 0.1, -0.85).look);

  let skExpr = 'Suspicious';
  if (f >= 46 && f < 88) skExpr = 'Disappointed';
  else if (f >= 144 && f < 204) skExpr = 'Smug';
  else if (f >= 204 && f < 254) skExpr = 'Angry';
  else if (f >= 262) skExpr = 'Happy';

  let skRx = 22, skRy = -84, skRPose = 'Relaxed', skTilt = 0;
  if (f < 85) {
    const reach1 = beat(f, 22, 46) - beat(f, 60, 82);
    skRx = lerp(22, 56, reach1);
    skRy = lerp(-84, -96, reach1);
    skRPose = f >= 34 && f <= 62 ? 'Pinch' : 'Open palm';
    skTilt = 0.08 * reach1;
  } else if (f >= 142 && f < 202) {
    // Reach hand clearly above counter to flip rule card!
    skRx = lerp(22, 58, skFlip);
    skRy = lerp(-84, -94, skFlip);
    skRPose = 'Pinch';
    skTilt = 0.10 * skFlip;
  } else if (f >= 202 && f < 254) {
    // Vigorous refusal push above counter top
    const push = Math.sin(clamp((f - 212) / 28) * Math.PI);
    skRx = lerp(22, 62, push);
    skRy = -94;
    skRPose = 'Push brace';
    skTilt = -0.06 + 0.12 * push;
  } else if (f >= 254) {
    const give2 = beat(f, 256, 282);
    skRx = lerp(22, 58, give2);
    skRy = lerp(-84, -96, give2);
    skRPose = 'Pinch';
    skTilt = 0.09 * give2;
  }

  const skHoldsSealed = (f >= 34 && f < 58) || (f >= 262 && f < 284);
  const [tx,ty]=project(-0.23,0.91,-0.34);
  const [gx,gy]=project(-0.055,0.97,-0.34);
  const transfer=beat(f,35,55)-beat(f,62,76)+beat(f,266,281)-beat(f,287,298);
  const accept=beat(f,44,56)-beat(f,62,74)+beat(f,274,282)-beat(f,287,299);
  const deposit=beat(f,14,26)-beat(f,32,46)+beat(f,196,218)-beat(f,222,235)+beat(f,253,272)-beat(f,275,281);
  const goal=deposit>0?[tx-10,ty+11,deposit]:[gx-11,gy+11,accept];
  const skObj = placeActor('C025', skX, skZ, 1.69, t, {
    turn: -1,
    expr: skExpr,
    look: skGaze,
    headTilt: skReject > 0.2 ? Math.sin(f * 0.5) * 0.13 : (skFlip * 0.10),
    tilt: skTilt,
    l: [-20, -24],
    r: [skRx, skRy],goal:[gx+10,gy+11,transfer],
    rPose: skRPose,
    heldR: skHoldsSealed ? {
      draw: (ctx) => draw2DProp(ctx, 'PR076', { scale: 1.05 }),
      offset: [4, -5],
      rot: 0.12,
    } : null,
  });

  // 4. Foreground 3D Counter Occluder (occludes Shopkeeper's lower torso/legs cleanly)
  renderForeground(c);

  // 5. Counter-top Interactive Props (Rule Flip Card clearly placed on dark counter center, away from scale & jar)
  const [cardU, cardV] = project(0.06, 0.96, -0.34);
  const ruleFlipped = f >= 164;
  const flipSquash = f >= 156 && f <= 172 ? Math.max(0.15, Math.abs(Math.cos(((f - 156) / 16) * Math.PI))) : 1;
  c.save();
  c.translate(cardU, cardV);
  c.scale(2.35 * flipSquash, 2.35);
  draw2DProp(c, 'PR107', { state: ruleFlipped ? 'chik' : 'any5' });
  c.restore();
  if (f >= 164 && f <= 185) drawEffect(c, 'Glint', t, { x: cardU, y: cardV - 18, strength: 0.95 });

  // Counter drop zone coordinates (between buyer and rule card, completely unoccluded)
  const [trayU, trayV] = [tx,ty];
  if (f >= 28 && f < 74) {
    drawWrapperFan(c, trayU, trayV, 5, 'mixed', 0.95, 0.18);
  }
  if (f >= 220 && f < 242) {
    const slide = beat(f, 224, 240);
    drawWrapperFan(c, lerp(trayU, trayU - 28, slide), trayV + slide * 4, 5, 'mixed', 0.92, 0.22);
  }

  // 6. Foreground Customers IN FRONT & LEFT of counter (x = -0.52, z = -0.14 so full head stays cleanly inside left margin!)
  let activeBuyerObj = null;
  let wrapperOwner = 'customer1';
  let sealedOwner = 'shopkeeper';

  if (f < 138) {
    const walkIn = 1 - beat(f, 0, 24);
    const walkOut = beat(f, 74, 134);
    const c1x = -0.47 - walkIn * 1.15 - walkOut * 1.45;
    const isMoving = walkIn > 0.02 || (walkOut > 0.02 && walkOut < 0.98);
    const wc1 = walkCycle((walkIn * 8 + walkOut * 12), 15, 8, isMoving ? 1 : 0);
    const give1 = beat(f, 14, 30) - beat(f, 34, 50);
    const recv1 = beat(f, 50, 66) - beat(f, 70, 86);
    const c1HoldsMixed = f < 28;
    const c1HoldsSealed = f >= 58;
    if (c1HoldsMixed) wrapperOwner = 'customer1';
    else if (f < 74) wrapperOwner = 'counter';
    else wrapperOwner = 'shopkeeper_bin';
    if (c1HoldsSealed) sealedOwner = 'customer1';

    const rTarget = f < 48
      ? [lerp(24, 54, give1), lerp(-24, -64, give1)]
      : [lerp(24, 52, recv1), lerp(-24, -64, recv1)];

    activeBuyerObj = placeActor('C033', c1x, -0.14, 1.46, t, {
      turn: walkOut > 0.12 ? -1 : 1,
      feet: wc1.feet,
      lift: wc1.lift,
      footAngles: wc1.footAngles,
      hipBob: wc1.hipBob,
      tilt: wc1.tilt + 0.08 * (give1 + recv1),
      expr: f >= 58 ? 'Delighted' : 'Hopeful',
      look: 0.75,
      l: [-20 - wc1.armSwing, -22],
      r: rTarget,goal,
      rPose: (c1HoldsMixed || c1HoldsSealed) ? 'Pinch' : 'Open palm',
      heldR: c1HoldsMixed ? {
        draw: (ctx) => drawWrapperFan(ctx, 4, -5, 5, 'mixed', 0.80, 0.16),
      } : (c1HoldsSealed ? {
        draw: (ctx) => draw2DProp(ctx, 'PR076', { scale: 0.96 }),
        offset: [4, -4],
        rot: -0.1,
      } : null),
    });
  } else {
    // Customer 2 (C032 Bargaining woman): enters [154..194], offers mixed [194..220], recoils stepping back [222..246], steps forward with 5 CHIK [246..272] -> celebrates stepping out with sealed CHIK [274..299]!
    const walkIn = 1 - beat(f, 154, 194);
    const stepBack = beat(f, 222, 236) - beat(f, 240, 264);
    const stepHero = beat(f, 276, 299);
    const c2x = -0.46 - walkIn * 1.45 - stepBack * 0.24 + stepHero * 0.14;
    const isMoving = walkIn > 0.02 || Math.abs(stepBack) > 0.02 || (stepHero > 0.02 && stepHero < 0.98);
    const wc2 = walkCycle(walkIn * 10 + stepBack * 3.5 + stepHero * 4.5, 14, 7, isMoving ? 1 : 0);
    const offerMix = beat(f, 196, 218) - beat(f, 224, 242);
    const offerChik = beat(f, 244, 272) - beat(f, 276, 290);
    const raisePayoff = beat(f, 282, 298);
    const c2HoldsMixed = f >= 190 && f < 220;
    const c2HoldsChik = f >= 244 && f < 274;
    const c2HoldsSealed = f >= 284;

    if (c2HoldsMixed) wrapperOwner = 'customer2_mixed_offered';
    else if (f >= 220 && f < 242) wrapperOwner = 'counter_mixed_rejected';
    else if (c2HoldsChik) wrapperOwner = 'customer2_chik';
    else wrapperOwner = f<190?'offscreen':f<244?'reaching_for_chik':'counter_accepted';
    if (c2HoldsSealed) sealedOwner = 'customer2';

    let c2Expr = 'Curious';
    if (f >= 222 && f < 246) c2Expr = 'Surprised';
    else if (f >= 246 && f < 270) c2Expr = 'Realisation';
    else if (f >= 270) c2Expr = 'Happy';

    const rTarget2 = raisePayoff > 0.05
      ? [lerp(42, 34, raisePayoff), lerp(-56, -86, raisePayoff)]
      : [lerp(24, 54, Math.max(offerMix, offerChik)), lerp(-24, -64, Math.max(offerMix, offerChik))];

    activeBuyerObj = placeActor('C032', c2x, -0.14, 1.56, t, {
      turn: 1,
      feet: wc2.feet,
      lift: wc2.lift,
      footAngles: wc2.footAngles,
      hipBob: wc2.hipBob,
      tilt: wc2.tilt - 0.12 * stepBack + 0.08 * offerChik + 0.06 * raisePayoff,
      expr: c2Expr,
      look: 0.78,
      l: [-20 - wc2.armSwing, -22],
      r: rTarget2,goal,
      rPose: (c2HoldsMixed || c2HoldsChik || c2HoldsSealed) ? 'Pinch' : 'Open palm',
      heldR: c2HoldsMixed ? {
        draw: (ctx) => drawWrapperFan(ctx, 4, -5, 5, 'mixed', 0.80, 0.16),
      } : (c2HoldsChik ? {
        draw: (ctx) => drawWrapperFan(ctx, 4, -5, 5, 'chik', 0.80, 0.16),
      } : (c2HoldsSealed ? {
        draw: (ctx) => draw2DProp(ctx, 'PR076', { scale: 1.02 }),
        offset: [4, -4],
      } : null)),
    });

    if (f >= 274 && f < 296) {
      drawWrapperFan(c, trayU, trayV, 5, 'chik', 0.95, 0.15);
    }
  }

  // 7. Subtle Vignette & Synchronized Captions (safe band y=745)
  drawEffect(c, 'Vignette', t, { strength: 0.90 });
  const activeCap = CAPTIONS.filter((x) => x.f <= f).at(-1);
  if (activeCap && activeCap.text) {
    const pop = 1 + 0.06 * (1 - beat(f, activeCap.f, activeCap.f + 4));
    c.save();
    c.translate(270, 745);
    c.scale(pop, pop);
    c.font = '1000 36px Arial Black, Arial';
    c.textAlign = 'center';
    c.lineWidth = 9;
    c.strokeStyle = '#24172a';
    c.strokeText(activeCap.text, 0, 0);
    c.fillStyle = /CHIK|PAANCH|RULE|SIRF/.test(activeCap.text) ? '#ffdc4c' : '#ffffff';
    c.fillText(activeCap.text, 0, 0);
    c.restore();
  }

  return {
    f,
    rule: ruleFlipped ? 'SIRF_CHIK' : 'ANY_5_MIXED',
    wrapperOwner,
    sealedOwner,
    shopkeeperHandR: skObj.handR,
    shopkeeperFootL: skObj.footL,
    shopkeeperFootR: skObj.footR,
    buyerHandR: activeBuyerObj?.handR || null,
    buyerFootL: activeBuyerObj?.footL || null,
    buyerFootR: activeBuyerObj?.footR || null,
    counterCard: [cardU, cardV],
    counterTray: [trayU, trayV],
    camPos,
    camAim,
  };
}
