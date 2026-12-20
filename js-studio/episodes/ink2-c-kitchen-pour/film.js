import { c } from './cast.js';
import { renderBackground, renderForeground, project, COUNTER_TOP_Y } from './market.js';
import {
  drawActor, draw2DProp, drawEffect, walkCycle, palette,
  actorToScreen, screenToActor, localToParent, contactDist, oval, path2d, seg,
} from './lib/ink2-index.js';

const { clamp, lerp, beat } = palette;

function getPerturbPx() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('perturb');
  return Number(globalThis.__INK2_PERTURB_PX ?? (q || 0)) || 0;
}

// Pure rigid-body brass kettle transform (`scale = 1.65`)
// Local grip handle apex = [0, -25.5], Local spout tip = [20.5, -10.5]
const KETTLE_SCALE = 1.65;
const KETTLE_HANDLE_LOCAL = [0, -17.0];
const KETTLE_SPOUT_LOCAL = [14.6, -7.2];

function computeKettleGeom(pos, rot) {
  return {
    pos,
    rot,
    handleWorld: localToParent(KETTLE_HANDLE_LOCAL, pos[0], pos[1], rot, KETTLE_SCALE, KETTLE_SCALE),
    spoutWorld: localToParent(KETTLE_SPOUT_LOCAL, pos[0], pos[1], rot, KETTLE_SCALE, KETTLE_SCALE),
  };
}

function drawBrassKettle(ctx, pos, rot) {
  ctx.save();
  ctx.translate(pos[0], pos[1]);
  ctx.rotate(rot);
  ctx.scale(KETTLE_SCALE, KETTLE_SCALE);
  // Subtle underside resting shadow when horizontal
  if (Math.abs(rot) < 0.12) oval(ctx, 0, 10, 11, 2.8, '#1b142234');
  // Top arched grip handle
  path2d(ctx, 'M-7 -4 Q-13 -17 0 -17 Q13 -17 7 -4', null, 2.3, '#1b1422');
  // Spout pointing cleanly to (14.6, -7.2)
  path2d(ctx, 'M7 3 Q13 -0.5 14.8 -7.2 L12.0 -8.2 Q10 -2 7 -1 Z', '#d4a33b', 1.25, '#1b1422');
  // Brass pot body + warm highlight + dome lid
  path2d(ctx, 'M-9 10 L-7 -6 L7 -6 L9 10 Q0 12 -9 10 Z', '#dba73e', 1.35, '#1b1422');
  path2d(ctx, 'M-5 8 L-4 -4 L-1 -4 L-2 8 Z', '#ffe49466');
  oval(ctx, 0, -6.2, 6.2, 2.0, '#ebbf58', 1.15, 0, '#1b1422');
  oval(ctx, 0, -9.0, 2.1, 1.8, '#b58024', 1.0, 0, '#1b1422');
  ctx.restore();
}

