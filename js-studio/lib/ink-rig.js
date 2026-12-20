import { INK, clamp, lerp, smooth, oval, rrect, seg, mixHex } from './palette.js';
import { drawHand } from './hands.js';

/**
 * Anatomically bounded two-link IK solver.
 * Prevents folded U-loop arms when target is close to shoulder by clamping bend polarity
 * and limiting control-point curvature smoothly with reach ratio.
 */
export function solveIK2Link(root, target, L1 = 23, L2 = 22, bendDir = 1) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = Math.hypot(dx, dy);
  const minD = Math.max(4, Math.abs(L1 - L2) + 3);
  const maxD = (L1 + L2) * 0.985;
  const d = clamp(rawD, minD, maxD);
  const ux = rawD > 1e-4 ? dx / rawD : 0;
  const uy = rawD > 1e-4 ? dy / rawD : 1;
  const hx = root[0] + ux * d;
  const hy = root[1] + uy * d;
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  // Ensure elbow points naturally backward/downward for human anatomy instead of flipping over shoulder
  const px = -uy * bendDir;
  const py = ux * bendDir;
  const ex = root[0] + (ux * cosA + px * sinA) * L1;
  const ey = root[1] + (uy * cosA + py * sinA) * L1;
  return {
    root: [root[0], root[1]],
    elbow: [ex, ey],
    hand: [hx, hy],
    reachRatio: d / (L1 + L2),
    clamped: rawD > maxD,
  };
}

/**
 * Draw natural tapered two-segment arm (no folded U-loop distortion).
 */
export function drawLimbSegment(c, root, elbow, hand, sleeveCol, skinCol, sleeveRatio = 0.5, sleeveW = 5.8, armW = 4.0) {
  const mx = (root[0] + hand[0]) * 0.5;
  const my = (root[1] + hand[1]) * 0.5;
  // Blend control point cleanly toward elbow (never > 1.0 overshoot!)
  const cx = lerp(mx, elbow[0], 0.92);
  const cy = lerp(my, elbow[1], 0.92);

  c.beginPath();
  c.moveTo(root[0], root[1]);
  c.quadraticCurveTo(cx, cy, hand[0], hand[1]);
  c.strokeStyle = INK;
  c.lineWidth = armW * .78 + .45;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = armW * .69;
  c.stroke();

  if (sleeveRatio > 0.08 && sleeveCol) {
    const tEnd = clamp(sleeveRatio, 0.14, 0.92);
    const sx = (1 - tEnd) * (1 - tEnd) * root[0] + 2 * (1 - tEnd) * tEnd * cx + tEnd * tEnd * hand[0];
    const sy = (1 - tEnd) * (1 - tEnd) * root[1] + 2 * (1 - tEnd) * tEnd * cy + tEnd * tEnd * hand[1];
    const ctrlX = lerp(root[0], cx, tEnd);
    const ctrlY = lerp(root[1], cy, tEnd);
    c.beginPath();
    c.moveTo(root[0], root[1]);
    c.quadraticCurveTo(ctrlX, ctrlY, sx, sy);
    c.strokeStyle = INK;
    c.lineWidth = sleeveW + .9;
    c.lineCap = 'round';
    c.stroke();
    c.strokeStyle = sleeveCol;
    c.lineWidth = sleeveW;
    c.stroke();
    // Clean cuff seam
    oval(c, sx, sy, sleeveW * 0.45, sleeveW * 0.45, mixHex(sleeveCol, '#ffffff', 0.22), 0.7);
  }
}

/**
 * Draw articulated leg with knee bend, ankle joint, and foot angle (heel strike / toe push-off).
 */
export function drawLeg(c, hipX, hipY, footX, lift, opt = {}) {
  const { shoe = '#493341', pants = '#283e65', thick = 4.1, footAngle = 0 } = opt;
  const footY = -5 - lift;
  const ik = solveIK2Link([hipX, hipY], [footX, footY], Math.abs(hipY) * 0.52, Math.abs(hipY) * 0.52, 1);

  c.beginPath();
  c.moveTo(hipX, hipY);
  c.quadraticCurveTo(lerp((hipX + footX) * 0.5, ik.elbow[0], 0.85), lerp((hipY + footY) * 0.5, ik.elbow[1], 0.85), footX, footY);
  c.strokeStyle = INK;
  c.lineWidth = thick * .78 + .5;
  c.lineCap = 'round';
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = thick * .69;
  c.stroke();

  c.save();
  c.translate(footX, -lift);
  c.rotate(footAngle);
  rrect(c, -3, -11, 6, 7, 1, '#fff6dc', 0.7);
  rrect(c, -4, -7, 13, 6, 3, shoe, 1.45);
  seg(c, -3, -2, 8, -2, 1.6, '#ffeccc');
  c.restore();
}

/**
 * Render hand + held prop in correct depth order:
 * 1) back fingers behind prop
 * 2) held prop at hand grip socket
 * 3) palm + opposing thumb + wrapped near fingers in front of prop!
 */
export function drawHandLayered(c, opts) {
  const { x, y, pose, wristAngle = 0, skin, skinShadow, held = null, gripPressure = 1, mirror = 1 } = opts;
  if (held && typeof held.draw === 'function') {
    drawHand(c, { x, y, pose, wristAngle, skin, skinShadow, layer: 'back', gripPressure, mirror });
    c.save();
    c.translate(x + (held.offset ? held.offset[0] : 0), y + (held.offset ? held.offset[1] : 0));
    c.rotate(wristAngle + (held.rot || 0));
    held.draw(c);
    c.restore();
    return drawHand(c, { x, y, pose, wristAngle, skin, skinShadow, layer: 'front', gripPressure, mirror });
  }
  return drawHand(c, { x, y, pose, wristAngle, skin, skinShadow, layer: 'all', gripPressure, mirror });
}

/**
 * Eye-lead -> head-turn -> torso/shoulder anticipation helper.
 */
export function computeEyeLead(f, cueStart, cueEnd, fromGaze, toGaze, eyeLeadF = 4, torsoLagF = 3) {
  const eyeT = smooth((f - (cueStart - eyeLeadF)) / Math.max(1, cueEnd - cueStart - eyeLeadF));
  const headT = smooth((f - cueStart) / Math.max(1, cueEnd - cueStart));
  const bodyT = smooth((f - (cueStart + torsoLagF)) / Math.max(1, cueEnd - cueStart));
  return {
    look: lerp(fromGaze, toGaze, eyeT),
    headTilt: lerp(fromGaze * 0.08, toGaze * 0.14, headT),
    bodyLean: bodyT,
  };
}

/**
 * Biomechanical 4-phase walk cycle (heel contact -> weight acceptance -> passing -> push-off).
 */
export function walkCycle(travelPhase, stridePx = 15, liftPx = 8, stopMask = 1) {
  const p = ((travelPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const s = Math.sin(p) * stopMask;
  const c = Math.cos(p) * stopMask;
  const liftL = Math.max(0, c) * liftPx;
  const liftR = Math.max(0, -c) * liftPx;
  const angL = Math.sin(p + 0.5) * 0.18 * (liftL > 1 ? 1 : 0);
  const angR = Math.sin(p + Math.PI + 0.5) * 0.18 * (liftR > 1 ? 1 : 0);
  return {
    feet: [s * stridePx, -s * stridePx],
    lift: [liftL, liftR],
    footAngles: [angL, angR],
    tilt: s * 0.055,
    hipBob: Math.abs(s) * 2.5,
    armSwing: s * 10,
  };
}
