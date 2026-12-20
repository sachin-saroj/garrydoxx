import * as T from './vendor/three.module.js';
import {
  palette, makeMaterial, build3DProp, getLightEnvelope,
  createSkyDome, makeGrass, makeFlowers, groundTex, createTreeMesh, FOLIAGE,
  setCardLights, createLitCard, createContactPool, LightPost, DepthAuditPass,
  addInkOutlines,
} from './lib/ink2-index.js';

export const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true });
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
scene.fog = new T.FogExp2(0xd8ecff, 0.008);

const camera = new T.PerspectiveCamera(48, 540 / 960, 0.06, 170);

// Crisp daylight-golden cumulus sky matching Ricks Clips outdoors look
const sky = createSkyDome({
  zen: '#2661D6',
  hor: '#D8EEFF',
  sun: [-0.52, 0.50, 0.65],
  sunCol: '#FFF6E3',
  belly: '#95A7C4',
  cover: 0.42,
  base: 1.25,
  thick: 1.2,
}, 98);
scene.add(sky);

const hemi = new T.HemisphereLight(0xf6fbff, 0x5c684b, 1.05);
const sun = new T.DirectionalLight(0xfff1d6, 2.25);
sun.position.set(-14, 18, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.015;
sun.shadow.bias = -0.00025;
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 1, far: 52 });
scene.add(hemi, sun, sun.target);

// Calibrated municipal interior lighting (crisp warm pendant + frosted window fill, ZERO nuclear paper bloom)
const officeLampLight = new T.PointLight(0xffcb82, 6.2, 10.5, 1.5);
officeLampLight.position.set(18.0, 2.45, -0.65);
officeLampLight.castShadow = true;
officeLampLight.shadow.mapSize.set(1024, 1024);
scene.add(officeLampLight);

const officeWinLight = new T.DirectionalLight(0xd9ecff, 1.15);
officeWinLight.position.set(14.0, 3.0, 2.5);
officeWinLight.target.position.set(18.0, 0.9, -0.8);
scene.add(officeWinLight, officeWinLight.target);

function makeSignTex(lines, bg, border = '#1b1422', fg = '#fff7df', w = 512, h = 256) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  const g = el.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(7, 7, w - 14, h - 14);
  lines.forEach((ln, idx) => {
    g.fillStyle = ln.col || fg;
    g.font = ln.font || 'bold 40px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(ln.text, w / 2, (h / (lines.length + 1)) * (idx + 1));
  });
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeBuildingTex(baseHex, mullionsHex, paneLitHex, paneCoolHex) {
  const el = document.createElement('canvas');
  el.width = 512;
  el.height = 1024;
  const g = el.getContext('2d');
  g.fillStyle = baseHex;
  g.fillRect(0, 0, 512, 1024);
  // Concrete spandrel bands + architectural glass mullions
  for (let row = 0; row < 12; row++) {
    const y = row * 84 + 14;
    g.fillStyle = mullionsHex;
    g.fillRect(28, y, 456, 54);
    for (let col = 0; col < 5; col++) {
      const x = 40 + col * 88;
      const lit = (row * 5 + col) % 7 === 0 || (row + col) % 5 === 0;
      const grad = g.createLinearGradient(x, y + 6, x, y + 48);
      grad.addColorStop(0, lit ? paneLitHex : paneCoolHex);
      grad.addColorStop(1, lit ? '#b8945e' : '#334d68');
      g.fillStyle = grad;
      g.fillRect(x, y + 6, 72, 42);
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.fillRect(x + 4, y + 8, 18, 36);
    }
  }
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ============================================================================
// SHARED MATERIALS
// ============================================================================
const hiveWood = makeMaterial(T, 'MT001', { color: 0xc88a48, roughness: 0.72 });
const hiveTrim = new T.MeshStandardMaterial({ color: 0x7f4c20, roughness: 0.78 });
const tinLidMat = makeMaterial(T, 'MT031', { color: 0xaab4be, metalness: 0.45, roughness: 0.40 });
const darkSlotMat = new T.MeshStandardMaterial({ color: 0x1b1422, roughness: 0.95 });
const stoneMat = makeMaterial(T, 'MT018', { color: 0x78736f, roughness: 0.88 });
const ironMat = makeMaterial(T, 'MT032', { color: 0x262932, roughness: 0.46, metalness: 0.55 });
const ledgerMat = new T.MeshStandardMaterial({ color: 0x9b1f2c, roughness: 0.68 });
const pageEdgeMat = new T.MeshStandardMaterial({ color: 0xe6dbc0, roughness: 0.85 });

// ============================================================================
// MULTI-PART INK-OUTLINED LANGSTROTH BEEHIVE BUILDER
// ============================================================================
function buildLangstrothHive(seed = 1) {
  const grp = new T.Group();
  const s = 0.88;
  for (const [lx, lz] of [[-0.20, -0.16], [0.20, -0.16], [-0.20, 0.16], [0.20, 0.16]]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.048 * s, 0.18 * s, 0.048 * s), hiveTrim);
    leg.position.set(lx * s, 0.09 * s, lz * s);
    leg.castShadow = true;
    grp.add(leg);
  }
  const rail = new T.Mesh(new T.BoxGeometry(0.46 * s, 0.032 * s, 0.38 * s), hiveTrim);
  rail.position.set(0, 0.175 * s, 0);
  rail.castShadow = true;
  grp.add(rail);

  const bottom = new T.Mesh(new T.BoxGeometry(0.44 * s, 0.032 * s, 0.54 * s), hiveWood);
  bottom.position.set(0, 0.205 * s, 0.04 * s);
  bottom.castShadow = bottom.receiveShadow = true;
  grp.add(bottom);
  const slot = new T.Mesh(new T.BoxGeometry(0.28 * s, 0.022 * s, 0.04 * s), darkSlotMat);
  slot.position.set(0, 0.228 * s, 0.23 * s);
  grp.add(slot);

  const brood = new T.Mesh(new T.BoxGeometry(0.42 * s, 0.24 * s, 0.50 * s), hiveWood);
  brood.position.set(0, 0.34 * s, 0);
  brood.castShadow = brood.receiveShadow = true;
  grp.add(brood);
  const grip = new T.Mesh(new T.BoxGeometry(0.434 * s, 0.038 * s, 0.16 * s), hiveTrim);
  grip.position.set(0, 0.36 * s, 0);
  grp.add(grip);

  const superBox = new T.Mesh(new T.BoxGeometry(0.42 * s, 0.165 * s, 0.50 * s), hiveWood);
  superBox.position.set(0, 0.548 * s, 0);
  superBox.castShadow = superBox.receiveShadow = true;
  grp.add(superBox);
  const seam = new T.Mesh(new T.BoxGeometry(0.428 * s, 0.014 * s, 0.508 * s), hiveTrim);
  seam.position.set(0, 0.462 * s, 0);
  grp.add(seam);

  const lid = new T.Mesh(new T.BoxGeometry(0.48 * s, 0.068 * s, 0.56 * s), tinLidMat);
  lid.position.set(0, 0.656 * s, 0);
  lid.castShadow = true;
  grp.add(lid);
  const stone = new T.Mesh(new T.DodecahedronGeometry(0.056 * s, 0), stoneMat);
  stone.scale.set(1.2, 0.65, 1.0);
  stone.position.set((seed % 2 ? 0.06 : -0.05) * s, 0.715 * s, 0.04 * s);
  stone.castShadow = true;
  grp.add(stone);

  addInkOutlines(grp, { angle: 32, opacity: 0.85 });

  const pool = createContactPool(0.36 * s, 0.62, '#140c2b');
  pool.position.set(0, 0.005, 0);
  grp.add(pool);

  grp.userData.gripLocal = [0.21 * s, 0.42 * s, 0];
  return grp;
}

// Honeybee swarm tight around hive lids/entrances
const beeGoldMat = new T.MeshStandardMaterial({ color: 0xffc425, roughness: 0.45 });
const beeDarkMat = new T.MeshStandardMaterial({ color: 0x1e1416, roughness: 0.55 });
const wingMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, side: T.DoubleSide });
const animatedBees = [];

function addBeeSwarmAround(parentGrp, center, count = 4, radius = 0.22, seed = 1) {
  for (let i = 0; i < count; i++) {
    const b = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(0.018, 8, 8), beeGoldMat);
    body.scale.set(1.4, 1.0, 1.0);
    const stripe = new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 0.013, 8), beeDarkMat);
    stripe.rotation.z = Math.PI / 2;
    const headB = new T.Mesh(new T.SphereGeometry(0.012, 6, 6), beeDarkMat);
    headB.position.x = 0.022;
    const wingL = new T.Mesh(new T.PlaneGeometry(0.02, 0.036), wingMat);
    wingL.position.set(0, 0.018, 0.015);
    wingL.rotation.x = 0.65;
    const wingR = new T.Mesh(new T.PlaneGeometry(0.02, 0.036), wingMat);
    wingR.position.set(0, 0.018, -0.015);
    wingR.rotation.x = -0.65;
    b.add(body, stripe, headB, wingL, wingR);
    b.userData.inkSkip = true;
    parentGrp.add(b);
    animatedBees.push({
      mesh: b, wingL, wingR,
      cx: center[0], cy: center[1], cz: center[2],
      r: radius * (0.7 + ((i * 37 + seed) % 10) * 0.035),
      phase: i * 1.55 + seed * 0.7,
      speed: 3.4 + (i % 3) * 0.6,
    });
  }
}

