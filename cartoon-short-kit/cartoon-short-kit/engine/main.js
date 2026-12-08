// v5.2 Modular Inked-3D + 2D Toon Engine (5-Stop Toon, Fixed Grazing Ink, Full-Pipeline Dissolve, Scene-Lit Cards, BVH Ready).
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as FX from './props3d.js';
import { patchToon } from './props3d.js';
import * as STORY from './story.js';

export { patchToon };

const { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } = STORY;
const FPS = Math.max(1, Number(STORY.FPS) || 30);

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => {
  // v4.0 5-stop chromatic toon ramp: cool sky-indigo shadow -> neutral mid -> warm sunlit cream highlight
  const d = new Uint8Array([
    96, 108, 146, 255,
    144, 156, 190, 255,
    210, 212, 218, 255,
    248, 246, 236, 255,
    255, 252, 240, 255,
  ]);
  const t = new THREE.DataTexture(d, 5, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
// ---------- v5.0 Painterly World-Space Toon Patch & Presets ----------
export const LIGHT_PRESETS_V5 = {
  day: {
    sky: '#a6c4f0', ground: '#c8ae9a', hemi: 1.05,
    sun: '#fff3e0', sunI: 2.35, az: 38, el: 40,
    fog: '#bcd2ee', fogNear: 34, fogFar: 220,
    skyTop: '#2f6fd0', skyHor: '#dbe9f6', sunDisc: '#fff6da', sunSize: 0.008,
    sat: 1.12, gain: '#fffdfb', lift: '#06050c', vig: 0.22,
    bloom: 0.30, bloomThresh: 1.18, shadowExt: 36, inkPx: 2.6,
  },
  golden: {
    sky: '#9a9ccc', ground: '#c89478', hemi: 0.95,
    sun: '#ffb46c', sunI: 2.45, az: 24, el: 20,
    fog: '#e8b49c', fogNear: 38, fogFar: 210,
    skyTop: '#3f52b0', skyHor: '#ffc884', sunDisc: '#ffdca4', sunSize: 0.015,
    sat: 1.14, gain: '#fff6ec', lift: '#0b0610', vig: 0.24,
    bloom: 0.35, bloomThresh: 1.15, shadowExt: 38, inkPx: 2.8,
  },
  storm: {
    sky: '#3e527a', ground: '#2a3042', hemi: 0.85,
    sun: '#9cb6df', sunI: 1.35, az: 45, el: 32,
    fog: '#2c3954', fogNear: 28, fogFar: 170,
    skyTop: '#182136', skyHor: '#51668a', sunDisc: '#000000', sunSize: 0,
    sat: 1.08, gain: '#eaefff', lift: '#080918', vig: 0.28,
    bloom: 0.38, bloomThresh: 1.14, shadowExt: 36, inkPx: 3.1,
  },
  indoor: {
    sky: '#c2cce4', ground: '#b6a494', hemi: 1.02,
    sun: '#ffe8cc', sunI: 1.85, az: 42, el: 48,
    fog: '#bfcbe0', fogNear: 45, fogFar: 260,
    skyTop: '#355ea8', skyHor: '#dce6f2', sunDisc: '#000000', sunSize: 0,
    sat: 1.04, gain: '#fcfaf7', lift: '#07060d', vig: 0.24,
    bloom: 0.32, bloomThresh: 1.18, shadowExt: 30, inkPx: 2.7,
  },
};

const toon = (opts, premOpts) => patchToon(new THREE.MeshToonMaterial({ gradientMap: grad, ...opts }), premOpts);
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 6;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- clouds (shared across worlds) ----------
const clouds = [];
{
  const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// ---------- world (v2 custom buildWorld OR v1 soldier fallback) ----------
const world = new THREE.Group(); scene.add(world);
let customWorldHandle = null;
let v1Refs = null;

function buildDefaultSoldierWorld() {
  const DECK = 6, HALF = 26, BW = 2.3;
  const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec2 p = vW.xz*vec2(.35,.12) + vec2(0., -t*.25);
        float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4; float edge = smoothstep(10., 17., abs(vW.x));
        vec3 c = mix(deep, shal, .35 + .4*n + .4*edge);
        float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6))) * (1.-edge*.5);
        c = mix(c, glint, streak*.75);
        gl_FragColor = vec4(c,1.);
        #include <fog_fragment>
      }`,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 2300), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = 0;
  water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);
  const bankGeo = (s) => {
    const shape = new THREE.Shape(); shape.moveTo(14.5 * s, -1.2); shape.lineTo(20.5 * s, DECK - 0.02); shape.lineTo(1150 * s, DECK - 0.02); shape.lineTo(1150 * s, -1.2);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 2300, bevelEnabled: false }); g.translate(0, 0, -1150); return g;
  };
  const bankMat = M.grass.clone(); bankMat.map = M.grass.map.clone(); bankMat.map.repeat.set(0.25, 0.25); bankMat.map.needsUpdate = true;
  for (const s of [-1, 1]) add(bankGeo(s), [M.dirt, bankMat], 0, 0, 0, world, { cast: false });
  add(new THREE.PlaneGeometry(40, 4.2), M.dirt, -46, DECK + 0.01, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(40, 4.2), M.dirt, 46, DECK + 0.01, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) add(tbox(7, DECK + 1.5, 6.4, 2.4), M.stone, s * 21.2, (DECK - 1.5) / 2 - 0.25, 0, world);
  add(tbox(HALF * 2 - 2, 0.28, BW * 2, 1), M.plank, 0, DECK - 0.14, 0, world);
  M.plank.map.rotation = Math.PI / 2;
  for (const z of [-1.6, 0, 1.6]) add(tbox(HALF * 2 - 4, 0.45, 0.35, 2), M.beam, 0, DECK - 0.5, z, world);
  const PILES_X = [-12, -6, 0, 6, 12], piles = [];
  for (const x of PILES_X) {
    add(tbox(0.5, 0.45, BW * 2 + 0.6, 2), M.beam, x, DECK - 0.95, 0, world);
    for (const z of [-1.8, 0, 1.8]) piles.push(add(new THREE.CylinderGeometry(0.3, 0.34, DECK + 1.2, 12, 1), z === 0 ? M.rotB : M.rot, x, (DECK - 1.2) / 2 - 0.6, z, world));
    for (const s of [-1, 1]) { const b = add(tbox(0.18, 6.0, 0.22, 2), M.beamDark, x + 0.32, 2.8, 0, world); b.rotation.x = s * Math.atan2(3.6, 5.6); }
  }
  const braces = [];
  for (let i = 0; i < PILES_X.length - 1; i++) for (const z of [-1.8, 1.8]) {
    const x0 = PILES_X[i], x1 = PILES_X[i + 1], L = Math.hypot(6, 3.4);
    const b = add(tbox(L, 0.22, 0.18, 2), M.beamDark, (x0 + x1) / 2, 3.2, z + Math.sign(z) * 0.36, world); b.rotation.z = (i % 2 ? 1 : -1) * Math.atan2(3.4, 6);
    braces.push(b);
  }
  const fung = toon({ color: '#e9dcb8' }), mossM = toon({ color: '#557a2e' });
  { const r = P.rng(31); for (const pm of piles) for (let k = 0; k < 4; k++) {
    const y = 1 + r() * 3.5, a = r() * 6.28, f = add(new THREE.SphereGeometry(0.22 + r() * 0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), fung, pm.position.x + Math.cos(a) * 0.3, y, pm.position.z + Math.sin(a) * 0.3, world);
    f.scale.set(1, 0.35, 1); f.rotation.y = a;
    if (k < 2) { const mo = add(new THREE.ConeGeometry(0.12, 0.6 + r() * 0.5, 5), mossM, pm.position.x + Math.cos(a + 2) * 0.32, DECK - 1.4 - r() * 0.4, pm.position.z + Math.sin(a + 2) * 0.32, world); mo.rotation.x = Math.PI; }
  } }
  for (let x = -HALF + 2; x <= HALF - 2; x += 2.5) for (const z of [-BW + 0.12, BW - 0.12]) add(tbox(0.16, 1.15, 0.16, 1), M.beam, x, DECK + 0.57, z, world);
  for (const z of [-BW + 0.12, BW - 0.12]) { add(tbox(HALF * 2 - 4, 0.16, 0.2, 2), M.beam, 0, DECK + 1.12, z, world); add(tbox(HALF * 2 - 4, 0.1, 0.12, 2), M.beam, 0, DECK + 0.6, z, world); }
  const gate = new THREE.Group(); world.add(gate);
  const gateStone = [];
  for (const z of [-2.95, 2.95]) { gateStone.push(add(tbox(1.1, 5.2, 1.1, 1.6), M.stone, -20.2, DECK + 2.6, z, gate)); gateStone.push(add(tbox(1.4, 0.4, 1.4, 1.6), M.stone, -20.2, DECK + 5.3, z, gate)); }
  gateStone.push(add(tbox(1.2, 0.9, 7.2, 1.6), M.stone, -20.2, DECK + 5.9, 0, gate));
  const eagle = add(new THREE.ConeGeometry(0.35, 0.9, 4), M.bronze, -20.2, DECK + 6.8, 0, gate);
  const bannerG = new THREE.Group(); bannerG.position.set(-22.6, DECK, -3.3); world.add(bannerG);
  add(new THREE.CylinderGeometry(0.07, 0.07, 6.2, 8), M.wood, 0, 3.1, 0, bannerG);
  add(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), M.wood, 0, 5.9, 0, bannerG).rotation.x = Math.PI / 2;
  const bannerCloth = add(new THREE.PlaneGeometry(1.4, 2.8, 8, 8), M.banner, 0.06, 4.4, 0, bannerG); bannerCloth.rotation.y = Math.PI / 2;
  bannerCloth.userData.cloth = bannerCloth.geometry.attributes.position.array.slice();
  const hut = new THREE.Group(); hut.position.set(-25.5, DECK, -6.2); world.add(hut);
  add(tbox(4, 3.2, 3.4, 2), M.stone, 0, 1.6, 0, hut);
  const hr = add(new THREE.ConeGeometry(3.2, 1.6, 4), M.roof, 0, 4.0, 0, hut); hr.rotation.y = Math.PI / 4; hr.scale.set(1, 1, 0.85);
  add(box(1, 1.9, 0.1), M.door, 0.6, 0.95, 1.72, hut);
  const TEMPLE = new THREE.Vector3(62, 0, -16);
  add(new THREE.SphereGeometry(30, 32, 16), M.hill, TEMPLE.x + 4, -10, TEMPLE.z - 4, world, { cast: false }).scale.set(1, 0.85, 0.8);
  const temple = new THREE.Group(); temple.position.set(TEMPLE.x, 15.2, TEMPLE.z); temple.rotation.y = rx(-80); world.add(temple);
  add(tbox(14, 1.6, 22, 2), M.marbleTop, 0, 0.8, 0, temple);
  for (let i = 0; i < 4; i++) add(tbox(14, 0.3, 1.4, 2), M.marbleTop, 0, 0.15 + i * 0.3, 11.3 + 0.7 - i * 0.35, temple);
  const cella = add(tbox(9, 7, 13, 2), M.plaster, 0, 5.1, -3.5, temple);
  const columns = [], colGeo = new THREE.CylinderGeometry(0.55, 0.62, 7, 14); colGeo.translate(0, 3.5, 0);
  const colPos = [];
  for (let i = 0; i < 6; i++) colPos.push([-5.6 + i * 2.24, 9.5]);
  for (let i = 0; i < 5; i++) { colPos.push([-5.6, 7 - i * 3.6]); colPos.push([5.6, 7 - i * 3.6]); }
  for (const [x, z] of colPos) { const c = add(colGeo, M.marble, x, 1.6, z, temple); c.userData.base = c.position.clone(); columns.push(c); }
  const entab = add(tbox(13, 1.1, 21, 2), M.marbleTop, 0, 9.15, -0.5, temple);
  const pedShape = new THREE.Shape(); pedShape.moveTo(-6.8, 0); pedShape.lineTo(6.8, 0); pedShape.lineTo(0, 2.6); pedShape.closePath();
  const roofG = new THREE.Group(); roofG.position.set(0, 9.7, -0.5); temple.add(roofG);
  add(new THREE.ExtrudeGeometry(pedShape, { depth: 21.6, bevelEnabled: false }), M.marbleTop, 0, 0, -10.8, roofG);
  for (const s of [-1, 1]) { const rf = add(tbox(7.4, 0.35, 22.2, 2), M.roof, s * 3.35, 1.3, 0, roofG); rf.rotation.z = -s * Math.atan2(2.6, 6.8); }
  entab.userData.base = entab.position.clone(); roofG.userData.base = roofG.position.clone();
  const rh = P.rng(12);
  const house = (x, z, w, d, h, rot, mat = M.plaster) => {
    const g = new THREE.Group(); g.position.set(x, DECK, z); g.rotation.y = rot; world.add(g);
    add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
    const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.5, 1.8, 4), M.roof, 0, h + 0.9, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
    add(box(0.9, 1.8, 0.1), M.door, 0, 0.9, d / 2 + 0.03, g, { cast: false });
    for (const s of [-1, 1]) add(box(0.6, 0.7, 0.1), M.window, s * w * 0.3, h * 0.62, d / 2 + 0.03, g, { cast: false });
  };
  [[-34, -12], [-41, 9], [-48, -14], [-56, 6], [-63, -20], [-70, 0], [-52, 24], [-75, 18]].forEach(([x, z], i) =>
    house(x, z, 4 + rh() * 3, 4 + rh() * 2.5, 3.2 + rh() * 2.4, rh() * 0.6 - 0.3 + (z > 0 ? Math.PI : 0), i % 2 ? M.plaster : M.plaster2));
  [[34, 14], [42, 24], [36, -30], [48, 32], [30, 30]].forEach(([x, z], i) => house(x, z, 4 + rh() * 3, 4 + rh() * 2, 3 + rh() * 2, rh() * 3, i % 2 ? M.plaster2 : M.plaster));
  const cypress = (x, z, h = 7, y = DECK) => { const g = new THREE.Group(); g.position.set(x, y, z); world.add(g); add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g); const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g); c.scale.set(0.95, h / 2, 0.95); };
  const pine = (x, z, h = 6, y = DECK) => { const g = new THREE.Group(); g.position.set(x, y, z); world.add(g); const t = add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.08; const c = add(new THREE.SphereGeometry(1, 12, 8), M.pine, 0.3, h + 0.3, 0, g); c.scale.set(3.2, 1.1, 3.2); };
  const rt = P.rng(44);
  for (let i = 0; i < 34; i++) { const x = -(24 + rt() * 70), z = (rt() - 0.5) * 120; if (Math.abs(z) < 5 && x > -60) continue; (i % 3 ? cypress : pine)(x, z, 5 + rt() * 4); }
  for (let i = 0; i < 30; i++) { const x = 24 + rt() * 70, z = (rt() - 0.5) * 140; if (Math.abs(z) < 5 && x < 60) continue; if (Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < 22) continue; (i % 3 ? cypress : pine)(x, z, 5 + rt() * 4); }
  for (let i = 0; i < 8; i++) { const a = rt() * 6.28; cypress(TEMPLE.x + Math.cos(a) * 16, TEMPLE.z + Math.sin(a) * 14, 6 + rt() * 3, 13); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; if (s < 0) { rt(); rt(); rt(); continue; } add(new THREE.SphereGeometry(0.9 + rt() * 0.8, 10, 8), M.bush, s * (21.5 + rt() * 12), DECK + 0.3, (rt() - 0.5) * 60, world).scale.y = 0.7; }
  for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 160 + rt() * 160; const h = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -12, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.5 + rt() * 0.3; }
  for (let i = 0; i < 14; i++) { const a = rt() * Math.PI * 2, d = 520 + rt() * 200, hh = 120 + rt() * 120, r_ = 110 + rt() * 70; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); world.add(g); add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); }
  const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
  {
    const inGeo = new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const uv = inGeo.attributes.uv, pos = inGeo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - pos.getX(i) / 2.1, 0.5 - pos.getZ(i) / 2.1);
    add(inGeo, M.helmIn, 0, 0, 0, helmet);
    add(new THREE.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.helmOut, 0, 0, 0, helmet);
    const band = add(new THREE.TorusGeometry(1.0, 0.07, 8, 48), toon({ color: '#a88a4a' }), 0, 0.02, 0, helmet); band.rotation.x = Math.PI / 2;
    const crest = add(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 32, 1, false, 0, Math.PI), toon({ color: '#8d4b3f' }), 0, 0.95, 0, helmet);
    crest.rotation.z = Math.PI / 2; crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6);
  }
  return { DECK, waterU, columns, entab, roofG, cella, bannerG, bannerCloth, gateStone, eagle, braces, helmet };
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post (Ink + Selective Bloom + Full-Pipeline Crossfade + Grade + DOF) ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtPrev = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtBloomA = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const rtBloomB = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });

const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };

const bloomExU = { src: { value: rtColor.texture }, thresh: { value: 1.16 } };
const bloomExScene = fs(new THREE.ShaderMaterial({
  uniforms: bloomExU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src; uniform float thresh; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(src, vUv).rgb;
      float m = max(max(c.r, c.g), c.b);
      float w = smoothstep(thresh, thresh + 0.35, m);
      gl_FragColor = vec4(c * w, 1.);
    }`,
}));

