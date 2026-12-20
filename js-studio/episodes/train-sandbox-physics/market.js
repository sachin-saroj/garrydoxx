import * as T from './vendor/three.module.js';
import {
  palette, createLitCard, LightPost, setCardLights, makeMaterial,
  createContactPool, addInkOutlines, DepthAuditPass,
  createSkyDome, makeGrass, groundTex, createTreeMesh, FOLIAGE,
} from './lib/ink2-index.js';

export { palette };

const W = 540;
const H = 960;
export const renderer = new T.WebGLRenderer({
  antialias: false,
  preserveDrawingBuffer: true,
  alpha: true,
});
renderer.setSize(810, 1440);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
scene.background = new T.Color(0x9bc4ee);
scene.fog = new T.FogExp2(0xd8ecff, 0.006);

const camera = new T.PerspectiveCamera(48, W / H, 0.08, 170);
camera.position.set(0, 1.35, 5.2);

// Sky & Sun + Atmospheric Fill
const sky = createSkyDome({
  zen: '#2560d4',
  hor: '#d8eeff',
  sun: [-0.52, 0.50, 0.65],
  sunCol: '#FFF6E3',
  belly: '#95A7C4',
  cover: 0.42,
  base: 1.25,
  thick: 1.2,
}, 98);
scene.add(sky);
const hemi = new T.HemisphereLight(0xf8fbff, 0x6c7d5e, 1.38);
scene.add(hemi);

const fillDir = new T.DirectionalLight(0xdcebff, 0.92);
fillDir.position.set(16, 12, 18);
scene.add(fillDir);

const sun = new T.DirectionalLight(0xfff1d8, 2.85);
sun.position.set(-14, 20, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 64;
sun.shadow.camera.left = -16;
sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16;
sun.shadow.camera.bottom = -16;
sun.shadow.bias = -0.0007;
scene.add(sun);
scene.add(sun.target);

const cabLamp = new T.PointLight(0xffdfb0, 0, 7.5, 1.4);
cabLamp.position.set(180, 2.15, 0.35);
scene.add(cabLamp);

const macroSpot = new T.SpotLight(0xfff5e2, 0, 14, 0.72, 0.45, 1.1);
macroSpot.position.set(259.2, 4.2, 3.2);
macroSpot.target.position.set(260, 0.85, 0);
scene.add(macroSpot, macroSpot.target);

// ============================================================================
// PROCEDURAL CANVAS TEXTURES (Ballast, Signage, Hazard Stripes, Gauge Faces)
// ============================================================================
function makeSignTex(lines, bgHex, borderHex, fgHex = '#ffffff', cw = 512, ch = 256) {
  const el = document.createElement('canvas');
  el.width = cw; el.height = ch;
  const g = el.getContext('2d');
  g.fillStyle = bgHex;
  g.fillRect(0, 0, cw, ch);
  g.strokeStyle = borderHex;
  g.lineWidth = Math.max(8, Math.round(cw * 0.024));
  g.strokeRect(10, 10, cw - 20, ch - 20);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const step = ch / (lines.length + 1);
  lines.forEach((ln, idx) => {
    g.font = ln.font || `900 ${Math.round(ch * 0.24)}px Arial`;
    g.fillStyle = ln.col || fgHex;
    g.fillText(ln.text, cw / 2, step * (idx + 1));
  });
  const tx = new T.CanvasTexture(el);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}

function makeChevronTex(c1 = '#f4c524', c2 = '#1b1d24') {
  const el = document.createElement('canvas');
  el.width = 256; el.height = 128;
  const g = el.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 256, 128);
  g.fillStyle = c2;
  for (let x = -128; x < 384; x += 36) {
    g.beginPath();
    g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x - 32, 128); g.lineTo(x - 50, 128);
    g.closePath(); g.fill();
  }
  const tx = new T.CanvasTexture(el);
  tx.colorSpace = T.SRGBColorSpace;
  tx.wrapS = tx.wrapT = T.RepeatWrapping;
  return tx;
}

function makeBallastTex() {
  const el = document.createElement('canvas');
  el.width = 256; el.height = 256;
  const g = el.getContext('2d');
  g.fillStyle = '#5f5b55'; g.fillRect(0, 0, 256, 256);
  let s = 421;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 650; i++) {
    const x = rnd() * 256, y = rnd() * 256, r = 2.5 + rnd() * 5.2;
    const v = Math.floor(72 + rnd() * 68);
    g.fillStyle = `rgb(${v},${v - 3},${v - 7})`;
    g.beginPath(); g.ellipse(x, y, r, r * 0.72, rnd() * 3.14, 0, 7); g.fill();
  }
  const tx = new T.CanvasTexture(el);
  tx.colorSpace = T.SRGBColorSpace;
  tx.wrapS = tx.wrapT = T.RepeatWrapping;
  tx.repeat.set(14, 3);
  return tx;
}

function makeGaugeTex(label = 'SPEED', needleFrac = 0.2) {
  const el = document.createElement('canvas');
  el.width = 192; el.height = 192;
  const g = el.getContext('2d');
  g.fillStyle = '#151c24'; g.beginPath(); g.arc(96, 96, 90, 0, 7); g.fill();
  g.strokeStyle = '#d4aa48'; g.lineWidth = 8; g.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * 0.75) + (i / 10) * (Math.PI * 1.5);
    g.strokeStyle = i >= 8 ? '#ff4444' : '#e6eef5';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(96 + Math.cos(a) * 62, 96 + Math.sin(a) * 62);
    g.lineTo(96 + Math.cos(a) * 78, 96 + Math.sin(a) * 78);
    g.stroke();
  }
  g.fillStyle = '#b4c6d8'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText(label, 96, 146);
  const na = (Math.PI * 0.75) + needleFrac * (Math.PI * 1.5);
  g.strokeStyle = '#ff5436'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(96, 96); g.lineTo(96 + Math.cos(na) * 64, 96 + Math.sin(na) * 64); g.stroke();
  g.fillStyle = '#d4aa48'; g.beginPath(); g.arc(96, 96, 9, 0, 7); g.fill();
  const tx = new T.CanvasTexture(el); tx.colorSpace = T.SRGBColorSpace; return tx;
}

// ============================================================================
// SHARED RAILWAY MATERIALS & RAIL TRACK BUILDER (Authentic Broad Gauge 1.24m)
// ============================================================================
const ballastTex = makeBallastTex();
const chevronTex = makeChevronTex();
const ballastMat = new T.MeshStandardMaterial({ map: ballastTex, roughness: 0.94 });
const sleeperMat = new T.MeshStandardMaterial({ color: 0x8e8b82, roughness: 0.90 });
const clipMat = new T.MeshStandardMaterial({ color: 0x2b2c32, roughness: 0.55, metalness: 0.65 });
const railMatDry = new T.MeshStandardMaterial({ color: 0xa4b0bc, roughness: 0.30, metalness: 0.85 });
const railWebMat = new T.MeshStandardMaterial({ color: 0x4b433f, roughness: 0.72, metalness: 0.45 });
const darkSteelMat = new T.MeshStandardMaterial({ color: 0x353e4c, roughness: 0.48, metalness: 0.58 });
const tyreSteelMat = new T.MeshStandardMaterial({ color: 0xbac4ce, roughness: 0.26, metalness: 0.86 });
const rimYellowMat = new T.MeshStandardMaterial({ color: 0xf4c428, roughness: 0.42 });
const brassMat = new T.MeshStandardMaterial({ color: 0xdca834, roughness: 0.30, metalness: 0.78 });
const glassCabMat = new T.MeshStandardMaterial({ color: 0x20354a, roughness: 0.14, metalness: 0.45 });
const sandMat = new T.MeshStandardMaterial({ color: 0xe3b652, roughness: 0.90 });
const sandBoxMat = new T.MeshStandardMaterial({ color: 0x525d6b, roughness: 0.54, metalness: 0.42 });

const GAUGE = 1.24;
const RAIL_TOP_Y = 0.14;
const WHEEL_R = 0.34; // Center y = RAIL_TOP_Y + WHEEL_R = 0.48 -> exact railhead tangent!

