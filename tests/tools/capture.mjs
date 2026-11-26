// Captures settled full-page screenshots of every route, for either the original export ("reference")
// or the Next.js build ("next"). Usage: node tests/tools/capture.mjs <reference|next> [--dom] [--only a,b] [--vp desktop,tablet,mobile]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routes, viewports, REFERENCE_URL, NEXT_URL } from './routes.mjs';

const target = process.argv[2] === 'reference' ? 'reference' : 'next';
const dumpDom = process.argv.includes('--dom');
const onlyIdx = process.argv.indexOf('--only');
const only = onlyIdx > -1 ? process.argv[onlyIdx + 1].split(',') : null;
const vpIdx = process.argv.indexOf('--vp');
const vps = vpIdx > -1 ? process.argv[vpIdx + 1].split(',') : null;
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '..', '..', 'docs', 'visual', target);
const log = (...a) => process.stdout.write(`${a.join(' ')}\n`);

// Long timers drive the hero rotation and auto-advancing tabs. Freezing them keeps both sides on frame one.
const freezeLongTimers = () => {
  const si = window.setInterval, st = window.setTimeout;
  window.setInterval = (fn, ms, ...a) => (ms >= 3500 ? 0 : si(fn, ms, ...a));
  window.setTimeout = (fn, ms, ...a) => (ms >= 3500 ? 0 : st(fn, ms, ...a));
};

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]));
  // Walk the page so every scroll-triggered reveal fires and lazy images load, then return to the top.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < height; y += Math.round(vh * 0.6)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(2600);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
log('browser launched');
for (const [vpName, viewport] of Object.entries(viewports)) {
  if (vps && !vps.includes(vpName)) continue;
  mkdirSync(path.join(outDir, vpName), { recursive: true });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await context.addInitScript(freezeLongTimers);
  for (const r of routes) {
    if (only && !only.includes(r.name)) continue;
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    try {
      const url = target === 'reference' ? `${REFERENCE_URL}/#${r.path}` : `${NEXT_URL}${r.path}`;
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      await page.waitForSelector('main section', { timeout: 30000 });
      await settle(page);
      await page.screenshot({ path: path.join(outDir, vpName, `${r.name}.png`), fullPage: true, timeout: 60000 });
      if (dumpDom && vpName === 'desktop') {
        mkdirSync(path.join(outDir, 'dom'), { recursive: true });
        writeFileSync(path.join(outDir, 'dom', `${r.name}.html`), await page.evaluate(() => document.body.outerHTML));
      }
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      log(target, vpName, r.name, `height=${h}`);
    } catch (err) {
      log(target, vpName, r.name, 'FAILED', String(err).split('\n')[0]);
    }
    await page.close();
  }
  await context.close();
}
await browser.close();