// ============================================================================
// STAGE 1 (x ~ 0): PRIME ₹50 CRORE COMMERCIAL PLOT & URBAN STREETSCAPE
// ============================================================================
const plotGroup = new T.Group();
scene.add(plotGroup);

const plotGround = new T.Mesh(
  new T.PlaneGeometry(18, 18),
  new T.MeshStandardMaterial({
    map: groundTex('#5e8a3c', ['#49712b', '#76a44e', '#3d5e23'], 164, 5),
    roughness: 0.90,
  }),
);
plotGround.rotation.x = -Math.PI / 2;
plotGround.receiveShadow = true;
plotGroup.add(plotGround);

// Dirt clearing pad + wheel tracks under hives
const clearing = new T.Mesh(
  new T.CircleGeometry(1.78, 28),
  new T.MeshStandardMaterial({ map: groundTex('#8b6f4a', ['#6f5333', '#a6875e', '#5b442a'], 42, 2), roughness: 0.94 }),
);
clearing.rotation.x = -Math.PI / 2;
clearing.position.set(0.15, 0.005, 0.12);
clearing.receiveShadow = true;
plotGroup.add(clearing);

// Asphalt street curb + road edge along back-left / foreground edge for real urban depth
const roadMat = new T.MeshStandardMaterial({ map: groundTex('#434750', ['#32363e', '#555a66', '#2a2d34'], 77, 4), roughness: 0.85 });
const curbMat = new T.MeshStandardMaterial({ color: 0xb7b2a8, roughness: 0.78 });
const roadStrip = new T.Mesh(new T.BoxGeometry(16, 0.02, 2.4), roadMat);
roadStrip.position.set(0, 0.008, -3.6);
roadStrip.receiveShadow = true;
const curbStrip = new T.Mesh(new T.BoxGeometry(16, 0.09, 0.22), curbMat);
curbStrip.position.set(0, 0.045, -2.35);
plotGroup.add(roadStrip, curbStrip);

// Lush sunlit meadow grass around clearing (upgraded nature.js -> zero black spikes!)
const plotGrass = makeGrass({
  n: 2600,
  seed: 164,
  place: (r) => {
    const x = (r() - 0.5) * 11.0;
    const z = (r() - 0.5) * 8.5;
    if (Math.hypot(x - 0.15, z - 0.12) < 1.32) return null;
    if (z < -1.9 || z > 2.2) return null;
    return [x, z];
  },
  h: [0.14, 0.34],
  w: [0.022, 0.042],
  hue: [0.22, 0.27],
  sat: [0.62, 0.82],
  lig: [0.38, 0.54],
  dry: 0.12,
  tuft: [5, 0.18],
});
plotGroup.add(plotGrass);

const plotFlowers = makeFlowers(
  85,
  21,
  (r) => {
    const x = (r() - 0.5) * 7.8;
    const z = -0.3 - r() * 1.4;
    if (Math.hypot(x - 0.15, z - 0.12) < 1.4) return null;
    return [x, z];
  },
  '#ffe566',
  0.048,
  null,
  [0.08, 0.22],
);
plotGroup.add(plotFlowers);

// Detailed Brickwork Compound Wall + Stone Coping Caps + Timber Hoarding
const brickMat = makeMaterial(T, 'MT018', { color: 0x8e3a2d, roughness: 0.84 });
const plasterPanelMat = new T.MeshStandardMaterial({
  map: groundTex('#d2b073', ['#b99557', '#dfc188', '#a48248'], 84, 3),
  roughness: 0.86,
});
const wallGroup = new T.Group();
const wallL = new T.Mesh(new T.BoxGeometry(2.6, 1.15, 0.22), plasterPanelMat);
wallL.position.set(-2.3, 0.575, -1.75);
const wallR = new T.Mesh(new T.BoxGeometry(3.4, 1.15, 0.22), plasterPanelMat);
wallR.position.set(1.65, 0.575, -1.75);
wallL.castShadow = wallR.castShadow = true;
wallL.receiveShadow = wallR.receiveShadow = true;
wallGroup.add(wallL, wallR);

// Coping ledges on compound wall
for (const [wx, ww] of [[-2.3, 2.7], [1.65, 3.5]]) {
  const cope = new T.Mesh(new T.BoxGeometry(ww, 0.08, 0.30), curbMat);
  cope.position.set(wx, 1.19, -1.75);
  cope.castShadow = true;
  wallGroup.add(cope);
}
for (const px of [-3.5, -1.0, -0.05, 3.3]) {
  const pil = new T.Mesh(new T.BoxGeometry(0.30, 1.38, 0.32), brickMat);
  pil.position.set(px, 0.69, -1.75);
  pil.castShadow = pil.receiveShadow = true;
  const cap = new T.Mesh(new T.BoxGeometry(0.38, 0.10, 0.40), curbMat);
  cap.position.set(px, 1.42, -1.75);
  wallGroup.add(pil, cap);
}
// Wrought-iron gate with cross-brace
const gateGrp = new T.Group();
gateGrp.position.set(-0.92, 0, -1.75);
for (let i = 0; i < 6; i++) {
  const bar = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 1.24, 8), ironMat);
  bar.position.set(0.07 + i * 0.145, 0.62, 0);
  gateGrp.add(bar);
}
for (const gy of [0.22, 1.22]) {
  const rail = new T.Mesh(new T.BoxGeometry(0.84, 0.05, 0.04), ironMat);
  rail.position.set(0.44, gy, 0);
  gateGrp.add(rail);
}
wallGroup.add(gateGrp);
addInkOutlines(wallGroup, { angle: 30, opacity: 0.85 });
plotGroup.add(wallGroup);

// Parked Wooden Handcart (Thela) at gate left explaining how hives arrived
const handcart = build3DProp(T, 'Handcart thela', { matFn: (id) => makeMaterial(T, id) });
handcart.position.set(-2.05, 0, -0.65);
handcart.rotation.y = 0.48;
addInkOutlines(handcart, { angle: 32, opacity: 0.82 });
plotGroup.add(handcart);

// Steel-Truss Billboard: "PRIME CITY PLOT • ₹50 CRORE"
const signGrp = new T.Group();
signGrp.position.set(0.95, 0, -2.02);
signGrp.rotation.y = -0.18;
for (const sx of [-0.54, 0.54]) {
  const foot = new T.Mesh(new T.BoxGeometry(0.16, 0.14, 0.16), curbMat);
  foot.position.set(sx, 0.07, 0);
  const post = new T.Mesh(new T.CylinderGeometry(0.042, 0.048, 2.85, 10), ironMat);
  post.position.set(sx, 1.425, 0);
  post.castShadow = true;
  signGrp.add(foot, post);
}
const boardTex = makeSignTex(
  [
    { text: 'PRIME CITY PLOT', font: 'bold 34px Arial', col: '#ffdf78' },
    { text: '₹50 CRORE', font: 'bold 62px Arial', col: '#ffffff' },
    { text: 'COMMERCIAL ZONE', font: 'bold 26px Arial', col: '#bfe8d8' },
  ],
  '#193b37',
  '#e0a940',
);
const board = new T.Mesh(
  new T.BoxGeometry(1.44, 0.84, 0.08),
  [ironMat, ironMat, ironMat, ironMat, new T.MeshStandardMaterial({ map: boardTex, roughness: 0.62 }), ironMat],
);
board.position.set(0, 2.52, 0);
board.castShadow = true;
signGrp.add(board);
addInkOutlines(signGrp, { angle: 30, opacity: 0.88 });
plotGroup.add(signGrp);

// Background trees framing edges
const treeL = createTreeMesh({ seed: 7, foliage: FOLIAGE.summer, trunkH: 2.35, cardsPerM2: 10, sun: [-0.52, 0.50, 0.65] });
treeL.position.set(-2.95, 0, -2.55);
const treeR = createTreeMesh({ seed: 19, foliage: FOLIAGE.summer, trunkH: 2.20, cardsPerM2: 9, sun: [-0.52, 0.50, 0.65] });
treeR.position.set(3.25, 0, -2.85);
plotGroup.add(treeL, treeR);

