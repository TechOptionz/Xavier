import type { Page } from '@playwright/test';

export const ROUTES = [
  '/', '/about', '/spaces', '/services',
  '/services/ejari', '/services/corporate', '/services/pro', '/services/business-setup', '/services/trademark-registration',
  '/locations',
  '/locations/al-muteena', '/locations/alsaqar-business-tower', '/locations/ibn-battuta-gate', '/locations/al-khabeesi', '/locations/al-mashriq',
  '/gallery', '/contact', '/find-a-space', '/faq', '/privacy', '/terms',
];

export const WIDTHS = [1920, 1440, 1280, 1024, 768, 430, 390, 360];

/** Collects console errors and failed requests for the lifetime of the page. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => {
    const reason = r.failure()?.errorText ?? '';
    // Navigations abort in-flight prefetches and lazy image requests; that is not a defect.
    if (reason.includes('ERR_ABORTED')) return;
    errors.push(`requestfailed: ${r.url()} ${reason}`);
  });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/')) errors.push(`http ${r.status()}: ${r.url()}`); });
  return errors;
}

/** Scrolls through the whole page so scroll-triggered reveals fire and lazy images load. */
export async function scrollThrough(page: Page, back = true) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize()?.height ?? 900;
  for (let y = 0; y <= height; y += Math.round(vh * 0.7)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(90);
  }
  if (back) await page.evaluate(() => window.scrollTo(0, 0));
}

/** Waits until the motion engine has taken over (set by lib/motion.ts). */
export async function motionReady(page: Page) {
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion'));
}

/** Scrolls so that `progress` (0..1) of the given scroll track has been consumed. */
export async function scrollTrackTo(page: Page, selector: string, progress: number) {
  await page.evaluate(([sel, p]) => {
    const el = document.querySelector(sel as string) as HTMLElement;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo(0, top + span * (p as number));
  }, [selector, progress] as const);
  await page.waitForTimeout(250);
}
