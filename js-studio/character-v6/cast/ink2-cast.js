import { oval, rrect, path2d, seg, quadSeg } from './palette.js';
import { CHARACTERS as BASE_CHARACTERS, GARRY_SPEC, resolveCharacter } from './ink-cast.js';
import { drawExpression } from './ink2-expressions.js';
import { solveIK2Link, drawLimbSegment, drawLeg, drawHandLayered } from './ink2-rig.js';
import { drawHairBack, drawHairFront } from './ink-hair.js';
import { drawCostumeTorso, resolveCostume } from './costumes.js';
import { drawGarry } from './ink2-garry.js';

const INK = '#1b1422';

export { BASE_CHARACTERS as CHARACTERS, GARRY_SPEC, resolveCharacter };

// Story-accurate Ink2 visual overrides (gives Kirana Shopkeeper C025 a distinct ochre shirt + apron, never twinning with C033!)
const INK2_CHAR_OVERRIDES = {
  C025: {
    costumeSpec: {
      base: '#e8b95c',
      pants: '#4a3b34',
      collar: 'shirt',
      buttons: 4,
      pocket: true,
      pocketPen: true,
      apron: '#6a2c38',
      sleeve: 0.46,
      shoe: '#442a1e',
    },
    glasses: 'half_moon',
  },
};

const BUILD_DIM = {
  child:       { torsoW: 0.84, legThick: 3.4, armThick: 3.4, headScale: 1.08, hipY: -36, shoulderY: -30, neck: 3, armSeg: 18 },
  slim:        { torsoW: 0.88, legThick: 3.6, armThick: 3.5, headScale: 0.96, hipY: -47, shoulderY: -40, neck: 7, armSeg: 22 },
  average:     { torsoW: 1.00, legThick: 4.1, armThick: 3.9, headScale: 1.00, hipY: -44, shoulderY: -39, neck: 5, armSeg: 22 },
  stocky:      { torsoW: 1.18, legThick: 4.6, armThick: 4.4, headScale: 1.02, hipY: -42, shoulderY: -38, neck: 3, armSeg: 22 },
  broad:       { torsoW: 1.28, legThick: 4.9, armThick: 4.7, headScale: 0.98, hipY: -46, shoulderY: -42, neck: 4, armSeg: 24 },
  elder_stoop: { torsoW: 0.95, legThick: 3.5, armThick: 3.4, headScale: 1.00, hipY: -39, shoulderY: -35, neck: 4, armSeg: 21, stoop: 0.16 },
  athletic:    { torsoW: 1.10, legThick: 4.4, armThick: 4.3, headScale: 0.94, hipY: -48, shoulderY: -42, neck: 6, armSeg: 23 },
  stout:       { torsoW: 1.32, legThick: 5.0, armThick: 4.6, headScale: 1.04, hipY: -40, shoulderY: -37, neck: 2, armSeg: 22 },
};

function drawSubtleNose(c, nose) {
  if (!nose || nose === 'none') return;
  if (nose === 'button') {
    quadSeg(c, 5.2, 2.2, 8.2, 4.0, 5.2, 5.8, 1.15, '#c5bed0');
  } else if (nose === 'aquiline') {
    path2d(c, 'M5.5 -0.8 L10.2 4.8 Q7.8 6.5 4.5 5.6', null, 1.35, INK);
  } else if (nose === 'broad') {
    path2d(c, 'M3.0 3.8 Q6.2 7.2 9.5 3.8', null, 1.3, '#8e88a1');
  } else if (nose === 'long') {
    path2d(c, 'M6.2 -1.2 L8.2 5.4 Q6.0 7.0 3.6 5.6', null, 1.3, '#8e88a1');
  }
}

function drawFacialHair(c, kind, col) {
  if (!kind || kind === 'none') return;
  if (kind === 'pencil') {
    quadSeg(c, 5, 8.5, -1, 6.5, -6, 10.5, 1.8, col);
    quadSeg(c, 5, 8.5, 11, 6.5, 16, 10.5, 1.8, col);
  } else if (kind === 'handlebar') {
    path2d(c, 'M6 8.5 Q-2 4.5 -10 11.5 Q-6 15.5 6 10.5 Q15 16.5 21 10.5 Q14 5.5 6 8.5 Z', col, 1.05, INK);
  } else if (kind === 'walrus') {
    path2d(c, 'M6 7.5 Q-6 5.5 -12 16.5 Q-2 18.5 6 13.5 Q14 18.5 22 15.5 Q17 5.5 6 7.5 Z', col, 1.1, INK);
  } else if (kind === 'short_beard') {
    path2d(c, 'M-22 9 Q-12 29 8 29 Q24 27 28 9 Q18 20 6 19 Q-8 20 -22 9 Z', col, 1.3, INK);
  } else if (kind === 'full_beard') {
    path2d(c, 'M-24 7 Q-18 35 6 36 Q26 33 29 7 Q18 18 6 18 Q-8 19 -24 7 Z', col, 1.4, INK);
  } else if (kind === 'goatee') {
    path2d(c, 'M0 16 Q6 28 13 16 Q7 20 0 16 Z', col, 1.0, INK);
  } else if (kind === 'stubble') {
    for (let i = -3; i <= 4; i++) oval(c, 4 + i * 4.5, 21 + Math.abs(i), 0.72, 0.72, '#4a3d4e88');
  }
}

