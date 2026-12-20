/**
 * Live WebGL2 headless Chrome verification for ported Master v4 Three.js modules:
 *   - nature.js (createSkyDome, makeGrass, createTreeMesh, groundTex)
 *   - lightkit.js (setCardLights, createLitCard, createContactPool, LightPost w/ DOF+Bloom+Mirror+Probe)
 *   - depth_audit.js (DepthAuditPass clean vs intentionally buried fail-closed check)
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json' };

const HTML = `<!doctype html><html><body style="margin:0;background:#000">
<canvas id="c" width="432" height="768"></canvas>
<script type="module">
import * as T from './vendor/three.module.js';
import {
  createSkyDome, makeGrass, createTreeMesh, groundTex, FOLIAGE,
  setCardLights, createLitCard, createContactPool, LightPost,
  DepthAuditPass, getLightEnvelope,
} from './lib/index.js';

const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason || e)));

try {
  const canvas = document.getElementById('c');
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setSize(432, 768);
  renderer.shadowMap.enabled = true;
  const gl = renderer.getContext();

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(56, 432 / 768, 0.05, 120);
  cam.position.set(0, 1.35, 3.8);
  cam.lookAt(0, 0.9, 0);

  const env = getLightEnvelope('Indoor warm');
  const sun = new T.DirectionalLight(env.sunCol, env.sunInt);
  sun.position.set(-3, 5, 4);
  sun.castShadow = true;
  const hemi = new T.HemisphereLight(env.hemiSky, env.hemiGnd, env.hemiInt);
  scene.add(sun, hemi);

  // 1. Nature: sky dome, ground, grass, procedural tree
  scene.add(createSkyDome({ zen: '#2B62CC', hor: '#CFE6FF', sun: [-0.4, 0.6, 0.6], cover: 0.45 }));
  const floorMat = new T.MeshStandardMaterial({
    name: 'polishedFloor',
    map: groundTex('#6f854d', ['#586d3b', '#879d62'], 7, 2),
    roughness: 0.25,
    metalness: 0.1,
  });
  const floor = new T.Mesh(new T.PlaneGeometry(16, 16), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grass = makeGrass({
    n: 120,
    seed: 9,
    place: (r) => [(r() - 0.5) * 6, -1.5 - r() * 3],
    h: [0.15, 0.35],
    w: [0.02, 0.04],
  });
  scene.add(grass);

  const tree = createTreeMesh({ seed: 5, foliage: FOLIAGE.summer, trunkH: 1.8, cardsPerM2: 6 });
  tree.position.set(-2.0, 0, -3.5);
  scene.add(tree);

  // 2. Wall mesh for depth audit test + metallic prop for cube probe
  const wall = new T.Mesh(
    new T.BoxGeometry(2.5, 2.5, 0.4),
    new T.MeshStandardMaterial({ name: 'testWall', color: '#9c4c37', roughness: 0.8 }),
  );
  wall.name = 'testWall';
  wall.position.set(0, 1.25, -2.0);
  scene.add(wall);

  const metalPot = new T.Mesh(
    new T.CylinderGeometry(0.18, 0.14, 0.35, 16),
    new T.MeshStandardMaterial({ color: '#d4a33b', metalness: 0.85, roughness: 0.18 }),
  );
  metalPot.position.set(0.85, 0.18, -0.4);
  scene.add(metalPot);

  // 3. LitCard actor + ContactPool + LightPost
  const cc = document.createElement('canvas');
  cc.width = 256; cc.height = 512;
  const ctx = cc.getContext('2d');
  ctx.fillStyle = '#FCF9F4';
  ctx.beginPath(); ctx.ellipse(128, 130, 68, 72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = '#160C0E'; ctx.stroke();
  ctx.fillStyle = '#256b62';
  ctx.fillRect(88, 200, 80, 170);
  ctx.strokeRect(88, 200, 80, 170);
  const cardTex = new T.CanvasTexture(cc);
  cardTex.colorSpace = T.SRGBColorSpace;

  setCardLights([{ pos: [-2.5, 2.8, 2.5], col: '#FFE3BC', i: 14, rim: 3 }], { at: [0, 0, 0], level: 1.3 });
  const card = createLitCard('C033', { tex: cardTex, w: 0.9, h: 1.7, yOff: 0 });
  card.update({ base: [0, 0, 0], cam: [0, 1.35, 3.8], tex: cardTex, texPx: [256, 512], roll: 0.04 });
  scene.add(card.group);
  scene.add(createContactPool(0.32, 0.6));

  const post = new LightPost(432, 768, { samples: 2 });
  post.render(renderer, scene, cam, {
    fd: 3.8, ap: 8, bloom: 0.35, floors: ['polishedFloor'], floorY: 0, probe: [0.5, 0.8, 0.2], pkey: 'test',
  });

  // Read rendered pixels to confirm non-black output
  const px = new Uint8Array(432 * 768 * 4);
  gl.readPixels(0, 0, 432, 768, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let sumLuma = 0;
  for (let i = 0; i < px.length; i += 16) sumLuma += px[i] + px[i + 1] + px[i + 2];
  const meanRgb = sumLuma / ((px.length / 16) * 3);

  // 4. DepthAuditPass: Clean vs Intersecting wall front face (wall z=-2.0, thickness=0.4 -> front at -1.80)
  const audit = new DepthAuditPass({ width: 432, height: 768 });
  const cleanRes = audit.evaluate(renderer, scene, cam, [{ id: 'C033', pos: [0, 0, 0], s: 1 }], 0);

  card.update({ base: [0, 0, -1.84], cam: [0, 1.35, 3.8], tex: cardTex, texPx: [256, 512] });
  const buriedRes = audit.evaluate(renderer, scene, cam, [{ id: 'C033', pos: [0, 0, -1.84], s: 1 }], 1);

  const glErr = gl.getError();
  post.dispose();
  audit.dispose();
  card.dispose();

  await fetch('/result', {
    method: 'POST',
    body: JSON.stringify({
      ok: errors.length === 0 && glErr === 0 && meanRgb > 5 && cleanRes.clean && !buriedRes.clean && buriedRes.hits.length > 0,
      errors,
      glErr,
      meanRgb: Number(meanRgb.toFixed(2)),
      cleanRes: { clean: cleanRes.clean, hits: cleanRes.hits.length, cards: cleanRes.cards },
      buriedRes: { clean: buriedRes.clean, hits: buriedRes.hits.length, firstHit: buriedRes.hits[0] ? { n: buriedRes.hits[0].n, nIn: buriedRes.hits[0].nIn, what: buriedRes.hits[0].what } : null },
    }),
  });
} catch (err) {
  await fetch('/result', {
    method: 'POST',
    body: JSON.stringify({ ok: false, fatal: String(err?.stack || err), errors }),
  });
}
</script></body></html>`;

let browser, timer, report = null;
function done(code) {
  clearTimeout(timer);
  browser?.kill();
  server.close();
  if (report) console.log(JSON.stringify(report, null, 2));
  process.exit(code);
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const rel = decodeURIComponent(u.pathname.slice(1));
  if (req.method === 'GET') {
    if (rel === '' || rel === 'index.html') {
      return res.writeHead(200, { 'Content-Type': 'text/html' }).end(HTML);
    }
    const mapped = rel.startsWith('vendor/') ? join('pilot', rel) : rel;
    const full = resolve(ROOT, mapped);
    if (!full.startsWith(ROOT) || !existsSync(full)) {
      return res.writeHead(404).end();
    }
    const ext = full.split('.').pop();
    return res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' }).end(readFileSync(full));
  }
  if (req.method === 'POST' && rel === 'result') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    report = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    res.end('ok');
    return done(report.ok ? 0 : 1);
  }
  res.writeHead(404).end();
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if (!existsSync(chrome)) {
    console.error('Chrome not found:', chrome);
    return done(1);
  }
  browser = spawn(
    chrome,
    [
      '--headless',
      '--no-first-run',
      '--disable-background-networking',
      '--use-gl=angle',
      '--enable-unsafe-swiftshader',
      '--window-size=432,768',
      `http://127.0.0.1:${port}/index.html`,
    ],
    { stdio: 'ignore' },
  );
  timer = setTimeout(() => {
    console.error('WebGL verification timed out');
    done(1);
  }, 30000);
});
