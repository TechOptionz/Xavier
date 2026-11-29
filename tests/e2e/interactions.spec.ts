import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { motionReady, scrollThrough, scrollTrackTo, watchErrors } from './helpers';

const transformX = (page: Page, selector: string) => page.evaluate((sel) => new DOMMatrixReadOnly(getComputedStyle(document.querySelector(sel)!).transform).m41, selector);
const HSCROLL_ROW = '[data-track="1"] [style*="translate3d"]';

test.describe('scroll-driven sections (desktop)', () => {
  test('horizontal showcase pins and moves with vertical scroll, both directions', async ({ page }) => {
    await page.goto('/services');
    await motionReady(page);
    const track = '[data-track="1"]';
    const geometry = await page.evaluate((sel) => {
      const t = document.querySelector(sel) as HTMLElement;
      const row = t.querySelector('[style*="translate3d"]') as HTMLElement;
      const view = row.parentElement as HTMLElement;
      return { minHeight: t.style.minHeight, dist: row.scrollWidth - view.clientWidth, sticky: getComputedStyle(t.firstElementChild!).position, height: t.offsetHeight, vh: window.innerHeight };
    }, track);
    // Scroll distance is derived from the real overflow of the card row.
    expect(geometry.sticky).toBe('sticky');
    expect(geometry.dist).toBeGreaterThan(200);
    expect(geometry.minHeight).toContain('100vh');
    expect(geometry.minHeight).toContain(`${geometry.dist}px`);
    expect(geometry.height).toBe(geometry.vh + geometry.dist);

    await scrollTrackTo(page, track, 0);
    expect(Math.abs(await transformX(page, HSCROLL_ROW))).toBeLessThan(1);
    await scrollTrackTo(page, track, 0.5);
    const mid = await transformX(page, HSCROLL_ROW);
    expect(mid).toBeCloseTo(-geometry.dist / 2, -1);
    // The stage stays pinned to the top of the viewport while the row moves.
    expect(await page.evaluate((sel) => Math.round(document.querySelector(sel)!.firstElementChild!.getBoundingClientRect().top), track)).toBe(0);
    await scrollTrackTo(page, track, 1);
    expect(await transformX(page, HSCROLL_ROW)).toBeCloseTo(-geometry.dist, -1);
    // Last card is fully on screen at the end, and the progress bar is full.
    const lastRight = await page.evaluate((sel) => document.querySelector(sel)!.querySelector('article:last-of-type')!.getBoundingClientRect().right, track);
    expect(lastRight).toBeLessThanOrEqual(1441);
    expect(Number(await page.evaluate((sel) => (document.querySelector(sel) as HTMLElement).style.getPropertyValue('--p'), track))).toBe(1);
    // Scrolling back up reverses the movement.
    await scrollTrackTo(page, track, 0.25);
    expect(await transformX(page, HSCROLL_ROW)).toBeCloseTo(-geometry.dist / 4, -1);

    // Recalculates after a resize.
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(300);
    const dist2 = await page.evaluate((sel) => { const row = document.querySelector(sel)!.querySelector('[style*="translate3d"]') as HTMLElement; return row.scrollWidth - (row.parentElement as HTMLElement).clientWidth; }, track);
    expect(await page.evaluate((sel) => (document.querySelector(sel) as HTMLElement).style.minHeight, track)).toContain(`${dist2}px`);
    expect(dist2).not.toBe(geometry.dist);
  });

  test('photo collage steps through three stages while the statement stays centred', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    const track = 'section[data-tone="blush"] [data-track="1"]';
    const visibleTiles = () => page.evaluate((sel) => Array.from(document.querySelectorAll<HTMLElement>(`${sel} [style*="scale"]`)).filter((el) => el.style.opacity === '1').map((el) => el.querySelector('img')!.getAttribute('alt')), track);
    const headingBox = () => page.locator(`${track} h2`).boundingBox();

    await scrollTrackTo(page, track, 0.1);
    const s1 = await visibleTiles();
    expect(s1).toHaveLength(5);
    const h1 = await headingBox();
    await scrollTrackTo(page, track, 0.5);
    const s2 = await visibleTiles();
    expect(s2).toHaveLength(5);
    expect(s2).not.toEqual(s1);
    await scrollTrackTo(page, track, 0.9);
    const s3 = await visibleTiles();
    expect(s3).toHaveLength(5);
    expect(s3).not.toEqual(s2);
    const h3 = await headingBox();
    // Statement does not move while the photographs change.
    expect(Math.abs((h1?.y ?? 0) - (h3?.y ?? 99))).toBeLessThan(2);

    // Photographs never overlap the statement once they have settled.
    await page.waitForTimeout(1200);
    const overlap = await page.evaluate((sel) => {
      const text = document.querySelector(`${sel} h2`)!.parentElement!.getBoundingClientRect();
      return Array.from(document.querySelectorAll<HTMLElement>(`${sel} [style*="scale"]`)).filter((el) => el.style.opacity === '1').some((el) => {
        const r = el.getBoundingClientRect();
        return !(r.right <= text.left || r.left >= text.right || r.bottom <= text.top || r.top >= text.bottom);
      });
    }, track);
    expect(overlap).toBe(false);

    // Back up: stage one returns.
    await scrollTrackTo(page, track, 0.1);
    expect(await visibleTiles()).toEqual(s1);
  });

  test('sticky text column stays pinned while media scroll, then releases', async ({ page }) => {
    await page.goto('/about');
    await motionReady(page);
    const sticky = page.locator('main section').nth(1).locator('[style*="top: 128px"], [style*="top:128px"]').first();
    await expect(sticky).toHaveCSS('position', 'sticky');
    const section = page.locator('main section').nth(1);
    const top = await section.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const height = await section.evaluate((el) => (el as HTMLElement).offsetHeight);
    await page.evaluate((y) => window.scrollTo(0, y), top + 300);
    await page.waitForTimeout(150);
    expect(Math.round((await sticky.boundingBox())!.y)).toBe(128);
    await page.evaluate((y) => window.scrollTo(0, y), top + 900);
    await page.waitForTimeout(150);
    expect(Math.round((await sticky.boundingBox())!.y)).toBe(128);
    // Past the end of the section the column has left with it.
    await page.evaluate((y) => window.scrollTo(0, y), top + height);
    await page.waitForTimeout(150);
    expect((await sticky.boundingBox())!.y).toBeLessThan(0);
  });

  test('stacked cards pin at increasing offsets (spaces and trademark pages)', async ({ page }) => {
    await page.goto('/spaces');
    await motionReady(page);
    const cards = page.locator('article[data-stack-card]');
    await expect(cards).toHaveCount(4);
    const last = cards.nth(3);
    await last.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 146));
    await page.waitForTimeout(200);
    const tops = await cards.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(tops).toEqual([104, 118, 132, 146]);
    const names = await cards.locator('h3').allTextContents();
    expect(names).toEqual(['Small offices', 'Medium offices', 'Large offices', 'Meeting rooms']);

    await page.goto('/services/trademark-registration');
    const stack = page.locator('[data-stack-card]');
    await expect(stack).toHaveCount(4);
    await expect(stack.first()).toHaveCSS('position', 'sticky');
    await stack.nth(3).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 156));
    await page.waitForTimeout(200);
    expect(await stack.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)))).toEqual([108, 124, 140, 156]);
  });

  test('scroll-controlled workflow: progress selects steps, tabs scroll to their step', async ({ page }) => {
    await page.goto('/services/ejari');
    await motionReady(page);
    const track = 'section[data-flow] [data-track="1"]';
    const tabs = page.locator('section[data-flow] [role="tab"]');
    await expect(tabs).toHaveCount(3);
    for (const [p, index] of [[0.1, 0], [0.5, 1], [0.9, 2], [0.5, 1], [0.05, 0]] as const) {
      await scrollTrackTo(page, track, p);
      await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
      const panels = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('section[data-flow] [aria-hidden]')).filter((el) => el.style.transition.includes('opacity')).map((el) => el.style.opacity));
      expect(panels.filter((o) => o === '1')).toHaveLength(1);
      expect(panels.indexOf('1')).toBe(index);
    }
    // Progress line follows scroll.
    await scrollTrackTo(page, track, 0.5);
    expect(Number(await page.evaluate((sel) => (document.querySelector(sel) as HTMLElement).style.getPropertyValue('--p'), track))).toBeCloseTo(0.5, 1);
    // Manual tab control.
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await tabs.nth(0).click();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    // CTA inside the pinned stage remains clickable.
    await page.locator('section[data-flow]').getByRole('link', { name: 'Get assistance' }).click();
    await expect(page).toHaveURL(/\/find-a-space\?space=ejari$/);
  });

  test('timeline progress fills as the section scrolls into view', async ({ page }) => {
    await page.goto('/services/pro');
    await motionReady(page);
    const el = page.locator('[data-process="timeline"] ol');
    await el.scrollIntoViewIfNeeded();
    await el.evaluate((n) => window.scrollTo(0, n.getBoundingClientRect().top + window.scrollY - 200));
    await page.waitForTimeout(250);
    const p = Number(await el.evaluate((n) => (n as HTMLElement).style.getPropertyValue('--p')));
    expect(p).toBeGreaterThan(0.3);
    expect(p).toBeLessThanOrEqual(1);
    // Each row is scrubbed by its own progress and shows a photograph.
    const rows = el.locator('li[data-track="view"]');
    await expect(rows).toHaveCount(3);
    await expect(rows.locator('img')).toHaveCount(3);
    expect(Number(await rows.first().evaluate((n) => (n as HTMLElement).style.getPropertyValue('--p')))).toBeGreaterThan(0);
  });

  test('process rail moves sideways with scroll and highlights the step in view', async ({ page }) => {
    await page.goto('/services/business-setup');
    await motionReady(page);
    const track = '[data-process="rail"] [data-track="1"]';
    await expect.poll(() => page.evaluate((sel) => (document.querySelector(sel) as HTMLElement).style.minHeight, track)).toContain('100vh');
    const cards = page.locator('[data-process="rail"] .pr-rcard');
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('img')).toHaveCount(3);
    for (const [p, index] of [[0, 0], [0.5, 1], [1, 2]] as const) {
      await scrollTrackTo(page, track, p);
      await expect(cards.nth(index)).toHaveAttribute('data-on', '');
      await expect(page.locator('[data-process="rail"] .pr-rcard[data-on]')).toHaveCount(1);
    }
    expect(await page.locator('[data-process="rail"] ol').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(-300);
    await page.locator('[data-process="rail"]').getByRole('link', { name: 'Get assistance' }).click();
    await expect(page).toHaveURL(/\/find-a-space\?space=business-setup$/);
  });

  test('process cards stack and the covered card eases back', async ({ page }) => {
    await page.goto('/services/corporate');
    await motionReady(page);
    const cards = page.locator('[data-process="stack"] .pr-scard');
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('img')).toHaveCount(3);
    await expect(cards.first()).toHaveCSS('position', 'sticky');
    await cards.nth(2).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 148));
    await page.waitForTimeout(250);
    expect(await cards.evaluateAll((els) => els.map((el) => Number((el as HTMLElement).style.getPropertyValue('--c')) > 0.5))).toEqual([true, true, false]);
  });

  test('process panels open one step at a time and scroll to a clicked step', async ({ page }) => {
    await page.goto('/services/trademark-registration');
    await motionReady(page);
    const track = '[data-process="panels"] [data-track="1"]';
    const panels = page.locator('[data-process="panels"] .pr-panel');
    await expect(panels).toHaveCount(3);
    await expect(panels.locator('img')).toHaveCount(3);
    for (const [p, index] of [[0.1, 0], [0.5, 1], [0.9, 2]] as const) {
      await scrollTrackTo(page, track, p);
      await expect(panels.nth(index)).toHaveAttribute('data-on', '');
      await expect(page.locator('[data-process="panels"] .pr-panel[data-on]')).toHaveCount(1);
    }
    await page.waitForTimeout(1000);
    const widths = await panels.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    expect(widths[2]).toBeGreaterThan(widths[0] * 2.5);
    await panels.nth(0).locator('button').click();
    await expect(panels.nth(0)).toHaveAttribute('data-on', '');
  });
});

