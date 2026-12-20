import * as T from './vendor/three.module.js';
import { c as hudCtx } from './cast.js';
import {
  createSkyDome, LightPost, createContactPool, drawGarry,
} from './lib/ink2-index.js';
import { createActor3D } from './lib/volume.js';
import { createGrip, challengeOffset } from './lib/grip3d.js';
import { probe as clearanceProbe } from './lib/clearance.js';
import {
  loadPBRSet, makePBRMaterial, installOutdoorEnvironment, makeCanvasTex,
} from './modules/pbr_textures.js';
import {
  buildPaniPuri, buildAlooChanaCluster, buildServingPlate,
  buildPouringLiquidFX, buildDedicatedMathDisplay, buildExplodedPuriBreakdown, getStainlessMaterial,
} from './modules/hero_food.js';
import { buildPaniPuriCart } from './modules/hero_cart.js';
import {
  buildAgreementClipboard, buildBallpointPen, buildLifetimePassCard,
  buildSmartphone, buildDeskCalendar, buildReporterMic, buildCashBundle,
} from './modules/hero_props.js';
import { buildNagpurStreet } from './modules/nagpur_street.js';

const LOGICAL_W = 540;
const LOGICAL_H = 960;

export const renderer = new T.WebGLRenderer({
  antialias: false,
  preserveDrawingBuffer: true,
  alpha: true,
});
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

export const scene = new T.Scene();
scene.background = new T.Color(0xc2ddf8);
scene.fog = new T.FogExp2(0xd2e4f6, 0.0075);

export const camera = new T.PerspectiveCamera(42, LOGICAL_W / LOGICAL_H, 0.04, 140);
camera.position.set(0.4, 1.6, 3.8);

// 1. Sky Dome + Controlled Outdoor IBL + Crisp Morning Directional Sunlight (Selected Setup A)
const sky = createSkyDome({
  zen: '#2560d0',
  hor: '#dbeaff',
  sun: [-0.55, 0.56, 0.62],
  sunCol: '#FFF4DC',
  belly: '#8aa0be',
  cover: 0.34,
  base: 1.32,
  thick: 1.10,
}, 82);
scene.add(sky);

installOutdoorEnvironment(renderer, scene, {
  skyTop: '#2a64cc',
  skyMid: '#8ec0f2',
  horizon: '#f7e6cb',
  ground: '#433830',
  intensity: 0.24,
});

const hemi = new T.HemisphereLight(0xd8ebff, 0x54483d, 0.46);
scene.add(hemi);

