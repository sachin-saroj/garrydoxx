import { oval, rrect, path2d, seg, quadSeg, mixHex } from './palette.js';
import { resolveExpression } from './ink2-expressions.js';
import { solveIK2Link, drawLimbSegment, drawLeg, drawHandLayered, localToParent } from './ink2-rig.js';
import { drawCostumeTorso, resolveCostume } from './costumes.js';

const INK = '#1b1422';

// Muzzle & head local anchors for Garry (verified for aligned glasses and lip-to-cup contact)
const GARRY_LIP_REST = [29.2, 14.2];
const GARRY_EYE_L = [-4.0, -6.2];
const GARRY_EYE_R = [13.5, -7.2];

export function computeGarryHeadAnchors(opt = {}) {
  const { bend = 0, turn = 1, tilt = 0, headTilt = 0, hipBob = 0, sip = 0 } = opt;
  const hip = -34 + bend * 18 - hipBob;
  const rot = tilt + bend * 0.52;
  const headRot = -rot * 0.5 + headTilt;
  const headCenterTorso = [0, -68];
  const lipHead = [GARRY_LIP_REST[0] + 4.4 * sip, GARRY_LIP_REST[1] - 1.4 * sip];
  const lipInTorso = localToParent(lipHead, headCenterTorso[0], headCenterTorso[1], headRot);
  const lipInActor = localToParent(lipInTorso, 0, hip, rot);
  const eyeLInActor = localToParent(localToParent(GARRY_EYE_L, 0, -68, headRot), 0, hip, rot);
  const eyeRInActor = localToParent(localToParent(GARRY_EYE_R, 0, -68, headRot), 0, hip, rot);
  return {
    lipLocal: [lipInActor[0] * turn, lipInActor[1]],
    eyeLLocal: [eyeLInActor[0] * turn, eyeLInActor[1]],
    eyeRLocal: [eyeRInActor[0] * turn, eyeRInActor[1]],
    hipY: hip,
  };
}

