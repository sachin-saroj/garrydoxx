/**
 * GarryDox v6.1 Modular Coherent 3D Environment Builders.
 * Combines Poly Haven CC0 PBR surface maps (Diffuse + Normal + Roughness),
 * packed CC0 GLB props (grass clumps, ferns, boulders, brass vessels, lanterns,
 * barrels), and sculpted architectural/geological geometry.
 */

function makeHighwayStripeOverlay(THREE, repeatX = 18) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = 'rgba(232, 198, 76, 0.92)';
  g.fillRect(42, 246, 175, 16);
  g.fillStyle = 'rgba(222, 228, 236, 0.92)';
  g.fillRect(0, 22, 512, 12);
  g.fillRect(0, 478, 512, 12);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, 1);
  return map;
}

function makeStainedWindowTex(THREE) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ffe89e');
  grad.addColorStop(0.55, '#f2a44c');
  grad.addColorStop(1, '#5e88b8');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#2d241c'; g.lineWidth = 10;
  g.strokeRect(8, 8, 240, 496);
  for (let y = 96; y < 512; y += 96) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }
  g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

async function placeScaledGLB(ctx, url, pos, targetH, rotY = 0, name = null, extra = {}) {
  const obj = await ctx.loadGLB(url);
  const box = new ctx.THREE.Box3().setFromObject(obj);
  const h = Math.max(0.05, box.max.y - box.min.y);
  obj.scale.multiplyScalar(targetH / h);
  obj.rotation.y = rotY;
  obj.updateMatrixWorld(true);
  const b2 = new ctx.THREE.Box3().setFromObject(obj);
  obj.position.set(pos[0], pos[1] - b2.min.y, pos[2]);
  if (name) obj.name = name;
  if (extra.isTerrain) obj.userData.isTerrain = true;
  if (extra.isStructure) obj.userData.isStructure = true;
  if (extra.attachedTo) obj.userData.attachedTo = extra.attachedTo;
  return obj;
}

/**
 * Scatter real Poly Haven 3D `grass_medium_01` tufts & `fern_02` clusters using InstancedMesh!
 */
export async function scatterOrganicFoliage(ctx, parent, opts = {}) {
  const { THREE } = ctx;
  const xRange = opts.xRange || [-50, 50];
  const zRange = opts.zRange || [-18, 18];
  const exZ = opts.excludeZ || [-5.2, 5.2];
  const y = opts.y ?? 0;

  const grassRoot = await ctx.loadGLB('./assets/models/polyhaven/grass_medium_01.glb');
  const fernRoot = await ctx.loadGLB('./assets/models/polyhaven/fern_02.glb');

  const grassMeshes = [];
  grassRoot.traverse((o) => { if (o.isMesh) grassMeshes.push(o); });
  const fernMeshes = [];
  fernRoot.traverse((o) => { if (o.isMesh) fernMeshes.push(o); });

  const tuft = grassMeshes[0];
  if (tuft) {
    const count = opts.grassCount ?? 220;
    const mat = tuft.material.clone();
    const im = new THREE.InstancedMesh(tuft.geometry, mat, count);
    im.name = 'PolyHavenGrass';
    im.castShadow = im.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const h1 = (Math.abs(Math.sin(i * 12.98 + 1.1) * 43758.5) % 1);
      const h2 = (Math.abs(Math.sin(i * 78.23 + 2.7) * 19341.2) % 1);
      const x = xRange[0] + h1 * (xRange[1] - xRange[0]);
      // Cluster denser right along road shoulders (`z = -6..-4.4` and `4.4..6`)!
      const band = i % 3 === 0
        ? (i % 2 === 0 ? -4.7 - h2 * 2.2 : 4.7 + h2 * 2.0)
        : (zRange[0] + h2 * (zRange[1] - zRange[0]));
      if (band > exZ[0] && band < exZ[1]) {
        dummy.scale.setScalar(0.001);
      } else {
        dummy.position.set(x, y, band);
        dummy.rotation.set(0, h1 * Math.PI * 2, 0);
        const s = 1.65 + h2 * 1.15;
        dummy.scale.set(s, s * (0.85 + h1 * 0.45), s);
      }
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    parent.add(im);
  }

  const fern = fernMeshes[0];
  if (fern) {
    const count = opts.fernCount ?? 48;
    const mat = fern.material.clone();
    const im = new THREE.InstancedMesh(fern.geometry, mat, count);
    im.name = 'PolyHavenFerns';
    im.castShadow = im.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const h1 = (Math.abs(Math.sin(i * 31.4 + 0.5) * 43758.5) % 1);
      const h2 = (Math.abs(Math.sin(i * 67.1 + 3.1) * 19341.2) % 1);
      const x = xRange[0] * 0.65 + h1 * (xRange[1] - xRange[0]) * 0.65;
      const z = i % 2 === 0 ? -5.0 - h2 * 4.5 : 5.0 + h2 * 4.5;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, h2 * Math.PI * 2, 0);
      dummy.scale.setScalar(1.3 + h1 * 0.8);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    parent.add(im);
  }
}

