import { c } from './cast.js';
import { renderBackground, renderForeground, project } from './market.js';
import { drawActor, draw2DProp, drawEffect, computeEyeLead, walkCycle, palette } from './lib/ink-index.js';

const { lerp, beat } = palette;

function placeActor(id, x, y, z, height, t, opt) {
  const [u, v] = project(x, y, z);
  const [, vTop] = project(x, y + height, z);
  const S = Math.max(0.1, (v - vTop) / 154);
  c.save();
  c.translate(u, v);
  c.scale(S, S);
  if (y < 0.05) drawEffect(c, 'Contact shadow', t, { x: 6, y: 0, strength: 0.95 });
  const tel = drawActor(c, id, t, opt);
  c.restore();
  return { u, v, S, tel, handR: [u + S * (opt.turn === -1 ? -tel.handR[0] : tel.handR[0]), v + S * tel.handR[1]] };
}

export function draw(f) {
  const t = f / 30;
  // Dynamic 3-shot camera choreography across all 8s (240 frames):
  // Shot 1 (0..78): Tight tracking push following Child walking in & bending to pick up floor ledger
  // Shot 2 (79..140): Medium two-shot pushing onto Child-to-Coach ledger handoff
  // Shot 3 (141..239): Cut to medium-close & push cleanly onto Garry's deadpan realization & chai sip!
  let camPos, camAim;
  if (f < 79) {
    const p1 = f / 78;
    camPos = [lerp(-1.48, -0.10, p1), lerp(1.54, 1.16, p1), lerp(3.38, 1.62, p1)];
    camAim = [lerp(-1.05, -0.20, p1), lerp(1.02, 0.80, p1), lerp(-1.15, -1.10, p1)];
  } else if (f < 141) {
    const p2 = (f - 79) / 61;
    camPos = [lerp(-0.76, 0.34, p2), lerp(1.38, 1.22, p2), lerp(3.05, 1.58, p2)];
    camAim = [lerp(-0.34, 0.14, p2), lerp(0.92, 0.96, p2), -1.15];
  } else {
    const p3 = (f - 141) / 98;
    camPos = [lerp(-0.16, 1.12, p3), lerp(1.36, 1.04, p3), lerp(3.08, 1.65, p3)];
    camAim = [lerp(0.20, 0.66, p3), lerp(0.94, 1.00, p3), -0.12];
  }

  renderBackground(c, t, camPos, camAim, 53);

  // 1. Elder stooped Dadi (C001) SEATED cleanly on LEFT sofa/bench (-0.98, -2.35)
  const dadiSit = beat(f, 10, 52);
  const dadiExpr = f < 90 ? 'Neutral' : (f < 150 ? 'Surprised' : 'Confused');
  placeActor('C001', -0.98, 0.34 * dadiSit, -2.35, 1.54, t, {
    turn: 1,
    bend: 0.72 * dadiSit,
    feet: [6 * dadiSit, 12 * dadiSit],
    l: [-16, -24],
    r: [18, -24],
    lPose: 'Flat rest',
    rPose: 'Flat rest',
    expr: dadiExpr,
    look: computeEyeLead(f, 88, 120, 0, 0.75).look,
  });

  const [bookX,bookY]=project(-0.24,0.64,-1.12);
  const [cu,cv]=project(0.28,0,-1.35);
  const cs=(cv-project(.28,1.82,-1.35)[1])/154;
  // 2. Tall broad Sports Coach (C023, 1.82m) standing center-right (0.28, -1.35) facing left toward Child
  const coachReach = beat(f, 112, 132) - beat(f, 152, 180);
  const coachHasLedger = f >= 134;
  const coachObj = placeActor('C023', 0.28, 0, -1.35, 1.82, t, {
    turn: -1,
    tilt: 0.08 * coachReach,
    expr: f < 134 ? 'Impatient' : 'Relieved',
    look: -0.65,
    l: [-20, -21],
    r: [lerp(24,(cu-bookX)/cs-4,coachReach),lerp(-22,(bookY-cv)/cs+4,coachReach)],
    rPose: coachHasLedger ? 'Two hand support' : 'Open palm',
    heldR: coachHasLedger ? { draw: (ctx) => draw2DProp(ctx, 'PR126', { scale: 0.85 }), offset: [4, -4] } : null,
  });

  // 3. Child (C033, 1.46m) walks left -> (-0.66, -1.12) [0..48], stops short [48..62], bends & picks up ledger [62..108], hands to Coach [108..136], steps left [140..178]
  const walkT = beat(f, 0, 48);
  const stepAway = beat(f, 140, 178);
  const childX = lerp(-1.58, -0.66, walkT) - 0.36 * stepAway;
  const isWalking = (walkT > 0.02 && walkT < 0.96) || (stepAway > 0.02 && stepAway < 0.98);
  const wc = walkCycle(walkT * Math.PI * 3.5 + stepAway * 4.5, 14, 7, isWalking ? 1 : 0);
  const bendPick = beat(f, 62, 86) - beat(f, 92, 112);
  const giveLedger = beat(f, 112, 134) - beat(f, 138, 162);
  const childHasLedger = f >= 90 && f < 134;

  // Ledger sits directly under Child's pickup reach (-0.22, 0.04, -1.12), well clear of Coach's shoes!
  const [floorBookU, floorBookV] = project(-0.22, 0.04, -1.12);
  if (f < 90) {
    c.save(); c.translate(floorBookU, floorBookV); c.scale(.85*(project(childX,0,-1.12)[1]-project(childX,1.46,-1.12)[1])/154,.85*(project(childX,0,-1.12)[1]-project(childX,1.46,-1.12)[1])/154);
    draw2DProp(c, 'PR126');
    c.restore();
  }

  const [ku,kv]=project(childX,0,-1.12);
  const ks=(kv-project(childX,1.46,-1.12)[1])/154;
  const gripX=lerp(lerp(24,(floorBookU-ku)/ks-4,bendPick),(bookX-ku)/ks-4,giveLedger);
  const gripY=lerp(lerp(-22,(floorBookV-kv)/ks+4,bendPick),(bookY-kv)/ks+4,giveLedger);
  const childObj = placeActor('C033', childX, 0, -1.12, 1.46, t, {
    turn: stepAway > 0.15 ? -1 : 1,
    bend: 0.86 * bendPick,
    feet: wc.feet,
    lift: wc.lift,
    footAngles: wc.footAngles,
    hipBob: wc.hipBob,
    tilt: wc.tilt + 0.12 * bendPick + 0.08 * giveLedger,
    headTilt: 0.14 * bendPick,
    expr: f < 55 ? 'Focussed' : (f < 112 ? 'Neutral' : 'Happy'),
    look: 0.7,
    l: [-20 - wc.armSwing, -22],
    r: [gripX,gripY],
    rPose: childHasLedger ? 'Two hand support' : 'Pinch',
    heldR: childHasLedger ? { draw: (ctx) => draw2DProp(ctx, 'PR126', { scale: 0.85 }), offset: [4, -4] } : null,
  });

  // 4. Garry (GARRY, deadpan Capybara) foreground right (0.62, -0.14): eye-lead -> Suspicious -> Realisation -> slow deadpan sip!
  const garrySip = beat(f, 188, 224);
  const garryGaze = computeEyeLead(f, 102, 136, 0.2, -0.85);
  let garryExpr = 'Deadpan';
  if (f >= 126 && f < 166) garryExpr = 'Suspicious';
  else if (f >= 166 && f < 190) garryExpr = 'Realisation';
  else if (f >= 190) garryExpr = 'Deadpan';

  const garryObj = placeActor('GARRY', 0.72, 0, -0.08, 1.48, t, {
    turn: -1,
    headTilt: garryGaze.headTilt - 0.12 * garrySip,
    look: garryGaze.look,
    expr: garryExpr,
    l: [-21, -18],
    r: [lerp(24, 25, garrySip), lerp(-22, -77, garrySip)],
    rPose: 'Cylinder grip',
    rWrist: -0.24 * garrySip,
    heldR: {
      draw: (ctx) => draw2DProp(ctx, 'PR051', { scale: 0.85, steamPhase: t * 3 }),
      offset: [4, -3],
    },
  });

  renderForeground(c);
  drawEffect(c, 'Vignette', t, { strength: 0.85 });

  return {
    f,
    childBook:[childObj.handR[0]+4*ks,childObj.handR[1]-4*ks],
    coachBook:[coachObj.handR[0]-4*cs,coachObj.handR[1]-4*cs],
    floorBook:[floorBookU,floorBookV],
    ledgerOwner: f < 90 ? 'floor' : (f < 134 ? 'child' : 'coach'),
    childPos: [childX, 0],
    childHandR: childObj.handR,
    coachHandR: coachObj.handR,
    garryHandR: garryObj.handR,
    garryExpr,
    camPos,
  };
}
