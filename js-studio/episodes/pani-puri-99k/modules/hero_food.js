import * as T from '../vendor/three.module.js';
import { createContactPool } from '../lib/lightkit.js';
import { createPuriTextures, createBrushedSteelTextures, makeCanvasTex } from './pbr_textures.js';

let _puriTexSets = null;
let _steelTex = null;

function ensureFoodTextures() {
  if (!_puriTexSets) {
    _puriTexSets = [
      createPuriTextures(11),
      createPuriTextures(29),
      createPuriTextures(47),
      createPuriTextures(73),
    ];
    _steelTex = createBrushedSteelTextures();
  }
}

export function getStainlessMaterial(opts = {}) {
  ensureFoodTextures();
  return new T.MeshStandardMaterial({
    color: opts.color ?? 0xd0d7de,
    metalness: opts.metalness ?? 0.88,
    roughness: opts.roughness ?? 0.30,
    roughnessMap: _steelTex.roughnessMap,
    bumpMap: _steelTex.bumpMap,
    bumpScale: 0.0007,
    side: opts.side ?? T.FrontSide,
  });
}

// Natural golden-brown wheat pani puri shell (matte crispy roughness 0.90, organic variation, thin broken rim)
function createPuriShellGeometry(radius = 0.025, seed = 1, openTop = false) {
  let geo;
  if (!openTop) {
    geo = new T.SphereGeometry(radius, 34, 24);
  } else {
    const pts = [];
    const wallT = 0.0018;
    const phiMin = 0.78;
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const phi = Math.PI - (i / steps) * (Math.PI - phiMin);
      pts.push(new T.Vector2(Math.sin(phi) * radius, Math.cos(phi) * radius));
    }
    pts.push(new T.Vector2(Math.sin(phiMin) * (radius - wallT * 0.5), Math.cos(phiMin) * radius + 0.0004));
    for (let i = steps; i >= 2; i--) {
      const phi = Math.PI - (i / steps) * (Math.PI - phiMin);
      pts.push(new T.Vector2(Math.sin(phi) * Math.max(0.001, radius - wallT), Math.cos(phi) * Math.max(0.001, radius - wallT)));
    }
    pts.push(new T.Vector2(0, -(radius - wallT)));
    geo = new T.LatheGeometry(pts, 36);
  }

  const pos = geo.attributes.position;
  const v = new T.Vector3();
  const ph1 = seed * 1.73;
  const ph2 = seed * 2.41;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const len = Math.max(1e-5, v.length());
    const nx = v.x / len;
    const ny = v.y / len;
    const nz = v.z / len;
    const az = Math.atan2(nz, nx);

    // Subtle organic hand-rolled fried puff asymmetry (avoiding excessive plastic bumps)
    const bump =
      1.0 +
      0.048 * Math.sin(az * 3 + ph1) * (1 - ny * ny * 0.35) +
      0.028 * Math.cos(az * 5 + ny * 3 + ph2) +
      0.015 * Math.sin(nx * 8 + nz * 7 + ph1);

    const rimWave = openTop && ny > 0.56 ? 0.0009 * Math.sin(az * 4 + ph1) + 0.0005 * Math.cos(az * 7 + ph2) : 0;

    v.x *= bump * (1.05 + (seed % 3) * 0.035);
    v.z *= bump * (0.98 + ((seed + 1) % 3) * 0.03);
    v.y = (v.y + rimWave) * bump * (0.82 + (seed % 2) * 0.04);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Chunky Aloo-Chana Filling Cluster: distinct diced potato cubes, whole boiled chana, chopped onion & coriander.
 * Never looks like a single smooth yellow blob!
 */
