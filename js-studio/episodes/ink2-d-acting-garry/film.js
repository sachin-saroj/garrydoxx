import { c } from './cast.js';
import { renderBackground, project, getSeatWorldScreen, palette } from './market.js';
import {
  drawActor, drawGarry, drawEffect, computeEyeLead, walkCycle,
  computeGarryHeadAnchors, actorToScreen, screenToActor, localToParent, contactDist,
  oval, rrect, path2d, seg,
} from './lib/ink2-index.js';

const { clamp, lerp, beat } = palette;

function getPerturbPx() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('perturb');
  return Number(globalThis.__INK2_PERTURB_PX ?? (q || 0)) || 0;
}

/**
 * Constant-scale hardcover Bahi Khata / red ledger with independent left-spine & right-cover grip points
 * so Child & Coach grasp opposite edges cleanly (38px separation, ZERO overlap or pop!).
 */
function drawConstantLedger(ctx, pos, rot) {
  ctx.save();
  ctx.translate(pos[0], pos[1]);
  ctx.rotate(rot);
  if (Math.abs(rot) < 0.15) oval(ctx, 0, 9, 24, 5, '#1b142228');
  rrect(ctx, -20, -14, 40, 28, 3, '#a82936', 1.85, '#1b1422');
  rrect(ctx, -20, -14, 7, 28, 2, '#5e141c', 1.4, '#1b1422');
  rrect(ctx, -7, -6, 18, 9, 1.5, '#f7e9c4', 1.0, '#1b1422');
  seg(ctx, -12, -13, 18, -13, 1.2, '#f5d26b');
  ctx.restore();
  return {
    gripLeftWorld: localToParent([-17, -2], pos[0], pos[1], rot),
    gripRightWorld: localToParent([17, -2], pos[0], pos[1], rot),
  };
}