// REAL ARCHITECTURAL SKYLINE (Stepped Glass Curtain-Wall Towers + Rooftops + Tower Crane — NO yellow striped slabs!)
const SKY_TOWERS = [
  [-5.2, 8.2, -11.2, 2.4, 2.2, '#6c7c92', '#44546b', '#ffe1a6', '#7294b8'],
  [-2.4, 11.4, -12.8, 2.6, 2.4, '#566780', '#334257', '#ffdf9e', '#6588ad'],
  [0.5, 13.8, -14.2, 2.9, 2.6, '#718197', '#425166', '#ffe4ad', '#7ba0c4'],
  [3.4, 10.2, -12.0, 2.4, 2.2, '#5d6e87', '#3a495e', '#ffd994', '#698bb0'],
  [6.1, 8.8, -11.0, 2.3, 2.0, '#6a798f', '#3d4c61', '#ffe2a3', '#7596ba'],
];
const skylineGrp = new T.Group();
for (const [bx, bh, bz, bw, bd, bCol, mCol, lCol, cCol] of SKY_TOWERS) {
  const bTex = makeBuildingTex(bCol, mCol, lCol, cCol);
  const bMat = new T.MeshStandardMaterial({ map: bTex, roughness: 0.52, metalness: 0.12 });
  const roofCapMat = new T.MeshStandardMaterial({ color: mCol, roughness: 0.72 });
  const twr = new T.Mesh(new T.BoxGeometry(bw, bh, bd), [roofCapMat, roofCapMat, roofCapMat, roofCapMat, bMat, roofCapMat]);
  twr.position.set(bx, bh * 0.5, bz);
  skylineGrp.add(twr);

  // Architectural setback penthouse + rooftop AC box & antenna spire
  const pent = new T.Mesh(new T.BoxGeometry(bw * 0.62, 0.95, bd * 0.62), roofCapMat);
  pent.position.set(bx, bh + 0.475, bz);
  const spire = new T.Mesh(new T.CylinderGeometry(0.03, 0.06, 1.4, 6), ironMat);
  spire.position.set(bx + bw * 0.15, bh + 1.5, bz);
  skylineGrp.add(pent, spire);
}
// Distant Construction Tower Crane slowly pivoting behind plot
const craneGrp = new T.Group();
craneGrp.position.set(-1.1, 0, -10.5);
const craneMast = new T.Mesh(new T.BoxGeometry(0.32, 9.2, 0.32), new T.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.6 }));
craneMast.position.y = 4.6;
const craneBoomGrp = new T.Group();
craneBoomGrp.position.y = 9.0;
const craneArm = new T.Mesh(new T.BoxGeometry(5.6, 0.24, 0.24), new T.MeshStandardMaterial({ color: 0xe3a730, roughness: 0.55 }));
craneArm.position.x = 1.4;
const craneCw = new T.Mesh(new T.BoxGeometry(0.85, 0.55, 0.45), stoneMat);
craneCw.position.x = -1.2;
craneBoomGrp.add(craneArm, craneCw);
craneGrp.add(craneMast, craneBoomGrp);
addInkOutlines(skylineGrp, { angle: 35, opacity: 0.65 });
addInkOutlines(craneGrp, { angle: 35, opacity: 0.7 });
plotGroup.add(skylineGrp, craneGrp);

// 4 Hero Langstroth Beehives on Stage 1
const HIVE_SLOTS = [
  [-0.58, 0, -0.34, 0.14],
  [-0.08, 0, -0.20, -0.05],
  [0.32, 0, -0.32, 0.08],
  [0.68, 0, 0.32, -0.15],
];
const plotHives = HIVE_SLOTS.map(([hx, hy, hz, rot], idx) => {
  const h = buildLangstrothHive(idx + 1);
  h.position.set(hx, hy, hz);
  h.rotation.y = rot;
  plotGroup.add(h);
  addBeeSwarmAround(plotGroup, [hx, 0.54, hz], idx === 3 ? 5 : 3, 0.22, idx + 1);
  return h;
});

// 3D Rising "PROPERTY TAX ₹42L DUE" Ledger Stack (shot_02 stakes)
const taxStackGrp = new T.Group();
taxStackGrp.position.set(-1.05, 0, 0.36);
const taxLedgers = [];
for (let i = 0; i < 8; i++) {
  const lg = new T.Group();
  const cov = new T.Mesh(new T.BoxGeometry(0.42, 0.065, 0.56), ledgerMat);
  const pgs = new T.Mesh(new T.BoxGeometry(0.39, 0.052, 0.53), pageEdgeMat);
  pgs.position.x = 0.012;
  lg.add(cov, pgs);
  lg.position.set((i % 2 ? 0.018 : -0.018), 0.033 + i * 0.068, 0);
  lg.rotation.y = (i - 3.5) * 0.07;
  lg.castShadow = true;
  taxStackGrp.add(lg);
  taxLedgers.push(lg);
}
const taxLabelTex = makeSignTex(
  [{ text: 'PROPERTY TAX', font: 'bold 42px Arial', col: '#ffdf78' }, { text: '₹42 LAKH DUE', font: 'bold 48px Arial', col: '#ffffff' }],
  '#8a1722',
  '#f0c256',
);
const taxTag = new T.Mesh(new T.BoxGeometry(0.62, 0.32, 0.04), new T.MeshStandardMaterial({ map: taxLabelTex, roughness: 0.65 }));
taxTag.position.set(0, 0.70, 0.30);
taxStackGrp.add(taxTag);
addInkOutlines(taxStackGrp, { angle: 30, opacity: 0.85 });
taxStackGrp.visible = false;
plotGroup.add(taxStackGrp);

// Matte off-white "₹0 TAX" Bill + Terracotta Currency-Sprouting Pot for Garry's closer!
const zeroDocTex = makeSignTex(
  [
    { text: 'TAX BILL', font: 'bold 34px Arial', col: '#3a2b2b' },
    { text: '₹0 TAX', font: 'bold 72px Arial', col: '#0f7547' },
    { text: 'AGRI EXEMPT', font: 'bold 30px Arial', col: '#1b1422' },
  ],
  '#dfd2b4',
  '#1b1422',
  '#1b1422',
);
const plotZeroCard = new T.Mesh(
  new T.BoxGeometry(0.42, 0.28, 0.022),
  new T.MeshStandardMaterial({ map: zeroDocTex, roughness: 0.86 }),
);
// Tilted upright placard on Hive #4 so "₹0 TAX / AGRI EXEMPT" is razor-readable at eye-level!
plotZeroCard.position.set(0.68, 0.72, 0.34);
plotZeroCard.rotation.set(-0.22, 0.06, 0);
addInkOutlines(plotZeroCard, { angle: 30, opacity: 0.9 });
plotGroup.add(plotZeroCard);

// Literary visual payoff: Terracotta pot on Hive #1 sprouting crisp green ₹₹ note leaves ("asli fasal toh ameer kaat gaye!")
const cashPotGrp = new T.Group();
cashPotGrp.position.set(-0.34, 0.595, -0.02);
const clayPot = new T.Mesh(new T.CylinderGeometry(0.135, 0.095, 0.17, 14), new T.MeshStandardMaterial({ color: 0xc25b37, roughness: 0.80 }));
clayPot.position.y = 0.085;
const potRim = new T.Mesh(new T.CylinderGeometry(0.145, 0.138, 0.032, 14), new T.MeshStandardMaterial({ color: 0xb24f2d, roughness: 0.78 }));
potRim.position.y = 0.165;
const stem = new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 0.32, 8), new T.MeshStandardMaterial({ color: 0x3b7a35, roughness: 0.78 }));
stem.position.y = 0.30;
const noteTex = makeSignTex([{ text: '₹ 500', font: 'bold 74px Arial', col: '#114d28' }], '#9fe092', '#21693a', '#114d28', 256, 128);
const noteMat = new T.MeshStandardMaterial({ map: noteTex, roughness: 0.74, side: T.DoubleSide });
for (let ni = 0; ni < 5; ni++) {
  const leaf = new T.Mesh(new T.BoxGeometry(0.18, 0.095, 0.008), noteMat);
  const a = (ni / 5) * Math.PI * 2 + 0.2;
  leaf.position.set(Math.cos(a) * 0.10, 0.32 + (ni % 3) * 0.06, Math.sin(a) * 0.06);
  leaf.rotation.set(0.15, Math.sin(a) * 0.45, Math.cos(a) * 0.38);
  cashPotGrp.add(leaf);
}
cashPotGrp.add(clayPot, potRim, stem);
addInkOutlines(cashPotGrp, { angle: 34, opacity: 0.82 });
cashPotGrp.visible = false;
plotGroup.add(cashPotGrp);

// ============================================================================
// STAGE 2 (x ~ 18): AUTHENTIC NAGAR PALIKA OFFICE (Ricks Clips Ref-4 Benchmark!)
// ============================================================================
const officeGroup = new T.Group();
officeGroup.position.set(18.0, 0, 0);
scene.add(officeGroup);

const officeFloorMat = makeMaterial(T, 'MT103', { color: 0x6f7b77, roughness: 0.32, metalness: 0.06 });
officeFloorMat.name = 'officeFloor';
const officeFloor = new T.Mesh(new T.BoxGeometry(9.0, 0.1, 9.0), officeFloorMat);
officeFloor.position.set(0, -0.05, -0.5);
officeFloor.receiveShadow = true;
officeGroup.add(officeFloor);

// Warm cream lime-plaster wall + dark teak wainscoting + trim molding
const offWallMat = new T.MeshStandardMaterial({ map: groundTex('#dfd1b4', ['#cfc0a2', '#e8dcc2', '#c3b394'], 31, 3), roughness: 0.86 });
const offDadoMat = new T.MeshStandardMaterial({ color: 0x5c3622, roughness: 0.72 });
const trimWoodMat = new T.MeshStandardMaterial({ color: 0x432415, roughness: 0.65 });