const blurU = { src: { value: rtBloomA.texture }, dir: { value: new THREE.Vector2(1, 0) }, res: { value: new THREE.Vector2(W >> 1, H >> 1) } };
const blurScene = fs(new THREE.ShaderMaterial({
  uniforms: blurU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src; uniform vec2 dir, res; varying vec2 vUv;
    void main(){
      vec2 stepUv = dir * 2.0 / res;
      vec3 acc = texture2D(src, vUv).rgb * 0.227027;
      acc += texture2D(src, vUv + stepUv * 1.3846).rgb * 0.316216;
      acc += texture2D(src, vUv - stepUv * 1.3846).rgb * 0.316216;
      acc += texture2D(src, vUv + stepUv * 3.2308).rgb * 0.070270;
      acc += texture2D(src, vUv - stepUv * 3.2308).rgb * 0.070270;
      gl_FragColor = vec4(acc, 1.);
    }`,
}));

const inkU = {
  col: { value: rtColor.texture }, bloom: { value: rtBloomA.texture },
  nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  fogRange: { value: new THREE.Vector2(40, 240) },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) },
  vig: { value: 0.22 }, flash: { value: 0 }, bloomAmt: { value: 0.34 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, bloom, nd; uniform vec2 res, fogRange; uniform float px, sat, vig, flash, bloomAmt;
  uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.;
    float d = c.a; vec3 n = normalize(c.rgb * 2. - 1.);
    float e = 0.; float rr = r * clamp(7. / d, .62, 1.25);
    // Grazing-angle compensation: horizontal ground planes at low camera angles have large perspective depth steps
    float viewFacing = clamp(abs(n.z), 0.06, 1.0);
    float samePlaneTol = mix(0.24, 0.014, smoothstep(0.06, 0.45, viewFacing));
    for (int i = 0; i < 16; i++){
      float a = float(i) * .785398 + (i > 7 ? .39 : 0.); float k = i > 7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a)) * rr * k / res; vec4 s = texture2D(nd, uv + o);
      float ds = s.a; bool card = dot(s.rgb, s.rgb) < .01;
      if (card && ds > 0.) continue;
      bool skyMiss = card;
      if (card) ds = 1e4;
      vec3 ns = skyMiss ? n : normalize(s.rgb * 2. - 1.);
      float nDot = dot(n, ns);
      float relJump = (ds - d) / max(d, 0.01);
      if (!skyMiss && nDot > 0.96) {
        e = max(e, smoothstep(samePlaneTol, samePlaneTol * 2.2, relJump));
      } else if (skyMiss) {
        float skyFade = 1.0 - smoothstep(45.0, 115.0, d);
        e = max(e, smoothstep(.008, .024, relJump) * skyFade);
      } else {
        e = max(e, smoothstep(.008, .024, relJump));
        if (abs(ds - d) / max(d, 0.01) < .06) e = max(e, smoothstep(.88, .72, nDot) * .9);
      }
    }
    float distFade = 1.0 - smoothstep(max(45.0, fogRange.x * 0.9), max(110.0, fogRange.y * 0.65), d) * 0.88;
    return e * distFade;
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    c += texture2D(bloom, vUv).rgb * bloomAmt;
    if (flash < -0.5) c = vec3(e);
    // v4.0 Filmic soft-knee highlight curve + rich vibrance without crushing darks
    float mx = max(c.r, max(c.g, c.b));
    float mn = min(c.r, min(c.g, c.b));
    float l = dot(c, vec3(.299,.587,.114));
    float vibrance = 1.0 + (sat - 1.0) * (1.0 - smoothstep(0.15, 0.85, mx - mn));
    c = mix(vec3(l), c, clamp(vibrance, 0.25, 1.55));
    c = c*gain + lift;
    vec3 shoulder = c / (1.0 + max(c - 0.82, vec3(0.0)) * 0.42);
    c = mix(c, shoulder, 0.5);
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), max(0., flash));
    gl_FragColor = vec4(c,1.); }`,
}));