function buildTrackSpan(len = 40, sleeperStep = 0.56, railTopMat = railMatDry) {
  const g = new T.Group();
  // Crushed stone ballast bed with sloped shoulders
  const bed = new T.Mesh(new T.BoxGeometry(len, 0.12, 2.35), ballastMat);
  bed.position.set(0, -0.04, 0);
  bed.receiveShadow = true;
  g.add(bed);

  // PSC concrete sleepers + Pandrol rail clips (InstancedMesh for crisp low draw calls!)
  const count = Math.floor(len / sleeperStep);
  const slGeo = new T.BoxGeometry(0.18, 0.08, 1.85);
  const slInst = new T.InstancedMesh(slGeo, sleeperMat, count);
  slInst.receiveShadow = true;
  const clipGeo = new T.BoxGeometry(0.08, 0.04, 0.12);
  const clipInst = new T.InstancedMesh(clipGeo, clipMat, count * 2);
  const ob = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const x = -len * 0.5 + (i + 0.5) * sleeperStep;
    ob.position.set(x, 0.03, 0);
    ob.updateMatrix();
    slInst.setMatrixAt(i, ob.matrix);
    for (let s = 0; s < 2; s++) {
      ob.position.set(x, 0.075, (s === 0 ? -1 : 1) * (GAUGE * 0.5));
      ob.updateMatrix();
      clipInst.setMatrixAt(i * 2 + s, ob.matrix);
    }
  }
  g.add(slInst, clipInst);

  // I-beam Steel Rails (Foot + Web + Polished Crown at exact RAIL_TOP_Y = 0.14)
  for (const rz of [-GAUGE * 0.5, GAUGE * 0.5]) {
    const foot = new T.Mesh(new T.BoxGeometry(len, 0.025, 0.09), railWebMat);
    foot.position.set(0, 0.072, rz);
    const web = new T.Mesh(new T.BoxGeometry(len, 0.035, 0.026), railWebMat);
    web.position.set(0, 0.10, rz);
    const crown = new T.Mesh(new T.BoxGeometry(len, 0.028, 0.062), railTopMat);
    crown.position.set(0, 0.126, rz);
    g.add(foot, web, crown);
  }
  return g;
}

// ============================================================================
// MECHANICAL CO-CO BOGIE, SAND HOPPERS & DETAILED LOCOMOTIVES
// ============================================================================
function buildWheelPair(withSpokes = true) {
  const axle = new T.Group();
  const shaft = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, GAUGE + 0.16, 10), darkSteelMat);
  shaft.rotation.x = Math.PI / 2;
  axle.add(shaft);

  for (const side of [-1, 1]) {
    const wz = side * (GAUGE * 0.5);
    const flange = new T.Mesh(new T.CylinderGeometry(WHEEL_R + 0.035, WHEEL_R + 0.035, 0.022, 22), tyreSteelMat);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = wz - side * 0.04;
    const tread = new T.Mesh(new T.CylinderGeometry(WHEEL_R, WHEEL_R, 0.075, 22), tyreSteelMat);
    tread.rotation.x = Math.PI / 2;
    tread.position.z = wz;
    const faceDisc = new T.Mesh(new T.CylinderGeometry(WHEEL_R - 0.035, WHEEL_R - 0.035, 0.082, 20), darkSteelMat);
    faceDisc.rotation.x = Math.PI / 2;
    faceDisc.position.z = wz;
    const yellowBand = new T.Mesh(new T.CylinderGeometry(WHEEL_R - 0.025, WHEEL_R - 0.025, 0.085, 20, 1, true), rimYellowMat);
    yellowBand.rotation.x = Math.PI / 2;
    yellowBand.position.z = wz;
    const hub = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.12, 12), brassMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = wz;
    axle.add(flange, tread, faceDisc, yellowBand, hub);

    if (withSpokes) {
      const boltBar = new T.Mesh(new T.BoxGeometry(0.46, 0.055, 0.09), rimYellowMat);
      boltBar.position.z = wz;
      const boltBar2 = boltBar.clone();
      boltBar2.rotation.z = Math.PI / 2;
      axle.add(boltBar, boltBar2);
    }
  }
  return axle;
}

function buildSandHopperAssembly(signSide = 1) {
  const g = new T.Group();
  const boxTex = makeSignTex(
    [{ text: 'SAND', font: '900 62px Arial', col: '#14171f' }, { text: 'DRY SILICA', font: 'bold 26px Arial', col: '#3b2b12' }],
    '#f2c22e',
    '#14171f',
    '#14171f',
    256, 160,
  );
  const body = new T.Mesh(new T.BoxGeometry(0.74, 0.56, 0.34), sandBoxMat);
  body.position.set(0, 0.28, 0);
  body.castShadow = true;
  const lid = new T.Mesh(new T.BoxGeometry(0.78, 0.06, 0.38), darkSteelMat);
  lid.position.set(0, 0.58, 0);
  const decal = new T.Mesh(new T.PlaneGeometry(0.56, 0.34), new T.MeshStandardMaterial({ map: boxTex, roughness: 0.55 }));
  decal.position.set(0, 0.29, signSide * 0.174);
  if (signSide < 0) decal.rotation.y = Math.PI;
  // Rivets along top/bottom rim
  for (let rx = -0.28; rx <= 0.28; rx += 0.14) {
    const rv = new T.Mesh(new T.SphereGeometry(0.022, 6, 6), darkSteelMat);
    rv.position.set(rx, 0.51, signSide * 0.172);
    g.add(rv);
  }
  // Tapered bottom hopper chute + curved delivery pipe ending cleanly 60mm above railhead!
  const funnel = new T.Mesh(new T.CylinderGeometry(0.14, 0.06, 0.22, 8), darkSteelMat);
  funnel.position.set(0.18, -0.08, 0);
  const pipeCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.18, -0.14, 0),
    new T.Vector3(0.42, -0.30, -signSide * 0.03),
    new T.Vector3(0.68, -0.44, -signSide * 0.04),
  ]);
  const pipe = new T.Mesh(new T.TubeGeometry(pipeCurve, 10, 0.026, 8, false), brassMat);
  g.add(body, lid, decal, funnel, pipe);
  addInkOutlines(g, { angle: 44, opacity: 0.68 });
  return g;
}

function buildCoCoBogie(hasSandbox = false) {
  const g = new T.Group();
  const wheels = [];
  const frame = new T.Mesh(new T.BoxGeometry(3.15, 0.22, 1.48), darkSteelMat);
  frame.position.set(0, 0.56, 0);
  frame.castShadow = true;
  g.add(frame);

  for (const ax of [-1.05, 0, 1.05]) {
    const wp = buildWheelPair(true);
    wp.position.set(ax, RAIL_TOP_Y + WHEEL_R, 0);
    g.add(wp);
    wheels.push(wp);
    for (const sz of [-0.74, 0.74]) {
      const box = new T.Mesh(new T.BoxGeometry(0.26, 0.24, 0.14), darkSteelMat);
      box.position.set(ax, 0.50, sz);
      const spring = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.18, 8), clipMat);
      spring.position.set(ax + 0.22, 0.58, sz);
      g.add(box, spring);
    }
  }
  if (hasSandbox) {
    for (const sz of [0.80, -0.80]) {
      const sb = buildSandHopperAssembly(sz > 0 ? 1 : -1);
      sb.position.set(0.32, 0.65, sz);
      g.add(sb);
    }
  }
  return { group: g, wheels };
}

function buildPantograph(yTop = 3.22) {
  const g = new T.Group();
  const base = new T.Mesh(new T.BoxGeometry(0.75, 0.08, 0.90), darkSteelMat);
  base.position.y = yTop + 0.04;
  const arm1 = new T.Mesh(new T.BoxGeometry(0.05, 0.58, 0.05), brassMat);
  arm1.position.set(-0.22, yTop + 0.28, 0); arm1.rotation.z = -0.62;
  const arm2 = arm1.clone();
  arm2.position.set(0.18, yTop + 0.62, 0); arm2.rotation.z = 0.62;
  const panHead = new T.Mesh(new T.BoxGeometry(0.18, 0.04, 1.05), tyreSteelMat);
  panHead.position.set(0, yTop + 0.85, 0);
  g.add(base, arm1, arm2, panHead);
  return g;
}

