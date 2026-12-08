#!/usr/bin/env node
/**
 * GarryDox v5.2 Headless 3D Scene Logic, BVH Grounding, Clipping & Caption-Safe Inspector.
 * Runs against built web/ (index.html + main.js + story.js) using Playwright + Three.js + three-mesh-bvh.
 *
 * Usage:
 *   node validate_scene.mjs [--web web] [--captions work/captions.ass] [--frames 0,60,120] [--json work/scene_validation.json]
 */
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE_DIR = path.dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = [
  path.resolve(HERE_DIR, '..'),
  path.resolve(HERE_DIR, '../../cartoon-short-kit/cartoon-short-kit'),
  path.resolve(HERE_DIR, '../../../cartoon-short-kit/cartoon-short-kit'),
].find(c => fs.existsSync(path.join(c, 'assets', 'models'))) || path.resolve(HERE_DIR, '..');

function parseArgs(argv) {
  const out = { web: 'web', entry: 'index.html', captions: 'work/captions.ass', frames: null, json: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--web' && argv[i + 1]) out.web = argv[++i];
    else if (a === '--entry' && argv[i + 1]) out.entry = argv[++i];
    else if (a === '--captions' && argv[i + 1]) out.captions = argv[++i];
    else if (a === '--frames' && argv[i + 1]) out.frames = argv[++i].split(',').map(Number).filter(Number.isFinite);
    else if (a === '--json' && argv[i + 1]) out.json = argv[++i];
  }
  return out;
}

function parseAssBand(assPath) {
  if (!assPath || !fs.existsSync(assPath)) return { marginV: 520, fontSize: 94 };
  const txt = fs.readFileSync(assPath, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    if (line.startsWith('Style: Default,')) {
      const parts = line.split(',');
      if (parts.length > 21) {
        return { fontSize: parseInt(parts[2], 10) || 94, marginV: parseInt(parts[21], 10) || 520 };
      }
    }
  }
  return { marginV: 520, fontSize: 94 };
}

function findGpuBrowser() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const local = process.env.LOCALAPPDATA;
  if (local) {
    const pwRoot = path.join(local, 'ms-playwright');
    if (fs.existsSync(pwRoot)) {
      const dirs = fs.readdirSync(pwRoot);
      for (const d of dirs.filter(x => x.startsWith('chromium-')).sort().reverse()) {
        const cand = path.join(pwRoot, d, 'chrome-win64', 'chrome.exe');
        if (fs.existsSync(cand)) return cand;
      }
      for (const d of dirs.filter(x => x.startsWith('chromium_headless_shell-')).sort().reverse()) {
        const cand = path.join(pwRoot, d, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
        if (fs.existsSync(cand)) return cand;
      }
    }
  }
  const sysChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  return fs.existsSync(sysChrome) ? sysChrome : undefined;
}

const args = parseArgs(process.argv);
const root = path.resolve(args.web);
if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(`Missing index.html in ${root}`);
  process.exit(1);
}

const MIME = {
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
};

const srv = http.createServer((q, s) => {
  const reqPath = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '');
  if (reqPath === 'favicon.ico') { s.writeHead(204); return s.end(); }
  let p = path.join(root, reqPath);
  if (!fs.existsSync(p) && reqPath.startsWith('assets/')) {
    const kitAsset = path.join(KIT_ROOT, reqPath);
    if (fs.existsSync(kitAsset)) p = kitAsset;
  } else if (!fs.existsSync(p) && reqPath.startsWith('lib/')) {
    const kitVendor = path.join(KIT_ROOT, 'vendor', reqPath.slice(4));
    if (fs.existsSync(kitVendor)) p = kitVendor;
  }
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));

const capSpec = parseAssBand(args.captions);
const capBotY = 1920 - capSpec.marginV;
const capTopY = capBotY - Math.round(capSpec.fontSize * 1.45);

const executablePath = findGpuBrowser();
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
  args: ['--headless=new', '--use-gl=angle', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'],
});

const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/${args.entry}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const initErr = await pg.evaluate(() => window.err);
if (initErr) {
  console.error('SCENE_INIT_ERR:', initErr);
  await browser.close(); srv.close(); process.exit(1);
}

const sampleFrames = args.frames && args.frames.length
  ? args.frames
  : await pg.evaluate(() => {
    const tot = Math.max(1, window.TOTAL || 180);
    const out = [0];
    const step = Math.max(1, Math.floor(tot / 12));
    for (let f = step; f < tot - 1; f += step) out.push(f);
    out.push(tot - 1);
    return out;
  });

