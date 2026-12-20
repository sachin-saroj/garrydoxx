import * as T from '../vendor/three.module.js';
import { createContactPool } from '../lib/lightkit.js';
import { makePBRMaterial, makeCanvasTex } from './pbr_textures.js';
import {
  buildPaniPuri, buildServingPlate, buildAlooChanaCluster, getStainlessMaterial,
} from './hero_food.js';
import { buildCashBundle } from './hero_props.js';

/**
 * Class A Nagpur Street Pani Puri Cart (`1.84m W x 2.28m H x 0.98m D`).
 * Zero decorative gimmicks: 100% functional street chaat stall geometry with folded steel edges,
 * rubber-gasket glass display case, wet red gamcha matka, sunken handis, and A-frame pass board.
 */
export async function buildPaniPuriCart(texSets) {
  const grp = new T.Group();
  const steelMat = getStainlessMaterial({ roughness: 0.28, metalness: 0.88 });
  const darkSteelMat = new T.MeshStandardMaterial({ color: 0x222831, metalness: 0.72, roughness: 0.38 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xc99234, metalness: 0.84, roughness: 0.28 });
  const copperMat = new T.MeshStandardMaterial({ color: 0xb8643a, metalness: 0.82, roughness: 0.30 });
  const woodMat = makePBRMaterial(texSets.walnut, { color: 0x915e36, roughness: 0.72 });
  const gamchaMat = makePBRMaterial(texSets.crepe, { color: 0xa62626, roughness: 0.88, normalScale: 0.7 });
  const towelMat = makePBRMaterial(texSets.crepe, { color: 0x45698c, roughness: 0.90 });
  const fabricRed = makePBRMaterial(texSets.crepe, { color: 0xb82e28, roughness: 0.86, normalScale: 0.6 });
  const fabricCream = makePBRMaterial(texSets.crepe, { color: 0xf0e4c8, roughness: 0.86, normalScale: 0.6 });
  const tealEnamel = new T.MeshStandardMaterial({ color: 0x175a60, roughness: 0.44, metalness: 0.16 });
  const rubberMat = new T.MeshStandardMaterial({ color: 0x15171b, roughness: 0.94, metalness: 0.02 });

  const glassMat = new T.MeshPhysicalMaterial({
    color: 0xdff1f7,
    roughness: 0.05,
    metalness: 0.12,
    transmission: 0.78,
    transparent: true,
    opacity: 0.32,
    ior: 1.52,
    reflectivity: 0.96,
    thickness: 0.009,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  const addBox = (parent, w, h, d, x, y, z, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. UNDERCARRIAGE: 4 SPOKED PNEUMATIC TIRES + CONTACT POOLS + CHASSIS + GUARD RAIL
  // =========================================================================
  const wheelR = 0.16;
  for (const [wx, wz] of [[-0.76, -0.39], [0.76, -0.39], [-0.76, 0.39], [0.76, 0.39]]) {
    const wGrp = new T.Group();
    wGrp.position.set(wx, wheelR, wz);
    const tire = new T.Mesh(new T.TorusGeometry(0.125, 0.036, 14, 28), rubberMat);
    tire.castShadow = tire.receiveShadow = true;
    const rim = new T.Mesh(new T.CylinderGeometry(0.102, 0.102, 0.040, 22), steelMat);
    rim.rotation.x = Math.PI / 2;
    const hub = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 0.058, 16), darkSteelMat);
    hub.rotation.x = Math.PI / 2;
    wGrp.add(tire, rim, hub);
    for (let s = 0; s < 6; s++) {
      const sp = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.195, 8), darkSteelMat);
      sp.rotation.z = (s / 6) * Math.PI;
      wGrp.add(sp);
    }
    // Caster fork / axle bracket + ground contact shadow pool
    addBox(grp, 0.055, 0.14, 0.055, wx, 0.23, wz, darkSteelMat);
    const tirePool = createContactPool(0.16, 0.60, '#100c14');
    tirePool.position.set(wx, 0.004, wz);
    grp.add(wGrp, tirePool);
  }
  for (const ax of [-0.76, 0.76]) {
    const axle = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.86, 12), darkSteelMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(ax, wheelR, 0);
    grp.add(axle);
  }

  // Open lower steel chassis frame + tucked wooden masala storage crate beneath cart
  addBox(grp, 1.82, 0.046, 0.92, 0, 0.285, 0, darkSteelMat);
  const underCrate = addBox(grp, 0.56, 0.22, 0.42, 0.42, 0.19, 0.02, woodMat);
  const underShadow = createContactPool(0.85, 0.45, '#120d14');
  underShadow.scale.set(1.2, 1.0, 0.7);
  underShadow.position.set(0, 0.003, 0);
  grp.add(underShadow);
  void underCrate;

  for (const [cx, cz] of [[-0.87, -0.42], [0.87, -0.42], [-0.87, 0.42], [0.87, 0.42]]) {
    addBox(grp, 0.044, 0.65, 0.044, cx, 0.60, cz, steelMat);
  }

  // Recessed walnut/enamel body bays + protective front customer stainless lean rail
  addBox(grp, 1.72, 0.60, 0.82, 0, 0.61, 0, tealEnamel);
  addBox(grp, 1.64, 0.50, 0.028, 0, 0.61, 0.415, woodMat);
  for (const rx of [-0.78, -0.26, 0.26, 0.78]) {
    addBox(grp, 0.028, 0.52, 0.034, rx, 0.61, 0.42, steelMat);
    for (const ry of [0.40, 0.61, 0.82]) {
      const bolt = new T.Mesh(new T.SphereGeometry(0.008, 8, 6), brassMat);
      bolt.position.set(rx, ry, 0.44);
      grp.add(bolt);
    }
  }
  // Curved front customer safety/foot rail (`+Z = 0.51`) breaking boxy silhouette
  const frontRail = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.72, 12), steelMat);
  frontRail.rotation.z = Math.PI / 2;
  frontRail.position.set(0, 0.86, 0.515);
  grp.add(frontRail);
  for (const rx of [-0.76, 0, 0.76]) {
    addBox(grp, 0.020, 0.020, 0.10, rx, 0.86, 0.465, darkSteelMat);
  }

  // Hinged lower cabinet doors & pull-out Cash Drawer (Vendor side `-Z`)
  for (const dx of [-0.46, 0.46]) {
    addBox(grp, 0.48, 0.36, 0.02, dx, 0.52, -0.42, woodMat);
    addBox(grp, 0.08, 0.014, 0.022, dx + (dx < 0 ? 0.16 : -0.16), 0.54, -0.436, brassMat);
    for (const hy of [0.40, 0.64]) {
      addBox(grp, 0.016, 0.038, 0.014, dx + (dx < 0 ? -0.22 : 0.22), hy, -0.428, brassMat);
    }
  }

  const cashDrawer = new T.Group();
  cashDrawer.position.set(-0.34, 0.79, -0.26);
  addBox(cashDrawer, 0.44, 0.11, 0.34, 0, 0, 0, steelMat);
  addBox(cashDrawer, 0.46, 0.13, 0.024, 0, 0, -0.18, tealEnamel);
  const dHandle = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.12, 12), brassMat);
  dHandle.rotation.z = Math.PI / 2;
  dHandle.position.set(0, 0.01, -0.20);
  cashDrawer.add(dHandle);
  const cashInside = buildCashBundle();
  cashInside.position.set(-0.08, -0.04, -0.02);
  cashDrawer.add(cashInside);
  grp.add(cashDrawer);

  // Side push handlebar with black rubber grip sleeves (`-X = -0.99m`)
  const pushBar = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.72, 12), steelMat);
  pushBar.rotation.x = Math.PI / 2;
  pushBar.position.set(-0.99, 0.88, 0);
  const gripSleeve = new T.Mesh(new T.CylinderGeometry(0.020, 0.020, 0.24, 12), rubberMat);
  gripSleeve.rotation.x = Math.PI / 2;
  gripSleeve.position.set(-0.99, 0.88, 0);
  grp.add(pushBar, gripSleeve);
  for (const pz of [-0.30, 0.30]) {
    const strut = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.14, 10), steelMat);
    strut.rotation.z = Math.PI / 2;
    strut.position.set(-0.91, 0.88, pz);
    grp.add(strut);
  }

  // =========================================================================
  // 2. FOLDED STAINLESS COUNTERTOP (`y = 0.94m`) & AUTHENTIC CHAAT GEAR
  // =========================================================================
  addBox(grp, 1.86, 0.036, 0.96, 0, 0.935, 0, steelMat);
  addBox(grp, 1.90, 0.018, 1.00, 0, 0.956, 0, steelMat); // Upper folded rim edge
  addBox(grp, 1.89, 0.008, 0.99, 0, 0.943, 0, darkSteelMat); // Under-lip shadow recess

  // 2A. Large Central Stainless Teekha Pani Handi (`x = -0.14, y = 0.964, z = -0.02`)
  const handiGroup = new T.Group();
  handiGroup.position.set(-0.14, 0.964, -0.02);
  const handiPts = [
    new T.Vector2(0, 0.004),
    new T.Vector2(0.11, 0.004),
    new T.Vector2(0.175, 0.085),
    new T.Vector2(0.165, 0.165),
    new T.Vector2(0.188, 0.188),
    new T.Vector2(0.194, 0.184),
    new T.Vector2(0.174, 0.162),
    new T.Vector2(0.155, 0.092),
    new T.Vector2(0.105, 0.016),
    new T.Vector2(0, 0.016),
  ];
  const handiMesh = new T.Mesh(new T.LatheGeometry(handiPts, 40), steelMat);
  handiMesh.castShadow = handiMesh.receiveShadow = true;
  const handiShadow = createContactPool(0.175, 0.50, '#100d14');
  handiShadow.position.y = 0.002;
  handiGroup.add(handiMesh, handiShadow);

  // Deep spiced emerald green teekha pani with floating boondi & cumin flecks
  const paniLiquid = new T.Mesh(
    new T.CylinderGeometry(0.158, 0.138, 0.018, 32),
    new T.MeshPhysicalMaterial({
      color: 0x2b5f20,
      roughness: 0.06,
      transmission: 0.52,
      transparent: true,
      opacity: 0.86,
      ior: 1.33,
      clearcoat: 1.0,
    }),
  );
  paniLiquid.position.y = 0.136;
  handiGroup.add(paniLiquid);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rad = 0.04 + (i % 4) * 0.025;
    const speck = new T.Mesh(
      new T.SphereGeometry(0.0032, 6, 5),
      new T.MeshStandardMaterial({ color: i % 3 === 0 ? 0xd9a848 : 0x1a3812, roughness: 0.85 }),
    );
    speck.position.set(Math.cos(a) * rad, 0.146, Math.sin(a) * rad);
    handiGroup.add(speck);
  }
  grp.add(handiGroup);

  // 2B. Authentic Red Wet-Cloth (Gamcha) Draped Copper-Steel Matka (`x = -0.60, z = +0.20`)
  const matkaGrp = new T.Group();
  matkaGrp.position.set(-0.60, 0.964, 0.20);
  const matkaPts = [
    new T.Vector2(0.00, 0.003),
    new T.Vector2(0.065, 0.003),
    new T.Vector2(0.128, 0.075),
    new T.Vector2(0.135, 0.145),
    new T.Vector2(0.095, 0.205),
    new T.Vector2(0.105, 0.228),
    new T.Vector2(0.092, 0.228),
    new T.Vector2(0.082, 0.200),
    new T.Vector2(0.120, 0.140),
    new T.Vector2(0.060, 0.015),
    new T.Vector2(0.00, 0.015),
  ];
  const matka = new T.Mesh(new T.LatheGeometry(matkaPts, 32), copperMat);
  matka.castShadow = matka.receiveShadow = true;
  // Wet red cotton cloth wrapped cleanly around matka belly
  const clothBand = new T.Mesh(
    new T.CylinderGeometry(0.138, 0.130, 0.115, 28, 1, true),
    gamchaMat,
  );
  clothBand.material.side = T.DoubleSide;
  clothBand.position.y = 0.118;
  const matkaPool = createContactPool(0.125, 0.48, '#100c12');
  matkaPool.position.y = 0.002;
  matkaGrp.add(matka, clothBand, matkaPool);
  grp.add(matkaGrp);

  // 2C. Sunken Aloo-Chana Masala Parat + Chunky Topping Mound (`x = -0.58, z = -0.18`)
  const paratPts = [
    new T.Vector2(0, 0.002),
    new T.Vector2(0.145, 0.002),
    new T.Vector2(0.175, 0.048),
    new T.Vector2(0.185, 0.052),
    new T.Vector2(0.140, 0.006),
    new T.Vector2(0, 0.006),
  ];
  const parat = new T.Mesh(new T.LatheGeometry(paratPts, 32), steelMat);
  parat.position.set(-0.56, 0.964, -0.18);
  parat.castShadow = parat.receiveShadow = true;
  const paratPool = createContactPool(0.165, 0.46, '#120d12');
  paratPool.position.set(-0.56, 0.965, -0.18);
  grp.add(parat, paratPool);

  // Chunky potato-chana heap sitting inside parat
  const paratHeap = new T.Group();
  paratHeap.position.set(-0.56, 0.985, -0.18);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const rad = i === 0 ? 0 : 0.068;
    const cl = buildAlooChanaCluster(2.6, i + 2);
    cl.position.set(Math.cos(a) * rad, i === 0 ? 0.015 : 0.002, Math.sin(a) * rad);
    paratHeap.add(cl);
  }
  grp.add(paratHeap);

  // Small masala & chutney katoris + folded damp blue counter towel (`x = -0.22, z = +0.28`)
  for (const [kx, kz, col] of [[-0.32, 0.30, 0x5c200d], [-0.18, 0.32, 0x356c24]]) {
    const kBowl = new T.Mesh(new T.CylinderGeometry(0.044, 0.032, 0.032, 20), steelMat);
    kBowl.position.set(kx, 0.982, kz);
    kBowl.castShadow = true;
    const kFill = new T.Mesh(new T.CylinderGeometry(0.039, 0.036, 0.008, 18), new T.MeshPhysicalMaterial({ color: col, roughness: 0.16, clearcoat: 0.8 }));
    kFill.position.set(kx, 0.996, kz);
    const kPool = createContactPool(0.044, 0.42, '#100c10');
    kPool.position.set(kx, 0.966, kz);
    grp.add(kBowl, kFill, kPool);
  }
  const dampCloth = addBox(grp, 0.16, 0.016, 0.12, -0.82, 0.973, 0.24, towelMat);
  dampCloth.rotation.y = 0.28;

  // Separate Grip-Ready Steel Ladle (`round` cylinder handle `r=0.014, h=0.22` at unit scale)
  const ladleGrp = new T.Group();
  ladleGrp.position.set(-0.14, 1.12, -0.14);
  const ladleShaft = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.22, 18), steelMat);
  ladleShaft.name = 'ladleHandle';
  ladleShaft.castShadow = true;
  const ladleBowl = new T.Mesh(
    new T.SphereGeometry(0.036, 20, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    steelMat,
  );
  ladleBowl.position.set(0, -0.115, 0);
  ladleBowl.material = steelMat.clone();
  ladleBowl.material.side = T.DoubleSide;
  ladleGrp.add(ladleShaft, ladleBowl);
  grp.add(ladleGrp);

  // 2D. Framed Glass Display Vitrine with Black Rubber Seals & Natural Puri Pile (`x = +0.56`)
  const vitGrp = new T.Group();
  const vitW = 0.58, vitH = 0.42, vitD = 0.46;
  const vitX = 0.56, vitY = 0.966, vitZ = 0.08;
  for (const [fx, fz] of [[-vitW / 2, -vitD / 2], [vitW / 2, -vitD / 2], [-vitW / 2, vitD / 2], [vitW / 2, vitD / 2]]) {
    addBox(vitGrp, 0.022, vitH, 0.022, vitX + fx, vitY + vitH / 2, vitZ + fz, steelMat);
    addBox(vitGrp, 0.010, vitH - 0.02, 0.010, vitX + fx * 0.96, vitY + vitH / 2, vitZ + fz * 0.96, rubberMat); // Rubber glass seal gasket!
  }
  for (const fy of [0.011, vitH - 0.011]) {
    addBox(vitGrp, vitW, 0.022, 0.022, vitX, vitY + fy, vitZ + vitD / 2, steelMat);
    addBox(vitGrp, vitW, 0.022, 0.022, vitX, vitY + fy, vitZ - vitD / 2, steelMat);
    addBox(vitGrp, 0.022, 0.022, vitD, vitX - vitW / 2, vitY + fy, vitZ, steelMat);
    addBox(vitGrp, 0.022, 0.022, vitD, vitX + vitW / 2, vitY + fy, vitZ, steelMat);
  }
  const gFront = addBox(vitGrp, vitW - 0.03, vitH - 0.03, 0.008, vitX, vitY + vitH / 2, vitZ + vitD / 2, glassMat);
  gFront.castShadow = false;
  const gLeft = addBox(vitGrp, 0.008, vitH - 0.03, vitD - 0.03, vitX - vitW / 2, vitY + vitH / 2, vitZ, glassMat);
  gLeft.castShadow = false;
  const gRight = addBox(vitGrp, 0.008, vitH - 0.03, vitD - 0.03, vitX + vitW / 2, vitY + vitH / 2, vitZ, glassMat);
  gRight.castShadow = false;
  const gTop = addBox(vitGrp, vitW - 0.02, 0.008, vitD - 0.02, vitX, vitY + vitH, vitZ, glassMat);
  gTop.castShadow = false;

  // Inner stainless tray + interior ambient shadow + natural jumbled pile of golden-wheat puris
  addBox(vitGrp, vitW - 0.05, 0.016, vitD - 0.05, vitX, vitY + 0.014, vitZ, steelMat);
  const vitShadow = createContactPool(0.28, 0.48, '#100c12');
  vitShadow.scale.set(1.2, 1.0, 0.85);
  vitShadow.position.set(vitX, vitY + 0.004, vitZ);
  vitGrp.add(vitShadow);

  for (let py = 0; py < 3; py++) {
    const nx = 4 - py;
    const nz = 3 - (py > 1 ? 1 : 0);
    for (let px = 0; px < nx; px++) {
      for (let pz = 0; pz < nz; pz++) {
        const pShell = buildPaniPuri('empty', px * 7 + pz * 5 + py, 0.0275);
        pShell.grp.position.set(
          vitX + (px - (nx - 1) / 2) * 0.084 + Math.sin(py * 2 + px) * 0.008,
          vitY + 0.042 + py * 0.032,
          vitZ + (pz - (nz - 1) / 2) * 0.084 + Math.cos(py * 3 + pz) * 0.008,
        );
        pShell.grp.rotation.set(py * 0.28 + px * 0.4, px * 1.1 + pz * 0.7, (pz - 1) * 0.25);
        vitGrp.add(pShell.grp);
      }
    }
  }
  grp.add(vitGrp);

  // Stacked Steel Plates & UPI QR Counter Stand (`far right / left edges, never obscuring center action`)
  for (let i = 0; i < 5; i++) {
    const sp = buildServingPlate({ withPuris: false, withPlateShadow: i === 0 });
    sp.scale.setScalar(0.85);
    sp.position.set(0.72, 0.966 + i * 0.011, -0.28);
    grp.add(sp);
  }
  const qrTex = makeCanvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#183f78';
    g.fillRect(0, 0, w, 64);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = 'bold 24px Arial';
    g.fillText('UPI SCAN & PAY', w / 2, 42);
    g.fillStyle = '#111622';
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        if ((r * 3 + c) % 2 === 0) g.fillRect(46 + c * 24, 92 + r * 24, 18, 18);
      }
    }
    g.fillStyle = '#222222';
    g.font = 'bold 20px Arial';
    g.fillText('₹30 / PLATE', w / 2, 294);
  });
  const qrStand = new T.Mesh(
    new T.BoxGeometry(0.10, 0.13, 0.008),
    [darkSteelMat, darkSteelMat, darkSteelMat, darkSteelMat, new T.MeshStandardMaterial({ map: qrTex, roughness: 0.35 }), darkSteelMat],
  );
  qrStand.position.set(-0.78, 1.032, -0.22);
  qrStand.rotation.set(-0.18, 0.42, 0);
  qrStand.castShadow = true;
  grp.add(qrStand);

  // =========================================================================
  // 3. HIGH CANOPY POLES + SLIM FASCIA + SIDEWALK A-FRAME ₹99,000 EASEL
  // Keeps Vendor's face, eyes & both hands 100% OPEN from every counter angle!
  // =========================================================================
  for (const [px, pz] of [[-0.87, -0.42], [0.87, -0.42], [-0.87, 0.42], [0.87, 0.42]]) {
    addBox(grp, 0.032, 1.24, 0.032, px, 1.56, pz, steelMat);
  }
  addBox(grp, 1.94, 0.038, 1.04, 0, 2.18, 0, darkSteelMat);
  for (let s = 0; s < 14; s++) {
    const sw = 1.94 / 14;
    addBox(grp, sw, 0.028, 1.14, -0.97 + sw * (s + 0.5), 2.205, 0.02, s % 2 ? fabricCream : fabricRed);
    const flap = addBox(grp, sw, 0.12, 0.014, -0.97 + sw * (s + 0.5), 2.13, 0.58, s % 2 ? fabricCream : fabricRed);
    flap.rotation.x = 0.12;
  }

  // High overhead fascia strip at y = 2.34m (above awning, never drops across Vendor face!)
  const fasciaTex = makeCanvasTex(1024, 192, (g, w, h) => {
    g.fillStyle = '#9e1c16';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffd559';
    g.lineWidth = 10;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffe568';
    g.textAlign = 'center';
    g.font = '900 44px Arial Black, Arial';
    g.fillText('NAGPUR CHAAT CORNER • ₹99,000 PASS', w / 2, 114);
  });
  const fasciaMesh = new T.Mesh(
    new T.BoxGeometry(1.78, 0.24, 0.026),
    [darkSteelMat, darkSteelMat, darkSteelMat, darkSteelMat, new T.MeshStandardMaterial({ map: fasciaTex, roughness: 0.42 }), darkSteelMat],
  );
  fasciaMesh.position.set(0, 2.34, 0.50);
  fasciaMesh.castShadow = true;
  grp.add(fasciaMesh);

  // Dedicated Freestanding A-Frame ₹99,000 Sidewalk Board beside cart (`x = -1.36, z = 0.38`)
  const aFrame = new T.Group();
  aFrame.position.set(-1.38, 0, 0.42);
  aFrame.rotation.y = 0.38;
  const signBoardTex = makeCanvasTex(768, 1024, (g, w, h) => {
    g.fillStyle = '#182420';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d49d3b';
    g.lineWidth = 18;
    g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#b5241c';
    g.fillRect(42, 48, w - 84, 150);
    g.fillStyle = '#fff5d4';
    g.textAlign = 'center';
    g.font = '900 46px Arial Black, Arial';
    g.fillText('LIFETIME PANI PURI', w / 2, 118);
    g.font = 'bold 34px Arial';
    g.fillText('UNLIMITED PASS', w / 2, 168);

    g.fillStyle = '#ffe04c';
    g.font = '900 144px Arial Black, Arial';
    g.fillText('₹99,000', w / 2, 430);

    g.strokeStyle = '#ffd559';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(90, 500);
    g.lineTo(w - 90, 500);
    g.stroke();

    g.fillStyle = '#e7eef2';
    g.font = 'bold 40px Arial';
    g.fillText('EK BAAR DO', w / 2, 620);
    g.fillText('ZINDAGI BHAR KHAO!', w / 2, 690);
    g.fillStyle = '#9be8b8';
    g.font = 'bold 32px Arial';
    g.fillText('(Normal Plate: ₹30)', w / 2, 840);
  });

  const legL = addBox(aFrame, 0.04, 1.15, 0.04, -0.32, 0.56, 0.14, woodMat);
  legL.rotation.x = -0.16;
  const legR = addBox(aFrame, 0.04, 1.15, 0.04, 0.32, 0.56, 0.14, woodMat);
  legR.rotation.x = -0.16;
  const backLegL = addBox(aFrame, 0.04, 1.15, 0.04, -0.32, 0.56, -0.14, woodMat);
  backLegL.rotation.x = 0.16;
  const backLegR = addBox(aFrame, 0.04, 1.15, 0.04, 0.32, 0.56, -0.14, woodMat);
  backLegR.rotation.x = 0.16;

  const panel = new T.Mesh(
    new T.BoxGeometry(0.64, 0.84, 0.024),
    [woodMat, woodMat, woodMat, woodMat, new T.MeshStandardMaterial({ map: signBoardTex, roughness: 0.72 }), woodMat],
  );
  panel.position.set(0, 0.66, 0.11);
  panel.rotation.x = -0.16;
  panel.castShadow = panel.receiveShadow = true;
  const aPool = createContactPool(0.45, 0.45, '#100c12');
  aPool.position.y = 0.004;
  aFrame.add(panel, aPool);
  grp.add(aFrame);

  // Reusable hero serving plate seated at front counter (`x = +0.12, y = 0.966, z = 0.24`)
  const counterPlate = buildServingPlate({ withPuris: true, puriCount: 6, seed: 3 });
  counterPlate.position.set(0.12, 0.966, 0.24);
  grp.add(counterPlate);

  function setDrawerOpen(u = 0) {
    cashDrawer.position.z = -0.26 - 0.24 * Math.max(0, Math.min(1, u));
  }

  return {
    grp,
    vitGrp,
    qrStand,
    handiGroup,
    ladleGrp,
    ladleSocket: ladleShaft,
    counterPlate,
    aFrame,
    fasciaMesh,
    cashDrawer,
    setDrawerOpen,
    handiLiquid: paniLiquid,
  };
}
