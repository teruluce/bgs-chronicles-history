import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ARCHIVE_DIR = path.resolve(__dirname, 'archive-store');
const BLOBS_DIR = path.join(ARCHIVE_DIR, 'blobs');
const MANIFESTS_DIR = path.join(ARCHIVE_DIR, 'manifests');
const DATA_DIR = path.resolve(__dirname, 'archive-data');
const REFLECTIONS_FILE = path.join(DATA_DIR, 'reflections.json');

interface ManifestEntry {
  blob: string;
  gz: boolean;
  size: number;
  type: string;
}

interface ManifestFile {
  id: string;
  sha: string;
  files: Record<string, ManifestEntry>;
}

interface CatalogItem {
  id: string;
  sha: string;
  dateJst: string;
  dateUtc: string;
  author: string;
  commitMessage: string;
  totalRepoFiles: number;
  archivedFiles: number;
  htmlCount: number;
  cssCount: number;
  jsCount: number;
  imgCount: number;
  totalSizeBytes: number;
  pageTitle: string;
  bgColor: string;
  fonts: string[];
  features: string[];
  missingAssets: Array<{page: string; ref: string}>;
  externalHosts: string[];
  trackerHits: string[];
  pages: Array<{path: string; title: string}>;
}

interface ReflectionsStore {
  preface: string;
  updatedAt: string;
  entries: Record<string, {note: string; highlights: string; updatedAt: string}>;
}

const manifestCache = new Map<string, ManifestFile>();

function loadCatalog(): CatalogItem[] {
  const file = path.join(ARCHIVE_DIR, 'catalog.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')) as CatalogItem[];
}

function loadGitStats(): Record<string, unknown> {
  const file = path.join(ARCHIVE_DIR, 'git-stats.json');
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown>;
}

function loadManifest(id: string): ManifestFile | null {
  if (!/^[0-9a-f]{7,12}$/i.test(id)) return null;
  if (manifestCache.has(id)) return manifestCache.get(id)!;
  const manifestPath = path.join(MANIFESTS_DIR, `${id}.json`);
  if (!fs.existsSync(manifestPath)) return null;
  const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as ManifestFile;
  manifestCache.set(id, parsed);
  return parsed;
}

function readBlobBuffer(entry: ManifestEntry): Buffer {
  const raw = fs.readFileSync(path.join(BLOBS_DIR, entry.blob));
  return entry.gz ? zlib.gunzipSync(raw) : raw;
}

function readReflections(): ReflectionsStore {
  if (!fs.existsSync(REFLECTIONS_FILE)) {
    return {preface: '', updatedAt: '', entries: {}};
  }
  try {
    return JSON.parse(fs.readFileSync(REFLECTIONS_FILE, 'utf8')) as ReflectionsStore;
  } catch {
    return {preface: '', updatedAt: '', entries: {}};
  }
}

function writeReflections(next: ReflectionsStore): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  fs.writeFileSync(REFLECTIONS_FILE, JSON.stringify(next, null, 2), 'utf8');
}

function sanitizeArchivePath(rawPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    decoded = rawPath;
  }
  const normalized = decoded.replace(/^\/+/, '').replace(/\\/g, '/');
  if (normalized.includes('..') || normalized.includes('\0')) return null;
  return normalized;
}

function resolveManifestEntry(
  manifest: ManifestFile,
  reqPath: string,
): {key: string; entry: ManifestEntry} | null {
  const clean = reqPath.replace(/^\/+/, '');
  const candidates: string[] = [];
  if (!clean || clean === '.') {
    candidates.push('index.html');
  } else {
    candidates.push(clean);
    if (clean.endsWith('/')) {
      candidates.push(`${clean}index.html`);
    } else {
      candidates.push(`${clean}/index.html`);
      if (!path.extname(clean)) {
        candidates.push(`${clean}.html`);
      }
    }
  }
  for (const key of candidates) {
    if (Object.prototype.hasOwnProperty.call(manifest.files, key)) {
      return {key, entry: manifest.files[key]};
    }
  }
  return null;
}