const dofU = { src: { value: rtInk.texture }, prevSrc: { value: rtPrev.texture }, dissolve: { value: 0 }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, prevSrc, nd; uniform vec2 res; uniform float dissolve, focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    vec3 colDof;
    if (cinf < .5 || c0 < .6) {
      colDof = texture2D(src, vUv).rgb;
    } else {
      vec3 acc = vec3(0.); float wsum = 0.;
      for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
        vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
        float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
        acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
      colDof = acc / max(wsum, 1e-3);
    }
    if (dissolve > 0.001) {
      colDof = mix(texture2D(prevSrc, vUv).rgb, colDof, smoothstep(0., 1., dissolve));
    }
    gl_FragColor = linearToOutputTexel(vec4(colDof, 1.)); }`,
}));
dofScene.children[0].material.toneMapped = false;

// ---------- light & actor sync ----------
const tmpV = new THREE.Vector3(), tmpC1 = new THREE.Color(), tmpC2 = new THREE.Color();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  inkU.fogRange.value.set(L.fogNear, L.fogFar);
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  inkU.bloomAmt.value = L.bloom ?? 0.34; bloomExU.thresh.value = L.bloomThresh ?? 1.16;
  if (v1Refs) {
    v1Refs.waterU.deep.value.set(L.waterDeep); v1Refs.waterU.shal.value.set(L.waterShal); v1Refs.waterU.glint.value.set(L.glint);
  }
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 34, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function updateV1SoldierWorld(S, f) {
  const { columns, entab, roofG, cella, bannerG, bannerCloth, gateStone, eagle, braces, helmet, waterU } = v1Refs;
  const k = S.collapse;
  columns.forEach((c, i) => {
    const ord = (i * 7) % columns.length, t = Math.min(1, Math.max(0, (k * 1.6 - ord / columns.length * 0.6)));
    const e = t * t; c.rotation.set(0, 0, 0); c.position.copy(c.userData.base);
    if (t > 0) { const dir = (i % 3) - 1 || 1; c.rotation.z = dir * e * 1.45; c.rotation.x = ((i % 2) * 2 - 1) * e * 0.35; c.position.y -= e * 0.4; }
  });
  const kr = Math.min(1, Math.max(0, k * 1.4 - 0.15)), er = kr * kr;
  entab.position.copy(entab.userData.base); entab.position.y -= er * 7.6; entab.rotation.set(er * 0.1, 0, er * 0.22);
  roofG.position.copy(roofG.userData.base); roofG.position.y -= er * 8.2; roofG.rotation.set(-er * 0.12, 0, -er * 0.38);
  cella.scale.y = 1 - er * 0.45; cella.position.y = 5.1 - er * 1.6;
  bannerG.visible = S.banner !== 'gone';
  bannerG.rotation.x = S.banner === 'fall' ? -Math.min(1.45, Math.pow(Math.max(0, S.bannerFall), 2) * 1.45) : 0;
  const pa = bannerCloth.geometry.attributes.position, base = bannerCloth.userData.cloth;
  for (let i = 0; i < pa.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pa.setZ(i, Math.sin(f * 0.18 + x * 3.2 + y * 1.3) * 0.08 * (x + 0.7)); }
  pa.needsUpdate = true;
  for (const m of gateStone) m.material = S.old ? M.stoneMoss : M.stone;
  eagle.visible = !S.old;
  const br = braces[2]; br.userData.p0 = br.userData.p0 || br.position.clone(); br.userData.r0 = br.userData.r0 ?? br.rotation.z;
  br.position.copy(br.userData.p0); br.rotation.set(0, 0, br.userData.r0);
  if (S.braceFall > 0) { const t = S.braceFall; br.position.y -= 0.5 * 9.8 * t * t * 0.55; br.position.x += t * 0.6; br.rotation.z = br.userData.r0 + t * 1.3; br.rotation.x = t * 0.5; br.visible = br.position.y > -0.4; }
  else br.visible = true;
  waterU.t.value = f / 30;
  helmet.visible = !!S.helmet;
  if (S.helmet) { helmet.position.set(S.helmet.x, S.helmet.y, S.helmet.z); helmet.rotation.set(S.helmet.rx || 0, S.helmet.ry || 0, S.helmet.rz || 0); helmet.scale.setScalar(S.helmet.s || 0.17); }
}

/** Compute 2D canvas light angle (radians) matching the real 3D sun relative to the camera & card flip. */
export function cardLightAngle(camPos, actorPos, flip = false, sunDir = skyU.sunDir.value) {
  const yaw = Math.atan2(camPos.x - actorPos[0], camPos.z - actorPos[2]);
  const s = flip ? -1 : 1;
  const cx = s * (sunDir.x * Math.cos(yaw) - sunDir.z * Math.sin(yaw));
  const cy = sunDir.y;
  return Math.atan2(-cy, cx);
}

/** Auto-tint 2D cards subtly by scene sky/sun luminance while protecting skin/fur whites from muddy purple casts. */
function sceneCardTint(L, explicitTint) {
  if (explicitTint) return tmpC1.set(explicitTint);
  tmpC1.set(L.sky).lerp(tmpC2.set(L.sun), Math.min(0.68, (L.sunI || 0) * 0.28));
  const lum = (L.hemi * 0.42 + (L.sunI || 0) * 0.28);
  const scale = Math.max(0.64, Math.min(1.04, lum));
  tmpC1.lerp(tmpC2.set('#fffcf6'), 0.56).multiplyScalar(scale);
  return tmpC1;
}

function drawActors(list, cam, L, groundDefault) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.sx ?? 1) * (a.flip ? -1 : 1), s * (a.sy ?? 1), s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    if (a.lit === false) c.mat.color.set(a.tint || '#ffffff');
    else c.mat.color.copy(sceneCardTint(L, a.tint));
    c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    const gY = a.ground ?? groundDefault;
    if (a.blob !== false && a.y < gY + 0.5) {
      c.blob.visible = true; c.blob.position.set(a.x, gY + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

function renderSceneToTarget(f, target) {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f);
  if (typeof STORY.updateWorld === 'function') STORY.updateWorld(W_, f, { scene, world, camera, clouds, customWorldHandle });
  else if (v1Refs) updateV1SoldierWorld(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  const actCtx = { cam: camera, sunDir: skyU.sunDir.value, light: L, cardLightAngle };
  drawActors([...(typeof actorsAt === 'function' ? actorsAt(f, T, actCtx) : []), ...(typeof fxAt === 'function' ? fxAt(f, T, actCtx) : [])], camera, L, customWorldHandle?.groundY ?? v1Refs?.DECK ?? 0);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  return { S, L, C };
}

function renderInkedToTarget(f, destInkRt) {
  const { L, C } = renderSceneToTarget(f, rtColor);

  // Normal + Depth pass
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const ds = fs(new THREE.MeshBasicMaterial({ map: rtNd.texture })); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return { L, C, debugNd: true }; }

  // Selective bloom pass (extract -> blur H -> blur V)
  renderer.setRenderTarget(rtBloomA); renderer.render(bloomExScene, fsCam);
  blurU.src.value = rtBloomA.texture; blurU.dir.value.set(1, 0); renderer.setRenderTarget(rtBloomB); renderer.render(blurScene, fsCam);
  blurU.src.value = rtBloomB.texture; blurU.dir.value.set(0, 1); renderer.setRenderTarget(rtBloomA); renderer.render(blurScene, fsCam);

  // Ink + Bloom + Grade into destInkRt
  inkU.px.value = L.inkPx ?? 2.4;
  inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0);
  inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(destInkRt); renderer.render(inkScene, fsCam);
  return { L, C, debugNd: false };
}

window.renderFrame = (f) => {
  const C0 = camAt(f);
  const useDissolve = C0.dissolveFrom !== undefined && C0.dissolve > 0;
  if (useDissolve) {
    renderInkedToTarget(C0.dissolveFrom, rtPrev);
  }

  const res = renderInkedToTarget(f, rtInk);
  if (res.debugNd) return true;

  // Lens DOF + Full-Pipeline Dissolve Mix to screen
  const D = dofAt(f);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  dofU.dissolve.value = useDissolve ? C0.dissolve : 0;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};

// Async init: preload models/textures before marking window.ready
(async () => {
  try {
    const ctx = { THREE, scene, world, camera, M, T, P, FX, FPS, add, box, tbox, toon, texM, clouds, sky, patchToon, LIGHT_PRESETS_V5, cardLightAngle };
    if (typeof STORY.preload === 'function') await STORY.preload(ctx);
    if (typeof STORY.buildWorld === 'function') customWorldHandle = await STORY.buildWorld(ctx);
    else v1Refs = buildDefaultSoldierWorld();
    window.__GARRYDOX__ = { THREE, scene, world, camera, renderer, cards, customWorldHandle, STORY, FPS, TOTAL };
    window.FPS = FPS;
    window.TOTAL = TOTAL;
    window.ready = true;
  } catch (err) {
    console.error('INIT_ERR', err);
    window.err = String(err);
  }
})();
