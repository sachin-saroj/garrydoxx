/**
 * Light Kit for garrydoxx-js-webgl-1 (ported from Master Animated Shorts lightkit.tsx).
 * Pure Three.js r187 ES module:
 *  1) setCardLights + createLitCard: silhouette pillow-normal shading, ink warmth, 9px outer rim, shadow-caster twin
 *  2) LightPost: 4x-MSAA HalfFloat render -> optional floor mirror pass & metal probe -> gather DOF -> 6-mip bloom -> violet-lifted filmic grade
 */
import * as T from '../vendor/three.module.js';

const NL = 4;
let CL = [];
const AMB = new T.Color();
let GAIN = 1;
let SHADOW = undefined;
const shared = { uPx: { value: 9 } };

const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

/**
 * Call once per frame before updating LitCards.
 * First light in `lights` throws the card's directional/point shadow.
 */
export function setCardLights(lights, o = {}) {
  CL = (lights || []).slice(0, NL);
  SHADOW = CL[0];
  AMB.set(o.amb ?? '#6E6CFF').multiplyScalar(o.ambI ?? 0.055);
  const at = o.at ?? [0, 0, 0];
  let e = lum(AMB);
  for (const l of CL) {
    if (!l || l.fill) continue;
    const d2 = l.pos
      ? Math.max(0.3, (l.pos[0] - at[0]) ** 2 + (l.pos[1] - at[1] - 1.2) ** 2 + (l.pos[2] - at[2]) ** 2)
      : 1;
    if ((l.rim ?? 0) < 3) {
      e += (lum(new T.Color(l.cardCol ?? l.col)) * l.i) / d2 / Math.PI;
    }
  }
  GAIN = (o.level ?? 1.3) / Math.max(e, 1e-3);
}

const VS = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `// LKCARD
uniform sampler2D map; uniform vec2 texel; uniform float uPx, gain; uniform vec3 amb, right, fwd;
uniform vec4 lp[${NL}]; uniform vec3 lc[${NL}]; uniform float lr[${NL}]; uniform float li[${NL}];
varying vec2 vUv; varying vec3 vW;
float A(vec2 o){ return texture2D(map, vUv + o).a; }
void main(){
  vec4 c = texture2D(map, vUv);
  if (c.a < 0.05) discard;
  vec2 g = vec2(0.0);
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 0.3927;
    vec2 d = vec2(cos(a), sin(a));
    g -= d * (textureLod(map, vUv + d * texel * 14.0, 4.0).a
            + textureLod(map, vUv + d * texel * 26.0, 5.0).a
            + textureLod(map, vUv + d * texel * 40.0, 5.0).a);
  }
  g /= 24.0;
  float gl = min(length(g) * 1.4, 0.88);
  vec2 n2 = length(g) > 1e-4 ? normalize(g) * gl : vec2(0.0);
  vec3 N = normalize(right * n2.x + vec3(0.0, 1.0, 0.0) * n2.y + fwd * sqrt(1.0 - gl * gl));
  vec2 fw = min(fwidth(vUv) * uPx * 0.45, texel * 3.0);
  vec3 E = amb; vec3 ink = vec3(0.0); vec3 rim = vec3(0.0);
  for (int i = 0; i < ${NL}; i++) {
    vec3 D = lp[i].w > 0.5 ? lp[i].xyz - vW : lp[i].xyz;
    float d2 = max(dot(D, D), 0.05);
    vec3 L = D / sqrt(d2);
    vec3 I = lc[i] / (lp[i].w > 0.5 ? d2 : 1.0) / 3.14159;
    float wrap = max(0.0, (dot(N, L) + 0.35) / 1.35);
    E += I * wrap;
    if (li[i] > 0.5) ink += I * I / (I + 0.5) * wrap;
    // Crisp INSIDE-silhouette directional rim accent only (zero radioactive outer sticker halo!)
    vec2 d = vec2(dot(L, right), L.y);
    float dl = length(d);
    if (lr[i] > 0.001 && dl > 1e-3) {
      float edgeIn = (1.0 - A(d / dl * fw)) * smoothstep(0.45, 0.95, c.a);
      float k = clamp(dot(I, vec3(0.333)) * lr[i] * 0.45, 0.0, 0.32);
      rim += I / max(max(I.r, I.g), max(I.b, 1e-4)) * edgeIn * k;
    }
  }
  float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  float isInk = (1.0 - smoothstep(0.02, 0.14, luma));
  vec3 lit = c.rgb * E * gain;
  lit += rim * (1.0 - isInk) * 0.55;
  float pk = max(lit.r, max(lit.g, lit.b));
  if (pk > 0.78) lit *= (0.78 + 0.22 * (1.0 - exp(-(pk - 0.78) / 0.22))) / pk;
  lit += ink * ink * vec3(0.03, 0.022, 0.020) * gain * (0.15 + 0.45 * isInk);
  gl_FragColor = vec4(lit, c.a);
}`;