/**
 * Non-invasive archival safety shim injected ONLY into HTTP response bytes
 * (never alters stored blobs). Blocks popups/alerts/external form posts and
 * redirects external link clicks into an unobtrusive notice while keeping
 * original HTML, CSS, JS, animations, dark/curse modes, and relative links intact.
 */
function buildIsolationShim(snapshotId: string, pagePath: string): string {
  const safeId = JSON.stringify(snapshotId);
  const safePage = JSON.stringify(pagePath);
  return `<script data-archive-shim="1">(function(){
var SNAP=${safeId},PAGE=${safePage};
try{window.open=function(u){showNote("外部リンクを隔離しました: "+(u||""));return null;};}catch(e){}
try{window.alert=function(m){showNote(String(m));};}catch(e){}
try{window.confirm=function(){return false;};}catch(e){}
function showNote(text){
  var id="__archive_iso_notice__";
  var el=document.getElementById(id);
  if(!el){
    el=document.createElement("div");
    el.id=id;
    el.style.cssText="position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483647;background:#1c1209;color:#f5edd8;border:1px solid #8a6820;padding:10px 14px;font:12px/1.5 'Noto Serif JP',serif;display:flex;justify-content:space-between;align-items:center;gap:12px;box-shadow:0 8px 24px rgba(0,0,0,.35);";
    var span=document.createElement("span");
    span.id=id+"_txt";
    var btn=document.createElement("button");
    btn.type="button";
    btn.textContent="閉じる";
    btn.style.cssText="background:transparent;border:1px solid rgba(245,237,216,.4);color:#f5edd8;padding:3px 10px;cursor:pointer;font:11px/1.2 sans-serif;white-space:nowrap;";
    btn.onclick=function(){el.remove();};
    el.appendChild(span);el.appendChild(btn);
    (document.body||document.documentElement).appendChild(el);
  }
  var t=document.getElementById(id+"_txt");
  if(t)t.textContent=text;
}
document.addEventListener("click",function(ev){
  var a=ev.target&&ev.target.closest?ev.target.closest("a[href]"):null;
  if(!a)return;
  var href=a.getAttribute("href")||"";
  if(/^https?:\\/\\//i.test(href)){
    ev.preventDefault();
    showNote("アーカイブ隔離中：外部URLへの遷移はブロックしました（"+href+"）");
    return;
  }
  if(a.getAttribute("target")==="_blank"||a.getAttribute("target")==="_top"){
    a.setAttribute("target","_self");
  }
},true);
document.addEventListener("submit",function(ev){
  var f=ev.target;
  if(f&&f.action&&/^https?:\\/\\//i.test(f.action)&&!f.action.startsWith(location.origin)){
    ev.preventDefault();
    showNote("アーカイブ隔離中：外部への送信をブロックしました。");
  }
},true);
try{window.parent&&window.parent.postMessage({type:"bgs-archive-page",snapshotId:SNAP,pagePath:PAGE,title:document.title},"*");}catch(e){}
document.addEventListener("DOMContentLoaded",function(){
  try{window.parent&&window.parent.postMessage({type:"bgs-archive-page",snapshotId:SNAP,pagePath:PAGE,title:document.title},"*");}catch(e){}
});
})();</script>`;
}

function neutralizeAnalytics(html: string): string {
  // Neutralize known analytics/beacon scripts without modifying layout or site scripts
  return html.replace(
    /<script\b[^>]*(?:googletagmanager\.com|google-analytics\.com|googlesyndication\.com|cloudflareinsights\.com|plausible\.io|clarity\.ms)[^>]*>[\s\S]*?<\/script>/gi,
    '<!-- [archive-isolated: external analytics script removed at serve time] -->',
  );
}

