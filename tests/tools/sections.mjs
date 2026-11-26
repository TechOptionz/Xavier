// Prints section-by-section heights for one route on both sites, to locate layout differences.
// Usage: node tests/tools/sections.mjs <route> [width] [selector]
import { chromium } from '@playwright/test';
import { REFERENCE_URL, NEXT_URL } from './routes.mjs';

// Pass the route without its leading slash (Git Bash rewrites arguments that start with "/").
const route = `/${(process.argv[2] || '').replace(/^[/]+/, '')}`;
const width = Number(process.argv[3] || 390);
const selector = process.argv[4] || 'main section, body section, footer';
const browser = await chromium.launch();
const out = {};
for (const [name, url] of [['ref', `${REFERENCE_URL}/#${route}`], ['next', `${NEXT_URL}${route}`]]) {
  const page = await browser.newPage({ viewport: { width, height: width < 760 ? 844 : 900 } });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('main section');
  await page.waitForTimeout(2500);
  out[name] = await page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map((el) => {
    const r = el.getBoundingClientRect();
    return `${el.tagName.toLowerCase()} h=${Math.round(r.height * 10) / 10} w=${Math.round(r.width)} "${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 38)}"`;
  }), selector);
  await page.close();
}
await browser.close();
const n = Math.max(out.ref.length, out.next.length);
for (let i = 0; i < n; i += 1) {
  const a = out.ref[i] ?? '-', b = out.next[i] ?? '-';
  console.log(a === b ? `  = ${a}` : `  ! ref:  ${a}\n    next: ${b}`);
}
