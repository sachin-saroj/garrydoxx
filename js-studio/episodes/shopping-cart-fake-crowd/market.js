import * as T from './vendor/three.module.js';

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

export const scene = new T.Scene();
scene.background = new T.Color(0xf6dfba);
scene.fog = new T.Fog(0xefd5aa, 8.5, 19);

export const camera = new T.PerspectiveCamera(48, 9 / 16, 0.08, 40);

// Warm 1937 morning grocery lighting
const key = new T.DirectionalLight(0xffe6bd, 2.25);
key.position.set(-2.8, 5.2, 4.4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -1.5, near: 0.5, far: 16 });
key.shadow.normalBias = 0.025;
key.shadow.bias = -0.0004;
scene.add(key);

const hemi = new T.HemisphereLight(0xfff5e0, 0xc7926f, 1.15);
scene.add(hemi);

const rim = new T.DirectionalLight(0xd2e8ff, 0.55);
rim.position.set(3.2, 3.0, -3.5);
scene.add(rim);

let seed = 1937;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function makeTex(w, h, fn, repeat = null) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'));
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

const floorTex = makeTex(512, 512, (c) => {
  const s = 64;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 === 0 ? '#f0dfbe' : '#b76249';
      c.fillRect(x * s, y * s, s, s);
      c.strokeStyle = '#6f3e2e33';
      c.lineWidth = 2;
      c.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
    }
  }
  for (let i = 0; i < 2400; i++) {
    c.fillStyle = i % 2 ? '#ffffff14' : '#4a21171a';
    c.fillRect(rand() * 512, rand() * 512, 3, 2);
  }
}, [5, 4]);

const woodTex = makeTex(512, 256, (c) => {
  c.fillStyle = '#8b512e';
  c.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2200; i++) {
    c.fillStyle = i % 2 ? '#2e160d1c' : '#e3a56718';
    c.fillRect(rand() * 512, rand() * 256, 20 + rand() * 75, 2);
  }
});

const wallTex = makeTex(512, 256, (c) => {
  c.fillStyle = '#2d6864';
  c.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 32) {
    c.fillStyle = '#1f4e4b';
    c.fillRect(x, 0, 3, 256);
  }
  c.fillStyle = '#e5cf9c';
  c.fillRect(0, 0, 512, 18);
});

const signTex = makeTex(1024, 220, (c) => {
  c.fillStyle = '#174845';
  c.fillRect(0, 0, 1024, 220);
  c.strokeStyle = '#f5cb75';
  c.lineWidth = 10;
  c.strokeRect(12, 12, 1000, 196);
  c.fillStyle = '#ffe8ad';
  c.textAlign = 'center';
  c.font = '900 84px Georgia';
  c.fillText('HUMPTY DUMPTY', 512, 118, 920);
  c.font = '700 40px Georgia';
  c.fillStyle = '#f5a863';
  c.fillText('GROCERY  •  1937', 512, 178, 600);
});