/**
 * 1. HISTORICAL HALL BUILDER v6.1 (Ref-1 vaulted gallery aesthetic).
 */
export async function buildHistoricalHall(ctx, opts = {}) {
  const { THREE, world, MAT, VFX } = ctx;
  const g = new THREE.Group();
  g.name = 'HistoricalHall';
  g.position.set(opts.x ?? 0, 0, opts.z ?? 0);

  // Poly Haven PBR large sandstone block floor + matte roughness control
  const floorMat = MAT.floorStone([8, 8], { roughness: 0.78 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.userData.isGroundSlab = true;
  g.add(floor);

  // Ornate patterned Sapphire-Gold-Crimson Imperial Carpet Runner
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.025, 24), MAT.imperialRug([1, 4]));
  rug.position.set(0, 0.012, 0);
  rug.receiveShadow = true;
  rug.userData.isStructure = true;
  g.add(rug);

  // Stone wall shell (`medieval_blocks_02`) + beveled pilasters + vaulted semicircular arches
  const wallMat = MAT.stone([5, 2.5]);
  const pillarMat = MAT.floorStone([2, 3]);
  const goldTrim = MAT.gold();

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 10, 0.65), wallMat);
  backWall.position.set(0, 5, -9.6); backWall.receiveShadow = true; backWall.userData.isStructure = true;
  g.add(backWall);

  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.65, 10, 26), wallMat);
    sw.position.set(s * 9.2, 5, 0); sw.receiveShadow = true; sw.userData.isStructure = true;
    g.add(sw);
  }

  // Arched Amber Leaded Stained-Glass Clerestory Windows on back wall (`Ref-1` warm light!)
  const winTex = makeStainedWindowTex(THREE);
  const winMat = new THREE.MeshStandardMaterial({ map: winTex, emissiveMap: winTex, emissive: '#ffcf80', emissiveIntensity: 1.45, roughness: 0.25 });
  for (const wx of [-4.2, 0, 4.2]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.0, 0.25), pillarMat);
    frame.position.set(wx, 5.2, -9.22); frame.userData.isStructure = true; g.add(frame);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.6), winMat);
    glass.position.set(wx, 5.2, -9.08); glass.userData.isStructure = true; g.add(glass);
  }

  // Soft diagonal Volumetric Sunbeam God-Rays entering through stained glass
  if (VFX?.createGodRayShafts) {
    VFX.createGodRayShafts(THREE, g, [
      { pos: [-2.8, 3.8, -5.0], rTop: 0.65, rBot: 2.0, len: 9.5, rx: 0.55, rz: 0.12 },
      { pos: [2.8, 3.8, -5.0], rTop: 0.65, rBot: 2.0, len: 9.5, rx: 0.55, rz: -0.12 },
    ]);
  }

  // Fluted Columns + Molded Capitals + Semicircular Stone Archivolts overhead
  for (let zi = -7; zi <= 3.5; zi += 3.5) {
    for (const sx of [-1, 1]) {
      const x = sx * 4.9;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.52, 1.05), pillarMat);
      plinth.position.set(x, 0.26, zi); plinth.castShadow = plinth.receiveShadow = true; plinth.userData.isStructure = true; g.add(plinth);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 5.4, 16), pillarMat);
      col.position.set(x, 3.22, zi); col.castShadow = col.receiveShadow = true; col.userData.isStructure = true; g.add(col);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.05, 8, 18), goldTrim);
      ring.rotation.x = Math.PI / 2; ring.position.set(x, 5.8, zi); ring.userData.isStructure = true; g.add(ring);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 1.05), pillarMat);
      cap.position.set(x, 6.1, zi); cap.castShadow = true; cap.userData.isStructure = true; g.add(cap);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.42, 10, 24, Math.PI), wallMat);
    arch.position.set(0, 6.2, zi);
    arch.castShadow = true; arch.userData.isStructure = true;
    g.add(arch);
  }

  // Stepped Emperor Dais (isGroundSlab = true) + Silk Banners (`MAT.fabric`)
  const dais = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.36, 3.6), pillarMat);
  dais.position.set(0, 0.18, -6.2); dais.castShadow = dais.receiveShadow = true; dais.userData.isGroundSlab = true;
  g.add(dais);
  const fabMat = MAT.fabric([1, 2], { color: '#9c1c26' });
  for (const sx of [-2.4, 2.4]) {
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.92, 4.4, 0.05), fabMat);
    banner.position.set(sx, 4.8, -9.15); banner.castShadow = banner.receiveShadow = false; banner.userData.isStructure = true;
    g.add(banner);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 8), goldTrim);
    bar.rotation.z = Math.PI / 2; bar.position.set(sx, 7.0, -9.14); bar.userData.isStructure = true;
    g.add(bar);
  }

  // Carved Octagonal Stepped Pedestal for Hero Seismoscope
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.08, 0.24, 8), wallMat);
  pedBase.position.set(0, 0.12, 0); pedBase.castShadow = pedBase.receiveShadow = true; pedBase.userData.isGroundSlab = true; g.add(pedBase);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.62, 8), pillarMat);
  pedestal.name = 'HeroPedestal';
  pedestal.position.set(0, 0.55, 0); pedestal.castShadow = pedestal.receiveShadow = true; pedestal.userData.isGroundSlab = true;
  g.add(pedestal);

  // Poly Haven CC0 Decorative Hall Props (`brass_vase_01`, `brass_diya_lantern`, `lantern_chandelier_01`)
  const [vaseL, vaseR, chanL, chanR] = await Promise.all([
    placeScaledGLB(ctx, './assets/models/polyhaven/brass_vase_01.glb', [-2.6, 0.36, -5.8], 0.95, 0.4, 'BrassVaseL'),
    placeScaledGLB(ctx, './assets/models/polyhaven/brass_vase_01.glb', [2.6, 0.36, -5.8], 0.95, -0.4, 'BrassVaseR'),
    placeScaledGLB(ctx, './assets/models/polyhaven/lantern_chandelier_01.glb', [-3.4, 4.9, -2.5], 1.25, 0, 'HallChandelierL', { attachedTo: 'HistoricalHall' }),
    placeScaledGLB(ctx, './assets/models/polyhaven/lantern_chandelier_01.glb', [3.4, 4.9, -2.5], 1.25, 0, 'HallChandelierR', { attachedTo: 'HistoricalHall' }),
  ]);
  g.add(vaseL, vaseR, chanL, chanR);

  // Warm Hall Chandelier Fill Lights
  for (const lx of [-3.4, 3.4]) {
    const pl = new THREE.PointLight('#ffdca8', 2.4, 18);
    pl.position.set(lx, 4.8, -2.5);
    g.add(pl);
  }

  world.add(g);
  return { group: g, pedestalTopY: 0.86, daisTopY: 0.36 };
}