test.describe('entrance animations', () => {
  test('headings reveal word by word and settle back to plain text', async ({ page }) => {
    await page.goto('/');
    // The page H1 animates in CSS from first paint: one span per word, 800ms, 20ms stagger.
    const h1 = page.locator('h1');
    await expect(h1).toHaveText('Find the right space for your business.');
    await expect(h1.locator('[data-enter-word]')).toHaveCount(7);
    const hero = await h1.evaluate((el) => Array.from(el.querySelectorAll('[data-enter-word]')).map((w) => {
      const cs = getComputedStyle(w);
      return { name: cs.animationName, duration: cs.animationDuration, easing: cs.animationTimingFunction, delay: Math.round(parseFloat(cs.animationDelay) * 1000) };
    }));
    expect(hero[0]).toMatchObject({ name: 'xword', duration: '0.8s', easing: 'cubic-bezier(0.6, 0, 0.4, 1)', delay: 100 });
    expect(hero.map((w) => w.delay)).toEqual([100, 120, 140, 160, 180, 200, 220]);
    const lead = await page.locator('main p[data-enter="fade"]').first().evaluate((el) => { const cs = getComputedStyle(el); return [cs.animationName, cs.animationDuration, cs.animationDelay, cs.animationTimingFunction]; });
    expect(lead).toEqual(['xenter', '1s', '0.4s', 'cubic-bezier(0.22, 1, 0.36, 1)']);

    // Headings further down are split and animated by the motion engine when scrolled to.
    await motionReady(page);
    const h2 = page.locator('h2[data-reveal="words"]').first();
    expect(await h2.evaluate((el) => (el as HTMLElement).style.opacity)).toBe('0');
    await h2.scrollIntoViewIfNeeded();
    await expect.poll(() => h2.evaluate((el) => el.querySelectorAll('span[style*="inline-block"]').length)).toBeGreaterThan(4);
    const animated = await h2.evaluate((el) => el.getAnimations({ subtree: true }).map((a) => (a.effect as KeyframeEffect).getTiming()));
    expect(animated.length).toBeGreaterThan(4);
    expect(animated[0]).toMatchObject({ duration: 800, easing: 'cubic-bezier(0.6, 0, 0.4, 1)' });
    expect(Number(animated[1].delay) - Number(animated[0].delay)).toBe(20);
    // When finished, the helper spans are removed and the text is intact.
    await expect.poll(() => h2.evaluate((el) => el.querySelectorAll('span').length), { timeout: 5000 }).toBe(0);
    await expect(h2).toHaveText('A workspace for every stage of your business.');
  });

  test('below-the-fold elements stay hidden until scrolled to, then animate with the designed timing', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    const card = page.locator('a[data-reveal="tall"]').first();
    expect(await card.evaluate((el) => (el as HTMLElement).style.opacity)).toBe('0');
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => card.evaluate((el) => (el as HTMLElement).style.opacity)).toBe('');
    const timing = await card.evaluate((el) => (el.getAnimations()[0]?.effect as KeyframeEffect | undefined)?.getTiming());
    expect(timing).toMatchObject({ duration: 1500, delay: 400, easing: 'cubic-bezier(0.19, 1, 0.22, 1)' });
    // Staggered siblings.
    const delays = await page.locator('a[data-reveal="tall"]').evaluateAll((els) => els.map((el) => Number((el as HTMLElement).dataset.delay)));
    expect(delays).toEqual([400, 500, 600, 700]);
  });
});