function createCardMaterials() {
  return {
    vis: new T.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      side: T.DoubleSide,
      toneMapped: false,
      uniforms: {
        map: { value: null },
        texel: { value: new T.Vector2(1 / 512, 1 / 512) },
        uPx: shared.uPx,
        gain: { value: 1 },
        amb: { value: new T.Color() },
        right: { value: new T.Vector3(1, 0, 0) },
        fwd: { value: new T.Vector3(0, 0, 1) },
        lp: { value: Array.from({ length: NL }, () => new T.Vector4()) },
        lc: { value: Array.from({ length: NL }, () => new T.Color(0, 0, 0)) },
        lr: { value: new Array(NL).fill(0) },
        li: { value: new Array(NL).fill(0) },
      },
    }),
    depth: new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaTest: 0.5, side: T.DoubleSide }),
    dist: new T.MeshDistanceMaterial({ alphaTest: 0.5, side: T.DoubleSide }),
    inv: new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaTest: 0.5, side: T.DoubleSide }),
  };
}

/**
 * Create a 3D sprite-card actor rig with real-time rim/shading and shadow-caster twin.
 * Call `card.update({ base, cam, tex, texPx, roll, pivot })` each frame.
 */
export function createLitCard(id, opts = {}) {
  const { w = 1.0, h = 1.6, yOff = 0, shadow = true, groundShadow = true, shadowRadius = w * 0.24 } = opts;
  const mats = createCardMaterials();
  const root = new T.Group();
  root.userData.card = true;

  const visYaw = new T.Group();
  const visPivot = new T.Group();
  const geo = new T.PlaneGeometry(w, h);
  const visMesh = new T.Mesh(geo, mats.vis);
  visMesh.renderOrder = 3;
  visMesh.userData.cardVis = id;
  visPivot.add(visMesh);
  visYaw.add(visPivot);
  root.add(visYaw);

  let contactDisc = null;
  if (groundShadow) {
    contactDisc = createContactPool(shadowRadius, 0.62, '#140c2b');
    contactDisc.position.set(0, 0.006, 0);
    contactDisc.scale.set(1.0, 1.0, 0.58);
    root.add(contactDisc);
  }

  let shYaw = null, shPivot = null, shMesh = null;
  if (shadow) {
    shYaw = new T.Group();
    shPivot = new T.Group();
    shMesh = new T.Mesh(geo, mats.inv);
    shMesh.customDepthMaterial = mats.depth;
    shMesh.customDistanceMaterial = mats.dist;
    shMesh.castShadow = true;
    shPivot.add(shMesh);
    shYaw.add(shPivot);
    root.add(shYaw);
  }

  function update({ base = [0, 0, 0], cam = [0, 1.2, 3], tex = null, texPx = [512, 512], roll = 0, pivot = 0, yOffset = yOff }) {
    const [x, y, z] = base;
    root.position.set(x, y, z);
    const yaw = Math.atan2(cam[0] - x, cam[2] - z);
    visYaw.rotation.set(0, yaw, 0);
    visPivot.position.set(0, pivot, 0);
    visPivot.rotation.set(0, 0, roll);
    visMesh.position.set(0, yOffset - pivot + h / 2, 0);

    const u = mats.vis.uniforms;
    if (tex) {
      u.map.value = tex;
      mats.depth.map = tex;
      mats.dist.map = tex;
      mats.inv.map = tex;
    }
    u.texel.value.set(1 / texPx[0], 1 / texPx[1]);
    u.gain.value = GAIN;
    u.amb.value.copy(AMB);
    u.right.value.set(Math.cos(yaw), 0, -Math.sin(yaw));
    u.fwd.value.set(Math.sin(yaw), 0, Math.cos(yaw));

    for (let i = 0; i < NL; i++) {
      const l = CL[i];
      const p = l?.pos ?? l?.dir;
      if (l && p) {
        u.lp.value[i].set(p[0], p[1], p[2], l.pos ? 1 : 0);
        u.lc.value[i].set(l.cardCol ?? l.col).multiplyScalar(l.i * (l.fill ? 0.3 : 1));
        u.lr.value[i] = l.fill ? 0 : l.rim ?? 0;
        u.li.value[i] = l.fill ? 0 : 1;
      } else {
        u.lc.value[i].setRGB(0, 0, 0);
        u.lr.value[i] = 0;
        u.li.value[i] = 0;
      }
    }

    if (shYaw) {
      const s0 = SHADOW;
      const sy = s0?.pos ? Math.atan2(s0.pos[0] - x, s0.pos[2] - z) : s0?.dir ? Math.atan2(s0.dir[0], s0.dir[2]) : yaw;
      shYaw.rotation.set(0, sy, 0);
      shPivot.position.set(0, pivot, 0);
      shPivot.rotation.set(0, 0, roll);
      shMesh.position.set(0, yOffset - pivot + h / 2, 0);
    }
  }

  function dispose() {
    geo.dispose();
    mats.vis.dispose();
    mats.depth.dispose();
    mats.dist.dispose();
    mats.inv.dispose();
  }

  return { group: root, visMesh, update, dispose };
}

