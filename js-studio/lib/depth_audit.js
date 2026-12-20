/**
 * Picture-based 3D Pixel-Depth Overlap Audit for garrydoxx-js-webgl-1
 * (ported from Master Animated Shorts audit.tsx).
 * Renders world depth (cards & auditSkip hidden) and each card alone at 432x768,
 * flags pixels where set geometry sits within body thickness T = 0.11 * scale above floorY,
 * and detects card-to-card overlap pairs within 0.1 * (s1 + s2).
 */
import * as T from '../vendor/three.module.js';

const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COPY = `uniform sampler2D d; uniform float n, f; varying vec2 vUv;
void main(){
  float z = texture2D(d, vUv).x;
  float lz = z >= 0.9999999 ? 1.0e9 : (n * f) / (f - z * (f - n));
  gl_FragColor = vec4(lz, 0.0, 0.0, 1.0);
}`;

function nameOf(o) {
  const parts = [];
  for (let k = o; k && parts.length < 3; k = k.parent) {
    const m = k.material;
    const n = k.name || (m && !Array.isArray(m) ? m.name : '') || '';
    if (n) parts.push(n);
  }
  if (parts.length) return parts.join('<');
  const m = o && o.material;
  const g = o && o.geometry;
  const hex = m && !Array.isArray(m) && m.color ? '#' + m.color.getHexString() : '';
  return o ? `${o.type}:${g?.type ?? ''}:${hex}${o.isInstancedMesh ? ':inst' : ''}` : '?';
}