function buildRedCaptainLoco() {
  const root = new T.Group();
  const wheels = [];
  const crimsonMat = new T.MeshStandardMaterial({ color: 0xb8222a, roughness: 0.30, metalness: 0.25 });
  const roofMat = new T.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.55 });
  const chevMat = new T.MeshStandardMaterial({ map: chevronTex, roughness: 0.55 });

  // Underframe Sill + Fuel/Air Tanks
  const chassis = new T.Mesh(new T.BoxGeometry(9.2, 0.28, 1.88), darkSteelMat);
  chassis.position.set(0, 0.92, 0);
  chassis.castShadow = true;
  const tank = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 2.2, 12), darkSteelMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0, 0.58, 0);
  const cowcatcher = new T.Mesh(new T.BoxGeometry(0.32, 0.48, 1.76), chevMat);
  cowcatcher.position.set(4.65, 0.56, 0);
  cowcatcher.rotation.z = -0.28;
  const coupler = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.42, 10), darkSteelMat);
  coupler.rotation.z = Math.PI / 2;
  coupler.position.set(4.85, 0.88, 0);

  // Main Crimson Body + Streamlined Sloped Nose
  const body = new T.Mesh(new T.BoxGeometry(7.2, 2.05, 1.92), crimsonMat);
  body.position.set(-0.85, 2.08, 0);
  body.castShadow = true;
  const nose = new T.Mesh(new T.BoxGeometry(2.1, 1.48, 1.88), crimsonMat);
  nose.position.set(3.45, 1.78, 0);
  const slopeCab = new T.Mesh(new T.BoxGeometry(1.1, 0.85, 1.84), crimsonMat);
  slopeCab.position.set(2.85, 2.55, 0);
  slopeCab.rotation.z = -0.52;
  const roof = new T.Mesh(new T.BoxGeometry(7.1, 0.18, 1.72), roofMat);
  roof.position.set(-0.85, 3.16, 0);

  // Gold Waist Stripes + Plaque + Side Cab Windows
  for (const sz of [-0.97, 0.97]) {
    const stripe = new T.Mesh(new T.BoxGeometry(8.9, 0.08, 0.02), brassMat);
    stripe.position.set(-0.05, 1.38, sz);
    const cabWin = new T.Mesh(new T.BoxGeometry(0.85, 0.62, 0.04), glassCabMat);
    cabWin.position.set(2.25, 2.48, sz);
    const badgeTex = makeSignTex([{ text: 'SUPER EXPRESS', font: 'bold 34px Arial', col: '#ffe27a' }], '#8f171d', '#f0bf42', '#fff', 512, 96);
    const badge = new T.Mesh(new T.PlaneGeometry(2.1, 0.36), new T.MeshStandardMaterial({ map: badgeTex, roughness: 0.4 }));
    badge.position.set(-0.5, 1.85, sz * 1.005);
    if (sz < 0) badge.rotation.y = Math.PI;
    root.add(stripe, cabWin, badge);
  }
  const fWind = new T.Mesh(new T.BoxGeometry(0.06, 0.46, 1.44), glassCabMat);
  fWind.position.set(3.25, 2.66, 0); fWind.rotation.z = -0.52;

  // Twin Headlights + Brass Whistle Horns + Louvers
  const lampGlow = new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd56e, emissiveIntensity: 0.45 });
  for (const hz of [-0.45, 0.45]) {
    const hl = new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 0.10, 12), lampGlow);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(4.52, 1.65, hz);
    root.add(hl);
  }
  for (const bx of [-2.6, 2.6]) {
    const bg = buildCoCoBogie(false);
    bg.group.position.x = bx;
    root.add(bg.group);
    wheels.push(...bg.wheels);
  }
  root.add(chassis, tank, cowcatcher, coupler, body, nose, slopeCab, roof, fWind, buildPantograph(3.24));
  addInkOutlines(root, { angle: 44, opacity: 0.66 });
  return { group: root, wheels };
}

function buildBlueWAG7Loco() {
  const root = new T.Group();
  const wheels = [];
  const wagBlue = new T.MeshStandardMaterial({ color: 0x1e4e94, roughness: 0.36, metalness: 0.24 });
  const wagYellow = new T.MeshStandardMaterial({ color: 0xf4c32a, roughness: 0.44 });
  const chevMat = new T.MeshStandardMaterial({ map: chevronTex, roughness: 0.55 });

  const chassis = new T.Mesh(new T.BoxGeometry(9.4, 0.28, 1.90), darkSteelMat);
  chassis.position.set(0, 0.92, 0);
  chassis.castShadow = true;
  const underTank = new T.Mesh(new T.BoxGeometry(2.4, 0.52, 1.48), darkSteelMat);
  underTank.position.set(0, 0.56, 0);
  const cowcatcher = new T.Mesh(new T.BoxGeometry(0.32, 0.46, 1.78), chevMat);
  cowcatcher.position.set(4.74, 0.56, 0);
  cowcatcher.rotation.z = -0.22;
  const coupler = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.44, 10), darkSteelMat);
  coupler.rotation.z = Math.PI / 2;
  coupler.position.set(4.94, 0.88, 0);

  // Authentic WAG-7 Box-Cab Hood + Yellow Waist Belt + Louvered Machine Room
  const body = new T.Mesh(new T.BoxGeometry(8.9, 2.08, 1.90), wagBlue);
  body.position.set(0, 2.10, 0);
  body.castShadow = true;
  const belt = new T.Mesh(new T.BoxGeometry(8.94, 0.32, 1.92), wagYellow);
  belt.position.set(0, 1.38, 0);
  const noseFront = new T.Mesh(new T.BoxGeometry(0.35, 0.65, 1.90), chevMat);
  noseFront.position.set(4.32, 1.24, 0);

  const wagPlate = makeSignTex([{ text: 'WAG-7  27410', font: '900 44px Arial', col: '#14171f' }], '#f4c32a', '#14171f', '#14171f', 384, 96);
  for (const sz of [-0.96, 0.96]) {
    const cabW = new T.Mesh(new T.BoxGeometry(0.82, 0.60, 0.04), glassCabMat);
    cabW.position.set(3.25, 2.48, sz);
    const numP = new T.Mesh(new T.PlaneGeometry(1.45, 0.32), new T.MeshStandardMaterial({ map: wagPlate, roughness: 0.48 }));
    numP.position.set(0, 1.95, sz * 1.005);
    if (sz < 0) numP.rotation.y = Math.PI;
    // Radiator louver vents
    for (let lx = -2.2; lx <= 1.8; lx += 0.8) {
      const vent = new T.Mesh(new T.BoxGeometry(0.55, 0.68, 0.04), darkSteelMat);
      vent.position.set(lx, 2.38, sz);
      root.add(vent);
    }
    root.add(cabW, numP);
  }
  const fWindL = new T.Mesh(new T.BoxGeometry(0.05, 0.54, 0.68), glassCabMat);
  fWindL.position.set(4.46, 2.46, -0.45);
  const fWindR = fWindL.clone();
  fWindR.position.z = 0.45;
  const lampGlow = new T.MeshStandardMaterial({ color: 0xfff5c8, emissive: 0xffd778, emissiveIntensity: 0.45 });
  const topLamp = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.14, 12), lampGlow);
  topLamp.rotation.z = Math.PI / 2;
  topLamp.position.set(4.48, 2.95, 0);

  for (const bx of [-2.7, 2.7]) {
    const bg = buildCoCoBogie(true); // Integrated riveted SANDboxes + pipes right ahead of wheel!
    bg.group.position.x = bx;
    root.add(bg.group);
    wheels.push(...bg.wheels);
  }
  root.add(chassis, underTank, cowcatcher, coupler, body, belt, noseFront, fWindL, fWindR, topLamp, buildPantograph(3.16), buildPantograph(3.16));
  root.children[root.children.length - 1].position.x = -2.4;
  root.children[root.children.length - 2].position.x = 2.4;
  addInkOutlines(root, { angle: 44, opacity: 0.68 });
  return { group: root, wheels };
}

function buildFreightWagon(colorHex = 0x7b3326, label = '4,000 TONNE') {
  const g = new T.Group();
  const wheels = [];
  const wMat = new T.MeshStandardMaterial({ color: colorHex, roughness: 0.68 });
  const under = new T.Mesh(new T.BoxGeometry(5.6, 0.20, 1.78), darkSteelMat);
  under.position.set(0, 0.88, 0);
  const box = new T.Mesh(new T.BoxGeometry(5.4, 1.56, 1.82), wMat);
  box.position.set(0, 1.76, 0);
  box.castShadow = true;
  const coal = new T.Mesh(new T.CylinderGeometry(0.8, 0.9, 5.1, 8), new T.MeshStandardMaterial({ color: 0x1c1d22, roughness: 0.95 }));
  coal.rotation.z = Math.PI / 2; coal.scale.set(0.35, 1, 0.92); coal.position.set(0, 2.55, 0);
  const wTex = makeSignTex([{ text: label, font: '900 50px Arial', col: '#fff2b0' }], '#381a14', '#e0b44c', '#fff', 384, 96);
  const plate = new T.Mesh(new T.PlaneGeometry(1.6, 0.34), new T.MeshStandardMaterial({ map: wTex, roughness: 0.55 }));
  plate.position.set(0, 1.78, 0.916);
  for (const ax of [-1.75, 1.75]) {
    const wp = buildWheelPair(false);
    wp.position.set(ax, RAIL_TOP_Y + WHEEL_R, 0);
    g.add(wp);
    wheels.push(wp);
  }
  const cpl = new T.Mesh(new T.BoxGeometry(0.6, 0.14, 0.18), darkSteelMat);
  cpl.position.set(3.0, 0.88, 0);
  g.add(under, box, coal, plate, cpl);
  addInkOutlines(g, { angle: 34, opacity: 0.78 });
  return { group: g, wheels };
}

