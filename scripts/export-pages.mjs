import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {removeJpegMetadata} from './jpeg-metadata.mjs';

const origin = 'http://127.0.0.1:4174';
const server = spawn(process.execPath, ['server.ts'], {
  env: {...process.env, NODE_ENV: 'production', HOST: '127.0.0.1', PORT: '4174'},
  stdio: ['ignore', 'pipe', 'inherit'],
});

async function exportResponse(route, filename, snapshotHtml = false) {
  const response = await fetch(new URL(route, origin));
  if (!response.ok) throw new Error(`${route}: HTTP ${response.status}`);
  const destination = path.resolve('dist', filename);
  if (!destination.startsWith(path.resolve('dist') + path.sep)) {
    throw new Error(`Invalid export path: ${filename}`);
  }
  await mkdir(path.dirname(destination), {recursive: true});
  if (snapshotHtml) {
    // Pages cannot set per-file headers. Keep the iframe's existing CSP in its HTML.
    const policy = response.headers.get('content-security-policy')
      .replace(/frame-ancestors 'self';/, '');
    const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
    const html = await response.text();
    const secured = /<head\b[^>]*>/i.test(html)
      ? html.replace(/<head\b[^>]*>/i, (head) => head + meta)
      : html.replace(/<html\b[^>]*>/i, (root) => root + '<head>' + meta + '</head>');
    await writeFile(destination, secured === html ? '<head>' + meta + '</head>' + html : secured);
    return;
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const jpeg = response.headers.get('content-type')?.startsWith('image/jpeg');
  await writeFile(destination, jpeg ? removeJpegMetadata(bytes) : bytes);
}

try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(([code]) => { throw new Error(`Archive server exited: ${code}`); }),
  ]);
  await exportResponse('/api/archive/catalog', 'api/archive/catalog.json');
  const {catalog} = JSON.parse(await readFile('dist/api/archive/catalog.json', 'utf8'));
  for (const {id, pages} of catalog) {
    const {files} = JSON.parse(await readFile(`archive-store/manifests/${id}.json`, 'utf8'));
    for (const [file, entry] of Object.entries(files)) {
      const encoded = file.split('/').map(encodeURIComponent).join('/');
      const route = `archive-site/${id}/${encoded}`;
      await exportResponse('/' + route, `archive-site/${id}/${file}`, entry.type.startsWith('text/html'));
    }
    for (const {path: file} of pages) {
      const query = new URLSearchParams({path: file});
      await exportResponse(`/api/archive/source/${id}?${query}`, `api/archive/source/${id}/${file}.json`);
    }
    for (const {id: to} of catalog) {
      await exportResponse(`/api/archive/diff?from=${id}&to=${to}`, `api/archive/diff/${id}/${to}.json`);
    }
  }
} finally {
  server.kill();
}
