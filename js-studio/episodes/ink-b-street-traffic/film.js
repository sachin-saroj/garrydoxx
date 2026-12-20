import { c } from './cast.js';
import { renderBackground, renderForeground, project, updateVehicles } from './market.js';
import { drawActor, drawEffect, evalCrowdActor, palette } from './lib/ink-index.js';

const { clamp, lerp, beat } = palette;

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
  const toScreen = (pt) => [u + S * (opt.turn === -1 ? -pt[0] : pt[0]), v + S * pt[1]];
  return {
    u, v, S, tel,
    handR: toScreen(tel.handR),
    handL: toScreen(tel.handL),
    footL: toScreen(tel.footL),
    footR: toScreen(tel.footR),
  };
}

export function draw(f) {
  const t = f / 30;
  const p = f / 224;

  // Bicycle rides left -> right across camera view from frame 0
  const bikeX = lerp(-1.80, 2.55, p);
  const bikeZ = 0.55;
  const bikeDist = bikeX - (-1.80);
  const bikeWheelAng = -bikeDist / 0.34;
  const bikePedalAng = bikeWheelAng / 1.8;

  // Auto rickshaw passes right -> left in mid road lane (z = -0.85)
  const autoX = lerp(2.65, -2.65, p);
  const autoZ = -0.85;
  const autoDist = 2.65 - autoX;
  const autoWheelAng = autoDist / 0.21;

  updateVehicles(autoX, autoZ, autoWheelAng, bikeX, bikeZ, bikeWheelAng, bikePedalAng, t);

  // Motivated 2-shot street camera: wide establishing track -> tighter action track centered on rider
  let camPos, camAim;
  if (f < 112) {
    const p1 = f / 111;
    const camX = lerp(-1.55, 0.55, p1);
    camPos = [camX, lerp(1.52, 1.22, p1), lerp(4.7, 3.44, p1)];
    camAim = [lerp(bikeX * 0.88, bikeX * 0.94, p1), 0.88, -0.55];
  } else {
    const p2 = (f - 112) / 112;
    const camX = lerp(0.05, 2.48, p2);
    camPos = [camX, lerp(1.32, 1.14, p2), lerp(4.32, 3.38, p2)];
    camAim = [bikeX * 0.96, 0.88, -0.55];
  }

  renderBackground(c, t, camPos, camAim, 61);

  // Background footpath pedestrians (varied speeds, heights, occupations, staggered timing)
  for (const [slot, cid, bx, bz, bh, beh] of [
    [0, 'C001', -1.2, -2.55, 1.54, 'Pass by'],
    [1, 'C030',  0.6, -2.35, 1.58, 'Carry bags'],
    [2, 'C075',  1.7, -2.75, 1.72, 'Check phone'],
  ]) {
    const ca = evalCrowdActor(beh, t, slot, [bx, bz]);
    placeActor(cid, ca.x, 0.10, ca.z, bh, t, { ...ca, idSeed: slot * 0.53 });
  }

  // Auto driver (C049) clipped cleanly inside the auto-rickshaw open cabin window!
  const [cabL, cabT] = project(autoX - 0.52, 1.34, autoZ + 0.18);
  const [cabR, cabB] = project(autoX - 0.08, 0.58, autoZ + 0.18);
  c.save();
  c.beginPath();
  c.rect(Math.min(cabL, cabR) - 6, Math.min(cabT, cabB) - 4, Math.abs(cabR - cabL) + 12, Math.abs(cabB - cabT) + 4);
  c.clip();
  placeActor('C049', autoX - 0.30, 0.34, autoZ + 0.02, 1.69, t, {
    turn: -1,
    bend: 0.45,
    feet: [4, 8],
    l: [20, -40],
    r: [24, -40],
    lPose: 'Handle grip',
    rPose: 'Handle grip',
    expr: 'Focussed',
  });
  c.restore();

  // Cyclist (C053) mounted on Hero bicycle with exact 3D-projected handlebar & pedal locks!
  const riderX = bikeX - 0.25;
  const riderY = 0.06;
  const riderZ = bikeZ + 0.03;
  const [ru, rv] = project(riderX, riderY, riderZ);
  const [, rvTop] = project(riderX, riderY + 1.73, riderZ);
  const rS = Math.max(0.1, (rv - rvTop) / 154);

  const gripPt = project(bikeX + 0.40, 0.96, bikeZ + .23);
  const farGrip=project(bikeX+.40,.96,bikeZ-.23);
  const pedRPt = project(
    bikeX - 0.06 + Math.cos(bikePedalAng) * 0.14,
    0.31 + Math.sin(bikePedalAng) * 0.14,
    bikeZ + 0.10,
  );
  const pedLPt = project(
    bikeX - 0.06 + Math.cos(bikePedalAng + Math.PI) * 0.14,
    0.31 + Math.sin(bikePedalAng + Math.PI) * 0.14,
    bikeZ - 0.10,
  );
  const toRiderLocal = (pt) => [(pt[0] - ru) / rS, (pt[1] - rv) / rS];
  const gripLoc = toRiderLocal(gripPt);
  const pedRLoc = toRiderLocal(pedRPt);
  const pedLLoc = toRiderLocal(pedLPt);

  const riderObj = placeActor('C053', riderX, riderY, riderZ, 1.73, t, {
    turn: 1,
    bend: 0.22,sideProfile:true,
    tilt: 0.22 + Math.sin(bikePedalAng) * 0.03,
    feet: [pedLLoc[0] + 10.8 - 2.5, pedRLoc[0] - 10.8 - 2.5],
    lift: [-pedLLoc[1] - 1, -pedRLoc[1] - 1],
    footAngles: [0, 0],
    l: toRiderLocal(farGrip),
    r: [gripLoc[0], gripLoc[1]],
    lPose: 'Handle grip',
    rPose: 'Handle grip',
    expr: 'Determined',
    look: 0.8,
  });

  renderForeground(c);
  drawEffect(c, 'Vignette', t, { strength: 0.85 });

  return {
    f,
    bikeX: Number(bikeX.toFixed(3)),
    bikeWheelAng: Number(bikeWheelAng.toFixed(3)),
    bikePedalAng: Number(bikePedalAng.toFixed(3)),
    autoX: Number(autoX.toFixed(3)),
    autoWheelAng: Number(autoWheelAng.toFixed(3)),
    riderScreen: [riderObj.u, riderObj.v],
    cyclistHandR: riderObj.handR,
    cyclistFootR: riderObj.footR,
    handleGrip: gripPt,
    handleGripFar: farGrip,
    cyclistHandL: riderObj.handL,
    soleR: [riderObj.footR[0]+2.5*riderObj.S,riderObj.footR[1]-riderObj.S],
    pedalR: pedRPt,
    camPos,
  };
}
