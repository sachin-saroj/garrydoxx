import * as T from '../vendor/three.module.js';
import { GLTFLoader } from '../lib/vendor/GLTFLoader.js';
import { createContactPool } from '../lib/lightkit.js';
import {
  makePBRMaterial, makeCanvasTex, createWeatheredPlasterTexture,
} from './pbr_textures.js';
import { getStainlessMaterial } from './hero_food.js';

const gltfLoader = new GLTFLoader();
function loadGLB(path) {
  return new Promise((resolve) => {
    gltfLoader.load(path, (g) => resolve(g.scene), undefined, () => resolve(null));
  });
}

// Connected 76m Nagpur Urban Street Corridor (`X: -38..+38m, Z: -14..+14m`)
// Built from true architectural shop bays with interior lighting/shelves, RCC chhajjas,
// shutter drum hoods, deep recessed windows, utility cables, wall patina, and moving road traffic.
export async function buildNagpurStreet(texSets) {
  const grp = new T.Group();

  const asphaltMat = makePBRMaterial(texSets.asphalt, { color: 0x9ca3ab, roughness: 0.92, normalScale: 1.0 });
  const paverMat = makePBRMaterial(texSets.paver, { color: 0xd9bca8, roughness: 0.88, normalScale: 0.95 });
  const brickMat = makePBRMaterial(texSets.brick, { color: 0xc99c84, roughness: 0.90, normalScale: 0.95 });
  const stoneMat = makePBRMaterial(texSets.stone, { color: 0xd6cfc3, roughness: 0.86, normalScale: 0.8 });
  const woodMat = makePBRMaterial(texSets.walnut, { color: 0x825432, roughness: 0.78 });
  const fabricRed = makePBRMaterial(texSets.crepe, { color: 0xb23028, roughness: 0.86 });
  const fabricCream = makePBRMaterial(texSets.crepe, { color: 0xeedfc2, roughness: 0.86 });
  const fabricTeal = makePBRMaterial(texSets.crepe, { color: 0x165e63, roughness: 0.86 });
  const darkMetal = new T.MeshStandardMaterial({ color: 0x20262e, metalness: 0.72, roughness: 0.44 });
  const windowWood = new T.MeshStandardMaterial({ color: 0x452b1b, roughness: 0.72 });
  const steelMat = getStainlessMaterial({ roughness: 0.32, metalness: 0.82 });
  const glassPaneMat = new T.MeshPhysicalMaterial({
    color: 0x6ea0c2,
    roughness: 0.08,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const addBox = (parent, w, h, d, x, y, z, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. LAYERED ASPHALT ROAD & SANDSTONE PAVER SIDEWALK
  // =========================================================================
  const road = new T.Mesh(new T.BoxGeometry(76, 0.10, 11.0), asphaltMat);
  road.position.set(0, -0.05, 7.5);
  road.receiveShadow = true;
  road.userData.noCollisionObstacle = true;
  grp.add(road);

  const paintWhite = new T.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.80 });
  const paintYellow = new T.MeshStandardMaterial({ color: 0xdca92e, roughness: 0.80 });
  const edgeLine = new T.Mesh(new T.BoxGeometry(74, 0.006, 0.12), paintWhite);
  edgeLine.position.set(0, 0.003, 2.38);
  edgeLine.receiveShadow = true;
  edgeLine.userData.noCollisionObstacle = true;
  grp.add(edgeLine);
  for (let x = -34; x <= 34; x += 4.2) {
    const dash = new T.Mesh(new T.BoxGeometry(1.9, 0.006, 0.14), paintYellow);
    dash.position.set(x, 0.003, 6.2);
    dash.receiveShadow = true;
    dash.userData.noCollisionObstacle = true;
    grp.add(dash);
  }
  for (let z = 2.8; z <= 9.2; z += 0.72) {
    const cw = new T.Mesh(new T.BoxGeometry(1.8, 0.006, 0.36), paintWhite);
    cw.position.set(-7.6, 0.003, z);
    cw.receiveShadow = true;
    cw.userData.noCollisionObstacle = true;
    grp.add(cw);
  }

  const sidewalk = new T.Mesh(new T.BoxGeometry(76, 0.16, 5.2), paverMat);
  sidewalk.position.set(0, 0.08, -0.6);
  sidewalk.receiveShadow = true;
  sidewalk.userData.noCollisionObstacle = true;
  grp.add(sidewalk);

  for (let x = -36; x <= 36; x += 2.0) {
    const curb = addBox(grp, 1.94, 0.175, 0.22, x, 0.088, 2.0, stoneMat);
    curb.castShadow = false;
  }
  for (const gx of [-4.2, 4.8]) {
    addBox(grp, 0.75, 0.02, 0.42, gx, 0.01, 2.28, darkMetal);
    for (let s = -3; s <= 3; s++) {
      addBox(grp, 0.04, 0.024, 0.36, gx + s * 0.09, 0.012, 2.28, new T.MeshStandardMaterial({ color: 0x0d1014, roughness: 0.9 }));
    }
  }

  // =========================================================================
  // 2. ARCHITECTURAL NAGPUR STOREFRONTS (Deep Interiors, Shelves, Conduits, Chhajjas)
  // =========================================================================
  function buildStorefront(spec, idx) {
    const s = new T.Group();
    s.position.set(spec.x, 0.16, -2.9);

    const w = spec.w, h = spec.h, d = spec.d;
    const plasterTex = createWeatheredPlasterTexture(spec.wallHex, idx * 7 + 3);
    const wallMat = spec.brick
      ? brickMat
      : new T.MeshStandardMaterial({
          map: plasterTex,
          normalMap: texSets.stone.normalMap,
          normalScale: new T.Vector2(0.55, 0.55),
          roughness: 0.88,
        });

    // Masonry foundation step & entry threshold landing
    addBox(s, w + 0.14, 0.22, d + 0.46, 0, 0.11, -d / 2 + 0.10, stoneMat);

    // Thick structural left/right masonry columns & upper facade spandrel
    const colW = 0.56;
    const openW = w - colW * 2;
    addBox(s, colW, h, d, -w / 2 + colW / 2, h / 2, -d / 2, wallMat);
    addBox(s, colW, h, d, w / 2 - colW / 2, h / 2, -d / 2, wallMat);
    addBox(s, openW, h - 3.25, d - 0.18, 0, 3.25 + (h - 3.25) / 2, -d / 2 - 0.09, wallMat);

    // Deep Walk-In Shop Interior (`depth 2.4m`) behind open shutters
    const innerWallMat = new T.MeshStandardMaterial({ color: spec.innerCol || '#dfd2ba', roughness: 0.88 });
    addBox(s, openW, 3.15, 0.16, 0, 1.68, -d + 0.22, innerWallMat);
    addBox(s, 0.12, 3.15, d - 0.3, -openW / 2 + 0.06, 1.68, -d / 2, innerWallMat);
    addBox(s, 0.12, 3.15, d - 0.3, openW / 2 - 0.06, 1.68, -d / 2, innerWallMat);
    addBox(s, openW, 0.14, d - 0.2, 0, 3.18, -d / 2, stoneMat); // Shop ceiling slab

    if (spec.shutterOpen) {
      // Glowing ceiling fluorescent tube fixture inside open shop
      addBox(s, 1.6, 0.05, 0.09, 0, 3.06, -1.2, darkMetal);
      const tube = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 1.5, 10), new T.MeshBasicMaterial({ color: 0xfff4d6 }));
      tube.rotation.z = Math.PI / 2;
      tube.position.set(0, 3.01, -1.2);
      s.add(tube);

      // Warm interior spill light illuminating shelves inside shop
      const shopLight = new T.PointLight(0xffdfad, 2.2, 4.8, 1.6);
      shopLight.position.set(0, 2.85, -1.25);
      s.add(shopLight);

      // Stocked interior wooden shelving racks with varied folded textile stacks & cylindrical jars
      for (let sy = 0.85; sy <= 2.25; sy += 0.55) {
        addBox(s, openW - 0.4, 0.045, 0.34, 0, sy, -d + 0.46, woodMat);
        for (let bx = -openW * 0.38; bx <= openW * 0.38; bx += 0.36) {
          const seed = Math.abs(Math.round(bx * 11 + sy * 7));
          const colA = [0x9e2c26, 0x1d6870, 0xc78e2c, 0x5c3673, 0x2a6b48, 0xc45a3b][seed % 6];
          const colB = [0xe8d5a8, 0xd4a442, 0x87402a, 0x366078, 0xb84658][seed % 5];
          if (idx === 2 || idx === 0) {
            // Folded fabric/saree stack (3 varied layered folds + thin zari ribbon)
            addBox(s, 0.28, 0.075, 0.22, bx, sy + 0.06, -d + 0.46, new T.MeshStandardMaterial({ color: colA, roughness: 0.86 }));
            addBox(s, 0.26, 0.070, 0.21, bx + 0.008, sy + 0.132, -d + 0.46, new T.MeshStandardMaterial({ color: colB, roughness: 0.86 }));
            addBox(s, 0.24, 0.065, 0.20, bx - 0.006, sy + 0.20, -d + 0.46, new T.MeshStandardMaterial({ color: colA, roughness: 0.86 }));
          } else {
            // Cylindrical retail glass/plastic storage jar with metallic screw lid
            const jar = new T.Mesh(
              new T.CylinderGeometry(0.085, 0.085, 0.24, 14),
              new T.MeshStandardMaterial({ color: colA, roughness: 0.36 }),
            );
            jar.position.set(bx, sy + 0.145, -d + 0.46);
            jar.castShadow = true;
            const lid = new T.Mesh(new T.CylinderGeometry(0.088, 0.088, 0.032, 14), darkMetal);
            lid.position.set(bx, sy + 0.275, -d + 0.46);
            s.add(jar, lid);
          }
        }
      }
      // Interior wooden service counter inside shop doorway
      addBox(s, openW - 0.6, 0.88, 0.52, 0, 0.66, -0.78, woodMat);
      addBox(s, openW - 0.56, 0.04, 0.56, 0, 1.12, -0.78, stoneMat);
    }

    // Beveled Steel Rolling Shutter Drum Housing + Corrugated Slats + Side Channels
    addBox(s, openW + 0.06, 0.32, 0.28, 0, 3.04, -0.06, darkMetal); // Shutter roller hood box
    const shutterBottom = spec.shutterOpen ? 2.38 : 0.24;
    const shutterH = 2.92 - shutterBottom;
    const slatCount = Math.max(4, Math.floor(shutterH / 0.11));
    for (let k = 0; k < slatCount; k++) {
      const sy = shutterBottom + (k + 0.5) * (shutterH / slatCount);
      addBox(s, openW - 0.04, shutterH / slatCount - 0.012, 0.055, 0, sy, -0.10, k % 2 ? steelMat : darkMetal);
    }
    addBox(s, 0.055, 2.85, 0.08, -openW / 2 + 0.028, 1.62, -0.10, darkMetal);
    addBox(s, 0.055, 2.85, 0.08, openW / 2 - 0.028, 1.62, -0.10, darkMetal);

    // Molded Projecting RCC Concrete Chhajja Sunshade above Ground & Upper Floors
    addBox(s, w - 0.12, 0.14, 0.54, 0, 3.30, 0.18, stoneMat);

    // Deeply Recessed Timber-Framed Upper-Floor Windows (`0.22m wall reveal!`)
    const floors = h > 6.4 ? [4.75, 7.25] : [4.75];
    for (const wy of floors) {
      const cols = w > 5.4 ? [-w * 0.25, 0, w * 0.25] : [-w * 0.22, w * 0.22];
      for (const wx of cols) {
        addBox(s, 1.06, 1.28, 0.05, wx, wy, -0.22, new T.MeshStandardMaterial({ color: 0x161b24, roughness: 0.92 }));
        addBox(s, 0.98, 1.18, 0.03, wx, wy, -0.14, glassPaneMat);
        // Physical timber window outer frame (top/bottom/left/right) + center mullions
        addBox(s, 1.08, 0.07, 0.18, wx, wy + 0.62, -0.09, windowWood);
        addBox(s, 1.08, 0.07, 0.18, wx, wy - 0.62, -0.09, windowWood);
        addBox(s, 0.07, 1.24, 0.18, wx - 0.50, wy, -0.09, windowWood);
        addBox(s, 0.07, 1.24, 0.18, wx + 0.50, wy, -0.09, windowWood);
        addBox(s, 0.045, 1.18, 0.10, wx, wy, -0.08, windowWood);
        addBox(s, 0.98, 0.045, 0.10, wx, wy + 0.12, -0.08, windowWood);
        // Concrete window sill + upper protective lintel sunshade
        addBox(s, 1.20, 0.09, 0.24, wx, wy - 0.68, 0.02, stoneMat);
        addBox(s, 1.24, 0.08, 0.34, wx, wy + 0.72, 0.08, stoneMat);
      }
    }

    // Parapet cornice trim + rooftop Syntex water tank
    addBox(s, w + 0.24, 0.22, d + 0.24, 0, h + 0.11, -d / 2, stoneMat);
    if (spec.tank) {
      const tank = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.95, 18), new T.MeshStandardMaterial({ color: 0x191d22, roughness: 0.6 }));
      tank.position.set(w * 0.25, h + 0.68, -d * 0.4);
      tank.castShadow = true;
      s.add(tank);
    }

    // Tensioned Striped Canvas Awning on diagonal steel support brackets
    if (spec.awning) {
      const awN = 10;
      const awW = openW + 0.2;
      for (let i = 0; i < awN; i++) {
        const piece = addBox(
          s,
          awW / awN,
          0.030,
          0.95,
          -awW / 2 + (i + 0.5) * (awW / awN),
          2.96,
          0.42,
          i % 2 ? fabricCream : (spec.tealAwning ? fabricTeal : fabricRed),
        );
        piece.rotation.x = 0.28;
      }
      for (const sx of [-awW * 0.46, awW * 0.46]) {
        const arm = addBox(s, 0.035, 0.035, 0.92, sx, 2.82, 0.38, darkMetal);
        arm.rotation.x = -0.35;
      }
    }

    // Structurally mounted Shop Signboard on L-brackets
    const sTex = makeCanvasTex(1024, 224, (g, cw, ch) => {
      g.fillStyle = spec.signBg;
      g.fillRect(0, 0, cw, ch);
      g.strokeStyle = '#ffd56a';
      g.lineWidth = 8;
      g.strokeRect(10, 10, cw - 20, ch - 20);
      g.fillStyle = '#fff9df';
      g.textAlign = 'center';
      g.font = '900 70px Nirmala UI, Arial Black, Arial';
      g.fillText(spec.title, cw / 2, 108);
      g.fillStyle = '#ffd875';
      g.font = 'bold 34px Nirmala UI, Arial';
      g.fillText(spec.sub, cw / 2, 174);
    });
    addBox(s, w - 0.5, 0.72, 0.08, 0, 3.74, 0.14, darkMetal);
    for (const bx of [-w * 0.38, w * 0.38]) addBox(s, 0.05, 0.08, 0.16, bx, 3.74, 0.06, darkMetal);
    const signFace = new T.Mesh(new T.PlaneGeometry(w - 0.56, 0.66), new T.MeshStandardMaterial({ map: sTex, roughness: 0.44 }));
    signFace.position.set(0, 3.74, 0.185);
    s.add(signFace);

    // Split-AC Outdoor Unit + Steel Wall Meter Box + Vertical Electrical Conduit + Rainwater Pipe
    addBox(s, 0.68, 0.46, 0.28, w * 0.34, 4.18, 0.15, new T.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.58 }));
    const fanGrill = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.04, 18), darkMetal);
    fanGrill.rotation.x = Math.PI / 2;
    fanGrill.position.set(w * 0.34 - 0.08, 4.18, 0.295);
    s.add(fanGrill);

    addBox(s, 0.26, 0.36, 0.12, -w / 2 + 0.30, 1.85, 0.06, new T.MeshStandardMaterial({ color: 0x5c646d, metalness: 0.5, roughness: 0.5 }));
    const conduit = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 3.4, 8), darkMetal);
    conduit.position.set(-w / 2 + 0.30, 3.55, 0.04);
    s.add(conduit);

    const drainPipe = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, h, 10), new T.MeshStandardMaterial({ color: 0x626973, roughness: 0.64 }));
    drainPipe.position.set(-w / 2 + 0.14, h / 2, 0.06);
    s.add(drainPipe);

    grp.add(s);
  }

  const shops = [
    { x: -16.8, w: 6.4, h: 6.8, d: 3.6, brick: false, wallHex: '#d49a64', innerCol: '#e3d5bc', awning: true, shutterOpen: true, signBg: '#1c4d3e', title: 'महाराष्ट्र चाय & स्नैक्स', sub: 'गरम समोसा • पोहा • कटिंग चाय', tank: true },
    { x: -10.0, w: 6.6, h: 6.0, d: 3.6, brick: true, wallHex: '#b85c44', innerCol: '#dcd1be', awning: true, tealAwning: true, shutterOpen: true, signBg: '#125852', title: 'नागपुर किराना & जनरल', sub: 'राशन • मसाले • रोजमर्रा का सामान', tank: false },
    { x: -3.0,  w: 6.8, h: 8.8, d: 3.8, brick: false, wallHex: '#20636b', innerCol: '#e6dec9', awning: true, shutterOpen: true, signBg: '#7a1f28', title: 'वर्धा वस्त्र भंडार', sub: 'साड़ी • सूट • रेडीमेड गारमेंट्स', tank: true },
    { x: 4.1,   w: 6.8, h: 6.4, d: 3.6, brick: true, wallHex: '#bf6b50', innerCol: '#e3ecef', awning: true, tealAwning: true, shutterOpen: true, signBg: '#1d4478', title: 'अमरज्योति मेडिकल', sub: '24 HOURS PHARMACY • रहाटे चौक', tank: false },
    { x: 11.2,  w: 6.8, h: 8.4, d: 3.6, brick: false, wallHex: '#d8b778', innerCol: '#d6d4cf', awning: false, shutterOpen: false, signBg: '#3e2d56', title: 'संतरा नगरी इलेक्ट्रॉनिक्स', sub: 'AC • FRIDGE • MOBILE REPAIR', tank: true },
    { x: 18.2,  w: 6.4, h: 6.0, d: 3.6, brick: true, wallHex: '#b35a44', innerCol: '#d9d2c5', awning: true, shutterOpen: true, signBg: '#8c4218', title: 'रहाटे ऑटो पार्ट्स', sub: 'टू-व्हीलर सर्विस & टायर', tank: false },
  ];
  shops.forEach(buildStorefront);

  // =========================================================================
  // 3. CLASS B VEHICLES (Moving Scooter + Auto-Rickshaw) + STREET POLES & OVERHEAD CABLES
  // =========================================================================
  function buildVintageScooter() {
    const sc = new T.Group();
    const paint = new T.MeshPhysicalMaterial({ color: 0x267486, roughness: 0.28, metalness: 0.35, clearcoat: 0.85 });
    const seatMat = new T.MeshStandardMaterial({ color: 0x201916, roughness: 0.85 });
    const tireMat = new T.MeshStandardMaterial({ color: 0x15171b, roughness: 0.94 });
    const wheelR = 0.21;
    for (const wx of [-0.52, 0.52]) {
      const wheel = new T.Mesh(new T.TorusGeometry(0.155, 0.055, 12, 22), tireMat);
      wheel.position.set(wx, wheelR, 0);
      wheel.castShadow = true;
      const rim = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.06, 16), steelMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, wheelR, 0);
      sc.add(wheel, rim);
    }
    const rearCowl = new T.Mesh(new T.SphereGeometry(0.30, 20, 14), paint);
    rearCowl.scale.set(1.55, 0.72, 0.82);
    rearCowl.position.set(-0.36, 0.48, 0);
    rearCowl.castShadow = true;
    addBox(sc, 0.52, 0.06, 0.34, 0.08, 0.26, 0, darkMetal);
    const frontShield = addBox(sc, 0.12, 0.58, 0.36, 0.38, 0.52, 0, paint);
    frontShield.rotation.z = 0.22;
    addBox(sc, 0.54, 0.11, 0.28, -0.26, 0.70, 0, seatMat);
    const stem = new T.Mesh(new T.CylinderGeometry(0.025, 0.032, 0.56, 12), steelMat);
    stem.position.set(0.44, 0.66, 0);
    stem.rotation.z = 0.22;
    const bar = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.54, 12), steelMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0.40, 0.94, 0);
    const lamp = new T.Mesh(new T.SphereGeometry(0.065, 14, 12), steelMat);
    lamp.position.set(0.47, 0.92, 0);
    const scPool = createContactPool(0.68, 0.55, '#100c12');
    scPool.scale.set(1.3, 1.0, 0.55);
    scPool.position.y = 0.006;
    sc.add(rearCowl, stem, bar, lamp, scPool);
    return sc;
  }

  function buildAutoRickshaw() {
    const au = new T.Group();
    const yMat = new T.MeshPhysicalMaterial({ color: 0xe6a818, roughness: 0.32, metalness: 0.15, clearcoat: 0.7 });
    const bMat = new T.MeshPhysicalMaterial({ color: 0x1a1e24, roughness: 0.42, clearcoat: 0.5 });
    const topMat = makePBRMaterial(texSets.crepe, { color: 0x1f2228, roughness: 0.85 });
    const wheelR = 0.20;
    for (const [wx, wz] of [[-0.86, 0], [0.74, -0.52], [0.74, 0.52]]) {
      const wheel = new T.Mesh(new T.TorusGeometry(0.145, 0.055, 12, 22), new T.MeshStandardMaterial({ color: 0x14161a, roughness: 0.94 }));
      wheel.position.set(wx, wheelR, wz);
      wheel.castShadow = true;
      au.add(wheel);
    }
    addBox(au, 1.95, 0.10, 1.18, 0.0, 0.28, 0, darkMetal);
    addBox(au, 1.10, 0.72, 1.18, 0.42, 0.68, 0, bMat);
    addBox(au, 0.62, 0.68, 0.72, -0.68, 0.64, 0, yMat);
    for (const [px, pz] of [[-0.42, -0.56], [-0.42, 0.56], [0.95, -0.56], [0.95, 0.56]]) {
      addBox(au, 0.045, 0.96, 0.045, px, 1.38, pz, darkMetal);
    }
    const ws = addBox(au, 0.02, 0.56, 0.98, -0.44, 1.24, 0, glassPaneMat);
    ws.rotation.z = -0.18;
    const roof = new T.Mesh(new T.CylinderGeometry(0.60, 0.62, 1.54, 14, 1, false, 0, Math.PI), topMat);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.x = Math.PI / 2;
    roof.scale.set(0.38, 1.0, 1.0);
    roof.position.set(0.28, 1.72, 0);
    roof.castShadow = true;
    const auPool = createContactPool(1.15, 0.55, '#100c12');
    auPool.scale.set(1.25, 1.0, 0.7);
    auPool.position.y = 0.006;
    au.add(roof, auPool);
    return au;
  }

  const movingScooter = buildVintageScooter();
  movingScooter.position.set(4.5, 0.0, 5.45);
  movingScooter.rotation.y = Math.PI; // Traveling smoothly right-to-left in road lane clear of sidewalk cameras!
  grp.add(movingScooter);

  const auto = buildAutoRickshaw();
  auto.position.set(-5.8, 0.0, 3.8);
  auto.rotation.y = -0.08;
  grp.add(auto);

  // Street lamp poles + sagging overhead black power cables pole-to-pole
  for (const lx of [-6.4, 7.4]) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.085, 5.2, 12), darkMetal);
    pole.position.set(lx, 2.76, 1.75);
    pole.castShadow = true;
    const arm = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 1.15, 10), darkMetal);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(lx, 5.25, 2.30);
    addBox(grp, 0.34, 0.09, 0.56, lx, 5.26, 2.72, darkMetal);
    grp.add(pole, arm);
  }
  const cableCurve = new T.CatmullRomCurve3([
    new T.Vector3(-6.4, 4.95, 1.75),
    new T.Vector3(0.5, 4.35, 1.75),
    new T.Vector3(7.4, 4.95, 1.75),
  ]);
  const cable = new T.Mesh(new T.TubeGeometry(cableCurve, 20, 0.014, 6, false), new T.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 }));
  grp.add(cable);

  // Class C Distant City Skyline (`Z = -26..-38m`)
  const bgNames = ['building-small-a.glb', 'building-small-b.glb', 'building-small-c.glb', 'building-small-d.glb'];
  const loadedBg = await Promise.all(bgNames.map((n) => loadGLB(`./assets/models/${n}`)));
  for (let i = 0; i < 10; i++) {
    const tmpl = loadedBg[i % loadedBg.length];
    if (!tmpl) continue;
    const inst = tmpl.clone();
    const sc = 4.2 + (i % 3) * 1.4;
    inst.scale.setScalar(sc);
    inst.position.set(-30 + i * 6.8, 0, -24 - (i % 2) * 8);
    grp.add(inst);
  }

  function updateTraffic(t) {
    movingScooter.position.x = 6.2 - (t % 8) * 1.45;
  }

  return { grp, updateTraffic, movingScooter };
}