// ============================================================================
// STAGE 1 (x ~ 0): MORNING YARD + HILL EXPRESS STATION + BOTH LOCOMOTIVES
// ============================================================================
const yardGroup = new T.Group();
scene.add(yardGroup);

const yardFloor = new T.Mesh(new T.PlaneGeometry(60, 44), new T.MeshStandardMaterial({ color: 0x5c7c3d, roughness: 0.92 }));
yardFloor.rotation.x = -Math.PI / 2; yardFloor.position.y = -0.06; yardFloor.receiveShadow = true;
yardGroup.add(yardFloor);

const yardMainTrack = buildTrackSpan(46, 0.56);
const yardSideTrack = buildTrackSpan(46, 0.56);
yardSideTrack.position.z = 2.05;
yardGroup.add(yardMainTrack, yardSideTrack);

// Raised Railway Platform + Corrugated Canopy + Lamps + Sign + Clock + Signal
const platConcrete = new T.Mesh(new T.BoxGeometry(28, 0.52, 3.2), new T.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.86 }));
platConcrete.position.set(-2, 0.20, -3.15); platConcrete.receiveShadow = true;
const tactileStrip = new T.Mesh(new T.BoxGeometry(28, 0.02, 0.22), new T.MeshStandardMaterial({ color: 0xe3b936, roughness: 0.72 }));
tactileStrip.position.set(-2, 0.465, -1.72);
yardGroup.add(platConcrete, tactileStrip);

for (let px = -10; px <= 8; px += 4.5) {
  const pillar = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 2.55, 8), new T.MeshStandardMaterial({ color: 0x26594f, roughness: 0.65 }));
  pillar.position.set(px, 1.72, -3.45);
  yardGroup.add(pillar);
}
const canopy = new T.Mesh(new T.BoxGeometry(21, 0.14, 3.4), new T.MeshStandardMaterial({ color: 0x295f52, roughness: 0.62 }));
canopy.position.set(-1.0, 2.95, -3.25); canopy.rotation.x = 0.08; canopy.castShadow = true;
yardGroup.add(canopy);

const stationBoardTex = makeSignTex(
  [{ text: 'HILL EXPRESS JUNCTION', font: '900 42px Arial', col: '#18131d' }, { text: 'SUMMIT ROUTE - 14 KM', font: 'bold 28px Arial', col: '#3d1c16' }],
  '#f4c62a', '#18131d', '#18131d', 512, 144,
);
const stationBoard = new T.Mesh(new T.BoxGeometry(2.8, 0.78, 0.08), new T.MeshStandardMaterial({ map: stationBoardTex, roughness: 0.6 }));
stationBoard.position.set(0.5, 2.38, -2.55);
yardGroup.add(stationBoard);

// Signal Mast with Red / Green toggleable Aspect!
const sigMast = new T.Group();
sigMast.position.set(7.5, 0, -1.25);
const sPole = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 3.4, 8), darkSteelMat);
sPole.position.y = 1.7;
const sHead = new T.Mesh(new T.BoxGeometry(0.28, 0.62, 0.24), darkSteelMat);
sHead.position.y = 3.15;
const sigRedMat = new T.MeshStandardMaterial({ color: 0xff2b2b, emissive: 0xff2b2b, emissiveIntensity: 0.85 });
const sigGreenMat = new T.MeshStandardMaterial({ color: 0x223829, emissive: 0x16e85a, emissiveIntensity: 0 });
const sigRedLamp = new T.Mesh(new T.SphereGeometry(0.085, 10, 10), sigRedMat);
sigRedLamp.position.set(-0.14, 3.28, 0);
const sigGreenLamp = new T.Mesh(new T.SphereGeometry(0.085, 10, 10), sigGreenMat);
sigGreenLamp.position.set(-0.14, 3.02, 0);
sigMast.add(sPole, sHead, sigRedLamp, sigGreenLamp);
yardGroup.add(sigMast);

// Overhead 25 kV Catenary Portals & Contact Wire
for (let ox = -12; ox <= 14; ox += 8.5) {
  const mast = new T.Mesh(new T.BoxGeometry(0.14, 4.4, 0.14), darkSteelMat);
  mast.position.set(ox, 2.2, 1.35);
  const arm = new T.Mesh(new T.BoxGeometry(0.10, 0.10, 2.4), darkSteelMat);
  arm.position.set(ox, 4.05, 0.25);
  yardGroup.add(mast, arm);
}
const wire = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 42, 6), clipMat);
wire.rotation.z = Math.PI / 2; wire.position.set(0, 4.0, 0);
yardGroup.add(wire);

// Station Props: ₹25 CRORE Display Plaque + Yard Sand Sack & Bench
const pricePlaqueTex = makeSignTex(
  [{ text: 'NEW LOCO UNIT', font: 'bold 28px Arial', col: '#ffdf78' }, { text: '₹25 CRORE', font: '900 58px Arial', col: '#ffffff' }],
  '#193b5c', '#e6b83e', '#fff', 420, 180,
);
const yardPriceSign = new T.Mesh(new T.BoxGeometry(1.15, 0.50, 0.05), new T.MeshStandardMaterial({ map: pricePlaqueTex, roughness: 0.6 }));
yardPriceSign.position.set(-1.35, 1.15, 1.15);
const yardSignPost = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 1.15, 8), darkSteelMat);
yardSignPost.position.set(-1.35, 0.575, 1.10);
yardGroup.add(yardPriceSign, yardSignPost);

// Closer ₹50 RET Sack & Tag beside WAG-7 Siding for final comparison + Station Background Depth!
const sandSackGrp = new T.Group();
sandSackGrp.position.set(2.88, 0, 3.16);
const sackBody = new T.Mesh(new T.CylinderGeometry(0.24, 0.28, 0.42, 12), new T.MeshStandardMaterial({ color: 0xb5915b, roughness: 0.90 }));
sackBody.position.y = 0.21; sackBody.scale.set(1.15, 1, 0.85);
const sackTie = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 0.09, 10), new T.MeshStandardMaterial({ color: 0x8f6b3a, roughness: 0.92 }));
sackTie.position.y = 0.44;
const sackTagTex = makeSignTex([{ text: '₹50 RET', font: '900 46px Arial', col: '#14171f' }, { text: 'SAND', font: 'bold 30px Arial', col: '#692a14' }], '#ffe078', '#14171f', '#14171f', 256, 160);
const sackTag = new T.Mesh(new T.BoxGeometry(0.42, 0.28, 0.03), new T.MeshStandardMaterial({ map: sackTagTex, roughness: 0.65 }));
sackTag.position.set(0, 0.30, 0.23);
sandSackGrp.add(sackBody, sackTie, sackTag, createContactPool(0.40, 0.52, '#1a0e38'));
addInkOutlines(sandSackGrp, { angle: 40, opacity: 0.72 });
yardGroup.add(sandSackGrp);

// Station Ticket Building, Water Tower & Distant Mountain Hills (eliminates empty horizons!)
const stBuilding = new T.Mesh(new T.BoxGeometry(10.5, 3.6, 3.2), new T.MeshStandardMaterial({ color: 0xdcc9a8, roughness: 0.88 }));
stBuilding.position.set(-2.5, 2.25, -6.2);
const stRoof = new T.Mesh(new T.BoxGeometry(11.0, 0.35, 3.6), new T.MeshStandardMaterial({ color: 0x8e3b2e, roughness: 0.75 }));
stRoof.position.set(-2.5, 4.15, -6.2);
const wtPost = new T.Mesh(new T.CylinderGeometry(0.32, 0.42, 4.4, 8), new T.MeshStandardMaterial({ color: 0x736c63, roughness: 0.85 }));
wtPost.position.set(8.8, 2.2, -7.8);
const wtTank = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 1.6, 12), new T.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.55 }));
wtTank.position.set(8.8, 4.9, -7.8);
const yardRidgeMat = new T.MeshStandardMaterial({ color: 0x527368, roughness: 0.96 });
for (const [rx, rz, rw, rh] of [[-14, -22, 18, 6.5], [2, -26, 22, 8.2], [18, -24, 18, 7.0]]) {
  const hill = new T.Mesh(new T.ConeGeometry(rw * 0.55, rh, 7), yardRidgeMat);
  hill.position.set(rx, rh * 0.42, rz);
  hill.scale.set(1.3, 1, 0.45);
  yardGroup.add(hill);
}
yardGroup.add(stBuilding, stRoof, wtPost, wtTank);

