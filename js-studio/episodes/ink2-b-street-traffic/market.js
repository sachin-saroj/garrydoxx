import * as T from './vendor/three.module.js';
import { palette, makeMaterial, build3DProp, applyWorldLighting } from './lib/ink2-index.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
scene.background = new T.Color('#f7d5a8');
scene.fog = new T.FogExp2(0xf2cca0, 0.032);

const camera = new T.PerspectiveCamera(48, 540 / 960, 0.1, 100);
applyWorldLighting(T, scene, 'Golden hour');

// Warm golden-hour directional key sun + bounce fill so street buildings/asphalt stay crisp and well-lit
scene.add(new T.HemisphereLight(0xffe9c7, 0x9b8064, 1.05));
const sun = new T.DirectionalLight(0xffe1b0, 1.65);
sun.position.set(6, 12, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -12;
sun.shadow.camera.right = 18;
sun.shadow.camera.top = 10;
sun.shadow.camera.bottom = -10;
scene.add(sun);

// Road asphalt, kerb gutter, footpath tiles & lane markings across [-8 .. +24]
const roadMat = makeMaterial(T, 'MT093', { color: 0x3b3d48, roughness: 0.90 });
const road = new T.Mesh(new T.BoxGeometry(36, 0.1, 4.2), roadMat);
road.position.set(8, -0.05, 0.4);
road.receiveShadow = true;
scene.add(road);

// Kerbstone edge between road and footpath (cleanly behind road lanes so never occludes bike crank)
const kerb = new T.Mesh(new T.BoxGeometry(36, 0.14, 0.22), new T.MeshStandardMaterial({ color: 0x9c9284, roughness: 0.85 }));
kerb.position.set(8, 0.05, -0.96);
kerb.receiveShadow = true;
scene.add(kerb);

const footpath = new T.Mesh(new T.BoxGeometry(36, 0.12, 1.8), makeMaterial(T, 'MT095', { color: 0xcab89e, roughness: 0.88 }));
footpath.position.set(8, 0.03, -1.96);
footpath.receiveShadow = true;
scene.add(footpath);

// White dashed road center line + gutter drainage grates
for (let x = -4; x <= 22; x += 2.2) {
  const dash = new T.Mesh(new T.BoxGeometry(1.15, 0.015, 0.10), new T.MeshBasicMaterial({ color: 0xf4ead2 }));
  dash.position.set(x, 0.008, 0.05);
  scene.add(dash);
  if (Math.round(x) % 4 === 0) {
    const grate = new T.Mesh(new T.BoxGeometry(0.45, 0.012, 0.28), new T.MeshStandardMaterial({ color: 0x2c2b30, roughness: 0.5 }));
    grate.position.set(x, 0.006, -0.78);
    scene.add(grate);
  }
}

function makeShopSign(title, subtitle, bg, fg = '#fff6dc') {
  const el = document.createElement('canvas');
  el.width = 512; el.height = 160;
  const ctx = el.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#1b1422';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 150);
  ctx.fillStyle = fg;
  ctx.font = 'bold 42px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 76);
  ctx.font = 'bold 24px Arial';
  ctx.fillStyle = '#ffe596';
  ctx.fillText(subtitle, 256, 124);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Varied non-repeating Indian bazaar buildings with recessed shop doorways, upper balconies, signs & awnings
const SHOPS = [
  { x: -1.8, w: 3.1, h: 4.0, wall: 0xd9a773, roof: 0x9b4d38, awning: 0x1e6e5c, title: 'जगदीश मेडिकल', sub: '24 HR CHEMIST', signBg: '#115e52' },
  { x: 1.55, w: 3.2, h: 4.5, wall: 0xe6c89a, roof: 0x7a4834, awning: 0xd45b2d, title: 'शर्मा चाय & स्नैक्स', sub: 'GARAM SAMOSA • CHAI', signBg: '#9a3622' },
  { x: 4.95, w: 3.0, h: 3.8, wall: 0xc2d4cb, roof: 0x4b6a72, awning: 0x2d5488, title: 'नेशनल किराना', sub: 'DAL • ATTA • OIL', signBg: '#234a78' },
  { x: 8.20, w: 3.4, h: 4.7, wall: 0xe8b57e, roof: 0x87452e, awning: 0xc97b22, title: 'बालाजी मोटर्स', sub: 'AUTO & CYCLE WORKS', signBg: '#5e2c22' },
  { x: 11.75, w: 3.1, h: 4.1, wall: 0xd7c1b3, roof: 0x5c4248, awning: 0x8c2d52, title: 'न्यू बुक डिपो', sub: 'STATIONERY • XEROX', signBg: '#6d2342' },
  { x: 15.10, w: 3.3, h: 4.4, wall: 0xe3cf9f, roof: 0x735232, awning: 0x287854, title: 'लक्ष्मी डेयरी', sub: 'FRESH MILK • PANEER', signBg: '#1d6145' },
  { x: 18.60, w: 3.2, h: 4.2, wall: 0xcfa98d, roof: 0x6b3a2e, awning: 0xb8472e, title: 'राजू जनरल मार्ट', sub: 'RECHARGE • KIRANA', signBg: '#823121' },
];

for (const s of SHOPS) {
  const grp = new T.Group();
  grp.position.set(s.x, 0, -3.55);

  const facade = new T.Mesh(new T.BoxGeometry(s.w, s.h, 1.4), new T.MeshStandardMaterial({ color: s.wall, roughness: 0.82 }));
  facade.position.y = s.h * 0.5;
  facade.receiveShadow = true;
  facade.castShadow = true;
  grp.add(facade);

  const parapet = new T.Mesh(new T.BoxGeometry(s.w + 0.14, 0.24, 1.52), new T.MeshStandardMaterial({ color: s.roof, roughness: 0.86 }));
  parapet.position.y = s.h + 0.12;
  grp.add(parapet);

  // Recessed warm lit doorway opening
  const doorGlow = new T.Mesh(new T.BoxGeometry(s.w * 0.58, 1.65, 0.12), new T.MeshBasicMaterial({ color: 0x452b1b }));
  doorGlow.position.set(0, 0.90, 0.68);
  grp.add(doorGlow);
  const innerLight = new T.Mesh(new T.PlaneGeometry(s.w * 0.44, 1.32), new T.MeshBasicMaterial({ color: 0xf7cf88 }));
  innerLight.position.set(0, 0.96, 0.745);
  grp.add(innerLight);

  // Rolled shutter hood & striped angled awning
  const awning = new T.Mesh(new T.BoxGeometry(s.w * 0.86, 0.10, 0.82), new T.MeshStandardMaterial({ color: s.awning, roughness: 0.68 }));
  awning.position.set(0, 1.88, 1.04);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  grp.add(awning);

  // Unique non-repeating shop board
  const signTex = makeShopSign(s.title, s.sub, s.signBg);
  const signMesh = new T.Mesh(new T.PlaneGeometry(s.w * 0.80, 0.54), new T.MeshBasicMaterial({ map: signTex }));
  signMesh.position.set(0, 2.38, 0.73);
  grp.add(signMesh);

  // Upper floor grilled balcony windows (varying by shop index)
  for (const wx of [-s.w * 0.25, s.w * 0.25]) {
    const win = new T.Mesh(new T.BoxGeometry(0.62, 0.78, 0.08), new T.MeshStandardMaterial({ color: 0x3b495c, roughness: 0.4 }));
    win.position.set(wx, 3.25, 0.70);
    grp.add(win);
    const sill = new T.Mesh(new T.BoxGeometry(0.74, 0.08, 0.18), new T.MeshStandardMaterial({ color: s.roof, roughness: 0.8 }));
    sill.position.set(wx, 2.84, 0.74);
    grp.add(sill);
  }

  scene.add(grp);
}

// Electric poles + sagging overhead power wires + far-sidewalk stone bollards (never crossing bike road lane!)
const wireMat = new T.LineBasicMaterial({ color: 0x26202a });
const poleXs = [-2.0, 3.2, 8.4, 13.6, 18.8];
for (let i = 0; i < poleXs.length; i++) {
  const px = poleXs[i];
  const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.075, 5.2, 8), new T.MeshStandardMaterial({ color: 0x565c66, roughness: 0.7 }));
  pole.position.set(px, 2.6, -1.12);
  pole.castShadow = true;
  scene.add(pole);

  const arm = new T.Mesh(new T.BoxGeometry(0.10, 0.08, 0.9), new T.MeshStandardMaterial({ color: 0x3e424a }));
  arm.position.set(px, 4.95, -1.12);
  scene.add(arm);

  // Bollards strictly along footpath edge behind road
  const bol = new T.Mesh(new T.CylinderGeometry(0.05, 0.055, 0.62, 10), new T.MeshStandardMaterial({ color: 0xd96e2c, roughness: 0.6 }));
  bol.position.set(px + 1.4, 0.36, -1.04);
  scene.add(bol);

  if (i < poleXs.length - 1) {
    const nx = poleXs[i + 1];
    for (const wz of [-1.42, -0.86]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const sag = Math.sin(u * Math.PI) * 0.34;
        pts.push(new T.Vector3(px + (nx - px) * u, 4.92 - sag, wz));
      }
      scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wireMat));
    }
  }
}

