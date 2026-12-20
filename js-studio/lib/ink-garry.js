import { INK, oval, rrect, path2d, seg, quadSeg, mixHex } from './palette.js';
import { resolveExpression } from './ink-expressions.js';
import { solveIK2Link, drawLimbSegment, drawLeg, drawHandLayered } from './ink-rig.js';
import { drawCostumeTorso, resolveCostume } from './costumes.js';

/**
 * Garry the deadpan Capybara mascot (build_garry_capybara_v2 equivalent for JS WebGL).
 * Broad flattened crown, long squared blunt muzzle, sculpted nostrils, small low-set ears,
 * whiskers, barrel-shaped capybara body, stocky legs, cocoa coat, fitted round glasses,
 * and deadpan composure.
 */
export function drawGarryHead(c, opts = {}) {
  const {
    lookX = 0,
    lookY = 0,
    expr = 'Deadpan',
    blink = false,
    talk = 0,
    turn = 1,
    glasses = true,
  } = opts;

  const spec = typeof expr === 'string' ? resolveExpression(expr).params : expr;
  c.save();
  c.scale(turn,1);
  const fur=c.createLinearGradient(-7,-30,8,26);
  fur.addColorStop(0,'#d8914b');fur.addColorStop(1,'#9d532b');
  oval(c,-18,-21,5.5,6,'#a95a34',1.6);oval(c,-18,-21,3,3,'#633029');
  path2d(c,'M-29 0Q-30 -24 -9 -26L9 -25Q18 -24 25 -16L41 -12Q46 -10 46 1L45 12Q44 20 34 22L-9 25Q-30 25 -29 0Z',fur,1.8);
  path2d(c,'M-27 0 Q-18 21 31 20 L1 24 Q-25 28 -27 0Z','#6b321966');
  path2d(c,'M9 10 Q15 -10 41 -11 Q45 -6 44 11 Q43 19 33 20L16 21Z','#774331');
  path2d(c,'M30 -11Q42 -15 46 -8 L45 -1 Q39 3 31 -2Z','#3a2220',1.1);
  oval(c,40,-7,2.8,1.3,'#15101a',0,-.18);
  oval(c,34,-6,1.5,1,'#15101a');
  for(let i=0;i<3;i++)oval(c,29+i*4,6+i%2*3,.85,.76,'#e7b474');
  for(const [ex,ey] of [[-4,-6],[13,-7]]){
    const op=blink?0:(spec.eyeOpen??.7);
    if(op>.18)oval(c,ex+lookX*1.6,ey+lookY+1,2.1,3.1*op,INK);
    if(op<1.15)seg(c,ex-3.8,ey+1-op*2,ex+3.8,ey+1-op*2,1.8,INK);
    const a=spec.browTilt||0;
    seg(c,ex-4,ey-9-a,ex+4,ey-9+a,1.5,'#382127');
  }
  // Fitted round gold glasses
  if (glasses) {
    oval(c, -4, -6, 7.6, 7.2, '#ffffff18', 1.5, 0, '#e5b84b');
    oval(c, 13, -7, 7.6, 7.2, '#ffffff18', 1.5, 0, '#e5b84b');
    seg(c, 3.6, -6.5, 5.4, -6.5, 1.4, '#e5b84b');
    seg(c, -20, -10, -11.5, -6.5, 1.3, '#e5b84b');
    seg(c, -6, -9.5, -2.5, -7.5, 1.0, '#ffffff88');
    seg(c, 11, -10.5, 14.5, -8.5, 1.0, '#ffffff88');
  }

  // Mouth beneath squared muzzle
  const mx = 28, my = 15;
  if (talk > 0.12) {
    oval(c, mx, my, 4.5, 1.8 + talk * 3.5, '#2b1614');
  } else if (spec.mouth?.includes('smile')) {
    quadSeg(c, mx - 6, my - 1, mx, my + 2.5, mx + 6, my - 1.5, 1.5, INK);
  } else if (spec.mouth === 'o_big' || spec.mouth === 'oh_med' || spec.mouth === 'oh_small') {
    oval(c, mx, my, 2.8, 3.1, '#2b1614');
  } else {
    seg(c, mx - 5.5, my, mx + 5.5, my - 0.8, 1.55, INK);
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
  } = opt;

  const fur = '#8c583a';
  const furDark = '#6b4029';
  const hip = -34 + bend * 18 - hipBob;
  const rot = tilt + bend * 0.52;
  const X = Math.sin(rot), Y = Math.cos(rot);
  const bone = (x, y) => [x * Y - y * X, hip + x * X + y * Y];
  const shL = bone(-15, -36);
  const shR = bone(15, -36);
  const lookX = Array.isArray(look) ? look[0] : look;
  const lookY = Array.isArray(look) ? look[1] : 0;
  const blink = (t * 1.2 + 0.37) % 4.3 < 0.09;

  c.save();
  c.scale(turn, 1);

  // Stocky capybara legs
  drawLeg(c, -9, hip, feet[0] - 9, lift[0], { shoe: '#452a1e', pants: '#353d54', thick: 5.2, footAngle: footAngles[0] });
  drawLeg(c, 9, hip, feet[1] + 9, lift[1], { shoe: '#452a1e', pants: '#353d54', thick: 5.2, footAngle: footAngles[1] });

  // Far arm (anatomical proportions L1=19, L2=18 so arms hang cleanly without U-folding!)
  const ikL = solveIK2Link(shL, l, 19, 18, -1);
  drawLimbSegment(c, shL, ikL.elbow, ikL.hand, sweaterColor, fur, 0.55, 6.2, 4.4);
  const handLInfo = drawHandLayered(c, { x: ikL.hand[0], y: ikL.hand[1], pose: lPose, wristAngle: lWrist, skin: fur, skinShadow: furDark, held: heldL });

  // Barrel-shaped capybara torso
  c.save();
  c.translate(0, hip);
  c.rotate(rot);
  if (costume === 'Home wear') {
    rrect(c, -20, -10, 40, 14, 6, '#353d54', 1.5);
    path2d(c, 'M-16 -44 Q0 -52 16 -44 Q25 -34 25 -18 Q24 -4 0 -3 Q-24 -4 -25 -18 Q-25 -34 -16 -44 Z', sweaterColor, 1.85);
    path2d(c, 'M-18 -35 Q-13 -10 18 -8 Q0 -3 -22 -10 Z', '#24132e24');
    path2d(c,'M-12 -37 L-7 -13 M9 -37 L13 -13',null,1.65,'#fff1c6');
    oval(c, 0, -44, 10, 3.4, mixHex(sweaterColor, '#ffffff', 0.25), 1.1);
  } else {
    drawCostumeTorso(c, costume, { torsoW: 1.16 });
  }
  c.translate(0, -68);
  c.rotate(-rot * 0.5 + headTilt);
  drawGarryHead(c, { lookX, lookY, expr, blink, talk, glasses: true });
  c.restore();

  // Near arm
  const ikR = solveIK2Link(shR, r, 19, 18, 1);
  const sleeveCol = costume === 'Home wear' ? sweaterColor : resolveCostume(costume).params.base;
  drawLimbSegment(c, shR, ikR.elbow, ikR.hand, sleeveCol, fur, 0.55, 6.2, 4.4);
  const handRInfo = drawHandLayered(c, { x: ikR.hand[0], y: ikR.hand[1], pose: rPose, wristAngle: rWrist, skin: fur, skinShadow: furDark, held: heldR });

  c.restore();
  return {
    shL, shR,
    elbowL: ikL.elbow, elbowR: ikR.elbow,
    handL: ikL.hand, handR: ikR.hand,
    palmL: handLInfo.palm, palmR: handRInfo.palm,
    thumbR: handRInfo.thumbTip, indexR: handRInfo.indexTip,
    footL: [feet[0] - 9, -lift[0]], footR: [feet[1] + 9, -lift[1]],
  };
}