const sun = new T.DirectionalLight(0xfff3db, 2.85);
sun.position.set(-9, 13, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.008;
sun.shadow.bias = -0.00018;
Object.assign(sun.shadow.camera, {
  left: -2.8, right: 2.8, top: 2.8, bottom: -2.8, near: 1.5, far: 36,
});
scene.add(sun, sun.target);

const fillDir = new T.DirectionalLight(0xc4dbf8, 0.36);
fillDir.position.set(11, 7.5, 9);
scene.add(fillDir);

const rimDir = new T.DirectionalLight(0xffe6bd, 0.42);
rimDir.position.set(6, 5.5, -9);
scene.add(rimDir);

const canopyLight = new T.PointLight(0xffdfb0, 0.42, 3.6, 1.8);
canopyLight.position.set(0, 2.16, 0.0);
scene.add(canopyLight);

export function aimHeroShadow(focus = [0, 1.0, 0], half = 3.2) {
  sun.target.position.set(focus[0], focus[1], focus[2]);
  sun.position.set(focus[0] - 9, focus[1] + 13, focus[2] + 10);
  Object.assign(sun.shadow.camera, {
    left: -half, right: half, top: half, bottom: -half, near: 1.5, far: 36,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.updateMatrixWorld();
}

// 2. Load Verified Poly Haven 1k CC0 Texture Sets
const [asphalt, paver, brick, stone, walnut, crepe] = await Promise.all([
  loadPBRSet('asphalt_02', 16, 3),
  loadPBRSet('red_sandstone_pavement', 18, 2),
  loadPBRSet('medieval_blocks_02', 2.4, 2.2),
  loadPBRSet('large_sandstone_blocks_01', 2, 2),
  loadPBRSet('american_walnut_veneer', 1, 1),
  loadPBRSet('crepe_satin', 2, 2),
]);
const texSets = { asphalt, paver, brick, stone, walnut, crepe };

// 3. Build Connected Nagpur Street + Centerpiece Pani Puri Cart
export const PAVEMENT_Y = 0.16;
export const street = await buildNagpurStreet(texSets);
scene.add(street.grp);

export const cart = await buildPaniPuriCart(texSets);
cart.grp.position.set(0, PAVEMENT_Y, 0);
scene.add(cart.grp);

// Move cart ladle to world root so grip3d unit-scale constraint holds cleanly during animation
cart.grp.remove(cart.ladleGrp);
scene.add(cart.ladleGrp);
cart.ladleGrp.position.set(-0.14, PAVEMENT_Y + 1.12, -0.20);

const steelMat = getStainlessMaterial();

// Vendor-side Aloo Bowl & Spoon + Serving Plate for counter choreography
export const vendorAlooBowl = new T.Group();
vendorAlooBowl.position.set(-0.28, PAVEMENT_Y + 0.966, -0.28);
const vBowlMesh = new T.Mesh(new T.CylinderGeometry(0.088, 0.068, 0.056, 22), steelMat);
vBowlMesh.position.y = 0.028;
vBowlMesh.castShadow = vBowlMesh.receiveShadow = true;
const vBowlShadow = createContactPool(0.095, 0.45, '#120e12');
vBowlShadow.position.y = 0.002;
vendorAlooBowl.add(vBowlMesh, vBowlShadow);
for (let i = 0; i < 4; i++) {
  const cl = buildAlooChanaCluster(1.55, i + 11);
  cl.position.set(Math.cos(i * 1.6) * 0.025, 0.050, Math.sin(i * 1.6) * 0.025);
  vendorAlooBowl.add(cl);
}
scene.add(vendorAlooBowl);

export const servePlate = buildServingPlate({ withPuris: true, puriCount: 2, seed: 19, withPlateShadow: true });
servePlate.position.set(0.16, PAVEMENT_Y + 0.966, -0.28);
servePlate.userData.noCollisionObstacle = true;
scene.add(servePlate);

export const activeServePuri = buildPaniPuri('empty', 8, 0.0265);
activeServePuri.grp.userData.noCollisionObstacle = true;
activeServePuri.grp.visible = false;
scene.add(activeServePuri.grp);

export const pouringFX = buildPouringLiquidFX();
pouringFX.grp.userData.noCollisionObstacle = true;
scene.add(pouringFX.grp);

// 4. Dedicated Macro, Educational, Business & Story Props
export const macroFoodStage = new T.Group();
macroFoodStage.position.set(0.08, PAVEMENT_Y + 0.966, 0.24);
scene.add(macroFoodStage);

export const macroPlate = buildServingPlate({ withPuris: true, puriCount: 6, seed: 7 });
macroFoodStage.add(macroPlate);

export const macroHeroPuri = buildPaniPuri('served', 11, 0.036);
macroHeroPuri.grp.position.set(-0.145, 0.034, 0.068);
const macroHeroPool = createContactPool(0.038, 0.48, '#18100a');
macroHeroPool.position.set(-0.145, 0.002, 0.068);
macroFoodStage.add(macroHeroPuri.grp, macroHeroPool);

export const macroEmptyPuri = buildPaniPuri('empty', 19, 0.031);
macroEmptyPuri.grp.position.set(0.145, 0.028, 0.058);
const macroEmptyPool = createContactPool(0.032, 0.44, '#18100a');
macroEmptyPool.position.set(0.145, 0.002, 0.058);
macroFoodStage.add(macroEmptyPuri.grp, macroEmptyPool);

// Nine-Year Math Board, Desk Calendar, ₹30 Plate, Exploded Ingredient Cost Breakdown
export const mathDisplay = buildDedicatedMathDisplay(walnut);
mathDisplay.grp.position.set(0, PAVEMENT_Y + 1.44, 0.16);
mathDisplay.grp.visible = false;
scene.add(mathDisplay.grp);

export const explodedCost = buildExplodedPuriBreakdown();
explodedCost.grp.position.set(-0.08, PAVEMENT_Y + 0.966, 0.24);
explodedCost.grp.visible = false;
scene.add(explodedCost.grp);

export const deskCal = buildDeskCalendar(walnut);
deskCal.grp.position.set(-0.26, PAVEMENT_Y + 0.966, 0.36);
deskCal.grp.visible = false;
scene.add(deskCal.grp);

export const mathPlate = buildServingPlate({ withPuris: true, puriCount: 6, seed: 41 });
mathPlate.position.set(0.24, PAVEMENT_Y + 0.966, 0.36);
mathPlate.visible = false;
scene.add(mathPlate);

// Empty stacked plates for Sequence F comedy ("insaan ka pet")
export const usedPlateStack = new T.Group();
for (let i = 0; i < 3; i++) {
  const ep = buildServingPlate({ withPuris: false, puriCount: 0, seed: i + 1, withPlateShadow: i === 0 });
  ep.position.set(0.015 * Math.sin(i * 2), i * 0.016, 0.008 * Math.cos(i * 2));
  usedPlateStack.add(ep);
}
usedPlateStack.position.set(-0.20, PAVEMENT_Y + 0.966, 0.34);
usedPlateStack.userData.noCollisionObstacle = true;
usedPlateStack.visible = false;
scene.add(usedPlateStack);

// Countertop Cash Stack + UPI Display Plaque for Cash-Flow Beats C02 / D01 / G03
export const counterCash = buildCashBundle();
counterCash.position.set(-0.32, PAVEMENT_Y + 0.972, 0.28);
counterCash.rotation.y = 0.22;
counterCash.userData.noCollisionObstacle = true;
counterCash.visible = false;
scene.add(counterCash);

const makePlaque = (w, h, bg, border, line1, line2, l1Col = '#ffe568', l2Col = '#e6eef4') => {
  const tx = makeCanvasTex(512, 192, (g, cw, ch) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = border;
    g.lineWidth = 8;
    g.strokeRect(6, 6, cw - 12, ch - 12);
    g.textAlign = 'center';
    g.fillStyle = l1Col;
    g.font = '900 44px Arial Black, Arial';
    g.fillText(line1, cw / 2, line2 ? 84 : 114);
    if (line2) {
      g.fillStyle = l2Col;
      g.font = 'bold 28px Arial';
      g.fillText(line2, cw / 2, 144);
    }
  });
  const m = new T.Mesh(
    new T.BoxGeometry(w, h, 0.014),
    [
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5 }),
      new T.MeshStandardMaterial({ map: tx, roughness: 0.55 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5 }),
    ],
  );
  m.castShadow = true;
  m.userData.noCollisionObstacle = true;
  m.visible = false;
  scene.add(m);
  return m;
};

