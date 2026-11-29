import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildPreviewHtml } from './build-map-effects-preview.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PREVIEW_HTML = path.join(ROOT_DIR, 'docs', 'map-effects-preview.html');
const ASSETS_PUBLIC_ROOT = path.join(ROOT_DIR, 'apps', 'client-pc', 'public', 'assets');
const PACK_DEFAULT_DIR = path.join(ASSETS_PUBLIC_ROOT, 'packs', 'default');
const ART_INBOX_DIR = path.join(ROOT_DIR, 'assets', 'art_inbox');
const ENGINE_SRC_DIR = path.join(ROOT_DIR, 'packages', 'pixel-engine', 'src');
const PREVIEW_TS = path.join(ROOT_DIR, 'scripts', 'map-effects-preview.ts');
const PREVIEW_BUILDER = path.join(ROOT_DIR, 'scripts', 'build-map-effects-preview.mjs');

const PORT = Number(process.env.PREVIEW_PORT ?? 4175);
const WATCH_INBOX = process.argv.includes('--watch-inbox');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

/** @type {Set<http.ServerResponse>} */
const sseClients = new Set();

function broadcastEvent(event, payload) {
  const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
}

let importRunning = false;
let importPending = false;
function runImportArt() {
  if (importRunning) {
    importPending = true;
    return Promise.resolve({ ok: true, message: 'Đang xếp hàng chạy import:art...' });
  }
  importRunning = true;
  broadcastEvent('import-status', { ok: true, message: 'Đang chạy scripts/import-custom-art.py...' });
  return new Promise((resolve) => {
    const child = spawn('python', ['scripts/import-custom-art.py'], {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('close', (code) => {
      importRunning = false;
      const ok = code === 0;
      const message = ok
        ? 'import:art hoàn tất — đang cập nhật ảnh realtime!'
        : `import:art lỗi (code ${code}): ${stderr.slice(0, 140)}`;
      broadcastEvent('import-status', { ok, message });
      if (ok) {
        // Also ensure preview HTML gets latest embedded manifest fallback
        void buildPreviewHtml().catch(() => {});
      }
      resolve({ ok, message });
      if (importPending) {
        importPending = false;
        void runImportArt();
      }
    });
  });
}

// 1. Watch compiled asset pack (`apps/client-pc/public/assets/packs/default`)
let assetDebounceTimer = null;
const pendingAssetFiles = new Set();

if (fs.existsSync(PACK_DEFAULT_DIR)) {
  fs.watch(PACK_DEFAULT_DIR, { recursive: true }, (_eventType, filename) => {
    if (!filename) return;
    const rel = String(filename).replace(/\\/g, '/');
    if (rel.endsWith('.tmp') || rel.includes('~')) return;
    pendingAssetFiles.add(rel);
    if (assetDebounceTimer) clearTimeout(assetDebounceTimer);
    assetDebounceTimer = setTimeout(() => {
      const files = Array.from(pendingAssetFiles);
      pendingAssetFiles.clear();
      console.log(`[live-assets] changed: ${files.join(', ')}`);
      broadcastEvent('assets-changed', { files, ts: Date.now() });
    }, 120);
  });
}

// 2. Optionally watch `assets/art_inbox` and auto-run `import-custom-art.py`
if (WATCH_INBOX && fs.existsSync(ART_INBOX_DIR)) {
  let inboxTimer = null;
  fs.watch(ART_INBOX_DIR, { recursive: true }, (_eventType, filename) => {
    if (!filename) return;
    const rel = String(filename).replace(/\\/g, '/');
    if (!/\.(png|jpg|jpeg|webp)$/i.test(rel)) return;
    if (inboxTimer) clearTimeout(inboxTimer);
    inboxTimer = setTimeout(() => {
      console.log(`[art-inbox] detected change in ${rel} -> running import:art`);
      void runImportArt();
    }, 450);
  });
}

// 3. Watch pixel-engine & preview script sources for auto-rebuild
let codeDebounceTimer = null;
function scheduleCodeRebuild(trigger) {
  if (codeDebounceTimer) clearTimeout(codeDebounceTimer);
  codeDebounceTimer = setTimeout(async () => {
    try {
      const { sizeKB } = await buildPreviewHtml();
      console.log(`[code-rebuild] ${trigger} -> rebuilt preview (${sizeKB} KB)`);
      broadcastEvent('code-rebuilt', { trigger, ts: Date.now() });
    } catch (err) {
      console.error('[code-rebuild] error:', err);
    }
  }, 200);
}

if (fs.existsSync(ENGINE_SRC_DIR)) {
  fs.watch(ENGINE_SRC_DIR, { recursive: true }, (_ev, file) => {
    if (file && String(file).endsWith('.ts')) scheduleCodeRebuild(String(file));
  });
}
if (fs.existsSync(PREVIEW_TS)) {
  fs.watch(PREVIEW_TS, () => scheduleCodeRebuild('scripts/map-effects-preview.ts'));
}
if (fs.existsSync(PREVIEW_BUILDER)) {
  fs.watch(PREVIEW_BUILDER, () => scheduleCodeRebuild('scripts/build-map-effects-preview.mjs'));
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(data));
}

function serveFile(res, filePath, method = 'GET') {
  const safePath = path.resolve(filePath);
  fs.readFile(safePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'no-store, must-revalidate',
      'Access-Control-Allow-Origin': '*',
    });
    if (method === 'HEAD') {
      res.end();
    } else {
      res.end(buf);
    }
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? '127.0.0.1'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  if (pathname === '/__health') {
    sendJson(res, 200, { ok: true, watchInbox: WATCH_INBOX, port: PORT });
    return;
  }

  if (pathname === '/favicon.ico') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' });
    res.end();
    return;
  }

  if (pathname === '/__events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ ts: Date.now(), watchInbox: WATCH_INBOX })}\n\n`);
    sseClients.add(res);
    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 20000);
    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
    return;
  }

  if (pathname === '/__api/run-import' && req.method === 'POST') {
    const result = await runImportArt();
    sendJson(res, result.ok ? 200 : 500, result);
    return;
  }

  if (pathname === '/' || pathname === '/docs/map-effects-preview.html' || pathname === '/map-effects-preview.html') {
    serveFile(res, PREVIEW_HTML, req.method);
    return;
  }

  // Serve `/assets/...` OR `/apps/client-pc/public/assets/...` directly from disk
  let assetRel = null;
  if (pathname.startsWith('/assets/')) {
    assetRel = pathname.slice('/assets/'.length);
  } else if (pathname.startsWith('/apps/client-pc/public/assets/')) {
    assetRel = pathname.slice('/apps/client-pc/public/assets/'.length);
  }

  if (assetRel !== null) {
    const resolved = path.resolve(ASSETS_PUBLIC_ROOT, assetRel);
    if (!resolved.startsWith(ASSETS_PUBLIC_ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    serveFile(res, resolved, req.method);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

await buildPreviewHtml();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Live Map Effects Preview running at:`);
  console.log(`  http://127.0.0.1:${PORT}/docs/map-effects-preview.html`);
  console.log(`Watching pack dir: ${PACK_DEFAULT_DIR}`);
  if (WATCH_INBOX) {
    console.log(`Watching inbox dir (auto import:art): ${ART_INBOX_DIR}`);
  }
});