export class DepthAuditPass {
  constructor(opts = {}) {
    this.W = opts.width ?? 432;
    this.H = opts.height ?? 768;
    this.rt = new T.WebGLRenderTarget(this.W, this.H, {
      depthBuffer: true,
      depthTexture: new T.DepthTexture(this.W, this.H),
    });
    this.out = new T.WebGLRenderTarget(this.W, this.H, {
      type: T.FloatType,
      depthBuffer: false,
    });
    this.mat = new T.ShaderMaterial({
      vertexShader: QV,
      fragmentShader: COPY,
      uniforms: { d: { value: this.rt.depthTexture }, n: { value: 0.1 }, f: { value: 100 } },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.buf = new Float32Array(this.W * this.H * 4);
    this.rc = new T.Raycaster();
  }

  evaluate(gl, scene, cam, actors = [], frame = 0) {
    const { W, H } = this;
    cam.updateMatrixWorld();

    const cards = [], skip = [];
    scene.traverse((o) => {
      if (o.userData.cardVis) cards.push(o);
      if (o.userData.auditSkip) skip.push(o);
    });

    const readDepth = () => {
      this.mat.uniforms.n.value = cam.near;
      this.mat.uniforms.f.value = cam.far;
      gl.setRenderTarget(this.out);
      gl.render(this.qs, this.qc);
      gl.readRenderTargetPixels(this.out, 0, 0, W, H, this.buf);
      const d = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) d[i] = this.buf[i * 4];
      return d;
    };

    const prevRT = gl.getRenderTarget();
    const skipVis = skip.map((o) => o.visible);
    const cardVis = cards.map((c) => c.visible);
    skip.forEach((o) => { o.visible = false; });
    cards.forEach((c) => { c.visible = false; });

    gl.setRenderTarget(this.rt);
    gl.clear();
    gl.render(scene, cam);
    const dw = readDepth();

    const top = (o) => {
      let cur = o;
      while (cur.parent && cur.parent !== scene) cur = cur.parent;
      return cur;
    };
    const kids = scene.children.slice();
    const kv = kids.map((k) => k.visible);
    const dc = [];

    for (const c of cards) {
      kids.forEach((k) => { k.visible = false; });
      top(c).visible = true;
      c.visible = true;
      gl.setRenderTarget(this.rt);
      gl.clear();
      gl.render(scene, cam);
      dc.push(readDepth());
      c.visible = false;
    }

    kids.forEach((k, i) => { k.visible = kv[i]; });
    cards.forEach((c, i) => { c.visible = cardVis[i]; });
    skip.forEach((o, i) => { o.visible = skipVis[i]; });
    gl.setRenderTarget(prevRT);

    const inv = cam.projectionMatrixInverse;
    const mw = cam.matrixWorld;
    const v = new T.Vector3();
    const worldAt = (i, z) => {
      const x = ((i % W) + 0.5) / W * 2 - 1;
      const y = (Math.floor(i / W) + 0.5) / H * 2 - 1;
      v.set(x, y, 0.5).applyMatrix4(inv);
      v.multiplyScalar(-z / v.z).applyMatrix4(mw);
      return v;
    };

    const actMap = new Map(actors.map((a) => [a.id, a]));
    const hits = [];
    const pairs = [];
    const GX = 27, GY = 48;

    cards.forEach((c, k) => {
      const id = c.userData.cardVis;
      const a = actMap.get(id);
      if (!a) return;
      const s = a.s ?? 1;
      const thresh = 0.11 * s;
      const floorY = (a.pos?.[1] ?? 0) + (a.ground ? 0.08 : 0.05);
      const d = dc[k];
      let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1, best = -1, bestGap = 9, nIn = 0;
      const grid = new Uint8Array(GX * GY);

      for (let i = 0; i < W * H; i++) {
        const z = d[i];
        if (z > 1e8) continue;
        const g = dw[i] - z;
        if (Math.abs(g) >= thresh) continue;
        if (worldAt(i, dw[i]).y <= floorY) continue;
        n++;
        const x = i % W;
        const y = H - 1 - Math.floor(i / W);
        if (g < 0) nIn++;
        const gi = Math.floor(y / (H / GY)) * GX + Math.floor(x / (W / GX));
        grid[gi] = g < 0 ? 2 : Math.max(1, grid[gi]);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (Math.abs(g) < bestGap) {
          bestGap = Math.abs(g);
          best = i;
        }
      }

      if (n >= 4) {
        let what = '?';
        if (best >= 0) {
          this.rc.setFromCamera(
            new T.Vector2(((best % W) + 0.5) / W * 2 - 1, (Math.floor(best / W) + 0.5) / H * 2 - 1),
            cam,
          );
          this.rc.near = Math.max(0, dc[k][best] - 0.3);
          this.rc.far = dc[k][best] + 0.6;
          const hit = this.rc
            .intersectObjects(kids.filter((o) => !o.userData.card && !o.userData.auditSkip), true)
            .find((h) => h.object.visible && !h.object.userData.cardVis && h.object.type !== 'Sprite' && h.object.type !== 'Points');
          if (hit) what = nameOf(hit.object);
        }
        const wp = worldAt(best, dw[best]);
        hits.push({
          id,
          n,
          nIn,
          box: [x0, y0, x1, y1],
          what,
          at: [Number(wp.x.toFixed(2)), Number(wp.y.toFixed(2)), Number(wp.z.toFixed(2))],
          grid: Array.from(grid).join(''),
        });
      }

      for (let j = k + 1; j < cards.length; j++) {
        const id2 = cards[j].userData.cardVis;
        const b = actMap.get(id2);
        if (!b) continue;
        const T2 = 0.1 * ((a.s ?? 1) + (b.s ?? 1));
        const d2 = dc[j];
        let m = 0;
        for (let i = 0; i < W * H; i++) {
          if (d[i] > 1e8 || d2[i] > 1e8) continue;
          if (Math.abs(d[i] - d2[i]) < T2) m++;
        }
        if (m >= 4) pairs.push({ a: id, b: id2, n: m });
      }
    });

    return {
      f: frame,
      cards: cards.length,
      hits,
      pairs,
      overlapHits: hits.length + pairs.length,
      clean: hits.length === 0 && pairs.length === 0,
    };
  }

  dispose() {
    this.rt.dispose();
    this.out.dispose();
    this.mat.dispose();
    this.quad.geometry.dispose();
  }
}