export function drawGarryHead(c, opts = {}) {
  const {
    lookX = 0,
    lookY = 0,
    expr = 'Deadpan',
    blink = false,
    talk = 0,
    turn = 1,
    glasses = true,
    sip = 0,
  } = opts;

  const spec = typeof expr === 'string' ? resolveExpression(expr).params : expr;

  c.save();
  c.scale(turn, 1);

  // Small low-set capybara ears tucked back near crown
  oval(c, -21, -22, 5.8, 6.6, '#9c5b34', 1.75, -0.38, INK);
  oval(c, -21, -21, 2.8, 3.6, '#d99a83');
  oval(c, 9, -23, 5.0, 5.8, '#bd7543', 1.65, 0.18, INK);

  // Broad flattened crown + long blunt muzzle gradient
  const fg = c.createRadialGradient(-4, -12, 4, 8, 2, 48);
  fg.addColorStop(0, '#db944e');
  fg.addColorStop(0.55, '#be743e');
  fg.addColorStop(1, '#9b522c');
  path2d(
    c,
    'M-28 2 Q-31 -21 -14 -27 Q4 -30 20 -24 Q37 -19 41 -4 Q43 14 29 22 Q6 28 -18 24 Q-29 18 -28 2 Z',
    fg,
    2.1,
    INK
  );
  path2d(c, 'M-27 -2 Q-24 22 6 24 Q-16 26 -27 2 Z', '#6b372452');

  // Squared muzzle panel + darker chocolate nose block
  path2d(c, 'M12 -14 Q29 -16 40 -5 Q44 10 34 20 Q20 24 10 17 Q6 2 12 -14 Z', '#7b4633', 1.65, INK);
  oval(c, 26, 4, 9.6, 10.6, '#975a42');

  path2d(c, 'M30 -10 Q41 -10 42 -2 Q41 4 32 3 Q28 -3 30 -10 Z', '#382019', 1.5, INK);
  oval(c, 38.0, -4.5, 1.65, 1.2, '#1b0f0d');
  oval(c, 32.5, -4.0, 1.45, 1.1, '#1b0f0d');

  // Crisp whiskers
  for (let i = 0; i < 3; i++) {
    seg(c, 24, 5 + i * 3, 14, 4 + i * 4.5, 1.05, '#3b2119');
    seg(c, 36, 4 + i * 2.5, 45, 2 + i * 3.5, 1.05, '#3b2119');
  }

  // Eyes directly centered inside round gold glasses
  const gx = lookX * 1.55;
  const gy = lookY * 1.35;
  for (let ei = 0; ei < 2; ei++) {
    const [ex, ey] = ei === 0 ? GARRY_EYE_L : GARRY_EYE_R;
    const side = ei === 0 ? -1 : 1;
    const open = blink ? 0.08 : Math.min(1.12, (spec.eyeOpen ?? 0.56));
    if (open <= 0.22) {
      if (spec.crescent === 'up' && !blink) {
        quadSeg(c, ex - 4.0, ey + 2.0, ex, ey - 1.6, ex + 4.0, ey + 2.0, 2.05, INK);
      } else {
        seg(c, ex - 4.4, ey + 0.3, ex + 4.4, ey + 0.3, 1.85, INK);
      }
    } else {
      oval(c, ex, ey, 5.1, 5.2 * Math.max(0.45, open), '#fffaf0', 1.3, 0, INK);
      oval(c, ex + gx, ey + gy, 2.35, 2.6, INK);
      oval(c, ex + 0.75 + gx, ey - 0.8 + gy, 0.75, 0.8, '#ffffff');
      if (open < 0.92) {
        const lidY = ey - 5.2 * open + 2.5;
        path2d(c, `M${ex - 5.1} ${ey - 5.0} L${ex + 5.1} ${ey - 5.0} L${ex + 5.1} ${lidY} L${ex - 5.1} ${lidY} Z`, '#be743e', 0);
        seg(c, ex - 5.1, lidY, ex + 5.1, lidY, 1.6, INK);
      }
    }
    const tiltB = (spec.browTilt || 0) * 1.9;
    const rOff = side === 1 ? (spec.browR_off || 0) * 0.7 : 0;
    const by = ey - 8.5 + (spec.browY || 0) + rOff;
    quadSeg(c, ex + side * 4.5, by + tiltB, ex, by - (spec.browArch || 0), ex - side * 4.5, by - tiltB, 2.05, '#361f18');
  }

  // Fitted round gold glasses strictly aligned to left/right eye centers + temple arm to ear
  if (glasses) {
    oval(c, GARRY_EYE_L[0], GARRY_EYE_L[1], 7.4, 7.1, '#ffffff16', 1.55, 0, '#e5b84b');
    oval(c, GARRY_EYE_R[0], GARRY_EYE_R[1], 7.4, 7.1, '#ffffff16', 1.55, 0, '#e5b84b');
    seg(c, GARRY_EYE_L[0] + 7.2, (GARRY_EYE_L[1] + GARRY_EYE_R[1]) * 0.5, GARRY_EYE_R[0] - 7.2, (GARRY_EYE_L[1] + GARRY_EYE_R[1]) * 0.5, 1.5, '#e5b84b');
    seg(c, -21.5, -13.0, GARRY_EYE_L[0] - 7.2, GARRY_EYE_L[1] - 1.0, 1.4, '#e5b84b');
    seg(c, GARRY_EYE_L[0] - 2.0, GARRY_EYE_L[1] - 3.6, GARRY_EYE_L[0] + 1.4, GARRY_EYE_L[1] - 1.8, 1.05, '#ffffff88');
    seg(c, GARRY_EYE_R[0] - 2.0, GARRY_EYE_R[1] - 3.6, GARRY_EYE_R[0] + 1.4, GARRY_EYE_R[1] - 1.8, 1.05, '#ffffff88');
  }

  // Mouth / closed-lip sip contact point
  const mx = GARRY_LIP_REST[0] + 4.4 * sip;
  const my = GARRY_LIP_REST[1] - 1.4 * sip;
  if (sip > 0.25) {
    // Closed pursed sip lip kissing rim center at (mx, my)
    path2d(c, `M${mx - 6.2} ${my + 0.6} Q${mx - 1.5} ${my + 0.2} ${mx + 0.4} ${my - 0.6} Q${mx - 1.2} ${my + 2.4} ${mx - 5.2} ${my + 2.4}`, '#5c2d23', 1.45, INK);
  } else if (talk > 0.12) {
    oval(c, GARRY_LIP_REST[0] - 2, GARRY_LIP_REST[1], 4.2, 1.7 + talk * 3.3, '#2b1614');
  } else if (spec.mouth?.includes('smile') || spec.mouth === 'laugh_big') {
    quadSeg(c, mx - 6, my - 0.8, mx - 0.5, my + 2.6, mx + 5, my - 1.4, 1.6, INK);
  } else if (spec.mouth === 'o_big' || spec.mouth === 'oh_med' || spec.mouth === 'oh_small') {
    oval(c, mx - 1.5, my + 0.5, 2.8, 3.2, '#2b1614');
  } else {
    seg(c, mx - 6.0, my + 0.2, mx + 4.2, my - 0.7, 1.6, INK);
  }

  c.restore();
}