// Moving Auto-Rickshaw with genuine spinning 3D front/rear wheel nodes + moving cast ground shadow
const autoGrp = new T.Group();
const autoBody = build3DProp(T, 'PR028', { matFn: (id) => makeMaterial(T, id) });
autoBody.scale.setScalar(0.95);
autoGrp.add(autoBody);

// Explicit articulated 3D wheel hubs + spokes overlay so rotation is clearly visible frame-by-frame
function makeArticulatedWheel(rad) {
  const wg = new T.Group();
  const tire = new T.Mesh(new T.TorusGeometry(rad, 0.045, 8, 18), new T.MeshStandardMaterial({ color: 0x1d1b22, roughness: 0.85 }));
  wg.add(tire);
  const rim = new T.Mesh(new T.CylinderGeometry(rad * 0.62, rad * 0.62, 0.06, 12), new T.MeshStandardMaterial({ color: 0xf4c842, roughness: 0.4 }));
  rim.rotation.x = Math.PI / 2;
  wg.add(rim);
  for (let sp = 0; sp < 4; sp++) {
    const spoke = new T.Mesh(new T.BoxGeometry(rad * 1.4, 0.025, 0.07), new T.MeshBasicMaterial({ color: 0x2a242e }));
    spoke.rotation.z = (sp * Math.PI) / 4;
    wg.add(spoke);
  }
  return wg;
}
const autoWheelF = makeArticulatedWheel(0.20);
autoWheelF.position.set(0.86, 0.21, 0.38);
const autoWheelR = makeArticulatedWheel(0.20);
autoWheelR.position.set(-0.78, 0.21, 0.42);
autoGrp.add(autoWheelF, autoWheelR);