const offBackWall = new T.Mesh(new T.BoxGeometry(8.8, 4.4, 0.22), offWallMat);
offBackWall.position.set(0, 2.2, -3.4);
offBackWall.receiveShadow = true;
const offDado = new T.Mesh(new T.BoxGeometry(8.8, 1.05, 0.25), offDadoMat);
offDado.position.set(0, 0.525, -3.38);
const offDadoRail = new T.Mesh(new T.BoxGeometry(8.8, 0.08, 0.29), trimWoodMat);
offDadoRail.position.set(0, 1.07, -3.37);
const offLeftWall = new T.Mesh(new T.BoxGeometry(0.22, 4.4, 8.2), offWallMat);
offLeftWall.position.set(-4.3, 2.2, -0.5);
const offRightWall = new T.Mesh(new T.BoxGeometry(0.22, 4.4, 8.2), offWallMat);
offRightWall.position.set(4.3, 2.2, -0.5);
officeGroup.add(offBackWall, offDado, offDadoRail, offLeftWall, offRightWall);

// Detailed Window Frame with Horizontal Venetian Blinds (Ref-4 style!)
const winGrp = new T.Group();
winGrp.position.set(-2.15, 2.15, -3.26);
const winBack = new T.Mesh(new T.PlaneGeometry(1.42, 1.24), new T.MeshStandardMaterial({ color: 0xbfe0fa, emissive: 0x8cbde8, emissiveIntensity: 0.45, roughness: 0.3 }));
const winFrameT = new T.Mesh(new T.BoxGeometry(1.56, 0.09, 0.12), trimWoodMat);
winFrameT.position.y = 0.64;
const winFrameB = new T.Mesh(new T.BoxGeometry(1.62, 0.10, 0.16), trimWoodMat);
winFrameB.position.y = -0.64;
winGrp.add(winBack, winFrameT, winFrameB);
for (const wx of [-0.74, 0, 0.74]) {
  const m = new T.Mesh(new T.BoxGeometry(0.08, 1.32, 0.11), trimWoodMat);
  m.position.x = wx;
  winGrp.add(m);
}
for (let slat = -0.45; slat <= 0.45; slat += 0.16) {
  const b = new T.Mesh(new T.BoxGeometry(1.38, 0.03, 0.06), offWallMat);
  b.position.set(0, slat, 0.02);
  b.rotation.x = 0.25;
  winGrp.add(b);
}
addInkOutlines(winGrp, { angle: 30, opacity: 0.85 });
officeGroup.add(winGrp);

// Round Analog Office Wall Clock (Ref-4 benchmark!)
const clockTex = (() => {
  const el = document.createElement('canvas');
  el.width = 256; el.height = 256;
  const g = el.getContext('2d');
  g.fillStyle = '#efe9d8'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = '#1b1422'; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
    g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    g.lineWidth = 5; g.stroke();
  }
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 56); g.lineWidth = 7; g.stroke();
  g.beginPath(); g.moveTo(128, 128); g.lineTo(182, 148); g.lineWidth = 6; g.stroke();
  const tx = new T.CanvasTexture(el); tx.colorSpace = T.SRGBColorSpace; return tx;
})();
const wallClock = new T.Mesh(
  new T.CylinderGeometry(0.28, 0.28, 0.06, 20),
  [new T.MeshStandardMaterial({ color: 0x8f2222, roughness: 0.5 }), new T.MeshStandardMaterial({ map: clockTex, roughness: 0.65 }), new T.MeshStandardMaterial({ color: 0x2a2a2a })],
);
wallClock.rotation.x = Math.PI / 2;
wallClock.position.set(1.55, 2.55, -3.26);
addInkOutlines(wallClock, { angle: 35, opacity: 0.8 });
officeGroup.add(wallClock);

// Municipal Signage + Steel Almirah
const offBoardTex = makeSignTex(
  [{ text: 'NAGAR PALIKA', font: 'bold 36px Arial', col: '#ffdf78' }, { text: 'PROPERTY TAX OFFICE', font: 'bold 30px Arial', col: '#ffffff' }],
  '#1f473f',
  '#cf9e3e',
);
const offBoard = new T.Mesh(new T.BoxGeometry(1.70, 0.54, 0.06), new T.MeshStandardMaterial({ map: offBoardTex, roughness: 0.65 }));
offBoard.position.set(0.15, 2.22, -3.26);
addInkOutlines(offBoard, { angle: 30, opacity: 0.88 });
officeGroup.add(offBoard);

const cabinet = build3DProp(T, 'PR017', { matFn: (id) => makeMaterial(T, id) });
cabinet.position.set(2.35, 0, -2.65);
cabinet.rotation.y = -0.35;
addInkOutlines(cabinet, { angle: 30, opacity: 0.82 });
officeGroup.add(cabinet);

// Hanging Green-Enamel Banker Lamp + Ceiling Fan
const lampShade = new T.Mesh(
  new T.ConeGeometry(0.30, 0.20, 16, 1, true),
  new T.MeshStandardMaterial({ color: 0x195e4c, roughness: 0.42, side: T.DoubleSide }),
);
lampShade.position.set(0, 2.78, -0.65);
const lampBulb = new T.Mesh(new T.SphereGeometry(0.07, 12, 12), new T.MeshBasicMaterial({ color: 0xffeba8 }));
lampBulb.position.set(0, 2.70, -0.65);
const lampCord = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.4, 8), ironMat);
lampCord.position.set(0, 3.45, -0.65);
addInkOutlines(lampShade, { angle: 35, opacity: 0.85 });
officeGroup.add(lampShade, lampBulb, lampCord);

const officeFan = new T.Group();
officeFan.position.set(-0.35, 2.98, -1.55);
const fanHub = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.14, 12), hiveTrim);
const fanRod = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.85, 8), ironMat);
fanRod.position.y = 0.45;
officeFan.add(fanHub, fanRod);
for (let bi = 0; bi < 3; bi++) {
  const blade = new T.Mesh(new T.BoxGeometry(0.75, 0.018, 0.16), hiveWood);
  const pivot = new T.Group();
  pivot.rotation.y = (bi * Math.PI * 2) / 3;
  blade.position.x = 0.42;
  blade.castShadow = true;
  pivot.add(blade);
  officeFan.add(pivot);
}
addInkOutlines(officeFan, { angle: 32, opacity: 0.78 });
officeGroup.add(officeFan);

// Detailed Drawer-Paneled Teak Desk (with 3 drawers, brass cup pulls, knee-well, ink outlines!)
const deskGrp = new T.Group();
deskGrp.position.set(0.46, 0, -0.76);
const deskTeak = makeMaterial(T, 'MT001', { color: 0x7c4628, roughness: 0.56 });
const deskTopMat = new T.MeshStandardMaterial({ color: 0x562c18, roughness: 0.38 });
const brassMat = new T.MeshStandardMaterial({ color: 0xd9aa3c, metalness: 0.82, roughness: 0.24 });

const deskPedL = new T.Mesh(new T.BoxGeometry(0.50, 0.76, 0.78), deskTeak);
deskPedL.position.set(-0.56, 0.38, 0);
const deskPedR = new T.Mesh(new T.BoxGeometry(0.50, 0.76, 0.78), deskTeak);
deskPedR.position.set(0.56, 0.38, 0);
const deskKnee = new T.Mesh(new T.BoxGeometry(0.66, 0.62, 0.08), deskTeak);
deskKnee.position.set(0, 0.44, -0.25);
const deskTop = new T.Mesh(new T.BoxGeometry(1.80, 0.058, 0.90), deskTopMat);
deskTop.position.set(0, 0.785, 0);
deskPedL.castShadow = deskPedR.castShadow = deskTop.castShadow = true;
deskPedL.receiveShadow = deskPedR.receiveShadow = deskTop.receiveShadow = true;
deskGrp.add(deskPedL, deskPedR, deskKnee, deskTop);

// Visible front drawers + brass handles facing camera (+Z)
for (const px of [-0.56, 0.56]) {
  for (let di = 0; di < 3; di++) {
    const df = new T.Mesh(new T.BoxGeometry(0.42, 0.20, 0.03), deskTopMat);
    df.position.set(px, 0.16 + di * 0.23, 0.40);
    const pull = new T.Mesh(new T.BoxGeometry(0.11, 0.025, 0.035), brassMat);
    pull.position.set(px, 0.16 + di * 0.23, 0.425);
    deskGrp.add(df, pull);
  }
}
addInkOutlines(deskGrp, { angle: 28, opacity: 0.9 });
officeGroup.add(deskGrp, createContactPool(1.1, 0.55, '#140c2b'));

// Desk Props: Bahi Khata stack, cutting chai glass, brass inkwell & paperweight, non-glowing Rulebook & Paper!
for (let i = 0; i < 3; i++) {
  const b = new T.Group();
  const cov = new T.Mesh(new T.BoxGeometry(0.30, 0.048, 0.38), ledgerMat);
  const pgs = new T.Mesh(new T.BoxGeometry(0.28, 0.038, 0.36), pageEdgeMat);
  pgs.position.x = 0.01;
  b.add(cov, pgs);
  b.position.set(-0.28, 0.838 + i * 0.05, -0.94);
  b.rotation.y = (i - 1) * 0.14;
  addInkOutlines(b, { angle: 30, opacity: 0.85 });
  officeGroup.add(b);
}
const brassWeight = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 0.07, 14), brassMat);
brassWeight.position.set(1.02, 0.848, -0.58);
addInkOutlines(brassWeight, { angle: 35, opacity: 0.8 });
const stampPad = new T.Mesh(new T.BoxGeometry(0.14, 0.028, 0.10), ledgerMat);
stampPad.position.set(0.84, 0.83, -0.56);
addInkOutlines(stampPad, { angle: 30, opacity: 0.85 });
officeGroup.add(brassWeight, stampPad);