const cashTex = makeTex(256, 128, (c) => {
  c.fillStyle = '#6da36b';
  c.fillRect(0, 0, 256, 128);
  c.strokeStyle = '#204523';
  c.lineWidth = 8;
  c.strokeRect(8, 8, 240, 112);
  c.fillStyle = '#d7eccd';
  c.fillRect(24, 24, 208, 80);
  c.strokeStyle = '#204523';
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(128, 64, 34, 26, 0, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#204523';
  c.font = 'bold 28px Georgia';
  c.textAlign = 'center';
  c.fillText('PAID', 128, 73);
});

const boxGeo = new T.BoxGeometry(1, 1, 1);
const cylGeo = new T.CylinderGeometry(1, 1, 1, 14);
const mats = new Map();
function mat(col, rough = 0.65, metal = 0.05) {
  const k = `${col}-${rough}-${metal}`;
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }));
  return mats.get(k);
}
function addBox(parent, x, y, z, w, h, d, m, shadow = true) {
  const o = new T.Mesh(boxGeo, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.castShadow = o.receiveShadow = shadow;
  parent.add(o);
  return o;
}

export const obstacles = [];

// Floor & walls
const floorMesh = new T.Mesh(
  new T.PlaneGeometry(14, 10),
  new T.MeshStandardMaterial({ map: floorTex, roughness: 0.58 })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

const backWall = addBox(scene, 0, 1.9, -2.15, 11.0, 3.8, 0.16, new T.MeshStandardMaterial({ map: wallTex, roughness: 0.85 }));
obstacles.push(backWall);

// Wainscot & ceiling beam
addBox(scene, 0, 0.45, -2.02, 10.5, 0.9, 0.06, new T.MeshStandardMaterial({ map: woodTex, roughness: 0.72 }), false);
addBox(scene, 0, 3.25, -1.85, 10.5, 0.18, 0.32, new T.MeshStandardMaterial({ map: woodTex, roughness: 0.75 }), false);

// Overhead Humpty Dumpty 1937 signboard (high enough to clear all character crowns cleanly)
addBox(scene, 0, 2.54, -1.78, 2.65, 0.56, 0.07, new T.MeshStandardMaterial({ map: signTex, roughness: 0.45 }), true);

// Red-and-cream striped interior awning
for (let i = -14; i <= 14; i++) {
  const col = i % 2 === 0 ? 0xb8382c : 0xf7e6be;
  const slat = addBox(scene, i * 0.24, 3.04, -1.62, 0.24, 0.07, 0.72, col, true);
  slat.rotation.x = 0.24;
  addBox(scene, i * 0.24, 2.89, -1.27, 0.24, 0.14, 0.03, col, false);
}

// Stocked vintage grocery shelves (left, center, right bays)
const tinCols = [0xc93832, 0xf2b949, 0x267980, 0x4b8756, 0x3b63a3, 0xe07638, 0xe8d9b5];
const woodMat = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.74 });
for (const bayX of [-2.4, -0.8, 0.8, 2.4]) {
  addBox(scene, bayX, 0.96, -1.86, 1.54, 1.92, 0.12, woodMat);
  addBox(scene, bayX - 0.74, 0.98, -1.68, 0.07, 1.96, 0.36, woodMat);
  for (const sy of [0.22, 0.62, 1.02, 1.42, 1.82]) {
    addBox(scene, bayX, sy, -1.64, 1.52, 0.05, 0.42, woodMat);
    addBox(scene, bayX, sy + 0.015, -1.42, 1.53, 0.018, 0.025, mat(0xe3aa5b, 0.4, 0.3), false);
    if (sy < 1.8) {
      for (let j = 0; j < 7; j++) {
        const px = bayX - 0.58 + j * 0.19;
        const h = 0.17 + rand() * 0.13;
        const col = tinCols[Math.floor(rand() * tinCols.length)];
        if ((j + Math.round(bayX)) % 2 === 0) {
          const tin = new T.Mesh(cylGeo, mat(col, 0.38, 0.25));
          tin.position.set(px, sy + 0.025 + h / 2, -1.56);
          tin.scale.set(0.058, h, 0.058);
          tin.castShadow = tin.receiveShadow = true;
          scene.add(tin);
          const lbl = new T.Mesh(cylGeo, mat(0xfbf0cc, 0.6, 0.0));
          lbl.position.set(px, sy + 0.025 + h * 0.52, -1.56);
          lbl.scale.set(0.061, h * 0.46, 0.061);
          scene.add(lbl);
        } else {
          addBox(scene, px, sy + 0.025 + h / 2, -1.56, 0.13, h, 0.10, col);
          addBox(scene, px, sy + 0.025 + h * 0.56, -1.505, 0.105, h * 0.34, 0.01, 0xfaf0d2, false);
        }
      }
    }
  }
}

// Brass hanging pendant lamps with motivated warm glow
for (const lx of [-1.25, 1.25]) {
  addBox(scene, lx, 2.75, -0.55, 0.018, 0.85, 0.018, mat(0x2d242a, 0.4, 0.7), false);
  const shade = new T.Mesh(new T.ConeGeometry(0.18, 0.13, 18), mat(0xc78d32, 0.35, 0.75));
  shade.position.set(lx, 2.30, -0.55);
  scene.add(shade);
  const bulb = new T.Mesh(new T.SphereGeometry(0.055, 12, 10), new T.MeshBasicMaterial({ color: 0xfff0b8 }));
  bulb.position.set(lx, 2.24, -0.55);
  scene.add(bulb);
  const pl = new T.PointLight(0xffcb78, 3.6, 6.2, 1.6);
  pl.position.set(lx, 2.16, -0.45);
  scene.add(pl);
}

// Side wooden produce crate (Garry's deadpan perch, clearly left of Goldman)
export const crate = addBox(scene, -1.32, 0.22, 0.14, 0.46, 0.44, 0.38, woodMat);
addBox(scene, -1.32, 0.44, 0.14, 0.49, 0.035, 0.41, mat(0x6e3d21, 0.78), true);
addBox(scene, -1.32, 0.22, 0.335, 0.40, 0.06, 0.015, mat(0x522c18), false);
obstacles.push(crate);

