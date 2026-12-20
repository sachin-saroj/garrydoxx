import {measureCamera} from './market.js'
import { c } from './cast.js';
import {
  renderScene, project, palette, createActorCard, setAnimatedProps,
  getHive4GripWorld, getSethPaperGripWorld, getPlotZeroGripWorld, getVillaHiveGripWorld,
  runDepthAudit,
} from './market.js';
import {
  drawActor, drawGarry, computeEyeLead, contactDist, walkCycle,
  actEnvelope, deterministicBlink, clampHeadTilt,
} from './lib/ink2-index.js';

// Physical motion helpers: real ankle pitch, pelvis weight shift, arm counter-swing & wrist lag
function bipedWalk(phase, stopMask = 1, stride = 15, liftH = 9) {
  const wc = walkCycle(phase, stride, liftH, stopMask);
  const s = Math.sin(phase) * stopMask;
  const c = Math.cos(phase) * stopMask;
  return {
    feet: wc.feet,
    lift: wc.lift,
    footAngles: wc.footAngles,
    hipBob: wc.hipBob,
    tilt: wc.tilt,
    pelvisShift: s * 2.8,
    l: [-20 - wc.armSwing * 1.15, -22 + Math.abs(s) * 4.5],
    r: [22 + wc.armSwing * 1.15, -22 + Math.abs(s) * 4.5],
    lWrist: -c * 0.24,
    rWrist: c * 0.24,
  };
}

function idlePhysics(t, seed = 0) {
  const breath = Math.sin(t * 2.5 + seed) * 0.95;
  const sway = Math.sin(t * 0.95 + seed);
  const armWave = Math.sin(t * 2.1 + seed);
  return {
    hipBob: breath,
    pelvisShift: sway * 1.35,
    swayTilt: sway * 0.018,
    armFloat: armWave * 1.6,
    wristDrag: Math.sin(t * 2.1 + seed - 0.85) * 0.09,
  };
}

function gestureArc(f, atF, windF, hitF, settleF, fromPt, toPt, windAmount = 0.16) {
  const env = actEnvelope(f, atF, windF, hitF, settleF, { windAmount });
  const u = clamp(env, -0.22, 1.08);
  const settlePhase = f > atF + hitF ? (f - (atF + hitF)) : 0;
  const wristSpring = settlePhase > 0 && settlePhase < 14
    ? Math.sin(settlePhase * 0.7) * Math.exp(-settlePhase * 0.28) * 0.26
    : 0;
  return {
    pt: [lerp(fromPt[0], toPt[0], u), lerp(fromPt[1], toPt[1], u)],
    wrist: wristSpring + (f >= atF && f < atF + hitF ? -0.22 : 0),
    u,
  };
}

const { clamp, lerp, beat } = palette;
const CAPTIONS = await fetch('./assets/captions.json').then((r) => r.json()).catch(() => []);

function getPerturbPx() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('perturb');
  return Number(globalThis.__INK2_PERTURB_PX ?? (q || 0)) || 0;
}

function isAuditOn() {
  const q = new URLSearchParams(globalThis.location?.search || '').get('audit');
  return Boolean(globalThis.__INK2_AUDIT || q === '1');
}

// Create 3D LitCard actors with generous headroom (w=2.15m, h=2.15m, Garry w=1.82m, h=1.82m)
const sethCard = createActorCard('C034', 2.15, 2.15);
const officerCard = createActorCard('C035', 2.15, 2.15);
const kisaanCard = createActorCard('C061', 2.15, 2.15);
const ameerCard = createActorCard('C076', 2.15, 2.15);
const garryCard = createActorCard('GARRY', 1.82, 1.82);

// Inverse solver: project worldPt along active camera ray onto actor's vertical billboard plane -> zero Z parallax error!
function worldToActorIK(cardObj, worldPt, base, camPos, turn = 1) {
  const dx = camPos[0] - base[0];
  const dz = camPos[2] - base[2];
  const yaw = Math.atan2(dx, dz);
  const nx = Math.sin(yaw);
  const nz = Math.cos(yaw);
  const rayX = worldPt[0] - camPos[0];
  const rayY = worldPt[1] - camPos[1];
  const rayZ = worldPt[2] - camPos[2];
  const denom = rayX * nx + rayZ * nz;
  const num = (base[0] - camPos[0]) * nx + (base[2] - camPos[2]) * nz;
  const s = Math.abs(denom) > 1e-4 ? (num / denom) : 1.0;
  const hitX = camPos[0] + rayX * s;
  const hitY = camPos[1] + rayY * s;
  const hitZ = camPos[2] + rayZ * s;
  const localX = (hitX - base[0]) * Math.cos(yaw) - (hitZ - base[2]) * Math.sin(yaw);
  const k = 512 / 2.85;
  const lx = ((localX / cardObj.w) * k) / (turn || 1);
  const ly = -(((hitY - base[1]) / cardObj.h) * k);
  return [lx, ly];
}