function drawGlasses(c, kind) {
  if (!kind || kind === 'none') return;
  const col = kind === 'round_gold' ? '#c9962c' : (kind === 'thick_black' ? INK : '#3c4657');
  const lw = kind === 'thick_black' ? 2.1 : 1.45;
  for (const x of [-4.8, 14.8]) {
    if (kind === 'aviator' || kind === 'safety_goggles') {
      rrect(c, x - 7.8, -7.8, 15.6, 13, 4, kind === 'safety_goggles' ? '#a5ecff38' : '#33282018', lw, col);
    } else if (kind === 'half_moon') {
      path2d(c, `M${x - 7.4} -1.2 L${x + 7.4} -1.2 Q${x + 6.8} 6.6 ${x} 6.6 Q${x - 6.8} 6.6 ${x - 7.4} -1.2 Z`, '#ffffff1c', lw, col);
    } else {
      oval(c, x, -1.5, 7.6, 6.8, '#ffffff14', lw, 0, col);
    }
  }
  seg(c, 2.8, -2.0, 7.2, -2.0, lw * 0.9, col);
}

export function drawHumanHead(c, spec, opts = {}) {
  const { turn = 1, lookX = 0, lookY = 0, expr = 'Neutral', blink = false, talk = 0, backView = false } = opts;
  const ov = INK2_CHAR_OVERRIDES[spec.id] || {};
  const glasses = opts.glasses || ov.glasses || spec.glasses;
  const rx = 29.8;
  const ry = 29.2;

  c.save();
  c.scale(turn, 1);

  drawHairBack(c, { hair: spec.hair, color: spec.hairColor, headgear: spec.headgear });

  // Paper-white stylized ink ear (matches Rick's Clips paper-ink aesthetic)
  oval(c, -rx + 2, 3, 4.4, 6.0, '#eff0f6', 1.5, 0, INK);

  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  const g = c.createRadialGradient(8, -10, 4, -2, 2, 36);
  g.addColorStop(0, '#f4f0e8');
  g.addColorStop(0.66, '#ebe6dc');
  g.addColorStop(1, '#c5c9da');
  c.fillStyle = g;
  c.fill();

  path2d(c, `M${-rx + 2} -6 Q${-rx + 6} ${ry - 3} 6 ${ry - 1.5} Q${-rx + 12} ${ry - 1} ${-rx + 2} -6 Z`, '#aeb6d67a');

  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  c.strokeStyle = INK;
  c.lineWidth = 2.05;
  c.stroke();

  if (!backView) {
    if (spec.earring === 'jhumka') {
      oval(c, -rx + 1, 7, 3, 4.2, '#f9be34', 1.0, 0, INK);
      path2d(c, `M${-rx - 2} 11 L${-rx + 4} 11 L${-rx + 6} 16 L${-rx - 4} 16 Z`, '#ffd761', 0.9, INK);
    } else if (spec.earring === 'gold_stud') {
      oval(c, -rx + 1, 5, 2.2, 2.2, '#f9be34', 0.8, 0, INK);
    } else if (spec.earring === 'hoop') {
      oval(c, -rx + 1, 8, 4.2, 5.2, null, 1.3, 0, '#f9be34');
    }

    c.save()
    const yaw=Math.max(-1,Math.min(1,opts.yaw??0))
    c.translate(11.8*yaw,1.5*Math.max(0,lookY));c.scale(1-.29*Math.abs(yaw),1)
    drawExpression(c, { expr, lookX, lookY, blink, talk, skinColor: '#f0ede5', blushColor: '#ffb5a480' });
    drawSubtleNose(c, spec.nose);

    if (spec.mark === 'bindi_red') oval(c, 5, -10.5, 1.9, 2.0, '#d23634');
    else if (spec.mark === 'bindi_black') oval(c, 5, -10.5, 1.5, 1.5, INK);
    else if (spec.mark === 'tilak') rrect(c, 3.8, -17, 2.6, 8, 1, '#e64c2e', 0.5);
    else if (spec.mark === 'freckles') {
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) oval(c, 4 + s * (14.5 + j * 2), 6 + j % 2, 0.55, 0.55, '#9d7d8a');
    }

    drawFacialHair(c, spec.facialHair, spec.hairColor);
    drawGlasses(c, glasses);c.restore()
  }

  drawHairFront(c, { hair: spec.hair, color: spec.hairColor, headgear: spec.headgear });
  c.restore();
}