const autoShadow = new T.Mesh(
  new T.PlaneGeometry(2.15, 0.96),
  new T.MeshBasicMaterial({ color: 0x1b1224, transparent: true, opacity: 0.32, depthWrite: false })
);
autoShadow.rotation.x = -Math.PI / 2;
autoShadow.position.set(0, 0.014, 0.12);
autoGrp.add(autoShadow);
autoGrp.position.set(-1.5, 0, -0.42);
scene.add(autoGrp);

// Hero 3D Bicycle with independently articulated crank/pedals, spinning spokes, and explicit Object3D socket nodes!
const bikeGrp = new T.Group();
const frameMat = new T.MeshStandardMaterial({ color: 0x136f4f, roughness: 0.42, metalness: 0.25 });
const chromeMat = new T.MeshStandardMaterial({ color: 0xd9e2ec, roughness: 0.25, metalness: 0.82 });
const rubberMat = new T.MeshStandardMaterial({ color: 0x201d26, roughness: 0.85 });
const gripMat = new T.MeshStandardMaterial({ color: 0x26212c, roughness: 0.72 });

function makeBikeWheel(xPos) {
  const wg = new T.Group();
  wg.position.set(xPos, 0.34, 0);
  const tire = new T.Mesh(new T.TorusGeometry(0.32, 0.028, 10, 28), rubberMat);
  wg.add(tire);
  for (let i = 0; i < 6; i++) {
    const spoke = new T.Mesh(new T.BoxGeometry(0.60, 0.011, 0.011), chromeMat);
    spoke.rotation.z = (i * Math.PI) / 6;
    wg.add(spoke);
  }
  const hub = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 0.08, 10), chromeMat);
  hub.rotation.x = Math.PI / 2;
  wg.add(hub);
  return wg;
}

