import * as T from './vendor/three.module.js';
import { palette, makeMaterial, build3DProp, applyWorldLighting } from './lib/ink2-index.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
scene.background = new T.Color('#f4dfbd');
const fgScene = new T.Scene();
const camera = new T.PerspectiveCamera(42, 540 / 960, 0.1, 80);

applyWorldLighting(T, scene, 'Morning');
// Only add lights to fgScene — NEVER set fgScene.background so transparent clear preserves scene & 2D actors!
fgScene.add(new T.AmbientLight(0xfff1d8, 1.1));
const fgDir = new T.DirectionalLight(0xffe7b8, 1.25);
fgDir.position.set(-3.5, 4.8, 3.5);
fgScene.add(fgDir);

// Morning sunlight directional beam casting warm architectural shadows
const sunLight = new T.DirectionalLight(0xffe7b8, 1.5);
sunLight.position.set(-4.0, 5.2, 3.2);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
scene.add(sunLight);

// Tiled floor + terracotta-cream mosaic backsplash wall
const floor = new T.Mesh(new T.BoxGeometry(7, 0.08, 6), makeMaterial(T, 'MT143', { color: 0xd9cbb8, roughness: 0.72 }));
floor.position.set(0, -0.04, -0.5);
floor.receiveShadow = true;
scene.add(floor);

// Warm glazed tile backsplash texture (crisp hand-painted Indian kitchen tile look)
function makeTileTex() {
  const el = document.createElement('canvas');
  el.width = 512; el.height = 512;
  const ctx = el.getContext('2d');
  ctx.fillStyle = '#e08b4f';
  ctx.fillRect(0, 0, 512, 512);
  const ts = 64;
  for (let y = 0; y < 512; y += ts) {
    for (let x = 0; x < 512; x += ts) {
      ctx.fillStyle = ((x / ts + y / ts) % 2 === 0) ? '#e59254' : '#d67f43';
      ctx.fillRect(x + 2, y + 2, ts - 4, ts - 4);
      ctx.strokeStyle = '#f5dec2';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
    }
  }
  const tex = new T.CanvasTexture(el);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const backWall = new T.Mesh(new T.BoxGeometry(7.2, 3.8, 0.14), new T.MeshStandardMaterial({ map: makeTileTex(), roughness: 0.55 }));
backWall.position.set(0, 1.85, -2.05);
backWall.receiveShadow = true;
scene.add(backWall);

// Sunlit 6-pane kitchen window on left with wood frame, curtain valance, outdoor foliage & morning potted herb
const winGroup = new T.Group();
winGroup.position.set(-1.05, 1.55, -1.96);
const skyGlass = new T.Mesh(new T.PlaneGeometry(1.12, 1.18), new T.MeshBasicMaterial({ color: 0xfff5d4 }));
winGroup.add(skyGlass);
const leafPatch = new T.Mesh(new T.CircleGeometry(0.32, 12), new T.MeshBasicMaterial({ color: 0x6ea458 }));
leafPatch.position.set(-0.22, -0.18, 0.01);
winGroup.add(leafPatch);
const frameMat = new T.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.65 });
for (const [w, h, px, py] of [[1.22, 0.08, 0, 0.60], [1.22, 0.10, 0, -0.60], [0.08, 1.24, -0.57, 0], [0.08, 1.24, 0.57, 0], [0.04, 1.16, 0, 0], [1.10, 0.04, 0, 0.10]]) {
  const bar = new T.Mesh(new T.BoxGeometry(w, h, 0.09), frameMat);
  bar.position.set(px, py, 0.02);
  winGroup.add(bar);
}
// Fabric curtain valance at top of window
const valance = new T.Mesh(new T.BoxGeometry(1.24, 0.22, 0.10), new T.MeshStandardMaterial({ color: 0x2f7d6e, roughness: 0.78 }));
valance.position.set(0, 0.50, 0.06);
winGroup.add(valance);
// Potted tulsi herb on window sill
const pot = new T.Mesh(new T.CylinderGeometry(0.08, 0.06, 0.12, 10), new T.MeshStandardMaterial({ color: 0xb85234 }));
pot.position.set(0.30, -0.50, 0.09);
const herb = new T.Mesh(new T.DodecahedronGeometry(0.09), new T.MeshStandardMaterial({ color: 0x3b8c42 }));
herb.position.set(0.30, -0.37, 0.09);
winGroup.add(pot, herb);
scene.add(winGroup);

