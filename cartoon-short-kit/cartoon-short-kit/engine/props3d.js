// v5.2 Procedural Hero Props, CC0 GLB Model Loader, Instanced Foliage, Weather, God Rays, Wet Road & BVH Grounding.
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/jsm/loaders/GLTFLoader.js';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from './lib/jsm/three-mesh-bvh.module.js';

if (!THREE.BufferGeometry.prototype.computeBoundsTree) {
  THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
  THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
  THREE.Mesh.prototype.raycast = acceleratedRaycast;
}

const loader = new GLTFLoader();
const modelCache = new Map();

export const toonGrad = (() => {
  const d = new Uint8Array([84, 84, 84, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

let _toonGradV4 = null;
export function getToonGradV4() {
  if (_toonGradV4) return _toonGradV4;
  const d = new Uint8Array([
    92, 108, 146, 255,
    142, 160, 192, 255,
    210, 214, 218, 255,
    248, 246, 236, 255,
    255, 252, 240, 255,
  ]);
  const t = new THREE.DataTexture(d, 5, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  _toonGradV4 = t;
  return _toonGradV4;
}

/** World-space painterly macro-noise, ground-contact AO, and cel rim gloss shader patch. */
export function patchToon(mat, opts = {}) {
  if (!mat || mat.userData?.v5Patched) return mat;
  mat.userData.v5Patched = true;
  const macro = opts.macro ?? 0.045;
  const groundAO = opts.groundAO ?? 0.20;
  const groundY = opts.groundY ?? 0.0;
  const groundH = opts.groundH ?? 0.72;
  const gloss = opts.gloss ?? 0.0;
  const prevCompile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => `v5_${macro}_${groundAO}_${groundH}_${gloss}`;
  mat.onBeforeCompile = (sh, renderer_) => {
    if (prevCompile) prevCompile(sh, renderer_);
    sh.uniforms.v5Macro = { value: macro };
    sh.uniforms.v5Ground = { value: new THREE.Vector3(groundAO, groundY, Math.max(0.05, groundH)) };
    sh.uniforms.v5Gloss = { value: gloss };
    sh.vertexShader = 'varying vec3 v5WPos;\nvarying vec3 v5WNrm;\n' + sh.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n{\nvec4 v5p = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nv5p = instanceMatrix * v5p;\n#endif\nv5WPos = (modelMatrix * v5p).xyz;\nv5WNrm = normalize(mat3(modelMatrix) * objectNormal);\n}'
    );
    sh.fragmentShader = `varying vec3 v5WPos;\nvarying vec3 v5WNrm;\nuniform float v5Macro;\nuniform vec3 v5Ground;\nuniform float v5Gloss;\nfloat v5Hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }\nfloat v5Noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(v5Hash(i),v5Hash(i+vec2(1.,0.)),f.x),mix(v5Hash(i+vec2(0.,1.)),v5Hash(i+vec2(1.,1.)),f.x),f.y); }\n`
      + sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (v5Macro > 0.0) {
          vec2 mq = abs(v5WNrm.y) > 0.65 ? v5WPos.xz : vec2(v5WPos.x + v5WPos.z, v5WPos.y);
          float n = v5Noise(mq * 0.18) * 0.65 + v5Noise(mq * 0.55 + 2.3) * 0.35;
          diffuseColor.rgb *= 1.0 + v5Macro * (abs(v5WNrm.y) > 0.65 ? 1.35 : 1.0) * (n - 0.5) * 2.0;
        }
        if (v5Ground.x > 0.0 && abs(v5WNrm.y) < 0.72) {
          float gOcc = 1.0 - smoothstep(v5Ground.y, v5Ground.y + v5Ground.z, v5WPos.y);
          diffuseColor.rgb *= 1.0 - v5Ground.x * gOcc;
        }`
      ).replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        if (v5Gloss > 0.0) {
          float v5Fr = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 3.6);
          reflectedLight.directDiffuse += vec3(0.85, 0.90, 1.0) * v5Fr * 0.22 * v5Gloss;
        }`
      );
  };
  return mat;
}

export const toonMat = (opts = {}, patchOpts = {}) =>
  patchToon(new THREE.MeshToonMaterial({ gradientMap: getToonGradV4(), ...opts }), patchOpts);

/** Emissive HDR material (>1.0 color multiplier triggers selective Unreal-style bloom in post). */
export const emissiveMat = (color, intensity = 1.6) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false });

/** Convert PBR meshes inside a loaded GLB into inked cel-shaded 5-stop MeshToonMaterial with macro/AO patch & BVH. */
export function toonifyGroup(root, { grad = null, castShadow = true, receiveShadow = true, emissiveBoost = 1.6, patchOpts = {} } = {}) {
  const useGrad = grad || getToonGradV4();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.geometry && !o.geometry.boundsTree) {
      try { o.geometry.computeBoundsTree(); } catch { /* ignore degenerate */ }
    }
    o.castShadow = castShadow;
    o.receiveShadow = receiveShadow;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const next = mats.map((m) => {
      if (!m) return toonMat({ gradientMap: useGrad }, patchOpts);
      const hasEmissive = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b > 0.05) && (m.emissiveIntensity ?? 1) > 0;
      if (hasEmissive) {
        return new THREE.MeshBasicMaterial({
          color: m.emissive.clone().multiplyScalar(Math.max(1.3, emissiveBoost)),
          map: m.emissiveMap || null,
          toneMapped: false,
        });
      }
      const tm = patchToon(new THREE.MeshToonMaterial({
        color: m.color ? m.color.clone() : new THREE.Color('#ffffff'),
        map: m.map || null,
        gradientMap: useGrad,
        transparent: !!m.transparent,
        opacity: m.opacity ?? 1,
        side: m.side ?? THREE.FrontSide,
      }), { macro: 0.035, groundAO: 0.16, gloss: 0.14, ...patchOpts });
      if (tm.map) tm.map.colorSpace = THREE.SRGBColorSpace;
      return tm;
    });
    o.material = Array.isArray(o.material) ? next : next[0];
  });
  return root;
}

/** Load & cache a .glb/.gltf model cleanly, returning an auto-grounded clone scaled to targetHeight (or width). */
export async function loadModel(url, { targetHeight = null, targetWidth = null, scale = 1, toonify = undefined, toon = undefined, rotationY = 0, airborne = false } = {}) {
  let base = modelCache.get(url);
  if (!base) {
    base = await new Promise((resolve, reject) => loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject));
    modelCache.set(url, base);
  }
  const clone = base.clone(true);
  const doToon = toonify ?? toon ?? true;
  if (doToon) toonifyGroup(clone, { grad: getToonGradV4() });

  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let s = scale;
  if (targetHeight && size.y > 1e-4) s = targetHeight / size.y;
  else if (targetWidth && size.x > 1e-4) s = targetWidth / size.x;

  const wrap = new THREE.Group();
  clone.scale.setScalar(s);
  clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  wrap.rotation.y = rotationY;
  wrap.userData.assetUrl = url;
  if (airborne) wrap.userData.airborne = true;
  wrap.add(clone);
  return wrap;
}

/** Snap any Object3D cleanly onto surfaceY (or raycast down onto terrainTargets via BVH) with zero floating/sinking. */
export function placeOnSurface(obj, surfaceY = 0, terrainTargets = null) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) return obj;
  let targetY = surfaceY;
  if (Array.isArray(terrainTargets) && terrainTargets.length > 0) {
    const cx = (box.min.x + box.max.x) * 0.5;
    const cz = (box.min.z + box.max.z) * 0.5;
    const rc = new THREE.Raycaster(new THREE.Vector3(cx, box.max.y + 5.0, cz), new THREE.Vector3(0, -1, 0));
    rc.firstHitOnly = true;
    const hits = rc.intersectObjects(terrainTargets, true);
    if (hits.length > 0) targetY = hits[0].point.y;
  }
  obj.position.y += (targetY - box.min.y);
  obj.updateMatrixWorld(true);
  return obj;
}

