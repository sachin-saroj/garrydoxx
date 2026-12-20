import {
  T, hudCtx, scene, camera, PAVEMENT_Y,
  aimHeroShadow, street, cart,
  vendorAlooBowl, servePlate, activeServePuri, pouringFX,
  macroFoodStage, macroHeroPuri, macroPlate,
  mathDisplay, explodedCost, deskCal, mathPlate, usedPlateStack, counterCash, platePriceTag, prepaidBadge,
  clipboard, pen, passCard, smartphone, newsMic, ctaStand,
  vendor, curious, buyer1, buyer2, friend1, friend2, filmer, reporter, shopkeeper, scooterRider,
  ladleGrip, penGrip, cardGrip, phoneGrip, micGrip, buyer2CardGrip,
  garrySprite, gStool, updateGarry,
  renderFrame, getChallengeOffset, buildGripEvidence, runClearance, measureWorldFocus,
} from './market.js';
import { CAPTIONS } from './modules/captions.js';

const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / Math.max(1e-6, b - a)));
  return u * u * (3 - 2 * u);
};
const lerp = (a, b, u) => a + (b - a) * u;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

function drawCaptionForFrame(f) {
  const cap = CAPTIONS.find((c) => f >= c.sf && f <= c.ef);
  if (!cap) return;
  hudCtx.save();
  hudCtx.font = '900 30px Arial Black, Arial';
  hudCtx.textAlign = 'center';
  hudCtx.textBaseline = 'middle';
  hudCtx.lineJoin = 'round';
  hudCtx.lineWidth = 9;
  hudCtx.strokeStyle = '#14101a';
  hudCtx.strokeText(cap.text, 270, 815);
  hudCtx.fillStyle = cap.hi ? '#ffe45e' : '#ffffff';
  hudCtx.fillText(cap.text, 270, 815);
  hudCtx.restore();
}

function getFeetWorld(actor, t, opts) {
  const res = actor.update(t, opts, camera);
  const fl = res.body.legs[0].end;
  const fr = res.body.legs[1].end;
  const p = actor.root.position;
  return {
    res,
    feet: [
      [p.x + fl[0] * 0.01, p.y + (-fl[1]) * 0.01, p.z],
      [p.x + fr[0] * 0.01, p.y + (-fr[1]) * 0.01, p.z],
    ],
  };
}

function resetStage() {
  macroFoodStage.visible = true;
  cart.grp.visible = true;
  cart.vitGrp.visible = true;
  cart.qrStand.visible = true;
  cart.aFrame.visible = true;
  cart.fasciaMesh.visible = true;
  cart.aFrame.position.set(-1.38, 0, 0.42);
  cart.aFrame.rotation.y = 0.38;
  cart.setDrawerOpen(0);
  cart.counterPlate.visible = true;
  cart.ladleGrp.visible = true;
  cart.ladleGrp.position.set(-0.14, PAVEMENT_Y + 1.12, -0.20);
  cart.ladleGrp.rotation.set(0, 0, -0.22);

  mathDisplay.grp.visible = false;
  explodedCost.grp.visible = false;
  deskCal.grp.visible = false;
  mathPlate.visible = false;
  usedPlateStack.visible = false;
  counterCash.visible = false;
  platePriceTag.visible = false;
  prepaidBadge.visible = false;
  clipboard.grp.visible = false;
  pen.grp.visible = false;
  passCard.grp.visible = false;
  smartphone.grp.visible = false;
  newsMic.grp.visible = false;
  ctaStand.visible = false;
  garrySprite.visible = false;
  gStool.visible = false;
  vendorAlooBowl.visible = true;
  servePlate.visible = false;
  activeServePuri.grp.visible = false;
  pouringFX.update(0, false);

  [ladleGrip, penGrip, cardGrip, phoneGrip, micGrip, buyer2CardGrip].forEach((g) => {
    g.arm.visible = false;
  });

  [vendor, curious, buyer1, buyer2, friend1, friend2, filmer, reporter, shopkeeper].forEach((a) => {
    a.root.visible = false;
    a.root.position.y = PAVEMENT_Y;
  });
  scooterRider.root.visible = true;
}