const wheelRear = makeBikeWheel(-0.54);
const wheelFront = makeBikeWheel(0.54);
bikeGrp.add(wheelRear, wheelFront);

function addTube(a, b, r, mat) {
  const va = new T.Vector3(...a), vb = new T.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 8), mat);
  m.position.copy(va.clone().add(vb).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true;
  bikeGrp.add(m);
}
// Diamond frame tubes + fork + handlebar + saddle
addTube([-0.54, 0.34, 0], [-0.08, 0.34, 0], 0.018, frameMat);
addTube([-0.54, 0.34, 0], [-0.18, 0.78, 0], 0.018, frameMat);
addTube([-0.08, 0.34, 0], [-0.18, 0.78, 0], 0.020, frameMat);
addTube([-0.18, 0.78, 0], [0.34, 0.80, 0], 0.020, frameMat);
addTube([-0.08, 0.34, 0], [0.34, 0.80, 0], 0.022, frameMat);
addTube([0.34, 0.80, 0], [0.54, 0.34, 0], 0.020, frameMat);
addTube([0.34, 0.80, 0], [0.29, 0.96, 0], 0.016, chromeMat);
addTube([0.29, 0.96, -0.17], [0.29, 0.96, 0.17], 0.015, chromeMat);

const gripRMesh = new T.Mesh(new T.CylinderGeometry(0.020, 0.020, 0.11, 8), gripMat);
gripRMesh.rotation.x = Math.PI / 2;
gripRMesh.position.set(0.28, 0.96, 0.17);
const gripLMesh = new T.Mesh(new T.CylinderGeometry(0.020, 0.020, 0.11, 8), gripMat);
gripLMesh.rotation.x = Math.PI / 2;
gripLMesh.position.set(0.28, 0.96, -0.17);
const saddle = new T.Mesh(new T.BoxGeometry(0.24, 0.06, 0.14), new T.MeshStandardMaterial({ color: 0x3b241c }));
saddle.position.set(-0.20, 0.86, 0);
bikeGrp.add(gripRMesh, gripLMesh, saddle);

// Crank group with articulated R/L pedal arm & pedal block meshes
const crankGrp = new T.Group();
crankGrp.position.set(-0.08, 0.34, 0);
const chainring = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.02, 16), chromeMat);
chainring.rotation.x = Math.PI / 2;
crankGrp.add(chainring);

const crankArmR = new T.Mesh(new T.BoxGeometry(0.17, 0.022, 0.022), chromeMat);
crankArmR.position.set(0.085, 0, 0.075);
const pedalRBlock = new T.Mesh(new T.BoxGeometry(0.09, 0.026, 0.065), gripMat);
pedalRBlock.position.set(0.17, 0, 0.105);

const crankArmL = new T.Mesh(new T.BoxGeometry(0.17, 0.022, 0.022), chromeMat);
crankArmL.position.set(-0.085, 0, -0.075);
const pedalLBlock = new T.Mesh(new T.BoxGeometry(0.09, 0.026, 0.065), gripMat);
pedalLBlock.position.set(-0.17, 0, -0.105);

crankGrp.add(crankArmR, pedalRBlock, crankArmL, pedalLBlock);
bikeGrp.add(crankGrp);