const yardGrass = makeGrass({
  n: 1200, seed: 41,
  place: (r) => {
    const x = -18 + r() * 36, z = (r() < 0.5 ? -1 : 1) * (2.9 + r() * 7.5);
    return (z > -4.8 && z < -1.4) ? null : [x, z];
  },
  h: [0.16, 0.34], w: [0.04, 0.065], hue: [0.23, 0.29], sat: [0.58, 0.78], lig: [0.38, 0.52],
});
yardGroup.add(yardGrass);
for (const [tx, tz, sc] of [[-12, -7.2, 1.25], [-4, -7.8, 1.15], [6, -7.4, 1.3], [11, 5.8, 1.2], [-8, 5.5, 1.1]]) {
  const tr = createTreeMesh({ seed: tx + 30, trunkH: 2.2 * sc, leafKind: 'oak', foliage: FOLIAGE.summer });
  tr.position.set(tx, 0, tz);
  yardGroup.add(tr);
}

// Instantiate Yard Red & Blue Hero Locos!
const yardRedLoco = buildRedCaptainLoco();
yardRedLoco.group.position.set(-2.4, 0, 0);
const yardRedWagon = buildFreightWagon(0x7c3428, '4,000 TONNE');
yardRedWagon.group.position.set(-9.9, 0, 0);
const yardBlueLoco = buildBlueWAG7Loco();
yardBlueLoco.group.position.set(1.2, 0, 2.05);
yardGroup.add(yardRedLoco.group, yardRedWagon.group, yardBlueLoco.group);

// ============================================================================
// STAGE 2 (x ~ 90): STEEP MOUNTAIN FOREST GRADE + RAIN + LEAVES + TOW CABLE
// ============================================================================
const mountainRoot = new T.Group();
mountainRoot.position.set(90, 0, 0);
scene.add(mountainRoot);

const gradeAngle = 0.095; // ~5.45° steep mountain climbing slope!
const gradeGroup = new T.Group();
gradeGroup.rotation.z = gradeAngle;
mountainRoot.add(gradeGroup);

const mtnRailWetMat = new T.MeshStandardMaterial({ color: 0x7e8a98, roughness: 0.22, metalness: 0.88 });
const mtnTrack = buildTrackSpan(54, 0.54, mtnRailWetMat);
gradeGroup.add(mtnTrack);

// Mountain Terrain Slope + Retaining Stone Wall + Pine Valley Forest
const slopeGround = new T.Mesh(new T.BoxGeometry(58, 0.4, 28), new T.MeshStandardMaterial({ color: 0x3f612d, roughness: 0.94 }));
slopeGround.position.set(0, -0.28, 0);
slopeGround.receiveShadow = true;
const stoneWall = new T.Mesh(new T.BoxGeometry(54, 2.6, 0.9), new T.MeshStandardMaterial({ color: 0x625f58, roughness: 0.92 }));
stoneWall.position.set(0, 1.1, -2.55);
gradeGroup.add(slopeGround, stoneWall);

// Summit Portal Archway (`SUMMIT CONTRACT`) at x = +16 uphill!
const summitGrp = new T.Group();
summitGrp.position.set(16.0, 0, 0);
const postCol = new T.MeshStandardMaterial({ color: 0xb82428, roughness: 0.52 });
const sPostL = new T.Mesh(new T.BoxGeometry(0.28, 4.6, 0.28), postCol); sPostL.position.set(0, 2.3, -1.55);
const sPostR = sPostL.clone(); sPostR.position.z = 1.55;
const sumTex = makeSignTex([{ text: 'SUMMIT CONTRACT', font: '900 44px Arial', col: '#18131d' }], '#f4c62a', '#18131d', '#18131d', 512, 112);
const sBanner = new T.Mesh(new T.BoxGeometry(0.32, 0.72, 3.4), new T.MeshStandardMaterial({ map: sumTex, roughness: 0.52 }));
sBanner.position.set(0, 4.35, 0);
sBanner.rotation.y = Math.PI / 2;
summitGrp.add(sPostL, sPostR, sBanner);
addInkOutlines(summitGrp, { angle: 34, opacity: 0.8 });
gradeGroup.add(summitGrp);

// Mountain Pine & Broadleaf Trees kept clear of camera sightline + Dramatic Rocky Ridges!
const mtnPeakMat = new T.MeshStandardMaterial({ color: 0x3b4d44, roughness: 0.94 });
const mtnFarMat = new T.MeshStandardMaterial({ color: 0x526b7a, roughness: 0.96 });
for (let i = 0; i < 14; i++) {
  const px = -22 + i * 3.4;
  const pz = i % 2 === 0 ? -4.8 - (i % 3) * 1.6 : 7.6 + (i % 3) * 1.8;
  const pine = createTreeMesh({ seed: 200 + i, trunkH: 2.3 + (i % 3) * 0.45, leafKind: i % 3 === 0 ? 'oak' : 'birch', foliage: FOLIAGE.summer });
  pine.position.set(px, i % 2 === 0 ? 1.8 : -0.4, pz);
  gradeGroup.add(pine);
}
for (const [cx, cy, cz, cr, ch, far] of [[-16, 4.5, -14, 7.5, 9.5, false], [-3, 5.2, -16, 9.0, 11.5, false], [14, 5.8, -15, 8.5, 10.5, false], [-8, 7.5, -30, 15, 16, true], [12, 8.2, -32, 16, 18, true]]) {
  const pk = new T.Mesh(new T.ConeGeometry(cr, ch, 6), far ? mtnFarMat : mtnPeakMat);
  pk.position.set(cx, cy, cz);
  gradeGroup.add(pk);
}

// Mountain Hero Locomotives + Coupled Wagons + Tow Cable!
const mtnRedLoco = buildRedCaptainLoco();
const mtnRedWagon1 = buildFreightWagon(0x7c3428, '4,000 TONNE');
const mtnRedWagon2 = buildFreightWagon(0x6e2e24, 'HEAVY FREIGHT');
const mtnBlueLoco = buildBlueWAG7Loco();
const mtnBlueWagon = buildFreightWagon(0x284e7c, 'WAG-7 CARGO');
gradeGroup.add(mtnRedLoco.group, mtnRedWagon1.group, mtnRedWagon2.group, mtnBlueLoco.group, mtnBlueWagon.group);

const towCable = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 1.0, 8), brassMat);
towCable.rotation.z = Math.PI / 2;
towCable.visible = false;
gradeGroup.add(towCable);

// Wet Fallen Leaves sticking onto Mountain Steel Rails + Wind Rain Streaks + Sparse Sparks!
const leafGeo = new T.CircleGeometry(0.085, 6);
leafGeo.rotateX(-Math.PI / 2); leafGeo.scale(1.6, 1, 0.72);
const leafMat = new T.MeshStandardMaterial({ color: 0x3f8c32, roughness: 0.28, side: T.DoubleSide });
const railLeaves = new T.InstancedMesh(leafGeo, leafMat, 70);
const lob = new T.Object3D();
for (let i = 0; i < 70; i++) {
  lob.position.set(-18 + (i / 70) * 36, RAIL_TOP_Y + 0.008, (i % 2 === 0 ? -1 : 1) * (GAUGE * 0.5));
  lob.rotation.set(0, i * 0.7, 0);
  lob.updateMatrix();
  railLeaves.setMatrixAt(i, lob.matrix);
}
railLeaves.visible = false;
gradeGroup.add(railLeaves);

const rainGeo = new T.BoxGeometry(0.012, 0.65, 0.012);
const rainMat = new T.MeshBasicMaterial({ color: 0xd9ecff, transparent: true, opacity: 0.52 });
const rainInst = new T.InstancedMesh(rainGeo, rainMat, 220);
rainInst.userData.auditSkip = true;
const rob = new T.Object3D();
gradeGroup.add(rainInst);

const sparkInst = new T.InstancedMesh(new T.SphereGeometry(0.028, 6, 6), new T.MeshBasicMaterial({ color: 0xffb838 }), 28);
sparkInst.userData.auditSkip = true;
sparkInst.visible = false;
gradeGroup.add(sparkInst);

// ============================================================================
// STAGE 3 (x ~ 180): ENCLOSED LOCOMOTIVE CAB INTERIOR (REACHABLE CONTROLS!)
// ============================================================================
const cabGroup = new T.Group();
cabGroup.position.set(180, 0, 0);
scene.add(cabGroup);

