// Read-only static server for the original Claude Design export (the parent directory).
// Used only to capture visual baselines; it never writes to the export.
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.env.REFERENCE_DIR || path.join(here, '..', '..', '..'));
const port = Number(process.env.REFERENCE_PORT || 4100);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json',
};

http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'Xavier Website.dc.html' : urlPath.replace(/^\/+/, '');
  const file = path.resolve(root, rel);
  const inside = file.startsWith(root + path.sep) && !file.includes(`${path.sep}xavier-website${path.sep}`);
  let ok = false;
  try { ok = inside && statSync(file).isFile(); } catch { ok = false; }
  if (!ok) { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Reference export served from ${root} on http://localhost:${port}`));