// Open "TAX RULEBOOK • PAGE 4" — matte parchment (#ded2b4, roughness 0.88 -> ZERO glow!)
const ruleBookGrp = new T.Group();
ruleBookGrp.position.set(0.42, 0.83, -0.66);
const ruleTex = makeSignTex(
  [
    { text: 'TAX RULEBOOK • PAGE 4', font: 'bold 34px Arial', col: '#9b1c28' },
    { text: 'SEC 1-d-1: KHETI EXEMPT', font: 'bold 36px Arial', col: '#1b1422' },
    { text: 'COW / GOAT / BEES = 90% OFF', font: 'bold 28px Arial', col: '#0b6b41' },
  ],
  '#ddd0b0',
  '#8c1824',
  '#1b1422',
  512,
  320,
);
const rulePage = new T.Mesh(new T.BoxGeometry(0.48, 0.034, 0.34), new T.MeshStandardMaterial({ map: ruleTex, roughness: 0.88 }));
const ruleSpine = new T.Mesh(new T.BoxGeometry(0.50, 0.022, 0.36), ledgerMat);
ruleSpine.position.y = -0.014;
ruleBookGrp.add(ruleSpine, rulePage);
addInkOutlines(ruleBookGrp, { angle: 30, opacity: 0.9 });
officeGroup.add(ruleBookGrp);

const sethPaper = new T.Mesh(
  new T.BoxGeometry(0.28, 0.012, 0.34),
  new T.MeshStandardMaterial({ map: zeroDocTex, roughness: 0.88 }),
);
sethPaper.position.set(-0.32, 0.822, -0.52);
addInkOutlines(sethPaper, { angle: 30, opacity: 0.9 });
officeGroup.add(sethPaper);

// ============================================================================
// STAGE 3 (x ~ 36): SUNLIT COUNTRYSIDE FARM & SCULPTED INK-OUTLINED ANIMALS
// ============================================================================
const farmGroup = new T.Group();
farmGroup.position.set(36.0, 0, 0);
scene.add(farmGroup);

const farmFloor = new T.Mesh(
  new T.PlaneGeometry(18, 18),
  new T.MeshStandardMaterial({ map: groundTex('#588735', ['#416b25', '#76a449', '#34581d'], 88, 5), roughness: 0.90 }),
);
farmFloor.rotation.x = -Math.PI / 2;
farmFloor.receiveShadow = true;
farmGroup.add(farmFloor);

const farmGrass = makeGrass({
  n: 2600,
  seed: 303,
  place: (r) => {
    const x = (r() - 0.5) * 10.5;
    const z = (r() - 0.5) * 8.0;
    return z > 2.2 ? null : [x, z];
  },
  h: [0.15, 0.36],
  w: [0.022, 0.042],
  hue: [0.22, 0.27],
  sat: [0.64, 0.82],
  lig: [0.38, 0.54],
  tuft: [5, 0.18],
});
farmGroup.add(farmGrass);

const farmTree = createTreeMesh({ seed: 31, foliage: FOLIAGE.summer, trunkH: 2.5, cardsPerM2: 11, sun: [-0.52, 0.50, 0.65] });
farmTree.position.set(-2.9, 0, -3.2);
farmGroup.add(farmTree);

// Ink-outlined split-rail pasture fence
const fenceGrp = new T.Group();
for (let fx = -3.8; fx <= 3.8; fx += 1.25) {
  const post = new T.Mesh(new T.CylinderGeometry(0.055, 0.068, 0.98, 8), hiveTrim);
  post.position.set(fx, 0.49, -2.1);
  post.castShadow = true;
  fenceGrp.add(post);
}
for (const ry of [0.36, 0.74]) {
  const railBar = new T.Mesh(new T.BoxGeometry(7.8, 0.075, 0.055), hiveTrim);
  railBar.position.set(0, ry, -2.1);
  fenceGrp.add(railBar);
}
addInkOutlines(fenceGrp, { angle: 32, opacity: 0.85 });
farmGroup.add(fenceGrp);

// Detailed Red Clapboard Barn + Pitched Eaves + White Trim + Spinning Windmill
const barnGrp = new T.Group();
const barnWood = new T.MeshStandardMaterial({ color: 0xa13527, roughness: 0.78 });
const barnRoofMat = new T.MeshStandardMaterial({ color: 0x5c3726, roughness: 0.68 });
const trimWhite = new T.MeshStandardMaterial({ color: 0xeae1cd, roughness: 0.72 });
const barnBody = new T.Mesh(new T.BoxGeometry(2.9, 1.9, 2.2), barnWood);
barnBody.position.set(1.85, 0.95, -4.4);
barnBody.castShadow = barnBody.receiveShadow = true;
const barnRoof = new T.Mesh(new T.ConeGeometry(2.45, 1.15, 4), barnRoofMat);
barnRoof.position.set(1.85, 2.45, -4.4);
barnRoof.rotation.y = Math.PI / 4;
const barnDoor = new T.Mesh(new T.BoxGeometry(1.05, 1.32, 0.10), hiveTrim);
barnDoor.position.set(1.85, 0.66, -3.28);
const bX1 = new T.Mesh(new T.BoxGeometry(0.95, 0.08, 0.13), trimWhite);
bX1.position.set(1.85, 0.68, -3.27); bX1.rotation.z = 0.68;
const bX2 = new T.Mesh(new T.BoxGeometry(0.95, 0.08, 0.13), trimWhite);
bX2.position.set(1.85, 0.68, -3.27); bX2.rotation.z = -0.68;
const loftDoor = new T.Mesh(new T.BoxGeometry(0.52, 0.52, 0.10), trimWhite);
loftDoor.position.set(1.85, 1.62, -3.28);
const millTower = new T.Mesh(new T.CylinderGeometry(0.10, 0.24, 3.25, 8), ironMat);
millTower.position.set(-1.6, 1.625, -4.2);
barnGrp.add(barnBody, barnRoof, barnDoor, bX1, bX2, loftDoor, millTower);

const farmWindmill = new T.Group();
farmWindmill.position.set(-1.6, 3.12, -4.02);
for (let wi = 0; wi < 6; wi++) {
  const blade = new T.Mesh(new T.BoxGeometry(0.14, 0.96, 0.025), tinLidMat);
  const piv = new T.Group();
  piv.rotation.z = (wi * Math.PI * 2) / 6;
  blade.position.y = 0.52;
  piv.add(blade);
  farmWindmill.add(piv);
}
barnGrp.add(farmWindmill);
addInkOutlines(barnGrp, { angle: 30, opacity: 0.85 });
farmGroup.add(barnGrp);

// Multi-Jointed Ink-Outlined Gir Desi Cow (articulated haunches/knees, dewlap, tapered muzzle, nodding head!)
let farmCowHead = null;
let farmGoatHead = null;
function buildCow() {
  const g = new T.Group();
  const whiteMat = new T.MeshStandardMaterial({ color: 0xf0e7d6, roughness: 0.78 });
  const patchMat = new T.MeshStandardMaterial({ color: 0x7b3e22, roughness: 0.82 });
  const pinkMat = new T.MeshStandardMaterial({ color: 0xe2a29d, roughness: 0.68 });
  const hornMat = new T.MeshStandardMaterial({ color: 0x352721, roughness: 0.52 });

  const ribcage = new T.Mesh(new T.SphereGeometry(0.27, 14, 14), whiteMat);
  ribcage.scale.set(1.55, 0.98, 0.86);
  ribcage.position.set(-0.02, 0.64, 0);
  ribcage.castShadow = true;
  const spot1 = new T.Mesh(new T.SphereGeometry(0.20, 12, 12), patchMat);
  spot1.scale.set(1.2, 0.88, 0.92);
  spot1.position.set(-0.08, 0.71, 0.04);
  const hump = new T.Mesh(new T.SphereGeometry(0.15, 12, 12), whiteMat);
  hump.scale.set(1.15, 1.0, 0.85);
  hump.position.set(0.24, 0.90, 0);
  const neck = new T.Mesh(new T.CylinderGeometry(0.12, 0.17, 0.34, 12), whiteMat);
  neck.position.set(0.35, 0.74, 0);
  neck.rotation.z = -0.62;
  const dewlap = new T.Mesh(new T.SphereGeometry(0.10, 10, 10), whiteMat);
  dewlap.scale.set(0.95, 1.35, 0.42);
  dewlap.position.set(0.38, 0.56, 0);

  const headGrp = new T.Group();
  headGrp.position.set(0.49, 0.84, 0);
  const skull = new T.Mesh(new T.SphereGeometry(0.14, 14, 14), patchMat);
  skull.scale.set(1.15, 0.92, 0.86);
  const snout = new T.Mesh(new T.CylinderGeometry(0.068, 0.082, 0.16, 12), pinkMat);
  snout.rotation.z = Math.PI / 2;
  snout.position.set(0.15, -0.04, 0);
  headGrp.add(skull, snout);
  for (const sz of [-1, 1]) {
    const ear = new T.Mesh(new T.SphereGeometry(0.065, 8, 8), patchMat);
    ear.scale.set(0.7, 0.45, 1.45);
    ear.position.set(-0.04, 0.02, sz * 0.135);
    const horn = new T.Mesh(new T.ConeGeometry(0.025, 0.14, 10), hornMat);
    horn.position.set(0.0, 0.13, sz * 0.075);
    horn.rotation.set(sz * 0.35, 0, -0.25);
    const eye = new T.Mesh(new T.SphereGeometry(0.022, 8, 8), darkSlotMat);
    eye.position.set(0.07, 0.03, sz * 0.10);
    headGrp.add(ear, horn, eye);
  }
  farmCowHead = headGrp;

  const udder = new T.Mesh(new T.SphereGeometry(0.10, 10, 10), pinkMat);
  udder.position.set(-0.22, 0.40, 0);
  const tail = new T.Mesh(new T.CylinderGeometry(0.016, 0.013, 0.38, 8), whiteMat);
  tail.position.set(-0.46, 0.56, 0);
  tail.rotation.z = -0.32;
  const tuft = new T.Mesh(new T.SphereGeometry(0.036, 8, 8), patchMat);
  tuft.position.set(-0.52, 0.38, 0);

  for (const [lx, lz] of [[-0.26, -0.12], [-0.26, 0.12], [0.22, -0.12], [0.22, 0.12]]) {
    const thigh = new T.Mesh(new T.CylinderGeometry(0.056, 0.042, 0.28, 10), whiteMat);
    thigh.position.set(lx, 0.39, lz);
    const shin = new T.Mesh(new T.CylinderGeometry(0.038, 0.030, 0.24, 10), whiteMat);
    shin.position.set(lx, 0.15, lz);
    const hoof = new T.Mesh(new T.CylinderGeometry(0.034, 0.040, 0.06, 10), hornMat);
    hoof.position.set(lx, 0.03, lz);
    g.add(thigh, shin, hoof);
  }
  g.add(ribcage, spot1, hump, neck, dewlap, headGrp, udder, tail, tuft);
  addInkOutlines(g, { angle: 56, opacity: 0.50 });
  g.add(createContactPool(0.55, 0.58, '#140c2b'));
  return g;
}