function buildMissingAssetHtml(snapshotId: string, reqPath: string): string {
  return `<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>欠落記録: ${reqPath}</title></head>
<body style="margin:0;padding:32px;background:#f5edd8;color:#1c1209;font-family:'Noto Serif JP',serif;line-height:1.8;">
  <p style="font-size:12px;color:#7a6048;letter-spacing:.08em;">ARCHIVE RECORD · ${snapshotId}</p>
  <h1 style="font-size:18px;margin:8px 0 12px;">このファイルは該当コミット内に存在しません</h1>
  <p style="font-size:14px;">要求パス: <code>${reqPath.replace(/</g, '&lt;')}</code></p>
  <p style="font-size:13px;color:#5a4634;">復元原則に基づき、実物を取得できない素材やページをAIや他バージョンのファイルで補完せず、欠落状態のまま記録しています。</p>
</body>
</html>`;
}

function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({limit: '2mb'}));

  app.get('/api/archive/catalog', (_req, res) => {
    const catalog = loadCatalog();
    const gitStats = loadGitStats();
    res.setHeader('Cache-Control', 'no-store');
    res.json({catalog, gitStats});
  });

  app.get('/api/archive/source/:id', (req, res) => {
    const manifest = loadManifest(req.params.id);
    if (!manifest) {
      res.status(404).json({error: 'Snapshot not found'});
      return;
    }
    const rawPath = String(req.query.path || 'index.html');
    const clean = sanitizeArchivePath(rawPath);
    if (!clean) {
      res.status(400).json({error: 'Invalid path'});
      return;
    }
    const resolved = resolveManifestEntry(manifest, clean);
    if (!resolved) {
      res.status(404).json({error: 'File not found in this commit', path: clean});
      return;
    }
    const isText =
      resolved.entry.type.startsWith('text/') ||
      resolved.entry.type.includes('json') ||
      resolved.entry.type.includes('xml') ||
      resolved.entry.type.includes('javascript') ||
      resolved.entry.type.includes('svg');
    if (!isText) {
      res.status(415).json({error: 'Binary file cannot be displayed as source text'});
      return;
    }
    const text = readBlobBuffer(resolved.entry).toString('utf8');
    res.json({
      id: manifest.id,
      sha: manifest.sha,
      path: resolved.key,
      size: resolved.entry.size,
      contentType: resolved.entry.type,
      content: text,
    });
  });

  app.get('/api/archive/diff', (req, res) => {
    const fromId = String(req.query.from || '');
    const toId = String(req.query.to || '');
    const fromManifest = loadManifest(fromId);
    const toManifest = loadManifest(toId);
    if (!fromManifest || !toManifest) {
      res.status(404).json({error: 'Snapshot not found'});
      return;
    }
    const fromFiles = fromManifest.files;
    const toFiles = toManifest.files;
    const added: string[] = [];
    const removed: string[] = [];
    const modified: string[] = [];
    let unchanged = 0;

    for (const [filePath, entry] of Object.entries(toFiles)) {
      if (!Object.prototype.hasOwnProperty.call(fromFiles, filePath)) {
        added.push(filePath);
      } else if (fromFiles[filePath].blob !== entry.blob) {
        modified.push(filePath);
      } else {
        unchanged++;
      }
    }
    for (const filePath of Object.keys(fromFiles)) {
      if (!Object.prototype.hasOwnProperty.call(toFiles, filePath)) {
        removed.push(filePath);
      }
    }

    const fromStats = Object.values(fromFiles).reduce((acc, e) => acc + e.size, 0);
    const toStats = Object.values(toFiles).reduce((acc, e) => acc + e.size, 0);

    res.json({
      fromId,
      toId,
      addedCount: added.length,
      removedCount: removed.length,
      modifiedCount: modified.length,
      unchangedCount: unchanged,
      fromTotalBytes: fromStats,
      toTotalBytes: toStats,
      addedCodeFiles: added.filter((f) => /\.(html|css|js)$/i.test(f)).sort(),
      removedCodeFiles: removed.filter((f) => /\.(html|css|js)$/i.test(f)).sort(),
      modifiedCodeFiles: modified.filter((f) => /\.(html|css|js)$/i.test(f)).sort(),
    });
  });

  app.get('/api/reflections', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(readReflections());
  });

  app.put('/api/reflections', (req, res) => {
    const body = req.body as Partial<ReflectionsStore> | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({error: 'Invalid payload'});
      return;
    }
    const existing = readReflections();
    const now = new Date().toISOString();
    const nextEntries: ReflectionsStore['entries'] = {};
    if (body.entries && typeof body.entries === 'object') {
      for (const [k, v] of Object.entries(body.entries)) {
        if (!/^[0-9a-f]{7,12}$/i.test(k) || !v || typeof v !== 'object') continue;
        nextEntries[k] = {
          note: typeof v.note === 'string' ? v.note.slice(0, 20000) : '',
          highlights: typeof v.highlights === 'string' ? v.highlights.slice(0, 4000) : '',
          updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : now,
        };
      }
    } else {
      Object.assign(nextEntries, existing.entries);
    }
    const saved: ReflectionsStore = {
      preface: typeof body.preface === 'string' ? body.preface.slice(0, 20000) : existing.preface,
      updatedAt: now,
      entries: nextEntries,
    };
    writeReflections(saved);
    res.json(saved);
  });

  // Serve real archived snapshots byte-for-byte with safe isolation headers
  app.get('/archive-site/:id', (req, res) => {
    res.redirect(302, `/archive-site/${req.params.id}/index.html`);
  });

  app.get('/archive-site/:id/*', (req, res) => {
    const id = req.params.id;
    const manifest = loadManifest(id);
    if (!manifest) {
      res.status(404).type('text/plain; charset=utf-8').send('Archive snapshot not found.');
      return;
    }
    const wildcard = (req.params as Record<string, string>)[0] || '';
    const clean = sanitizeArchivePath(wildcard);
    if (clean === null) {
      res.status(400).type('text/plain; charset=utf-8').send('Invalid archive path.');
      return;
    }

    const resolved = resolveManifestEntry(manifest, clean);
    if (!resolved) {
      const isImage = /\.(jpe?g|png|webp|gif|svg|ico)$/i.test(clean);
      if (isImage) {
        // Explicit transparent placeholder SVG marking missing historical asset without fabricating art
        const label = path.basename(clean).slice(0, 32).replace(/[<>&"']/g, '');
        res
          .status(404)
          .type('image/svg+xml')
          .setHeader('Cache-Control', 'no-store')
          .send(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
              <rect width="240" height="240" fill="#2c241b" stroke="#8a6820" stroke-width="2" stroke-dasharray="6 4"/>
              <text x="120" y="110" text-anchor="middle" fill="#f5edd8" font-family="serif" font-size="13">未収録の素材</text>
              <text x="120" y="132" text-anchor="middle" fill="#c7b28a" font-family="monospace" font-size="11">${label}</text>
            </svg>`,
          );
        return;
      }
      res.status(404).type('text/html; charset=utf-8').send(buildMissingAssetHtml(id, clean));
      return;
    }

    const {key, entry} = resolved;
    res.setHeader('Content-Type', entry.type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    if (entry.type.startsWith('text/html')) {
      let html = readBlobBuffer(entry).toString('utf8');
      html = neutralizeAnalytics(html);
      const shim = buildIsolationShim(id, key);
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${shim}`);
      } else {
        html = `${shim}\n${html}`;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'self'; frame-ancestors 'self';",
      );
      res.send(html);
      return;
    }

    res.setHeader('Cache-Control', 'public, max-age=3600');
    const raw = fs.readFileSync(path.join(BLOBS_DIR, entry.blob));
    if (entry.gz) {
      res.setHeader('Content-Encoding', 'gzip');
    }
    res.send(raw);
  });

  if (!isProduction) {
    return import('vite').then(async ({createServer: createViteServer}) => {
      const vite = await createViteServer({
        server: {middlewareMode: true},
        appType: 'spa',
      });
      app.use(vite.middlewares);
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`BGS Chronicles Development Archive running at http://0.0.0.0:${PORT}`);
      });
    });
  }

  const distDir = path.resolve(__dirname, 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });

  return new Promise((resolve) => {
    app.listen(PORT, process.env.HOST || '0.0.0.0', () => {
      console.log(`BGS Chronicles Development Archive (prod) running at http://0.0.0.0:${PORT}`);
      resolve();
    });
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