export function drawActor(c, charId, t, opt = {}) {
  const spec = typeof charId === 'string' ? resolveCharacter(charId) : charId;
  if (spec.id === 'GARRY' && !opt.volumeDesign) return drawGarry(c, t, opt);

  const dim = BUILD_DIM[spec.build] || BUILD_DIM.average;
  const ov = INK2_CHAR_OVERRIDES[spec.id] || {};
  const costumeInput = opt.costume || ov.costumeSpec || spec.costume;
  const costSpec = typeof costumeInput === 'string' ? resolveCostume(costumeInput).params : costumeInput;

  const {
    bend = 0,
    turn = 1,
    feet = [0, 0],
    lift = [0, 0],
    footAngles = [0, 0],
    l = [-21, -18],
    r = [23, -18],
    lPose = 'Relaxed',
    rPose = 'Relaxed',
    lWrist = 0,
    rWrist = 0,
    tilt = 0,
    headTilt = 0,
    expr = 'Neutral',
    look = [0, 0],
    talk = 0,
    backView = false,
    heldL = null,
    heldR = null,
    gripPressure = 1,
    hipBob = 0,
    pelvisShift = 0,
    idSeed = 0,
    sideProfile = false,
  } = opt;

  opt.onDesign?.({dim,spec,costSpec,costumeInput,blink:opt.blink ?? ((t*1.35+(idSeed||.41))%4.1<.095)})
  const hip = dim.hipY + bend * 20 - hipBob;
  const rot = (dim.stoop || 0) + tilt + bend * 0.56;
  const X = Math.sin(rot), Y = Math.cos(rot);
  const bone = (x, y) => [pelvisShift + x * Y - y * X, hip + x * X + y * Y];
  const shL = bone(sideProfile ? 5.5 : -14 * dim.torsoW, dim.shoulderY);
  const shR = bone(14 * dim.torsoW, dim.shoulderY);
  const L1 = dim.armSeg, L2 = dim.armSeg * 0.95;

  const lookX = Array.isArray(look) ? look[0] : look;
  const lookY = Array.isArray(look) ? look[1] : 0;
  const blink = opt.blink ?? ((t * 1.35 + (idSeed || 0.41)) % 4.1 < 0.095);

  c.save();
  c.scale(turn, 1);

  const legSpread = sideProfile ? 3.5 * dim.torsoW : 8 * dim.torsoW;
  drawLeg(c, pelvisShift - legSpread, hip, feet[0] - legSpread - 2, lift[0], {
    shoe: costSpec.shoe, pants: costSpec.pants, thick: dim.legThick, footAngle: footAngles[0],
  });
  drawLeg(c, pelvisShift + legSpread, hip, feet[1] + legSpread + 2, lift[1], {
    shoe: costSpec.shoe, pants: costSpec.pants, thick: dim.legThick, footAngle: footAngles[1],
  });

  const ikL = solveIK2Link(shL, l, L1, L2, sideProfile ? 1 : -1);
  drawLimbSegment(c, shL, ikL.elbow, ikL.hand, costSpec.base, INK, costSpec.sleeve, dim.armThick + 1.4, dim.armThick);
  const handLInfo = drawHandLayered(c, {
    x: ikL.hand[0], y: ikL.hand[1], pose: lPose, wristAngle: lWrist,
    skin: '#fcfbff', skinShadow: '#d8dae8', held: heldL, gripPressure,
  });

  c.save();
  c.translate(pelvisShift, hip);
  c.rotate(rot);c.scale(1-.12*Math.abs(opt.yaw||0),1);
  drawCostumeTorso(c, costumeInput, { torsoW: dim.torsoW });
  rrect(c, -4.5, dim.shoulderY - 12 - dim.neck, 9, 6 + dim.neck, 3, '#dedfe8', 1.3, INK);
  c.translate(0, dim.shoulderY - 28 - dim.neck);
  c.rotate(-rot * 0.55 + headTilt);
  c.scale(dim.headScale/(1-.12*Math.abs(opt.yaw||0)), dim.headScale);
  drawHumanHead(c, spec, { lookX, lookY, expr, blink, talk, backView, yaw:opt.yaw,glasses: opt.glasses });
  c.restore();

  const ikR = solveIK2Link(shR, r, L1, L2, 1);
  drawLimbSegment(c, shR, ikR.elbow, ikR.hand, costSpec.base, INK, costSpec.sleeve, dim.armThick + 1.4, dim.armThick);
  if(opt.meshHandR){c.save();c.globalAlpha=0}
  const handRInfo = drawHandLayered(c, {
    x: ikR.hand[0], y: ikR.hand[1], pose: rPose, wristAngle: rWrist,
    skin: '#fcfbff', skinShadow: '#d8dae8', held: heldR, gripPressure,
  });

  if(opt.meshHandR)c.restore();
  c.restore();

  return {
    neckBase:bone(0,dim.shoulderY),headCenter:bone(0,dim.shoulderY-28-dim.neck),
    shL, shR,
    elbowL: ikL.elbow, elbowR: ikR.elbow,
    handL: ikL.hand, handR: ikR.hand,
    palmL: handLInfo.palm, palmR: handRInfo.palm,
    thumbR: handRInfo.thumbTip, indexR: handRInfo.indexTip,
    footL: [feet[0] - legSpread - 2, -lift[0]],
    footR: [feet[1] + legSpread + 2, -lift[1]],
    headTop: bone(0, dim.shoulderY - 28 - dim.neck - 29 * dim.headScale),
    hipY: hip,
    height: spec.height,
  };
}