// Builder for authentic 1937 Sylvan Goldman folding-chair-frame wire shopping cart
function createWireCart() {
  const g = new T.Group();
  const chrome = mat(0xc9d0d6, 0.28, 0.85);
  const darkMetal = mat(0x3a4048, 0.45, 0.7);
  const woodHandle = mat(0xb56532, 0.52, 0.05);

  const wheelGeo = new T.CylinderGeometry(0.055, 0.055, 0.028, 16);
  const wheels = [];
  for (const [wx, wz] of [[-0.22, -0.17], [-0.22, 0.17], [0.22, -0.17], [0.22, 0.17]]) {
    const w = new T.Mesh(wheelGeo, darkMetal);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.055, wz);
    w.castShadow = true;
    g.add(w);
    wheels.push(w);
  }
  // Folding X-frame legs
  for (const fz of [-0.16, 0.16]) {
    const legA = addBox(g, 0.0, 0.46, fz, 0.022, 0.92, 0.022, chrome);
    legA.rotation.z = 0.46;
    const legB = addBox(g, 0.0, 0.46, fz, 0.022, 0.92, 0.022, chrome);
    legB.rotation.z = -0.46;
  }
  // Upper & lower wire baskets
  for (const by of [0.32, 0.74]) {
    const bw = by > 0.5 ? 0.50 : 0.46;
    const bh = 0.21;
    const bd = 0.34;
    // Rim & bottom wire grid
    addBox(g, 0, by, 0, bw, 0.014, bd, chrome, true);
    for (const side of [-1, 1]) {
      addBox(g, 0, by + bh, side * bd / 2, bw, 0.016, 0.016, chrome, false);
      addBox(g, side * bw / 2, by + bh, 0, 0.016, 0.016, bd, chrome, false);
      addBox(g, side * bw / 2, by + bh / 2, side * bd / 2, 0.014, bh, 0.014, chrome, false);
      addBox(g, -side * bw / 2, by + bh / 2, side * bd / 2, 0.014, bh, 0.014, chrome, false);
    }
    for (let k = -3; k <= 3; k++) {
      addBox(g, k * (bw / 7.5), by + bh / 2, bd / 2, 0.008, bh, 0.008, chrome, false);
      addBox(g, k * (bw / 7.5), by + bh / 2, -bd / 2, 0.008, bh, 0.008, chrome, false);
    }
  }
  // Vintage red 1937 front badge
  addBox(g, 0.26, 0.84, 0, 0.015, 0.11, 0.22, mat(0xb82e29, 0.45, 0.2), false);
  // Curved wooden push handle on the left (-x) end
  const handle = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.38, 12), woodHandle);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(-0.26, 0.96, 0);
  handle.castShadow = true;
  g.add(handle);
  addBox(g, -0.25, 0.90, -0.17, 0.022, 0.16, 0.022, chrome);
  addBox(g, -0.25, 0.90, 0.17, 0.022, 0.16, 0.022, chrome);
  g.userData.wheels = wheels;
  return g;
}

// Hero rolling cart
export const heroCart = createWireCart();
heroCart.position.set(0.76, 0, 0.02);
scene.add(heroCart);

// 2 parked carts lined neatly near background-left entrance
const parked1 = createWireCart();
parked1.position.set(-0.95, 0, -0.82);
parked1.rotation.y = 0.12;
scene.add(parked1);
const parked2 = createWireCart();
parked2.position.set(-1.35, 0, -0.86);
parked2.rotation.y = 0.08;
scene.add(parked2);

// Crisp folded vintage cash note for the opening handoff
export const cashNote = new T.Mesh(
  new T.BoxGeometry(0.16, 0.085, 0.012),
  new T.MeshStandardMaterial({ map: cashTex, roughness: 0.65, emissive: 0x162916, emissiveIntensity: 0.22 })
);
cashNote.castShadow = true;
scene.add(cashNote);

// Handheld wire basket filled with 3 colorful tins (carried by C034 in s02)
export const handBasket = new T.Group();
const darkWire = mat(0x2f353d, 0.45, 0.72);
addBox(handBasket, 0, 0, 0, 0.34, 0.014, 0.22, darkWire, true);
for (const side of [-1, 1]) {
  addBox(handBasket, 0, 0.14, side * 0.11, 0.34, 0.014, 0.014, darkWire, false);
  addBox(handBasket, side * 0.17, 0.14, 0, 0.014, 0.014, 0.22, darkWire, false);
  addBox(handBasket, side * 0.16, 0.07, side * 0.10, 0.012, 0.14, 0.012, darkWire, false);
  addBox(handBasket, -side * 0.16, 0.07, side * 0.10, 0.012, 0.14, 0.012, darkWire, false);
}
for (const [tx, col] of [[-0.08, 0xc93832], [0.01, 0xf2b949], [0.09, 0x267980]]) {
  const tin = new T.Mesh(cylGeo, mat(col, 0.35, 0.25));
  tin.position.set(tx, 0.10, 0);
  tin.scale.set(0.048, 0.18, 0.048);
  tin.castShadow = true;
  handBasket.add(tin);
}
scene.add(handBasket);