export function buildAlooChanaCluster(scale = 1, seed = 1) {
  const grp = new T.Group();
  let st = seed * 131 + 17;
  const r = () => ((st = (st * 16807) % 2147483647) / 2147483647);

  const potatoMat = new T.MeshStandardMaterial({ color: 0xdec484, roughness: 0.88 });
  const spicedMashMat = new T.MeshStandardMaterial({ color: 0xc29246, roughness: 0.90 });
  const chanaMat = new T.MeshStandardMaterial({ color: 0x6b4522, roughness: 0.82 });
  const onionMat = new T.MeshStandardMaterial({ color: 0xa64662, roughness: 0.65 });
  const dhaniyaMat = new T.MeshStandardMaterial({ color: 0x2e7528, roughness: 0.78 });

  // Central coarse mash bed
  const bed = new T.Mesh(new T.DodecahedronGeometry(0.011 * scale, 1), spicedMashMat);
  bed.scale.set(1.1, 0.65, 1.0);
  bed.castShadow = true;
  grp.add(bed);

  // Chunky potato dice
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r() * 0.5;
    const cube = new T.Mesh(new T.BoxGeometry(0.0055 * scale, 0.0048 * scale, 0.0052 * scale), potatoMat);
    cube.position.set(Math.cos(a) * 0.006 * scale, (0.002 + r() * 0.004) * scale, Math.sin(a) * 0.006 * scale);
    cube.rotation.set(r() * 2, r() * 2, r() * 2);
    cube.castShadow = true;
    grp.add(cube);
  }
  // Whole brown chickpeas (kala chana)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const bean = new T.Mesh(new T.SphereGeometry(0.0030 * scale, 8, 6), chanaMat);
    bean.scale.set(1.2, 0.85, 0.95);
    bean.position.set(Math.cos(a) * 0.0072 * scale, (0.003 + r() * 0.004) * scale, Math.sin(a) * 0.0072 * scale);
    bean.castShadow = true;
    grp.add(bean);
  }
  // Chopped red onion bits & coriander leaf flecks
  for (let i = 0; i < 4; i++) {
    const fl = new T.Mesh(new T.BoxGeometry(0.0035 * scale, 0.0012 * scale, 0.0035 * scale), i % 2 ? onionMat : dhaniyaMat);
    fl.position.set((r() - 0.5) * 0.012 * scale, (0.006 + r() * 0.002) * scale, (r() - 0.5) * 0.012 * scale);
    fl.rotation.set(r(), r(), r());
    grp.add(fl);
  }
  return grp;
}

/**
 * Multi-state Pani Puri (`empty`, `cracked`, `filled`, `waterFilled`, `served`).
 */
export function buildPaniPuri(state = 'served', variant = 0, radius = 0.025) {
  ensureFoodTextures();
  const grp = new T.Group();
  const texSet = _puriTexSets[Math.abs(variant) % _puriTexSets.length];
  const openTop = state !== 'empty';

  const outerMat = new T.MeshStandardMaterial({
    map: texSet.map,
    bumpMap: texSet.bumpMap,
    bumpScale: 0.0009,
    roughnessMap: texSet.roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    side: T.FrontSide,
  });

  const outerGeo = createPuriShellGeometry(radius, variant + 1, openTop);
  const outer = new T.Mesh(outerGeo, outerMat);
  outer.castShadow = outer.receiveShadow = true;
  grp.add(outer);

  const fillingGrp = buildAlooChanaCluster(radius / 0.025, variant + 5);
  fillingGrp.position.set(0, -radius * 0.02, 0);
  fillingGrp.visible = state === 'filled' || state === 'waterFilled' || state === 'served';
  grp.add(fillingGrp);

  // Translucent spiced green teekha pani with edge meniscus ring + suspended jeera/boondi particles
  const waterGrp = new T.Group();
  const waterMesh = new T.Mesh(
    new T.CylinderGeometry(radius * 0.66, radius * 0.52, radius * 0.42, 24),
    new T.MeshPhysicalMaterial({
      color: 0x2f6322,
      roughness: 0.06,
      metalness: 0.0,
      transmission: 0.62,
      transparent: true,
      opacity: 0.80,
      ior: 1.33,
      reflectivity: 0.92,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05,
    }),
  );
  waterMesh.position.set(0, radius * 0.12, 0);
  waterGrp.add(waterMesh);

  // Meniscus rim highlight hugging inner puri wall
  const meniscus = new T.Mesh(
    new T.TorusGeometry(radius * 0.63, 0.0006, 6, 24),
    new T.MeshPhysicalMaterial({ color: 0x3b6e2a, roughness: 0.12, transparent: true, opacity: 0.34 }),
  );
  meniscus.rotation.x = Math.PI / 2;
  meniscus.position.y = radius * 0.32;
  waterGrp.add(meniscus);

  // Floating boondi crunch pearls & crushed cumin/mint spice specks on water surface
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + variant;
    const rad = radius * (0.16 + (i % 3) * 0.12);
    const isBoondi = i % 3 === 0;
    const speck = new T.Mesh(
      isBoondi ? new T.SphereGeometry(0.0018, 6, 5) : new T.BoxGeometry(0.0018, 0.0006, 0.0010),
      new T.MeshStandardMaterial({ color: isBoondi ? 0xd4a448 : (i % 2 ? 0x1b3b14 : 0x3b2612), roughness: 0.8 }),
    );
    speck.position.set(Math.cos(a) * rad, radius * 0.33, Math.sin(a) * rad);
    waterGrp.add(speck);
  }
  waterGrp.visible = state === 'waterFilled' || state === 'served';
  grp.add(waterGrp);

  function setState(nextState) {
    fillingGrp.visible = nextState === 'filled' || nextState === 'waterFilled' || nextState === 'served';
    waterGrp.visible = nextState === 'waterFilled' || nextState === 'served';
  }

  grp.userData.radius = radius;
  return { grp, setState, waterGrp, fillingGrp };
}

