import * as T from './vendor/three.module.js';
import { palette, makeMaterial, build3DProp, applyWorldLighting } from './lib/ink2-index.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
scene.background = new T.Color('#f4e6d2');
const camera = new T.PerspectiveCamera(44, 540 / 960, 0.1, 80);

applyWorldLighting(T, scene, 'Indoor warm');
const keyLight = new T.DirectionalLight(0xffe9c2, 1.35);
keyLight.position.set(-3.2, 4.5, 3.0);
keyLight.castShadow = true;
scene.add(keyLight);

// Warm parquet floor & living-room patterned dhurrie rug
const floor = new T.Mesh(new T.BoxGeometry(8, 0.08, 7), makeMaterial(T, 'MT103', { color: 0x9b6e4a, roughness: 0.72 }));
floor.position.set(0, -0.04, -0.5);
floor.receiveShadow = true;
scene.add(floor);

function makeRugTex() {
  const el = document.createElement('canvas');
  el.width = 512; el.height = 512;
  const ctx = el.getContext('2d');
  ctx.fillStyle = '#a83434';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#f2cc6c';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = '#2d5c55';
  ctx.lineWidth = 10;
  ctx.strokeRect(56, 56, 400, 400);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const rug = new T.Mesh(new T.PlaneGeometry(3.2, 2.4), new T.MeshStandardMaterial({ map: makeRugTex(), roughness: 0.9 }));
rug.rotation.x = -Math.PI / 2;
rug.position.set(0.05, 0.008, -0.45);
rug.receiveShadow = true;
scene.add(rug);

// Warm plaster living room wall (NO blank empty cream rectangles!)
const wall = new T.Mesh(new T.BoxGeometry(8, 3.8, 0.16), new T.MeshStandardMaterial({ color: 0xe6d3ba, roughness: 0.85 }));
wall.position.set(0, 1.85, -2.0);
wall.receiveShadow = true;
scene.add(wall);
const wainscot = new T.Mesh(new T.BoxGeometry(8, 0.72, 0.18), new T.MeshStandardMaterial({ color: 0xc29e7a, roughness: 0.75 }));
wainscot.position.set(0, 0.36, -1.98);
scene.add(wainscot);

// Dressed living-room window (wooden frames, sky & tree view, patterned terracotta curtains & brass rod)
const winGrp = new T.Group();
winGrp.position.set(0.55, 1.62, -1.90);
const skyPane = new T.Mesh(new T.PlaneGeometry(1.18, 1.24), new T.MeshBasicMaterial({ color: 0xdff2fc }));
winGrp.add(skyPane);
const treeCrown = new T.Mesh(new T.CircleGeometry(0.36, 12), new T.MeshBasicMaterial({ color: 0x62a052 }));
treeCrown.position.set(0.18, -0.20, 0.01);
winGrp.add(treeCrown);
const woodMat = new T.MeshStandardMaterial({ color: 0x5c3721, roughness: 0.62 });
for (const [w, h, px, py] of [[1.28, 0.08, 0, 0.62], [1.28, 0.09, 0, -0.62], [0.08, 1.28, -0.60, 0], [0.08, 1.28, 0.60, 0], [0.04, 1.20, 0, 0], [1.16, 0.04, 0, 0.08]]) {
  const b = new T.Mesh(new T.BoxGeometry(w, h, 0.08), woodMat);
  b.position.set(px, py, 0.02);
  winGrp.add(b);
}
const curtainMat = new T.MeshStandardMaterial({ color: 0xc95538, roughness: 0.80 });
for (const cx of [-0.56, 0.56]) {
  const drape = new T.Mesh(new T.BoxGeometry(0.26, 1.48, 0.08), curtainMat);
  drape.position.set(cx, -0.05, 0.06);
  winGrp.add(drape);
}
const brassRod = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1.56, 8), new T.MeshStandardMaterial({ color: 0xd9a845, metalness: 0.7, roughness: 0.3 }));
brassRod.rotation.z = Math.PI / 2;
brassRod.position.set(0, 0.72, 0.07);
winGrp.add(brassRod);
scene.add(winGrp);

// Wall Clock & Framed Art on left wall above armchair
const clockRim = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.05, 20), woodMat);
clockRim.rotation.x = Math.PI / 2;
clockRim.position.set(-0.78, 1.98, -1.89);
const clockFace = new T.Mesh(new T.CircleGeometry(0.18, 20), new T.MeshBasicMaterial({ color: 0xfffaf0 }));
clockFace.position.set(-0.78, 1.98, -1.86);
scene.add(clockRim, clockFace);

for (const [fx, fy, fw, fh, col] of [[-1.32, 1.58, 0.46, 0.54, 0x3b7668], [-0.42, 1.48, 0.36, 0.44, 0xd48735]]) {
  const fr = new T.Mesh(new T.BoxGeometry(fw + 0.06, fh + 0.06, 0.04), woodMat);
  fr.position.set(fx, fy, -1.90);
  const art = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({ color: col }));
  art.position.set(fx, fy, -1.875);
  scene.add(fr, art);
}

// Wooden Living Room Sofa / Armchair on LEFT where Dadi sits cleanly (`seatNode` exports exact world cushion surface!)
const chairGrp = new T.Group();
chairGrp.position.set(-0.82, 0, -0.96);
const chairBase = new T.Mesh(new T.BoxGeometry(0.76, 0.34, 0.64), woodMat);
chairBase.position.set(0, 0.17, 0);
chairBase.castShadow = true;
const cushion = new T.Mesh(new T.BoxGeometry(0.68, 0.14, 0.56), new T.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.85 }));
cushion.position.set(0, 0.40, 0.02);
const backrest = new T.Mesh(new T.BoxGeometry(0.76, 0.56, 0.14), new T.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.72 }));
backrest.position.set(0, 0.64, -0.24);
const armL = new T.Mesh(new T.BoxGeometry(0.10, 0.36, 0.60), woodMat); armL.position.set(-0.34, 0.46, 0);
const armR = new T.Mesh(new T.BoxGeometry(0.10, 0.36, 0.60), woodMat); armR.position.set(0.34, 0.46, 0);
chairGrp.add(chairBase, cushion, backrest, armL, armR);
scene.add(chairGrp);

const seatNode = new T.Object3D();
seatNode.position.set(0, 0.47, 0.06); // Exact top cushion sitting center!
chairGrp.add(seatNode);

// Side tea table on far right with brass lamp & potted indoor plant
const endTable = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.52, 16), woodMat);
endTable.position.set(1.22, 0.26, -1.24);
const lampShade = new T.Mesh(new T.CylinderGeometry(0.10, 0.16, 0.18, 14), new T.MeshStandardMaterial({ color: 0xffe49c, emissive: 0x452d0a }));
lampShade.position.set(1.22, 0.74, -1.24);
const lampStem = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 0.22, 8), new T.MeshStandardMaterial({ color: 0xc99638, metalness: 0.6 }));
lampStem.position.set(1.22, 0.60, -1.24);
scene.add(endTable, lampShade, lampStem);

export function project(x, y, z) {
  camera.updateMatrixWorld();
  const v = new T.Vector3(x, y, z).project(camera);
  return [(v.x * 0.5 + 0.5) * 540, (-v.y * 0.5 + 0.5) * 960];
}
export function getSeatWorldScreen() {
  scene.updateMatrixWorld(true);
  const v = new T.Vector3();
  seatNode.getWorldPosition(v);
  return project(v.x, v.y, v.z);
}
export function renderBackground(ctx, t, pos, aim, fov = 44) {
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
export { palette };