function buildGoat() {
  const g = new T.Group();
  const coat = new T.MeshStandardMaterial({ color: 0x9b6b49, roughness: 0.84 });
  const cream = new T.MeshStandardMaterial({ color: 0xe6d7be, roughness: 0.80 });
  const hoofMat = new T.MeshStandardMaterial({ color: 0x261a18, roughness: 0.65 });

  const torso = new T.Mesh(new T.SphereGeometry(0.16, 12, 12), coat);
  torso.scale.set(1.45, 0.92, 0.82);
  torso.position.set(0, 0.42, 0);
  torso.castShadow = true;
  const neck = new T.Mesh(new T.CylinderGeometry(0.068, 0.092, 0.26, 12), coat);
  neck.position.set(0.19, 0.51, 0);
  neck.rotation.z = -0.58;

  const headGrp = new T.Group();
  headGrp.position.set(0.28, 0.61, 0);
  const skull = new T.Mesh(new T.SphereGeometry(0.095, 12, 12), cream);
  skull.scale.set(1.28, 0.88, 0.78);
  const beard = new T.Mesh(new T.ConeGeometry(0.034, 0.09, 8), coat);
  beard.position.set(0.05, -0.10, 0);
  beard.rotation.z = Math.PI - 0.25;
  headGrp.add(skull, beard);
  for (const sz of [-1, 1]) {
    const horn = new T.Mesh(new T.ConeGeometry(0.02, 0.13, 8), hoofMat);
    horn.position.set(-0.02, 0.10, sz * 0.042);
    horn.rotation.z = 0.48;
    const ear = new T.Mesh(new T.CylinderGeometry(0.022, 0.018, 0.09, 6), coat);
    ear.position.set(-0.03, -0.01, sz * 0.085);
    ear.rotation.x = sz * 1.1;
    const eye = new T.Mesh(new T.SphereGeometry(0.015, 8, 8), darkSlotMat);
    eye.position.set(0.05, 0.02, sz * 0.064);
    headGrp.add(horn, ear, eye);
  }
  farmGoatHead = headGrp;
  const bobtail = new T.Mesh(new T.SphereGeometry(0.044, 8, 8), cream);
  bobtail.position.set(-0.24, 0.51, 0);
  for (const [lx, lz] of [[-0.14, -0.08], [-0.14, 0.08], [0.14, -0.08], [0.14, 0.08]]) {
    const leg = new T.Mesh(new T.CylinderGeometry(0.030, 0.022, 0.34, 8), coat);
    leg.position.set(lx, 0.20, lz);
    const hoof = new T.Mesh(new T.CylinderGeometry(0.024, 0.028, 0.04, 8), hoofMat);
    hoof.position.set(lx, 0.02, lz);
    g.add(leg, hoof);
  }
  g.add(torso, neck, headGrp, bobtail);
  addInkOutlines(g, { angle: 56, opacity: 0.48 });
  g.add(createContactPool(0.35, 0.55, '#140c2b'));
  return g;
}

const farmCow = buildCow();
farmCow.position.set(-0.32, 0, -0.25);
farmCow.rotation.y = 0.32;
const farmGoat = buildGoat();
farmGoat.position.set(0.36, 0, 0.26);
farmGoat.rotation.y = -0.45;
const farmHive = buildLangstrothHive(9);
farmHive.position.set(0.92, 0, -0.05);
farmHive.rotation.y = -0.25;

// Hay Trough + Milk Bucket + Flipping "90% TAX OFF" Agri Sign on Farm!
const troughGrp = new T.Group();
troughGrp.position.set(0.45, 0, -0.58);
const troughBox = new T.Mesh(new T.BoxGeometry(0.55, 0.24, 0.28), hiveTrim);
troughBox.position.y = 0.12;
const hayMound = new T.Mesh(new T.BoxGeometry(0.48, 0.12, 0.22), new T.MeshStandardMaterial({ color: 0xdfb24c, roughness: 0.88 }));
hayMound.position.y = 0.24;
troughGrp.add(troughBox, hayMound);
addInkOutlines(troughGrp, { angle: 30, opacity: 0.85 });

const farmSignGrp = new T.Group();
farmSignGrp.position.set(0.95, 0, -1.15);
const fPost = new T.Mesh(new T.CylinderGeometry(0.032, 0.036, 1.32, 8), hiveTrim);
fPost.position.set(0, 0.66, -0.045);
const fBoardTex = makeSignTex(
  [{ text: 'KHETI EXEMPT', font: 'bold 34px Arial', col: '#ffdf78' }, { text: '90% TAX OFF', font: 'bold 60px Arial', col: '#ffffff' }],
  '#0f5c3a',
  '#e0b44b',
);
const fBoard = new T.Mesh(new T.BoxGeometry(0.88, 0.48, 0.04), new T.MeshStandardMaterial({ map: fBoardTex, roughness: 0.65 }));
fBoard.position.set(0, 1.25, 0.015);
farmSignGrp.add(fPost, fBoard);
addInkOutlines(farmSignGrp, { angle: 30, opacity: 0.88 });

farmGroup.add(farmCow, farmGoat, farmHive, troughGrp, farmSignGrp);
addBeeSwarmAround(farmGroup, [0.92, 0.54, -0.05], 5, 0.22, 9);

// ============================================================================
// STAGE 4 (x ~ 54): LUXURY 5-ACRE ESTATE + PARKED SEDAN + SATELLITE AUDIT
// ============================================================================
const villaGroup = new T.Group();
villaGroup.position.set(54.0, 0, 0);
scene.add(villaGroup);

const villaLawn = new T.Mesh(
  new T.PlaneGeometry(20, 20),
  new T.MeshStandardMaterial({ map: groundTex('#4f8a3c', ['#3f7430', '#66a352', '#355f27'], 99, 5), roughness: 0.88 }),
);
villaLawn.rotation.x = -Math.PI / 2;
villaLawn.receiveShadow = true;
villaGroup.add(villaLawn);

const villaGrass = makeGrass({
  n: 2000,
  seed: 555,
  place: (r) => {
    const x = (r() - 0.5) * 11.5;
    const z = (r() - 0.5) * 9.5;
    if (z < -1.5 && x < 0.8) return null; // leave driveway/plinth crisp
    return [x, z];
  },
  h: [0.09, 0.20],
  w: [0.02, 0.038],
  hue: [0.23, 0.28],
  sat: [0.60, 0.78],
  lig: [0.36, 0.52],
});
villaGroup.add(villaGrass);

// Paved stone driveway in front of mansion portico
const driveway = new T.Mesh(
  new T.BoxGeometry(4.4, 0.02, 2.2),
  new T.MeshStandardMaterial({ map: groundTex('#86817a', ['#726e68', '#98938b'], 55, 2), roughness: 0.82 }),
);
driveway.position.set(-1.1, 0.01, -0.8);
driveway.receiveShadow = true;
villaGroup.add(driveway);