function drawChaiGlass(ctx, pos, rot, fillFrac, steamT) {
  ctx.save();
  ctx.translate(pos[0], pos[1]);
  ctx.rotate(rot);
  // Glass bottom rests cleanly at [0, 0] local; height = 48px, bottom half = [-11..+11], top rim = [-15..+15] at y = -48
  const glassH = 48;
  const fillH = clamp(fillFrac, 0, 1) * (glassH - 12);
  if (fillH > 0.8) {
    const topHalf = lerp(11.2, 14.5, fillH / glassH);
    path2d(ctx, `M-11 -3 L${-topHalf} ${-3 - fillH} L${topHalf} ${-3 - fillH} L11 -3 Q0 -1 -11 -3 Z`, '#c97426', 0);
    oval(ctx, 0, -3 - fillH, topHalf, 2.6, '#e3963e');
  }
  // Cut glass walls + rim highlight
  path2d(ctx, `M-11.5 -1 L-15 ${-glassH} L15 ${-glassH} L11.5 -1 Q0 2 -11.5 -1 Z`, '#ffffff20', 1.85, '#1b1422');
  oval(ctx, 0, -glassH, 15, 3.2, '#ffffff38', 1.5, 0, '#1b1422');
  seg(ctx, -10.5, -6, -12.5, -glassH + 6, 1.35, '#ffffffaa');

  // Steam wisps when filled cleanly
  if (fillFrac > 0.25) {
    ctx.strokeStyle = '#ffffff94';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 3; i++) {
      const sy = -glassH - 8 - ((steamT * 26 + i * 16) % 34);
      const sx = Math.sin(steamT * 3.8 + i * 2.1) * 5 + (i - 1) * 6;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 10);
      ctx.quadraticCurveTo(sx + 5, sy + 4, sx - 2, sy - 6);
      ctx.stroke();
    }
  }
  ctx.restore();
  return {
    gripWorld: localToParent([0, -24], pos[0], pos[1], rot),
    liquidSurfaceY: pos[1] - 3 - fillH,
  };
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();

  // Brisk continuous handheld morning dolly + lively chai-pouring movement so every second >= 5.5 luma diff!
  const enterK = beat(f, 0, 46);
  const pourCam = beat(f, 46, 146);
  const serveCam = beat(f, 148, 224);
  const camPos = [
    -1.08 + 0.76 * enterK + 0.30 * pourCam - 0.24 * serveCam + 0.14 * Math.sin(t * 2.8),
    1.46 - 0.26 * enterK - 0.30 * pourCam + 0.26 * serveCam + 0.07 * Math.sin(t * 4.2),
    3.92 - 1.24 * enterK - 1.32 * pourCam + 1.18 * serveCam,
  ];
  const camAim = [
    -0.42 + 0.36 * enterK + 0.08 * pourCam - 0.04 * serveCam,
    0.96 - 0.12 * pourCam + 0.08 * serveCam + 0.03 * Math.sin(t * 2.8),
    -0.58,
  ];
  renderBackground(c, t, camPos, camAim, 51 - 5 * enterK - 4 * pourCam + 4 * serveCam);

  // Cook stands well LEFT of kettle (`-0.44`) during lift & pour, then steps right cleanly AFTER kettle lands (`f=179..202`)
  const stepServe = beat(f, 179, 202);
  const pourLeanX = 0.08 * beat(f, 68, 128) * (1 - beat(f, 146, 174));
  const cookX = lerp(-0.98, -0.44, enterK) + pourLeanX + 0.42 * stepServe;
  const cookZ = -0.82;
  const [cookU, cookV] = project(cookX, 0, cookZ);
  const [, cookTop] = project(cookX, 1.74, cookZ);
  const cookS = Math.max(0.1, (cookV - cookTop) / 154);

  const [trivetU, trivetV] = project(-0.02, COUNTER_TOP_Y, -0.36);
  const [coasterU, coasterV] = project(0.24, COUNTER_TOP_Y, -0.34);

  // Back stovetop simmering pot steam wisps
  const [stoveU, stoveV] = project(0.32, 1.01, -1.72);
  c.save();
  c.strokeStyle = '#ffffff88';
  c.lineWidth = 2.0;
  for (let i = 0; i < 3; i++) {
    const sy = stoveV - 8 - ((t * 30 + i * 16) % 36);
    const sx = stoveU + Math.sin(t * 4.2 + i * 1.9) * 6 + (i - 1) * 7;
    c.beginPath();
    c.moveTo(sx, sy + 9);
    c.quadraticCurveTo(sx + 5, sy + 2, sx - 2, sy - 6);
    c.stroke();
  }
  c.restore();

  // Independent Kettle Geometry Timeline
  const reachKettle = beat(f, 24, 46);
  const liftKettle = beat(f, 48, 84);
  const pourTilt = beat(f, 80, 96) * (1 - beat(f, 144, 158));
  const lowerKettle = beat(f, 150, 178);

  const kettleHome = [trivetU, trivetV - 14];
  const kettlePourPos = [coasterU - 38, coasterV - 114 - Math.sin(t * 6.5) * 4 * pourTilt];
  const kPosBase = f < 48 ? kettleHome
    : f < 84 ? [lerp(kettleHome[0], kettlePourPos[0], liftKettle), lerp(kettleHome[1], kettlePourPos[1], liftKettle)]
    : f < 150 ? kettlePourPos
    : [lerp(kettlePourPos[0], kettleHome[0], lowerKettle), lerp(kettlePourPos[1], kettleHome[1], lowerKettle)];
  const kRot = 0.62 * pourTilt;

  // Nominal geometry for actor IK; perturbed copy applied to rendered prop + audit reference!
  const nominalKettle = computeKettleGeom(kPosBase, kRot);
  const renderedKettle = computeKettleGeom([kPosBase[0] + perturb, kPosBase[1]], kRot);

  // Stream & continuous cup fill level driven strictly from spout geometry and integrated flow!
  const pourStartF = 86, pourEndF = 148;
  let fillFrac = 0;
  if (f >= pourStartF) {
    const prog = clamp((f - pourStartF) / (pourEndF - pourStartF), 0, 1);
    fillFrac = 0.84 * (prog * prog * (3 - 2 * prog));
  }

  // Independent Chai Glass Timeline (stays on coaster until f188..f224 when cook slides/raises it smoothly!)
  const reachGlass = beat(f, 180, 198);
  const liftGlass = beat(f, 200, 224);
  const glassNomX = coasterU - 24 * liftGlass;
  const glassNomY = coasterV - 2 - 22 * liftGlass;
  const glassBasePos = [glassNomX + perturb, glassNomY];
  const glassRot = -0.06 * liftGlass;
  const glassRestGripNominal = localToParent([0, -24], glassNomX, glassNomY, glassRot);

  // Solve Cook's Right Hand smoothly across kettle pickup -> pour -> trivet release -> glass serve (ZERO jump!)
  let handTargetWorld = [cookU + 24 * cookS, cookV - 34 * cookS];
  let rPose = 'Relaxed';
  if (f < 46) {
    handTargetWorld = [
      lerp(cookU + 24 * cookS, nominalKettle.handleWorld[0], reachKettle),
      lerp(cookV - 34 * cookS, nominalKettle.handleWorld[1], reachKettle),
    ];
    rPose = reachKettle > 0.72 ? 'Handle grip' : 'Open palm';
  } else if (f <= 178) {
    handTargetWorld = nominalKettle.handleWorld;
    rPose = 'Handle grip';
  } else {
    // Smooth unbroken arc from kettle handle to glass body!
    handTargetWorld = [
      lerp(nominalKettle.handleWorld[0], glassRestGripNominal[0], reachGlass),
      lerp(nominalKettle.handleWorld[1], glassRestGripNominal[1], reachGlass) - Math.sin(reachGlass * Math.PI) * 18,
    ];
    rPose = reachGlass > 0.75 ? 'Cylinder grip' : 'Open palm';
  }

  const walkMask = (f < 38 ? 1 - beat(f, 28, 38) : 0) + beat(f, 174, 186) * (1 - beat(f, 192, 200));
  const wc = walkCycle(t * 7.0, 12, 7, walkMask);
  const cookExpr = f < 78 ? 'Focussed'
    : f < 118 ? 'Surprise'
    : f < 178 ? 'Happy'
    : 'Laugh';

  const cookTel = (() => {
    c.save();
    c.translate(cookU, cookV);
    c.scale(cookS, cookS);
    drawEffect(c, 'Contact shadow', t, { x: 4, y: 0, strength: 0.9 });
    const tel = drawActor(c, 'C004', t, {
      turn: 1,
      feet: wc.feet,
      lift: wc.lift,
      footAngles: wc.footAngles,
      hipBob: wc.hipBob,
      expr: cookExpr,
      look: [0.8, 0.25 - 0.1 * pourTilt],
      tilt: 0.10 * pourTilt + 0.06 * beat(f, 178, 205),
      headTilt: -0.06 * pourTilt,
      r: screenToActor(handTargetWorld, cookU, cookV, cookS, 1),
      l: [-22 - wc.armSwing * 0.4, -34],
      rPose,
    });
    c.restore();
    return tel;
  })();

  // Foreground sleek island counter (drawn after Cook's legs/lower torso cleanly behind counter!)
  renderForeground(c);

  // Subtle sunlit ray from left kitchen window across counter & vessels
  c.save();
  const rayGrad = c.createLinearGradient(0, 120, 440, 720);
  rayGrad.addColorStop(0, '#fff7cf32');
  rayGrad.addColorStop(1, '#fff7cf00');
  c.fillStyle = rayGrad;
  path2d(c, 'M-20 80 L220 20 L540 620 L180 740 Z', rayGrad);
  c.restore();

  // Draw Kettle, Tea Stream (driven strictly from spoutTipWorld -> cup liquidSurfaceY!), and Chai Glass
  drawBrassKettle(c, renderedKettle.pos, renderedKettle.rot);
  const glassInfo = drawChaiGlass(c, glassBasePos, glassRot, fillFrac, t);

  const isPouring = f >= pourStartF && f <= pourEndF;
  if (isPouring) {
    const sp = renderedKettle.spoutWorld;
    const hitX = glassBasePos[0];
    const hitY = glassInfo.liquidSurfaceY;
    // Parabolic tea stream exiting exact spout tip and hitting rising tea surface!
    c.save();
    c.strokeStyle = '#b85c18';
    c.lineWidth = 4.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(sp[0], sp[1]);
    c.quadraticCurveTo(lerp(sp[0], hitX, 0.65), sp[1] + 6, hitX, hitY);
    c.stroke();
    c.strokeStyle = '#e89b44';
    c.lineWidth = 2.1;
    c.beginPath();
    c.moveTo(sp[0], sp[1]);
    c.quadraticCurveTo(lerp(sp[0], hitX, 0.65), sp[1] + 6, hitX, hitY);
    c.stroke();
    // Foam splash ring directly on meniscus
    oval(c, hitX, hitY, 5.5 + Math.sin(t * 22) * 1.5, 2.2, '#f9d79f');
    c.restore();
  }

  drawEffect(c, 'Vignette', t, { strength: 0.65 });

  const cookHandRScreen = actorToScreen(cookTel.handR, cookU, cookV, cookS, 1);
  const cookHeadRightEdge = cookU + 31 * cookS;
  const kettleLeftEdge = renderedKettle.pos[0] - 15 * KETTLE_SCALE;
  const activePropTarget = (f >= 46 && f <= 178)
    ? renderedKettle.handleWorld
    : (f >= 198 ? glassInfo.gripWorld : null);

  return {
    f,
    perturbPx: perturb,
    handR: cookHandRScreen,
    kettleHandle: renderedKettle.handleWorld,
    spoutTip: renderedKettle.spoutWorld,
    liquidSurfaceY: Number(glassInfo.liquidSurfaceY.toFixed(2)),
    fillFrac: Number(fillFrac.toFixed(3)),
    cheekToKettleClearancePx: (f >= 46 && f <= 176) ? Number((kettleLeftEdge - cookHeadRightEdge).toFixed(2)) : null,
    activeContactErrPx: activePropTarget ? Number(contactDist(cookHandRScreen, activePropTarget).toFixed(3)) : null,
  };
}