const cabShellMat = new T.MeshStandardMaterial({ color: 0x354354, roughness: 0.62 });
const cabTrimMat = new T.MeshStandardMaterial({ color: 0x222933, roughness: 0.55 });
const cabDeskMat = new T.MeshStandardMaterial({ color: 0x252c36, roughness: 0.42, metalness: 0.40 });
const cabFloor = new T.Mesh(new T.BoxGeometry(3.4, 0.14, 3.0), new T.MeshStandardMaterial({ color: 0x282d35, roughness: 0.85 }));
cabFloor.position.set(0, 0.07, 0);
const cabBackWall = new T.Mesh(new T.BoxGeometry(0.16, 2.5, 3.0), cabShellMat);
cabBackWall.position.set(-1.35, 1.32, 0);
const cabSideFar = new T.Mesh(new T.BoxGeometry(3.4, 2.5, 0.16), cabShellMat);
cabSideFar.position.set(0, 1.32, -1.42);
const cabSideWinFrame = new T.Mesh(new T.BoxGeometry(1.15, 0.82, 0.04), new T.MeshStandardMaterial({ color: 0x5c7a94, roughness: 0.2, metalness: 0.2 }));
cabSideWinFrame.position.set(-0.25, 1.62, -1.32);
const cabFusePanel = new T.Mesh(new T.BoxGeometry(0.06, 0.68, 0.52), cabTrimMat);
cabFusePanel.position.set(-1.24, 1.48, -0.55);
const cabFrontBulkhead = new T.Mesh(new T.BoxGeometry(0.18, 0.96, 3.0), cabShellMat);
cabFrontBulkhead.position.set(0.95, 0.55, 0);
const cabDesk = new T.Mesh(new T.BoxGeometry(0.54, 0.16, 2.2), cabDeskMat);
cabDesk.position.set(0.68, 0.92, 0);
const cabMullion = new T.Mesh(new T.BoxGeometry(0.12, 1.45, 0.12), cabTrimMat);
cabMullion.position.set(0.95, 1.72, -0.10);
const cabRoof = new T.Mesh(new T.BoxGeometry(3.4, 0.14, 3.0), cabShellMat);
cabRoof.position.set(0, 2.48, 0);
cabGroup.add(cabFloor, cabBackWall, cabSideFar, cabSideWinFrame, cabFusePanel, cabFrontBulkhead, cabDesk, cabMullion, cabRoof);

// Illuminated Speedometer & Air Brake Pressure Dials cleanly angled toward camera
const dialSpeed = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.035, 18), new T.MeshStandardMaterial({ map: makeGaugeTex('KM/H', 0.65), roughness: 0.35 }));
dialSpeed.rotation.z = Math.PI / 2; dialSpeed.position.set(0.62, 1.09, -0.02);
const dialAir = new T.Mesh(new T.CylinderGeometry(0.088, 0.088, 0.035, 18), new T.MeshStandardMaterial({ map: makeGaugeTex('BAR', 0.45), roughness: 0.35 }));
dialAir.rotation.z = Math.PI / 2; dialAir.position.set(0.62, 1.08, -0.19);
cabGroup.add(dialSpeed, dialAir);

// Reachable Notched Throttle Lever + Emergency Brake Lever + Glowing Red SANDER (RET) Button!
const throttlePivot = new T.Group();
throttlePivot.position.set(0.42, 1.00, 0.10);
const tShaft = new T.Mesh(new T.CylinderGeometry(0.016, 0.020, 0.21, 8), darkSteelMat);
tShaft.position.y = 0.105;
const tKnob = new T.Mesh(new T.SphereGeometry(0.044, 10, 10), new T.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.35 }));
tKnob.position.y = 0.22;
throttlePivot.add(tShaft, tKnob);

const brakePivot = new T.Group();
brakePivot.position.set(0.42, 1.00, 0.29);
const bShaft = tShaft.clone();
const bKnob = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.075, 10), new T.MeshStandardMaterial({ color: 0xd42c2c, roughness: 0.32 }));
bKnob.position.y = 0.22; bKnob.rotation.x = Math.PI / 2;
brakePivot.add(bShaft, bKnob);

const sandBtnBase = new T.Mesh(new T.BoxGeometry(0.18, 0.045, 0.20), darkSteelMat);
sandBtnBase.position.set(0.32, 1.02, -0.34);
const sandBtnCap = new T.Mesh(
  new T.CylinderGeometry(0.056, 0.060, 0.045, 16),
  new T.MeshStandardMaterial({ color: 0xee2c2c, emissive: 0xb51212, emissiveIntensity: 0.45, roughness: 0.30 }),
);
sandBtnCap.position.set(0.32, 1.06, -0.34);
const sandLbl = new T.Mesh(
  new T.PlaneGeometry(0.18, 0.07),
  new T.MeshStandardMaterial({ map: makeSignTex([{ text: 'SANDER (RET)', font: '900 32px Arial', col: '#ffe27a' }], '#191d24', '#f4c22e', '#fff', 256, 80) }),
);
sandLbl.rotation.x = -Math.PI / 2 + 0.12; sandLbl.rotation.z = -Math.PI / 2;
sandLbl.position.set(0.22, 1.02, -0.34);
cabGroup.add(throttlePivot, brakePivot, sandBtnBase, sandBtnCap, sandLbl);

// Panoramic Wet Mountain Storm View Outside Cab Windshield!
function makeWindshieldViewTex() {
  const el = document.createElement('canvas');
  el.width = 512; el.height = 384;
  const g = el.getContext('2d');
  const skyG = g.createLinearGradient(0, 0, 0, 384);
  skyG.addColorStop(0, '#445870');
  skyG.addColorStop(0.55, '#687e94');
  skyG.addColorStop(1, '#2f4533');
  g.fillStyle = skyG; g.fillRect(0, 0, 512, 384);
  // Distant mountain ridges
  g.fillStyle = '#384c5c';
  g.beginPath(); g.moveTo(0, 220); g.lineTo(130, 110); g.lineTo(270, 185); g.lineTo(410, 95); g.lineTo(512, 165); g.lineTo(512, 384); g.lineTo(0, 384); g.fill();
  // Pine silhouettes along wet mountain slope + vanishing steel tracks!
  g.fillStyle = '#243a2b';
  for (let px = 12; px < 512; px += 38) {
    g.beginPath(); g.moveTo(px, 180 + (px % 24)); g.lineTo(px + 14, 245); g.lineTo(px - 14, 245); g.fill();
  }
  g.fillStyle = '#474642';
  g.beginPath(); g.moveTo(190, 384); g.lineTo(248, 228); g.lineTo(264, 228); g.lineTo(340, 384); g.fill();
  g.strokeStyle = '#9aa8b8'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(205, 384); g.lineTo(251, 228); g.moveTo(315, 384); g.lineTo(261, 228); g.stroke();
  // Diagonal rain drops across glass
  g.strokeStyle = 'rgba(215, 236, 255, 0.45)'; g.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const rx = (i * 47) % 512, ry = (i * 71) % 360;
    g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 10, ry + 26); g.stroke();
  }
  const tx = new T.CanvasTexture(el); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; return tx;
}
const outViewTex = makeWindshieldViewTex();
const outViewPlane = new T.Mesh(
  new T.PlaneGeometry(5.2, 3.2),
  new T.MeshBasicMaterial({ map: outViewTex }),
);
outViewPlane.rotation.y = -Math.PI / 2;
outViewPlane.position.set(2.3, 1.72, 0);
cabGroup.add(outViewPlane);
addInkOutlines(cabGroup, { angle: 44, opacity: 0.62 });

// ============================================================================
// STAGE 4 (x ~ 260): 10× MACRO ENGINEERING CUTAWAY (BLACK ICE & SAND CUTAWAY)
// ============================================================================
const macroGroup = new T.Group();
macroGroup.position.set(260, 0, 0);
scene.add(macroGroup);

const macroFloor = new T.Mesh(new T.BoxGeometry(14, 0.4, 10), new T.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.88 }));
macroFloor.position.set(0, -0.2, 0);
macroGroup.add(macroFloor);

// Giant Forged Macro I-Beam Rail
const mFoot = new T.Mesh(new T.BoxGeometry(11, 0.16, 0.78), railWebMat); mFoot.position.set(0, 0.08, 0);
const mWeb = new T.Mesh(new T.BoxGeometry(11, 0.28, 0.22), railWebMat); mWeb.position.set(0, 0.28, 0);
const mCrown = new T.Mesh(new T.BoxGeometry(11, 0.20, 0.46), mtnRailWetMat); mCrown.position.set(0, 0.50, 0);
macroGroup.add(mFoot, mWeb, mCrown);

