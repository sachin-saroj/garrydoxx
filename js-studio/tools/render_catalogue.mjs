import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CAT_DIR = join(ROOT, 'catalogue');
const token = randomUUID();
const MIME = {
  html: 'text/html',
  js: 'text/javascript',
  mjs: 'text/javascript',
  json: 'application/json',
  jpg: 'image/jpeg',
  png: 'image/png',
};

let browser, watch;
function stop(code) {
  clearTimeout(watch);
  browser?.kill();
  server.close();
  process.exitCode = code;
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const rel = decodeURIComponent(u.pathname.slice(1));
    if (req.method === 'GET') {
      const mapped = rel.startsWith('vendor/') ? 'pilot/' + rel : rel;
      const full = resolve(ROOT, mapped);
      if (!full.startsWith(ROOT) || !existsSync(full)) {
        if (rel !== 'favicon.ico') console.error('404 GET:', rel, '->', full);
        return res.writeHead(404).end();
      }
      const ext = full.split('.').pop();
      const buf = readFileSync(full);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': buf.length });
      return res.end(buf);
    }
    if (req.method === 'POST' && u.searchParams.get('token') === token && rel.startsWith('save/')) {
      const sub = rel.slice('save/'.length);
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const buf = Buffer.concat(chunks);
      res.end('ok');
      if (sub === 'done' || sub === 'error') {
        console.log(sub, buf.toString().slice(0, 400));
        return stop(sub === 'done' ? 0 : 1);
      }
      const target = resolve(CAT_DIR, sub);
      if (!target.startsWith(CAT_DIR)) return;
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, buf);
      return;
    }
    res.writeHead(404).end();
  } catch (e) {
    console.error(e);
    res.end();
    stop(1);
  }
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  if (!existsSync(chrome)) throw Error('Set CHROME to local Chrome executable');
  const url = `http://127.0.0.1:${port}/catalogue/render_assets.html?token=${token}`;
  browser = spawn(
    chrome,
    [
      '--headless',
      '--no-first-run',
      '--disable-background-networking',
      '--enable-unsafe-swiftshader',
      '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'gd-cat-')),
      url,
    ],
    { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }
  );
  browser.stderr.on('data', (d) => {
    const s = d.toString();
    if (s.includes('CONSOLE') || s.includes('ERROR') || s.includes('Uncaught')) process.stderr.write(s);
  });
  watch = setTimeout(() => stop(2), 300000);
});
