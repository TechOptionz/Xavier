// Renders the original Xavier logo (an SVG wrapper around embedded PNG layers, 688 KB) to a compact
// transparent PNG at 1016px wide, the native width of the embedded artwork. Usage: node tests/tools/render-logo.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const svg = readFileSync(path.join(root, 'assets-source', 'xavier-logo-original.svg'), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 200 }, deviceScaleFactor: 4 });
await page.setContent(`<body style="margin:0;background:transparent"><img id="l" style="display:block;width:254px;height:auto" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}"></body>`);
await page.waitForFunction(() => document.getElementById('l').complete && document.getElementById('l').naturalWidth > 0);
await page.locator('#l').screenshot({ path: path.join(root, 'public', 'branding', 'xavier-logo-horizontal.png'), omitBackground: true });
await browser.close();