export const platePriceTag = makePlaque(0.28, 0.095, '#182420', '#ffd558', '1 PLATE = ₹30', null);
platePriceTag.position.set(0.24, PAVEMENT_Y + 1.02, 0.52);
platePriceTag.rotation.x = -0.35;

export const prepaidBadge = makePlaque(0.46, 0.16, '#14202b', '#ffd558', 'PREPAID MODEL', 'PAY NOW  ->  SERVE OVER TIME', '#ffdf4d', '#9be8b8');
prepaidBadge.position.set(-0.04, PAVEMENT_Y + 1.06, 0.42);

// Clipboard, Ballpoint Pen, Gold Pass Card, Smartphone, News Mic (all noCollisionObstacle for clean holds)
export const clipboard = buildAgreementClipboard(walnut);
clipboard.grp.position.set(0.06, PAVEMENT_Y + 0.974, 0.24);
clipboard.grp.rotation.x = -Math.PI / 2;
clipboard.grp.userData.noCollisionObstacle = true;
clipboard.grp.visible = false;
scene.add(clipboard.grp);

export const pen = buildBallpointPen();
pen.grp.userData.noCollisionObstacle = true;
pen.grp.visible = false;
scene.add(pen.grp);

export const passCard = buildLifetimePassCard();
passCard.grp.userData.noCollisionObstacle = true;
passCard.grp.visible = false;
scene.add(passCard.grp);

export const smartphone = buildSmartphone();
smartphone.grp.userData.noCollisionObstacle = true;
smartphone.grp.visible = false;
scene.add(smartphone.grp);

export const newsMic = buildReporterMic();
newsMic.grp.userData.noCollisionObstacle = true;
newsMic.grp.visible = false;
scene.add(newsMic.grp);

// Diegetic CTA badge (`HAAN / NAHI`)
const ctaTex = makeCanvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#181e29';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffd558';
  g.lineWidth = 8;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.textAlign = 'center';
  g.fillStyle = '#ffe57a';
  g.font = 'bold 28px Arial';
  g.fillText('₹99,000 LIFETIME PANI PURI?', w / 2, 66);
  g.fillStyle = '#1d8c52';
  g.fillRect(46, 108, 186, 98);
  g.fillStyle = '#c4322d';
  g.fillRect(280, 108, 186, 98);
  g.fillStyle = '#ffffff';
  g.font = '900 44px Arial Black, Arial';
  g.fillText('HAAN', 139, 172);
  g.fillText('NAHI', 373, 172);
});
export const ctaStand = new T.Mesh(
  new T.BoxGeometry(0.30, 0.15, 0.014),
  [
    new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.45 }),
    new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.45 }),
    new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.45 }),
    new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.45 }),
    new T.MeshStandardMaterial({ map: ctaTex, roughness: 0.45 }),
    new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.45 }),
  ],
);
ctaStand.position.set(0.08, PAVEMENT_Y + 1.055, 0.42);
ctaStand.rotation.y = 0.08;
ctaStand.castShadow = true;
ctaStand.visible = false;
scene.add(ctaStand);