// Detailed 2-Story Terracotta-Roof Luxury Villa (stepped plinth, pitched roof, dark-mullion glass doors, balcony!)
const villaArchGrp = new T.Group();
const marbleMat = new T.MeshStandardMaterial({ map: groundTex('#ede4d3', ['#ded4c2', '#f5ede0'], 66, 2), roughness: 0.45 });
const roofTileMat = new T.MeshStandardMaterial({ color: 0x8a372a, roughness: 0.68 });
const glassDarkMat = new T.MeshStandardMaterial({ color: 0x263f54, roughness: 0.18, metalness: 0.45 });

const plinth = new T.Mesh(new T.BoxGeometry(5.6, 0.22, 3.4), stoneMat);
plinth.position.set(-1.1, 0.11, -3.2);
const lowerBody = new T.Mesh(new T.BoxGeometry(5.2, 1.55, 2.9), marbleMat);
lowerBody.position.set(-1.1, 0.99, -3.2);
const upperBody = new T.Mesh(new T.BoxGeometry(4.8, 1.40, 2.5), marbleMat);
upperBody.position.set(-1.1, 2.46, -3.2);
const midCornice = new T.Mesh(new T.BoxGeometry(5.4, 0.12, 3.1), curbMat);
midCornice.position.set(-1.1, 1.76, -3.2);
const hipRoof = new T.Mesh(new T.ConeGeometry(3.85, 1.05, 4), roofTileMat);
hipRoof.position.set(-1.1, 3.68, -3.2);
hipRoof.rotation.y = Math.PI / 4;
lowerBody.castShadow = upperBody.castShadow = hipRoof.castShadow = true;
lowerBody.receiveShadow = upperBody.receiveShadow = true;
villaArchGrp.add(plinth, lowerBody, upperBody, midCornice, hipRoof);

// Portico Columns + Bases + Capitals
for (const px of [-2.85, -1.75, -0.45, 0.65]) {
  const base = new T.Mesh(new T.BoxGeometry(0.32, 0.18, 0.32), curbMat);
  base.position.set(px, 0.29, -1.65);
  const col = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 1.48, 12), marbleMat);
  col.position.set(px, 1.04, -1.65);
  col.castShadow = true;
  const cap = new T.Mesh(new T.BoxGeometry(0.30, 0.12, 0.30), curbMat);
  cap.position.set(px, 1.74, -1.65);
  villaArchGrp.add(base, col, cap);
}

// Recessed Multi-Pane Glass Windows & French Doors with Dark Frames (zero glowing yellow squares!)
for (const [wx, wy, ww, wh] of [[-2.30, 0.95, 0.72, 1.05], [-1.10, 0.98, 0.88, 1.32], [0.10, 0.95, 0.72, 1.05], [-2.20, 2.48, 0.68, 0.78], [-1.10, 2.48, 0.84, 0.78], [0.00, 2.48, 0.68, 0.78]]) {
  const frame = new T.Mesh(new T.BoxGeometry(ww + 0.10, wh + 0.10, 0.08), trimWoodMat);
  frame.position.set(wx, wy, -1.74);
  const pane = new T.Mesh(new T.PlaneGeometry(ww, wh), glassDarkMat);
  pane.position.set(wx, wy, -1.69);
  const mullionV = new T.Mesh(new T.BoxGeometry(0.035, wh, 0.04), trimWoodMat);
  mullionV.position.set(wx, wy, -1.68);
  const mullionH = new T.Mesh(new T.BoxGeometry(ww, 0.035, 0.04), trimWoodMat);
  mullionH.position.set(wx, wy, -1.68);
  villaArchGrp.add(frame, pane, mullionV, mullionH);
}
addInkOutlines(villaArchGrp, { angle: 30, opacity: 0.82 });
villaGroup.add(villaArchGrp);

// Sleek Burgundy Luxury Sedan in Driveway (custom Ricks-Clips proportioned sedan, no boxy Taxi bricks!)
function buildLuxurySedan() {
  const g = new T.Group();
  const bodyPaint = new T.MeshStandardMaterial({ color: 0x6b1420, roughness: 0.28, metalness: 0.35 });
  const cabinGlass = new T.MeshStandardMaterial({ color: 0x1a2836, roughness: 0.14, metalness: 0.45 });
  const chromeMat = new T.MeshStandardMaterial({ color: 0xd4dae3, roughness: 0.24, metalness: 0.72 });
  const darkTrim = new T.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.72 });
  const tireMat = new T.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.86 });

  // Sculpted luxury sedan silhouette: lower splitter + main coachwork + greenhouse cabin
  const splitter = new T.Mesh(new T.BoxGeometry(2.34, 0.08, 1.06), darkTrim);
  splitter.position.set(0, 0.16, 0);
  const chassis = new T.Mesh(new T.BoxGeometry(2.28, 0.32, 1.04), bodyPaint);
  chassis.position.set(0, 0.34, 0);
  chassis.castShadow = true;
  const grille = new T.Mesh(new T.BoxGeometry(0.05, 0.15, 0.56), chromeMat);
  grille.position.set(1.13, 0.34, 0);

  // Sloped windshield + fastback cabin greenhouse
  const roof = new T.Mesh(new T.BoxGeometry(1.08, 0.28, 0.88), bodyPaint);
  roof.position.set(-0.08, 0.62, 0);
  roof.castShadow = true;
  const winBand = new T.Mesh(new T.BoxGeometry(1.02, 0.20, 0.91), cabinGlass);
  winBand.position.set(-0.08, 0.60, 0);
  const windshield = new T.Mesh(new T.BoxGeometry(0.44, 0.04, 0.86), cabinGlass);
  windshield.position.set(0.54, 0.55, 0);
  windshield.rotation.z = -0.62;
  const rearGlass = new T.Mesh(new T.BoxGeometry(0.40, 0.04, 0.86), cabinGlass);
  rearGlass.position.set(-0.68, 0.55, 0);
  rearGlass.rotation.z = 0.52;

  for (const [hx, hz] of [[1.13, -0.34], [1.13, 0.34]]) {
    const hl = new T.Mesh(new T.BoxGeometry(0.04, 0.075, 0.14), new T.MeshStandardMaterial({ color: 0xfff0b8, roughness: 0.25 }));
    hl.position.set(hx, 0.38, hz);
    g.add(hl);
  }
  for (const [wx, wz] of [[-0.70, -0.50], [-0.70, 0.50], [0.72, -0.50], [0.72, 0.50]]) {
    const tire = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.13, 16), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, 0.19, wz);
    const rim = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.14, 12), chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(wx, 0.19, wz);
    g.add(tire, rim);
  }
  g.add(splitter, chassis, grille, roof, winBand, windshield, rearGlass);
  addInkOutlines(g, { angle: 40, opacity: 0.78 });
  g.add(createContactPool(1.40, 0.54, '#140c2b'));
  return g;
}
const sedan = buildLuxurySedan();
sedan.scale.setScalar(0.92);
sedan.position.set(-0.85, 0, -0.74);
sedan.rotation.y = 0.20;
villaGroup.add(sedan);

// Manicured Privacy Hedge & Corner Beehives
const hedgeMat = new T.MeshStandardMaterial({ color: 0x2c5c29, roughness: 0.90 });
const hedge = new T.Mesh(new T.BoxGeometry(2.5, 0.56, 0.42), hedgeMat);
hedge.position.set(1.95, 0.28, -1.55);
hedge.castShadow = true;
addInkOutlines(hedge, { angle: 35, opacity: 0.78 });
villaGroup.add(hedge);

const villaHives = [];
for (let i = 0; i < 4; i++) {
  const vh = buildLangstrothHive(i + 15);
  vh.position.set(1.42 + (i % 2) * 0.58, 0, -0.08 + Math.floor(i / 2) * 0.54);
  vh.rotation.y = -0.25;
  villaGroup.add(vh);
  addBeeSwarmAround(villaGroup, [vh.position.x, 0.54, vh.position.z], 3, 0.20, 20 + i);
  villaHives.push(vh);
}

// 3D Satellite Radar Scan Grid + Penalty Notice Board (shot_06 orbital audit!)
const satScanGrp = new T.Group();
satScanGrp.position.set(0, 0.04, -0.5);
const gridHelper = new T.GridHelper(12, 16, 0xff3b4d, 0x2ee6ff);
gridHelper.userData.auditSkip = true;
satScanGrp.add(gridHelper);
const scanBeam = new T.Mesh(
  new T.BoxGeometry(12.0, 0.05, 0.22),
  new T.MeshBasicMaterial({ color: 0xff3b4d, transparent: true, opacity: 0.75 }),
);
satScanGrp.add(scanBeam);
const targetRing = new T.Mesh(
  new T.RingGeometry(0.85, 1.05, 32),
  new T.MeshBasicMaterial({ color: 0xff2b3d, side: T.DoubleSide }),
);
targetRing.rotation.x = -Math.PI / 2;
targetRing.position.set(1.85, 0.07, 0.15);
satScanGrp.add(targetRing);

// Physical 3D "200% PENALTY" red notice board rising onto villa lawn during satellite lock!
const penaltyTex = makeSignTex(
  [{ text: 'SATELLITE AUDIT', font: 'bold 34px Arial', col: '#ffdf78' }, { text: '200% PENALTY', font: 'bold 54px Arial', col: '#ffffff' }],
  '#9c1522',
  '#ffcf59',
);
const penaltySign = new T.Mesh(new T.BoxGeometry(1.16, 0.58, 0.05), new T.MeshStandardMaterial({ map: penaltyTex, roughness: 0.62 }));
penaltySign.position.set(0.35, 0.74, -0.40);
penaltySign.rotation.y = 0.12;
const pPost = new T.Mesh(new T.CylinderGeometry(0.032, 0.036, 0.72, 8), ironMat);
pPost.position.set(0.35, 0.36, -0.46);
satScanGrp.add(penaltySign, pPost);
satScanGrp.visible = false;
villaGroup.add(satScanGrp);