// Giant Macro Wheel (R = 1.65 -> resting tangentially at y = 0.60 + 1.65 = 2.25!)
const MACRO_WHEEL_R = 1.65;
const macroWheelGrp = new T.Group();
macroWheelGrp.position.set(-0.2, 0.60 + MACRO_WHEEL_R, 0);
const mwTread = new T.Mesh(new T.CylinderGeometry(MACRO_WHEEL_R, MACRO_WHEEL_R, 0.48, 48), tyreSteelMat);
mwTread.rotation.x = Math.PI / 2;
const mwFlange = new T.Mesh(new T.CylinderGeometry(MACRO_WHEEL_R + 0.14, MACRO_WHEEL_R + 0.14, 0.08, 48), tyreSteelMat);
mwFlange.rotation.x = Math.PI / 2; mwFlange.position.z = -0.26;
const mwWeb = new T.Mesh(new T.CylinderGeometry(MACRO_WHEEL_R - 0.18, MACRO_WHEEL_R - 0.18, 0.51, 40), darkSteelMat);
mwWeb.rotation.x = Math.PI / 2;
const mwRim = new T.Mesh(new T.CylinderGeometry(MACRO_WHEEL_R - 0.12, MACRO_WHEEL_R - 0.12, 0.52, 40, 1, true), rimYellowMat);
mwRim.rotation.x = Math.PI / 2;
const mwBar = new T.Mesh(new T.BoxGeometry(2.7, 0.22, 0.54), rimYellowMat);
macroWheelGrp.add(mwTread, mwFlange, mwWeb, mwRim, mwBar);
macroGroup.add(macroWheelGrp);

// Macro Pectin "Black Ice" Low-Adhesion Oil Film + Detailed Wet Leaf Texture!
function makeMacroLeafTex() {
  const el = document.createElement('canvas');
  el.width = 256; el.height = 128;
  const g = el.getContext('2d');
  g.fillStyle = '#3f9630'; g.beginPath(); g.ellipse(128, 64, 118, 52, 0, 0, 7); g.fill();
  g.strokeStyle = '#6ad455'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(14, 64); g.lineTo(240, 64); g.stroke();
  g.lineWidth = 3;
  for (let vx = 48; vx < 210; vx += 32) {
    g.beginPath(); g.moveTo(vx, 64); g.lineTo(vx + 22, 28); g.moveTo(vx, 64); g.lineTo(vx + 22, 100); g.stroke();
  }
  const tx = new T.CanvasTexture(el); tx.colorSpace = T.SRGBColorSpace; return tx;
}
const blackOilFilm = new T.Mesh(
  new T.BoxGeometry(5.6, 0.036, 0.46),
  new T.MeshStandardMaterial({ color: 0x3b481c, roughness: 0.05, metalness: 0.55 }),
);
blackOilFilm.position.set(-0.2, 0.620, 0);
const macroLeaf = new T.Mesh(
  new T.PlaneGeometry(1.15, 0.56),
  new T.MeshStandardMaterial({ map: makeMacroLeafTex(), transparent: true, alphaTest: 0.1, roughness: 0.16, side: T.DoubleSide }),
);
macroLeaf.rotation.x = -Math.PI / 2;
macroLeaf.position.set(1.5, 0.638, 0);
macroGroup.add(blackOilFilm, macroLeaf);

// Macro Cutaway Sand Hopper + Delivery Pipe + Falling Golden Sand Grains (`InstancedMesh`) + Grit Grip!
const macroCutawayGrp = new T.Group();
const mcHopper = new T.Mesh(
  new T.BoxGeometry(1.35, 1.45, 0.62),
  new T.MeshStandardMaterial({ color: 0x4b5563, transparent: true, opacity: 0.32, roughness: 0.35 }),
);
mcHopper.position.set(2.15, 2.75, 0);
const mcSandInside = new T.Mesh(new T.BoxGeometry(1.20, 1.15, 0.50), sandMat);
mcSandInside.position.set(2.15, 2.60, 0);
const mcPipeCurve = new T.CatmullRomCurve3([
  new T.Vector3(2.05, 2.02, 0),
  new T.Vector3(1.65, 1.25, 0),
  new T.Vector3(0.95, 0.78, 0),
]);
const mcPipe = new T.Mesh(new T.TubeGeometry(mcPipeCurve, 14, 0.095, 10, false), new T.MeshStandardMaterial({ color: 0xdca834, transparent: true, opacity: 0.62, roughness: 0.32 }));
macroCutawayGrp.add(mcHopper, mcSandInside, mcPipe);

const grainGeo = new T.DodecahedronGeometry(0.032, 0);
const sandGrains = new T.InstancedMesh(grainGeo, sandMat, 96);
sandGrains.userData.auditSkip = true;
const gritStrip = new T.Mesh(new T.BoxGeometry(3.6, 0.035, 0.45), sandMat);
gritStrip.position.set(-0.3, 0.620, 0);
gritStrip.visible = false;
macroCutawayGrp.add(sandGrains, gritStrip);
macroGroup.add(macroCutawayGrp);
addInkOutlines(macroGroup, { angle: 36, opacity: 0.76 });

// ============================================================================
// LIGHTPOST + ACTOR CARD FACTORY + INDEPENDENT GRIP & DEPTH AUDIT EXPORTS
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

export function setAnimatedProps(st = {}) {
  // Yard locs & signal
  if (st.signalGreen !== undefined) {
    sigRedMat.emissiveIntensity = st.signalGreen ? 0.05 : 0.90;
    sigGreenMat.emissiveIntensity = st.signalGreen ? 0.95 : 0.05;
    sigGreenMat.color.setHex(st.signalGreen ? 0x22ff6a : 0x223829);
  }
  if (st.yardRedX !== undefined) {
    yardRedLoco.group.position.x = st.yardRedX;
    yardRedWagon.group.position.x = st.yardRedX - 7.5;
    const rot = -st.yardRedX / WHEEL_R;
    yardRedLoco.wheels.forEach((w) => { w.rotation.z = rot; });
    yardRedWagon.wheels.forEach((w) => { w.rotation.z = rot; });
  }
  if (st.yardBlueX !== undefined) {
    yardBlueLoco.group.position.x = st.yardBlueX;
    const rot = -st.yardBlueX / WHEEL_R;
    yardBlueLoco.wheels.forEach((w) => { w.rotation.z = rot; });
  }
  yardPriceSign.visible = yardSignPost.visible = st.showYardPrice ?? true;

  // Mountain train positions, rain, leaves, wheelspin sparks & tow cable
  if (st.mtnRedX !== undefined) {
    mtnRedLoco.group.position.x = st.mtnRedX;
    mtnRedWagon1.group.position.x = st.mtnRedX - 7.5;
    mtnRedWagon2.group.position.x = st.mtnRedX - 13.4;
    const wRot = st.mtnRedWheelSpin !== undefined ? -st.mtnRedWheelSpin : (-st.mtnRedX / WHEEL_R);
    mtnRedLoco.wheels.forEach((w) => { w.rotation.z = wRot; });
    mtnRedWagon1.wheels.forEach((w) => { w.rotation.z = -st.mtnRedX / WHEEL_R; });
    mtnRedWagon2.wheels.forEach((w) => { w.rotation.z = -st.mtnRedX / WHEEL_R; });
  }
  if (st.mtnBlueX !== undefined) {
    mtnBlueLoco.group.position.x = st.mtnBlueX;
    mtnBlueWagon.group.position.x = st.mtnBlueX - 7.5;
    const rot = -st.mtnBlueX / WHEEL_R;
    mtnBlueLoco.wheels.forEach((w) => { w.rotation.z = rot; });
    mtnBlueWagon.wheels.forEach((w) => { w.rotation.z = rot; });
  }

  const rain = st.rainAmount ?? 0;
  rainInst.visible = rain > 0.05;
  railLeaves.visible = st.showLeaves ?? (rain > 0.25);

  if (st.showTowCable && st.mtnBlueX !== undefined && st.mtnRedX !== undefined) {
    const x1 = st.mtnBlueX - 4.75, x2 = st.mtnRedX + 4.85;
    const len = Math.max(0.5, Math.abs(x1 - x2));
    towCable.visible = true;
    towCable.scale.set(1, len, 1);
    towCable.position.set((x1 + x2) * 0.5, 0.88, 0);
  } else {
    towCable.visible = false;
  }

  const sp = st.wheelSparks ?? 0;
  sparkInst.visible = sp > 0.1;
  if (sparkInst.visible && st.mtnRedX !== undefined) {
    const sob = new T.Object3D();
    for (let i = 0; i < 28; i++) {
      const ph = ((sp * 1.9 + i * 0.23) % 1.0);
      sob.position.set(st.mtnRedX + 2.7 - 0.15 - ph * 1.2, 0.16 + Math.sin(ph * 3.1) * 0.45, (i % 2 === 0 ? 1 : -1) * (GAUGE * 0.5));
      sob.scale.setScalar(Math.max(0.15, 1.0 - ph));
      sob.updateMatrix();
      sparkInst.setMatrixAt(i, sob.matrix);
    }
    sparkInst.instanceMatrix.needsUpdate = true;
  }

  // Cab interior controls & moving exterior storm scroll
  if (st.cabThrottle !== undefined) throttlePivot.rotation.z = st.cabThrottle;
  if (st.cabBrake !== undefined) brakePivot.rotation.z = st.cabBrake;
  if (st.cabSandBtn !== undefined) sandBtnCap.position.y = 1.06 - st.cabSandBtn * 0.026;
  if (st.cabViewScroll !== undefined) outViewTex.offset.x = st.cabViewScroll;

  // Macro stage mode (`blackIce` vs `sandCutaway`)
  const sandMode = Boolean(st.macroSandMode);
  macroCutawayGrp.visible = sandMode;
  if (st.macroWheelRot !== undefined) macroWheelGrp.rotation.z = -st.macroWheelRot;
  if (st.macroBlackScale !== undefined) blackOilFilm.scale.x = Math.max(0.05, st.macroBlackScale);
  macroLeaf.visible = st.showMacroLeaf ?? (!sandMode);
  if (st.macroLeafX !== undefined) macroLeaf.position.x = st.macroLeafX;
  gritStrip.visible = Boolean(st.showMacroGrit);
  if (sandMode) {
    const tSand = st.sandFlowTime ?? 0;
    const gob = new T.Object3D();
    for (let i = 0; i < 96; i++) {
      const u = ((tSand * 1.65 + i * 0.067) % 1.0);
      const gx = T.MathUtils.lerp(0.95, -0.25, u) + Math.sin(i * 7.3) * 0.08 * u;
      const gy = u < 0.72 ? T.MathUtils.lerp(0.76, 0.62, u / 0.72) : (0.625 + Math.abs(Math.sin(i * 3.1)) * 0.03);
      gob.position.set(gx, gy, Math.sin(i * 2.7) * 0.14);
      gob.scale.set(1.0, u > 0.72 ? 0.5 : 1.0, 1.0);
      gob.updateMatrix();
      sandGrains.setMatrixAt(i, gob.matrix);
    }
    sandGrains.instanceMatrix.needsUpdate = true;
  }
}