test.describe('timed and click interactions', () => {
  test('hero photograph rotates through the sequence', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('[data-hero-rotator]');
    await expect(hero).toHaveAttribute('data-active', '0');
    await expect(hero.locator('img')).toHaveCount(6);
    await expect(hero).toHaveAttribute('data-active', '1', { timeout: 7000 });
    const opacities = await hero.locator('img').evaluateAll((imgs) => imgs.map((i) => (i as HTMLElement).style.opacity));
    expect(opacities).toEqual(['0', '1', '0', '0', '0', '0']);
    await expect(hero).toHaveAttribute('data-active', '2', { timeout: 7000 });
  });

  test('"how to get started" tabs switch manually and advance automatically', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    const section = page.locator('section[data-steps]');
    await section.scrollIntoViewIfNeeded();
    const tabs = section.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'false');
    const panels = section.locator('[role="tabpanel"] > div');
    expect(await panels.evaluateAll((els) => els.map((el) => (el as HTMLElement).style.opacity))).toEqual(['0', '0', '1']);
    // Progress bar animates over four seconds, then the next step is selected.
    expect(await tabs.nth(2).locator('span span').first().evaluate((el) => (el as HTMLElement).style.transition)).toContain('width 4s');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true', { timeout: 7000 });
    await tabs.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  });

  test('FAQ accordion expands and collapses with correct semantics', async ({ page }) => {
    await page.goto('/faq');
    const buttons = page.locator('main button[aria-expanded]');
    await expect(buttons).toHaveCount(4);
    await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'true');
    await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'false');
    const panel = page.locator(`#${await buttons.nth(1).getAttribute('aria-controls')}`);
    await expect(panel).toBeHidden();
    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('hourly and daily reservations');
    await buttons.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'false');
    // Service pages use their own questions.
    await page.goto('/services/pro');
    await expect(page.getByRole('button', { name: 'What does PRO stand for?' })).toHaveAttribute('aria-expanded', 'true');
  });

  test('gallery lightbox opens, pages, traps focus and closes', async ({ page }) => {
    await page.goto('/gallery');
    await motionReady(page);
    const tiles = page.getByRole('button', { name: /^Open photo \d+ of 11$/ });
    await expect(tiles).toHaveCount(10);
    await tiles.nth(2).scrollIntoViewIfNeeded();
    await tiles.nth(2).click();
    const dialog = page.getByRole('dialog', { name: 'Photo viewer' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('4 / 11');
    await expect(dialog.getByRole('button', { name: 'Close photo viewer' })).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await expect(dialog.locator('img')).toHaveJSProperty('complete', true);

    await dialog.getByRole('button', { name: 'Next photo' }).click();
    await expect(dialog).toContainText('5 / 11');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(dialog).toContainText('3 / 11');
    // Focus stays inside the dialog.
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(tiles.nth(2)).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');

    // Featured photo, wrap-around and backdrop close.
    await page.getByRole('button', { name: 'Open featured photo' }).click();
    await expect(dialog).toContainText('1 / 11');
    await dialog.getByRole('button', { name: 'Previous photo' }).click();
    await expect(dialog).toContainText('11 / 11');
    await dialog.click({ position: { x: 8, y: 300 } });
    await expect(dialog).toBeHidden();
  });

  test('smooth wheel scrolling moves the page and never traps it', async ({ page }) => {
    await page.goto('/about');
    await motionReady(page);
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 4000 }).toBe(600);
    await page.keyboard.press('End');
    await expect.poll(() => page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)).toBe(true);
  });
});

