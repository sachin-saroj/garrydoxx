/**
 * GarryDox v6.0 Hybrid 3D + 2.5D Skeletal Engine (Three r170 + N8AO + ACES Filmic + PBR-Lite).
 * Coexists alongside legacy v5.2 main.js without breaking existing published projects.
 */
import {
  THREE,
  GLTFLoader,
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  ToneMappingEffect,
  ToneMappingMode,
  SMAAEffect,
  VignetteEffect,
  N8AOPostPass,
  computeBoundsTree,
  disposeBoundsTree,
  acceleratedRaycast,
} from './lib/hybrid_bundle.js';
import * as CHAR from './char25d.js';
import * as CAM from './cam.js';
import * as ENVS from './envs3d.js';
import * as VFX from './vfx.js';
import * as HEROES from './heroes3d.js';
import { createMaterialLibrary } from './materials.js';
import * as STORY from './story.js';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const W = 1080, H = 1920;
const FPS = Math.max(1, Number(STORY.FPS) || 30);
const TOTAL = Math.max(1, Number(STORY.TOTAL) || 180);

export const LIGHT_PRESETS_V6 = {
  day: {
    skyTop: '#3378de', skyHor: '#dfeeff', hemiSky: '#c6defe', hemiGround: '#8c7a64', hemi: 1.55,
    sun: '#fff4df', sunI: 3.1, az: 38, el: 44, fog: '#cce0f7', fogNear: 48, fogFar: 240,
    exposure: 1.15, aoIntensity: 1.35, vig: 0.14,
  },
  golden: {
    skyTop: '#2e58ad', skyHor: '#ffc988', hemiSky: '#b0c4f0', hemiGround: '#7d5640', hemi: 1.48,
    sun: '#ffbf78', sunI: 3.3, az: 24, el: 26, fog: '#e3b89a', fogNear: 46, fogFar: 220,
    exposure: 1.15, aoIntensity: 1.35, vig: 0.15,
  },
  interior_warm: {
    skyTop: '#2e4170', skyHor: '#dfbe99', hemiSky: '#8fa4d8', hemiGround: '#705842', hemi: 1.38,
    sun: '#ffe2b0', sunI: 3.25, az: 36, el: 38, fog: '#6e5c4a', fogNear: 38, fogFar: 170,
    exposure: 1.16, aoIntensity: 1.45, vig: 0.18,
  },
  storm: {
    skyTop: '#1d2d4a', skyHor: '#5a7399', hemiSky: '#8faad1', hemiGround: '#323c4c', hemi: 1.25,
    sun: '#b8d0f2', sunI: 1.75, az: 45, el: 35, fog: '#3a4d6b', fogNear: 30, fogFar: 145,
    exposure: 1.04, aoIntensity: 1.45, vig: 0.24,
  },
  night_moon: {
    skyTop: '#0b1633', skyHor: '#254278', hemiSky: '#5277b8', hemiGround: '#162033', hemi: 0.95,
    sun: '#b3ceff', sunI: 1.45, az: -42, el: 36, fog: '#142342', fogNear: 28, fogFar: 135,
    exposure: 1.02, aoIntensity: 1.45, vig: 0.28,
  },
  night_headlight: {
    skyTop: '#0a142e', skyHor: '#233d70', hemiSky: '#4f70ad', hemiGround: '#161e2e', hemi: 0.92,
    sun: '#a8c6fa', sunI: 1.15, az: -40, el: 32, fog: '#12203b', fogNear: 26, fogFar: 130,
    exposure: 1.06, aoIntensity: 1.4, vig: 0.26,
  },
};

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: false, stencil: false, depth: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const world = new THREE.Group();
world.name = 'World';
scene.add(world);
const camera = new THREE.PerspectiveCamera(42, W / H, 0.08, 1200);

// Procedural Sky+Ground PMREM IBL so PBR stone, rails, bronze & skin get soft bounce light
(() => {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.HemisphereLight('#d6e8ff', '#8f725a', 2.4));
  const envGeo = new THREE.SphereGeometry(20, 16, 12);
  const envMat = new THREE.MeshBasicMaterial({ color: '#9ab6e0', side: THREE.BackSide });
  envScene.add(new THREE.Mesh(envGeo, envMat));
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();
})();