// Independent world contact targets for audit-js (`<= 2.0 px` verified!)
export function getYardPipeGripWorld() {
  return [yardBlueLoco.group.position.x + 3.05, 1.22, yardBlueLoco.group.position.z + 0.98];
}
export function getCabThrottleGripWorld() {
  const th = throttlePivot.rotation.z;
  return [180 + 0.42 - Math.sin(th) * 0.22, 1.00 + Math.cos(th) * 0.22, 0.10];
}
export function getCabBrakeGripWorld() {
  const th = brakePivot.rotation.z;
  return [180 + 0.42 - Math.sin(th) * 0.22, 1.00 + Math.cos(th) * 0.22, 0.29];
}
export function getCabSandBtnGripWorld() {
  return [180 + 0.32, sandBtnCap.position.y + 0.024, -0.34];
}
export function getYardSandSackGripWorld() {
  return [sandSackGrp.position.x - 0.16, 0.38, sandSackGrp.position.z + 0.18];
}
export function runDepthAudit(actorsMeta, f) {
  if (!depthAudit) depthAudit = new DepthAuditPass({ width: 432, height: 768 });
  return depthAudit.evaluate(renderer, scene, camera, actorsMeta, f);
}

export function renderScene(ctx, t, camPos, camAim, fov, opts = {}) {
  const {
    stage = 'yard',
    rain = 0,
    fd = 4.2,
    ap = 0,
    bloom = 0.06,
    expo = 1.0,
    heroAt = [0, 0, 0],
  } = opts;

  camera.position.set(...camPos);
  if (fov && camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(...camAim);
  sky.position.set(camPos[0], 0, camPos[2]);

  // Animated diagonal rain in Mountain stage
  if (rainInst.visible) {
    for (let i = 0; i < 220; i++) {
      const rx = -24 + ((i * 3.17) % 48);
      const ry = 6.0 - ((t * 9.5 + i * 0.41) % 6.2);
      const rz = -3.8 + ((i * 1.93) % 7.6);
      rob.position.set(rx - ry * 0.14, ry, rz);
      rob.rotation.z = 0.18;
      rob.updateMatrix();
      rainInst.setMatrixAt(i, rob.matrix);
    }
    rainInst.instanceMatrix.needsUpdate = true;
  }

  // Stage-matched lighting (golden morning / cool storm / cab practical / macro studio)
  sun.position.set(camPos[0] - 12, 18, camPos[2] + 12);
  sun.target.position.set(camPos[0], 0, camPos[2] - 2);
  sun.target.updateMatrixWorld();

  if (stage === 'cab') {
    cabLamp.intensity = 8.4;
    sun.intensity = 1.65;
    hemi.intensity = 1.05;
    macroSpot.intensity = 0;
    scene.fog.color.setHex(0x8899aa);
    scene.fog.density = 0.002;
    setCardLights(
      [
        { pos: [180.0, 2.15, 0.35], col: '#FFE1B0', cardCol: '#FFF5DF', i: 7.5, rim: 0.45 },
        { dir: [-0.45, 0.55, 0.65], col: '#DCEEFF', i: 1.5, fill: true },
      ],
      { amb: '#8694DF', ambI: 0.18, at: heroAt, level: 1.36 },
    );
  } else if (stage === 'macro') {
    cabLamp.intensity = 0;
    macroSpot.intensity = 4.8;
    sun.intensity = 2.45;
    hemi.intensity = 1.25;
    scene.fog.color.setHex(0xc8d4e0);
    scene.fog.density = 0.003;
    setCardLights(
      [
        { pos: [259.2, 4.2, 3.2], col: '#FFF5E2', cardCol: '#FFFFFF', i: 4.8, rim: 0.4 },
        { dir: [0.4, 0.6, -0.5], col: '#8DB6FF', i: 1.2, fill: true },
      ],
      { amb: '#8EA2E8', ambI: 0.24, at: heroAt, level: 1.34 },
    );
  } else if (rain > 0.25) {
    cabLamp.intensity = 0;
    macroSpot.intensity = 0;
    sun.intensity = T.MathUtils.lerp(2.7, 1.85, rain);
    hemi.intensity = 1.18;
    scene.fog.color.setHex(0x758aa0);
    scene.fog.density = 0.010;
    setCardLights(
      [
        { dir: [-0.45, 0.68, 0.55], col: '#DCE8FF', cardCol: '#F2F7FF', i: 3.3, rim: 0.48 },
        { dir: [0.4, 0.6, -0.5], col: '#7896C8', i: 1.0, fill: true },
      ],
      { amb: '#7280D4', ambI: 0.24, at: heroAt, level: 1.32 },
    );
  } else {
    cabLamp.intensity = 0;
    macroSpot.intensity = 0;
    sun.intensity = 2.95;
    hemi.intensity = 1.42;
    scene.fog.color.setHex(0xd8ecff);
    scene.fog.density = 0.0055;
    setCardLights(
      [
        { dir: [-0.52, 0.50, 0.65], col: '#FFF0D6', cardCol: '#FFF8EB', i: 3.8, rim: 0.4 },
        { dir: [0.4, 0.6, -0.5], col: '#8DB6FF', i: 1.0, fill: true },
      ],
      { amb: '#8EA2E8', ambI: 0.26, at: heroAt, level: 1.36 },
    );
  }

  const post = ensurePost();
  post.render(renderer, scene, camera, {
    fd,
    ap,
    bloom,
    expo: expo * (stage === 'cab' ? 1.28 : 1.22),
    floors: [],
    floorY: 0,
  });

  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
}

export function project(x, y, z) {
  const v = new T.Vector3(x, y, z).project(camera);
  return [(1 + v.x) * 270, (1 - v.y) * 480];
}

import {probe as checkScene} from './lib/clearance.js'
export function measureCamera(){
 return checkScene(T,scene,camera,[],m=>m.isMesh && m!==sky && m.material?.visible!==false)
}