// Wall shelves WITH visible iron L-brackets + labeled spice jars & hanging utensils!
const woodShelfMat = makeMaterial(T, 'MT001', { color: 0x734628, roughness: 0.6 });
const ironMat = new T.MeshStandardMaterial({ color: 0x26242c, roughness: 0.45, metalness: 0.7 });
const steelMat = new T.MeshStandardMaterial({ color: 0xcfd9e3, roughness: 0.22, metalness: 0.88 });

for (const [sy, sx, sw] of [[1.58, 0.72, 1.48], [1.18, 0.72, 1.48]]) {
  const plank = new T.Mesh(new T.BoxGeometry(sw, 0.045, 0.26), woodShelfMat);
  plank.position.set(sx, sy, -1.86);
  plank.castShadow = true;
  scene.add(plank);
  // Visible under-shelf L brackets
  for (const bx of [sx - 0.52, sx + 0.52]) {
    const vArm = new T.Mesh(new T.BoxGeometry(0.03, 0.14, 0.03), ironMat);
    vArm.position.set(bx, sy - 0.085, -1.96);
    const hArm = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.22), ironMat);
    hArm.position.set(bx, sy - 0.03, -1.86);
    scene.add(vArm, hArm);
  }
}

// Crisp spice & tea tins on shelves
const JAR_COLORS = [0xd44638, 0xe8b130, 0x168068, 0x3b68a3, 0xbd5d32];
for (let i = 0; i < 5; i++) {
  const jx = 0.16 + i * 0.27;
  const jar = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.15, 12), new T.MeshStandardMaterial({ color: JAR_COLORS[i], roughness: 0.42 }));
  jar.position.set(jx, 1.68, -1.85);
  const lid = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.025, 12), steelMat);
  lid.position.set(jx, 1.76, -1.85);
  scene.add(jar, lid);

  const canister = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.13, 12), i % 2 === 0 ? steelMat : new T.MeshStandardMaterial({ color: 0xe6d4b5, roughness: 0.5 }));
  canister.position.set(jx + 0.04, 1.26, -1.85);
  scene.add(canister);
}

// Hanging utensil rail with steel ladle & skimmer
const rail = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.15, 8), ironMat);
rail.rotation.z = Math.PI / 2;
rail.position.set(0.68, 0.98, -1.94);
scene.add(rail);
for (const [ux, col] of [[0.28, steelMat], [0.56, new T.MeshStandardMaterial({ color: 0xd9a738, metalness: 0.7, roughness: 0.3 })], [0.84, steelMat]]) {
  const stem = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.20, 6), col);
  stem.position.set(ux, 0.87, -1.93);
  const bowl = new T.Mesh(new T.SphereGeometry(0.042, 10, 8), col);
  bowl.scale.set(1, 0.35, 1);
  bowl.position.set(ux, 0.76, -1.93);
  scene.add(stem, bowl);
}

// Back kitchen counter with stainless steel sink, arched faucet & glowing gas stove
const backCounter = new T.Mesh(new T.BoxGeometry(3.4, 0.82, 0.58), makeMaterial(T, 'MT002', { color: 0x5c3b28, roughness: 0.7 }));
backCounter.position.set(0.1, 0.41, -1.72);
scene.add(backCounter);
const sinkBasin = new T.Mesh(new T.BoxGeometry(0.64, 0.03, 0.40), steelMat);
sinkBasin.position.set(-0.85, 0.825, -1.70);
const faucetStem = new T.Mesh(new T.CylinderGeometry(0.018, 0.022, 0.24, 8), steelMat);
faucetStem.position.set(-0.85, 0.94, -1.88);
const faucetSpout = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.14), steelMat);
faucetSpout.position.set(-0.85, 1.05, -1.82);
scene.add(sinkBasin, faucetStem, faucetSpout);