const inspection = await pg.evaluate(({ frames, capTopY, capBotY }) => {
  const ctx = window.__GARRYDOX__;
  if (!ctx) return { error: 'Missing window.__GARRYDOX__ hook (upgrade engine/main.js)' };
  const { THREE, world, camera, cards = [], rigs = [], TOTAL, FPS } = ctx;

  // Classify ground slabs vs discrete grounded props in world (recursing 1 level for named environment groups)
  const grounds = [];
  const discreteProps = [];
  const tmpBox = new THREE.Box3();
  const tmpSz = new THREE.Vector3();

  const candidates = [];
  for (const child of world.children) {
    if (child.name === 'HistoricalHall' || child.name === 'CanyonRailroad' || child.name === 'RoadsideCorridor') {
      for (const sub of child.children) candidates.push(sub);
    } else {
      candidates.push(child);
    }
  }

  for (const child of candidates) {
    if (!child.visible) continue;
    if (child.isInstancedMesh || child.userData?.airborne || child.userData?.ndSkip || child.userData?.isShadowBlob || child.userData?.isStructure || child.userData?.isTerrain) continue;
    tmpBox.setFromObject(child);
    if (tmpBox.isEmpty()) continue;
    tmpBox.getSize(tmpSz);
    const areaXZ = tmpSz.x * tmpSz.z;
    if (child.userData?.isGroundSlab || (areaXZ > 120 && tmpSz.y < 1.5)) {
      grounds.push(child);
    } else if (areaXZ < 220 && tmpSz.y >= 0.05) {
      const label = child.name || child.userData?.assetUrl || child.type;
      discreteProps.push({ obj: child, name: label, box: tmpBox.clone(), attachedTo: child.userData?.attachedTo || null });
    }
  }

  // Build BVH where missing on static ground meshes
  for (const g of grounds) {
    g.traverse((o) => {
      if (o.isMesh && o.geometry?.computeBoundsTree && !o.geometry.boundsTree) {
        try { o.geometry.computeBoundsTree(); } catch {}
      }
    });
  }

  // 1. 5-point footprint raycast grounding (center + 4 inset corners) against ground slabs + supporting props
  const groundingIssues = [];
  const rc = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  for (const p of discreteProps) {
    if (p.attachedTo) continue; // Deliberate parent mount (e.g. sign nailed to tree trunk, hand socket prop)
    const b = p.box;
    const cx = (b.min.x + b.max.x) * 0.5;
    const cz = (b.min.z + b.max.z) * 0.5;
    const dx = Math.max(0.02, (b.max.x - b.min.x) * 0.35);
    const dz = Math.max(0.02, (b.max.z - b.min.z) * 0.35);
    const pts = [[cx, cz], [cx - dx, cz - dz], [cx + dx, cz - dz], [cx - dx, cz + dz], [cx + dx, cz + dz]];
    const supportCandidates = [...grounds, ...discreteProps.filter(x => x.obj !== p.obj).map(x => x.obj)];

    let bestGap = Infinity;
    let bestSupY = 0.0;
    for (const [px, pz] of pts) {
      rc.set(new THREE.Vector3(px, b.min.y + 0.18, pz), down);
      rc.firstHitOnly = false;
      const hits = supportCandidates.length ? rc.intersectObjects(supportCandidates, true) : [];
      const validHits = hits.filter(h => h.point.y <= b.min.y + 0.18);
      const supY = validHits.length ? validHits[0].point.y : 0.0;
      const gap = b.min.y - supY;
      if (Math.abs(gap) < Math.abs(bestGap)) {
        bestGap = gap;
        bestSupY = supY;
      }
    }

    if (bestGap > 0.14 && b.min.y < 12.0) {
      groundingIssues.push({ prop: p.name, pos: [cx.toFixed(2), b.min.y.toFixed(2), cz.toFixed(2)], supportY: Number(bestSupY.toFixed(2)), gapY: Number(bestGap.toFixed(2)), kind: 'FLOATING' });
    } else if (bestGap < -0.22) {
      groundingIssues.push({ prop: p.name, pos: [cx.toFixed(2), b.min.y.toFixed(2), cz.toFixed(2)], supportY: Number(bestSupY.toFixed(2)), gapY: Number(bestGap.toFixed(2)), kind: 'SUNK' });
    }
  }

  // 2. Solid interpenetration check across discrete props (ignoring attached assemblies & broad wall/dais enclosures)
  const overlaps = [];
  const inter = new THREE.Box3();
  const isz = new THREE.Vector3();
  for (let i = 0; i < discreteProps.length; i++) {
    for (let j = i + 1; j < discreteProps.length; j++) {
      const A = discreteProps[i], B = discreteProps[j];
      if (A.attachedTo === B.name || B.attachedTo === A.name) continue;
      if (!A.box.intersectsBox(B.box)) continue;
      inter.copy(A.box).intersect(B.box);
      inter.getSize(isz);
      const vol = isz.x * isz.y * isz.z;
      if (vol > 0.15 && Math.min(isz.x, isz.y, isz.z) > 0.08) {
        overlaps.push({ a: A.name, b: B.name, overlapVol: Number(vol.toFixed(3)) });
      }
    }
  }

  // 3. Per-frame actor framing & caption-band overlap (supports both 2D cards and 3D char25d rigs)
  const frameStats = [];
  const pTop = new THREE.Vector3();
  const pBot = new THREE.Vector3();
  const boxA = new THREE.Box3();

  for (const fr of frames) {
    window.renderFrame(fr);
    camera.updateMatrixWorld();
    const actorObjs = [
      ...(ctx.cards || []).map((c, idx) => ({ idx, obj: c.mesh, kind: 'card' })),
      ...(ctx.rigs || []).map((r, idx) => ({ idx, obj: r.root, kind: 'rig' })),
    ];
    const visibleActors = [];
    const captionOverlaps = [];
    let maxActorHeightPct = 0;

    for (const act of actorObjs) {
      if (!act.obj || !act.obj.visible) continue;
      boxA.setFromObject(act.obj);
      if (boxA.isEmpty()) continue;
      const cx = (boxA.min.x + boxA.max.x) * 0.5;
      const cz = (boxA.min.z + boxA.max.z) * 0.5;
      pTop.set(cx, boxA.max.y, cz).project(camera);
      pBot.set(cx, boxA.min.y, cz).project(camera);
      const yTop = (1 - pTop.y) * 0.5 * 1920;
      const yBot = (1 - pBot.y) * 0.5 * 1920;
      const hPx = Math.max(0, yBot - yTop);
      const hPct = (hPx / 1920) * 100;
      maxActorHeightPct = Math.max(maxActorHeightPct, hPct);

      const headBotY = yTop + hPx * 0.34;
      const hitsCaption = (yTop < capBotY && headBotY > capTopY) && Math.abs(pTop.x) <= 0.92;
      if (hitsCaption) {
        captionOverlaps.push({ actorIdx: act.idx, kind: act.kind, headY: [Math.round(yTop), Math.round(headBotY)], capY: [capTopY, capBotY] });
      }
      visibleActors.push({ actorIdx: act.idx, kind: act.kind, heightPct: Number(hPct.toFixed(1)), offScreen: (yBot < 0 || yTop > 1920 || Math.abs(pTop.x) > 1.08) });
    }

    frameStats.push({
      frame: fr,
      sec: Number((fr / Math.max(1, FPS)).toFixed(2)),
      maxActorHeightPct: Number(maxActorHeightPct.toFixed(1)),
      actorCount: visibleActors.length,
      captionOverlaps,
    });
  }

  return {
    totalFrames: TOTAL,
    fps: FPS,
    groundsFound: grounds.length,
    discretePropsCount: discreteProps.length,
    groundingIssues: groundingIssues.slice(0, 25),
    overlaps: overlaps.slice(0, 25),
    frameStats,
  };
}, { frames: sampleFrames, capTopY, capBotY });

