import { INK, oval, rrect, path2d, seg, quadSeg, mixHex } from './palette.js';
import { resolveExpression } from './expressions.js';
import { solveIK2Link, drawLimbSegment, drawLeg, drawHandLayered } from './rig.js';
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
  const fur = '#8c583a';
  const furDark = '#6b4029';
  const muzzle = '#a56e4e';
  const muzzleLight = '#c48f6e';

  c.save();
  c.scale(turn, 1);

  // Small low-set rounded ears tucked back near crown
  oval(c, -21, -22, 5.8, 6.6, furDark, 1.7, -0.38);
  oval(c, -21, -21, 2.8, 3.6, '#d89a84');
  oval(c, 9, -23, 5.0, 5.8, fur, 1.6, 0.18);

  // Broad flattened capybara skull + long squared blunt muzzle
  path2d(
    c,
    'M-28 2 Q-31 -21 -14 -27 Q4 -30 20 -24 Q37 -19 41 -4 Q43 14 29 22 Q6 28 -18 24 Q-29 18 -28 2 Z',
    fur,
    2.0
  );
  path2d(c, 'M-27 -2 Q-24 22 6 24 Q-16 26 -27 2 Z', furDark);

  // Long squared blunt muzzle panel
  path2d(c, 'M12 -14 Q29 -16 40 -5 Q44 10 34 20 Q20 24 10 17 Q6 2 12 -14 Z', muzzle, 1.6);
  oval(c, 27, 4, 10.5, 11.5, muzzleLight);

  // Sculpted flat nose + nostrils
  path2d(c, 'M30 -10 Q41 -10 42 -2 Q41 4 32 3 Q28 -3 30 -10 Z', '#3e231c', 1.4);
  oval(c, 38.0, -4.5, 1.6, 1.2, '#1f100e');
  oval(c, 32.5, -4.0, 1.4, 1.1, '#1f100e');

  // Whiskers
  for (let i = 0; i < 3; i++) {
    seg(c, 24, 5 + i * 3, 14, 4 + i * 4.5, 1.0, '#4d2b20');
    seg(c, 36, 4 + i * 2.5, 45, 2 + i * 3.5, 1.0, '#4d2b20');
  }

  // Calm half-lidded capybara eyes (responsive to emotional expression)
  const gx = lookX * 1.6;
  const gy = lookY * 1.4;
  for (const [ex, ey] of [[-4, -6], [13, -7]]) {
    const open = blink ? 0.08 : Math.min(1.15, (spec.eyeOpen ?? 0.68));
    if (open <= 0.2) {
      seg(c, ex - 4, ey, ex + 4, ey, 1.7, INK);
    } else {
      oval(c, ex, ey, 4.9, 5.1 * Math.max(0.45, open), '#fffaf0', 1.3);
      oval(c, ex + gx, ey + gy, 2.3, 2.6, INK);
      oval(c, ex + 0.7 + gx, ey - 0.8 + gy, 0.75, 0.8, '#ffffff');
      if (open < 0.92) {
        const lidY = ey - 5.1 * open + 2.4;
        path2d(c, `M${ex - 4.9} ${ey - 4.8} L${ex + 4.9} ${ey - 4.8} L${ex + 4.9} ${lidY} L${ex - 4.9} ${lidY} Z`, fur, 0);
        seg(c, ex - 4.9, lidY, ex + 4.9, lidY, 1.5, INK);
      }
    }
    const tilt = (spec.browTilt || 0) * 1.6;
    const by = ey - 8.5 + (spec.browY || 0);
    quadSeg(c, ex - 4.2, by - tilt, ex, by - (spec.browArch || 0), ex + 4.2, by + tilt, 1.9, '#3b2119');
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
  const mx = 23, my = 14;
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
    sweaterColor = '#e66c2c',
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