/**
 * Lathed brushed stainless steel serving plate with realistic contact shadow under plate & under each puri.
 */
export function buildServingPlate(opts = {}) {
  const { withPuris = true, puriCount = 6, seed = 5, withPlateShadow = true } = opts;
  const grp = new T.Group();
  const steelMat = getStainlessMaterial({ roughness: 0.28, metalness: 0.88 });

  const pts = [
    new T.Vector2(0.0, 0.002),
    new T.Vector2(0.065, 0.002),
    new T.Vector2(0.088, 0.012),
    new T.Vector2(0.095, 0.016),
    new T.Vector2(0.099, 0.0145),
    new T.Vector2(0.096, 0.0105),
    new T.Vector2(0.067, 0.0),
    new T.Vector2(0.0, 0.0),
  ];
  const plateMesh = new T.Mesh(new T.LatheGeometry(pts, 40), steelMat);
  plateMesh.castShadow = plateMesh.receiveShadow = true;
  grp.add(plateMesh);

  if (withPlateShadow) {
    const pShadow = createContactPool(0.115, 0.42, '#100c14');
    pShadow.position.y = 0.001;
    grp.add(pShadow);
  }

  // Central steel tamarind chutney katori
  const katoriPts = [
    new T.Vector2(0, 0.003),
    new T.Vector2(0.018, 0.003),
    new T.Vector2(0.025, 0.021),
    new T.Vector2(0.027, 0.022),
    new T.Vector2(0.024, 0.020),
    new T.Vector2(0.016, 0.005),
    new T.Vector2(0, 0.005),
  ];
  const katori = new T.Mesh(new T.LatheGeometry(katoriPts, 24), steelMat);
  katori.position.set(0, 0.002, 0);
  katori.castShadow = true;
  grp.add(katori);

  const imli = new T.Mesh(
    new T.CylinderGeometry(0.022, 0.019, 0.008, 20),
    new T.MeshPhysicalMaterial({ color: 0x4f1a0a, roughness: 0.14, clearcoat: 0.8 }),
  );
  imli.position.set(0, 0.015, 0);
  grp.add(imli);

  if (withPuris) {
    for (let i = 0; i < puriCount; i++) {
      const a = (i / puriCount) * Math.PI * 2 + seed * 0.2;
      const dist = 0.056;
      const pObj = buildPaniPuri('served', seed + i, 0.0235);
      pObj.grp.position.set(Math.cos(a) * dist, 0.023, Math.sin(a) * dist);
      pObj.grp.rotation.set(0.08 * Math.sin(i), a + 0.5, 0.06 * Math.cos(i));
      // Subtle contact shadow right beneath each puri resting on steel plate
      const puriPool = createContactPool(0.024, 0.45, '#1a120c');
      puriPool.position.set(Math.cos(a) * dist, 0.0045, Math.sin(a) * dist);
      grp.add(pObj.grp, puriPool);
    }
  }
  return grp;
}