/**
 * Add crisp cartoon ink edge outlines matching Ricks Clips 3D prop aesthetic.
 */
export function addInkOutlines(root, opts = {}) {
  const { color = 0x1b1422, angle = 26, opacity = 0.88 } = opts;
  const mat = new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  const targets = [];
  root.traverse((o) => {
    if (o.isMesh && !o.userData.inkSkip && !o.userData.cardVis && o.geometry) {
      targets.push(o);
    }
  });
  for (const m of targets) {
    const edges = new T.EdgesGeometry(m.geometry, angle);
    const lines = new T.LineSegments(edges, mat);
    lines.userData.auditSkip = true;
    lines.userData.inkSkip = true;
    lines.raycast = () => {};
    m.add(lines);
  }
  return root;
}

/**
 * Soft violet contact disc placed under grounded shoes/props (#1A0E38 @ 0.6 opacity).
 */
export function createContactPool(radius = 0.28, opacity = 0.6, color = '#1A0E38') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  const col = new T.Color(color);
  const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  gr.addColorStop(0, `rgba(${rgb},${opacity})`);
  gr.addColorStop(0.55, `rgba(${rgb},${opacity * 0.55})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  const geo = new T.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new T.Mesh(geo, mat);
  mesh.renderOrder = 1;
  mesh.userData.auditSkip = true;
  return mesh;
}

// ============================================================================
// FLOOR REFLECTION HOOK & POST-PROCESSING PIPELINE
// ============================================================================
const RU = {
  tR0: { value: null },
  tR1: { value: null },
  tR2: { value: null },
  tRD: { value: null },
  uRM: { value: new T.Matrix4() },
  uRN: { value: new T.Vector2(0.03, 4000) },
  uRK: { value: 1 },
};
const patchedFloors = new WeakSet();

function patchFloor(m) {
  if (patchedFloors.has(m)) return;
  patchedFloors.add(m);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, RU);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vRc; varying vec3 vRw; uniform mat4 uRM;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRw = (modelMatrix * vec4(transformed, 1.0)).xyz; vRc = uRM * vec4(vRw, 1.0);');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec4 vRc; varying vec3 vRw; uniform sampler2D tR0, tR1, tR2, tRD; uniform vec2 uRN; uniform float uRK;
float rLin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uRN.x * uRN.y / (uRN.y + uRN.x - z * (uRN.y - uRN.x)); }`,
      )
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.2;')
      .replace(
        '#include <opaque_fragment>',
        `{ vec2 r = vRc.xy / vRc.w * 0.5 + 0.5;
          r += 0.0016 * vec2(sin(vRw.x * 9.0 + vRw.z * 4.0), sin(vRw.z * 11.0 - vRw.x * 3.0));
          float gap = max(0.0, rLin(texture2D(tRD, r).x) - vRc.w);
          float b = clamp(gap * 0.75, 0.0, 2.0);
          vec3 rc = b < 1.0 ? mix(texture2D(tR0, r).rgb, texture2D(tR1, r).rgb, b) : mix(texture2D(tR1, r).rgb, texture2D(tR2, r).rgb, b - 1.0);
          float cs = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);
          float fr = (0.09 + 0.91 * pow(1.0 - cs, 4.0)) * uRK;
          outgoingLight = mix(outgoingLight, rc, clamp(fr, 0.0, 0.75));
        }
#include <opaque_fragment>`,
      );
  };
  m.needsUpdate = true;
}

