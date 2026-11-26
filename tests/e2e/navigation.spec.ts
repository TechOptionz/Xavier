import { expect, test } from '@playwright/test';
import { motionReady } from './helpers';

test.describe('desktop navigation', () => {
  test('logo, primary links and dropdowns navigate', async ({ page }) => {
    await page.goto('/about');
    await motionReady(page);
    const nav = page.locator('nav[aria-label="Primary"]');

    // Services dropdown opens on hover and lists all five services.
    const services = nav.getByRole('link', { name: 'Business services', exact: true });
    await expect(services).toHaveAttribute('aria-expanded', 'false');
    await services.hover();
    await expect(services).toHaveAttribute('aria-expanded', 'true');
    for (const name of ['All business services', 'EJARI Services', 'Corporate Services', 'PRO Services', 'Business Setup', 'Trademark Registration']) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await nav.getByRole('link', { name: 'PRO Services', exact: true }).click();
    await expect(page).toHaveURL(/\/services\/pro$/);
    await expect(page.locator('h1')).toHaveText('PRO Services');

    // Locations dropdown opens with the keyboard and closes with Escape.
    const locations = nav.getByRole('link', { name: 'Locations', exact: true });
    await locations.focus();
    await expect(locations).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'Ibn Battuta Gate', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(locations).toHaveAttribute('aria-expanded', 'false');
    await locations.hover();
    await nav.getByRole('link', { name: 'Al Mashriq', exact: true }).click();
    await expect(page).toHaveURL(/\/locations\/al-mashriq$/);

    for (const [label, path] of [['Spaces', '/spaces'], ['About', '/about'], ['Gallery', '/gallery'], ['Contact', '/contact']] as const) {
      await nav.getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);
    }

    await page.locator('header').getByRole('link', { name: 'Find a space' }).click();
    await expect(page).toHaveURL(/\/find-a-space$/);
    await page.getByRole('link', { name: 'Xavier Business Centre, home' }).first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('header hides on scroll down and returns on scroll up', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    const header = page.locator('header');
    await page.mouse.wheel(0, 900);
    await expect.poll(() => header.evaluate((el) => el.style.transform)).toBe('translateY(-90px)');
    // Let the smoothed scroll settle before reversing direction.
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 5000 }).toBe(900);
    await page.mouse.wheel(0, -300);
    await expect.poll(() => header.evaluate((el) => el.style.transform)).toBe('none');
  });

  test('breadcrumbs, footer links and contact links work', async ({ page }) => {
    await page.goto('/services/ejari');
    const crumbs = page.locator('nav[aria-label="Breadcrumb"]');
    await expect(crumbs).toContainText('Home');
    await crumbs.getByRole('link', { name: 'Business services' }).click();
    await expect(page).toHaveURL(/\/services$/);

    const footer = page.locator('footer');
    for (const [label, path] of [['FAQ', '/faq'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms'], ['Al Khabeesi', '/locations/al-khabeesi'], ['Book a tour', '/find-a-space?intent=tour']] as const) {
      await expect(footer.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', path);
    }
    await footer.getByRole('link', { name: 'FAQ', exact: true }).click();
    await expect(page).toHaveURL(/\/faq$/);

    await expect(footer.locator('a[href="mailto:info@xavier.ae"]')).toBeVisible();
    await expect(footer.locator('a[href="tel:800928437"]')).toBeVisible();
    const wa = page.getByRole('link', { name: 'Chat with Xavier on WhatsApp' });
    await expect(wa).toHaveAttribute('href', 'https://wa.me/971509245979');
    await expect(wa).toHaveAttribute('target', '_blank');
  });

  test('closing call-to-action appears only on pages without their own enquiry band', async ({ page }) => {
    const cta = page.getByRole('heading', { name: 'Ready to find your next office?' });
    for (const path of ['/', '/about', '/spaces', '/locations', '/gallery', '/faq']) {
      await page.goto(path);
      await expect(cta, path).toHaveCount(1);
    }
    for (const path of ['/contact', '/find-a-space', '/services', '/services/pro', '/locations/al-muteena']) {
      await page.goto(path);
      await expect(cta, path).toHaveCount(0);
    }
  });
});

test.describe('enquiry CTAs preselect the form', () => {
  test('location "Book a tour" preselects the centre and the tour intent', async ({ page }) => {
    await page.goto('/locations/ibn-battuta-gate');
    await page.locator('main').getByRole('link', { name: 'Book a tour' }).first().click();
    await expect(page).toHaveURL(/\/find-a-space\?intent=tour&location=ibn-battuta-gate$/);
    await expect(page.getByRole('button', { name: 'Request a tour' }).first()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#xf-loc')).toHaveValue('ibn-battuta-gate');
  });

  test('service and space CTAs preselect the type; on-page bands are preselected too', async ({ page }) => {
    await page.goto('/services/trademark-registration');
    await expect(page.locator('#xf-type')).toHaveValue('trademark-registration');
    await page.getByRole('link', { name: 'Enquire about this service' }).first().click();
    await expect(page).toHaveURL(/\/find-a-space\?space=trademark-registration$/);
    await expect(page.locator('#xf-type')).toHaveValue('trademark-registration');
    await expect(page.getByRole('button', { name: 'Enquire about an office' })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('/spaces');
    await page.getByRole('link', { name: 'Enquire about this space' }).nth(1).click();
    await expect(page.locator('#xf-type')).toHaveValue('medium-office');

    await page.goto('/locations/al-muteena');
    await expect(page.locator('#xf-loc')).toHaveValue('al-muteena');
    await page.getByRole('link', { name: /Meeting rooms/ }).click();
    await expect(page.locator('#xf-loc')).toHaveValue('al-muteena');
    await expect(page.locator('#xf-type')).toHaveValue('meeting-room');

    // Unknown values are ignored rather than injected.
    await page.goto('/find-a-space?location=nowhere&space=%3Cscript%3E');
    await expect(page.locator('#xf-loc')).toHaveValue('');
    await expect(page.locator('#xf-type')).toHaveValue('');
  });
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('menu opens, accordions expand, links navigate and the menu closes', async ({ page }) => {
    await page.goto('/');
    await motionReady(page);
    await expect(page.locator('nav[aria-label="Primary"]')).toBeHidden();
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('nav[aria-label="Mobile"]');
    await expect(menu).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

    await menu.getByRole('button', { name: 'Business services' }).click();
    await expect(menu.getByRole('link', { name: 'Corporate Services' })).toBeVisible();
    await menu.getByRole('button', { name: 'Locations' }).click();
    await expect(menu.getByRole('link', { name: 'Corporate Services' })).toBeHidden();
    await menu.getByRole('link', { name: 'Alsaqar Business Tower' }).click();
    await expect(page).toHaveURL(/\/locations\/alsaqar-business-tower$/);
    await expect(menu).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');

    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });

  test('touch targets in the header and form are at least 40px tall', async ({ page }) => {
    await page.goto('/contact');
    const sizes = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('header button, #main form button, #main form input:not([tabindex="-1"]), #main form select, #main form textarea')).map((el) => el.getBoundingClientRect().height));
    expect(sizes.length).toBeGreaterThan(8);
    for (const h of sizes) expect(h).toBeGreaterThanOrEqual(40);
  });
});
