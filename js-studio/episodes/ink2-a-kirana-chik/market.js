import * as T from './vendor/three.module.js';
import { createLocationWorld, palette, makeMaterial, build3DProp } from './lib/ink2-index.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

// Disable cluttered auto-counter so we can place an unobstructed exchange mat, scale, and elevated rule board
export const world = createLocationWorld(document, 'L005', {
  renderer,
  foregroundCounter: false,
  title: 'KIRANA STORE',
  subtitle: '•  साबुन   /   चाय   /   राशन  •',
  seed: 164,
});

// Add textured teak shop counter in fgScene with front paneling, brass lip, and clean uncluttered top
const fg = world.fgScene;
const teak = makeMaterial(T, 'MT001', { color: 0xa46c44, roughness: 0.60 });
const teakDark = new T.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.70 });
const brassMat = makeMaterial(T, 'MT027', { color: 0xe3b448, metalness: 0.65, roughness: 0.34 });
// Warm store bounce light illuminating Kirana counter front & shopkeeper cleanly
const warmBounce = new T.PointLight(0xfff2d6, 2.1, 10);
warmBounce.position.set(0.1, 1.75, 1.2);
world.scene.add(warmBounce, new T.AmbientLight(0xffeed4, 0.85));
fg.add(new T.AmbientLight(0xfff0d4, 1.35));
const counterGrp = new T.Group();
counterGrp.position.set(0.22, 0, -0.62);

// Main body + bullnose top
const body = new T.Mesh(new T.BoxGeometry(1.92, 0.84, 0.56), teak);
body.position.set(0, 0.42, 0);
body.castShadow = true;
body.receiveShadow = true;
counterGrp.add(body);

const topSlab = new T.Mesh(new T.BoxGeometry(2.00, 0.055, 0.64), new T.MeshStandardMaterial({ color: 0x7e4d30, roughness: 0.55 }));
topSlab.position.set(0, 0.865, 0);
topSlab.receiveShadow = true;
counterGrp.add(topSlab);

// Front carved panels + brass trim + biscuit/tea lower shelf
const brassTrim = new T.Mesh(new T.BoxGeometry(2.01, 0.025, 0.65), brassMat);
brassTrim.position.set(0, 0.835, 0.005);
counterGrp.add(brassTrim);

for (const px of [-0.56, 0, 0.56]) {
  const frame = new T.Mesh(new T.BoxGeometry(0.46, 0.50, 0.03), teakDark);
  frame.position.set(px, 0.44, 0.282);
  counterGrp.add(frame);
  const inner = new T.Mesh(new T.BoxGeometry(0.38, 0.42, 0.035), new T.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.7 }));
  inner.position.set(px, 0.44, 0.285);
  counterGrp.add(inner);
}

// Offset brass scale on far-left corner & 15kg oil tin on floor (leaves center [0..0.4] clean for wrapper handoffs!)
const scaleProp = build3DProp(T, 'PR101', { matFn: (id) => makeMaterial(T, id) });
scaleProp.position.set(-0.74, 0.895, 0.04);
scaleProp.rotation.y = 0.22;
scaleProp.scale.setScalar(0.88);
counterGrp.add(scaleProp);

const oilTin = build3DProp(T, 'PR085', { matFn: (id) => makeMaterial(T, id) });
oilTin.position.set(1.02, 0, 0.14);
oilTin.rotation.y = 0.24;
oilTin.scale.setScalar(0.92);
counterGrp.add(oilTin);

// Clean wooden exchange mat in dead-center foreground
const trayMatMesh = new T.Mesh(new T.BoxGeometry(0.48, 0.018, 0.30), new T.MeshStandardMaterial({ color: 0xa67449, roughness: 0.62 }));
trayMatMesh.position.set(-0.04, 0.90, 0.10);
trayMatMesh.receiveShadow = true;
counterGrp.add(trayMatMesh);

fg.add(counterGrp);

export const COUNTER_TOP_Y = 0.91;
export const PROJECT_WORLD = (x, y, z) => world.project(x, y, z, 540, 960);
export const project = PROJECT_WORLD;
export const renderBackground = (ctx, t, pos, aim, fov) => world.renderBackground(ctx, t, pos, aim, fov);
export const renderForeground = (ctx) => world.renderForeground(ctx);
export { palette };