/**
 * 2. CANYON RAILROAD BUILDER v6.1 (Extruded I-Beam rails, wood grain sleepers, gravel ballast & boulders).
 */
export async function buildCanyonRailroad(ctx, opts = {}) {
  const { THREE, world, MAT } = ctx;
  const g = new THREE.Group();
  g.name = 'CanyonRailroad';
  g.position.set(opts.x ?? 0, 0, opts.z ?? 0);

  const sandstone = MAT.sandstone([3, 2]);
  const gravelMat = MAT.gravel([16, 2]);
  const woodMat = MAT.wood([2, 1]);
  const steelMat = MAT.steel();
  const ironMat = MAT.iron();

  // Canyon ground deck
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(130, 1.0, 32), sandstone);
  shelf.position.set(0, -0.5, 0);
  shelf.receiveShadow = true; shelf.userData.isGroundSlab = true;
  g.add(shelf);

  // Sculpted Irregular Stratified Canyon Rock Ridges (Organic vertex displacement — no stacked stripes!)
  const cliffGeo = new THREE.CylinderGeometry(4.2, 6.2, 7.5, 9, 4);
  const cPos = cliffGeo.attributes.position;
  for (let vi = 0; vi < cPos.count; vi++) {
    const x = cPos.getX(vi), y = cPos.getY(vi), z = cPos.getZ(vi);
    const n = 1.0 + 0.24 * Math.sin(x * 0.8 + y * 1.4) + 0.16 * Math.cos(z * 1.1 - y * 0.9);
    cPos.setXYZ(vi, x * n, y, z * n);
  }
  cliffGeo.computeVertexNormals();
  for (let i = 0; i < 14; i++) {
    const cx = -52 + i * 8.2;
    const m = new THREE.Mesh(cliffGeo, sandstone);
    const hScale = 0.65 + ((i * 7) % 5) * 0.14;
    m.scale.set(1.25 + (i % 3) * 0.2, hScale, 1.15);
    m.position.set(cx, 2.5 * hScale - 0.5, -16.5 - (i % 2) * 3.0);
    m.rotation.y = i * 1.1;
    m.castShadow = m.receiveShadow = true;
    m.userData.isTerrain = true;
    g.add(m);
  }

  // Scattered Poly Haven CC0 Boulders (`boulder_01.glb`) along canyon cliff toe & foreground berm
  const boulderBase = await ctx.loadGLB('./assets/models/polyhaven/boulder_01.glb');
  let bMesh = null;
  boulderBase.traverse((o) => { if (o.isMesh && !bMesh) bMesh = o; });
  if (bMesh) {
    const bInst = new THREE.InstancedMesh(bMesh.geometry, bMesh.material, 18);
    bInst.name = 'CanyonBoulders';
    bInst.castShadow = bInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 18; i++) {
      const bx = -32 + i * 3.8 + Math.sin(i * 3) * 1.1;
      const bz = i % 2 === 0 ? -5.8 - (i % 4) * 1.6 : 4.8 + (i % 3) * 1.4;
      dummy.position.set(bx, 0.0, bz);
      dummy.rotation.set(0.1 * i, i * 1.3, 0);
      dummy.scale.setScalar(0.55 + (i % 4) * 0.32);
      dummy.updateMatrix();
      bInst.setMatrixAt(i, dummy.matrix);
    }
    bInst.instanceMatrix.needsUpdate = true;
    g.add(bInst);
  }

  // Poly Haven Gravel Ballast Bed + Coarse Instanced Pebble Borders
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(110, 0.22, 3.8), gravelMat);
  ballast.position.set(0, 0.11, 0); ballast.receiveShadow = true; ballast.userData.isGroundSlab = true;
  g.add(ballast);

  const pebGeo = new THREE.DodecahedronGeometry(0.065, 0);
  const pebInst = new THREE.InstancedMesh(pebGeo, MAT.stone([1, 1], { color: '#787066' }), 420);
  const pd = new THREE.Object3D();
  for (let i = 0; i < 420; i++) {
    const h1 = (Math.abs(Math.sin(i * 17.3) * 43758.5) % 1);
    const h2 = (Math.abs(Math.sin(i * 59.1) * 19341.2) % 1);
    pd.position.set(-22 + h1 * 44, 0.21, (h2 - 0.5) * 3.4);
    pd.rotation.set(h1 * 3, h2 * 3, 0);
    pd.scale.set(1.2, 0.65, 1.0);
    pd.updateMatrix();
    pebInst.setMatrixAt(i, pd.matrix);
  }
  pebInst.instanceMatrix.needsUpdate = true;
  g.add(pebInst);

  // Split-grain Wooden Sleepers (`american_walnut_veneer`) + Iron Tie Plates
  for (let x = -44; x <= 44; x += 0.92) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 2.38), woodMat);
    tie.position.set(x, 0.24, 0);
    tie.castShadow = tie.receiveShadow = true; tie.userData.isTerrain = true;
    g.add(tie);
    for (const rz of [-0.78, 0.78]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.24), ironMat);
      plate.position.set(x, 0.315, rz); plate.userData.isTerrain = true;
      g.add(plate);
    }
  }

  // Extruded Authentic I-Beam Steel Rail Profile (`head + web + foot flange`!)
  const iShape = new THREE.Shape();
  iShape.moveTo(-0.07, 0); iShape.lineTo(0.07, 0);
  iShape.lineTo(0.07, 0.025); iShape.lineTo(0.02, 0.04);
  iShape.lineTo(0.02, 0.115); iShape.lineTo(0.048, 0.13);
  iShape.lineTo(0.048, 0.165); iShape.lineTo(-0.048, 0.165);
  iShape.lineTo(-0.048, 0.13); iShape.lineTo(-0.02, 0.115);
  iShape.lineTo(-0.02, 0.04); iShape.lineTo(-0.07, 0.025);
  iShape.closePath();

  const makeRailBeam = (len, z) => {
    const geo = new THREE.ExtrudeGeometry(iShape, { depth: len, bevelEnabled: false, steps: 1 });
    geo.rotateY(Math.PI / 2);
    const m = new THREE.Mesh(geo, steelMat);
    m.castShadow = true;
    m.position.set(0, 0.32, z);
    m.userData.isGroundSlab = true;
    g.add(m);
    return m;
  };
  const railZ = 0.78;
  const segL1 = makeRailBeam(48, -railZ);
  const segR1 = makeRailBeam(48, -railZ);
  const segL2 = makeRailBeam(48, railZ);
  const segR2 = makeRailBeam(48, railZ);

  // Buckling Thermal-Expansion Red-Hot Rail Segment
  const snakePtsL = [], snakePtsR = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const x = -16 + t * 32;
    const wave = Math.sin(t * Math.PI * 3.0) * 0.85 * Math.sin(t * Math.PI);
    snakePtsL.push(new THREE.Vector3(x, 0.40, -railZ + wave));
    snakePtsR.push(new THREE.Vector3(x, 0.40, railZ + wave));
  }
  const buckleGroup = new THREE.Group();
  buckleGroup.visible = false;
  const hotMat = new THREE.MeshStandardMaterial({ color: '#d8cad0', emissive: '#e85d22', emissiveIntensity: 0.45, metalness: 0.82, roughness: 0.28 });
  buckleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(snakePtsL), 44, 0.068, 8, false), hotMat));
  buckleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(snakePtsR), 44, 0.068, 8, false), hotMat));
  g.add(buckleGroup);

  // Construction Wood Barrels alongside berm (`Poly Haven Barrel_01.glb`)
  const barrel = await placeScaledGLB(ctx, './assets/models/polyhaven/Barrel_01.glb', [3.2, 0, -2.5], 0.95, 0.5, 'TrackBarrel');
  g.add(barrel);

  world.add(g);
  return {
    group: g,
    ballastTopY: 0.22,
    railTopY: 0.485,
    setGapWidth(gapMeters = 0.16, buckled = false) {
      const half = Math.max(0.002, gapMeters * 0.5);
      for (const m of [segL1, segL2]) m.position.x = -(48 + half);
      for (const m of [segR1, segR2]) m.position.x = half;
      segL1.visible = segR1.visible = segL2.visible = segR2.visible = !buckled;
      buckleGroup.visible = buckled;
    },
  };
}

