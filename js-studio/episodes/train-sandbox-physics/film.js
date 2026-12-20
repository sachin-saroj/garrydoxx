import {measureCamera} from './market.js'
import { c } from './cast.js';
import {
  renderScene, project, palette, createActorCard, setAnimatedProps,
  getYardPipeGripWorld, getCabThrottleGripWorld, getCabBrakeGripWorld,
  getCabSandBtnGripWorld, getYardSandSackGripWorld, runDepthAudit,
} from './market.js';
import { drawRicksActor } from './lib/ricks_cast.js';
import {
  contactDist, walkCycle, actEnvelope, deterministicBlink, clampHeadTilt,
} from './lib/ink2-index.js';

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

// Physical biped gait helper (heel-strike / toe-off / pelvis lateral weight shift)
function bipedWalk(phase, stopMask = 1, stride = 14, liftH = 8) {
  const wc = walkCycle(phase, stride, liftH, stopMask);
  const s = Math.sin(phase) * stopMask;
  const cc = Math.cos(phase) * stopMask;
  return {
    feet: wc.feet,
    lift: wc.lift,
    footAngles: wc.footAngles,
    hipBob: wc.hipBob,
    tilt: wc.tilt,
    pelvisShift: s * 2.2,
    l: [-18 - wc.armSwing, -26 + Math.abs(s) * 3.5],
    r: [19 + wc.armSwing, -26 + Math.abs(s) * 3.5],
    lWrist: -cc * 0.18,
    rWrist: cc * 0.18,
  };
}

function gestureArc(f, atF, windF, hitF, settleF, fromPt, toPt, windAmount = 0.16) {
  const env = actEnvelope(f, atF, windF, hitF, settleF, { windAmount });
  const u = clamp(env, -0.22, 1.06);
  const sp = f > atF + hitF ? (f - (atF + hitF)) : 0;
  const wrist = sp > 0 && sp < 10 ? Math.sin(sp * 0.7) * Math.exp(-sp * 0.35) * 0.18 : 0;
  return { pt: [lerp(fromPt[0], toPt[0], u), lerp(fromPt[1], toPt[1], u)], wrist, u };
}

// Dedicated Actor LitCards (`w=2.15m`, `GARRY w=1.78m`)
const driverCard = createActorCard('NEW_DRIVER', 2.15, 2.15);
const captainCard = createActorCard('SEN_CAPTAIN', 2.15, 2.15);
const smCard = createActorCard('SPEC_SM', 2.15, 2.15);
const vendorCard = createActorCard('SPEC_VENDOR', 2.15, 2.15);
const ladyCard = createActorCard('SPEC_LADY', 2.15, 2.15);
const commCard = createActorCard('SPEC_COMMUTER', 2.15, 2.15);
const garryCard = createActorCard('GARRY', 1.78, 1.78);

function hideAllCards() {
  [driverCard, captainCard, smCard, vendorCard, ladyCard, commCard, garryCard].forEach((cd) => cd.setVisible(false));
}

// Ray-projected inverse IK onto vertical actor billboard -> zero Z parallax error!
function worldToActorIK(cardObj, worldPt, base, camPos, turn = 1) {
  const dx = camPos[0] - base[0];
  const dz = camPos[2] - base[2];
  const yaw = Math.atan2(dx, dz);
  const nx = Math.sin(yaw);
  const nz = Math.cos(yaw);
  const rx = worldPt[0] - camPos[0];
  const ry = worldPt[1] - camPos[1];
  const rz = worldPt[2] - camPos[2];
  const denom = rx * nx + rz * nz;
  const num = (base[0] - camPos[0]) * nx + (base[2] - camPos[2]) * nz;
  const s = Math.abs(denom) > 1e-4 ? (num / denom) : 1.0;
  const hx = camPos[0] + rx * s;
  const hy = camPos[1] + ry * s;
  const hz = camPos[2] + rz * s;
  const localX = (hx - base[0]) * Math.cos(yaw) - (hz - base[2]) * Math.sin(yaw);
  const k = 512 / 2.85;
  return [((localX / cardObj.w) * k) / (turn || 1), -(((hy - base[1]) / cardObj.h) * k)];
}

