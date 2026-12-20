/**
 * Ink2 shared geometry & animation math wrapper.
 * Directly reuses core IK, eye-lead, walk-cycle, and limb drawing primitives from rig.js and ink-rig.js
 * to prevent style drift, while adding pure world/actor transform helpers for non-circular prop contacts.
 */
export {
  solveIK2Link,
  computeEyeLead,
  walkCycle,
  drawHandLayered,
} from './rig.js';

export {
  drawLimbSegment,
  drawLeg,
} from './ink-rig.js';

export function actorToScreen(localPt, actorX, actorY, scale = 1, turn = 1) {
  return [
    actorX + localPt[0] * scale * turn,
    actorY + localPt[1] * scale,
  ];
}

export function screenToActor(screenPt, actorX, actorY, scale = 1, turn = 1) {
  return [
    (screenPt[0] - actorX) / (scale * (turn || 1)),
    (screenPt[1] - actorY) / (scale || 1),
  ];
}

export function localToParent(pt, tx, ty, rot = 0, sx = 1, sy = 1) {
  const lx = pt[0] * sx;
  const ly = pt[1] * sy;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [
    tx + lx * c - ly * s,
    ty + lx * s + ly * c,
  ];
}

export function contactDist(a, b) {
  if (!a || !b) return Infinity;
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