// Back stove + simmering steel chai saucepan
const stove = new T.Mesh(new T.BoxGeometry(0.68, 0.06, 0.42), ironMat);
stove.position.set(0.45, 0.85, -1.72);
const burnerPot = new T.Group();
const potBody = new T.Mesh(new T.CylinderGeometry(0.11, 0.095, 0.12, 14), steelMat);
const potHandle = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.18, 6), ironMat);
potHandle.rotation.z = Math.PI / 2;
potHandle.position.set(0.18, 0.03, 0);
burnerPot.add(potBody, potHandle);
burnerPot.position.set(0.32, 0.94, -1.72);
scene.add(stove, burnerPot);

// Low sleek foreground island counter (`y = 0.70`, compact ~18% bottom height with shaker wood doors & brass trim)
function makeWoodPanelTex() {
  const el = document.createElement('canvas');
  el.width = 512; el.height = 256;
  const ctx = el.getContext('2d');
  ctx.fillStyle = '#5c3620';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#3b2113';
  ctx.lineWidth = 6;
  for (const px of [18, 180, 342]) {
    ctx.fillStyle = '#4f2d19';
    ctx.fillRect(px, 24, 148, 208);
    ctx.strokeRect(px, 24, 148, 208);
    ctx.fillStyle = '#e5b94d';
    ctx.fillRect(px + 124, 54, 10, 32);
  }
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const islandBody = new T.Mesh(new T.BoxGeometry(2.5, 0.66, 0.56), new T.MeshStandardMaterial({ map: makeWoodPanelTex(), roughness: 0.72 }));
islandBody.position.set(0.05, 0.33, -0.45);
islandBody.receiveShadow = true;
fgScene.add(islandBody);

const stoneSlab = new T.Mesh(new T.BoxGeometry(2.58, 0.05, 0.64), new T.MeshStandardMaterial({ color: 0x3b353c, roughness: 0.35, metalness: 0.12 }));
stoneSlab.position.set(0.05, 0.685, -0.45);
stoneSlab.receiveShadow = true;
fgScene.add(stoneSlab);

const brassEdge = new T.Mesh(new T.BoxGeometry(2.58, 0.02, 0.65), new T.MeshStandardMaterial({ color: 0xd9a845, metalness: 0.6, roughness: 0.3 }));
brassEdge.position.set(0.05, 0.655, -0.45);
fgScene.add(brassEdge);

// Wooden cutting board & tea coaster resting on island top (`y = 0.71`)
const coaster = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.016, 16), woodShelfMat);
coaster.position.set(0.32, 0.718, -0.34);
const trivet = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.018, 16), new T.MeshStandardMaterial({ color: 0x8d5734, roughness: 0.6 }));
trivet.position.set(0.00, 0.718, -0.36);
fgScene.add(coaster, trivet);

export const COUNTER_TOP_Y = 0.725;
export function project(x, y, z) {
  camera.updateMatrixWorld();
  const v = new T.Vector3(x, y, z).project(camera);
  return [(v.x * 0.5 + 0.5) * 540, (-v.y * 0.5 + 0.5) * 960];
}
export function renderBackground(ctx, t, pos, aim, fov = 42) {
  camera.fov = fov;
  camera.position.set(...pos);
  camera.lookAt(...aim);
  camera.updateProjectionMatrix();
  scene.updateMatrixWorld(true);
  renderer.autoClear = true;
  renderer.setClearAlpha(1);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
}
export function renderForeground(ctx) {
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);
  renderer.clear(true, true, true);
  renderer.render(fgScene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
  renderer.autoClear = true;
}
export { palette };
