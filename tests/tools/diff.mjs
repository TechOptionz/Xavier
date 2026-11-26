// Compares docs/visual/reference against docs/visual/next and writes diff images plus a summary.
// Usage: node tests/tools/diff.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { routes, viewports } from './routes.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.join(here, '..', '..', 'docs', 'visual');
const rows = [];

for (const vp of Object.keys(viewports)) {
  mkdirSync(path.join(base, 'diff', vp), { recursive: true });
  for (const r of routes) {
    const a = path.join(base, 'reference', vp, `${r.name}.png`);
    const b = path.join(base, 'next', vp, `${r.name}.png`);
    if (!existsSync(a) || !existsSync(b)) { rows.push({ vp, name: r.name, missing: true }); continue; }
    const A = PNG.sync.read(readFileSync(a));
    const B = PNG.sync.read(readFileSync(b));
    const width = Math.min(A.width, B.width);
    const height = Math.min(A.height, B.height);
    const crop = (img) => {
      if (img.width === width && img.height === height) return img.data;
      const out = Buffer.alloc(width * height * 4);
      for (let y = 0; y < height; y += 1) img.data.copy(out, y * width * 4, y * img.width * 4, y * img.width * 4 + width * 4);
      return out;
    };
    const diff = new PNG({ width, height });
    const changed = pixelmatch(crop(A), crop(B), diff.data, width, height, { threshold: 0.15, includeAA: false });
    writeFileSync(path.join(base, 'diff', vp, `${r.name}.png`), PNG.sync.write(diff));
    rows.push({ vp, name: r.name, refHeight: A.height, nextHeight: B.height, heightDelta: B.height - A.height, diffPct: +((changed / (width * height)) * 100).toFixed(2) });
  }
}

writeFileSync(path.join(base, 'diff', 'summary.json'), JSON.stringify(rows, null, 2));
for (const r of rows) {
  console.log(r.missing ? `${r.vp.padEnd(8)} ${r.name.padEnd(34)} MISSING` : `${r.vp.padEnd(8)} ${r.name.padEnd(34)} ref=${r.refHeight} next=${r.nextHeight} dH=${String(r.heightDelta).padStart(5)} diff=${r.diffPct}%`);
}