export function draw(f, offsetPx = 0) {
  const t = f / 30;
  resetStage();

  street.updateTraffic(t);
  scooterRider.update(t, { expr: 'focused', look: [0.4, 0], turn: 1 }, camera);

  let fd = 4.2;
  let ap = 18;
  let worldId = 'cart_front';
  let focalPt = V(0, PAVEMENT_Y + 1.15, 0);
  const contacts = [];
  const feetOut = [];
  const visibleActors = [];

  const useActor = (actor, opts, addFeet = false) => {
    actor.root.visible = true;
    visibleActors.push(actor);
    const out = getFeetWorld(actor, t, opts);
    if (addFeet) feetOut.push(...out.feet);
    return out;
  };

  if (f <= 64) {
    // A01 (0..64): Food Macro -> Tilt up to Vendor pouring emerald pani on opening hook (`vendor.ladle` 12..58)
    worldId = 'counter_prep';
    const liftCam = smooth(0, 64, f);
    aimHeroShadow([-0.06, PAVEMENT_Y + 1.1, -0.22], 2.2);
    camera.fov = lerp(28, 42, liftCam);
    camera.updateProjectionMatrix();
    camera.position.set(
      lerp(0.18, 0.24, liftCam),
      PAVEMENT_Y + lerp(1.24, 1.76, liftCam),
      lerp(0.58, 1.06, liftCam),
    );
    camera.lookAt(lerp(0.02, -0.02, liftCam), PAVEMENT_Y + lerp(1.02, 1.24, liftCam), lerp(0.12, -0.28, liftCam));
    fd = lerp(0.68, 1.48, liftCam);
    ap = lerp(12, 18, liftCam);
    focalPt = V(0.0, PAVEMENT_Y + 1.08, -0.18);

    macroFoodStage.visible = f < 22;
    servePlate.visible = true;
    activeServePuri.grp.visible = true;
    activeServePuri.grp.position.set(0.02, PAVEMENT_Y + 1.03, -0.24);
    activeServePuri.setState(f >= 46 ? 'waterFilled' : f >= 20 ? 'filled' : 'empty');

    const dipU = Math.sin(smooth(12, 34, f) * Math.PI);
    const lPos = V(
      lerp(-0.14, -0.05, smooth(24, 42, f)),
      PAVEMENT_Y + 1.12 - 0.06 * dipU + 0.02 * smooth(34, 46, f),
      lerp(-0.20, -0.25, smooth(24, 42, f)),
    );
    const pourTilt = smooth(40, 48, f) * (1 - smooth(54, 62, f));
    cart.ladleGrp.position.copy(lPos);
    cart.ladleGrp.rotation.set(0.12 * pourTilt, 0.1, -0.18 + 0.56 * pourTilt);
    cart.ladleGrp.updateMatrixWorld(true);
    activeServePuri.grp.position.set(-0.02, PAVEMENT_Y + 1.01, -0.25);
    if (f >= 40 && f <= 58) {
      pouringFX.grp.position.set(lPos.x + 0.012, lPos.y - 0.14, lPos.z);
      pouringFX.update(smooth(40, 58, f), true);
    }

    const reach = smooth(6, 12, f) * (1 - smooth(58, 64, f));
    const lock = f >= 12 && f <= 58;
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    vendor.root.rotation.y = 0.04;
    const { res: vRes } = useActor(vendor, {
      hideArms: [reach > 0.05, false],
      twist: 0.08 * pourTilt,
      expr: f > 46 ? 'proud' : 'focused',
      look: [0.05, -0.35],
      turn: 1,
    }, true);
    if (reach > 0.05) {
      ladleGrip.arm.visible = true;
      const off = getChallengeOffset(cart.ladleSocket, offsetPx);
      const hit = ladleGrip.solve({
        shoulder: vRes.shoulders[0],
        socket: cart.ladleSocket,
        pole: V(-0.18, -1, 0.22),
        close: lock ? 1 : reach,
        offset: off,
      });
      if (lock) contacts.push(buildGripEvidence('vendor.ladle', ladleGrip, hit));
    }
  } else if (f <= 143) {
    // A02 (65..143): Motivated Reveal to ₹99,000 Lifetime Pass A-Frame Board
    worldId = 'cart_front';
    const u = smooth(65, 130, f);
    aimHeroShadow([-0.65, PAVEMENT_Y + 1.0, 0.25], 3.4);
    camera.fov = 44;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.95, -0.78, u), PAVEMENT_Y + lerp(1.56, 1.18, u), lerp(4.15, 2.72, u));
    camera.lookAt(lerp(-0.35, -1.26, u), PAVEMENT_Y + lerp(1.22, 0.86, u), lerp(0.10, 0.42, u));
    fd = lerp(4.15, 2.45, u);
    ap = 16;
    focalPt = V(-1.26, PAVEMENT_Y + 0.86, 0.42);

    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    vendor.root.rotation.y = 0.14;
    useActor(vendor, { expr: 'smug', look: [-0.35, -0.1], turn: 1 });
  } else if (f <= 186) {
    // A03 (144..186): Curious Customer (Neel) Reaction MCU
    worldId = 'cart_front';
    const u = smooth(144, 182, f);
    aimHeroShadow([-0.4, PAVEMENT_Y + 1.1, 0.6], 2.8);
    camera.fov = 38;
    camera.updateProjectionMatrix();
    camera.position.set(-0.22, PAVEMENT_Y + 1.48, lerp(2.58, 2.38, u));
    camera.lookAt(-0.46, PAVEMENT_Y + 1.24, 0.72);
    fd = 1.65;
    ap = 14;
    focalPt = V(-0.34, PAVEMENT_Y + 1.32, 0.98);

    curious.root.position.set(-0.34, PAVEMENT_Y, 0.98);
    curious.root.rotation.y = -0.34;
    useActor(curious, {
      expr: f > 158 ? 'shocked' : 'curious',
      headTilt: -0.08 * smooth(154, 178, f),
      twist: -0.12 * smooth(154, 178, f),
      look: [-0.85, 0.1],
      turn: -1,
    });
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    vendor.root.rotation.y = 0.08;
    useActor(vendor, { expr: 'proud', look: [-0.3, 0], turn: 1 });
  } else if (f <= 239) {
    // B01 (187..239): Agreement Close-Up (`buyer1.pen` grip 192..236) — unobstructed side-3/4 angle
    worldId = 'counter_prep';
    const u = smooth(187, 236, f);
    aimHeroShadow([0.05, PAVEMENT_Y + 1.0, 0.24], 2.0);
    camera.fov = 36;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.36, -0.30, u), PAVEMENT_Y + 1.46, lerp(0.42, 0.36, u));
    camera.lookAt(0.04, PAVEMENT_Y + 0.99, 0.30);
    fd = 0.70;
    ap = 16;
    focalPt = V(0.04, PAVEMENT_Y + 0.98, 0.30);

    cart.counterPlate.visible = false;
    clipboard.grp.visible = true;
    clipboard.grp.position.set(0.04, PAVEMENT_Y + 0.974, 0.30);
    clipboard.redrawPaper(smooth(194, 234, f));
    macroFoodStage.visible = false;

    pen.grp.visible = true;
    const sigWave = Math.sin((f - 192) * 0.45) * 0.012 * smooth(192, 234, f);
    pen.grp.position.set(0.03 + 0.04 * smooth(194, 234, f) + sigWave, PAVEMENT_Y + 1.06, 0.38 + 0.012 * Math.cos((f - 192) * 0.4));
    pen.grp.rotation.set(0.28, 0.1, -0.35);
    pen.grp.updateMatrixWorld(true);

    buyer1.root.position.set(0.14, PAVEMENT_Y, 0.71);
    buyer1.root.rotation.y = Math.PI + 0.22;
    const reachPen = smooth(187, 192, f) * (1 - smooth(236, 239, f));
    const lockPen = f >= 192 && f <= 236;
    const { res: bRes } = useActor(buyer1, {
      hideArms: [reachPen > 0.05, false],
      expr: 'focused',
      look: [-0.3, -0.45],
      turn: -1,
    }, true);
    if (reachPen > 0.05) {
      penGrip.arm.visible = true;
      const off = getChallengeOffset(pen.socket, offsetPx);
      const hit = penGrip.solve({
        shoulder: bRes.shoulders[0],
        socket: pen.socket,
        pole: V(-0.18, -1, -0.25),
        close: lockPen ? 1 : reachPen,
        offset: off,
      });
      if (lockPen) contacts.push(buildGripEvidence('buyer1.pen', penGrip, hit));
    }
  } else if (f <= 287) {
    // B02 (240..287): Pass Handover & Card Inspection (`buyer1.card` pinch 248..285)
    worldId = 'cart_front';
    const u = smooth(240, 285, f);
    aimHeroShadow([-0.15, PAVEMENT_Y + 1.1, 0.65], 2.8);
    camera.fov = 40;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.18, -0.06, u), PAVEMENT_Y + 1.48, lerp(2.74, 2.54, u));
    camera.lookAt(-0.36, PAVEMENT_Y + 1.24, 0.78);
    fd = 1.92;
    ap = 15;
    focalPt = V(-0.56, PAVEMENT_Y + 1.28, 0.96);

    buyer1.root.position.set(-0.62, PAVEMENT_Y, 0.96);
    buyer1.root.rotation.y = 0.38;
    buyer2.root.position.set(0.42, PAVEMENT_Y, 0.98);
    buyer2.root.rotation.y = -0.35;
    useActor(buyer2, { expr: 'delighted', look: [-0.7, 0], turn: -1 });
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    vendor.root.rotation.y = 0.08;
    useActor(vendor, { expr: 'proud', look: [-0.4, 0], turn: 1 });

    passCard.grp.visible = true;
    const lift = smooth(240, 248, f);
    const tilt = Math.sin(smooth(248, 282, f) * Math.PI);
    passCard.grp.position.set(-0.34 + 0.02 * tilt, PAVEMENT_Y + 1.06 + 0.14 * lift, 1.14 + 0.04 * lift);
    passCard.grp.rotation.set(-0.10 + 0.12 * tilt, 0.28 + 0.15 * lift, 0.04);
    passCard.grp.updateMatrixWorld(true);

    const lockCard = f >= 248 && f <= 285;
    const reachCard = smooth(240, 248, f) * (1 - smooth(285, 287, f));
    const { res: b1Res } = useActor(buyer1, {
      hideArms: [false, reachCard > 0.05],
      twist: 0.16 * lift,
      expr: f > 266 ? 'delighted' : 'focused',
      look: [0.55, -0.22 + 0.12 * tilt],
      turn: 1,
    }, true);
    if (reachCard > 0.05) {
      cardGrip.arm.visible = true;
      const off = getChallengeOffset(passCard.socket, offsetPx);
      const hit = cardGrip.solve({
        shoulder: b1Res.shoulders[1],
        socket: passCard.socket,
        pole: V(0.1, -1, -0.35),
        close: lockCard ? 1 : reachCard,
        offset: off,
      });
      if (lockCard) contacts.push(buildGripEvidence('buyer1.card', cardGrip, hit));
    }
  } else if (f <= 366) {
    // B03 (288..366): Public Disbelief ("Sabko laga — bhaiya ka dimaag ghoom gaya!")
    worldId = 'market_wide';
    const u = smooth(288, 366, f);
    aimHeroShadow([-0.4, PAVEMENT_Y + 1.0, 0.2], 7.0);
    camera.fov = 46;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(3.95, 3.35, u), 2.18, lerp(6.35, 5.85, u));
    camera.lookAt(-0.55, 1.32, 0.0);
    fd = 5.95;
    ap = 18;
    focalPt = V(-0.2, PAVEMENT_Y + 1.25, 0.9);

    shopkeeper.root.position.set(-4.55, PAVEMENT_Y + 0.22, -4.18);
    useActor(shopkeeper, { expr: 'curious', look: [0.3, 0], turn: 1 });
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, { expr: 'calm', look: [0.2, 0], turn: 1 });

    curious.root.position.set(-0.52, PAVEMENT_Y, 1.02);
    curious.root.rotation.y = -0.55;
    useActor(curious, { expr: 'shocked', look: [-0.85, 0.1], turn: -1 });

    friend1.root.position.set(0.68, PAVEMENT_Y, 0.98);
    friend1.root.rotation.y = -2.25;
    useActor(friend1, { action: f > 312 ? 'Shrug' : 'Idle', expr: 'doubtful', look: [-0.8, 0.2], turn: -1 });

    friend2.root.position.set(1.52, PAVEMENT_Y, 1.16);
    friend2.root.rotation.y = -2.45;
    useActor(friend2, { expr: f > 326 ? 'annoyed' : 'curious', headTilt: 0.12 * smooth(320, 355, f), look: [-0.7, 0], turn: -1 });
  } else if (f <= 416) {
    // C01 (367..416): Confident Vendor Reveal ("Par yeh pagalpan nahi,")
    worldId = 'cart_front';
    const u = smooth(367, 416, f);
    aimHeroShadow([-0.08, PAVEMENT_Y + 1.2, -0.4], 2.5);
    camera.fov = 38;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.28, 0.08, u), PAVEMENT_Y + 1.48, lerp(2.28, 1.78, u));
    camera.lookAt(-0.08, PAVEMENT_Y + 1.30, -0.48);
    fd = lerp(2.70, 2.20, u);
    ap = 16;
    focalPt = V(-0.08, PAVEMENT_Y + 1.36, -0.69);

    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    vendor.root.rotation.y = 0.08;
    useActor(vendor, { expr: f > 392 ? 'smug' : 'proud', headTilt: 0.06 * smooth(385, 412, f), look: [0.1, 0], turn: 1 });
  } else if (f <= 503) {
    // C02 (417..503): Upfront Payment Confirmation ("prepaid business ka game hai. Pehle paisa,")
    worldId = 'counter_prep';
    const u = smooth(417, 500, f);
    aimHeroShadow([-0.15, PAVEMENT_Y + 1.0, 0.25], 2.2);
    camera.fov = 36;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.42, -0.20, u), PAVEMENT_Y + 1.42, lerp(1.88, 1.66, u));
    camera.lookAt(-0.18, PAVEMENT_Y + 1.08, 0.30);
    fd = 1.45;
    ap = 16;
    focalPt = V(-0.20, PAVEMENT_Y + 1.08, 0.30);

    smartphone.grp.visible = true;
    smartphone.setScreen('upi');
    smartphone.grp.scale.setScalar(1.45); // Upright counter kiosk smartphone display (non-grip)
    smartphone.grp.position.set(-0.34, PAVEMENT_Y + 1.08, 0.32);
    smartphone.grp.rotation.set(-0.18, 0.14, 0);

    counterCash.visible = true;
    counterCash.position.set(-0.04, PAVEMENT_Y + 0.972, 0.32);
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.74);
    useActor(vendor, { expr: 'grin', look: [-0.25, -0.3], turn: 1 });
  } else if (f <= 546) {
    // C03 (504..546): Service Later Match-Cut ("baad mein pani puri!")
    worldId = 'counter_prep';
    const u = smooth(504, 544, f);
    aimHeroShadow([0.05, PAVEMENT_Y + 1.0, 0.3], 2.2);
    camera.fov = 34;
    camera.updateProjectionMatrix();
    camera.position.set(0.06, PAVEMENT_Y + 1.36, lerp(1.52, 1.36, u));
    camera.lookAt(0.02, PAVEMENT_Y + 1.04, 0.32);
    fd = 1.18;
    ap = 16;
    focalPt = V(0.04, PAVEMENT_Y + 1.02, 0.32);

    deskCal.grp.visible = true;
    deskCal.grp.position.set(-0.24, PAVEMENT_Y + 0.966, 0.34);
    deskCal.setYear(2026, 'DAY 1 -> YEAR 1+', false);
    prepaidBadge.visible = true;
    prepaidBadge.position.set(0.0, PAVEMENT_Y + 1.24, 0.20);
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.72);
    useActor(vendor, { expr: 'proud', look: [0.1, -0.3], turn: 1 });
  } else if (f <= 675) {
    // D01 (547..675): Cash In Hand Today vs Future Food Obligations
    worldId = 'cart_front';
    const u = smooth(547, 670, f);
    aimHeroShadow([-0.2, PAVEMENT_Y + 1.0, -0.2], 3.0);
    camera.fov = 42;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-2.08, -1.42, u), PAVEMENT_Y + lerp(1.70, 1.56, u), lerp(-1.82, -1.32, u));
    camera.lookAt(lerp(-0.18, -0.10, u), PAVEMENT_Y + 0.94, -0.24);
    ap = 18;
    focalPt = V(-0.24, PAVEMENT_Y + 0.92, -0.34);

    // Reverse side-3/4 vendor view: cash drawer slides open, vendor counts cash, buyer approaches counter
    cart.setDrawerOpen(smooth(552, 608, f));
    counterCash.visible = true;
    counterCash.position.set(0.02, PAVEMENT_Y + 0.972, -0.34);
    vendor.root.position.set(0.32, PAVEMENT_Y, -0.84);
    vendor.root.rotation.y = lerp(-0.25, -0.45, Math.sin(u * Math.PI));
    useActor(vendor, { expr: f > 610 ? 'smug' : 'grin', twist: 0.14 * Math.sin(u * Math.PI * 2), look: [-0.6, -0.35], turn: -1 });
    const bWalk = smooth(570, 655, f);
    buyer1.root.position.set(lerp(-1.15, -0.48, bWalk), PAVEMENT_Y, 0.98);
    buyer1.root.rotation.y = Math.PI - 0.25;
    useActor(buyer1, { action: bWalk > 0.05 && bWalk < 0.95 ? 'Walk' : 'Idle', expr: 'delighted', look: [0.2, 0], turn: 1 });
  } else if (f <= 727) {
    // D02 (676..727): Pedestrian Walking Past Notices the ₹99,000 Board
    worldId = 'market_wide';
    const u = smooth(676, 725, f);
    aimHeroShadow([-0.4, PAVEMENT_Y + 1.0, 0.5], 5.5);
    camera.fov = 44;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(2.4, 1.35, u), PAVEMENT_Y + 1.54, lerp(4.45, 3.85, u));
    camera.lookAt(lerp(0.6, -0.35, u), PAVEMENT_Y + 1.12, 0.65);
    fd = 3.8;
    ap = 18;
    focalPt = V(lerp(1.9, 0.72, u), PAVEMENT_Y + 1.25, 1.12);

    const walkU = smooth(676, 712, f);
    filmer.root.position.set(lerp(2.05, 0.72, walkU), PAVEMENT_Y, 1.12);
    filmer.root.rotation.y = lerp(-Math.PI / 2, -2.35, smooth(695, 724, f));
    useActor(filmer, {
      action: walkU < 0.95 ? 'Walk' : 'Idle',
      expr: f > 704 ? 'shocked' : 'curious',
      look: [-0.85, 0.05],
      turn: -1,
    });
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, { expr: 'proud', look: [0.3, 0], turn: 1 });
  } else if (f <= 765) {
    // D03 (728..765): Front-3/4 Smartphone Recording (`filmer.phone` pinch 732..764, unobstructed phone & cart)
    worldId = 'market_wide';
    const u = smooth(728, 764, f);
    aimHeroShadow([-0.1, PAVEMENT_Y + 1.1, 0.3], 4.2);
    camera.fov = 44;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.46, -0.34, u), PAVEMENT_Y + 1.48, lerp(2.58, 2.38, u));
    camera.lookAt(0.04, PAVEMENT_Y + 1.16, 0.50);
    ap = 18;
    focalPt = V(0.18, PAVEMENT_Y + 1.10, 0.96);

    filmer.root.position.set(0.46, PAVEMENT_Y, 1.18);
    filmer.root.rotation.y = -2.35;
    smartphone.grp.visible = true;
    smartphone.setScreen('camera');
    smartphone.grp.scale.setScalar(1.0); // Exact unit scale for pinch grip!
    smartphone.grp.position.set(0.18, PAVEMENT_Y + 1.10, 0.96);
    smartphone.grp.rotation.set(-0.08, -0.28, 0.04);
    smartphone.grp.updateMatrixWorld(true);

    const reachPh = smooth(728, 732, f) * (1 - smooth(764, 765, f));
    const lockPh = f >= 732 && f <= 764;
    const { res: fRes } = useActor(filmer, {
      hideArms: [false, reachPh > 0.05],
      expr: 'focused',
      look: [-0.6, -0.1],
      turn: -1,
    }, true);
    if (reachPh > 0.05) {
      phoneGrip.arm.visible = true;
      const off = getChallengeOffset(smartphone.socket, offsetPx);
      const hit = phoneGrip.solve({
        shoulder: fRes.shoulders[1],
        socket: smartphone.socket,
        pole: V(0.15, -1, 0.25),
        close: lockPh ? 1 : reachPh,
        offset: off,
      });
      if (lockPh) contacts.push(buildGripEvidence('filmer.phone', phoneGrip, hit));
    }
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, { expr: 'proud', look: [0.3, 0], turn: 1 });
  } else if (f <= 805) {
    // D04 (766..805): Publicity Buzz — Reporter with Mic + Curious Crowd (`reporter.mic` round 772..802)
    worldId = 'market_wide';
    const u = smooth(766, 804, f);
    aimHeroShadow([-0.4, PAVEMENT_Y + 1.1, 0.5], 5.5);
    camera.fov = 45;
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-1.45, -1.15, u), PAVEMENT_Y + 1.62, lerp(4.65, 4.35, u));
    camera.lookAt(-0.45, PAVEMENT_Y + 1.22, 0.55);
    fd = 3.8;
    ap = 18;
    focalPt = V(-1.05, PAVEMENT_Y + 1.28, 1.05);

    reporter.root.position.set(-1.12, PAVEMENT_Y, 1.08);
    reporter.root.rotation.y = 0.45;
    newsMic.grp.visible = true;
    newsMic.grp.scale.setScalar(1.0);
    newsMic.grp.position.set(-0.91, PAVEMENT_Y + 1.22, 1.18);
    newsMic.grp.rotation.set(0.22, 0, -0.24);
    newsMic.grp.updateMatrixWorld(true);

    const reachMic = smooth(766, 772, f) * (1 - smooth(802, 805, f));
    const lockMic = f >= 772 && f <= 802;
    const { res: rRes } = useActor(reporter, {
      hideArms: [reachMic > 0.05, false],
      expr: 'excited',
      look: [0.5, 0],
      turn: 1,
    }, true);
    if (reachMic > 0.05) {
      micGrip.arm.visible = true;
      const off = getChallengeOffset(newsMic.socket, offsetPx);
      const hit = micGrip.solve({
        shoulder: rRes.shoulders[0],
        socket: newsMic.socket,
        pole: V(-0.18, -1, 0.25),
        close: lockMic ? 1 : reachMic,
        offset: off,
      });
      if (lockMic) contacts.push(buildGripEvidence('reporter.mic', micGrip, hit));
    }

    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, { expr: 'grin', look: [-0.4, 0], turn: 1 });
    curious.root.position.set(0.55, PAVEMENT_Y, 1.04);
    curious.root.rotation.y = -2.2;
    useActor(curious, { expr: 'curious', look: [-0.8, 0.1], turn: -1 });
    friend1.root.position.set(1.38, PAVEMENT_Y, 1.12);
    friend1.root.rotation.y = -2.4;
    useActor(friend1, { expr: 'delighted', look: [-0.8, 0.1], turn: -1 });
  } else if (f <= 985) {
    // E01-E04 (806..985): Dedicated 9-Year Calculation Stage (No stall ad clutter!)
    worldId = 'counter_prep';
    aimHeroShadow([0, PAVEMENT_Y + 1.25, 0.22], 2.2);
    cart.vitGrp.visible = false;
    cart.qrStand.visible = false;
    cart.aFrame.visible = false;
    cart.fasciaMesh.visible = false;
    macroFoodStage.visible = false;
    vendorAlooBowl.visible = false;

    mathDisplay.grp.visible = true;
    mathDisplay.grp.scale.setScalar(0.86);
    mathDisplay.grp.position.set(0, PAVEMENT_Y + 1.44, 0.16);
    mathPlate.visible = true;
    mathPlate.position.set(0.24, PAVEMENT_Y + 0.966, 0.36);
    platePriceTag.visible = true;
    platePriceTag.position.set(0.24, PAVEMENT_Y + 1.02, 0.52);

    deskCal.grp.visible = true;
    deskCal.grp.scale.setScalar(0.92);
    deskCal.grp.position.set(-0.26, PAVEMENT_Y + 0.966, 0.36);

    if (f < 878) {
      // E01: Plate ₹30 + formula top (sharp focus on plate -> slate)
      const u = smooth(806, 875, f);
      camera.fov = lerp(34, 42, u);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(0.24, 0.0, u), PAVEMENT_Y + lerp(1.24, 1.38, u), lerp(1.38, 2.65, u));
      camera.lookAt(lerp(0.20, 0.0, u), PAVEMENT_Y + lerp(1.02, 1.28, u), lerp(0.36, 0.22, u));
      mathDisplay.drawStage(0);
      deskCal.setYear(2026, 'DAY 1', false);
      focalPt = V(lerp(0.22, 0.0, u), PAVEMENT_Y + lerp(1.02, 1.28, u), lerp(0.36, 0.22, u));
    } else if (f < 925) {
      // E02: = 3,300 DAYS with animated year climb 2027 -> 2030
      const u = smooth(878, 924, f);
      const yr = Math.round(lerp(2027, 2030, u));
      camera.fov = lerp(43, 41, u);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(0.0, -0.10, u), PAVEMENT_Y + 1.38, lerp(2.84, 2.62, u));
      camera.lookAt(lerp(0.0, -0.04, u), PAVEMENT_Y + 1.28, 0.22);
      mathDisplay.drawStage(1);
      deskCal.setYear(yr, `DAY ${Math.round(lerp(365, 1460, u))}`, false);
      focalPt = V(0.0, PAVEMENT_Y + 1.28, 0.22);
    } else {
      // E03-E04: Calendar spins 2031 -> 2035 & reveals 9 YEARS
      const u = smooth(925, 976, f);
      const yr = Math.round(lerp(2031, 2035, u));
      const days = Math.round(lerp(1825, 3300, u));
      camera.fov = lerp(41, 43, u);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.10, 0.0, u), PAVEMENT_Y + 1.38, lerp(2.62, 2.86, u));
      camera.lookAt(0.0, PAVEMENT_Y + 1.28, 0.22);
      mathDisplay.drawStage(2);
      deskCal.setYear(yr, yr >= 2035 ? 'YEAR 9 • DAY 3,300' : `DAY ${days}`, yr >= 2035);
      focalPt = V(0.0, PAVEMENT_Y + 1.28, 0.22);
    }
    ap = 18;
  } else if (f <= 1100) {
    // F01-F02 (986..1100): Stomach Limit Comedy ("Aur unlimited ki ek hi limit hai — insaan ka pet.")
    worldId = 'cart_front';
    const u = smooth(986, 1096, f);
    aimHeroShadow([0.2, PAVEMENT_Y + 1.1, 0.3], 3.0);
    camera.fov = lerp(42, 37, u);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.28, 0.14, u), PAVEMENT_Y + lerp(1.52, 1.44, u), lerp(2.96, 2.38, u));
    camera.lookAt(lerp(0.28, 0.42, u), PAVEMENT_Y + 1.20, 0.44);
    ap = 16;
    focalPt = V(0.58, PAVEMENT_Y + 1.26, 0.94);

    // Plates stack visibly (`1 -> 2 -> 3`) during enthusiastic eating before stomach limit stops Chirag
    usedPlateStack.visible = true;
    usedPlateStack.position.set(0.28, PAVEMENT_Y + 0.966, 0.34);
    usedPlateStack.children.forEach((p, idx) => { p.visible = idx === 0 || (idx === 1 && f >= 1008) || (idx === 2 && f >= 1028); });

    const tired = smooth(1044, 1085, f);
    const eatBounce = f < 1042 ? Math.sin(f * 0.25) * 0.08 : 0;
    buyer2.root.position.set(0.58, PAVEMENT_Y, 0.94);
    buyer2.root.rotation.y = -2.35;
    useActor(buyer2, {
      action: f >= 1047 ? 'Shrug' : 'Idle',
      expr: f >= 1052 ? 'annoyed' : 'delighted',
      twist: eatBounce - 0.18 * tired,
      headTilt: eatBounce * 0.5 - 0.16 * tired,
      look: [-0.85, 0.1],
      turn: -1,
    });
    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, { expr: f >= 1052 ? 'smug' : 'proud', twist: 0.12 * smooth(1010, 1050, f), look: [0.4, 0], turn: 1 });
  } else if (f <= 1244) {
    // G01-G03 (1101..1244): Plate ₹30 vs <₹15 Cost Exploded View & Low Risk
    if (f < 1202) {
      worldId = 'counter_prep';
      aimHeroShadow([0.0, PAVEMENT_Y + 1.1, 0.25], 2.0);
      cart.vitGrp.visible = false;
      cart.aFrame.visible = false;
      macroFoodStage.visible = false;
      mathPlate.visible = true;
      mathPlate.position.set(0.18, PAVEMENT_Y + 0.966, 0.34);
      platePriceTag.visible = true;
      platePriceTag.position.set(0.18, PAVEMENT_Y + 1.02, 0.50);

      const expU = f < 1135 ? 0 : smooth(1135, 1172, f) * (1 - smooth(1188, 1201, f));
      explodedCost.grp.visible = true;
      explodedCost.grp.position.set(-0.20, PAVEMENT_Y + 0.966, 0.16);
      explodedCost.updateExploded(expU);

      camera.fov = 38;
      camera.updateProjectionMatrix();
      const zoomU = smooth(1101, 1185, f);
      camera.position.set(lerp(0.18, 0.02, zoomU), PAVEMENT_Y + 1.38, lerp(1.70, 2.24, zoomU));
      camera.lookAt(lerp(0.14, 0.02, zoomU), PAVEMENT_Y + lerp(1.02, 1.15, zoomU), 0.28);
      fd = 1.65;
      ap = 16;
      focalPt = V(0.0, PAVEMENT_Y + 1.12, 0.26);
    } else {
      // G03 (1202..1244): Low-risk vendor beside cash + counter gear
      worldId = 'cart_front';
      aimHeroShadow([-0.08, PAVEMENT_Y + 1.1, 0.0], 2.8);
      cart.setDrawerOpen(0.75);
      counterCash.visible = true;
      counterCash.position.set(-0.34, PAVEMENT_Y + 0.972, 0.28);
      camera.fov = 42;
      camera.updateProjectionMatrix();
      camera.position.set(0.75, PAVEMENT_Y + 1.48, 3.15);
      camera.lookAt(-0.10, PAVEMENT_Y + 1.18, 0.05);
      fd = 3.2;
      ap = 16;
      focalPt = V(-0.08, PAVEMENT_Y + 1.24, -0.82);
      vendor.root.position.set(-0.08, PAVEMENT_Y, -0.82);
      useActor(vendor, { expr: 'smug', look: [0.25, -0.15], turn: 1 });
    }
  } else if (f <= 1417) {
    // H01-H02 (1245..1417): Pass Holder Brings Friends Who Pay Full Price (`buyer2.card` 1338..1412)
    if (f < 1334) {
      // H01: Friends walking up along sidewalk
      worldId = 'market_wide';
      const u = smooth(1245, 1332, f);
      aimHeroShadow([0.6, PAVEMENT_Y + 1.0, 0.6], 5.5);
      camera.fov = 44;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(3.2, 2.0, u), PAVEMENT_Y + 1.64, lerp(4.8, 4.1, u));
      camera.lookAt(lerp(1.4, 0.25, u), PAVEMENT_Y + 1.18, 0.65);
      fd = 4.2;
      ap = 18;
      focalPt = V(lerp(1.9, 0.65, u), PAVEMENT_Y + 1.25, 1.02);

      buyer2.root.position.set(lerp(1.85, 0.56, u), PAVEMENT_Y, 0.96);
      buyer2.root.rotation.y = -1.75;
      friend1.root.position.set(lerp(2.55, 1.22, u), PAVEMENT_Y, 1.06);
      friend1.root.rotation.y = -1.75;
      friend2.root.position.set(lerp(3.25, 1.88, u), PAVEMENT_Y, 1.14);
      friend2.root.rotation.y = -1.85;
      [buyer2, friend1, friend2].forEach((a) => useActor(a, { action: 'Walk', expr: 'delighted', look: [-0.8, 0], turn: -1 }));
      vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
      useActor(vendor, { expr: 'grin', look: [0.4, 0], turn: 1 });
    } else {
      // H02: Chirag presents gold pass card while paying friends scan QR (`₹30`)
      worldId = 'cart_front';
      const u = smooth(1334, 1414, f);
      aimHeroShadow([0.2, PAVEMENT_Y + 1.1, 0.6], 3.4);
      camera.fov = 42;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.12, 0.04, u), PAVEMENT_Y + 1.48, lerp(3.15, 2.95, u));
      camera.lookAt(0.18, PAVEMENT_Y + 1.22, 0.65);
      fd = 2.4;
      ap = 16;
      focalPt = V(-0.18, PAVEMENT_Y + 1.25, 0.98);

      buyer2.root.position.set(-0.28, PAVEMENT_Y, 0.98);
      buyer2.root.rotation.y = 0.25;
      friend1.root.position.set(0.62, PAVEMENT_Y, 1.02);
      friend1.root.rotation.y = -2.35;
      friend2.root.position.set(1.28, PAVEMENT_Y, 1.08);
      friend2.root.rotation.y = -2.45;
      useActor(friend1, { expr: 'delighted', look: [-0.6, 0], turn: -1 });
      useActor(friend2, { expr: 'curious', look: [-0.7, 0], turn: -1 });
      vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
      useActor(vendor, { expr: 'grin', look: [0.2, 0], turn: 1 });

      passCard.grp.visible = true;
      const lift = smooth(1334, 1338, f);
      passCard.grp.position.set(0.02, PAVEMENT_Y + 1.10 + 0.12 * lift, 1.14);
      passCard.grp.rotation.set(-0.08, 0.28, 0.04);
      passCard.grp.updateMatrixWorld(true);

      const lockC2 = f >= 1338 && f <= 1412;
      const reachC2 = smooth(1334, 1338, f) * (1 - smooth(1412, 1417, f));
      const { res: b2Res } = useActor(buyer2, {
        hideArms: [false, reachC2 > 0.05],
        twist: 0.15 * lift,
        expr: 'proud',
        look: [0.45, -0.15],
        turn: 1,
      }, true);
      if (reachC2 > 0.05) {
        buyer2CardGrip.arm.visible = true;
        const off = getChallengeOffset(passCard.socket, offsetPx);
        const hit = buyer2CardGrip.solve({
          shoulder: b2Res.shoulders[1],
          socket: passCard.socket,
          pole: V(0.1, -1, -0.35),
          close: lockC2 ? 1 : reachC2,
          offset: off,
        });
        if (lockC2) contacts.push(buildGripEvidence('buyer2.card', buyer2CardGrip, hit));
      }
    }
  } else if (f <= 1597) {
    // I01-I02 (1418..1597): Inflation Strategy & Prepaid Business Model Hero Reveal (Camera inside sidewalk z <= 2.95)
    worldId = 'cart_front';
    const u = smooth(1418, 1594, f);
    aimHeroShadow([-0.15, PAVEMENT_Y + 1.1, 0.1], 3.2);
    camera.fov = lerp(42, 38, u);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.96, 0.28, u), PAVEMENT_Y + lerp(1.50, 1.44, u), lerp(2.85, 2.38, u));
    camera.lookAt(lerp(-0.32, -0.06, u), PAVEMENT_Y + 1.16, 0.18);
    ap = 16;
    focalPt = V(-0.08, PAVEMENT_Y + 1.18, 0.15);

    deskCal.grp.visible = true;
    deskCal.grp.position.set(-0.36, PAVEMENT_Y + 0.966, 0.34);
    const yr = Math.round(lerp(2026, 2035, smooth(1420, 1520, f)));
    deskCal.setYear(yr, yr >= 2033 ? 'INFLATION HEDGE' : 'PRICE LOCK', yr >= 2033);
    prepaidBadge.visible = f >= 1522;
    prepaidBadge.position.set(-0.04, PAVEMENT_Y + 1.07, 0.42);
    counterCash.visible = true;
    counterCash.position.set(0.28, PAVEMENT_Y + 0.972, 0.30);

    vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
    useActor(vendor, {
      expr: f >= 1530 ? 'proud' : 'focused',
      twist: 0.16 * Math.sin(u * Math.PI * 1.5),
      headTilt: 0.06 * Math.sin(u * Math.PI * 2),
      look: [lerp(-0.3, 0.3, u), 0],
      turn: 1,
    });
  } else {
    // J01-J02 (1598..1761): Final CTA Dilemma + Seamless Loop Return to Food Macro
    worldId = 'cart_front';
    aimHeroShadow([-0.22, PAVEMENT_Y + 1.1, 0.25], 3.6);
    cart.aFrame.position.set(-0.92, 0, 0.44);
    cart.aFrame.rotation.y = 0.22;
    ctaStand.visible = true;
    ctaStand.position.set(0.08, PAVEMENT_Y + 1.055, 0.42);

    if (f < 1696) {
      // J01: Garry + Curious Customer + Vendor + ₹99k Board with active motivated push
      const u = smooth(1598, 1694, f);
      camera.fov = lerp(44, 41, u);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.32, -0.10, u), PAVEMENT_Y + lerp(1.58, 1.48, u), lerp(5.48, 4.35, u));
      camera.lookAt(lerp(-0.24, -0.16, u), PAVEMENT_Y + 1.22, 0.22);
      ap = 16;
      focalPt = V(-0.1, PAVEMENT_Y + 1.2, 0.3);

      garrySprite.visible = true;
      gStool.visible = true;
      updateGarry({ expr: f > 1645 ? 'Doubtful' : 'Deadpan', look: [lerp(0.5, 0.9, u), -0.15] });

      vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
      useActor(vendor, { expr: 'grin', twist: 0.10 * Math.sin(u * Math.PI * 2), look: [0.25, 0], turn: 1 });
      curious.root.position.set(0.54, PAVEMENT_Y, 0.96);
      curious.root.rotation.y = lerp(-2.35, -2.15, Math.sin(u * Math.PI));
      useActor(curious, { expr: f > 1650 ? 'curious' : 'doubtful', headTilt: 0.10 * Math.sin(u * Math.PI * 2), look: [-0.85, 0.35], turn: -1 });
    } else {
      // J02: Smooth final push onto crispy golden-wheat macro puri matching Shot A01 loop cleanly!
      const u = smooth(1696, 1756, f);
      camera.fov = lerp(42, 26, u);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.04, 0.08, u), PAVEMENT_Y + lerp(1.42, 1.15, u), lerp(3.15, 0.60, u));
      camera.lookAt(lerp(0.0, 0.07, u), PAVEMENT_Y + lerp(1.06, 0.992, u), lerp(0.32, 0.25, u));
      ap = lerp(15, 11, u);
      focalPt = V(0.07, PAVEMENT_Y + 0.992, 0.25);

      ctaStand.position.set(-0.28, PAVEMENT_Y + 1.055, 0.34);
      vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);
      useActor(vendor, { expr: 'grin', look: [0.15, -0.2], turn: 1 });
    }
  }

  const world = measureWorldFocus(worldId, focalPt);
  renderFrame({ fd: world.focus, ap });
  drawCaptionForFrame(f);

  const probeRes = runClearance(visibleActors);
  return {
    f,
    world,
    ...probeRes,
    feet: feetOut,
    contacts,
    contactErrorPx: contacts.length ? Math.max(...contacts.map((c) => c.px)) : 0,
  };
}