// 5. Full GD01-GD54 Ensemble Cast + Ground Contact Pools
function addVendorApron(actor) {
  const apronMat = makePBRMaterial(crepe, { color: 0xf4ecd4, roughness: 0.88, normalScale: 0.45 });
  const trimMat = new T.MeshStandardMaterial({ color: 0xc2332c, roughness: 0.85 });
  const front = new T.Mesh(new T.CylinderGeometry(0.195, 0.215, 0.42, 20, 1, true, -0.75, 1.5), apronMat);
  front.position.set(0, 0.20, 0.01);
  front.castShadow = true;
  const pocket = new T.Mesh(new T.BoxGeometry(0.16, 0.11, 0.025), trimMat);
  pocket.position.set(0, 0.16, 0.198);
  const strapL = new T.Mesh(new T.BoxGeometry(0.026, 0.22, 0.02), trimMat);
  strapL.position.set(-0.085, 0.44, 0.13);
  strapL.rotation.x = -0.32;
  const strapR = strapL.clone();
  strapR.position.x = 0.085;
  actor.chest.add(front, pocket, strapL, strapR);
}

export const vendor = createActor3D(T, scene, 'GD02');     // Mohan - Pani Puri Vendor
addVendorApron(vendor);
vendor.root.position.set(-0.08, PAVEMENT_Y, -0.69);

export const curious = createActor3D(T, scene, 'GD48');    // Neel - Curious Customer
curious.root.position.set(-0.38, PAVEMENT_Y, 0.98);

export const buyer1 = createActor3D(T, scene, 'GD46');     // Asha - Pass Buyer #1
buyer1.root.position.set(-0.62, PAVEMENT_Y, 0.96);

export const buyer2 = createActor3D(T, scene, 'GD37');     // Chirag - Foodie Pass Buyer #2
buyer2.root.position.set(0.68, PAVEMENT_Y, 0.98);

export const friend1 = createActor3D(T, scene, 'GD13');    // Rafiq - Paying Friend #1
friend1.root.position.set(1.36, PAVEMENT_Y, 1.06);

export const friend2 = createActor3D(T, scene, 'GD03');    // Saira - Paying Friend #2
friend2.root.position.set(2.04, PAVEMENT_Y, 1.10);

export const filmer = createActor3D(T, scene, 'GD24');     // Rohan - Street Filmer
filmer.root.position.set(1.18, PAVEMENT_Y, 1.16);

export const reporter = createActor3D(T, scene, 'GD25');   // Anu - Field Reporter
reporter.root.position.set(-1.72, PAVEMENT_Y, 1.14);

export const shopkeeper = createActor3D(T, scene, 'GD01'); // Ila - Interior Shopkeeper
shopkeeper.root.position.set(-4.55, PAVEMENT_Y + 0.22, -4.18);

export const scooterRider = createActor3D(T, scene, 'GD06'); // Ravi - Helmeted Scooter Rider
scooterRider.root.position.set(0.15, 0.12, 0);
scooterRider.root.rotation.y = -Math.PI / 2;
street.movingScooter.add(scooterRider.root);

export const castActors = [vendor, curious, buyer1, buyer2, friend1, friend2, filmer, reporter, shopkeeper];
castActors.forEach((a) => {
  a.root.userData.noCollisionObstacle = true;
  const p = createContactPool(0.28, 0.56, '#140e1a');
  p.position.y = 0.008;
  a.root.add(p);
});
scooterRider.root.userData.noCollisionObstacle = true;