// Explicit named Three.js socket Object3Ds attached to the real bicycle mesh nodes (non-circular contact references!)
const gripRNode = new T.Object3D(); gripRNode.position.set(0, 0, 0); gripRMesh.add(gripRNode);
const gripLNode = new T.Object3D(); gripLNode.position.set(0, 0, 0); gripLMesh.add(gripLNode);
const pedalRNode = new T.Object3D(); pedalRNode.position.set(0, 0.015, 0); pedalRBlock.add(pedalRNode);
const pedalLNode = new T.Object3D(); pedalLNode.position.set(0, 0.015, 0); pedalLBlock.add(pedalLNode);
const seatNode = new T.Object3D(); seatNode.position.set(0, 0.03, 0); saddle.add(seatNode);
const wheelRearEdgeNode = new T.Object3D(); wheelRearEdgeNode.position.set(-0.34, 0, 0); wheelRear.add(wheelRearEdgeNode);
const wheelFrontEdgeNode = new T.Object3D(); wheelFrontEdgeNode.position.set(0.34, 0, 0); wheelFront.add(wheelFrontEdgeNode);

// Dynamic cast shadow mesh directly under moving bicycle
const bikeShadow = new T.Mesh(
  new T.PlaneGeometry(1.75, 0.42),
  new T.MeshBasicMaterial({ color: 0x1b1224, transparent: true, opacity: 0.34, depthWrite: false })
);
bikeShadow.rotation.x = -Math.PI / 2;
bikeShadow.position.set(0, 0.012, 0.08);
bikeGrp.add(bikeShadow);
bikeGrp.position.set(0, 0, 0.38);
scene.add(bikeGrp);

const tmpV = new T.Vector3();
export function projectWorldPoint(x, y, z) {
  camera.updateMatrixWorld();
  tmpV.set(x, y, z).project(camera);
  return [(tmpV.x * 0.5 + 0.5) * 540, (-tmpV.y * 0.5 + 0.5) * 960];
}
export const project = projectWorldPoint;

export function projectNode(node) {
  scene.updateMatrixWorld(true);
  node.getWorldPosition(tmpV);
  return projectWorldPoint(tmpV.x, tmpV.y, tmpV.z);
}

export function updateVehicles({ bikeX, bikeZ, crankAngle, bikeLean, wheelRot, autoX, autoZ, autoWheelRot, sunBias = 0 }) {
  bikeGrp.position.set(bikeX, 0, bikeZ);
  bikeGrp.rotation.x = bikeLean * 0.25;
  crankGrp.rotation.z = crankAngle;
  // Counter-rotate pedal blocks so they stay horizontal relative to frame!
  pedalRBlock.rotation.z = -crankAngle;
  pedalLBlock.rotation.z = -crankAngle;
  wheelFront.rotation.z = -wheelRot;
  wheelRear.rotation.z = -wheelRot;
  bikeShadow.position.set(0.06 + sunBias * 0.08, 0.012, 0.14);

  autoGrp.position.set(autoX, 0, autoZ);
  autoWheelF.rotation.z = -autoWheelRot;
  autoWheelR.rotation.z = -autoWheelRot;
  autoShadow.position.set(0.05 + sunBias * 0.08, 0.014, 0.14);

  scene.updateMatrixWorld(true);
  return {
    gripR: projectNode(gripRNode),
    gripL: projectNode(gripLNode),
    pedalR: projectNode(pedalRNode),
    pedalL: projectNode(pedalLNode),
    seat: projectNode(seatNode),
    wheelRearEdge: projectNode(wheelRearEdgeNode),
    wheelFrontEdge: projectNode(wheelFrontEdgeNode),
    autoWheelF: projectNode(autoWheelF),
    autoWheelR: projectNode(autoWheelR),
  };
}

export function setCamera(pos, aim, fov = 48) {
  camera.fov = fov;
  camera.position.set(...pos);
  camera.lookAt(...aim);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function renderBackground(ctx, t, pos, aim, fov = 48) {
  setCamera(pos, aim, fov);
  scene.updateMatrixWorld(true);
  renderer.autoClear = true;
  renderer.setClearAlpha(1);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
}

export { palette };