// Sky dome shader
const skyU = {
  top: { value: new THREE.Color('#2f6fd0') },
  hor: { value: new THREE.Color('#dbe9f6') },
  flash: { value: 0 },
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(750, 24, 16),
  new THREE.ShaderMaterial({
    uniforms: skyU,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top, hor; uniform float flash; varying vec3 vD;
      void main(){
        float h = clamp(vD.y * 0.85 + 0.15, 0.0, 1.0);
        vec3 col = mix(hor, top, pow(h, 0.65));
        col += vec3(0.75, 0.86, 1.0) * flash;
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false,
  })
);
sky.userData.sky = true;
sky.userData.ndSkip = true;
scene.add(sky);

const hemi = new THREE.HemisphereLight('#b4d0f7', '#7a6855', 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d9', 2.35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00045;
sun.shadow.normalBias = 0.025;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 140;
sun.shadow.camera.left = sun.shadow.camera.bottom = -28;
sun.shadow.camera.right = sun.shadow.camera.top = 28;
scene.add(sun);
scene.add(sun.target);

function applyLightPreset(name, overrides = {}) {
  const p = { ...(LIGHT_PRESETS_V6[name] || LIGHT_PRESETS_V6.day), ...overrides };
  skyU.top.value.set(p.skyTop);
  skyU.hor.value.set(p.skyHor);
  skyU.flash.value = p.lightningFlash ?? 0;
  hemi.color.set(p.hemiSky);
  hemi.groundColor.set(p.hemiGround);
  hemi.intensity = p.hemi;
  sun.color.set(p.sun);
  sun.intensity = p.sunI;
  if (!scene.fog) scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
  else { scene.fog.color.set(p.fog); scene.fog.near = p.fogNear; scene.fog.far = p.fogFar; }
  const az = ((p.az ?? 36) * Math.PI) / 180;
  const el = ((p.el ?? 40) * Math.PI) / 180;
  const dist = 42;
  const anchor = p.shadowAt || [camera.position.x, 0, camera.position.z];
  sun.position.set(anchor[0] + Math.cos(el) * Math.sin(az) * dist, anchor[1] + Math.sin(el) * dist, anchor[2] + Math.cos(el) * Math.cos(az) * dist);
  sun.target.position.set(anchor[0], anchor[1], anchor[2]);
  sun.target.updateMatrixWorld();
  renderer.toneMappingExposure = p.exposure ?? 1.0;
  if (n8Pass) n8Pass.configuration.intensity = p.aoIntensity ?? 2.2;
  if (vigEffect) vigEffect.darkness = 0.35 + (p.vig ?? 0.22) * 0.7;
}

// Postprocessing pipeline: HalfFloat EffectComposer + N8AO + Bloom + Vignette + ACES + SMAA
const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const n8Pass = new N8AOPostPass(scene, camera, W, H);
n8Pass.configuration.aoRadius = 1.35;
n8Pass.configuration.distanceFalloff = 1.0;
n8Pass.configuration.intensity = 2.2;
n8Pass.configuration.halfRes = true;
composer.addPass(n8Pass);

const bloomEffect = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.08, intensity: 0.32 });
const vigEffect = new VignetteEffect({ eskil: false, offset: 0.32, darkness: 0.5 });
const toneEffect = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const smaaEffect = new SMAAEffect();
composer.addPass(new EffectPass(camera, bloomEffect, vigEffect, toneEffect, smaaEffect));

// Dissolve blend canvas buffer for smooth shot transitions without extra render-target headaches
const gltfLoader = new GLTFLoader();
const glbCache = new Map();
async function loadGLB(url) {
  if (!glbCache.has(url)) {
    const gltf = await new Promise((res, rej) => gltfLoader.load(url, res, undefined, rej));
    glbCache.set(url, gltf.scene);
  }
  const cl = glbCache.get(url).clone(true);
  cl.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  cl.userData.assetUrl = url;
  return cl;
}

let customWorldHandle = null;
const rigs = [];

const MAT = createMaterialLibrary(THREE);

const ctx = {
  THREE, scene, world, camera, renderer,
  CHAR, CAM, ENVS, VFX, HEROES, MAT,
  LIGHT_PRESETS_V6,
  loadGLB,
  registerRig: (rig) => { if (rig) rigs.push(rig); return rig; },
  applyLightPreset,
};

window.renderFrame = (f) => {
  const c = typeof STORY.camAt === 'function' ? STORY.camAt(f, CAM) : { pos: [0, 2, 7], look: [0, 1, 0], fov: 42 };
  camera.position.set(...c.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...c.look);
  if (c.roll) camera.rotateZ((c.roll * Math.PI) / 180);
  camera.fov = c.fov ?? 42;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  if (typeof STORY.lightAt === 'function') {
    const lCfg = STORY.lightAt(f, LIGHT_PRESETS_V6, c);
    applyLightPreset(lCfg.preset || 'day', lCfg);
  } else {
    applyLightPreset('day', { shadowAt: [c.look[0], 0, c.look[2]] });
  }

  if (typeof STORY.updateWorld === 'function') {
    STORY.updateWorld(f, f / FPS, ctx, customWorldHandle);
  }
  sky.position.copy(camera.position);
  composer.render();
  return true;
};

(async () => {
  try {
    if (typeof STORY.preload === 'function') await STORY.preload(ctx);
    if (typeof STORY.buildWorld === 'function') customWorldHandle = await STORY.buildWorld(ctx);
    window.__GARRYDOX__ = { THREE, scene, world, camera, renderer, cards: [], rigs, customWorldHandle, STORY, FPS, TOTAL };
    window.FPS = FPS;
    window.TOTAL = TOTAL;
    window.ready = true;
  } catch (err) {
    console.error('HYBRID_INIT_ERR', err);
    window.err = String(err);
  }
})();