test.describe('client-side navigation', () => {
  test('animations initialise on the destination page and again when returning', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/about');
    await motionReady(page);
    // Navigate in-app (no full reload) to a page with a horizontal showcase.
    await page.evaluate(() => { (window as unknown as { __marker: number }).__marker = 1; });
    await page.locator('nav[aria-label="Primary"]').getByRole('link', { name: 'Locations', exact: true }).click();
    await expect(page).toHaveURL(/\/locations$/);
    expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1);

    // Entrance animation ran for the new page's heading.
    await expect(page.locator('h1')).toHaveText('Explore our Dubai locations.');
    await expect.poll(() => page.locator('h1').evaluate((el) => (el as HTMLElement).style.opacity)).toBe('');
    // Horizontal section works after the route change.
    const track = '[data-track="1"]';
    await expect.poll(() => page.evaluate((sel) => (document.querySelector(sel) as HTMLElement).style.minHeight, track)).toContain('100vh');
    await scrollTrackTo(page, track, 0.6);
    expect(await transformX(page, HSCROLL_ROW)).toBeLessThan(-100);

    // Go to a service page with the pinned workflow, then back, and check again.
    await page.goto('/services');
    await motionReady(page);
    await page.getByRole('link', { name: 'View service' }).first().click();
    await expect(page).toHaveURL(/\/services\/ejari$/);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);
    await scrollTrackTo(page, 'section[data-flow] [data-track="1"]', 0.9);
    await expect(page.locator('section[data-flow] [role="tab"]').nth(2)).toHaveAttribute('aria-selected', 'true');
    await page.goBack();
    await expect(page).toHaveURL(/\/services$/);
    await expect.poll(() => page.evaluate((sel) => (document.querySelector(sel) as HTMLElement | null)?.style.minHeight ?? '', track)).toContain('100vh');
    await scrollTrackTo(page, track, 1);
    expect(await transformX(page, HSCROLL_ROW)).toBeLessThan(-100);

    // Nothing left hidden, no duplicate engine, no errors.
    await scrollThrough(page, false);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter((el) => el.style.opacity === '0' && el.getBoundingClientRect().bottom < window.innerHeight && el.getClientRects().length > 0).length)).toBe(0);
    expect(errors).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('pinned sections fall back to normal flow and content is never hidden', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    await expect(page.locator('html')).toHaveAttribute('data-reduce', '1');
    const track = page.locator('[data-track="1"]').first();
    expect(await track.evaluate((el) => (el as HTMLElement).style.minHeight)).toBe('');
    await expect(track.locator('> div')).toHaveCSS('position', 'static');
    // The showcase becomes a native horizontal scroller with every card reachable.
    expect(await track.evaluate((el) => getComputedStyle(el.querySelector('[style*="translate3d"]')!.parentElement!).overflowX)).toBe('auto');
    expect(await transformX(page, HSCROLL_ROW)).toBe(0);
    // Collage shows its static three-photo composition.
    await expect(page.locator('section[data-tone="blush"] img:visible')).toHaveCount(3);

    await scrollThrough(page, false);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter((el) => getComputedStyle(el).opacity === '0' && el.getClientRects().length > 0).length)).toBe(0);
    // Hero does not rotate and the header stays put.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(5600);
    await expect(page.locator('[data-hero-rotator]')).toHaveAttribute('data-active', '0');
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(300);
    expect(await page.locator('header').evaluate((el) => el.style.transform)).not.toBe('translateY(-90px)');
  });
});

test.describe('mobile layouts for scroll-driven sections', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('showcase is swipeable, collage is static, workflow tabs switch directly', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    const track = page.locator('[data-track="1"]').first();
    expect(await track.evaluate((el) => (el as HTMLElement).style.minHeight)).toBe('');
    const scroller = track.locator('[style*="translate3d"]').locator('..');
    await expect(scroller).toHaveCSS('overflow-x', 'auto');
    expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth + 200)).toBe(true);
    await scroller.evaluate((el) => { el.scrollLeft = 400; });
    expect(await scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(300);
    await expect(page.locator('section[data-tone="blush"] img:visible')).toHaveCount(3);

    await page.goto('/services/ejari');
    await motionReady(page);
    const tabs = page.locator('section[data-flow] [role="tab"]');
    await tabs.nth(1).scrollIntoViewIfNeeded();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    // No blank scroll runway on mobile.
    expect(await page.locator('section[data-flow] [data-track="1"]').evaluate((el) => (el as HTMLElement).offsetHeight)).toBeLessThan(1400);
  });
});
