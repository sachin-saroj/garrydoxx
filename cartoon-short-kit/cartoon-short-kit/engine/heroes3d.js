/**
 * GarryDox v6.1 High-Detail Hero Asset & Prop Builders.
 * Replaces prototype sphere/box approximations with multi-part sculpted
 * geometry, PBR bronze/iron/steel/wood/bark materials, and articulated mechanisms.
 */

function addMat(THREE, parent, geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = opts.castShadow !== false;
  m.receiveShadow = opts.receiveShadow !== false;
  if (opts.name) m.name = opts.name;
  if (opts.cutawayShell) m.userData.cutawayShell = true;
  if (opts.attachedTo) m.userData.attachedTo = opts.attachedTo;
  parent.add(m);
  return m;
}

/**
 * 1. HERO A: Sculpted Bronze Dragon Seismoscope (Ref-1 caliber hero centerpiece).
 * Features Han-style Zun/Hu urn profile, ornamental embossed collars, 8 sinuous
 * curved dragons w/ horns & hinged toothed jaws, 8 crouched bronze frogs, internal
 * gimbal pendulum, and 8 mechanical lever rods driving ball release on tilt.
 */
export function buildDragonSeismoscopeV2(THREE, parent, MAT, pos = [0, 0.85, 0]) {
  const g = new THREE.Group();
  g.name = 'DragonSeismoscopeV2';
  g.position.set(...pos);

  const bronze = MAT.bronze({ repeat: [3, 2] });
  const gold = MAT.gold();
  const darkBronze = MAT.bronze({ color: '#5c3f18', patina: '#2f594a', roughness: 0.65 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#ffdf85', emissive: '#ff9d2e', emissiveIntensity: 0.7, roughness: 0.2 });

  // Outer carved amphora shell (cutaway-aware)
  const urnPts = [
    new THREE.Vector2(0.01, 0.00),
    new THREE.Vector2(0.46, 0.00),
    new THREE.Vector2(0.48, 0.08),
    new THREE.Vector2(0.34, 0.14),
    new THREE.Vector2(0.56, 0.34),
    new THREE.Vector2(0.64, 0.62),
    new THREE.Vector2(0.63, 0.88),
    new THREE.Vector2(0.52, 1.10),
    new THREE.Vector2(0.32, 1.24),
    new THREE.Vector2(0.36, 1.32),
    new THREE.Vector2(0.01, 1.34),
  ];
  const urnGeo = new THREE.LatheGeometry(urnPts, 36);
  const urn = addMat(THREE, g, urnGeo, bronze, { cutawayShell: true });
  urn.material.side = THREE.FrontSide;

  // Raised golden ornamental collar bands around belly & shoulder
  for (const [ry, rad, tube] of [[0.38, 0.57, 0.026], [0.76, 0.64, 0.032], [1.14, 0.48, 0.024]]) {
    const ring = addMat(THREE, g, new THREE.TorusGeometry(rad, tube, 10, 36), gold, { cutawayShell: true });
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
  }

  // Recessed bronze inner chamber floor & burnished warm interior wall (no dark black cavity!)
  const innerFloor = addMat(THREE, g, new THREE.CylinderGeometry(0.46, 0.46, 0.05, 24), gold);
  innerFloor.position.y = 0.14;
  const innerBackMat = new THREE.MeshStandardMaterial({
    color: '#8c6124', emissive: '#3d2508', emissiveIntensity: 0.55,
    roughness: 0.48, metalness: 0.65, side: THREE.DoubleSide,
  });
  const innerBack = addMat(THREE, g, new THREE.CylinderGeometry(0.56, 0.44, 1.05, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), innerBackMat);
  innerBack.position.y = 0.68;

  // Ornate stepped Lotus dome finial lid with warm burnished brass underside
  const lid = addMat(THREE, g, new THREE.CylinderGeometry(0.28, 0.38, 0.16, 24), darkBronze);
  lid.position.y = 1.38;
  const lidCap = addMat(THREE, g, new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), new THREE.MeshStandardMaterial({ color: '#c4963b', emissive: '#3d2508', emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.75 }));
  lidCap.position.y = 1.295;
  const lidRim = addMat(THREE, g, new THREE.TorusGeometry(0.36, 0.025, 8, 24), gold);
  lidRim.rotation.x = Math.PI / 2; lidRim.position.y = 1.31;
  const finial = addMat(THREE, g, new THREE.SphereGeometry(0.09, 14, 12), gold);
  finial.position.y = 1.50;

  // Internal heavy brass gimbal frame, pendulum & trigger levers
  const innerLight = new THREE.PointLight('#ffdf9e', 3.4, 4.2);
  innerLight.position.set(0, 0.88, 0.45);
  g.add(innerLight);

  const innerFrame = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 28), gold);
  innerFrame.rotation.x = Math.PI / 2; innerFrame.position.y = 0.72; g.add(innerFrame);

  const pivot = new THREE.Group();
  pivot.position.set(0, 1.25, 0);
  g.add(pivot);
  const shaft = addMat(THREE, pivot, new THREE.CylinderGeometry(0.028, 0.022, 0.80, 12), gold);
  shaft.position.y = -0.40;
  const bob = addMat(THREE, pivot, new THREE.SphereGeometry(0.16, 20, 16), gold);
  bob.position.y = -0.82;
  const bobRing = addMat(THREE, pivot, new THREE.TorusGeometry(0.17, 0.02, 8, 24), darkBronze);
  bobRing.rotation.x = Math.PI / 2; bobRing.position.y = -0.82;

  const dragons = [];
  const balls = [];
  const spokes = [];

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const dGroup = new THREE.Group();
    dGroup.position.set(Math.sin(a) * 0.56, 0.88, Math.cos(a) * 0.56);
    dGroup.rotation.y = a;

    // Sinuous curved dragon neck extending outward and arching downward
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.02, -0.05),
      new THREE.Vector3(0, 0.10, 0.09),
      new THREE.Vector3(0, 0.06, 0.24),
      new THREE.Vector3(0, -0.02, 0.34),
    ]);
    addMat(THREE, dGroup, new THREE.TubeGeometry(neckCurve, 12, 0.055, 8, false), gold);

    // Sculpted upper snout, flaring crest & teeth
    const headBase = addMat(THREE, dGroup, new THREE.SphereGeometry(0.068, 12, 10), gold);
    headBase.scale.set(0.9, 0.78, 1.45);
    headBase.position.set(0, 0.01, 0.37);
    const snout = addMat(THREE, dGroup, new THREE.CylinderGeometry(0.036, 0.056, 0.14, 8), gold);
    snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.005, 0.47);
    for (const hs of [-1, 1]) {
      const horn = addMat(THREE, dGroup, new THREE.ConeGeometry(0.018, 0.13, 6), darkBronze);
      horn.rotation.set(-0.65, 0, hs * -0.25);
      horn.position.set(hs * 0.042, 0.085, 0.34);
      const eye = addMat(THREE, dGroup, new THREE.SphereGeometry(0.014, 8, 6), eyeMat, { castShadow: false });
      eye.position.set(hs * 0.045, 0.035, 0.39);
    }

    // Hinged lower jaw (rotates open on seismic trigger!)
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.025, 0.36);
    const jawMesh = addMat(THREE, jawPivot, new THREE.BoxGeometry(0.064, 0.028, 0.16), darkBronze);
    jawMesh.position.set(0, -0.015, 0.08);
    dGroup.add(jawPivot);
    g.add(dGroup);
    dragons.push({ dGroup, jawPivot, a });

    // Internal articulated trigger lever
    const lever = new THREE.Group();
    lever.position.set(Math.sin(a) * 0.12, 0.72, Math.cos(a) * 0.12);
    lever.rotation.y = a;
    const arm = addMat(THREE, lever, new THREE.CylinderGeometry(0.014, 0.014, 0.44, 8), gold);
    arm.rotation.x = Math.PI / 2; arm.position.z = 0.22;
    g.add(lever);
    spokes.push(lever);

    // Sculpted Crouched Bronze Frog Receiver at pedestal rim
    const frog = new THREE.Group();
    const fDist = 0.76;
    frog.position.set(Math.sin(a) * fDist, 0.02, Math.cos(a) * fDist);
    frog.rotation.y = a;
    const fBody = addMat(THREE, frog, new THREE.SphereGeometry(0.095, 14, 10), darkBronze);
    fBody.scale.set(1.05, 0.78, 1.3); fBody.position.y = 0.07;
    const fHead = addMat(THREE, frog, new THREE.SphereGeometry(0.068, 12, 10), darkBronze);
    fHead.position.set(0, 0.13, 0.08); fHead.scale.set(1.1, 0.85, 1.0);
    for (const fs of [-1, 1]) {
      const thigh = addMat(THREE, frog, new THREE.SphereGeometry(0.048, 8, 8), darkBronze);
      thigh.scale.set(0.7, 1.0, 1.3); thigh.position.set(fs * 0.085, 0.06, -0.03);
      const fEye = addMat(THREE, frog, new THREE.SphereGeometry(0.018, 8, 6), gold);
      fEye.position.set(fs * 0.038, 0.175, 0.10);
    }
    g.add(frog);

    // Hero Bronze Ball sitting inside dragon jaws (`fDist = 0.84` aligned right over frog mouth!)
    const ball = addMat(THREE, g, new THREE.SphereGeometry(0.048, 16, 14), gold);
    ball.position.set(Math.sin(a) * 0.84, 0.82, Math.cos(a) * 0.84);
    balls.push(ball);
  }

  parent.add(g);
  return {
    group: g,
    pivot,
    balls,
    setSeismicPulse(tiltZ = 0, dropIdx = -1, dropProg = 0) {
      pivot.rotation.z = tiltZ;
      for (let i = 0; i < 8; i++) {
        const a = dragons[i].a;
        const bx = Math.sin(a) * 0.84, bz = Math.cos(a) * 0.84;
        spokes[i].rotation.x = Math.sin(tiltZ) * 0.25 * Math.cos(a);
        if (i === dropIdx || dropIdx === 99) {
          dragons[i].jawPivot.rotation.x = 0.62 * Math.min(1, dropProg * 3);
          const fallY = Math.max(0.18, 0.82 - dropProg * dropProg * 2.6);
          balls[i].position.set(bx, fallY, bz);
        } else {
          dragons[i].jawPivot.rotation.x = 0;
          balls[i].position.set(bx, 0.82, bz);
        }
      }
    },
  };
}