function drawChaiGlassProp(ctx, rimPos, rot, steamT) {
  // Drawn relative to TOP RIM center `[0, 0]` rotated by `rot` so `rimPos` coincides directly with Garry's lip!
  ctx.save();
  ctx.translate(rimPos[0], rimPos[1]);
  ctx.rotate(rot);
  // Chai fill inside glass
  path2d(ctx, 'M-10 8 L10 8 L8 28 L-8 28 Z', '#c97426');
  oval(ctx, 0, 8, 10, 2.2, '#e3963e');
  // Glass outline (rim strictly along y=0!)
  path2d(ctx, 'M-12 0 L12 0 L9 30 Q0 33 -9 30 Z', '#ffffff1f', 1.75, '#1b1422');
  oval(ctx, 0, 0, 12, 2.5, '#ffffff45', 1.45, 0, '#1b1422');
  seg(ctx, -8.5, 4, -7, 24, 1.2, '#ffffff99');
  // Subtle steam wisps rising from glass rim
  ctx.strokeStyle = '#ffffff88';
  ctx.lineWidth = 1.65;
  for (let i = 0; i < 2; i++) {
    const sy = -6 - ((steamT * 22 + i * 11) % 24);
    const sx = Math.sin(steamT * 3.5 + i * 2.0) * 3.5 + (i - 0.5) * 5;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 7);
    ctx.quadraticCurveTo(sx + 4, sy + 2, sx - 2, sy - 4);
    ctx.stroke();
  }
  ctx.restore();
  return {
    rimWorld: [rimPos[0], rimPos[1]],
    gripWorld: localToParent([-1, 16], rimPos[0], rimPos[1], rot),
  };
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();

  // Dynamic continuous camera motion -> cleanly centered push onto Garry & lowered chai cup (keeps cup inside frame at f234!)
  const introPush = beat(f, 0, 84);
  const handoffPan = beat(f, 86, 152);
  const garryPush = beat(f, 154, 206);
  const endDrift = beat(f, 208, 239);
  const camPos = [
    -0.52 + 0.44 * introPush + 0.24 * handoffPan + 0.28 * garryPush + 0.06 * endDrift,
    1.28 - 0.18 * introPush - 0.12 * garryPush + 0.04 * Math.sin(t * 3.4),
    3.48 - 1.02 * introPush + 0.46 * handoffPan - 0.92 * garryPush - 0.18 * endDrift,
  ];
  const camAim = [
    -0.24 + 0.28 * introPush + 0.18 * handoffPan + 0.24 * garryPush + 0.04 * endDrift,
    0.88 - 0.06 * garryPush + 0.02 * Math.sin(t * 2.5),
    -0.55 + 0.42 * garryPush,
  ];
  renderBackground(c, t, camPos, camAim, 49 - 4 * introPush - 4 * garryPush + 2 * handoffPan);

  // 1. Dadi (C001) grounded squarely ON the living-room armchair cushion (`getSeatWorldScreen()`)
  const seatWorld = getSeatWorldScreen();
  const [dadiFloorU, dadiFloorV] = project(-0.82, 0, -0.76);
  const [, dadiTopV] = project(-0.82, 1.54, -0.76);
  const dadiS = Math.max(0.1, (dadiFloorV - dadiTopV) / 154);
  // Compute actor Y origin so `hipY` in `drawActor` (`-39 + 0.72*20 = -24.6`) sits right on `seatWorld[1]`!
  const dadiY = seatWorld[1] + 24.6 * dadiS;
  const dadiExpr = f < 105 ? 'Neutral' : f < 152 ? 'Laugh' : 'Happy';
  c.save();
  c.translate(seatWorld[0], dadiY);
  c.scale(dadiS, dadiS);
  drawActor(c, 'C001', t, {
    turn: 1,
    bend: 0.72,
    tilt: -0.05 + 0.03 * Math.sin(t * 2.2),
    feet: [6, 14],
    lift: [-8, -8],
    l: [-18, -22],
    r: [22, -24 + Math.sin(t * 3.2) * 3],
    expr: dadiExpr,
    look: [0.8, 0.1],
    talk: (f > 95 && f < 145 && f % 14 < 7) ? 0.35 : 0,
  });
  c.restore();

  // 2. Independent Constant-Scale Ledger & Child -> Coach Non-Overlapping Handoff (f000..f176)
  const childApproach = beat(f, 0, 26);
  const childTurnRaw = beat(f, 144, 158);
  const childExit = beat(f, 154, 188);
  const childX = lerp(-0.34, 0.01, childApproach) - 1.15 * childExit;
  const childZ = -0.34;
  const [childU, childV] = project(childX, 0, childZ);
  const [, childTop] = project(childX, 1.46, childZ);
  const childS = Math.max(0.1, (childV - childTop) / 154);

  const [floorBookU, floorBookV] = project(0.09, 0.02, -0.34);
  const [coachU, coachV] = project(0.24, 0, -0.38);
  const [, coachTop] = project(0.24, 1.82, -0.38);
  const coachS = Math.max(0.1, (coachV - coachTop) / 154);

  const riseOffer = beat(f, 62, 108);
  const coachReach = beat(f, 94, 118);
  const transferDone = beat(f, 134, 152);

  const floorSpot = [floorBookU, floorBookV - 18];
  const [childAtOfferU, childAtOfferV] = project(0.01, 0, childZ);
  // Chest height reachable comfortably by BOTH Child (-52 * childS) AND taller Coach with >= 32px hand separation!
  const offerSpot = [(childAtOfferU + coachU) * 0.50, coachV - 54 * coachS];
  const coachHoldSpot = [coachU - 24 * coachS, coachV - 54 * coachS];

  const ledgerBasePos = f < 62 ? floorSpot
    : f < 134 ? [lerp(floorSpot[0], offerSpot[0], riseOffer), lerp(floorSpot[1], offerSpot[1], riseOffer)]
    : [lerp(offerSpot[0], coachHoldSpot[0], transferDone), lerp(offerSpot[1], coachHoldSpot[1], transferDone)];
  const ledgerRot = f < 62 ? 0.04 : lerp(0.04, -0.06, riseOffer);

  const nominalLedger = {
    gripLeftWorld: localToParent([-17, -2], ledgerBasePos[0], ledgerBasePos[1], ledgerRot),
    gripRightWorld: localToParent([17, -2], ledgerBasePos[0], ledgerBasePos[1], ledgerRot),
  };

  // Coach (C023) standing cleanly on right in front of dressed curtain/window
  let coachRWorld = [coachU - 22 * coachS, coachV - 34 * coachS];
  let coachRPose = 'Relaxed';
  if (f >= 94) {
    coachRWorld = [
      lerp(coachU - 22 * coachS, nominalLedger.gripRightWorld[0], coachReach),
      lerp(coachV - 34 * coachS, nominalLedger.gripRightWorld[1], coachReach),
    ];
    coachRPose = coachReach > 0.7 ? 'Pinch' : 'Open palm';
  }
  const coachExpr = f < 92 ? 'Doubtful' : f < 134 ? 'Focussed' : 'Happy';
  c.save();
  c.translate(coachU, coachV);
  c.scale(coachS, coachS);
  drawEffect(c, 'Contact shadow', t, { x: 4, y: 0, strength: 0.9 });
  const coachTel = drawActor(c, 'C023', t, {
    turn: -1,
    expr: coachExpr,
    look: f > 158 ? [0.7, 0.2] : [-0.7, 0.2],
    r: screenToActor(coachRWorld, coachU, coachV, coachS, -1),
    l: [-22, -32 - Math.sin(t * 5) * 4 * (f >= 120 ? 1 : 0)],
    lPose: f >= 125 && f < 160 ? 'Point' : 'Relaxed',
    rPose: coachRPose,
  });
  c.restore();
  const coachHandRScreen = actorToScreen(coachTel.handR, coachU, coachV, coachS, -1);

  // Smooth horizontal turn width (anticipates gaze -> narrows smoothly through 0.14 -> expands facing left!)
  const turnSign = childTurnRaw < 0.5 ? 1 : -1;
  const smoothTurnScale = childTurnRaw <= 0.01 ? 1
    : childTurnRaw >= 0.99 ? -1
    : (childTurnRaw < 0.5 ? lerp(1, 0.16, childTurnRaw * 2) : lerp(-0.16, -1, (childTurnRaw - 0.5) * 2));

  const childBend = 1.15 * beat(f, 22, 48) * (1 - beat(f, 62, 100));
  const walkMaskC = (f < 26 ? 1 - beat(f, 20, 26) : 0) + (f >= 152 ? beat(f, 152, 160) : 0);
  const wcC = walkCycle(t * 7.2, 12, 7, walkMaskC);

  let childRWorld = [childU + 20 * childS, childV - 28 * childS];
  let childRPose = 'Relaxed';
  if (f >= 18 && f < 134) {
    const k = beat(f, 18, 48);
    childRWorld = [
      lerp(childU + 20 * childS, nominalLedger.gripLeftWorld[0], k),
      lerp(childV - 28 * childS, nominalLedger.gripLeftWorld[1], k),
    ];
    childRPose = f >= 46 ? 'Pinch' : 'Open palm';
  } else if (f >= 134 && f <= 156) {
    const rel = beat(f, 134, 152);
    childRWorld = [
      lerp(nominalLedger.gripLeftWorld[0], childU + 16 * childS, rel),
      lerp(nominalLedger.gripLeftWorld[1], childV - 28 * childS, rel),
    ];
    childRPose = 'Relaxed';
  }

  let childHandRScreen = null;
  if (childU > -60) {
    const eyeLead = computeEyeLead(f, 136, 154, 0.65, -0.8);
    const cExpr = f < 46 ? 'Surprise' : f < 108 ? 'Focussed' : f < 136 ? 'Happy' : 'Neutral';
    c.save();
    c.translate(childU, childV);
    c.scale(smoothTurnScale * childS, childS);
    drawEffect(c, 'Contact shadow', t, { x: 4, y: 0, strength: 0.9 });
    // Note pass turn: 1 here because smoothTurnScale handles horizontal orientation smoothly without discrete flip!
    const tel = drawActor(c, 'C033', t, {
      turn: 1,
      bend: childBend,
      feet: wcC.feet,
      lift: wcC.lift,
      footAngles: wcC.footAngles,
      hipBob: wcC.hipBob,
      expr: cExpr,
      look: [eyeLead.look, f < 64 ? 0.5 : -0.1],
      headTilt: eyeLead.headTilt,
      r: screenToActor(childRWorld, childU, childV, childS * smoothTurnScale, 1),
      l: [-18 - wcC.armSwing * 0.4, -24],
      rPose: childRPose,
    });
    c.restore();
    childHandRScreen = actorToScreen(tel.handR, childU, childV, childS, smoothTurnScale);
  }

  // Render Ledger at perturbed position when testing (so 12px offset breaks Child & Coach hand grips cleanly!)
  const renderedLedger = drawConstantLedger(c, [ledgerBasePos[0] + perturb, ledgerBasePos[1]], ledgerRot);

  // 3. Garry Enters Foreground Right cleanly after handoff (`gX: 0.78 -> 0.40`), leaving Child/Coach unobstructed at f48..148!
  const garryEnter = beat(f, 132, 174);
  const gX = lerp(0.76, 0.40, garryEnter), gZ = 0.35;
  const [gU, gV] = project(gX, 0, gZ);
  const [, gTop] = project(gX, 1.38, gZ);
  const gS = Math.max(0.1, (gV - gTop) / 154);

  const sipLift = beat(f, 174, 196);
  const sipHold = 1 - beat(f, 214, 226);
  const sipAmount = clamp(sipLift * sipHold, 0, 1);

  // Delayed deadpan reaction timing after sip finishes:
  // 214..225: lowers glass cleanly
  // 225..229: earnest pause
  // 229..232: crisp slow deadpan blink
  // 230..239: sharp eye look straight at audience!
  const lookAtCam = beat(f, 226, 235);
  const garryTurn = 1; // Facing slightly right toward chai, looking side-eye/camera at end!
  const garryHeadTilt = lerp(0, -0.05, sipAmount);
  const garryTilt = lerp(0, 0.04, sipAmount);

  // Query Garry's EXACT head lip anchor independently so chai glass rim travels to lipHeight & lipX!
  const gAnchors = computeGarryHeadAnchors({
    bend: 0, turn: garryTurn, tilt: garryTilt, headTilt: garryHeadTilt, hipBob: 0, sip: sipAmount,
  });
  const lipScreen = actorToScreen(gAnchors.lipLocal, gU, gV, gS, garryTurn);

  // Independent chai glass choreography: rests at chest hold [gU+42*gS, gV-46*gS] -> travels cleanly up to lipScreen!
  const chestRim = [gU + 44 * gS, gV - 52 * gS];
  const cupTravel = beat(f, 174, 196) * (1 - beat(f, 214, 228));
  const rimNominal = [
    lerp(chestRim[0], lipScreen[0], cupTravel),
    lerp(chestRim[1], lipScreen[1], cupTravel),
  ];
  const glassRot = -0.34 * cupTravel;
  const gripNominal = localToParent([-1, 16], rimNominal[0], rimNominal[1], glassRot);

  // Delayed blink window [229..232]
  const forcedBlink = f >= 229 && f <= 232;
  const garryExpr = f < 174 ? 'Deadpan'
    : f < 216 ? 'Neutral'
    : 'Deadpan';

  c.save();
  c.translate(gU, gV);
  c.scale(gS, gS);
  drawEffect(c, 'Contact shadow', t, { x: 4, y: 0, strength: 0.9 });
  const gTel = drawGarry(c, t, {
    turn: garryTurn,
    tilt: garryTilt,
    headTilt: garryHeadTilt,
    expr: garryExpr,
    look: [lerp(0.55, 0.98, lookAtCam), lerp(0.15, -0.08, lookAtCam)],
    sip: sipAmount,
    blinkOverride: forcedBlink ? true : null,
    r: screenToActor(gripNominal, gU, gV, gS, garryTurn),
    l: [-20, -24],
    rPose: 'Cylinder grip',
  });
  c.restore();

  // Render Chai Glass AFTER Garry using perturbed coordinate if perturbation mode is active!
  const chaiRendered = drawChaiGlassProp(c, [rimNominal[0] + perturb, rimNominal[1]], glassRot, t);
  const garryHandRScreen = actorToScreen(gTel.handR, gU, gV, gS, garryTurn);
  const garryLipActualScreen = actorToScreen(gTel.lip, gU, gV, gS, garryTurn);

  drawEffect(c, 'Vignette', t, { strength: 0.62 });

  const childBookErr = (f >= 48 && f < 134 && childHandRScreen)
    ? Number(contactDist(childHandRScreen, renderedLedger.gripLeftWorld).toFixed(3))
    : null;
  const coachBookErr = (f >= 118 && f <= 165)
    ? Number(contactDist(coachHandRScreen, renderedLedger.gripRightWorld).toFixed(3))
    : null;
  const garryCupErr = Number(contactDist(garryHandRScreen, chaiRendered.gripWorld).toFixed(3));
  const garryLipErr = (f >= 196 && f <= 214)
    ? Number(contactDist(garryLipActualScreen, chaiRendered.rimWorld).toFixed(3))
    : null;

  return {
    f,
    perturbPx: perturb,
    dadiSeatDiffY: Number((dadiY - (seatWorld[1] + 24.6 * dadiS)).toFixed(2)),
    childHandR: childHandRScreen,
    coachHandR: coachHandRScreen,
    handSeparationDuringHandoffPx: (f >= 118 && f < 134 && childHandRScreen)
      ? Number(contactDist(childHandRScreen, coachHandRScreen).toFixed(2))
      : null,
    ledgerLeftGrip: renderedLedger.gripLeftWorld,
    ledgerRightGrip: renderedLedger.gripRightWorld,
    garryHandR: garryHandRScreen,
    garryLip: garryLipActualScreen,
    chaiRim: chaiRendered.rimWorld,
    chaiGrip: chaiRendered.gripWorld,
    childBookErr,
    coachBookErr,
    garryCupErr,
    garryLipErr,
  };
}