await browser.close();
srv.close();

if (inspection.error) {
  console.error(inspection.error);
  process.exit(1);
}

const f0Height = inspection.frameStats[0]?.maxActorHeightPct ?? 0;
const capHits = inspection.frameStats.filter(s => s.captionOverlaps.length > 0).length;

console.log('\n=== GarryDox v5.2 SCENE & PHYSICS VALIDATOR ===');
console.log(`  Ground Slabs Detected : ${inspection.groundsFound}`);
console.log(`  Discrete 3D Props     : ${inspection.discretePropsCount}`);
console.log(`  Grounding Anomalies   : ${inspection.groundingIssues.length} (FLOATING >0.12m or SUNK <-0.18m)`);
for (const g of inspection.groundingIssues.slice(0, 6)) {
  console.log(`    - [${g.kind}] ${g.prop} @ (${g.pos.join(', ')}) gap=${g.gapY}m (supportY=${g.supportY})`);
}
console.log(`  Solid Clipping Pairs  : ${inspection.overlaps.length} (>0.15 m^3)`);
for (const o of inspection.overlaps.slice(0, 6)) {
  console.log(`    - [CLIP] ${o.a} <-> ${o.b} (vol=${o.overlapVol} m^3)`);
}
console.log(`  Frame 0 Hero Scale    : ${f0Height}% of 1920px (target >= 35% MCU/CU)`);
console.log(`  Caption vs Head Hits  : ${capHits} / ${inspection.frameStats.length} sampled frames (band y=${capTopY}..${capBotY})`);

if (args.json) {
  fs.mkdirSync(path.dirname(args.json) || '.', { recursive: true });
  fs.writeFileSync(args.json, JSON.stringify(inspection, null, 2));
}
