// Runs Lighthouse against the production server and prints the headline metrics.
// Usage: node tests/tools/lighthouse.mjs   (requires `npx lighthouse`, which uses the locally installed Chrome)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'lighthouse');
const origin = process.env.NEXT_URL || 'http://localhost:3000';
const runs = [
  ['home-mobile', '/', []],
  ['home-desktop', '/', ['--preset=desktop']],
  ['service-ejari-mobile', '/services/ejari', []],
  ['location-al-muteena-mobile', '/locations/al-muteena', []],
  ['gallery-mobile', '/gallery', []],
  ['contact-mobile', '/contact', []],
];
for (const [name, route, flags] of runs) {
  const file = path.join(out, `${name}.json`);
  rmSync(file, { force: true });
  try {
    execFileSync('npx', ['-y', 'lighthouse', `${origin}${route}`, '--quiet', '--chrome-flags="--headless=new"', '--only-categories=performance,accessibility,best-practices,seo', '--output=json', `--output-path="${file}"`, ...flags], { stdio: 'ignore', shell: true });
  } catch {
    // On Windows Lighthouse can exit non-zero while cleaning its temp profile even though the report was written.
  }
  if (!existsSync(file)) { console.log(`${name}: Lighthouse did not produce a report`); continue; }
  const r = JSON.parse(readFileSync(file, 'utf8'));
  const a = r.audits, c = r.categories;
  console.log(`${name.padEnd(28)} perf=${Math.round(c.performance.score * 100)} a11y=${Math.round(c.accessibility.score * 100)} bp=${Math.round(c['best-practices'].score * 100)} seo=${Math.round(c.seo.score * 100)} | LCP=${a['largest-contentful-paint'].displayValue} CLS=${a['cumulative-layout-shift'].displayValue} TBT=${a['total-blocking-time'].displayValue} FCP=${a['first-contentful-paint'].displayValue} SI=${a['speed-index'].displayValue}`);
  for (const cat of ['accessibility', 'best-practices', 'seo']) {
    const failed = c[cat].auditRefs.map((x) => a[x.id]).filter((x) => x.score !== null && x.score < 1 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual' && x.scoreDisplayMode !== 'notApplicable');
    for (const f of failed) console.log(`    ${cat}: ${f.id} — ${f.title}`);
  }
}
