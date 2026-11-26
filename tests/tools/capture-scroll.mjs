// Compares the scroll-driven sections at equivalent scroll positions. For each case it scrolls the
// original export and the Next.js build to the same progress through the same scroll track (or the
// same offset inside a section), waits for transitions to settle, and screenshots the viewport.
// Usage: node tests/tools/capture-scroll.mjs   (then run diff-scroll output is printed here)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { REFERENCE_URL, NEXT_URL } from './routes.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.join(here, '..', '..', 'docs', 'visual', 'scroll');

// track: index of the [data-track="1"] element on the page; p: progress through it (0..1).
// section + offset: nth <section> inside <main>, scrolled so its top is `offset` px above the viewport top.
const cases = [
  { name: 'home-hscroll-0', path: '/', track: 0, p: 0 },
  { name: 'home-hscroll-50', path: '/', track: 0, p: 0.5 },
  { name: 'home-hscroll-100', path: '/', track: 0, p: 1 },
  { name: 'home-collage-stage1', path: '/', track: 1, p: 0.15 },
  { name: 'home-collage-stage2', path: '/', track: 1, p: 0.5 },
  { name: 'home-collage-stage3', path: '/', track: 1, p: 0.85 },
  { name: 'locations-hscroll-60', path: '/locations', track: 0, p: 0.6 },
  { name: 'gallery-hscroll-40', path: '/gallery', track: 0, p: 0.4 },
  { name: 'ejari-flow-step1', path: '/services/ejari', track: 0, p: 0.15 },
  { name: 'ejari-flow-step2', path: '/services/ejari', track: 0, p: 0.5 },
  { name: 'ejari-flow-step3', path: '/services/ejari', track: 0, p: 0.85 },
  { name: 'business-setup-flow-step2', path: '/services/business-setup', track: 0, p: 0.5 },
  { name: 'about-sticky-mid', path: '/about', section: 1, offset: 700 },
  { name: 'about-sticky-late', path: '/about', section: 1, offset: 1500 },
  { name: 'corporate-sticky-mid', path: '/services/corporate', section: 3, offset: 500 },
  { name: 'spaces-stack-2', path: '/spaces', section: 1, offset: 900 },
  { name: 'spaces-stack-4', path: '/spaces', section: 1, offset: 2000 },
  { name: 'trademark-stack-3', path: '/services/trademark-registration', section: 3, offset: 800 },
  { name: 'pro-timeline', path: '/services/pro', section: 6, offset: 300 },
];

const freezeLongTimers = () => {
  const si = window.setInterval, st = window.setTimeout;
  window.setInterval = (fn, ms, ...a) => (ms >= 3500 ? 0 : si(fn, ms, ...a));
  window.setTimeout = (fn, ms, ...a) => (ms >= 3500 ? 0 : st(fn, ms, ...a));
};

const browser = await chromium.launch();
const shots = {};
for (const [target, origin] of [['reference', REFERENCE_URL], ['next', NEXT_URL]]) {
  mkdirSync(path.join(base, target), { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await context.addInitScript(freezeLongTimers);
  let current = '';
  let page = null;
  for (const c of cases) {
    if (c.path !== current) {
      if (page) await page.close();
      page = await context.newPage();
      await page.goto(target === 'reference' ? `${origin}/#${c.path}` : `${origin}${c.path}`, { waitUntil: 'load' });
      await page.waitForSelector('main section');
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      // Pre-scroll once so reveals have fired and lazy images are loaded.
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
      await page.waitForTimeout(1800);
      current = c.path;
    }
    await page.evaluate((cs) => {
      if (cs.track !== undefined) {
        const el = document.querySelectorAll('[data-track="1"]')[cs.track];
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * cs.p);
      } else {
        const el = document.querySelectorAll('main section')[cs.section];
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + cs.offset);
      }
    }, c);
    await page.waitForTimeout(1600); // collage/panel transitions are up to 1s
    const file = path.join(base, target, `${c.name}.png`);
    await page.screenshot({ path: file });
    (shots[c.name] ||= {})[target] = PNG.sync.read(await page.screenshot());
  }
  if (page) await page.close();
  await context.close();
}
await browser.close();

mkdirSync(path.join(base, 'diff'), { recursive: true });
const rows = [];
for (const c of cases) {
  const { reference: A, next: B } = shots[c.name];
  const diff = new PNG({ width: A.width, height: A.height });
  const changed = pixelmatch(A.data, B.data, diff.data, A.width, A.height, { threshold: 0.15, includeAA: false });
  writeFileSync(path.join(base, 'diff', `${c.name}.png`), PNG.sync.write(diff));
  const pct = +((changed / (A.width * A.height)) * 100).toFixed(2);
  rows.push({ name: c.name, diffPct: pct });
  console.log(`${c.name.padEnd(30)} diff=${pct}%`);
}
writeFileSync(path.join(base, 'summary.json'), JSON.stringify(rows, null, 2));
