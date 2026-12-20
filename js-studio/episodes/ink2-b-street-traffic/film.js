import { c } from './cast.js';
import { setCamera, renderBackground, projectWorldPoint, updateVehicles, palette } from './market.js';
import {
  drawActor, draw2DProp, drawEffect, walkCycle, actorToScreen, screenToActor, contactDist,
} from './lib/ink2-index.js';

const { clamp, lerp, beat } = palette;

function getPerturbPx() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('perturb');
  return Number(globalThis.__INK2_PERTURB_PX ?? (q || 0)) || 0;
}

function drawPedestrian(id, x, z, height, t, opt) {
  const [u, v] = projectWorldPoint(x, 0, z);
  const [, vTop] = projectWorldPoint(x, height, z);
  const S = Math.max(0.1, (v - vTop) / 154);
  c.save();
  c.translate(u, v);
  c.scale(S, S);
  drawEffect(c, 'Contact shadow', t, { x: 4, y: 0, strength: 0.72 });
  drawActor(c, id, t, opt);
  c.restore();
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();

  // Story beat & cyclist physical effort trajectory:
  // 0..76 (Establishing beat): steady cruise, camera wide enough that BOTH bike wheels stay 100% inside shot!
  // 76..146 (Conflict/Effort beat): auto-rickshaw squeezes past on inner lane -> cyclist rises out of saddle, leans forward, sprints past!
  // 146..224 (Recovery/Payoff): cyclist clears the jam, glides down smoothly with a relieved/smug glance back!
  const surgeBeat = beat(f, 80, 138);
  const settleBeat = beat(f, 142, 224);

  const baseX = -0.6 + t * 1.45 + 0.85 * surgeBeat + 0.55 * settleBeat;
  const bikeX = baseX;
  const bikeZ = 0.42 + 0.14 * Math.sin(surgeBeat * Math.PI); // weaves smoothly around auto!
  const effort = Math.sin(beat(f, 75, 148) * Math.PI);
  const crankAngle = -(t * 5.2 + surgeBeat * 3.8);
  const wheelRot = baseX / 0.32;
  const bikeLean = 0.08 * Math.sin(t * 5.2) + 0.14 * effort;

  // Auto-rickshaw sweeps in visibly alongside cyclist (`f035..f150`) motivating the sprint & overtake!
  const autoX = -1.05 + t * 1.92;
  const autoZ = -0.34;
  const autoWheelRot = autoX / 0.20;

  // Camera framing: d ~ 4.45m in establishing beat (both wheels well inside [35..505]), tighter punch-in during sprint beat
  const pushIn = Math.sin(beat(f, 72, 165) * Math.PI) * 0.95;
  const camX = bikeX + 0.06 + 0.25 * beat(f, 160, 224);
  const camY = 1.04 - 0.10 * effort;
  const camZ = 4.78 - pushIn;
  const aimX = bikeX + 0.06;
  const aimY = 0.82;
  const fov = 48;

  // Update camera & 3D vehicles FIRST so projected sockets match the exact Three.js render of frame f!
  setCamera([camX, camY, camZ], [aimX, aimY, bikeZ - 0.15], fov);
  const nodes = updateVehicles({
    bikeX, bikeZ, crankAngle, bikeLean, wheelRot,
    autoX, autoZ, autoWheelRot, sunBias: Math.sin(t * 0.6),
  });
  renderBackground(c, t, [camX, camY, camZ], [aimX, aimY, bikeZ - 0.15], fov);

  // Moving pedestrians along far sidewalk behind kerb (`z = -2.05`) with distinct tasks!
  // 1. Shopping customer walking right-to-left carrying CHIK sachet
  const shopX = 4.6 - t * 0.45;
  const wcShop = walkCycle(t * 5.4, 12, 7, 1);
  drawPedestrian('C032', shopX, -2.05, 1.50, t, {
    turn: -1, feet: wcShop.feet, lift: wcShop.lift, expr: 'Happy',
    l: [-18, -28], r: [20, -24],
    heldR: { draw: (ctx) => draw2DProp(ctx, 'Chik sachet sealed', { scale: 0.72 }) },
  });

  // 2. Vendor/patron outside Sharma Chai conversing
  drawPedestrian('C016', 1.5, -2.15, 1.54, t, {
    turn: -1, expr: 'Laugh', talk: Math.sin(t * 9) * 0.35 + 0.35,
    r: [24, -44 + Math.sin(t * 6) * 4], rPose: 'Point',
  });

  // 3. Commuter waiting by pole looking at mobile phone
  const waitX = 7.7;
  drawPedestrian('C022', waitX, -2.02, 1.56, t, {
    turn: -1, expr: 'Doubtful', look: [0.3, 0.6], headTilt: 0.18,
    r: [18, -44], rPose: 'Phone grip',
    heldR: { draw: (ctx) => draw2DProp(ctx, 'Smartphone', { scale: 0.65 }), offset: [2, -4] },
  });

  // Nominal geometry coordinates used to solve cyclist posture (WITHOUT circular offsets; perturb shifts audit/render target cleanly)
  const [bikeBaseU, bikeBaseV] = projectWorldPoint(bikeX, 0, bikeZ);
  const [, bikeTopV] = projectWorldPoint(bikeX, 1.73, bikeZ);
  const cycS = Math.max(0.1, (bikeBaseV - bikeTopV) / 154);

  // Cyclist seated on saddle / standing forward out of saddle during sprint effort!
  const pedalCycAngle = crankAngle;
  const crouchEffort = effort * 0.24;
  const actorOriginX = lerp(nodes.seat[0] + 6 * cycS, nodes.seat[0] + 14 * cycS, effort * 0.65);
  const actorOriginY = nodes.seat[1] + 44 * cycS - effort * 12 * cycS;

  // Solve right/left hand & sole targets strictly from real 3D bicycle node world coordinates!
  const targetGripR = nodes.gripR;
  const targetGripL = nodes.gripL;
  const targetPedalR = nodes.pedalR;
  const targetPedalL = nodes.pedalL;

  const rLocal = screenToActor(targetGripR, actorOriginX, actorOriginY, cycS, 1);
  const lLocal = screenToActor(targetGripL, actorOriginX, actorOriginY, cycS, 1);

  // Solve leg sole targets (`drawLeg` footY = -lift; footX = ±legSpread ± 2 + feet)
  const pedalRLocal = screenToActor(targetPedalR, actorOriginX, actorOriginY, cycS, 1);
  const pedalLLocal = screenToActor(targetPedalL, actorOriginX, actorOriginY, cycS, 1);
  const legSpread = 3.5 * 1.10; // sideProfile C053 athletic torsoW=1.10 -> 3.85

  const feet = [pedalLLocal[0] + legSpread + 2, pedalRLocal[0] - legSpread - 2];
  const lift = [-pedalLLocal[1], -pedalRLocal[1]];

  const cycExpr = f < 74 ? 'Focussed'
    : f < 105 ? 'Surprise'
    : f < 148 ? 'Irritated'
    : f < 176 ? 'Happy'
    : 'Laugh';

  c.save();
  c.translate(actorOriginX, actorOriginY);
  c.scale(cycS, cycS);
  const tel = drawActor(c, 'C053', t, {
    turn: 1,
    sideProfile: true,
    bend: 0.12 + crouchEffort,
    tilt: 0.20 + 0.14 * effort,
    headTilt: -0.05 + 0.08 * effort,
    expr: cycExpr,
    look: f > 152 && f < 205 ? [-0.75, 0.1] : [0.72, 0.08],
    feet,
    lift,
    footAngles: [Math.cos(pedalCycAngle) * 0.12, -Math.cos(pedalCycAngle) * 0.12],
    r: rLocal,
    l: lLocal,
    rPose: 'Handle grip',
    lPose: 'Handle grip',
  });
  c.restore();

  // Visual subtle comic motion streak when sprinting past auto (f88..f145)
  if (f >= 88 && f <= 145) {
    c.save();
    c.strokeStyle = '#fff5c8aa';
    c.lineWidth = 2.0;
    for (let k = 0; k < 3; k++) {
      const sy = actorOriginY - 82 * cycS + k * 24;
      c.beginPath();
      c.moveTo(actorOriginX - 58 - k * 14, sy);
      c.lineTo(actorOriginX - 96 - k * 14 - Math.sin((f + k * 3) * 0.7) * 14, sy);
      c.stroke();
    }
    c.restore();
  }

  // Apply explicit visual marker offset when perturbation mode is active (proves contact failure when mesh socket shifts 12px!)
  const refGripR = [nodes.gripR[0] + perturb, nodes.gripR[1]];
  const refGripL = [nodes.gripL[0] + perturb, nodes.gripL[1]];
  const refPedalR = [nodes.pedalR[0] + perturb, nodes.pedalR[1]];

  const cyclistHandR = actorToScreen(tel.handR, actorOriginX, actorOriginY, cycS, 1);
  const cyclistHandL = actorToScreen(tel.handL, actorOriginX, actorOriginY, cycS, 1);
  const soleR = actorToScreen(tel.footR, actorOriginX, actorOriginY, cycS, 1);

  drawEffect(c, 'Vignette', t, { strength: 0.58 });

  return {
    f,
    perturbPx: perturb,
    wheelRearEdgeX: Number(nodes.wheelRearEdge[0].toFixed(2)),
    wheelFrontEdgeX: Number(nodes.wheelFrontEdge[0].toFixed(2)),
    bothWheelsInsideEstablishing: f < 90 ? (nodes.wheelRearEdge[0] > 8 && nodes.wheelFrontEdge[0] < 532) : null,
    cyclistHandR,
    handleGripR: refGripR,
    cyclistHandL,
    handleGripL: refGripL,
    soleR,
    pedalR: refPedalR,
    autoWheelRot: Number(autoWheelRot.toFixed(3)),
    gripRErr: Number(contactDist(cyclistHandR, refGripR).toFixed(3)),
    gripLErr: Number(contactDist(cyclistHandL, refGripL).toFixed(3)),
    pedalRErr: Number(contactDist(soleR, refPedalR).toFixed(3)),
  };
}