function paintActor(cardObj, id, t, base, camPos, opt, roll = 0) {
  cardObj.setVisible(true);
  cardObj.beginPaint();
  const tel = drawRicksActor(cardObj.ctx, id, t, opt);
  cardObj.endPaint();
  cardObj.updateWorld(base, camPos, roll, 0);
  const turn = opt?.turn ?? 1;
  return {
    tel,
    handRWorld: cardObj.actorLocalToWorld(tel.handR, base, camPos, turn),
    handLWorld: cardObj.actorLocalToWorld(tel.handL, base, camPos, turn),
  };
}

function drawCaptions(f) {
  const active = CAPTIONS.filter((x) => x.f <= f).at(-1);
  if (!active || !active.text) return;
  if (f > Math.round(active.e * 30) + 12) return;
  const pop = 1 + 0.05 * (1 - beat(f, active.f, active.f + 4));
  c.save();
  c.translate(270, 756);
  c.scale(pop, pop);
  c.font = '1000 34px Arial Black, Arial';
  c.textAlign = 'center';
  c.lineWidth = 8.5;
  c.strokeStyle = '#1b1422';
  c.strokeText(active.text, 0, 0);
  const hi = /25 CRORE|RET|SAND|PLASTER|CHOTI|RED ENGINE|4,000 TON|BLACK ICE|CHINGARI|BRAKE|CHAI|LAAL BUTTON|SANDPAPER|WAG-5|WAG-7|50 RUPAYE/.test(active.text);
  c.fillStyle = hi ? '#ffdc4c' : '#ffffff';
  c.fillText(active.text, 0, 0);
  c.restore();
}