/**
 * 2. HERO B: Stylized Articulated Steam Locomotive (`Ref-2` standard).
 * Combines sculpted cylindrical boiler + brass dome rings, riveted smokebox,
 * headlamp, flared stack, cowcatcher, open-window cab, spoked driving wheels, and
 * physically synchronized reciprocating piston connecting rods!
 */
export function buildSteamLocomotiveV2(THREE, parent, MAT) {
  const g = new THREE.Group();
  g.name = 'SteamLocomotiveV2';

  const iron = MAT.iron();
  const brass = MAT.gold();
  const crimson = MAT.paintedMetal('#b2262c', { roughness: 0.35 });
  const coal = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.92 });
  const lampGlow = new THREE.MeshStandardMaterial({ color: '#fff8de', emissive: '#ffdf88', emissiveIntensity: 3.2 });

  // Main iron underframe & pilot beam
  const frame = addMat(THREE, g, new THREE.BoxGeometry(6.6, 0.38, 1.85), crimson);
  frame.position.set(0.1, 0.68, 0);

  // Angled Iron Cowcatcher (Plow) sloping cleanly forward from pilot beam
  for (let i = -3; i <= 3; i++) {
    const bar = addMat(THREE, g, new THREE.CylinderGeometry(0.028, 0.032, 0.78, 6), iron);
    bar.position.set(-3.42, 0.42, i * 0.20);
    bar.rotation.z = 0.56;
  }
  const plowLip = addMat(THREE, g, new THREE.BoxGeometry(0.10, 0.08, 1.56), crimson);
  plowLip.position.set(-3.65, 0.14, 0);

  // Horizontal cylindrical Boiler + Brass Boiler Bands + Riveted Smokebox
  const boiler = addMat(THREE, g, new THREE.CylinderGeometry(0.84, 0.84, 3.8, 24), iron);
  boiler.rotation.z = Math.PI / 2; boiler.position.set(-0.85, 1.72, 0);
  const smokebox = addMat(THREE, g, new THREE.CylinderGeometry(0.88, 0.88, 0.95, 24), iron);
  smokebox.rotation.z = Math.PI / 2; smokebox.position.set(-2.55, 1.72, 0);
  const smokeDoor = addMat(THREE, g, new THREE.SphereGeometry(0.76, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.4), iron);
  smokeDoor.rotation.z = Math.PI / 2; smokeDoor.position.set(-2.92, 1.72, 0);

  for (const bx of [-2.05, -1.25, -0.45, 0.35]) {
    const band = addMat(THREE, g, new THREE.TorusGeometry(0.85, 0.032, 8, 28), brass);
    band.rotation.y = Math.PI / 2; band.position.set(bx, 1.72, 0);
  }

  // Steam dome + Sand dome + Brass Bell
  const steamDome = addMat(THREE, g, new THREE.CylinderGeometry(0.32, 0.38, 0.56, 18), brass);
  steamDome.position.set(-0.35, 2.62, 0);
  const sandDome = addMat(THREE, g, new THREE.CylinderGeometry(0.28, 0.34, 0.44, 18), crimson);
  sandDome.position.set(-1.35, 2.58, 0);

  // Flared Cast-Iron Diamond Chimney Stack
  const stackBase = addMat(THREE, g, new THREE.CylinderGeometry(0.24, 0.20, 0.72, 16), iron);
  stackBase.position.set(-2.45, 2.75, 0);
  const stackLip = addMat(THREE, g, new THREE.CylinderGeometry(0.36, 0.24, 0.28, 16), brass);
  stackLip.position.set(-2.45, 3.16, 0);

  // Front Brass Oil Headlamp
  const lampCasing = addMat(THREE, g, new THREE.CylinderGeometry(0.24, 0.26, 0.34, 16), brass);
  lampCasing.rotation.z = Math.PI / 2; lampCasing.position.set(-3.12, 2.18, 0);
  const lampLens = addMat(THREE, g, new THREE.SphereGeometry(0.20, 12, 10), lampGlow, { castShadow: false });
  lampLens.position.set(-3.26, 2.18, 0);

  // Engineer Cab with open window frames & arched roof + Tender coal car
  const cabLower = addMat(THREE, g, new THREE.BoxGeometry(2.15, 1.25, 2.15), crimson);
  cabLower.position.set(2.05, 1.52, 0);
  for (const cz of [-0.98, 0.98]) {
    for (const cx of [1.08, 2.05, 3.02]) {
      const post = addMat(THREE, g, new THREE.BoxGeometry(0.16, 1.05, 0.12), iron);
      post.position.set(cx, 2.55, cz);
    }
  }
  const cabRoofMain = addMat(THREE, g, new THREE.BoxGeometry(2.38, 0.12, 2.34), iron);
  cabRoofMain.position.set(2.05, 3.12, 0);
  const cabClerestory = addMat(THREE, g, new THREE.BoxGeometry(1.75, 0.14, 1.45), brass);
  cabClerestory.position.set(2.05, 3.24, 0);

  // Steam Piston Cylinders (left & right)
  for (const sz of [-0.96, 0.96]) {
    const cyl = addMat(THREE, g, new THREE.CylinderGeometry(0.26, 0.26, 0.95, 14), brass);
    cyl.rotation.z = Math.PI / 2; cyl.position.set(-2.25, 0.65, sz);
  }

  // Spoked Driving Wheels (`R = 0.54`, bottom aligned cleanly to local y = 0.02 so wheels kiss rail heads!)
  const wheelR = 0.54;
  const drivers = [];
  const sideRods = [];
  for (const wz of [-0.94, 0.94]) {
    for (const wx of [-1.05, 0.25, 1.55]) {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, wheelR, wz);
      addMat(THREE, wGroup, new THREE.TorusGeometry(wheelR - 0.04, 0.055, 8, 24), MAT.steel());
      addMat(THREE, wGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12), brass).rotation.x = Math.PI / 2;
      for (let s = 0; s < 6; s++) {
        const spoke = addMat(THREE, wGroup, new THREE.BoxGeometry(0.055, wheelR * 1.85, 0.05), crimson);
        spoke.rotation.z = (s / 6) * Math.PI;
      }
      g.add(wGroup);
      drivers.push(wGroup);
    }
    const rod = addMat(THREE, g, new THREE.BoxGeometry(2.85, 0.09, 0.06), MAT.steel());
    rod.position.set(0.25, wheelR + 0.04, wz + (wz > 0 ? 0.09 : -0.09));
    sideRods.push({ rod, wz, baseZ: wz + (wz > 0 ? 0.09 : -0.09) });
  }

  parent.add(g);
  return {
    group: g,
    chimneyTopLocal: [-2.45, 3.35, 0],
    setMotion(xPos, angleOffset = 0) {
      g.position.x = xPos;
      const theta = -(xPos / wheelR) + angleOffset;
      for (const w of drivers) w.rotation.z = -theta;
      const crankR = 0.24;
      for (const sr of sideRods) {
        sr.rod.position.set(0.25 + Math.cos(theta) * crankR, wheelR + 0.04 + Math.sin(theta) * crankR, sr.baseZ);
      }
    },
  };
}

