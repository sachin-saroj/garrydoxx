// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality] [--format png|jpg]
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

if (process.env.GARRYDOX_ALLOW_LEGACY_ENGINE !== '1') {
  console.error(
    'BLOCKED: Legacy cartoon-short-kit render.mjs is disabled. ' +
    'Use garrydoxx-js-webgl-1 via python js-studio/studio.py. ' +
    'Set GARRYDOX_ALLOW_LEGACY_ENGINE=1 only with explicit user approval.'
  );
  process.exit(2);
}

const rawArgs = process.argv.slice(2);
let format = (process.env.FRAME_FMT || 'png').toLowerCase();
let entryHtml = process.env.ENTRY_HTML || 'index.html';
const pos = [];
for (let i = 0; i < rawArgs.length; i++) {
  if (rawArgs[i] === '--format' && rawArgs[i + 1]) format = rawArgs[++i].toLowerCase();
  else if (rawArgs[i] === '--entry' && rawArgs[i + 1]) entryHtml = rawArgs[++i];
  else pos.push(rawArgs[i]);
}
if (!['png', 'jpg', 'jpeg'].includes(format)) format = 'png';
const ext = format === 'png' ? 'png' : 'jpg';
const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';

const [outdir, spec, step = '1', qual = '0.96'] = pos;
if (!outdir || !spec) {
  console.error('Usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality] [--format png|jpg]');
  process.exit(1);
}

fs.mkdirSync(outdir, { recursive: true });
const frames = [];
for (const part of spec.split(',')) {
  if (part.includes('-')) {
    const [a, b] = part.split('-').map(Number);
    for (let f = a; f <= b; f += +step) frames.push(f);
  } else frames.push(+part);
}

const root = process.env.WEB || path.resolve('web');
const MIME = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.html': 'text/html',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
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
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    s.writeHead(404);
    return s.end();
  }
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));

function findGpuBrowser() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const local = process.env.LOCALAPPDATA;
  if (local) {
    const pwRoot = path.join(local, 'ms-playwright');
    if (fs.existsSync(pwRoot)) {
      const dirs = fs.readdirSync(pwRoot);
      const fullDirs = dirs.filter(d => d.startsWith('chromium-')).sort().reverse();
      for (const d of fullDirs) {
        const cand = path.join(pwRoot, d, 'chrome-win64', 'chrome.exe');
        if (fs.existsSync(cand)) return cand;
      }
      const shellDirs = dirs.filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse();
      for (const d of shellDirs) {
        const cand = path.join(pwRoot, d, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
        if (fs.existsSync(cand)) return cand;
      }
    }
  }
  const sysChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (fs.existsSync(sysChrome)) return sysChrome;
  return undefined;
}

const executablePath = findGpuBrowser();
const useCpu = !!process.env.SWIFTSHADER;
const launchArgs = useCpu
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : ['--headless=new', '--use-gl=angle', '--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'];

const b = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
  args: launchArgs,
});
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { if (m.type() === 'error') console.log('PAGE_ERR', m.text()); });
pg.on('pageerror', e => console.log('ERR', e.message));

await pg.goto(`http://localhost:${srv.address().port}/${entryHtml}${process.env.HASH || ''}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) {
  console.log('page error:', await pg.evaluate(() => window.err));
  process.exit(1);
}

const gpuInfo = await pg.evaluate(() => {
  const gl = document.getElementById('c')?.getContext('webgl2') || document.getElementById('c')?.getContext('webgl');
  const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
  return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log(`WEBGL_RENDERER: ${gpuInfo} | format=${ext}`);

const t0 = Date.now();
for (const f of frames) {
  const outFile = path.join(outdir, `f${String(f).padStart(4, '0')}.${ext}`);
  if (process.env.RESUME && fs.existsSync(outFile)) continue;
  const d = await pg.evaluate(([fr, q, mType]) => {
    if (window.location.hash === '#nd') window.DEBUG_ND = 1;
    if (window.location.hash === '#e') window.DEBUG_E = 1;
    window.renderFrame(fr);
    const cvs = document.getElementById('c');
    return mType === 'image/png' ? cvs.toDataURL('image/png') : cvs.toDataURL('image/jpeg', q);
  }, [f, +qual, mimeType]);
  fs.writeFileSync(outFile, Buffer.from(d.split(',')[1], 'base64'));
}
const elapsed = (Date.now() - t0) / 1000;
console.log(`done ${frames.length} frames in ${elapsed.toFixed(2)}s (${(elapsed / Math.max(1, frames.length)).toFixed(3)} s/frame)`);
await b.close();
srv.close();