function hideAllCards() {
  [sethCard, officerCard, kisaanCard, ameerCard, garryCard].forEach((cd) => cd.setVisible(false));
}

function paintActorCard(cardObj, id, t, base, camPos, opt, roll = 0) {
  cardObj.setVisible(true);
  cardObj.beginPaint();
  const tel = id === 'GARRY' ? drawGarry(cardObj.ctx, t, opt) : drawActor(cardObj.ctx, id, t, opt);
  cardObj.endPaint();
  cardObj.updateWorld(base, camPos, roll, 0);
  const turn = opt?.turn ?? 1;
  const handRWorld = cardObj.actorLocalToWorld(tel.handR, base, camPos, turn);
  const handLWorld = cardObj.actorLocalToWorld(tel.handL, base, camPos, turn);
  return { tel, handRWorld, handLWorld };
}

function drawCaptions(f) {
  const activeCap = CAPTIONS.filter((x) => x.f <= f).at(-1);
  if (!activeCap || !activeCap.text) return;
  if (f > Math.round(activeCap.e * 30) + 12) return;
  const pop = 1 + 0.06 * (1 - beat(f, activeCap.f, activeCap.f + 4));
  c.save();
  c.translate(270, 752);
  c.scale(pop, pop);
  c.font = '1000 34px Arial Black, Arial';
  c.textAlign = 'center';
  c.lineWidth = 9;
  c.strokeStyle = '#1b1422';
  c.strokeText(activeCap.text, 0, 0);
  const highlight = /PACHAAS|CRORE|ZERO|TAX|PAGE|CHAAR|GAAY|BAKRI|MADHUMAKKHI|NABBE|PERCENT|SATELLITE|PENALTY|FASAL/.test(activeCap.text);
  c.fillStyle = highlight ? '#ffdc4c' : '#ffffff';
  c.fillText(activeCap.text, 0, 0);
  c.restore();
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();
  hideAllCards();

  let stage = 'plot';
  let camPos = [0.35, 1.05, 3.15];
  let camAim = [0.25, 0.65, -0.35];
  let fov = 48;
  let fd = 3.2;
  let ap = 0;
  let bloom = 0.06;
  let expo = 1.0;
  let heroAt = [0, 0, 0];

  let activeHandWorld = null;
  let activeGripWorld = null;
  const auditActors = [];

  // ==========================================================================
  // SHOT 01: PRIME PLOT HOOK — SETHJI STRIDES IN WITH HIVE #4 (f 0..193 | 0.00-6.46s)
  // ==========================================================================
  if (f <= 193) {
    stage = 'plot';
    const hookTrack = beat(f, 0, 60);
    const settleShot = beat(f, 60, 136);
    const stampPunch = beat(f, 144, 193);
    // Deliberate 3-beat framing keeping BOTH Garry left and Sethji right cleanly inside safe margins!
    camPos = [
      lerp(-0.25, 0.16, hookTrack) + lerp(0, 0.08, settleShot) + 0.06 * stampPunch,
      lerp(1.18, 1.04, hookTrack) - lerp(0, 0.06, settleShot) - 0.06 * stampPunch,
      lerp(5.85, 4.95, hookTrack) - lerp(0, 0.32, settleShot) - 0.25 * stampPunch,
    ];
    camAim = [
      lerp(0.10, 0.22, hookTrack) + 0.04 * settleShot,
      lerp(0.92, 0.84, hookTrack) - 0.04 * stampPunch,
      -0.08,
    ];
    fov = lerp(56, 52, hookTrack) - 2.0 * stampPunch;
    fd = 4.5;
    ap = 1.2;

    // Sethji strides into frame carrying Hive #4 (f 0..52) cleanly in front of hive row (z=0.52 > 0.32 + 0.11!)
    const walkProg = beat(f, 0, 52);
    const walkStop = 1 - beat(f, 44, 52);
    const walking = f < 52;
    const wk = bipedWalk(t * 11.5, walkStop, 14, 9);
    const sId = idlePhysics(t, 0.2);

    const dropEnv = actEnvelope(f, 88, 12, 18, 90, { windAmount: 0.12 });
    const hiveCarryX = lerp(0.98, 0.68, walkProg);
    const hiveCarryY = walking ? 0.42 + wk.hipBob * 0.012 : lerp(0.42, 0.0, clamp(dropEnv, -0.10, 1.0));
    const showZero = f >= 148;
    const zeroSlamY = f >= 148 ? lerp(0.44, 0.0, beat(f, 148, 166)) : 0;
    setAnimatedProps({
      hive4Pos: [hiveCarryX, Math.max(0, hiveCarryY), 0.34],
      hive4RotY: -0.15 + (1 - walkProg) * 0.20,
      showTaxStack: false,
      showZeroCard: showZero,
      zeroCardPos: [0.68, 0.72 + Math.max(0, hiveCarryY) + zeroSlamY, 0.36],
      showCashPot: false,
      farmSignFlip: Math.PI * 0.5,
      showSatScan: false,
    });

    // Sethji stands cleanly behind Hive #4 (z=-0.14 vs hive z=0.34 -> zero 3D card overlap!) and squats knees to reach lower rim cleanly
    const squatEnv = clamp(beat(f, 84, 98) * (1 - beat(f, 120, 134)), 0, 1);
    const sethBase = [lerp(1.28, 0.96, walkProg), 0, -0.14];
    heroAt = sethBase;
    const gripHive4 = getHive4GripWorld();
    // Hold locked onto Hive #4 cleanly from f 82..120 (zero premature release during drop!), then spring smoothly to thumbs-up after f 122
    const reachEnv = clamp(beat(f, 72, 82) * (1 - beat(f, 122, 134)), 0, 1);
    const targetIK = worldToActorIK(sethCard, gripHive4, sethBase, camPos, -1);
    const thumbUp = gestureArc(f, 156, 5, 7, 40, targetIK, [28, -68], 0.18);
    const curR = walking
      ? targetIK
      : f < 130
        ? [lerp(22, targetIK[0], reachEnv), lerp(-28, targetIK[1], reachEnv)]
        : thumbUp.pt;
    // Left arm actively braces opposite hive rim while carrying, then snaps smoothly to proud waist pose!
    const curL = walking
      ? [targetIK[0] - 8, targetIK[1] + 2]
      : f < 135
        ? [-24 + sId.armFloat * 0.5, -30 + sId.armFloat]
        : gestureArc(f, 150, 5, 8, 45, [-24, -30], [-27, -40], 0.14).pt;
    const rPose = (walking || (f >= 82 && f <= 130)) ? 'Handle grip' : (f >= 158 ? 'Thumbs up' : 'Relaxed');
    const lPose = walking ? 'Handle grip' : (f >= 145 ? 'Pinch' : 'Relaxed');
    const expr = f < 148 ? 'Focussed' : 'Smug';
    const headTilt = clampHeadTilt(f >= 162 ? -0.14 : (walking ? 0.08 : 0.04));

    const sRes = paintActorCard(sethCard, 'C034', t, sethBase, camPos, {
      turn: -1,
      expr,
      headTilt,
      tilt: (walking ? 0.12 + wk.tilt : (f >= 82 && f <= 130 ? 0.12 : -0.04)) + sId.swayTilt,
      bend: walking ? 0.24 : (f >= 78 && f <= 136 ? lerp(0.20, 0.48, squatEnv) : 0),
      feet: walking ? wk.feet : [0, 0],
      lift: walking ? wk.lift : [0, 0],
      footAngles: walking ? wk.footAngles : [0, 0],
      pelvisShift: walking ? wk.pelvisShift : sId.pelvisShift,
      hipBob: walking ? wk.hipBob : lerp(sId.hipBob, -22, squatEnv),
      look: computeEyeLead([sethBase[0], sethBase[2]], [gripHive4[0], gripHive4[2]], -1),
      r: curR,
      l: curL,
      rPose,
      lPose,
      rWrist: walking ? 0.18 : (f >= 156 ? thumbUp.wrist : sId.wristDrag),
      lWrist: walking ? -0.15 : sId.wristDrag,
      glasses: 'round_gold',
      talk: 0,
    });
    auditActors.push({ id: 'C034', pos: sethBase, s: 1.0 });

    // Garry lives & breathes cleanly inside left safe zone (z=0.68 clear of hives!)
    const garryBase = [-0.52, 0, 0.68];
    const gWatch = beat(f, 14, 46);
    const gId = idlePhysics(t, 1.5);
    const gTilt = beat(f, 152, 182);
    paintActorCard(garryCard, 'GARRY', t, garryBase, camPos, {
      turn: 1,
      expr: 'Deadpan',
      headTilt: clampHeadTilt(lerp(0.08, -0.07, gWatch) + lerp(0, 0.08, gTilt)),
      tilt: gId.swayTilt - 0.04 * Math.sin(gWatch * Math.PI),
      hipBob: gId.hipBob,
      look: [lerp(0.15, 0.85, gWatch), lerp(0.05, 0.14, beat(f, 65, 120))],
      r: [17 + gId.armFloat * 0.6, -24 + gId.armFloat],
      l: [-16 - gId.armFloat * 0.6, -23 + gId.armFloat],
      rWrist: gId.wristDrag,
      lWrist: -gId.wristDrag,
      blinkOverride: deterministicBlink('GARRY', f, true) !== null,
    });
    auditActors.push({ id: 'GARRY', pos: garryBase, s: 0.84 });

    if (f >= 85 && f <= 115) {
      activeHandWorld = sRes.handRWorld;
      activeGripWorld = gripHive4;
    }

  // ==========================================================================
  // SHOT 02: CITY SKYLINE & RISING TAX LEDGERS (f 194..355 | 6.46-11.85s)
  // ==========================================================================
  } else if (f <= 355) {
    stage = 'plot';
    const cProg = beat(f, 194, 355);
    // Low-to-high architectural crane tilt framing BOTH the full Property Tax ledger stack AND glass skyline towers
    camPos = [lerp(-0.18, -0.45, cProg), lerp(0.92, 1.88, cProg), lerp(4.45, 5.65, cProg)];
    camAim = [lerp(-0.38, 0.05, cProg), lerp(0.84, 2.02, cProg), lerp(0.10, -3.9, cProg)];
    fov = lerp(52, 56, cProg);
    ap = 0;

    const stackCount = Math.min(8, Math.max(1, Math.floor(1 + beat(f, 200, 330) * 8)));
    setAnimatedProps({
      hive4Pos: [0.68, 0, 0.32],
      showTaxStack: true,
      taxStackCount: stackCount,
      showZeroCard: false,
      showCashPot: false,
      showSatScan: false,
    });

    const sethBase = [-0.24, 0, 0.58];
    heroAt = sethBase;
    const sId = idlePhysics(t, 0.7);
    const lookUp = beat(f, 205, 310);
    // Crisp upward point toward tall skyscrapers + cocky left hand braced on hip
    const gSky = gestureArc(f, 225, 6, 10, 95, [22, -32], [32, -74], 0.20);
    paintActorCard(sethCard, 'C034', t, sethBase, camPos, {
      turn: -1,
      expr: f < 245 ? 'Suspicious' : 'Smug',
      headTilt: clampHeadTilt(-0.18 * lookUp),
      tilt: sId.swayTilt - 0.05 * gSky.u,
      pelvisShift: sId.pelvisShift,
      hipBob: sId.hipBob,
      look: [-0.7, -0.5 * lookUp],
      r: [gSky.pt[0], gSky.pt[1] + sId.armFloat * 0.5],
      l: [-27, -38 + sId.armFloat * 0.4],
      rPose: gSky.u > 0.35 ? 'Point' : 'Open palm',
      lPose: 'Pinch',
      rWrist: gSky.wrist + sId.wristDrag,
      lWrist: 0.22,
      glasses: 'round_gold',
    });
    auditActors.push({ id: 'C034', pos: sethBase, s: 1.0 });

  // ==========================================================================
  // SHOT 03: MUNICIPAL TAX OFFICE — 4 CLEAN NARRATIVE SUB-SHOTS (f 356..678 | 11.85-22.62s)
  // ==========================================================================
  } else if (f <= 678) {
    stage = 'office';
    if (f <= 455) {
      // 3A: Officer across carved teak desk laughing ("Kheti karoge yahan?") w/ Venetian window + clock visible
      const p3a = beat(f, 356, 455);
      camPos = [lerp(17.92, 18.24, p3a), lerp(1.42, 1.32, p3a), lerp(2.38, 1.82, p3a)];
      camAim = [lerp(18.18, 18.46, p3a), lerp(1.20, 1.24, p3a), lerp(-1.05, -1.42, p3a)];
      fov = lerp(52, 44, p3a);
    } else if (f <= 535) {
      // 3B: Clean cut onto smug Sethji ("Bas paper check karo") — x locked at 17.24 for crisp zero-parallax paper contact!
      const p3b = beat(f, 456, 535);
      camPos = [17.24, lerp(1.32, 1.24, p3b), lerp(2.42, 1.92, p3b)];
      camAim = [lerp(17.68, 17.92, p3b), lerp(1.06, 0.96, p3b), -0.68];
      fov = lerp(50, 45, p3b);
    } else if (f <= 615) {
      // 3C: Crisp desk insert push onto matte Page 4 Rulebook ("Par rulebook ke page chaar par...")
      const p3c = beat(f, 536, 615);
      camPos = [lerp(18.18, 18.40, p3c), lerp(1.56, 1.46, p3c), lerp(1.12, 0.78, p3c)];
      camAim = [18.38, lerp(0.88, 0.85, p3c), -0.66];
      fov = lerp(45, 41, p3c);
    } else {
      // 3D: Clean reaction push onto Officer shocked recoil ("...officer ke hosh uda diye!")
      const p3d = beat(f, 616, 678);
      camPos = [18.50, lerp(1.26, 1.24, p3d), lerp(1.62, 1.22, p3d)];
      camAim = [18.54, lerp(1.22, 1.28, p3d), -1.45];
      fov = lerp(43, 39, p3d);
    }
    fd = 2.6;
    ap = 1.1;
    bloom = 0.04;

    // Sethji slides paper across desk at f 485..520 ("Bas paper check karo"), cleanly forward in Z so zero desk/card intersection!
    const slideEnv = actEnvelope(f, 496, 8, 16, 180);
    const paperX = lerp(-0.32, -0.18, clamp(slideEnv, -0.05, 1.0));
    const bookLift = f >= 545 ? 0.032 * beat(f, 545, 575) : 0;
    setAnimatedProps({
      sethPaperPos: [paperX, 0.822, -0.56],
      ruleBookLift: bookLift,
      showSatScan: false,
    });

    // Stand Sethji cleanly clear in front-left of desk (17.06, z=-0.16) so paper (-0.56) & desk (-0.76) have zero depth overlap!
    const sethBase = [17.06, 0, -0.16];
    const offBase = [18.55, 0, -1.48];
    heroAt = offBase;

    const sId = idlePhysics(t, 0.5);
    const sethGrip = getSethPaperGripWorld();
    const reachEnv = actEnvelope(f, 488, 6, 10, 52);
    const paperIK = worldToActorIK(sethCard, sethGrip, sethBase, camPos, 1);
    const sethR = (f >= 480 && f <= 530)
      ? [lerp(24, paperIK[0], clamp(reachEnv, 0, 1)), lerp(-36, paperIK[1], clamp(reachEnv, 0, 1))]
      : [22 + sId.armFloat * 0.5, -32 + sId.armFloat];
    const sethTalk = (f >= 484 && f <= 522 && f % 8 < 4) ? 0.55 : 0;
    const sRes = paintActorCard(sethCard, 'C034', t, sethBase, camPos, {
      turn: 1,
      expr: 'Smug',
      headTilt: clampHeadTilt(f >= 484 ? -0.12 : 0.06),
      tilt: sId.swayTilt + (f >= 488 && f <= 520 ? 0.06 : 0),
      pelvisShift: sId.pelvisShift,
      hipBob: sId.hipBob,
      r: sethR,
      l: [-27, -38 + sId.armFloat * 0.5],
      rPose: (f >= 486 && f <= 520) ? 'Flat rest' : 'Relaxed',
      lPose: 'Pinch',
      rWrist: (f >= 486 && f <= 520) ? -0.24 : sId.wristDrag,
      lWrist: 0.20,
      glasses: 'round_gold',
      talk: sethTalk,
    });
    auditActors.push({ id: 'C034', pos: sethBase, s: 1.0 });

    if (f >= 498 && f <= 512) {
      activeHandWorld = sRes.handRWorld;
      activeGripWorld = sethGrip;
    }

    // Officer performance: Laughing WITH visible raised hands/slap & shoulder heave -> Skeptical desk lean -> Shocked recoil!
    const offLaughEnv = actEnvelope(f, 412, 6, 8, 45);
    const offShockLag = actEnvelope(f, 646, 3, 5, 32); // snaps cleanly up right after f 645 eye pop!
    const oId = idlePhysics(t, 2.3);
    const offExpr = f < 475 ? 'Laughing tears'
      : f < 552 ? 'Smug'
      : f < 645 ? 'Confused'
      : 'Shocked';
    const offHeadTilt = f < 475 ? -0.18 * clamp(offLaughEnv, 0, 1)
      : f >= 645 ? -0.26
      : 0.14;
    const offTalk = (f >= 407 && f <= 452 && f % 7 < 4) ? 0.65 : 0;
    const armsUp = f >= 646 ? clamp(offShockLag, 0, 1) : 0;
    const laughBounce = f < 475 ? Math.abs(Math.sin(t * 16.0)) * 3.2 : 0;
    const laughArmR = f < 475
      ? [28 + Math.sin(t * 12) * 5, -62 + Math.cos(t * 12) * 6]
      : f >= 646
        ? [lerp(24, 34, armsUp), lerp(-48, -82, armsUp)]
        : [25, -48 + oId.armFloat];
    const laughArmL = f < 475
      ? [-18 - Math.sin(t * 12) * 3, -52]
      : f >= 646
        ? [lerp(-24, -34, armsUp), lerp(-48, -80, armsUp)]
        : [-25, -48 - oId.armFloat];

    paintActorCard(officerCard, 'C035', t, offBase, camPos, {
      turn: -1,
      expr: offExpr,
      headTilt: clampHeadTilt(offHeadTilt),
      tilt: f >= 646 ? -0.12 * armsUp : (f < 475 ? -0.09 * clamp(offLaughEnv, 0, 1) + oId.swayTilt : 0.12),
      hipBob: laughBounce + oId.hipBob,
      look: f >= 552 ? [-0.6, 0.35] : [-0.8, 0.05],
      r: laughArmR,
      l: laughArmL,
      rPose: armsUp > 0.3 ? 'Open palm' : (f < 475 ? 'Point' : 'Flat rest'),
      lPose: armsUp > 0.3 ? 'Open palm' : (f < 475 ? 'Open palm' : 'Flat rest'),
      rWrist: armsUp > 0.3 ? -0.32 : (f < 475 ? Math.sin(t * 12) * 0.25 : 0),
      lWrist: armsUp > 0.3 ? 0.32 : 0,
      talk: offTalk,
      glasses: 'square_dark',
    });
    auditActors.push({ id: 'C035', pos: offBase, s: 1.0 });

  // ==========================================================================
  // SHOT 04: SUNLIT FARM — COW -> GOAT -> HIVE WALK + 90% OFF SIGN REVEAL (f 679..988)
  // ==========================================================================
  } else if (f <= 988) {
    stage = 'farm';
    const p4a = beat(f, 679, 835);
    const p4b = beat(f, 835, 988);
    camPos = [
      lerp(34.72, 35.88, p4a) + lerp(0, 0.56, p4b),
      lerp(1.38, 1.12, p4a) + lerp(0, 0.18, p4b),
      lerp(5.45, 4.35, p4a) - lerp(0, 0.42, p4b),
    ];
    camAim = [
      lerp(35.38, 36.15, p4a) + lerp(0, 0.45, p4b),
      lerp(0.88, 0.78, p4a) + 0.08 * p4b,
      lerp(-0.18, -0.45, p4b),
    ];
    fov = lerp(55, 49, p4a) - 2.0 * p4b;
    ap = 0;

    // Flip 90% TAX OFF sign crisp & springy right as narration says "uspe market rate nahi... sasta kheti tax lagega!"
    const signFlipAngle = lerp(Math.PI * 0.5, 0, beat(f, 891, 926));
    setAnimatedProps({
      farmSignFlip: signFlipAngle,
      showTaxStack: false,
      showZeroCard: false,
      showCashPot: false,
      showSatScan: false,
    });

    // Smoothly ramped walkCycle (heel strike, toe off, pelvis shift, counter-swinging left arm!)
    const kWalkMask = clamp(beat(f, 742, 756) * (1 - beat(f, 922, 938)), 0, 1);
    const kProg = beat(f, 745, 935);
    const kw = bipedWalk(t * 9.0, kWalkMask, 14, 9);
    const kId = idlePhysics(t, 1.1);
    const kBase = [lerp(34.88, 35.92, kProg), 0, 0.34];
    heroAt = kBase;

    // 3 distinct story gestures aligned to exact words: "gaay" f 802 -> "bakri" f 822 -> "madhumakkhi" f 842 -> thumbs up "sasta kheti tax" f 936
    const g1 = gestureArc(f, 700, 6, 8, 70, [22, -26], [33, -60], 0.16);
    const g2 = gestureArc(f, 800, 5, 7, 36, [33, -60], [35, -42], 0.14);
    const g3 = gestureArc(f, 840, 5, 8, 65, [35, -42], [38, -68], 0.18);
    const g4 = gestureArc(f, 936, 5, 8, 40, [38, -68], [28, -64], 0.14);
    const rArm = f < 798 ? g1 : (f < 838 ? g2 : (f < 934 ? g3 : g4));
    const kPose = f < 794 ? 'Palm offer' : (f < 836 ? 'Open palm' : (f < 932 ? 'Point' : 'Thumbs up'));

    paintActorCard(kisaanCard, 'C061', t, kBase, camPos, {
      turn: 1,
      expr: f < 885 ? 'Happy' : 'Proud',
      headTilt: clampHeadTilt(f < 845 ? 0.08 : -0.10),
      tilt: kw.tilt + kId.swayTilt,
      feet: kw.feet,
      lift: kw.lift,
      footAngles: kw.footAngles,
      pelvisShift: kw.pelvisShift + kId.pelvisShift * (1 - kWalkMask),
      hipBob: kw.hipBob + kId.hipBob * (1 - kWalkMask),
      look: [0.75, f > 800 && f < 845 ? 0.25 : 0.05],
      r: [rArm.pt[0], rArm.pt[1] + kId.armFloat * 0.4],
      l: [kw.l[0] - kId.armFloat * 0.4, kw.l[1] + kId.armFloat * 0.5],
      rPose: kPose,
      lPose: 'Relaxed',
      rWrist: rArm.wrist + kId.wristDrag,
      lWrist: kw.lWrist + kId.wristDrag * (1 - kWalkMask),
    });
    auditActors.push({ id: 'C061', pos: kBase, s: 1.0 });

  // ==========================================================================
  // SHOT 05: 5-ACRE VILLA — MANSION + SEDAN ESTABLISH -> SNEAK TO CORNER HIVES (f 989..1253)
  // ==========================================================================
  } else if (f <= 1253) {
    stage = 'plot';
    const establishSweep = beat(f, 989, 1170);
    const cornerLock = beat(f, 1198, 1253);
    // Start wide showing 2-story marble villa + parked sedan, dolly smoothly across 5-acre lawn into the bee corner!
    camPos = [
      lerp(53.35, 56.45, establishSweep) - 0.14 * cornerLock,
      lerp(1.88, 1.15, establishSweep) - 0.10 * cornerLock,
      lerp(6.25, 3.85, establishSweep) - 0.65 * cornerLock,
    ];
    camAim = [
      lerp(53.30, 56.20, establishSweep),
      lerp(1.22, 0.80, establishSweep),
      lerp(-1.45, 0.28, establishSweep),
    ];
    fov = lerp(56, 48, establishSweep) - 3.0 * cornerLock;
    ap = 0;

    // Ameer strides from parked sedan/mansion portico across lawn [54.15 -> 56.56] carrying Villa Hive #4 cleanly!
    const aWalkMask = clamp(1 - beat(f, 1120, 1138), 0, 1);
    const aProg = beat(f, 989, 1135);
    const aw = bipedWalk(t * 10.2, aWalkMask, 14, 9);
    const aId = idlePhysics(t, 2.0);
    const aCarrying = f < 1142;
    const vhDrop = actEnvelope(f, 1165, 8, 12, 80, { windAmount: 0.10 });
    const vhX = lerp(-0.32, 2.00, aProg); // local to villaGroup (x=54) -> world 53.68..56.00!
    const vhY = aCarrying ? 0.40 + aw.hipBob * 0.012 : lerp(0.40, 0.0, clamp(vhDrop, -0.05, 1.0));
    setAnimatedProps({
      showSatScan: false,
      villaHive4Pos: [vhX, Math.max(0, vhY), 0.46],
      villaHive4RotY: -0.25 + (1 - aProg) * 0.18,
    });

    const ameerBase = [lerp(54.22, 56.48, aProg), 0, 0.95];
    heroAt = ameerBase;
    const vGrip = getVillaHiveGripWorld();
    const placeEnv = actEnvelope(f, 1165, 8, 10, 60);
    const vIK = worldToActorIK(ameerCard, vGrip, ameerBase, camPos, -1);
    const ameerR = aCarrying
      ? vIK
      : f >= 1140
        ? [lerp(20, vIK[0], clamp(placeEnv, 0, 1)), lerp(-28, vIK[1], clamp(placeEnv, 0, 1))]
        : [20, -28];

    const aRes = paintActorCard(ameerCard, 'C076', t, ameerBase, camPos, {
      turn: -1,
      expr: f < 1185 ? 'Smug' : 'Delighted',
      headTilt: clampHeadTilt(-0.14),
      tilt: (aCarrying ? 0.08 + aw.tilt : 0) + aId.swayTilt,
      bend: f >= 1150 ? 0.22 * clamp(placeEnv, 0, 1) : 0,
      feet: aw.feet,
      lift: aw.lift,
      footAngles: aw.footAngles,
      pelvisShift: aw.pelvisShift + aId.pelvisShift * (1 - aWalkMask),
      hipBob: aw.hipBob + aId.hipBob * (1 - aWalkMask),
      look: [-0.6, 0.15],
      r: ameerR,
      l: aCarrying ? [vIK[0] - 8, vIK[1] + 2] : [-25, -36 + aId.armFloat * 0.5],
      rPose: (aCarrying || f >= 1160) ? 'Pinch' : 'Relaxed',
      lPose: aCarrying ? 'Handle grip' : 'Pinch',
      rWrist: (aCarrying || f >= 1160) ? -0.22 : aId.wristDrag,
      lWrist: aCarrying ? 0.15 : -0.18,
      glasses: 'aviator',
    });
    auditActors.push({ id: 'C076', pos: ameerBase, s: 1.0 });

    if (f >= 1175 && f <= 1198) {
      activeHandWorld = aRes.handRWorld;
      activeGripWorld = vGrip;
    }

  // ==========================================================================
  // SHOT 06: SATELLITE AUDIT (f 1254..1414) -> GARRY WALK & CASH-POT CLOSER (f 1415..1574)
  // ==========================================================================
  } else if (f <= 1414) {
    stage = 'satellite';
    const orb = beat(f, 1254, 1414);
    const theta = lerp(-0.98, 0.62, orb);
    const rad = lerp(7.1, 4.95, orb);
    camPos = [55.42 + Math.sin(theta) * rad, lerp(4.45, 2.25, orb), -0.25 + Math.cos(theta) * rad];
    camAim = [55.42, 0.58, -0.20];
    fov = lerp(60, 50, orb);
    ap = 0;
    bloom = 0.09;

    setAnimatedProps({
      showSatScan: true,
      satScanZ: lerp(-4.5, 2.5, (f - 1254) / 160),
      satPulse: (f - 1254) * 0.25,
      villaHive4Pos: [2.00, 0, 0.46],
    });
    const ameerBase = [56.48, 0, 0.95];
    heroAt = ameerBase;
    const panicWave = Math.sin(t * 14.0);
    const startleRecoil = actEnvelope(f, 1265, 4, 8, 130, { windAmount: 0.15 });
    paintActorCard(ameerCard, 'C076', t, ameerBase, camPos, {
      turn: -1,
      expr: f < 1330 ? 'Shocked' : 'Frustrated',
      headTilt: clampHeadTilt(-0.20 + panicWave * 0.06),
      tilt: -0.09 * clamp(startleRecoil, 0, 1),
      feet: [-4 * clamp(startleRecoil, 0, 1), 6 * clamp(startleRecoil, 0, 1)],
      hipBob: Math.abs(panicWave) * 1.8,
      look: [-0.1, -0.55],
      r: [28 + panicWave * 4, -66 + panicWave * 8],
      l: [-26 - panicWave * 4, -66 - panicWave * 8],
      rPose: 'Open palm',
      lPose: 'Open palm',
      rWrist: -0.35 + panicWave * 0.25,
      lWrist: 0.35 - panicWave * 0.25,
      glasses: 'aviator',
    });
    auditActors.push({ id: 'C076', pos: ameerBase, s: 1.0 });

  } else {
    // FINAL BEAT: Garry takes 2 deadpan steps (f 1415..1458), raises & taps tilted ₹0 TAX (f 1472..1492) beside the ₹500 cash pot!
    stage = 'plot';
    const gPush = beat(f, 1415, 1525);
    camPos = [lerp(-0.22, 0.22, gPush), lerp(1.36, 1.02, gPush), lerp(5.15, 3.45, gPush)];
    camAim = [lerp(0.10, 0.18, gPush), lerp(0.88, 0.78, gPush), 0.12];
    fov = lerp(56, 50, gPush);
    fd = 2.9;
    ap = 1.4;
    expo = 0.98;

    setAnimatedProps({
      hive4Pos: [0.68, 0, 0.32],
      showTaxStack: false,
      showZeroCard: true,
      zeroCardPos: [0.68, 0.72, 0.34],
      showCashPot: true,
      showSatScan: false,
    });

    const gWalkMask = clamp(1 - beat(f, 1446, 1458), 0, 1);
    const gWalkProg = beat(f, 1415, 1458);
    const gw = bipedWalk(t * 9.5, gWalkMask, 13, 8);
    const garryBase = [lerp(-0.12, 0.24, gWalkProg), 0, 0.68];
    heroAt = garryBase;
    const zGrip = getPlotZeroGripWorld();
    const zIK = worldToActorIK(garryCard, zGrip, garryBase, camPos, 1);
    // Tap down cleanly with anticipation lift (f 1468 -> 1488), then lock rock-steady (<0.5px) during closer hold!
    const tapArc = gestureArc(f, 1472, 6, 8, 90, [22, -46], zIK, 0.24);
    const curGarryR = f < 1460 ? gw.r : tapArc.pt;
    const turnLens = beat(f, 1505, 1528);
    const gHeadTilt = clampHeadTilt(lerp(0.06, -0.06, turnLens));

    const gRes = paintActorCard(garryCard, 'GARRY', t, garryBase, camPos, {
      turn: 1,
      expr: 'Deadpan',
      headTilt: gHeadTilt,
      tilt: gw.tilt,
      feet: gw.feet,
      lift: gw.lift,
      footAngles: gw.footAngles,
      hipBob: gw.hipBob,
      look: [lerp(0.5, 0.05, turnLens), 0],
      r: curGarryR,
      l: f < 1460 ? gw.l : [-16, -24],
      rPose: f < 1462 ? 'Relaxed' : 'Pinch',
      rWrist: f < 1462 ? gw.rWrist : tapArc.wrist,
      lWrist: f < 1462 ? gw.lWrist : 0,
      blinkOverride: deterministicBlink('GARRY', f, true) !== null,
    });
    auditActors.push({ id: 'GARRY', pos: garryBase, s: 0.84 });

    if (f >= 1495) {
      activeHandWorld = gRes.handRWorld;
      activeGripWorld = zGrip;
    }
  }

  // Render 3D world with LightPost (4x/2x MSAA HalfFloat, DOF, Bloom, Violet Shadows)
  renderScene(c, t, camPos, camAim, fov, { stage, fd, ap, bloom, expo, heroAt });

  // Draw crisp 1-2 word Hinglish mobile captions cleanly at y=752
  drawCaptions(f);

  // Independent non-circular contact distance (projects IK handR vs independent 3D prop grip + perturb!)
  let activeHandPos = null;
  let activeGripTarget = null;
  let contactErrorPx = null;
  if (activeHandWorld && activeGripWorld) {
    activeHandPos = project(...activeHandWorld);
    const baseTarget = project(...activeGripWorld);
    activeGripTarget = [baseTarget[0] + perturb, baseTarget[1]];
    contactErrorPx = Number(contactDist(activeHandPos, activeGripTarget).toFixed(3));
  }

  // Measure depth on every evaluated frame.
  let overlapHits = 0;
  let auditSummary = null;
  {
    const da = runDepthAudit(auditActors, f);
    overlapHits = da.overlapHits;
    auditSummary = { hits: da.hits.length, pairs: da.pairs.length };
  }

  return {
    f,
    stage,
    perturbPx: perturb,
    activeHandPos,
    activeGripTarget,
    contactErrorPx,
    ...measureCamera(), actors:auditActors.length, activeHandWorld, activeGripWorld,
    overlapHits,
    auditSummary,
  };
}