/**
 * 3. HERO C1: Organic Multi-Branch Oak Tree (Replaces 4 green Dodecahedrons!)
 */
export function buildOrganicOakTreeV2(THREE, parent, MAT, pos = [0, 0, -5.2], opts = {}) {
  const treeRoot = new THREE.Group();
  treeRoot.name = 'HeroOakTree';
  treeRoot.position.set(...pos);

  const barkMat = MAT.bark([2, 3]);
  const leafPalette = ['#39752b', '#498c35', '#2d5e22', '#5b9e3f'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }));

  // Flared gnarled stump with exposed roots anchoring smoothly to soil
  const stumpPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.42, 0.24),
    new THREE.Vector2(0.32, 0.75),
    new THREE.Vector2(0.01, 0.78),
  ];
  addMat(THREE, treeRoot, new THREE.LatheGeometry(stumpPts, 14), barkMat);

  const upperPivot = new THREE.Group();
  upperPivot.position.set(0, 0.74, 0);
  treeRoot.add(upperPivot);

  // Curved organic main trunk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, 0.85, -0.04),
    new THREE.Vector3(-0.04, 1.75, 0.03),
    new THREE.Vector3(0.02, 2.45, 0),
  ]);
  addMat(THREE, upperPivot, new THREE.TubeGeometry(trunkCurve, 12, 0.24, 10, false), barkMat);

  // Sculpted diverging secondary oak limbs reaching into crown
  const boughs = [
    [[0, 1.5, 0], [-0.85, 2.3, 0.3], [-1.35, 2.75, 0.45]],
    [[0, 1.6, 0], [0.85, 2.25, -0.25], [1.4, 2.7, -0.35]],
    [[0, 1.8, 0], [-0.25, 2.5, -0.75], [-0.45, 3.05, -1.15]],
    [[0, 1.9, 0], [0.35, 2.65, 0.65], [0.6, 3.1, 0.95]],
  ];
  for (const pts of boughs) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    addMat(THREE, upperPivot, new THREE.TubeGeometry(c, 8, 0.11, 7, false), barkMat);
  }

  // Crossed Alpha-Cutout Organic Oak Foliage Sprigs (NOT faceted polyhedron golf balls!)
  const leafTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const gg = c.getContext('2d');
    gg.clearRect(0, 0, 256, 256);
    const cols = ['#2f6b22', '#3d822b', '#4d9634', '#26541c', '#5ca63e'];
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.4;
      const dist = 12 + ((i * 29) % 72);
      const lx = 128 + Math.cos(a) * dist;
      const ly = 128 + Math.sin(a) * dist;
      gg.save();
      gg.translate(lx, ly);
      gg.rotate(a + (i % 2) * 0.5);
      gg.fillStyle = cols[i % cols.length];
      gg.beginPath();
      gg.ellipse(0, 0, 28 + (i % 12), 18 + (i % 8), 0, 0, Math.PI * 2);
      gg.fill();
      gg.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const leafCardMat = new THREE.MeshStandardMaterial({
    map: leafTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.78, metalness: 0.0,
  });
  const cardGeo = new THREE.PlaneGeometry(1.75, 1.75);

  const canopyClusters = [];
  const specs = [
    [-1.25, 2.85, 0.4, 1.05], [1.25, 2.8, -0.3, 1.05], [0, 3.5, 0, 1.25],
    [-0.55, 3.25, -0.95, 1.0], [0.55, 3.15, 0.85, 0.95], [-0.7, 2.55, -0.4, 0.85],
    [0.75, 2.55, 0.45, 0.88], [0, 2.85, -1.15, 0.92], [0, 2.95, 1.05, 0.88],
    [-1.55, 2.6, -0.2, 0.78], [1.55, 2.65, 0.2, 0.8], [-0.85, 3.45, 0.45, 0.86],
    [0.85, 3.45, -0.45, 0.86], [0.25, 3.85, 0.15, 0.82], [-0.3, 3.75, -0.25, 0.84],
  ];
  specs.forEach(([cx, cy, cz, s], idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);
    cluster.scale.setScalar(s);
    for (let k = 0; k < 3; k++) {
      const card = addMat(THREE, cluster, cardGeo, leafCardMat, { castShadow: true });
      card.rotation.set((k === 2 ? Math.PI * 0.35 : 0.12), (idx * 0.7 + k * 1.05), 0);
    }
    upperPivot.add(cluster);
    canopyClusters.push({ cl: cluster, bx: cx, by: cy, s, phase: idx * 0.7 });
  });

  // 4. HERO C2: Illuminated Marquee Arrow Billboard ("DON'T HIT THIS TREE")
  const signTex = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const gg = c.getContext('2d');
    gg.fillStyle = '#c81422'; gg.fillRect(0, 0, 512, 256);
    gg.strokeStyle = '#ff6a74'; gg.lineWidth = 10; gg.strokeRect(10, 10, 492, 236);
    gg.fillStyle = '#ffffff';
    gg.font = '900 58px "Arial Black", sans-serif';
    gg.textAlign = 'left'; gg.textBaseline = 'middle';
    gg.fillText("DON'T HIT", 30, 92);
    gg.font = '900 44px "Arial Black", sans-serif';
    gg.fillText('THIS TREE', 30, 164);
    gg.fillStyle = '#fff5b8';
    gg.beginPath();
    gg.moveTo(475, 128); gg.lineTo(390, 62); gg.lineTo(390, 98); gg.lineTo(338, 98);
    gg.lineTo(338, 158); gg.lineTo(390, 158); gg.lineTo(390, 194); gg.closePath();
    gg.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const buildMarquee = (name, yPos) => {
    const sg = new THREE.Group();
    sg.name = name;
    sg.userData.attachedTo = 'HeroOakTree';
    sg.position.set(0, yPos, 0.42);
    addMat(THREE, sg, new THREE.BoxGeometry(1.38, 0.72, 0.08), MAT.iron());
    const faceMat = new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, color: '#ffffff', emissive: '#ff4252', emissiveIntensity: 1.45, roughness: 0.25 });
    addMat(THREE, sg, new THREE.BoxGeometry(1.26, 0.60, 0.09), faceMat, { castShadow: false });
    const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff7c2', emissive: '#ffd24c', emissiveIntensity: 2.2 });
    const bulbs = [];
    for (let i = 0; i < 6; i++) {
      const bx = -0.58 + i * 0.232;
      for (const by of [-0.31, 0.31]) {
        const b = addMat(THREE, sg, new THREE.SphereGeometry(0.028, 8, 6), bulbMat, { castShadow: false });
        b.position.set(bx, by, 0.055);
        bulbs.push(b);
      }
    }
    return { sg, faceMat, bulbMat };
  };

  const trunkSign = buildMarquee('NeonTreeSign', 1.25);
  trunkSign.sg.visible = !opts.noSign;
  upperPivot.add(trunkSign.sg);

  const stumpSign = buildMarquee('NeonStumpSign', 0.48);
  stumpSign.sg.visible = false;
  treeRoot.add(stumpSign.sg);

  parent.add(treeRoot);
  return {
    treeRoot,
    setState({ growth = 1, chopTilt = 0, stumpOnly = false, windT = 0, neonPulse = 1 }) {
      treeRoot.scale.setScalar(Math.max(0.1, growth));
      upperPivot.visible = !stumpOnly;
      upperPivot.rotation.z = chopTilt;
      stumpSign.sg.visible = !opts.noSign && stumpOnly;
      const sway = Math.sin(windT * 2.1) * 0.025;
      for (const c of canopyClusters) {
        c.cl.rotation.z = sway * Math.sin(windT * 1.4 + c.phase);
      }
      trunkSign.faceMat.emissiveIntensity = 1.3 * neonPulse;
      stumpSign.faceMat.emissiveIntensity = 1.45 * neonPulse;
      trunkSign.bulbMat.emissiveIntensity = 2.0 * neonPulse;
      stumpSign.bulbMat.emissiveIntensity = 2.2 * neonPulse;
    },
  };
}