/**
 * Visible pouring liquid stream + falling droplets for continuous Vendor Serving Shot D1.
 */
export function buildPouringLiquidFX() {
  const grp = new T.Group();
  const liquidMat = new T.MeshPhysicalMaterial({
    color: 0x357526,
    roughness: 0.06,
    transmission: 0.65,
    transparent: true,
    opacity: 0.84,
    ior: 1.33,
    clearcoat: 1.0,
  });

  const curve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.095, 0),
    new T.Vector3(0.004, 0.062, 0.006),
    new T.Vector3(0.006, 0.028, 0.009),
    new T.Vector3(0.006, 0.0, 0.010),
  ]);
  const stream = new T.Mesh(new T.TubeGeometry(curve, 16, 0.0056, 8, false), liquidMat);
  grp.add(stream);

  const droplets = [];
  for (let i = 0; i < 7; i++) {
    const d = new T.Mesh(new T.SphereGeometry(0.0034 - i * 0.0002, 8, 6), liquidMat);
    d.scale.set(0.85, 1.55, 0.85);
    grp.add(d);
    droplets.push(d);
  }

  function update(u, active = true) {
    grp.visible = active;
    if (!active) return;
    stream.visible = u < 0.72;
    stream.scale.set(1, Math.min(1, u * 3.5), 1);
    droplets.forEach((d, idx) => {
      const phase = ((u * 2.4 + idx * 0.22) % 1);
      d.position.set(0.005 + (idx - 2) * 0.0022, 0.088 * (1 - phase * phase), 0.008 + (idx % 2) * 0.002);
      d.visible = u > 0.12 && phase > 0.04;
    });
  }
  update(0, false);
  return { grp, update };
}

/**
 * Clean uncrowded Nine-Year Math Board & Exploded Cost Breakdown for dedicated Educational Shot E.
 * Supports staged numerical progression (`drawStage(0 | 1 | 2)`).
 */