/** Instanced 3D wind-swaying grass field (far richer than flat grass planes). */
export function createGrassField(parent, {
  count = 1600,
  xRange = [-18, 18],
  zRange = [-60, 40],
  excludeX = null, // e.g. [-3.4, 3.4] to leave a road clear
  y = 0,
  seed = 101,
  colorA = '#5f9e36',
  colorB = '#89bf44',
  bladeW = 0.09,
  bladeH = 0.45,
} = {}) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

  // Tapered triangle-blade geometry rooted at y = 0
  const g = new THREE.BufferGeometry();
  const hw = bladeW * 0.5;
  const verts = new Float32Array([
    -hw, 0, 0,
     hw, 0, 0,
     hw * 0.55, bladeH * 0.55, 0.03,
    -hw * 0.55, bladeH * 0.55, 0.03,
     0, bladeH, 0.08,
  ]);
  const indices = [0, 1, 2, 0, 2, 3, 3, 2, 4];
  g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  g.setIndex(indices);
  g.computeVertexNormals();

  const uTime = { value: 0 };
  const mat = new THREE.MeshToonMaterial({ gradientMap: getToonGradV4(), side: THREE.DoubleSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = 'uniform float uTime;\nvarying float vHFrac;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float hFrac = clamp(position.y / ${bladeH.toFixed(3)}, 0.0, 1.0);
       vHFrac = hFrac;
       #ifdef USE_INSTANCING
         vec3 iPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
         float sway = (sin(uTime * 2.2 + iPos.x * 0.45 + iPos.z * 0.35) + 0.35 * sin(uTime * 4.1 + iPos.x * 1.1)) * 0.13 * hFrac * hFrac;
         transformed.x += sway;
         transformed.z += sway * 0.5;
       #endif`
    );
    shader.fragmentShader = 'varying float vHFrac;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `gl_FragColor.rgb += vec3(0.10, 0.16, 0.02) * vHFrac * vHFrac;
       #include <dithering_fragment>`
    );
  };

  const mesh = new THREE.InstancedMesh(g, mat, count);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.userData.ndSkip = true; // crisp grass without noisy pixel-wide ink blobbing

  const dummy = new THREE.Object3D();
  const cA = new THREE.Color(colorA), cB = new THREE.Color(colorB), tmp = new THREE.Color();
  let placed = 0;
  for (let i = 0; i < count * 4 && placed < count; i++) {
    const x = xRange[0] + rand() * (xRange[1] - xRange[0]);
    if (excludeX && x > excludeX[0] && x < excludeX[1]) continue;
    const z = zRange[0] + rand() * (zRange[1] - zRange[0]);
    dummy.position.set(x, y, z);
    dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.2);
    const sc = 0.65 + rand() * 0.85;
    dummy.scale.set(sc, sc * (0.8 + rand() * 0.6), sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);
    tmp.copy(cA).lerp(cB, rand());
    mesh.setColorAt(placed, tmp);
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  parent.add(mesh);

  return { mesh, update: (sec) => { uTime.value = sec; } };
}