// Dedicated 5-Finger Articulated Grips matching exact object radius/profile
export const ladleGrip = createGrip(T, scene, { side: -1, radius: 0.014, profile: 'round', sleeve: 0xd87730 });
export const penGrip = createGrip(T, scene, { side: -1, radius: 0.012, profile: 'round', sleeve: 0x38527d });
export const cardGrip = createGrip(T, scene, { side: 1, radius: 0.018, profile: 'pinch', sleeve: 0x38527d });
export const phoneGrip = createGrip(T, scene, { side: 1, radius: 0.018, profile: 'pinch', sleeve: 0x325270 });
export const micGrip = createGrip(T, scene, { side: -1, radius: 0.013, profile: 'round', sleeve: 0xb63e4a });
export const buyer2CardGrip = createGrip(T, scene, { side: 1, radius: 0.018, profile: 'pinch', sleeve: 0x20689c });

[ladleGrip, penGrip, cardGrip, phoneGrip, micGrip, buyer2CardGrip].forEach((g) => {
  g.arm.userData.noCollisionObstacle = true;
  g.arm.visible = false;
});
cart.ladleGrp.userData.noCollisionObstacle = true;

// Grounded Garry Capybara Mascot cameo (Final CTA Sequence J)
const garryCanvas = document.createElement('canvas');
garryCanvas.width = 512;
garryCanvas.height = 512;
const garryCtx = garryCanvas.getContext('2d');
const garryTex = new T.CanvasTexture(garryCanvas);
garryTex.colorSpace = T.SRGBColorSpace;
export const garrySprite = new T.Sprite(new T.SpriteMaterial({ map: garryTex, alphaTest: 0.25 }));
garrySprite.scale.set(1.04, 1.04, 1);
garrySprite.position.set(-0.56, PAVEMENT_Y + 0.45, 1.04);
garrySprite.visible = false;
scene.add(garrySprite);

const garryShadow = createContactPool(0.24, 0.55, '#181024');
garryShadow.position.set(-0.56, PAVEMENT_Y + 0.008, 1.04);
garryShadow.visible = false;
scene.add(garryShadow);
export { garryShadow as gStool };

export function updateGarry(opts = {}) {
  garryCtx.clearRect(0, 0, 512, 512);
  garryCtx.save();
  garryCtx.translate(256, 464);
  garryCtx.scale(3.6, 3.6);
  drawGarry(garryCtx, 0, { sweaterColor: '#e07a2c', turn: 1, ...opts });
  garryCtx.restore();
  garryTex.needsUpdate = true;
}
updateGarry({ expr: 'Deadpan', look: [0.65, -0.15] });

// 6. Post-Processing Renderer & Canvas Compositor
let post = null;
let postW = 0;
let postH = 0;
function ensurePost() {
  const sz = renderer.getSize(new T.Vector2());
  const w = Math.max(2, Math.round(sz.x));
  const h = Math.max(2, Math.round(sz.y));
  if (!post || postW !== w || postH !== h) {
    post?.dispose();
    post = new LightPost(w, h, 4);
    postW = w;
    postH = h;
  }
  return post;
}

export function renderFrame(opts = {}) {
  const { fd = 3.2, ap = 18, bloom = 0.04, expo = 1.03 } = opts;
  camera.updateMatrixWorld();
  const p = ensurePost();
  p.render(renderer, scene, camera, {
    fd,
    ap,
    bloom,
    expo,
    floors: [],
    floorY: PAVEMENT_Y,
  });
  hudCtx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
  hudCtx.drawImage(renderer.domElement, 0, 0, LOGICAL_W, LOGICAL_H);
}

export function getChallengeOffset(socket, offsetPx) {
  const sz = renderer.getSize(new T.Vector2());
  return challengeOffset(T, socket, camera, offsetPx, sz.x);
}

export function buildGripEvidence(id, arm, hit) {
  const sz = renderer.getSize(new T.Vector2());
  return arm.evidence(id, hit, camera, sz.x, sz.y);
}

function isNonObstacle(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData?.noCollisionObstacle) return true;
    cur = cur.parent;
  }
  return false;
}

export function runClearance(actorList = []) {
  const bounds = actorList
    .filter((a) => a.root.visible)
    .map((a) => new T.Box3().setFromCenterAndSize(
      a.root.position.clone().add(new T.Vector3(0, 0.76, 0)),
      new T.Vector3(0.38, 1.32, 0.32),
    ));
  return clearanceProbe(T, scene, camera, bounds, (m) => m.isMesh && m !== sky && m.visible && !isNonObstacle(m));
}

export function measureWorldFocus(worldId, focalVec) {
  camera.updateMatrixWorld();
  const z = -focalVec.clone().applyMatrix4(camera.matrixWorldInverse).z;
  return { id: worldId, focus: Number(Math.max(0.15, z).toFixed(4)) };
}

export { T, hudCtx, LOGICAL_W, LOGICAL_H };