export function buildDedicatedMathDisplay(walnutSet) {
  const grp = new T.Group();
  const frameMat = new T.MeshStandardMaterial({
    map: walnutSet?.map || null,
    normalMap: walnutSet?.normalMap || null,
    color: 0x6b4122,
    roughness: 0.72,
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const g = canvas.getContext('2d');
  const boardTex = new T.CanvasTexture(canvas);
  boardTex.colorSpace = T.SRGBColorSpace;
  boardTex.anisotropy = 8;

  function drawStage(stage = 2) {
    g.fillStyle = '#15251e';
    g.fillRect(0, 0, 1024, 768);
    g.strokeStyle = '#335345';
    g.lineWidth = 6;
    g.strokeRect(20, 20, 984, 728);

    g.textAlign = 'center';
    g.fillStyle = '#fff5cf';
    g.font = 'bold 54px Arial';
    g.fillText('₹99,000  ÷  ₹30 / PLATE', 512, 130);

    if (stage >= 1) {
      g.strokeStyle = '#f2c744';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(160, 174);
      g.lineTo(864, 174);
      g.stroke();

      g.fillStyle = '#ffdf4d';
      g.font = '900 88px Arial Black, Arial';
      g.fillText('= 3,300 DAYS', 512, 304);
    }

    if (stage >= 2) {
      g.fillStyle = '#a7f0c4';
      g.font = '900 68px Arial Black, Arial';
      g.fillText('3,300 ÷ 365 ≈ 9 YEARS', 512, 456);

      g.fillStyle = '#e5e9ee';
      g.font = 'bold 34px Arial';
      g.fillText('Assumption: One ₹30 plate every day', 512, 564);

      g.fillStyle = '#ffd68a';
      g.font = 'bold 30px Arial';
      g.fillText('Estimated making cost: possibly below ₹15 / plate', 512, 650);
    }
    boardTex.needsUpdate = true;
  }
  drawStage(2);

  const frame = new T.Mesh(new T.BoxGeometry(1.16, 0.86, 0.036), frameMat);
  frame.castShadow = frame.receiveShadow = true;
  const slate = new T.Mesh(
    new T.PlaneGeometry(1.06, 0.78),
    new T.MeshStandardMaterial({ map: boardTex, roughness: 0.94, metalness: 0.0 }),
  );
  slate.position.z = 0.019;
  grp.add(frame, slate);
  return { grp, drawStage };
}

/**
 * Stylized Exploded-View Puri Ingredient Cost Visualization (`Shot G02` — matte golden wheat + chunky filling).
 */
export function buildExplodedPuriBreakdown() {
  const grp = new T.Group();
  const baseRing = new T.Mesh(
    new T.CylinderGeometry(0.11, 0.115, 0.008, 28),
    getStainlessMaterial({ roughness: 0.30 }),
  );
  baseRing.position.y = 0.004;
  grp.add(baseRing);

  const shell = buildPaniPuri('cracked', 12, 0.034).grp;
  shell.position.y = 0.042;
  grp.add(shell);

  const filling = buildAlooChanaCluster(1.45, 29);
  filling.position.y = 0.135;
  grp.add(filling);

  const spice = new T.Mesh(
    new T.CylinderGeometry(0.024, 0.024, 0.008, 16),
    new T.MeshStandardMaterial({ color: 0xb67e36, roughness: 0.88 }),
  );
  spice.position.y = 0.215;
  grp.add(spice);

  const chutney = new T.Mesh(
    new T.CylinderGeometry(0.025, 0.021, 0.010, 18),
    new T.MeshPhysicalMaterial({ color: 0x5c1f0e, roughness: 0.16, clearcoat: 0.8 }),
  );
  chutney.position.y = 0.285;
  grp.add(chutney);

  const pani = new T.Mesh(
    new T.CylinderGeometry(0.029, 0.026, 0.012, 22),
    new T.MeshPhysicalMaterial({
      color: 0x2f6322,
      roughness: 0.06,
      transmission: 0.62,
      transparent: true,
      opacity: 0.84,
      ior: 1.33,
      clearcoat: 0.9,
    }),
  );
  pani.position.y = 0.360;
  grp.add(pani);

  const badgeTex = makeCanvasTex(512, 192, (g, w, h) => {
    g.fillStyle = '#151e22';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffd558';
    g.lineWidth = 8;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = 'center';
    g.fillStyle = '#e7edf2';
    g.font = 'bold 26px Arial';
    g.fillText('ESTIMATED INGREDIENT COST', w / 2, 54);
    g.fillStyle = '#ffdf5e';
    g.font = '900 34px Arial Black, Arial';
    g.fillText('POSSIBLY BELOW ₹15', w / 2, 114);
    g.fillStyle = '#9be8b8';
    g.font = 'bold 22px Arial';
    g.fillText('(SELLING PRICE: ₹30)', w / 2, 158);
  });
  const badge = new T.Mesh(
    new T.BoxGeometry(0.32, 0.12, 0.014),
    [
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.6 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.6 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.6 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.6 }),
      new T.MeshStandardMaterial({ map: badgeTex, roughness: 0.72 }),
      new T.MeshStandardMaterial({ color: 0x20282c, roughness: 0.6 }),
    ],
  );
  badge.position.set(0.22, 0.22, 0);
  grp.add(badge);

  const layers = [
    [shell, 0.042, 0.042],
    [filling, 0.055, 0.138],
    [spice, 0.068, 0.220],
    [chutney, 0.078, 0.292],
    [pani, 0.088, 0.368],
  ];
  function updateExploded(u = 1) {
    const k = Math.max(0, Math.min(1, u));
    for (const [obj, y0, y1] of layers) {
      obj.position.y = y0 + (y1 - y0) * k;
    }
    badge.position.y = 0.14 + 0.10 * k;
  }
  updateExploded(1);
  return { grp, updateExploded };
}
