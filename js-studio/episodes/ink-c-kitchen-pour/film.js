import { c } from './cast.js';
import { renderBackground, renderForeground, project } from './market.js';
import { drawActor, draw2DProp, drawEffect, computeEyeLead, walkCycle, palette } from './lib/ink-index.js';

const { clamp, lerp, beat, quadSeg } = palette;

export function draw(f) {
  const t = f / 30;
  const surfaceY = 0.85;
  const counterZ = -0.42;

  // Dynamic 3-shot camera choreography (establishing walk-in -> tight pour insert -> medium-close chai payoff):
  // Shot 1 (0..74): Wide-to-medium push as Cook walks up and lifts brass kettle
  // Shot 2 (75..154): Tight pouring insert orbiting across kettle spout & filling chai glass
  // Shot 3 (155..224): Pull-back & push-in as Cook returns kettle and lifts steaming chai glass
  let camPos, camAim;
  if (f < 75) {
    const p1 = f / 74;
    camPos = [lerp(-0.98, -0.02, p1), lerp(1.68, 1.38, p1), lerp(3.75, 1.78, p1)];
    camAim = [lerp(-0.55, 0.04, p1), lerp(1.18, 1.10, p1), -0.55];
  } else if (f < 155) {
    const p2 = (f - 75) / 79;
    camPos = [lerp(-0.60, 0.68, p2), lerp(1.24, 1.52, p2), lerp(2.38, 2.76, p2)];
    camAim = [lerp(0.00, 0.22, p2), lerp(1.08, 1.04, p2), -0.45];
  } else {
    const p3 = (f - 155) / 69;
    camPos = [lerp(0.76, 0.04, p3), lerp(1.60, 1.30, p3), lerp(3.05, 2.35, p3)];
    camAim = [lerp(0.22, 0.14, p3), lerp(1.10, 1.18, p3), -0.48];
  }

  renderBackground(c, t, camPos, camAim, 52);

  // Cook (C004 Papa home cook) walks in left -> stands cleanly to the LEFT of kettle & glass (x = -0.52, z = -0.95)
  const walkIn = 1 - beat(f, 0, 36);
  const actorX = -0.52 - walkIn * 0.85;
  const actorZ = -0.95;
  const wc = walkCycle(walkIn * 7.5, 14, 7, walkIn > 0.02 ? 1 : 0);
  let [au, av] = project(actorX, 0, actorZ);
  const [, avTop] = project(actorX, 1.74, actorZ);
  const S = Math.max(0.1, (av - avTop) / 154);

  // World counter anchor points for kettle & glass (clear of cook's face during tilt!)
  const kettleRest = project(0.06, surfaceY, counterZ);
  const glassRest = project(0.40, surfaceY, counterZ);

  const reachK = beat(f, 26, 46) - beat(f, 176, 194);
  const liftK = beat(f, 46, 72) - beat(f, 148, 174);
  const moveOver = beat(f, 52, 80) - beat(f, 146, 172);
  const pourTilt = beat(f, 80, 100) - beat(f, 134, 152);
  const pourActive = f >= 86 && f <= 140;
  const fillLevel = clamp((f - 86) / (140 - 86), 0, 1);

  const reachGlass = beat(f, 186, 204);
  const liftGlass = beat(f, 204, 224);

  const gaze = f < 48
    ? computeEyeLead(f, 18, 38, 0.1, 0.7).look
    : (f < 155 ? 0.85 : computeEyeLead(f, 180, 202, 0.5, 0.88).look);

  // Kettle screen coordinates (lifted 34*S above counter, well below face height!)
  const kettleX = lerp(kettleRest[0], glassRest[0] - 24 * S, moveOver);
  const kettleY = lerp(kettleRest[1] - 16.5 * S, glassRest[1] - 43 * S, liftK);
  const kettleOwned = f >= 46 && f <= 176;
  const glassOwned = f >= 204;

  const angle=.58*pourTilt;
  const dx=-25.5*Math.sin(angle),dy=25.5*Math.cos(angle);
  const reachGlassBody=beat(f,176,204);
  const shiftX=lerp(kettleX-dx*S-(53+9*liftK)*S,glassRest[0]-63*S,reachGlassBody);
  au=lerp(au,shiftX,beat(f,8,41));
  let rLocal = [24, -22];
  let rPose = 'Relaxed';
  let rWrist = 0;
  if (f < 184) {
    const handleScreenX = kettleX-dx*S;
    const handleScreenY = kettleY - dy*S;
    const targetLocal = [(handleScreenX - au) / S, (handleScreenY - av) / S];
    rLocal = [lerp(24 - wc.armSwing, targetLocal[0], reachK), lerp(-22, targetLocal[1], reachK)];
    rPose = kettleOwned ? 'Handle grip' : 'Open palm';
    rWrist = 0.58 * pourTilt;
  } else {
    const gx = glassRest[0]-5*S;
    const gy = glassRest[1] - 14.85 * S - 32 * S * liftGlass;
    const targetLocal = [(gx - au) / S, (gy - av) / S];
    rLocal = [lerp(24, targetLocal[0], reachGlass), lerp(-22, targetLocal[1], reachGlass)];
    rPose = glassOwned ? 'Cylinder grip' : 'Open palm';
  }

  let expr = 'Focussed';
  if (pourActive) expr = 'Curious';
  else if (f >= 180 && f < 204) expr = 'Relieved';
  else if (f >= 204) expr = 'Happy';

  const drawGlass = (ctx, fill) => {
    ctx.fillStyle = '#dcf0f5cc';
    ctx.strokeStyle = '#291c30';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(6, 10); ctx.quadraticCurveTo(0, 12, -6, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    if (fill > 0.02) {
      const topY = lerp(8, -5, fill);
      const topW = lerp(5.8, 7.2, fill);
      ctx.fillStyle = '#c97834';
      ctx.beginPath(); ctx.moveTo(-topW, topY); ctx.lineTo(topW, topY); ctx.lineTo(5.5, 9); ctx.quadraticCurveTo(0, 10.5, -5.5, 9); ctx.closePath();
      ctx.fill();
    }
  };

  // Draw Cook with held kettle/glass layered INSIDE hand grip (back fingers behind prop, front fingers + thumb OVER handle/glass!)
  c.save();
  c.translate(au, av);
  c.scale(S, S);
  drawEffect(c, 'Contact shadow', t, { x: 0, y: 0, strength: 1.0 });
  const tel = drawActor(c, 'C004', t, {
    turn: 1,
    feet: wc.feet,
    lift: wc.lift,
    footAngles: wc.footAngles,
    hipBob: wc.hipBob,
    bend: 0.14 * reachK + 0.10 * reachGlass,
    tilt: wc.tilt - 0.085 * liftK + 0.05 * moveOver,
    headTilt: 0.10 * reachK,
    expr,
    look: gaze,
    l: [-18 - wc.armSwing, -36],
    r: rLocal,
    lPose: 'Flat rest',
    rPose,
    rWrist,
    heldR: kettleOwned ? {
      draw: (ctx) => draw2DProp(ctx, 'PR053', { scale: 1.5 }),
      offset: [dx,dy],
    } : (glassOwned ? {
      draw: (ctx) => {ctx.scale(1.35,1.35);drawGlass(ctx,fillLevel)},
      offset: [5, 0],
    } : null),
  });
  c.restore();

  // Foreground kitchen island occludes cook's lower torso/legs cleanly
  renderForeground(c);

  const handScreen = [au + S * tel.handR[0], av + S * tel.handR[1]];
  const gPos = glassOwned ? [handScreen[0] + 5 * S, handScreen[1]] : [glassRest[0], glassRest[1] - 14.85 * S];

  // Draw unheld glass on counter
  if (!glassOwned) {
    c.save();
    c.translate(gPos[0], gPos[1]);
    c.scale(1.35 * S, 1.35 * S);
    drawGlass(c, fillLevel);
    c.restore();
  }

  // Draw unheld kettle resting on counter
  const kDrawX = kettleOwned ? handScreen[0]+dx*S : kettleX;
  const kDrawY = kettleOwned ? handScreen[1]+dy*S : kettleY;
  if (!kettleOwned) {
    c.save();
    c.translate(kettleX, kettleY);
    c.scale(1.5 * S, 1.5 * S);
    draw2DProp(c, 'PR053', { tilt: 0 });
    c.restore();
  }

  // Pouring tea stream from tilted kettle spout into glass rim
  if (pourActive) {
    const spoutAng = 0.58 * pourTilt;
    const spLocalX = 20.25, spLocalY = -11.25;
    const spoutX = kDrawX + (spLocalX * Math.cos(spoutAng) - spLocalY * Math.sin(spoutAng)) * S;
    const spoutY = kDrawY + (spLocalX * Math.sin(spoutAng) + spLocalY * Math.cos(spoutAng)) * S;
    const rimX = gPos[0];
    const rimY = gPos[1] + 1.35*lerp(8,-5,fillLevel)*S;
    quadSeg(c, spoutX, spoutY, lerp(spoutX, rimX, 0.35), lerp(spoutY, rimY, 0.25), rimX, rimY, 3.6 * S, '#c97834');
    quadSeg(c, spoutX, spoutY, lerp(spoutX, rimX, 0.35), lerp(spoutY, rimY, 0.25), rimX, rimY, 1.4 * S, '#ffd085');
    drawEffect(c, 'Water splash', t, { x: rimX, y: rimY, strength: 0.45 });
  }

  if (fillLevel > 0.25) {
    drawEffect(c, 'Steam', t, { x: gPos[0], y: gPos[1] - 18 * S, strength: 0.8 * fillLevel });
  }

  drawEffect(c, 'Vignette', t, { strength: 0.85 });

  return {
    f,
    kettleOwner: kettleOwned ? 'cook_hand' : 'counter',
    glassOwner: glassOwned ? 'cook_hand' : 'counter',
    fillLevel: Number(fillLevel.toFixed(3)),
    pourActive,
    handR: handScreen,
    kettleHandle: [kDrawX-dx*S, kDrawY-dy*S],
    glassPos: gPos,
    camPos,
  };
}