export function drawGarry(c, t, opt = {}) {
  const {
    bend = 0,
    turn = 1,
    feet = [0, 0],
    lift = [0, 0],
    footAngles = [0, 0],
    l = [-22, -16],
    r = [25, -18],
    lPose = 'Relaxed',
    rPose = 'Relaxed',
    lWrist = 0,
    rWrist = 0,
    tilt = 0,
    headTilt = 0,
    expr = 'Deadpan',
    look = [0, 0],
    talk = 0,
    costume = 'Home wear',
    sweaterColor = '#13716d',
    heldL = null,
    heldR = null,
    hipBob = 0,
    sip = 0,
    blinkOverride = null,
  } = opt;

  const fur = '#be743e';
  const furDark = '#8d4c2a';
  const hip = -34 + bend * 18 - hipBob;
  const rot = tilt + bend * 0.52;
  const X = Math.sin(rot), Y = Math.cos(rot);
  const bone = (x, y) => [x * Y - y * X, hip + x * X + y * Y];
  const shL = bone(-15, -36);
  const shR = bone(15, -36);

  const lookX = Array.isArray(look) ? look[0] : look;
  const lookY = Array.isArray(look) ? look[1] : 0;
  const blink = blinkOverride !== null ? blinkOverride : ((t * 1.2 + 0.37) % 4.3 < 0.09);

  c.save();
  c.scale(turn, 1);

  drawLeg(c, -9, hip, feet[0] - 9, lift[0], { shoe: '#452a1e', pants: '#34415b', thick: 5.2, footAngle: footAngles[0] });
  drawLeg(c, 9, hip, feet[1] + 9, lift[1], { shoe: '#452a1e', pants: '#34415b', thick: 5.2, footAngle: footAngles[1] });

  const ikL = solveIK2Link(shL, l, 19, 18, -1);
  drawLimbSegment(c, shL, ikL.elbow, ikL.hand, sweaterColor, INK, 0.56, 6.4, 4.4);
  const handLInfo = drawHandLayered(c, { x: ikL.hand[0], y: ikL.hand[1], pose: lPose, wristAngle: lWrist, skin: fur, skinShadow: furDark, held: heldL });

  c.save();
  c.translate(0, hip);
  c.rotate(rot);
  if (costume === 'Home wear') {
    rrect(c, -20, -10, 40, 14, 6, '#34415b', 1.6, INK);
    path2d(c, 'M-16 -44 Q0 -52 16 -44 Q25 -34 25 -18 Q24 -4 0 -3 Q-24 -4 -25 -18 Q-25 -34 -16 -44 Z', sweaterColor, 1.9, INK);
    path2d(c, 'M-18 -35 Q-13 -10 18 -8 Q0 -3 -22 -10 Z', '#24132e26');
    seg(c, -7, -38, -7, -23, 1.35, '#d9efe8');
    seg(c, 7, -38, 7, -23, 1.35, '#d9efe8');
    oval(c, 0, -44, 10, 3.4, mixHex(sweaterColor, '#ffffff', 0.22), 1.15, 0, INK);
  } else {
    drawCostumeTorso(c, costume, { torsoW: 1.16 });
  }
  c.translate(0, -68);
  c.rotate(-rot * 0.5 + headTilt);
  drawGarryHead(c, { lookX, lookY, expr, blink, talk, glasses: true, sip });
  c.restore();

  const ikR = solveIK2Link(shR, r, 19, 18, 1);
  const sleeveCol = costume === 'Home wear' ? sweaterColor : resolveCostume(costume).params.base;
  drawLimbSegment(c, shR, ikR.elbow, ikR.hand, sleeveCol, INK, 0.56, 6.4, 4.4);
  const handRInfo = drawHandLayered(c, { x: ikR.hand[0], y: ikR.hand[1], pose: rPose, wristAngle: rWrist, skin: fur, skinShadow: furDark, held: heldR });

  c.restore();

  const anchors = computeGarryHeadAnchors({ bend, turn, tilt, headTilt, hipBob, sip });
  return {
    shL, shR,
    elbowL: ikL.elbow, elbowR: ikR.elbow,
    handL: ikL.hand, handR: ikR.hand,
    palmL: handLInfo.palm, palmR: handRInfo.palm,
    thumbR: handRInfo.thumbTip, indexR: handRInfo.indexTip,
    footL: [feet[0] - 9, -lift[0]], footR: [feet[1] + 9, -lift[1]],
    lip: anchors.lipLocal,
    eyeL: anchors.eyeLLocal,
    eyeR: anchors.eyeRLocal,
    hipY: hip,
  };
}