const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const DOFH = /* glsl */ `
uniform sampler2D tCol, tDep; uniform vec2 res; uniform float near, far, fd, ap; varying vec2 vUv;
vec3 cap(vec3 c, float k){ float m = max(c.r, max(c.g, c.b)); return m > k ? c * k / m : c; }
float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
float coc(float z){ return min(ap * abs(z - fd) / max(z, 1e-4), ap * 1.35); }
void main(){
  if (ap <= 0.01) { gl_FragColor = vec4(cap(texture2D(tCol, vUv).rgb, 20.0), 1.0); return; }
  float zc = lin(texture2D(tDep, vUv).x); float cc = coc(zc);
  vec3 col = cap(texture2D(tCol, vUv).rgb, 20.0); float tot = 1.0; float rad = 0.9, ang = 0.0, maxR = ap * 1.35;
  for (int i = 0; i < 420; i++) {
    if (rad >= maxR) break;
    vec2 tc = vUv + vec2(cos(ang), sin(ang)) * rad / res;
    vec3 sc = cap(texture2D(tCol, tc).rgb, 20.0); float zs = lin(texture2D(tDep, tc).x); float cs = coc(zs);
    if (zs > zc) cs = clamp(cs, 0.0, cc * 2.0);
    float m = smoothstep(rad - 0.5, rad + 0.5, cs);
    col += mix(col / tot, sc, m); tot += 1.0; ang += 2.39996323; rad += 0.9 / rad;
  }
  gl_FragColor = vec4(col / tot, 1.0);
}`;
const PRE = 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float m = max(c.r, max(c.g, c.b)); float w = 0.002 + smoothstep(1.38, 2.25, m); gl_FragColor = vec4(c * w, 1.0); }';
const DOWN = `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
vec3 s(float x, float y){ return texture2D(t, vUv + vec2(x, y) * px).rgb; }
void main(){ vec3 e = s(0.,0.); vec3 c4 = s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.); vec3 o = s(-2.,2.)+s(2.,2.)+s(-2.,-2.)+s(2.,-2.); vec3 x = s(0.,2.)+s(-2.,0.)+s(2.,0.)+s(0.,-2.);
  gl_FragColor = vec4(e * 0.125 + o * 0.03125 + x * 0.0625 + c4 * 0.125, 1.0); }`;
const UP = `uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float w; varying vec2 vUv;
void main(){ vec3 c = vec3(0.0); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float k = (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0); c += k * texture2D(t, vUv + vec2(float(i), float(j)) * px).rgb; }
  gl_FragColor = vec4(texture2D(b, vUv).rgb * w + c / 16.0, 1.0); }`;