/** Reflective asphalt highway / wet road shader with yellow center lines, rain ripples & tail/headlight streaks. */
export function createRoad(parent, {
  width = 7.4,
  length = 260,
  y = 0.01,
  wetness = 0.0,
  glowLights = [], // array of { x, z, color, radius }
} = {}) {
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    uTime: { value: 0 },
    uWet: { value: wetness },
    uWidth: { value: width },
    uGlowA: { value: new THREE.Vector4(0, -10, 0, 0) }, // x, z, intensity, hueType
    uGlowB: { value: new THREE.Vector4(0, 10, 0, 0) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float uTime, uWet, uWidth;
      uniform vec4 uGlowA, uGlowB;
      varying vec3 vW; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        float xNorm = (vUv.x - 0.5) * uWidth;
        float grain = noise(vW.xz * 3.8) * 0.065 + noise(vW.xz * 16.0) * 0.04 + noise(vW.xz * 42.0) * 0.02;
        float tireTrack = exp(-pow(abs(abs(xNorm) - uWidth * 0.22) / 0.55, 2.0)) * 0.032;
        vec3 base = mix(vec3(0.21, 0.22, 0.25), vec3(0.08, 0.09, 0.12), uWet) + grain - tireTrack;
        // Subtle warm gravel shoulder outside white edge line
        float shoulder = smoothstep(uWidth * 0.455, uWidth * 0.498, abs(xNorm));
        base = mix(base, vec3(0.42, 0.39, 0.33) + grain * 0.8, shoulder * 0.72);

        // Road markings: twin yellow center lines + crisp white shoulder lines
        float centerGap = abs(abs(xNorm) - 0.14);
        float yellowLine = 1.0 - smoothstep(0.045, 0.06, centerGap);
        float edgeDist = abs(abs(xNorm) - (uWidth * 0.44));
        float whiteLine = 1.0 - smoothstep(0.055, 0.075, edgeDist);

        vec3 col = mix(base, vec3(0.95, 0.74, 0.16), yellowLine * 0.92);
        col = mix(col, vec3(0.92, 0.94, 0.96), whiteLine * 0.9);

        // Wet puddle sheen + stretched specular light streaks
        if (uWet > 0.02) {
          float puddle = smoothstep(0.35, 0.72, noise(vW.xz * 0.28 + 3.1));
          float streakNoise = noise(vec2(vW.x * 2.5, vW.z * 0.18));
          vec3 skySheen = vec3(0.24, 0.30, 0.40) * (0.4 + 0.6 * streakNoise) * puddle * uWet;
          col += skySheen * 0.55;

          // Red taillight / warm headlight ground reflection streak
          float dA = length(vec2((vW.x - uGlowA.x) * 2.4, (vW.z - uGlowA.y) * 0.22));
          col += vec3(1.15, 0.16, 0.12) * exp(-dA * 0.85) * uGlowA.z * (0.5 + 0.5 * streakNoise) * uWet;
          float dB = length(vec2((vW.x - uGlowB.x) * 1.8, (vW.z - uGlowB.y) * 0.25));
          col += vec3(1.1, 0.92, 0.62) * exp(-dB * 0.75) * uGlowB.z * (0.5 + 0.5 * streakNoise) * uWet;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.userData.ndSkip = false;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return {
    mesh,
    setState: ({ time = 0, wet = wetness, tailPos = null, tailI = 0, headPos = null, headI = 0 } = {}) => {
      uniforms.uTime.value = time;
      uniforms.uWet.value = wet;
      if (tailPos) uniforms.uGlowA.value.set(tailPos[0], tailPos[2], tailI, 1);
      else uniforms.uGlowA.value.z = tailI;
      if (headPos) uniforms.uGlowB.value.set(headPos[0], headPos[2], headI, 1);
      else uniforms.uGlowB.value.z = headI;
    },
  };
}

/** Volumetric sunbeam / headlight beam cone (ndSkip=true, additive soft falloff). */
export function createGodRay(parent, {
  color = '#ffe8a8',
  opacity = 0.22,
  radiusTop = 0.22,
  radiusBottom = 2.6,
  length = 12,
} = {}) {
  const uniforms = {
    uColor: { value: new THREE.Color(color).multiplyScalar(1.35) },
    uOpacity: { value: opacity },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vN, vV;
      void main(){
        float fres = pow(abs(dot(normalize(vN), normalize(vV))), 1.7);
        float lenFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, 1.0 - vUv.y);
        gl_FragColor = vec4(uColor, uOpacity * fres * lenFade);
      }`,
  });
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 24, 1, true);
  geo.translate(0, -length * 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.ndSkip = true;
  mesh.renderOrder = 6;
  parent.add(mesh);
  return { mesh, uniforms };
}

/** Lightweight animated particle system for Rain, Snow, Dust Motes, or Sparks (ndSkip=true). */
export function createWeather(parent, type = 'rain', { count = 450, area = [28, 18, 45], center = [0, 7, 0], seed = 7 } = {}) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

  const isRain = type === 'rain';
  const geo = isRain ? new THREE.PlaneGeometry(0.025, 0.65) : new THREE.PlaneGeometry(0.08, 0.08);
  const col = type === 'sparks' ? '#ff9d2e' : type === 'dust' ? '#ffeab5' : isRain ? '#cfe3ff' : '#ffffff';
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(col).multiplyScalar(type === 'sparks' ? 1.8 : 1.15),
    transparent: true,
    opacity: isRain ? 0.52 : type === 'dust' ? 0.45 : 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.userData.ndSkip = true;
  mesh.renderOrder = 8;
  parent.add(mesh);

  const items = [];
  for (let i = 0; i < count; i++) {
    items.push({
      x: (rand() - 0.5) * area[0],
      y: rand() * area[1],
      z: (rand() - 0.5) * area[2],
      spd: isRain ? (18 + rand() * 8) : type === 'snow' ? (1.8 + rand() * 1.4) : (0.6 + rand() * 1.2),
      ph: rand() * Math.PI * 2,
    });
  }

  const dummy = new THREE.Object3D();
  const update = (sec, cam) => {
    const [ax, ay, az] = area;
    for (let i = 0; i < count; i++) {
      const p = items[i];
      const y = ((p.y - sec * p.spd) % ay + ay) % ay;
      const drift = isRain ? 0 : Math.sin(sec * 1.4 + p.ph) * 0.45;
      dummy.position.set(center[0] + p.x + drift, y, center[2] + p.z);
      if (cam) dummy.quaternion.copy(cam.quaternion);
      if (isRain) dummy.rotateZ(0.06);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, update };
}

/** Glowing animated Neon / Bulb Marquee Signboard (like RicksClips' "DON'T HIT THIS TREE" arrow sign). */
export function createNeonSign(parent, text = 'WARNING', { w = 3.2, h = 1.9, bg = '#8c1816', fg = '#fff6d6', border = '#ff3d24', bulbs = 18 } = {}) {
  const g = new THREE.Group();
  parent.add(g);

  const c = document.createElement('canvas');
  c.width = 512; c.height = 304;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 304);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 480, 272);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = text.split('\n');
  const fs = lines.length > 2 ? 58 : lines.length === 2 ? 78 : 96;
  ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
  lines.forEach((ln, idx) => {
    const yy = 152 + (idx - (lines.length - 1) * 0.5) * (fs * 1.05);
    ctx.fillText(ln, 256, yy);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.24),
    [
      new THREE.MeshToonMaterial({ color: border, gradientMap: getToonGradV4() }),
      new THREE.MeshToonMaterial({ color: border, gradientMap: getToonGradV4() }),
      new THREE.MeshToonMaterial({ color: border, gradientMap: getToonGradV4() }),
      new THREE.MeshToonMaterial({ color: border, gradientMap: getToonGradV4() }),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(1.35), toneMapped: false }),
      new THREE.MeshToonMaterial({ color: '#331210', gradientMap: getToonGradV4() }),
    ]
  );
  g.add(face);

  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 6);
  const bulbList = [];
  for (let i = 0; i < bulbs; i++) {
    const t = i / bulbs;
    let bx = 0, by = 0;
    if (t < 0.25) { bx = -w * 0.48 + (t / 0.25) * w * 0.96; by = h * 0.46; }
    else if (t < 0.5) { bx = w * 0.48; by = h * 0.46 - ((t - 0.25) / 0.25) * h * 0.92; }
    else if (t < 0.75) { bx = w * 0.48 - ((t - 0.5) / 0.25) * w * 0.96; by = -h * 0.46; }
    else { bx = -w * 0.48; by = -h * 0.46 + ((t - 0.75) / 0.25) * h * 0.92; }
    const bm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd66b').multiplyScalar(1.9), toneMapped: false });
    const bMesh = new THREE.Mesh(bulbGeo, bm);
    bMesh.position.set(bx, by, 0.14);
    bMesh.userData.ndSkip = true;
    g.add(bMesh);
    bulbList.push({ bm, i });
  }

  return {
    group: g,
    update: (sec) => {
      const phase = Math.floor(sec * 10);
      for (const b of bulbList) {
        const on = ((b.i + phase) % 3) !== 0;
        b.bm.color.set(on ? '#ffdf78' : '#7a2515').multiplyScalar(on ? 2.0 : 0.7);
      }
    },
  };
}

/** First-person car/SUV cockpit dashboard rig (steering wheel + glowing dual speedometer + windshield frame) for POV shots! */
export function createCockpitRig(parent) {
  const rig = new THREE.Group();
  parent.add(rig);

  const dashMat = new THREE.MeshToonMaterial({ color: '#1b1d24', gradientMap: getToonGradV4() });
  const trimMat = new THREE.MeshToonMaterial({ color: '#343a47', gradientMap: getToonGradV4() });

  // Dashboard cowling framed cleanly in bottom 32% of 9:16 vertical viewport
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.72), dashMat);
  dash.position.set(0, -0.44, -0.96);
  rig.add(dash);

  // Speedometer dial cluster (emissive glow!)
  const dc = document.createElement('canvas');
  dc.width = 512; dc.height = 256;
  const dg = dc.getContext('2d');
  dg.fillStyle = '#090d14'; dg.fillRect(0, 0, 512, 256);
  for (const cx of [145, 367]) {
    dg.strokeStyle = '#4ad2ff'; dg.lineWidth = 6;
    dg.beginPath(); dg.arc(cx, 134, 88, Math.PI * 0.78, Math.PI * 2.22); dg.stroke();
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * 0.78 + (k / 8) * Math.PI * 1.44;
      dg.strokeStyle = k >= 6 ? '#ff4438' : '#e8f6ff';
      dg.beginPath(); dg.moveTo(cx + Math.cos(a) * 66, 134 + Math.sin(a) * 66); dg.lineTo(cx + Math.cos(a) * 84, 134 + Math.sin(a) * 84); dg.stroke();
    }
    dg.strokeStyle = '#ff4b36'; dg.lineWidth = 5;
    dg.beginPath(); dg.moveTo(cx, 134); dg.lineTo(cx + 38, 86); dg.stroke();
  }
  const dTex = new THREE.CanvasTexture(dc);
  dTex.colorSpace = THREE.SRGBColorSpace;
  const cluster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.23),
    new THREE.MeshBasicMaterial({ map: dTex, color: new THREE.Color('#ffffff').multiplyScalar(1.4), toneMapped: false })
  );
  cluster.position.set(0, -0.17, -0.76);
  cluster.rotation.x = -0.12;
  rig.add(cluster);

  // Full circular steering wheel centered just below dials
  const wheelG = new THREE.Group();
  wheelG.position.set(0, -0.24, -0.62);
  wheelG.rotation.x = -0.18;
  rig.add(wheelG);
  wheelG.add(new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.022, 10, 32), trimMat));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.032, 16), dashMat);
  hub.rotation.x = Math.PI / 2;
  wheelG.add(hub);
  for (const [ang, len] of [[0, 0.165], [Math.PI, 0.165], [-Math.PI / 2, 0.165]]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, len, 0.02), trimMat);
    spoke.position.set(Math.cos(ang) * len * 0.5, Math.sin(ang) * len * 0.5, 0);
    spoke.rotation.z = ang - Math.PI / 2;
    wheelG.add(spoke);
  }

  // Windshield A-pillars + top visor framing the vertical shot
  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.45, 0.14), dashMat);
    pillar.position.set(s * 0.52, 0.22, -0.88);
    pillar.rotation.z = s * 0.12;
    pillar.rotation.x = 0.22;
    rig.add(pillar);
  }
  const roofBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.2), dashMat);
  roofBar.position.set(0, 0.62, -0.72);
  rig.add(roofBar);

  return {
    group: rig,
    setSteer: (rad) => { wheelG.rotation.z = rad; },
  };
}

/** Lush multi-branch organic tree with bark groove texture and overlapping foliage puffs (much rounder than block trees). */
export function createOrganicTree(parent, { height = 8.5, trunkColor = '#6b472b', leafColorA = '#4e8a32', leafColorB = '#6eb03e', seed = 17 } = {}) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

  const g = new THREE.Group();
  parent.add(g);

  // Bark canvas texture with deep vertical fissures, knots & highlight ridges (512x512)
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 512;
  const bg = bc.getContext('2d'); bg.fillStyle = trunkColor; bg.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 88; i++) {
    bg.strokeStyle = i % 3 === 0 ? 'rgba(20,12,6,0.62)' : i % 3 === 1 ? 'rgba(205,158,112,0.26)' : 'rgba(42,26,14,0.45)';
    bg.lineWidth = 2 + rand() * 6;
    const x = rand() * 512;
    bg.beginPath(); bg.moveTo(x, 0); bg.bezierCurveTo(x + 12, 170, x - 12, 340, x, 512); bg.stroke();
  }
  const mossG = bg.createLinearGradient(0, 380, 0, 512);
  mossG.addColorStop(0, 'rgba(65,104,42,0)'); mossG.addColorStop(1, 'rgba(65,104,42,0.34)');
  bg.fillStyle = mossG; bg.fillRect(0, 380, 512, 132);
  const bTex = new THREE.CanvasTexture(bc); bTex.wrapS = bTex.wrapT = THREE.RepeatWrapping; bTex.colorSpace = THREE.SRGBColorSpace; bTex.anisotropy = 8;
  const barkMat = new THREE.MeshToonMaterial({ map: bTex, gradientMap: getToonGradV4() });

  const trunkH = height * 0.56;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.045, height * 0.085, trunkH, 12), barkMat);
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = trunk.receiveShadow = true;
  g.add(trunk);

  // Root buttresses
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const rt = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.025, height * 0.055, height * 0.14, 7), barkMat);
    rt.position.set(Math.cos(a) * height * 0.06, height * 0.05, Math.sin(a) * height * 0.06);
    rt.rotation.z = -Math.cos(a) * 0.55; rt.rotation.x = Math.sin(a) * 0.55;
    g.add(rt);
  }

  // Painted leaf cluster textures so foliage puffs read with Ricks-grade botanical richness
  const makeLeafTex = (baseCol, hiCol) => {
    const lc = document.createElement('canvas'); lc.width = 512; lc.height = 512;
    const lg = lc.getContext('2d'); lg.fillStyle = baseCol; lg.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 220; i++) {
      const lx = rand() * 512, ly = rand() * 512, lr = 14 + rand() * 22;
      lg.fillStyle = i % 3 === 0 ? 'rgba(20,45,14,0.34)' : hiCol;
      lg.beginPath(); lg.ellipse(lx, ly, lr, lr * 0.72, rand() * Math.PI, 0, Math.PI * 2); lg.fill();
    }
    const lt = new THREE.CanvasTexture(lc); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
    return lt;
  };
  const leafMatA = new THREE.MeshToonMaterial({ map: makeLeafTex(leafColorA, leafColorB), gradientMap: getToonGradV4() });
  const leafMatB = new THREE.MeshToonMaterial({ map: makeLeafTex(leafColorB, '#9ee056'), gradientMap: getToonGradV4() });
  const puffs = [
    [0, height * 0.72, 0, height * 0.24],
    [-height * 0.19, height * 0.63, height * 0.08, height * 0.18],
    [height * 0.20, height * 0.65, -height * 0.07, height * 0.19],
    [-height * 0.12, height * 0.69, -height * 0.17, height * 0.17],
    [height * 0.14, height * 0.74, height * 0.15, height * 0.16],
    [0, height * 0.85, 0, height * 0.18],
    [-height * 0.25, height * 0.56, -height * 0.04, height * 0.13],
    [height * 0.26, height * 0.58, height * 0.09, height * 0.13],
  ];
  puffs.forEach(([px, py, pz, r], idx) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), idx % 2 ? leafMatA : leafMatB);
    m.position.set(px, py, pz);
    m.scale.set(1.0 + (rand() - 0.5) * 0.25, 0.82 + rand() * 0.2, 1.0 + (rand() - 0.5) * 0.25);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  });

  // Two visible heavy side branches reaching under the puffs
  for (const [ang, tilt, len] of [[0.4, 0.72, height * 0.24], [3.5, 0.68, height * 0.22]]) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.018, height * 0.032, len, 8), barkMat);
    br.position.set(Math.cos(ang) * len * 0.42, height * 0.50, Math.sin(ang) * len * 0.42);
    br.rotation.z = -Math.cos(ang) * tilt; br.rotation.x = Math.sin(ang) * tilt;
    br.castShadow = true;
    g.add(br);
  }
  return g;
}

/** Multi-genre Interior Room (office/lab/home) with tiled floor, grid ceiling, glowing LED panels, wall clock, calendar & door! */
export function createRoomInterior(parent, {
  w = 10, h = 4.2, d = 10,
  wallColor = '#5ab57b',
  floorColorA = '#3566c9',
  floorColorB = '#2b54ab',
  lightsOn = true,
  backWindow = true,
} = {}) {
  const g = new THREE.Group();
  parent.add(g);

  // Checkered tile floor canvas texture with subtle specular grain + grout bevel
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 512;
  const fg = fc.getContext('2d');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    fg.fillStyle = (r + c) % 2 ? floorColorA : floorColorB;
    fg.fillRect(c * 64, r * 64, 64, 64);
    fg.fillStyle = 'rgba(255,255,255,0.06)';
    fg.fillRect(c * 64 + 3, r * 64 + 3, 58, 3);
    fg.strokeStyle = 'rgba(15,25,60,0.32)'; fg.lineWidth = 2; fg.strokeRect(c * 64, r * 64, 64, 64);
  }
  for (let i = 0; i < 900; i++) {
    fg.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    fg.fillRect((i * 73) % 512, (i * 139) % 512, 2, 2);
  }
  const fTex = new THREE.CanvasTexture(fc); fTex.wrapS = fTex.wrapT = THREE.RepeatWrapping; fTex.repeat.set(3, 3); fTex.colorSpace = THREE.SRGBColorSpace; fTex.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshToonMaterial({ map: fTex, gradientMap: getToonGradV4() }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  // Tactile interior plaster + wainscoting panel texture (512x512)
  const wc = document.createElement('canvas'); wc.width = 512; wc.height = 512;
  const wg = wc.getContext('2d'); wg.fillStyle = wallColor; wg.fillRect(0, 0, 512, 512);
  wg.fillStyle = 'rgba(20,28,36,0.14)'; wg.fillRect(0, 360, 512, 152);
  wg.fillStyle = 'rgba(255,255,255,0.22)'; wg.fillRect(0, 354, 512, 6);
  wg.strokeStyle = 'rgba(0,0,0,0.11)'; wg.lineWidth = 2;
  for (let y = 0; y < 354; y += 64) { wg.beginPath(); wg.moveTo(0, y); wg.lineTo(512, y); wg.stroke(); }
  for (let x = 0; x < 512; x += 64) { wg.beginPath(); wg.moveTo(x, 0); wg.lineTo(x, 512); wg.stroke(); }
  for (let i = 0; i < 1200; i++) {
    wg.fillStyle = i % 2 ? 'rgba(255,252,240,0.035)' : 'rgba(15,20,28,0.035)';
    wg.fillRect((i * 97) % 512, (i * 181) % 512, 2, 2);
  }
  const wTex = new THREE.CanvasTexture(wc); wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping; wTex.repeat.set(2, 1); wTex.colorSpace = THREE.SRGBColorSpace; wTex.anisotropy = 8;
  const wallMat = new THREE.MeshToonMaterial({ map: wTex, gradientMap: getToonGradV4() });

  // Back, left, right walls + baseboard trim
  const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), wallMat); backW.position.set(0, h / 2, -d / 2); backW.receiveShadow = true; g.add(backW);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.25, h, d), wallMat); leftW.position.set(-w / 2, h / 2, 0); leftW.receiveShadow = true; g.add(leftW);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.25, h, d), wallMat); rightW.position.set(w / 2, h / 2, 0); rightW.receiveShadow = true; g.add(rightW);
  const baseMat = new THREE.MeshToonMaterial({ color: '#3b4252', gradientMap: getToonGradV4() });
  const baseB = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 0.08), baseMat); baseB.position.set(0, 0.09, -d / 2 + 0.14); g.add(baseB);

  // Acoustic ceiling grid + glowing fluorescent light panels (Bloom-ready!)
  const cc = document.createElement('canvas'); cc.width = 512; cc.height = 512;
  const cg = cc.getContext('2d'); cg.fillStyle = '#e7edf4'; cg.fillRect(0, 0, 512, 512);
  cg.strokeStyle = '#c4ccd6'; cg.lineWidth = 4;
  for (let k = 0; k <= 512; k += 64) { cg.beginPath(); cg.moveTo(k, 0); cg.lineTo(k, 512); cg.moveTo(0, k); cg.lineTo(512, k); cg.stroke(); }
  const cTex = new THREE.CanvasTexture(cc); cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping; cTex.repeat.set(2, 2); cTex.colorSpace = THREE.SRGBColorSpace;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshToonMaterial({ map: cTex, gradientMap: getToonGradV4() }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil);

  if (lightsOn) {
    const panelMat = emissiveMat('#fffdf0', 1.45);
    for (const px of [-w * 0.24, w * 0.24]) for (const pz of [-d * 0.22, d * 0.22]) {
      const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7), panelMat);
      lp.rotation.x = Math.PI / 2; lp.position.set(px, h - 0.02, pz); lp.userData.ndSkip = true; g.add(lp);
    }
  }

  // Wall Door + Door Frame + Handle on Back Wall left
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.35, 0.14), new THREE.MeshToonMaterial({ color: '#7ea3c9', gradientMap: getToonGradV4() }));
  door.position.set(-w * 0.22, 1.18, -d / 2 + 0.16); g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshToonMaterial({ color: '#f2c84b', gradientMap: getToonGradV4() }));
  knob.position.set(-w * 0.22 + 0.44, 1.12, -d / 2 + 0.25); g.add(knob);

  // Painted Wall Clock Face with hour/minute hands & bezel
  const clC = document.createElement('canvas'); clC.width = 256; clC.height = 256;
  const clG = clC.getContext('2d');
  clG.fillStyle = '#ffffff'; clG.fillRect(0, 0, 256, 256);
  clG.strokeStyle = '#1f2430'; clG.lineWidth = 14; clG.beginPath(); clG.arc(128, 128, 114, 0, Math.PI * 2); clG.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    clG.lineWidth = k % 3 === 0 ? 7 : 3;
    clG.beginPath(); clG.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); clG.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102); clG.stroke();
  }
  clG.lineWidth = 8; clG.lineCap = 'round';
  clG.beginPath(); clG.moveTo(128, 128); clG.lineTo(128, 62); clG.stroke();
  clG.strokeStyle = '#d9322b'; clG.lineWidth = 6;
  clG.beginPath(); clG.moveTo(128, 128); clG.lineTo(176, 146); clG.stroke();
  const clTex = new THREE.CanvasTexture(clC); clTex.colorSpace = THREE.SRGBColorSpace;
  const clRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24), new THREE.MeshToonMaterial({ color: '#262b38', gradientMap: getToonGradV4() }));
  clRim.rotation.x = Math.PI / 2; clRim.position.set(0, h * 0.72, -d / 2 + 0.15); g.add(clRim);
  const clFace = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ map: clTex }));
  clFace.position.set(0, h * 0.72, -d / 2 + 0.19); g.add(clFace);

  if (backWindow) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.45), emissiveMat(lightsOn ? '#cfe8ff' : '#3a629c', 1.15));
    win.position.set(w * 0.2, h * 0.56, -d / 2 + 0.15); win.userData.ndSkip = true; g.add(win);
  }
  return g;
}

/** Multi-tier glowing Night/Day City Skyline supporting circular horizon OR multi-zone { xRange, zBack } backdrops. */
export function createCitySkyline(parent, { count = 14, radius = 48, xRange = null, zBack = -42, zSpread = 24, night = true, seed = 88 } = {}) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = new THREE.Group();
  parent.add(g);

  for (let i = 0; i < count; i++) {
    const bw = 6 + rand() * 8, bd = 6 + rand() * 8, bh = 16 + rand() * 32;

    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = night ? '#1c2a48' : '#7b8ca8';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 18; y < 490; y += 28) for (let x = 16; x < 240; x += 32) {
      const lit = night ? rand() < 0.38 : rand() < 0.15;
      ctx.fillStyle = lit ? (rand() < 0.7 ? '#ffe17a' : '#9ee6ff') : (night ? '#121c33' : '#586882');
      ctx.fillRect(x, y, 18, 16);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = night
      ? new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(1.22), toneMapped: false })
      : toonMat({ map: tex }, { macro: 0.03, groundAO: 0.12 });

    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    if (Array.isArray(xRange) && xRange.length >= 2) {
      const frac = count > 1 ? i / (count - 1) : 0.5;
      const px = xRange[0] + frac * (xRange[1] - xRange[0]) + (rand() - 0.5) * 8;
      const pz = zBack - rand() * zSpread;
      b.position.set(px, bh / 2 - 0.2, pz);
      b.rotation.y = (rand() - 0.5) * 0.22;
    } else {
      const ang = -Math.PI * 0.85 + (i / Math.max(1, count - 1)) * Math.PI * 0.7 - Math.PI * 0.15;
      const dist = radius + rand() * 30;
      b.position.set(Math.sin(ang) * dist, bh / 2 - 1, Math.cos(ang) * dist);
      b.rotation.y = ang;
    }
    g.add(b);
  }
  return g;
}

/** Animated Vertex-Wave Toon Ocean + Foam Crests (for ship/storm/maritime Shorts like Ref-5). */
export function createOcean(parent, { size = 260, waveAmp = 0.85, storm = true } = {}) {
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
    uTime: { value: 0 },
    uAmp: { value: waveAmp },
    uDeep: { value: new THREE.Color(storm ? '#143866' : '#1f648f') },
    uShallow: { value: new THREE.Color(storm ? '#2b6ea6' : '#53a8c9') },
    uFoam: { value: new THREE.Color('#e8f6ff') },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      uniform float uTime, uAmp; varying float vH; varying vec3 vW;
      void main(){
        vec3 p = position;
        float w = sin(p.x * 0.22 + uTime * 2.1) * 0.55 + cos(p.z * 0.17 - uTime * 1.7) * 0.45 + sin((p.x + p.z) * 0.35 + uTime * 2.9) * 0.25;
        p.y += w * uAmp;
        vH = w;
        vec4 wm = modelMatrix * vec4(p, 1.0); vW = wm.xyz;
        vec4 mvPosition = viewMatrix * wm; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform vec3 uDeep, uShallow, uFoam; varying float vH;
      void main(){
        float k = clamp(vH * 0.5 + 0.5, 0.0, 1.0);
        vec3 c = mix(uDeep, uShallow, smoothstep(0.15, 0.8, k));
        c = mix(c, uFoam, smoothstep(0.78, 1.0, k) * 0.85);
        gl_FragColor = vec4(c, 1.0);
        #include <fog_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(size, size, 96, 96);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.ndSkip = true;
  parent.add(mesh);
  return { mesh, update: (sec, amp = waveAmp) => { uniforms.uTime.value = sec; uniforms.uAmp.value = amp; } };
}

/** Diegetic In-World Sign/Board/Calendar/Poster Mesh with thick ink border (e.g. "TARGET FIXATION", "URGENT ORDER"). */
export function createDiegeticPoster(parent, title, lines = [], { w = 2.6, h = 1.6, bg = '#135c36', fg = '#ffffff', accent = '#ffd447' } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
  ctx.fillStyle = accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 50px Arial Black, sans-serif';
  ctx.fillText(title, c.width / 2, lines.length ? c.height * 0.34 : c.height * 0.5, c.width - 56);
  ctx.fillStyle = fg; ctx.font = '700 32px Arial, sans-serif';
  lines.forEach((ln, idx) => ctx.fillText(ln, c.width / 2, c.height * 0.58 + idx * 42, c.width - 56));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), [
    new THREE.MeshToonMaterial({ color: '#3b3d45', gradientMap: getToonGradV4() }),
    new THREE.MeshToonMaterial({ color: '#3b3d45', gradientMap: getToonGradV4() }),
    new THREE.MeshToonMaterial({ color: '#3b3d45', gradientMap: getToonGradV4() }),
    new THREE.MeshToonMaterial({ color: '#3b3d45', gradientMap: getToonGradV4() }),
    new THREE.MeshBasicMaterial({ map: tex }),
    new THREE.MeshToonMaterial({ color: '#2b2d34', gradientMap: getToonGradV4() }),
  ]);
  parent.add(board);
  return board;
}

/** Dynamic glowing HDR 3D Digital Ledger / Countdown Display (updatable frame-by-frame via setReadout). */
export function createLedgerScreen(parent, { w = 2.6, h = 1.5, title = 'BALANCE REMAINING', value = '₹1,00,000 CR', sub = 'TIME LEFT: 24:00:00', bg = '#0b101d', fg = '#42ff9e', accent = '#ffd447' } = {}) {
  const c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * h / w);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  function redraw(t, v, s, col = fg, acc = accent, bkg = bg) {
    const k = `${t}|${v}|${s}|${col}|${acc}|${bkg}`;
    if (k === lastKey) return;
    lastKey = k;
    ctx.fillStyle = bkg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = acc; ctx.lineWidth = 10; ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
    ctx.fillStyle = acc; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 30px Arial Black, sans-serif';
    ctx.fillText(t, c.width / 2, c.height * 0.20, c.width - 44);
    ctx.fillStyle = col;
    ctx.font = '900 68px Arial Black, sans-serif';
    ctx.fillText(v, c.width / 2, c.height * 0.52, c.width - 44);
    ctx.fillStyle = '#e8f1ff';
    ctx.font = '700 28px Arial, sans-serif';
    ctx.fillText(s, c.width / 2, c.height * 0.80, c.width - 44);
    tex.needsUpdate = true;
  }
  redraw(title, value, sub, fg, accent, bg);

  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.14), new THREE.MeshToonMaterial({ color: '#1f2633', gradientMap: getToonGradV4() }));
  frame.castShadow = true; g.add(frame);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(1.2), toneMapped: false }));
  face.position.z = 0.08; face.userData.ndSkip = true; g.add(face);
  parent.add(g);
  return { group: g, setReadout: redraw };
}

/** 3D Luxury Vault Cash Stacks & Gold Bullion Pyramid Rig. */
export function createCashVault(parent, { stacks = 18, bars = 8, seed = 42 } = {}) {
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = new THREE.Group();
  const baseM = new THREE.MeshToonMaterial({ color: '#2b3445', gradientMap: getToonGradV4() });
  const cashM = new THREE.MeshToonMaterial({ color: '#45a858', gradientMap: getToonGradV4() });
  const bandM = new THREE.MeshToonMaterial({ color: '#f5e7b2', gradientMap: getToonGradV4() });
  const goldM = new THREE.MeshToonMaterial({ color: '#ffc933', emissive: '#593b00', emissiveIntensity: 0.35, gradientMap: getToonGradV4() });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 2.4), baseM);
  plinth.position.y = 0.11; plinth.receiveShadow = plinth.castShadow = true; g.add(plinth);

  for (let i = 0; i < stacks; i++) {
    const col = i % 6, row = Math.floor(i / 6);
    const px = -1.35 + col * 0.38 + (rand() - 0.5) * 0.06;
    const pz = -0.7 + row * 0.48 + (rand() - 0.5) * 0.06;
    const bh = 0.22 + (rand() * 0.45);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.30, bh, 0.16), cashM);
    st.position.set(px, 0.22 + bh / 2, pz); st.rotation.y = (rand() - 0.5) * 0.22; st.castShadow = true; g.add(st);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.08, bh + 0.01, 0.17), bandM);
    bd.position.copy(st.position); bd.rotation.y = st.rotation.y; g.add(bd);
  }
  for (let i = 0; i < bars; i++) {
    const row = i < 5 ? 0 : 1;
    const idx = row === 0 ? i : i - 5;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22), goldM);
    bar.position.set(0.95 + (idx - (row === 0 ? 2 : 1)) * 0.19, 0.30 + row * 0.16, 0.45 - (idx % 2) * 0.24);
    bar.castShadow = true; g.add(bar);
  }
  parent.add(g);
  return g;
}

/** Multi-story 3D Modern Luxury Bungalow with glass facade & pool courtyard. */
export function createLuxuryMansion(parent) {
  const g = new THREE.Group();
  const wallM = new THREE.MeshToonMaterial({ color: '#f2eee6', gradientMap: getToonGradV4() });
  const trimM = new THREE.MeshToonMaterial({ color: '#272c38', gradientMap: getToonGradV4() });
  const woodM = new THREE.MeshToonMaterial({ color: '#8f5f39', gradientMap: getToonGradV4() });
  const glassM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd980').multiplyScalar(1.25), toneMapped: false });
  const waterM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#47d7ff').multiplyScalar(1.15), toneMapped: false });

  const f1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.2, 3.6), wallM);
  f1.position.set(0, 1.1, 0); f1.castShadow = f1.receiveShadow = true; g.add(f1);
  const f2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.9, 3.0), wallM);
  f2.position.set(0.7, 3.15, -0.1); f2.castShadow = f2.receiveShadow = true; g.add(f2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.18, 3.6), trimM);
  roof.position.set(0.7, 4.18, -0.1); roof.castShadow = true; g.add(roof);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.6), woodM);
  deck.position.set(-1.5, 2.22, 0.8); deck.castShadow = true; g.add(deck);
  for (const [wx, wy, wz, ww, wh] of [[-1.3, 1.1, 1.82, 2.0, 1.4], [1.4, 1.1, 1.82, 2.1, 1.4], [0.8, 3.15, 1.42, 3.2, 1.2]]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM);
    win.position.set(wx, wy, wz); win.userData.ndSkip = true; g.add(win);
  }
  const pool = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 2.0), waterM);
  pool.position.set(-0.6, 0.04, 3.1); pool.userData.ndSkip = true; g.add(pool);
  parent.add(g);
  return g;
}

/** 3D Tilted Solar Energy Grid Farm Array + Power Inverter Sub-Station. */
export function createSolarGrid(parent, { rows = 2, cols = 4 } = {}) {
  const g = new THREE.Group();
  const postM = new THREE.MeshToonMaterial({ color: '#788499', gradientMap: getToonGradV4() });
  const frameM = new THREE.MeshToonMaterial({ color: '#1b2436', gradientMap: getToonGradV4() });
  const cellM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#278cff').multiplyScalar(1.25), toneMapped: false });

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const px = (c - (cols - 1) / 2) * 2.15;
    const pz = (r - (rows - 1) / 2) * 2.35;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 8), postM);
    stand.position.set(px, 0.45, pz); stand.castShadow = true; g.add(stand);
    const panel = new THREE.Group();
    panel.position.set(px, 0.92, pz);
    panel.rotation.x = 0.48;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 1.25), frameM);
    rim.castShadow = true; panel.add(rim);
    const cell = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.12), cellM);
    cell.rotation.x = -Math.PI / 2; cell.position.y = 0.045; cell.userData.ndSkip = true; panel.add(cell);
    g.add(panel);
  }
  parent.add(g);
  return g;
}

/** 3D Modern Hospital Wing with Glowing Red Cross Sign, Portico Canopy & Helipad. */
export function createHospitalWing(parent) {
  const g = new THREE.Group();
  const wallM = new THREE.MeshToonMaterial({ color: '#edf4fa', gradientMap: getToonGradV4() });
  const trimM = new THREE.MeshToonMaterial({ color: '#395575', gradientMap: getToonGradV4() });
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9be3ff').multiplyScalar(1.22), toneMapped: false });
  const redM = emissiveMat('#ff3b3b', 1.65);

  const main = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 3.6), wallM);
  main.position.set(0, 2.1, 0); main.castShadow = main.receiveShadow = true; g.add(main);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 1.8), trimM);
  canopy.position.set(0, 1.55, 2.35); canopy.castShadow = true; g.add(canopy);
  for (const px of [-1.25, 1.25]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 8), trimM);
    col.position.set(px, 0.75, 3.0); g.add(col);
  }
  // Glowing ward windows across upper floors
  for (let row = 0; row < 2; row++) for (let col = -2; col <= 2; col++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.62), winM);
    w.position.set(col * 1.12, 2.55 + row * 0.98, 1.82); w.userData.ndSkip = true; g.add(w);
  }
  // Glowing Red Medical Cross badge
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.05, 0.12), redM);
  cv.position.set(0, 4.75, 1.75); cv.userData.ndSkip = true; g.add(cv);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.12), redM);
  ch.position.set(0, 4.75, 1.75); ch.userData.ndSkip = true; g.add(ch);
  parent.add(g);
  return g;
}

/** Sleek 3D Private Business Jet (swept wings, T-tail, dual rear turbofans, tinted cabin glass). */
export function createPrivateJet(parent) {
  const g = new THREE.Group();
  const whiteM = new THREE.MeshToonMaterial({ color: '#f5f7fc', gradientMap: getToonGradV4() });
  const navyM = new THREE.MeshToonMaterial({ color: '#1b3d7a', gradientMap: getToonGradV4() });
  const goldM = new THREE.MeshToonMaterial({ color: '#e8b93c', gradientMap: getToonGradV4() });
  const darkM = new THREE.MeshToonMaterial({ color: '#1c212b', gradientMap: getToonGradV4() });
  const winM = emissiveMat('#88e1ff', 1.3);

  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 6.2, 16), whiteM);
  fuse.rotation.z = Math.PI / 2; fuse.position.set(0, 1.25, 0); fuse.castShadow = true; g.add(fuse);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.75, 16), whiteM);
  nose.rotation.z = Math.PI / 2; nose.position.set(-3.95, 1.25, 0); g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.65, 16), navyM);
  tail.rotation.z = -Math.PI / 2; tail.position.set(3.9, 1.25, 0); g.add(tail);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 1.39), goldM);
  stripe.position.set(-0.1, 1.15, 0); g.add(stripe);

  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 1.38), winM);
    w.position.set(-2.0 + i * 0.72, 1.4, 0); w.userData.ndSkip = true; g.add(w);
  }
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 3.6), whiteM);
    wing.position.set(0.3, 0.95, s * 2.1); wing.rotation.y = s * -0.35; wing.castShadow = true; g.add(wing);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 1.15, 12), navyM);
    eng.rotation.z = Math.PI / 2; eng.position.set(2.4, 1.45, s * 0.88); eng.castShadow = true; g.add(eng);
  }
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.12), navyM);
  vFin.position.set(3.4, 2.15, 0); vFin.rotation.z = -0.32; vFin.castShadow = true; g.add(vFin);
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 2.4), whiteM);
  hStab.position.set(3.85, 2.95, 0); hStab.castShadow = true; g.add(hStab);
  for (const [gx, gz] of [[-2.7, 0], [0.5, -0.9], [0.5, 0.9]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 10), darkM);
    t.rotation.x = Math.PI / 2; t.position.set(gx, 0.22, gz); g.add(t);
  }
  parent.add(g);
  return g;
}

/** Detailed 3D Cinema Popcorn Bucket (flared striped cup + overflow of 3D golden popcorn kernels + crisp front badge). */
export function createPopcornTub(parent, { scale = 1.0, badge = '₹400', colA = '#d42424', colB = '#fff5dc', accent = '#ffd447' } = {}) {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? colA : colB;
    ctx.fillRect(i * (256 / 12), 0, 256 / 12 + 1, 256);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const cupM = new THREE.MeshToonMaterial({ map: tex, gradientMap: getToonGradV4() });
  const rimM = new THREE.MeshToonMaterial({ color: accent, gradientMap: getToonGradV4() });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.42, 1.35, 16), cupM);
  body.position.y = 0.68; body.castShadow = true; g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 20), rimM);
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.35; g.add(rim);

  // Crisp angled front crest badge facing +Z (zero wrap distortion!)
  const bc = document.createElement('canvas'); bc.width = 256; bc.height = 144;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#141926'; bctx.fillRect(0, 0, 256, 144);
  bctx.strokeStyle = accent; bctx.lineWidth = 10; bctx.strokeRect(6, 6, 244, 132);
  bctx.fillStyle = accent; bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
  bctx.font = '900 72px Arial Black, sans-serif';
  bctx.fillText(badge, 128, 74, 220);
  const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  const badgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.42), new THREE.MeshBasicMaterial({ map: btex }));
  badgeMesh.position.set(0, 0.72, 0.54); badgeMesh.rotation.x = -0.145; g.add(badgeMesh);

  const cornA = new THREE.MeshToonMaterial({ color: '#ffe588', gradientMap: getToonGradV4() });
  const cornB = new THREE.MeshToonMaterial({ color: '#fff9e6', gradientMap: getToonGradV4() });
  for (let i = 0; i < 20; i++) {
    const ang = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / 20) * 0.52;
    const k = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.03, 0), i % 2 === 0 ? cornA : cornB);
    k.position.set(Math.cos(ang) * rad, 1.38 + (1 - rad / 0.55) * 0.24 + (i % 2) * 0.05, Math.sin(ang) * rad);
    k.rotation.set(i * 0.7, i * 1.1, 0); k.castShadow = true; g.add(k);
  }
  g.scale.setScalar(scale);
  parent.add(g);
  return g;
}

/** Detailed 3D Cafe Tall Beverage Cup (sleek cup, green coffee sleeve, embossed emblem, ribbed sip lid). */
export function createCoffeeCup(parent, { scale = 1.0, sleeveCol = '#0d6e42', cupCol = '#f7f4ec' } = {}) {
  const g = new THREE.Group();
  const cupM = new THREE.MeshToonMaterial({ color: cupCol, gradientMap: getToonGradV4() });
  const sleeveM = new THREE.MeshToonMaterial({ color: sleeveCol, gradientMap: getToonGradV4() });
  const lidM = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: getToonGradV4() });

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.25, 1.05, 16), cupM);
  cup.position.y = 0.52; cup.castShadow = true; g.add(cup);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.29, 0.45, 16), sleeveM);
  sleeve.position.y = 0.55; sleeve.castShadow = true; g.add(sleeve);
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), emissiveMat('#3dff9e', 1.25));
  logo.position.set(0, 0.55, 0.325); logo.userData.ndSkip = true; g.add(logo);
  const lidBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 16), lidM);
  lidBase.position.y = 1.08; g.add(lidBase);
  const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.37, 0.09, 16), lidM);
  lidTop.position.y = 1.16; g.add(lidTop);
  g.scale.setScalar(scale);
  parent.add(g);
  return g;
}

/** Sleek 3D Retail Smartphone Display Rig on Illuminated Showroom Pedestal (Apple / Tech Decoy showcase). */
export function createSmartphoneDisplay(parent, { label = 'PRO MAX', price = '₹1,49,900', accent = '#42d4ff', scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const plinthM = new THREE.MeshToonMaterial({ color: '#e8ecf2', gradientMap: getToonGradV4() });
  const bodyM = new THREE.MeshToonMaterial({ color: '#1b202b', gradientMap: getToonGradV4() });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), plinthM);
  plinth.position.y = 0.45; plinth.castShadow = plinth.receiveShadow = true; g.add(plinth);
  const glowRing = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.94), emissiveMat(accent, 1.35));
  glowRing.position.y = 0.89; glowRing.userData.ndSkip = true; g.add(glowRing);

  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.22, 0.07), bodyM);
  phone.position.set(0, 1.56, 0); phone.rotation.x = -0.14; phone.castShadow = true; g.add(phone);

  const c = document.createElement('canvas'); c.width = 256; c.height = 448;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d1528'; ctx.fillRect(0, 0, 256, 448);
  ctx.strokeStyle = accent; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 236, 428);
  ctx.fillStyle = accent; ctx.textAlign = 'center'; ctx.font = '900 38px Arial Black, sans-serif';
  ctx.fillText(label, 128, 150, 210);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 42px Arial Black, sans-serif';
  ctx.fillText(price, 128, 260, 210);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.1), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(1.2), toneMapped: false }));
  scr.position.set(0, 1.56, 0.04); scr.rotation.x = -0.14; scr.userData.ndSkip = true; g.add(scr);
  g.scale.setScalar(scale);
  parent.add(g);
  return g;
}

/** Ornate Cinema Lobby Marquee Wall with Velvet Curtains & Glowing Bulb Header. */
export function createCinemaScreenWall(parent, { title = 'GRAND CINEMA', w = 10, h = 5.4 } = {}) {
  const g = new THREE.Group();
  const velvetM = new THREE.MeshToonMaterial({ color: '#7a121b', gradientMap: getToonGradV4() });
  const trimM = new THREE.MeshToonMaterial({ color: '#d4a33b', gradientMap: getToonGradV4() });
  const backM = new THREE.MeshToonMaterial({ color: '#141a29', gradientMap: getToonGradV4() });

  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), backM);
  wall.position.y = h / 2; g.add(wall);
  for (const sx of [-w / 2 + 0.85, w / 2 - 0.85]) {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, h, 10), velvetM);
    drape.position.set(sx, h / 2, 0.25); drape.castShadow = true; g.add(drape);
  }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.35, 0.45), trimM);
  arch.position.set(0, h - 0.25, 0.2); g.add(arch);
  const sign = createNeonSign(g, title, { w: 2.2, h: 0.85, bg: '#5e0c14', border: '#ffd447', bulbs: 12 });
  sign.group.position.set(0, h - 0.85, 0.35);
  parent.add(g);
  return { group: g, update: (sec) => sign.update(sec) };
}

/** Hero 3D Chronometer / UNDO Smartwatch Prop with animated bezel button & Canvas HUD dial (`update(elapsedSec, maxSec)`). */
export function createUndoWatch3D(parent, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const metalM = new THREE.MeshToonMaterial({ color: '#2b3242', gradientMap: getToonGradV4() });
  const chromeM = new THREE.MeshToonMaterial({ color: '#cfd7e6', gradientMap: getToonGradV4() });
  const strapM = new THREE.MeshToonMaterial({ color: '#1b202b', gradientMap: getToonGradV4() });

  // Segmented strap seated cleanly around core body
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 1.35), strapM);
    strap.position.set(0, -0.04, s * 1.45);
    strap.rotation.x = s * 0.28;
    strap.castShadow = true;
    g.add(strap);
  }
  const caseCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.0, 0.42, 32), metalM);
  caseCyl.castShadow = caseCyl.receiveShadow = true;
  g.add(caseCyl);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.08, 12, 36), chromeM);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 0.21;
  g.add(bezel);

  // Tactile side plunger button (animates inward on press!)
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 16), chromeM);
  btn.rotation.z = Math.PI / 2;
  btn.position.set(1.12, 0.04, 0);
  g.add(btn);
  const btnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), emissiveMat('#2ef2ff', 1.4));
  btnCap.rotation.z = Math.PI / 2;
  btnCap.position.set(1.28, 0.04, 0);
  btnCap.userData.ndSkip = true;
  g.add(btnCap);

  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 32),
    new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(1.18), toneMapped: false })
  );
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.225;
  face.userData.ndSkip = true;
  g.add(face);

  g.scale.setScalar(scale);
  parent.add(g);

  let lastKey = '';
  const drawHud = (elapsed, maxSec, press) => {
    const k = `${elapsed.toFixed(1)}_${maxSec}_${press ? 1 : 0}`;
    if (k === lastKey) return;
    lastKey = k;
    const fail = elapsed > maxSec;
    const acc = fail ? '#ff334b' : '#2ef2ff';
    ctx.fillStyle = fail ? '#220912' : '#091322';
    ctx.beginPath(); ctx.arc(256, 256, 252, 0, Math.PI * 2); ctx.fill();
    // outer dial ticks
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = i % 2 === 0 ? '#5c7299' : '#2d3a54';
      ctx.lineWidth = i % 2 === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212);
      ctx.lineTo(256 + Math.cos(a) * 234, 256 + Math.sin(a) * 234);
      ctx.stroke();
    }
    // countdown arc
    const frac = Math.min(1, Math.max(0, elapsed / Math.max(0.1, maxSec)));
    ctx.strokeStyle = acc;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(256, 256, 178, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 84px Arial Black, sans-serif';
    ctx.fillText(`${elapsed.toFixed(1)}s`, 256, 232);
    ctx.fillStyle = acc;
    ctx.font = '900 40px Arial Black, sans-serif';
    ctx.fillText(fail ? `FAIL > ${maxSec.toFixed(0)}s` : '5s UNDO', 256, 318);
    tex.needsUpdate = true;
    btnCap.material.color.set(acc).multiplyScalar(press ? 1.9 : 1.35);
    btn.position.x = press ? 1.0 : 1.12;
    btnCap.position.x = press ? 1.16 : 1.28;
  };
  drawHud(0, 5.0, false);
  return { group: g, update: drawHud };
}

/** Grounded Multi-Storey Skyscraper Roof Zone (y=0 street base, glass grid, parapet rim, HVAC units, beacon tower). */
export function createSkyscraperRoofZone(parent, {
  x = 0, z = 0, w = 10, d = 10, h = 18,
  wallCol = '#6b7e99', trimCol = '#dce4ef', glassCol = '#1c2a42',
} = {}) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const wallM = new THREE.MeshToonMaterial({ color: wallCol, gradientMap: getToonGradV4() });
  const trimM = new THREE.MeshToonMaterial({ color: trimCol, gradientMap: getToonGradV4() });
  const winLitM = emissiveMat('#ffe3a3', 1.18);
  const winDarkM = new THREE.MeshToonMaterial({ color: glassCol, gradientMap: getToonGradV4() });

  // Grounded concrete sidewalk plinth at y=0
  const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 2.6, 0.28, d + 2.6), trimM);
  curb.position.y = 0.14; curb.receiveShadow = true; g.add(curb);

  // Main tower shaft (strictly from y=0.28 -> h)
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM);
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);

  // Window bands on front & side facades (proud by 0.03m so zero Z-fighting)
  const floors = Math.max(3, Math.floor((h - 2) / 2.6));
  for (let fl = 1; fl <= floors; fl++) {
    const wy = fl * 2.45;
    if (wy > h - 1.2) break;
    for (let col = -1; col <= 1; col++) {
      const m = (fl + Math.abs(col)) % 3 === 0 ? winLitM : winDarkM;
      const wf = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, 1.35, 0.08), m);
      wf.position.set(col * w * 0.3, wy, d / 2 + 0.04);
      g.add(wf);
      const ws = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, d * 0.22), m);
      ws.position.set(-w / 2 - 0.04, wy, col * d * 0.3);
      g.add(ws);
    }
  }

  // Rooftop slab & parapet railings grounded at y = h
  const roofLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), trimM);
  roofLip.position.y = h - 0.22; roofLip.castShadow = roofLip.receiveShadow = true; g.add(roofLip);

  const railM = new THREE.MeshToonMaterial({ color: '#454e5e', gradientMap: getToonGradV4() });
  for (const rz of [-d / 2 + 0.18, d / 2 - 0.18]) {
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.12, 0.12), railM);
    rBar.position.set(0, h + 0.95, rz); g.add(rBar);
    for (const px of [-w / 2 + 0.25, 0, w / 2 - 0.25]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.95, 8), railM);
      post.position.set(px, h + 0.475, rz); g.add(post);
    }
  }
  // Rooftop HVAC box + antenna seated flush on roof y=h
  const hvac = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 1.8), trimM);
  hvac.position.set(-w * 0.24, h + 0.65, -d * 0.2); hvac.castShadow = true; g.add(hvac);
  // Roof access stair bulkhead & door
  const bhulk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.3, 2.2), wallM);
  bhulk.position.set(-w * 0.22, h + 1.15, -d * 0.34); bhulk.castShadow = true; g.add(bhulk);
  const bdoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.1), railM);
  bdoor.position.set(-w * 0.22, h + 0.93, -d * 0.34 + 1.12); g.add(bdoor);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 4.2, 8), railM);
  mast.position.set(w * 0.3, h + 2.1, -d * 0.28); g.add(mast);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), emissiveMat('#ff3b4a', 1.55));
  beacon.position.set(w * 0.3, h + 4.2, -d * 0.28); beacon.userData.ndSkip = true; g.add(beacon);

  parent.add(g);
  return {
    group: g,
    roofY: h,
    update: (sec) => {
      const pulse = 0.8 + 0.8 * Math.max(0, Math.sin(sec * 3.8));
      beacon.material.color.set('#ff3b4a').multiplyScalar(pulse);
    },
  };
}

/** Multi-layer Volumetric Sky Cloud Deck + Speed-Streak Wind Lines for High-Altitude Flight & Freefall. */
export function createCloudDeckLayers(parent, {
  xCenter = 0, zCenter = 0, spread = 85, count = 26, yRange = [26, 68], seed = 707,
} = {}) {
  const g = new THREE.Group();
  let s = seed >>> 0 || 1;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cloudM = new THREE.MeshToonMaterial({ color: '#f8fbff', gradientMap: getToonGradV4() });
  const clouds = [];
  g.userData.airborne = true;

  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let p = 0; p < puffs; p++) {
      const r = 1.8 + rand() * 2.4;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudM);
      m.position.set((rand() - 0.5) * 4.5, (rand() - 0.5) * 1.1, (rand() - 0.5) * 3.0);
      m.scale.set(1.25, 0.72, 1.05);
      cg.add(m);
    }
    const bx = xCenter + (rand() - 0.5) * spread;
    const by = yRange[0] + rand() * (yRange[1] - yRange[0]);
    const bz = zCenter + (rand() - 0.5) * spread * 0.85;
    cg.position.set(bx, by, bz);
    cg.userData = { bx, by, bz, speed: 1.2 + rand() * 1.8 };
    g.add(cg);
    clouds.push(cg);
  }

  // Translucent wind speed lines for dive sensation
  const streaks = [];
  const stM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.38, toneMapped: false });
  for (let i = 0; i < 28; i++) {
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2 + rand() * 2.5, 6), stM);
    sm.position.set(xCenter + (rand() - 0.5) * 18, yRange[0] + rand() * 36, zCenter + (rand() - 0.5) * 14);
    sm.userData = { y0: sm.position.y, phase: rand() * 10 };
    sm.userData.ndSkip = true;
    g.add(sm);
    streaks.push(sm);
  }

  parent.add(g);
  return {
    group: g,
    update: (sec, diveIntensity = 1.0) => {
      for (const cg of clouds) {
        const d = cg.userData;
        cg.position.x = d.bx + Math.sin(sec * 0.25 * d.speed) * 2.5;
      }
      stM.opacity = 0.1 + 0.35 * Math.min(1, diveIntensity);
      for (const sm of streaks) {
        sm.position.y = yRange[0] + ((sm.userData.y0 + sec * 28 * Math.max(0.3, diveIntensity)) % 42);
      }
    },
  };
}