export function draw(f) {
  const t = f / 30;
  const perturb = getPerturbPx();
  hideAllCards();

  let stage = 'yard';
  let rain = 0;
  let camPos = [0, 1.4, 5.5];
  let camAim = [0, 1.0, 0];
  let fov = 48;
  let fd = 4.2;
  let ap = 0;
  let bloom = 0.06;
  let expo = 1.0;
  let heroAt = [0, 0, 0];

  let activeHandWorld = null;
  let activeGripWorld = null;
  const auditActors = [];

  // ============================================================================
  // SCENE 01 (f 0..160 | 0.00-5.33s): ₹25 CRORE LOCO HOOK + SANDBOX INSPECTION
  // ============================================================================
  if (f <= 160) {
    stage = 'yard';
    const pan1 = beat(f, 0, 68);
    const push2 = beat(f, 68, 160);
    // Hero 3/4 front view revealing BOTH ₹25 CRORE Red Express & Blue WAG-7 Sandbox -> smooth arc glide past sand pipe!
    camPos = [
      lerp(8.2, 3.05, pan1) + 0.95 * push2,
      lerp(1.95, 1.36, pan1) - 0.14 * push2,
      lerp(5.85, 6.45, pan1) - 1.15 * push2,
    ];
    camAim = [
      lerp(1.85, 3.62, pan1) + 0.40 * push2,
      lerp(1.48, 1.06, pan1),
      lerp(1.25, 2.55, pan1),
    ];
    fov = lerp(48, 50, pan1) - 3.5 * push2;
    fd = 4.2; ap = 1.0;

    setAnimatedProps({
      signalGreen: false, yardRedX: lerp(-3.6, -2.2, beat(f, 0, 160)), yardBlueX: 1.2, showYardPrice: true, rainAmount: 0,
    });

    const drvBase = [4.42, 0, 3.55];
    heroAt = drvBase;
    const pipeGrip = getYardPipeGripWorld();
    const reach = clamp(beat(f, 62, 76) * (1 - beat(f, 128, 145)), 0, 1);
    const pipeIK = worldToActorIK(driverCard, pipeGrip, drvBase, camPos, -1);
    const curR = [lerp(18, pipeIK[0], reach), lerp(-32, pipeIK[1], reach)];
    const dRes = paintActor(driverCard, 'NEW_DRIVER', t, drvBase, camPos, {
      turn: -1,
      expr: f < 130 ? 'Focussed' : 'Neutral',
      headTilt: clampHeadTilt(f < 130 ? 0.10 : -0.04),
      tilt: 0.06 * reach,
      bend: 0.14 * reach,
      look: [-0.75, 0.25],
      r: curR,
      l: [-18, -32],
      rPose: reach > 0.4 ? 'Pinch' : 'Relaxed',
      lPose: 'Cylinder grip',
      heldL: 'wrench',
    });
    auditActors.push({ id: 'NEW_DRIVER', pos: drvBase, s: 1.0 });

    if (f >= 78 && f <= 122) {
      activeHandWorld = dRes.handRWorld;
      activeGripWorld = pipeGrip;
    }

  // ============================================================================
  // SCENE 02 (f 161..340 | 5.33-11.33s): SENIOR CAPTAIN STRIDES IN, MOCKS + PLASTER JOKE
  // ============================================================================
  } else if (f <= 340) {
    stage = 'yard';
    const cuPush = beat(f, 161, 340);
    const capStride = beat(f, 161, 215);
    const walkGate = f < 215 ? bipedWalk(t * 7.5, 1 - capStride * 0.2, 12, 6) : null;
    // Dynamic 3/4 walk-in follow beside siding WAG-7 -> push smoothly onto Captain laughing & holding steaming chai!
    camPos = [
      lerp(1.65, 2.72, cuPush),
      lerp(1.38, 1.48, cuPush),
      lerp(7.55, 4.95, cuPush),
    ];
    camAim = [lerp(2.75, 2.58, cuPush), lerp(1.10, 1.26, cuPush), lerp(3.15, 3.45, cuPush)];
    fov = lerp(52, 44, cuPush);

    setAnimatedProps({
      signalGreen: false, yardRedX: lerp(-2.2, -1.6, cuPush), yardBlueX: 1.2, showYardPrice: true, rainAmount: 0,
    });

    const capBase = [lerp(0.65, 2.42, capStride), 0, 3.55];
    const drvBase = [4.08, 0, 3.65];
    heroAt = capBase;
    const capTalk = (f >= 229 && f <= 334 && f % 7 < 4) ? 0.60 : 0;
    const capLaugh = f >= 205;
    const pointArm = gestureArc(f, 232, 6, 8, 95, [19, -30], [36, -58], 0.16);
    paintActor(captainCard, 'SEN_CAPTAIN', t, capBase, camPos, {
      turn: 1,
      expr: capLaugh ? 'Laughing tears' : 'Smug',
      headTilt: clampHeadTilt(capLaugh ? -0.18 + Math.sin(t * 10) * 0.05 : -0.06),
      tilt: capLaugh ? -0.06 : 0.02,
      feet: walkGate ? walkGate.feet : [0, 0],
      lift: walkGate ? walkGate.lift : [0, 0],
      footAngles: walkGate ? walkGate.footAngles : [0, 0],
      hipBob: walkGate ? walkGate.hipBob : (capLaugh && f < 290 ? Math.abs(Math.sin(t * 14)) * 2.2 : 0),
      look: [0.85, 0.05],
      r: walkGate ? walkGate.r : pointArm.pt,
      l: [-20, -48],
      rPose: f >= 232 ? 'Point' : 'Relaxed',
      lPose: 'Cylinder grip',
      heldL: 'tea_cup',
      talk: capTalk,
    });
    paintActor(driverCard, 'NEW_DRIVER', t, drvBase, camPos, {
      turn: -1, expr: 'Deadpan', headTilt: 0.04, look: [-0.85, -0.05],
      r: [17, -28], l: [-18, -28],
    });
    paintActor(smCard, 'SPEC_SM', t, [lerp(-0.2, 0.85, cuPush), 0.46, -1.95], camPos, {
      turn: 1, expr: 'Laugh', look: [0.6, 0.1], r: [20, -34], l: [-16, -28], heldL: 'flag_green',
    });
    auditActors.push({ id: 'SEN_CAPTAIN', pos: capBase, s: 1.0 }, { id: 'NEW_DRIVER', pos: drvBase, s: 1.0 });

  // ============================================================================
  // SCENE 03 (f 341..540 | 11.33-18.00s): AERIAL MOUNTAIN ROUTE & SUMMIT CONTRACT
  // ============================================================================
  } else if (f <= 540) {
    stage = 'mountain';
    const u3 = (f - 341) / 199;
    const mx = lerp(-9.5, 13.5, u3);
    setAnimatedProps({
      mtnRedX: mx, mtnBlueX: mx - 16.0, rainAmount: 0, showLeaves: false, showTowCable: false, wheelSparks: 0,
    });
    if (f <= 442) {
      // 3A: Wide high-altitude aerial reveal overtaking freight wagons up steep grade
      const p3a = (f - 341) / 101;
      camPos = [lerp(76.5, 96.5, p3a), lerp(6.8, 4.9, p3a), lerp(11.4, 7.6, p3a)];
      camAim = [lerp(84.0, 95.0, p3a), lerp(0.8, 1.8, p3a), 0];
      fov = lerp(54, 46, p3a);
    } else {
      // 3B: Reverse low-angle whip-past from SUMMIT CONTRACT gantry looking back at charging express!
      const p3b = (f - 443) / 97;
      camPos = [lerp(113.0, 109.5, p3b), lerp(4.1, 3.3, p3b), lerp(8.2, 6.2, p3b)];
      camAim = [lerp(90.0 + mx + 2.5, 106.0, p3b), lerp(1.6, 2.8, p3b), 0];
      fov = lerp(50, 46, p3b);
    }

  // ============================================================================
  // SCENE 04 (f 541..815 | 18.00-27.17s): GREEN SIGNAL -> RED LOCO SURGES + MOCKERS
  // ============================================================================
  } else if (f <= 815) {
    if (f <= 618) {
      // 4A: Signal Green snap (`542`) -> Captain cab throttle push (`f 565..605` locked contact!)
      if (f <= 562) {
        stage = 'yard';
        const p4a = beat(f, 541, 562);
        camPos = [lerp(4.8, 5.8, p4a), lerp(2.25, 2.60, p4a), lerp(3.2, 2.35, p4a)];
        camAim = [7.4, 3.05, -1.25];
        fov = lerp(44, 38, p4a);
        setAnimatedProps({ signalGreen: f >= 544, yardRedX: -2.4 + p4a * 2.5, yardBlueX: 1.2, rainAmount: 0 });
      } else {
        stage = 'cab';
        const c4b = beat(f, 563, 618);
        camPos = [180 - lerp(1.08, 0.94, c4b), lerp(1.42, 1.48, c4b), lerp(2.05, 1.58, c4b)];
        camAim = [180 + lerp(0.14, 0.24, c4b), 1.24, 0.12];
        fov = lerp(52, 46, c4b);
        const thAng = lerp(0.28, -0.45, beat(f, 570, 598));
        setAnimatedProps({ cabThrottle: thAng, cabBrake: 0.25, cabSandBtn: 0, cabViewScroll: -(f - 563) * 0.025 });

        const capBase = [180 - 0.24, 0, 0.22];
        heroAt = capBase;
        const thGrip = getCabThrottleGripWorld();
        const thIK = worldToActorIK(captainCard, thGrip, capBase, camPos, 1);
        const reach = clamp(beat(f, 563, 572), 0, 1);
        const capRes = paintActor(captainCard, 'SEN_CAPTAIN', t, capBase, camPos, {
          turn: 1, expr: 'Smug', headTilt: -0.10, look: [0.85, 0],
          r: [lerp(18, thIK[0], reach), lerp(-32, thIK[1], reach)],
          l: [-20, -44], rPose: 'Handle grip', lPose: 'Cylinder grip', heldL: 'tea_cup',
        });
        auditActors.push({ id: 'SEN_CAPTAIN', pos: capBase, s: 1.0 });
        if (f >= 575 && f <= 605) {
          activeHandWorld = capRes.handRWorld;
          activeGripWorld = thGrip;
        }
      }
    } else if (f <= 665) {
      // 4B: Dynamic low wheel tracking — Red Super Express surging out of station!
      stage = 'yard';
      const p4c = beat(f, 619, 665);
      const rx = lerp(-1.8, 10.5, p4c);
      camPos = [rx + 3.2, 0.72, 3.8];
      camAim = [rx + 1.8, 0.95, 0];
      fov = 48;
      setAnimatedProps({ signalGreen: true, yardRedX: rx, yardBlueX: 1.2 + p4c * 1.4, rainAmount: 0 });
    } else {
      // 4C: Platform crowd laughing & mocking Blue WAG-7 sand engine (`f 666..815`)
      stage = 'yard';
      const p4d = beat(f, 666, 815);
      const bx = lerp(2.2, 8.5, p4d);
      camPos = [lerp(-0.4, 2.2, p4d), 1.42, lerp(1.55, 1.35, p4d)];
      camAim = [lerp(-1.2, 0.8, p4d), 1.22, -2.1];
      fov = 48;
      setAnimatedProps({ signalGreen: true, yardRedX: 16, yardBlueX: bx, rainAmount: 0 });

      const vBase = [-2.1, 0.46, -2.05];
      const lBase = [-0.6, 0.46, -2.05];
      const cBase = [0.95, 0.46, -2.05];
      heroAt = lBase;
      const laughP = gestureArc(f, 710, 6, 8, 90, [18, -32], [30, -54], 0.14);
      paintActor(vendorCard, 'SPEC_VENDOR', t, vBase, camPos, { turn: 1, expr: 'Laugh', r: laughP.pt, l: [-18, -30], heldL: 'kettle', hipBob: Math.abs(Math.sin(t * 14)) * 1.8 });
      paintActor(ladyCard, 'SPEC_LADY', t, lBase, camPos, { turn: 1, expr: 'Delighted', r: [24, -44], l: [-16, -32], rPose: 'Open palm' });
      paintActor(commCard, 'SPEC_COMMUTER', t, cBase, camPos, { turn: -1, expr: 'Laughing tears', r: [28, -50], l: [-18, -32], rPose: 'Point' });
      auditActors.push({ id: 'SPEC_VENDOR', pos: vBase, s: 1.0 }, { id: 'SPEC_LADY', pos: lBase, s: 1.0 }, { id: 'SPEC_COMMUTER', pos: cBase, s: 1.0 });
    }

  // ============================================================================
  // SCENE 05 (f 816..993 | 27.17-33.10s): HOOK #2 — 4,000 TONNES ON TINY STEEL WHEELS
  // ============================================================================
  } else if (f <= 993) {
    stage = 'mountain';
    const p5 = beat(f, 816, 993);
    rain = lerp(0.0, 0.35, p5);
    const rx = lerp(-10.0, 12.0, p5);
    setAnimatedProps({ mtnRedX: rx, mtnBlueX: rx - 19, rainAmount: rain, showLeaves: false, wheelSparks: 0 });
    // Low dynamic bogie sweep panning from wheel contact upward to massive 4,000 TONNE freight wagons!
    camPos = [90 + rx - lerp(2.2, 4.8, p5), lerp(0.75, 1.65, p5) + (rx * 0.095), lerp(2.45, 4.85, p5)];
    camAim = [90 + rx - lerp(0.5, 4.2, p5), lerp(0.52, 1.25, p5) + (rx * 0.095), 0];
    fov = lerp(42, 50, p5);

  // ============================================================================
  // SCENE 06 (f 994..1329 | 33.10-44.30s): RAIN, WET LEAVES & PECTIN BLACK ICE MACRO
  // ============================================================================
  } else if (f <= 1329) {
    if (f <= 1125) {
      // 6A: Storm hits mountain + wet leaves sticking to rails
      stage = 'mountain';
      const p6a = beat(f, 994, 1125);
      rain = lerp(0.35, 0.95, p6a);
      const rx = lerp(1.0, 8.2, p6a);
      setAnimatedProps({ mtnRedX: rx, mtnBlueX: rx - 18, rainAmount: rain, showLeaves: true, wheelSparks: 0 });
      camPos = [90 + rx + lerp(6.8, 3.2, p6a), lerp(1.15, 0.62, p6a) + ((rx + 4) * 0.095), lerp(3.4, 1.75, p6a)];
      camAim = [90 + rx + 3.2, 0.28 + ((rx + 3) * 0.095), 0.35];
      fov = lerp(48, 38, p6a);
    } else {
      // 6B: 10× MACRO RAILHEAD VISUALIZATION — serrated wet leaf crushed into black oily pectin film ("black ice")!
      stage = 'macro';
      rain = 0.65;
      const p6b = beat(f, 1126, 1329);
      const leafX = lerp(2.15, -0.35, beat(f, 1126, 1215));
      setAnimatedProps({
        macroSandMode: false,
        macroWheelRot: t * 4.2,
        macroLeafX: leafX,
        showMacroLeaf: f < 1265,
        macroBlackScale: lerp(0.10, 1.0, beat(f, 1190, 1295)),
        showMacroGrit: false,
      });
      camPos = [260 + lerp(2.15, 0.35, p6b), lerp(1.92, 1.38, p6b), lerp(4.55, 3.45, p6b)];
      camAim = [260 + lerp(0.35, -0.05, p6b), 0.74, 0];
      fov = lerp(46, 40, p6b);
    }

  // ============================================================================
  // SCENE 07 (f 1330..1695 | 44.30-56.50s): WHEELSPIN SPARKS -> BRAKE FAIL -> CHAI SPILL!
  // ============================================================================
  } else if (f <= 1695) {
    if (f <= 1475) {
      // 7A: Wheelspin & sparks kicking off wet black-ice rail, then sliding visibly backward down the grade!
      stage = 'mountain';
      rain = 0.92;
      const p7 = beat(f, 1330, 1475);
      const rx = 6.2 + Math.sin(p7 * 5.0) * 0.45 - 2.6 * beat(f, 1395, 1475);
      setAnimatedProps({
        mtnRedX: rx, mtnRedWheelSpin: (f - 1330) * 0.56, mtnBlueX: rx - 15,
        rainAmount: 0.92, showLeaves: true, wheelSparks: (f - 1330) * 0.16,
      });
      camPos = [90 + rx + lerp(3.4, 1.6, p7), lerp(0.85, 0.58, p7) + (rx * 0.095), lerp(2.85, 1.95, p7)];
      camAim = [90 + rx + 2.4, 0.42 + (rx * 0.095), 0.55];
      fov = lerp(46, 38, p7);
    } else {
      // 7B: Cab emergency brake fail (`f 1476..1518` locked contact!) -> Reverse slide -> CHAI IN FACE (`f 1626`)!
      stage = 'cab';
      rain = 0.90;
      const panFace = beat(f, 1476, 1695);
      camPos = [180 - lerp(1.06, 0.88, panFace), lerp(1.42, 1.54, panFace), lerp(1.98, 1.48, panFace)];
      camAim = [180 + lerp(0.22, -0.02, panFace), lerp(1.22, 1.38, panFace), lerp(0.18, -0.04, panFace)];
      fov = lerp(52, 42, panFace);

      const brAng = lerp(0.25, -0.58, beat(f, 1478, 1504));
      setAnimatedProps({
        cabThrottle: -0.45, cabBrake: brAng, cabSandBtn: 0, cabViewScroll: (f - 1476) * 0.032,
      });

      const capBase = [180 - 0.24, 0, 0.22];
      heroAt = capBase;
      const brGrip = getCabBrakeGripWorld();
      const brIK = worldToActorIK(captainCard, brGrip, capBase, camPos, 1);
      const bReach = clamp(beat(f, 1476, 1485) * (1 - beat(f, 1518, 1532)), 0, 1);
      const panicShake = f >= 1530 ? Math.sin(t * 22) * 0.04 : 0;
      const spillAmt = clamp(beat(f, 1618, 1672), 0, 1);
      const expr7 = f < 1520 ? 'Worried' : 'Shocked';
      const arms7 = f >= 1532 ? clamp(beat(f, 1532, 1544), 0, 1) : 0;
      const capRes = paintActor(captainCard, 'SEN_CAPTAIN', t, capBase, camPos, {
        turn: 1,
        expr: expr7,
        headTilt: clampHeadTilt((f >= 1520 ? -0.24 : 0.12) + panicShake),
        tilt: f >= 1532 ? -0.08 * arms7 : 0.06,
        r: f < 1530 ? [lerp(18, brIK[0], bReach), lerp(-32, brIK[1], bReach)] : [lerp(20, 28, arms7), lerp(-36, -64, arms7)],
        l: [-24, f >= 1615 ? lerp(-48, -74, spillAmt) : -48],
        rPose: bReach > 0.4 ? 'Handle grip' : 'Open palm',
        lPose: 'Cylinder grip',
        heldL: 'tea_cup',
        spill: spillAmt,
      });
      auditActors.push({ id: 'SEN_CAPTAIN', pos: capBase, s: 1.0 });
      if (f >= 1486 && f <= 1514) {
        activeHandWorld = capRes.handRWorld;
        activeGripWorld = brGrip;
      }
    }

  // ============================================================================
  // SCENE 08 (f 1696..1805 | 56.50-60.17s): HOOK #3 — NEW DRIVER PRESSES SANDER BUTTON
  // ============================================================================
  } else if (f <= 1805) {
    stage = 'cab';
    rain = 0.85;
    const pushBtn = beat(f, 1696, 1805);
    camPos = [180 - lerp(0.95, 0.68, pushBtn), lerp(1.46, 1.30, pushBtn), lerp(1.85, 1.28, pushBtn)];
    camAim = [180 + lerp(0.14, 0.34, pushBtn), lerp(1.36, 1.06, pushBtn), lerp(-0.10, -0.32, pushBtn)];
    fov = lerp(50, 38, pushBtn);

    const press = clamp(beat(f, 1742, 1756) * (1 - beat(f, 1786, 1798)), 0, 1);
    setAnimatedProps({
      cabThrottle: -0.25, cabBrake: 0.28, cabSandBtn: press, cabViewScroll: -(f - 1696) * 0.022,
    });

    const drvBase = [180 - 0.16, 0, -0.10];
    heroAt = drvBase;
    const btnGrip = getCabSandBtnGripWorld();
    const btnIK = worldToActorIK(driverCard, btnGrip, drvBase, camPos, 1);
    const reachB = clamp(beat(f, 1720, 1742), 0, 1);
    const dRes = paintActor(driverCard, 'NEW_DRIVER', t, drvBase, camPos, {
      turn: 1,
      expr: 'Focussed',
      headTilt: -0.06,
      look: [0.8, 0.3],
      r: [lerp(18, btnIK[0], reachB), lerp(-32, btnIK[1], reachB)],
      l: [-18, -32],
      rPose: 'Point',
    });
    auditActors.push({ id: 'NEW_DRIVER', pos: drvBase, s: 1.0 });
    if (f >= 1744 && f <= 1784) {
      activeHandWorld = dRes.handRWorld;
      activeGripWorld = btnGrip;
    }

  // ============================================================================
  // SCENE 09 (f 1806..2085 | 60.17-69.50s): MACRO CUTAWAY — DRY SAND CRUSHING INTO GRIP!
  // ============================================================================
  } else if (f <= 2085) {
    stage = 'macro';
    rain = 0.70;
    const p9 = beat(f, 1806, 2085);
    const blackGone = 1.0 - 0.85 * beat(f, 1940, 2045);
    setAnimatedProps({
      macroSandMode: true,
      sandFlowTime: (f - 1806) / 30,
      macroWheelRot: t * lerp(1.5, 4.2, p9),
      macroBlackScale: blackGone,
      showMacroGrit: f >= 1915,
      showMacroLeaf: false,
    });
    camPos = [260 + lerp(2.05, 0.85, p9), lerp(2.25, 1.48, p9), lerp(5.45, 4.45, p9)];
    camAim = [260.55, lerp(1.55, 1.08, p9), 0];
    fov = lerp(48, 43, p9);

  // ============================================================================
  // SCENE 10 (f 2086..2285 | 69.50-76.17s): VICTORY AT SUMMIT + CAPTAIN TOW RESCUE
  // ============================================================================
  } else if (f <= 2285) {
    stage = 'mountain';
    const p10 = beat(f, 2086, 2285);
    rain = lerp(0.50, 0.08, p10);
    const bx = lerp(4.0, 17.5, p10);
    const rx = bx - 10.8; // Humbled Red engine towed cleanly uphill behind Blue WAG-7!
    setAnimatedProps({
      mtnBlueX: bx, mtnRedX: rx, rainAmount: rain, showLeaves: true, wheelSparks: 0, showTowCable: true,
    });
    camPos = [90 + lerp(9.0, 20.5, p10), lerp(3.8, 4.3, p10), lerp(7.6, 8.6, p10)];
    camAim = [90 + lerp(4.0, 13.5, p10), 2.1, 0];
    fov = 48;

  // ============================================================================
  // SCENE 11 (f 2286..2600 | 76.17-86.67s): REAL WAG-7 PROFILES + GARRY CLOSER (₹50 RET!)
  // ============================================================================
  } else {
    stage = 'yard';
    rain = 0;
    const sweep11 = beat(f, 2286, 2480);
    const gPush = beat(f, 2440, 2530);
    // Crisp continuous hero reveal gliding from WAG-7 bogie & sand hopper along yellow belt -> settling still on Garry!
    camPos = [
      lerp(5.85, 3.85, sweep11) - lerp(0, 1.33, gPush),
      lerp(1.12, 1.32, sweep11) - lerp(0, 0.28, gPush),
      lerp(4.45, 5.45, sweep11) + lerp(0, 0.20, gPush),
    ];
    camAim = [
      lerp(3.95, 2.85, sweep11) - lerp(0, 0.43, gPush),
      lerp(0.95, 1.12, sweep11) - lerp(0, 0.26, gPush),
      lerp(2.05, 2.85, sweep11) + lerp(0, 0.50, gPush),
    ];
    fov = lerp(44, 48, gPush);

    setAnimatedProps({
      signalGreen: true, yardRedX: lerp(-4.5, -1.8, sweep11), yardBlueX: 1.2, showYardPrice: true, rainAmount: 0,
    });

    const gBase = [2.28, 0, 3.74];
    heroAt = gBase;
    const sackGrip = getYardSandSackGripWorld();
    const sIK = worldToActorIK(garryCard, sackGrip, gBase, camPos, 1);
    const tap = gestureArc(f, 2490, 6, 8, 120, [18, -32], sIK, 0.20);
    const turnLens = beat(f, 2520, 2545);
    const gRes = paintActor(garryCard, 'GARRY', t, gBase, camPos, {
      turn: 1,
      expr: 'Deadpan',
      headTilt: clampHeadTilt(lerp(0.06, -0.04, turnLens)),
      look: [lerp(0.65, 0.05, turnLens), 0],
      r: f < 2480 ? [18, -28] : tap.pt,
      l: [-17, -26],
      rPose: f >= 2495 ? 'Pinch' : 'Relaxed',
      rWrist: tap.wrist,
      blinkOverride: deterministicBlink('GARRY', f, true) !== null,
    });
    auditActors.push({ id: 'GARRY', pos: gBase, s: 0.82 });
    if (f >= 2532) {
      activeHandWorld = gRes.handRWorld;
      activeGripWorld = sackGrip;
    }
  }

  renderScene(c, t, camPos, camAim, fov, { stage, rain, fd, ap, bloom, expo, heroAt });
  drawCaptions(f);

  let activeHandPos = null;
  let activeGripTarget = null;
  let contactErrorPx = null;
  if (activeHandWorld && activeGripWorld) {
    activeHandPos = project(...activeHandWorld);
    const baseT = project(...activeGripWorld);
    activeGripTarget = [baseT[0] + perturb, baseT[1]];
    contactErrorPx = Number(contactDist(activeHandPos, activeGripTarget).toFixed(3));
  }

  let overlapHits = 0;
  let auditSummary = null;
  {
    const da = runDepthAudit(auditActors, f);
    overlapHits = da.overlapHits;
    auditSummary = { hits: da.hits.length, pairs: da.pairs.length };
  }

  return {
    f, stage, perturbPx: perturb, activeHandPos, activeGripTarget, contactErrorPx,
    ...measureCamera(), actors:auditActors.length, activeHandWorld, activeGripWorld, overlapHits, auditSummary,
  };
}