const BLUR = 'uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = vec3(0.0); float tw = 0.0; for (int i = -5; i <= 5; i++) { float k = exp(-float(i * i) / 12.0); vec3 q = texture2D(t, vUv + px * float(i)).rgb; float m = max(q.r, max(q.g, q.b)); c += k * q * (m > 4.0 ? 4.0 / m : 1.0); tw += k; } gl_FragColor = vec4(c / tw, 1.0); }';
const FIN = `uniform sampler2D t, b; uniform float bk, expo; varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
void main(){
  vec3 c = texture2D(t, vUv).rgb * expo + texture2D(b, vUv).rgb * bk;
  float l = max(lum(c), 1e-5); float l2 = 0.18 * pow(l / 0.18, 1.16); c *= l2 / l;
  c = max(vec3(0.0), mix(vec3(l2), c, 1.15));
  float sh = 1.0 - smoothstep(0.0, 0.16, l2); c += sh * vec3(0.0032, 0.0020, 0.0072);
  float p = max(c.r, max(c.g, c.b)); float s = 0.85;
  if (p > s) { float q = 1.0 - s; float np = 1.0 - q * q / (p + q - s); c *= np / p; float g = 1.0 - 1.0 / (0.04 * (p - np) + 1.0); c = mix(c, vec3(np), g); }
  vec2 v = vUv - 0.5; c *= 1.0 - 0.14 * smoothstep(0.28, 0.78, length(v * vec2(0.9, 1.0)));
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

const BLOOM_MIPS = 6;

export class LightPost {
  constructor(width, height, opts = {}) {
    this.w = Math.max(2, Math.round(width));
    this.h = Math.max(2, Math.round(height));
    const samples = opts.samples ?? 4;
    const HF = T.HalfFloatType;
    const rt = (a, b, o = {}) =>
      new T.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), {
        type: HF,
        depthBuffer: false,
        ...o,
      });
    const mk = (f, u) =>
      new T.ShaderMaterial({
        vertexShader: QV,
        fragmentShader: f,
        uniforms: u,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
    const v2 = () => ({ value: new T.Vector2() });
    const tx = () => ({ value: null });
    const rw = this.w / 2, rh = this.h / 2;

    this.main = rt(this.w, this.h, {
      samples,
      depthBuffer: true,
      depthTexture: new T.DepthTexture(this.w, this.h),
    });
    this.dof = rt(this.w, this.h);
    this.refl = rt(rw, rh, { samples, depthBuffer: true, depthTexture: new T.DepthTexture(rw, rh) });
    this.r1a = rt(rw / 2, rh / 2);
    this.r1 = rt(rw / 2, rh / 2);
    this.r2a = rt(rw / 4, rh / 4);
    this.r2 = rt(rw / 4, rh / 4);
    this.d = Array.from({ length: BLOOM_MIPS }, (_, i) => rt(this.w / 2 ** (i + 1), this.h / 2 ** (i + 1)));
    this.u = Array.from({ length: BLOOM_MIPS - 1 }, (_, i) => rt(this.w / 2 ** (i + 1), this.h / 2 ** (i + 1)));

    this.mDof = mk(DOFH, {
      tCol: tx(),
      tDep: tx(),
      res: { value: new T.Vector2(this.w, this.h) },
      near: { value: 0.1 },
      far: { value: 100 },
      fd: { value: 2.5 },
      ap: { value: 10 },
    });
    this.mPre = mk(PRE, { t: tx() });
    this.mDown = mk(DOWN, { t: tx(), px: v2() });
    this.mUp = mk(UP, { t: tx(), b: tx(), px: v2(), w: { value: 0.8 } });
    this.mBlur = mk(BLUR, { t: tx(), px: v2() });
    this.mFin = mk(FIN, { t: tx(), b: tx(), bk: { value: 0.42 }, expo: { value: 1 } });

    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.vc = new T.PerspectiveCamera();
    this.probes = new Map();

    RU.tR0.value = this.refl.texture;
    RU.tR1.value = this.r1.texture;
    RU.tR2.value = this.r2.texture;
    RU.tRD.value = this.refl.depthTexture;
  }

  render(gl, scene, cam, opts = {}) {
    const {
      fd = 2.5,
      ap = 10,
      bloom = 0.42,
      expo = 1,
      floors: floorNames = [],
      floorY = 0,
      probe = null,
      pkey = null,
      metal = 1.5,
    } = opts;
    const pass = (m, t) => {
      this.quad.material = m;
      gl.setRenderTarget(t);
      gl.render(this.qs, this.qc);
    };

    const floors = [], cards = [], metals = [];
    scene.traverse((o) => {
      if (o.userData.card) cards.push(o);
      const sm = o.material;
      if (sm && sm.isShaderMaterial && !sm.userData.lk) {
        sm.userData.lk = 1;
        if (!/LKCARD|colorspace_fragment/.test(sm.fragmentShader)) {
          sm.fragmentShader =
            sm.fragmentShader.replace('void main', 'void lkMain') +
            '\nvoid main(){ lkMain(); vec3 k = clamp(gl_FragColor.rgb, 0.0, 1.0); gl_FragColor.rgb = mix(k / 12.92, pow((k + 0.055) / 1.055, vec3(2.4)), step(0.04045, k)); }';
          sm.needsUpdate = true;
        }
      }
      if (sm && sm.isMeshStandardMaterial) {
        if (floorNames.includes(sm.name)) {
          floors.push(o);
          patchFloor(sm);
        }
        if (sm.metalness > 0.5 || sm.roughness < 0.15) metals.push(sm);
      }
    });

    cam.updateMatrixWorld();

    let env = pkey ? this.probes.get(pkey) : undefined;
    if (!env && probe && pkey) {
      cards.forEach((c) => { c.visible = false; });
      const ct = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType });
      const cc = new T.CubeCamera(0.05, 80, ct);
      cc.position.set(...probe);
      cc.updateMatrixWorld();
      cc.update(gl, scene);
      const pm = new T.PMREMGenerator(gl);
      env = pm.fromCubemap(ct.texture).texture;
      pm.dispose();
      ct.dispose();
      this.probes.set(pkey, env);
      cards.forEach((c) => { c.visible = true; });
    }
    if (env) {
      for (const m of metals) {
        if (m.envMap !== env) {
          m.envMap = env;
          m.needsUpdate = true;
        }
        m.envMapIntensity = metal;
      }
    }

    if (floors.length) {
      const vc = this.vc;
      vc.fov = cam.fov;
      vc.aspect = cam.aspect;
      vc.near = cam.near;
      vc.far = cam.far;
      vc.updateProjectionMatrix();
      const dir = cam.getWorldDirection(new T.Vector3());
      vc.position.set(cam.position.x, 2 * floorY - cam.position.y, cam.position.z);
      vc.up.set(0, 1, 0);
      vc.lookAt(vc.position.x + dir.x, vc.position.y - dir.y, vc.position.z + dir.z);
      vc.updateMatrixWorld();
      RU.uRM.value.multiplyMatrices(vc.projectionMatrix, vc.matrixWorldInverse);
      RU.uRN.value.set(vc.near, vc.far);
      floors.forEach((f) => { f.visible = false; });
      shared.uPx.value = 4.5;
      gl.setRenderTarget(this.refl);
      gl.clear();
      gl.render(scene, vc);
      floors.forEach((f) => { f.visible = true; });
      shared.uPx.value = 9;
      const bl = (src, x, y, t) => {
        this.mBlur.uniforms.t.value = src;
        this.mBlur.uniforms.px.value.set(x, y);
        pass(this.mBlur, t);
      };
      bl(this.refl.texture, 2 / this.w, 0, this.r1a);
      bl(this.r1a.texture, 0, 3 / this.h, this.r1);
      bl(this.r1.texture, 7 / this.w, 0, this.r2a);
      bl(this.r2a.texture, 0, 10 / this.h, this.r2);
    }

    gl.setRenderTarget(this.main);
    gl.clear();
    gl.render(scene, cam);

    const du = this.mDof.uniforms;
    du.tCol.value = this.main.texture;
    du.tDep.value = this.main.depthTexture;
    du.near.value = cam.near;
    du.far.value = cam.far;
    du.fd.value = Math.max(0.02, fd);
    du.ap.value = ap;
    pass(this.mDof, this.dof);

    this.mPre.uniforms.t.value = this.dof.texture;
    pass(this.mPre, this.d[0]);
    for (let i = 1; i < BLOOM_MIPS; i++) {
      this.mDown.uniforms.t.value = this.d[i - 1].texture;
      this.mDown.uniforms.px.value.set(1 / this.d[i - 1].width, 1 / this.d[i - 1].height);
      pass(this.mDown, this.d[i]);
    }
    let up = this.d[BLOOM_MIPS - 1];
    for (let i = BLOOM_MIPS - 2; i >= 0; i--) {
      this.mUp.uniforms.t.value = up.texture;
      this.mUp.uniforms.b.value = this.d[i].texture;
      this.mUp.uniforms.px.value.set(1 / up.width, 1 / up.height);
      this.mUp.uniforms.w.value = 0.8;
      pass(this.mUp, this.u[i]);
      up = this.u[i];
    }

    this.mFin.uniforms.t.value = this.dof.texture;
    this.mFin.uniforms.b.value = up.texture;
    this.mFin.uniforms.bk.value = bloom;
    this.mFin.uniforms.expo.value = expo;
    pass(this.mFin, null);
  }

  dispose() {
    this.main.dispose();
    this.dof.dispose();
    this.refl.dispose();
    this.r1a.dispose();
    this.r1.dispose();
    this.r2a.dispose();
    this.r2.dispose();
    this.d.forEach((t) => t.dispose());
    this.u.forEach((t) => t.dispose());
    [this.mDof, this.mPre, this.mDown, this.mUp, this.mBlur, this.mFin].forEach((m) => m.dispose());
    this.quad.geometry.dispose();
    for (const tex of this.probes.values()) tex.dispose();
    this.probes.clear();
  }
}