/**
 * 3. ROADSIDE CORRIDOR BUILDER v6.1 (Wet/Dry PBR Asphalt + Poly Haven Grass/Ferns/Boulders + Wood Fence + Organic Oak).
 */
export async function buildRoadsideCorridor(ctx, opts = {}) {
  const { THREE, world, MAT, HEROES } = ctx;
  const g = new THREE.Group();
  g.name = 'RoadsideCorridor';
  g.position.set(opts.x ?? 0, 0, opts.z ?? 0);

  // Earthy natural forest ground (`forrest_ground_01` PBR)
  const field = new THREE.Mesh(new THREE.PlaneGeometry(240, 140), MAT.soil([24, 16]));
  field.rotation.x = -Math.PI / 2; field.receiveShadow = true; field.userData.isGroundSlab = true;
  g.add(field);

  // PBR Asphalt highway (`asphalt_02` normal + roughness modulated for wet reflections!)
  const roadMat = MAT.asphalt([24, 1], { roughness: 0.88, metalness: 0.08 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(220, 0.08, 7.6), roadMat);
  road.position.set(0, 0.04, 0); road.receiveShadow = true; road.userData.isGroundSlab = true;
  g.add(road);

  // Painted highway lane striping flush on top
  const stripeMat = new THREE.MeshBasicMaterial({ map: makeHighwayStripeOverlay(THREE, 24), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const stripes = new THREE.Mesh(new THREE.PlaneGeometry(220, 7.5), stripeMat);
  stripes.rotation.x = -Math.PI / 2; stripes.position.set(0, 0.085, 0); stripes.userData.isStructure = true;
  g.add(stripes);

  // Coarse gravel road shoulders (`bicolour_gravel` PBR)
  const shMat = MAT.gravel([28, 1]);
  for (const sz of [-4.6, 4.6]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(220, 0.04, 1.8), shMat);
    sh.position.set(0, 0.02, sz); sh.receiveShadow = true; sh.userData.isGroundSlab = true;
    g.add(sh);
  }

  // Rolling Textured Distant Ridges + Cloned Organic Oak Background Treeline (NO cyan Kenney block trees!)
  const ridgeMat = MAT.soil([8, 4], { color: '#557042', roughness: 0.94 });
  for (let i = 0; i < 10; i++) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 3) * 4, 16, 10), ridgeMat);
    hill.scale.set(2.2, 0.35, 1.0); hill.position.set(-72 + i * 16, -0.8, -42 - (i % 2) * 5);
    hill.userData.isTerrain = true;
    g.add(hill);
  }
  for (let tx = -36; tx <= 36; tx += 13) {
    if (Math.abs(tx) < 8) continue;
    const bgTree = HEROES.buildOrganicOakTreeV2(THREE, g, MAT, [tx, 0, -16 - (Math.abs(tx) % 5)], { noSign: true });
    bgTree.treeRoot.scale.setScalar(1.25 + (Math.abs(tx) % 3) * 0.25);
    bgTree.treeRoot.rotation.y = tx * 0.7;
    bgTree.treeRoot.userData.isTerrain = true;
    bgTree.setState({ growth: 1.25, neonPulse: 0 });
  }

  // Dense Poly Haven 3D Grass Tufts & Ferns hugging shoulders & tree base (`NOT green cones!`)
  await scatterOrganicFoliage(ctx, g, { grassCount: 540, fernCount: 72, xRange: [-35, 35], zRange: [-14, 14], excludeZ: [-4.2, 4.2] });

  // Timber Post-and-Rail Pasture Fence along back shoulder (`z = -7.2`, offset past HeroOakTree)
  const fenceWood = MAT.wood([1, 1]);
  for (let fx = -36; fx <= 36; fx += 3.2) {
    if (Math.abs(fx) < 3.0) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.05, 8), fenceWood);
    post.position.set(fx, 0.52, -7.2); post.castShadow = true; post.userData.isStructure = true;
    g.add(post);
  }
  for (const ry of [0.38, 0.78]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(74, 0.07, 0.06), fenceWood);
    rail.position.set(0, ry, -7.2); rail.castShadow = true; rail.userData.isStructure = true;
    g.add(rail);
  }

  // Utility poles w/ crossarms along background shoulder
  for (let px = -54; px <= 54; px += 18) {
    if (Math.abs(px) < 7) continue;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.8, 8), fenceWood);
    pole.position.set(px, 2.9, -8.2); pole.castShadow = true; pole.userData.isStructure = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.4), fenceWood);
    arm.position.set(px, 5.4, -8.2); arm.userData.isStructure = true;
    g.add(pole, arm);
  }

  // Hero Organic Multi-Branch Oak Tree + Illuminated Marquee Arrow Sign
  const heroTree = HEROES.buildOrganicOakTreeV2(THREE, g, MAT, [opts.treeX ?? 0, 0, opts.treeZ ?? -5.2]);

  world.add(g);
  return {
    group: g,
    roadTopY: 0.08,
    treeRoot: heroTree.treeRoot,
    setWetness(u = 0) {
      roadMat.roughness = 0.88 - u * 0.72;
      roadMat.metalness = 0.08 + u * 0.34;
    },
    setTreeState: heroTree.setState,
  };
}