// ============================================================================
// DYNAMIC LIGHTPOST + DEPTH AUDIT + 3D ACTOR LITCARD FACTORIES
// ============================================================================
let lightPost = null;
let depthAudit = null;

function ensurePost() {
  const w = renderer.domElement.width || 810;
  const h = renderer.domElement.height || 1440;
  if (!lightPost || lightPost.w !== w || lightPost.h !== h) {
    lightPost?.dispose();
    lightPost = new LightPost(w, h, { samples: 2 });
  }
  return lightPost;
}

export function createActorCard(id, w = 2.15, h = 2.15) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const yOff = -(30 / 512) * h;
  const card = createLitCard(id, { tex, w, h, yOff, texPx: [512, 512], shadow: true, groundShadow: true });
  scene.add(card.group);

  return {
    id, w, h, canvas, ctx, tex, card,
    beginPaint() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, 512, 512);
      ctx.save();
      ctx.translate(256, 482);
      ctx.scale(2.85, 2.85);
    },
    endPaint() {
      ctx.restore();
      tex.needsUpdate = true;
    },
    updateWorld(base, camPos, roll = 0, pivot = 0) {
      card.update({ base, cam: camPos, tex, texPx: [512, 512], roll, pivot });
    },
    actorLocalToWorld(localPt, base, camPos, turn = 1) {
      const yaw = Math.atan2(camPos[0] - base[0], camPos[2] - base[2]);
      const px = 256 + localPt[0] * (turn || 1) * 2.85;
      const py = 482 + localPt[1] * 2.85;
      const localX = (px / 512 - 0.5) * w;
      const localY = ((482 - py) / 512) * h;
      return [
        base[0] + Math.cos(yaw) * localX,
        base[1] + localY,
        base[2] - Math.sin(yaw) * localX,
      ];
    },
    setVisible(v) {
      card.group.visible = v;
    },
  };
}

export function setAnimatedProps(state = {}) {
  if (state.hive4Pos) {
    plotHives[3].position.set(...state.hive4Pos);
    plotHives[3].rotation.y = state.hive4RotY ?? -0.18;
  }
  if (state.villaHive4Pos) {
    villaHives[3].position.set(...state.villaHive4Pos);
    villaHives[3].rotation.y = state.villaHive4RotY ?? -0.25;
  }
  taxStackGrp.visible = Boolean(state.showTaxStack);
  if (state.taxStackCount !== undefined) {
    taxLedgers.forEach((lg, idx) => {
      lg.visible = idx < state.taxStackCount;
    });
  }
  plotZeroCard.visible = state.showZeroCard ?? true;
  if (state.zeroCardPos) plotZeroCard.position.set(...state.zeroCardPos);
  cashPotGrp.visible = Boolean(state.showCashPot);
  if (state.sethPaperPos) sethPaper.position.set(...state.sethPaperPos);
  if (state.ruleBookLift !== undefined) ruleBookGrp.position.y = 0.83 + state.ruleBookLift;
  if (state.farmSignFlip !== undefined) farmSignGrp.rotation.y = state.farmSignFlip;
  satScanGrp.visible = Boolean(state.showSatScan);
  if (state.satScanZ !== undefined) scanBeam.position.z = state.satScanZ;
  if (state.satPulse !== undefined) {
    targetRing.scale.setScalar(1 + 0.16 * Math.sin(state.satPulse));
  }
}

export function getHive4GripWorld() {
  const p = plotHives[3].position;
  const g = plotHives[3].userData.gripLocal || [0.18, 0.36, 0];
  return [p.x + g[0] * 0.92, p.y + g[1], p.z + g[2]];
}

export function getSethPaperGripWorld() {
  return [18.0 + sethPaper.position.x - 0.10, sethPaper.position.y + 0.015, sethPaper.position.z];
}

export function getPlotZeroGripWorld() {
  return [plotZeroCard.position.x - 0.16, plotZeroCard.position.y - 0.08, plotZeroCard.position.z + 0.02];
}

export function getVillaHiveGripWorld() {
  const vh = villaHives[3];
  const g = vh.userData.gripLocal || [0.18, 0.36, 0];
  return [54.0 + vh.position.x + g[0] * 0.85, vh.position.y + 0.57, vh.position.z];
}

export function renderScene(ctx, t, camPos, camAim, fov, opts = {}) {
  const {
    stage = 'plot',
    fd = 3.2,
    ap = 0,
    bloom = 0.08,
    expo = 1.0,
    heroAt = [0, 0, 0],
    level = 1.32,
  } = opts;

  camera.position.set(...camPos);
  if (fov && camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(...camAim);
  sky.position.set(camPos[0], 0, camPos[2]);
  sky.rotation.y = t * 0.012;
  sun.position.set(camPos[0] - 12, 18, camPos[2] + 12);
  sun.target.position.set(camPos[0], 0, camPos[2] - 2);
  sun.target.updateMatrixWorld();

  // Stage-specific fog density so indoor rooms & dusk satellite stay razor-sharp
  if (stage === 'office') {
    scene.fog.color.setHex(0xe8d9be);
    scene.fog.density = 0.002;
  } else if (stage === 'satellite') {
    scene.fog.color.setHex(0x88a4cc);
    scene.fog.density = 0.007;
  } else {
    scene.fog.color.setHex(0xd8ecff);
    scene.fog.density = 0.008;
  }

  for (const b of animatedBees) {
    const a = t * b.speed + b.phase;
    b.mesh.position.set(
      b.cx + Math.cos(a) * b.r,
      b.cy + Math.sin(a * 1.7) * 0.11 + 0.06,
      b.cz + Math.sin(a) * b.r * 0.72,
    );
    b.mesh.rotation.y = -a + Math.PI * 0.5;
    const flap = Math.sin(t * 75 + b.phase) * 0.65;
    b.wingL.rotation.x = 0.65 + flap;
    b.wingR.rotation.x = -0.65 - flap;
  }
  officeFan.rotation.y = t * 3.8;
  craneBoomGrp.rotation.y = 0.35 + Math.sin(t * 0.45) * 0.25;
  farmWindmill.rotation.z = -t * 1.9;
  farmCow.rotation.z = Math.sin(t * 1.9) * 0.018;
  if (farmCowHead) farmCowHead.rotation.z = Math.sin(t * 2.8) * 0.08;
  farmGoat.rotation.z = Math.sin(t * 2.4 + 1.0) * 0.024;
  if (farmGoatHead) farmGoatHead.rotation.z = Math.sin(t * 3.5 + 0.6) * 0.10;

  if (stage === 'office') {
    setCardLights(
      [
        { pos: [18.0, 2.45, -0.65], col: '#FFE1B0', cardCol: '#FFF5DF', i: 7.2, rim: 0.45 },
        { dir: [-0.45, 0.55, 0.65], col: '#DCEEFF', i: 1.4, fill: true },
      ],
      { amb: '#7F8AD6', ambI: 0.14, at: heroAt, level: 1.28 },
    );
  } else if (stage === 'satellite') {
    setCardLights(
      [
        { dir: [-0.4, 0.68, 0.5], col: '#CFE2FF', i: 2.8, rim: 0.5 },
        { pos: [55.5, 2.0, -0.2], col: '#FF5C6C', i: 2.5, fill: true },
      ],
      { amb: '#6972C4', ambI: 0.18, at: heroAt, level: 1.25 },
    );
  } else {
    setCardLights(
      [
        { dir: [-0.52, 0.50, 0.65], col: '#FFF0D6', cardCol: '#FFF8EB', i: 3.4, rim: 0.4 },
        { dir: [0.4, 0.6, -0.5], col: '#8DB6FF', i: 0.9, fill: true },
      ],
      { amb: '#8EA2E8', ambI: 0.22, at: heroAt, level },
    );
  }

  const post = ensurePost();
  post.render(renderer, scene, camera, {
    fd,
    ap,
    bloom,
    expo,
    floors: stage === 'office' ? ['officeFloor'] : [],
    floorY: 0,
    probe: stage === 'office' ? [18.0, 1.1, -0.65] : null,
    pkey: stage === 'office' ? 'office' : null,
  });

  ctx.clearRect(0, 0, 540, 960);
  ctx.drawImage(renderer.domElement, 0, 0, 540, 960);
}

export function runDepthAudit(actorsMeta, f) {
  if (!depthAudit) depthAudit = new DepthAuditPass({ width: 432, height: 768 });
  return depthAudit.evaluate(renderer, scene, camera, actorsMeta, f);
}

export function project(x, y, z) {
  const v = new T.Vector3(x, y, z).project(camera);
  return [(1 + v.x) * 270, (1 - v.y) * 480];
}

export { palette };

import {probe as checkScene} from './lib/clearance.js'
export function measureCamera(){
 return checkScene(T,scene,camera,[],m=>m.isMesh && m!==sky && m.material?.visible!==false)
}
