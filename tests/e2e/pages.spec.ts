import { expect, test } from '@playwright/test';
import { ROUTES, WIDTHS, motionReady, scrollThrough, watchErrors } from './helpers';

test.describe('every page', () => {
  const titles = new Map<string, string>();

  for (const route of ROUTES) {
    test(`${route} loads cleanly with SEO basics and working images`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await motionReady(page);

      // One H1, a unique title, a description and a canonical URL.
      await expect(page.locator('h1')).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect([...titles.values()]).not.toContain(title);
      titles.set(route, title);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(40);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toMatch(new RegExp(`${route === '/' ? '' : route}/?$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');

      // Landmarks and navigation.
      await expect(page.locator('header nav[aria-label="Primary"]')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);

      // Every image resolves and has alt text; no placeholders or dead links.
      await scrollThrough(page);
      await page.waitForLoadState('networkidle');
      const images = await page.evaluate(() => Array.from(document.images).map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.getAttribute('alt'), visible: i.getClientRects().length > 0 })));
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) {
        expect(img.alt, `alt missing: ${img.src}`).not.toBeNull();
        if (img.visible) expect(img.ok, `image failed: ${img.src}`).toBe(true);
      }
      const deadLinks = await page.evaluate(() => Array.from(document.querySelectorAll('a')).filter((a) => { const h = a.getAttribute('href'); return !h || h === '#' || h.startsWith('#/') || h.startsWith('javascript'); }).map((a) => a.outerHTML.slice(0, 120)));
      expect(deadLinks.filter((l) => !l.includes('skip-link'))).toEqual([]);

      // After a full scroll nothing that should reveal is still hidden.
      await scrollThrough(page, false);
      await page.waitForTimeout(600);
      const stuck = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter((el) => el.style.opacity === '0' && el.getClientRects().length > 0 && el.getBoundingClientRect().bottom < window.innerHeight).length);
      expect(stuck).toBe(0);

      expect(errors).toEqual([]);
    });

    test(`${route} has no horizontal overflow at any supported width`, async ({ page }) => {
      await page.goto(route);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width >= 768 ? 900 : 800 });
        await page.waitForTimeout(150);
        const overflow = await page.evaluate(() => {
          const doc = document.documentElement;
          const offenders = Array.from(document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p, main a, main button, footer *, header *'))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) return false;
              // Elements inside a deliberate horizontal scroller or clipped stage are allowed to extend.
              let p: HTMLElement | null = el.parentElement;
              while (p) {
                const s = getComputedStyle(p);
                if (['auto', 'scroll', 'hidden', 'clip'].includes(s.overflowX)) return false;
                p = p.parentElement;
              }
              return r.right > doc.clientWidth + 1 || r.left < -1;
            })
            .map((el) => `${el.tagName}:${(el.textContent || '').trim().slice(0, 40)}`);
          return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders: offenders.slice(0, 5) };
        });
        expect(overflow.scrollWidth, `page scrolls sideways at ${width}px`).toBeLessThanOrEqual(overflow.clientWidth);
        expect(overflow.offenders, `content overflows at ${width}px`).toEqual([]);
      }
    });
  }
});

test('robots.txt, sitemap.xml and favicon are served', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap:');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const path of ['/about', '/services/ejari', '/locations/al-mashriq', '/find-a-space']) expect(xml).toContain(path);
  expect((await request.get('/branding/favicon-32.png')).status()).toBe(200);
});

test('legacy URLs redirect and unknown URLs return 404', async ({ page, request }) => {
  for (const [from, to] of [['/about.html', '/about'], ['/spaces.html', '/spaces'], ['/gallery.html', '/gallery'], ['/contact.html', '/contact'], ['/faq.html', '/faq'], ['/findSpace.html', '/find-a-space']]) {
    await page.goto(from);
    expect(new URL(page.url()).pathname).toBe(to);
  }
  const missing = await request.get('/no-such-page');
  expect(missing.status()).toBe(404);
  expect((await request.get('/services/unknown')).status()).toBe(404);
  await page.goto('/no-such-page');
  await expect(page.locator('h1')).toContainText("couldn't find");
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('structured data is valid JSON and limited to verified facts', async ({ page }) => {
  await page.goto('/locations/al-khabeesi');
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks.length).toBeGreaterThanOrEqual(3);
  const types = blocks.map((b) => JSON.parse(b)['@type']);
  expect(types).toEqual(expect.arrayContaining(['Organization', 'BreadcrumbList', 'LocalBusiness']));
  expect(blocks.join('')).not.toMatch(/aggregateRating|"review"|priceRange|openingHours/);
});
