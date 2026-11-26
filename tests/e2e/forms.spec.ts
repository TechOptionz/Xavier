import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function fillValid(page: Page) {
  await page.locator('#xf-first').fill('Test');
  await page.locator('#xf-last').fill('Visitor');
  await page.locator('#xf-email').fill('test.visitor@example.com');
  await page.locator('#xf-phone').fill('50 123 4567');
}

test.describe('enquiry form', () => {
  test('labels, required-field, email and phone validation', async ({ page }) => {
    await page.goto('/contact');
    for (const id of ['xf-first', 'xf-last', 'xf-email', 'xf-phone', 'xf-loc', 'xf-type', 'xf-msg']) {
      await expect(page.locator(`label[for="${id}"]`), `label for ${id}`).toHaveCount(1);
    }
    let posts = 0;
    await page.route('**/api/enquiry', (route) => { posts += 1; return route.abort(); });

    const submit = page.getByRole('button', { name: 'Send enquiry' });
    await submit.click();
    await expect(page.getByText('Enter your first name.')).toBeVisible();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Enter a phone number we can reach you on.')).toBeVisible();
    await expect(page.locator('#xf-first')).toBeFocused();
    await expect(page.locator('#xf-first')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#xf-first').fill('Test');
    await expect(page.getByText('Enter your first name.')).toBeHidden();
    await page.locator('#xf-email').fill('not-an-email');
    await page.locator('#xf-phone').fill('12');
    await submit.click();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await expect(page.locator('#xf-email')).toBeFocused();
    await page.locator('#xf-email').fill('test@example.com');
    await submit.click();
    await expect(page.getByText('Enter a phone number we can reach you on.')).toBeVisible();
    await expect(page.locator('#xf-phone')).toBeFocused();
    expect(posts).toBe(0);
  });

  test('intent toggle, service and location selection', async ({ page }) => {
    await page.goto('/find-a-space');
    const tour = page.getByRole('button', { name: 'Request a tour' }).first();
    await tour.click();
    await expect(tour).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('form button[type="submit"]').first()).toHaveText('Request a tour');
    await page.locator('#xf-loc').selectOption('al-khabeesi');
    await page.locator('#xf-type').selectOption('pro');
    await expect(page.locator('#xf-loc')).toHaveValue('al-khabeesi');
    await expect(page.locator('#xf-type')).toHaveValue('pro');
    await expect(page.locator('#xf-loc option')).toHaveCount(6);
    await expect(page.locator('#xf-type option')).toHaveCount(13);
  });

  test('without a delivery channel the real endpoint reports "not sent" and never shows success', async ({ page }) => {
    await page.goto('/contact');
    await fillValid(page);
    const [response] = await Promise.all([
      page.waitForResponse('**/api/enquiry'),
      page.getByRole('button', { name: 'Send enquiry' }).click(),
    ]);
    expect(response.status()).toBe(503);
    await expect(page.getByRole('alert').filter({ hasText: 'nothing was sent' })).toBeVisible();
    await expect(page.getByText('Your enquiry has been received')).toHaveCount(0);
    // The visitor keeps what they typed.
    await expect(page.locator('#xf-email')).toHaveValue('test.visitor@example.com');
  });

  test('loading, success and reset states (mocked delivery)', async ({ page }) => {
    await page.goto('/locations/al-mashriq');
    let payload: Record<string, unknown> = {};
    let posts = 0;
    await page.route('**/api/enquiry', async (route) => {
      posts += 1;
      payload = route.request().postDataJSON();
      await new Promise((r) => setTimeout(r, 700));
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await fillValid(page);
    const submit = page.locator('form button[type="submit"]').first();
    await submit.click();
    // Loading state, and a second click cannot create a duplicate submission.
    await expect(submit).toBeDisabled();
    await expect(submit).toHaveText('Sending');
    await submit.click({ force: true }).catch(() => {});
    await expect(page.getByText('Thank you. Your enquiry has been received.')).toBeVisible();
    expect(posts).toBe(1);
    expect(payload).toMatchObject({ intent: 'tour', location: 'al-mashriq', first: 'Test', email: 'test.visitor@example.com', code: '+971' });

    await page.getByRole('button', { name: 'Send another enquiry' }).click();
    await expect(page.locator('#xf-first')).toHaveValue('');
    await expect(page.locator('#xf-loc')).toHaveValue('al-mashriq');
  });

  test('error state when delivery fails (mocked)', async ({ page }) => {
    await page.goto('/contact');
    await page.route('**/api/enquiry', (route) => route.fulfill({ status: 502, contentType: 'application/json', body: '{"error":"delivery_failed"}' }));
    await fillValid(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByRole('alert').filter({ hasText: "We couldn't send your enquiry" })).toBeVisible();
    await expect(page.getByText('Your enquiry has been received')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Send enquiry' })).toBeEnabled();
  });
});

test.describe('enquiry API', () => {
  const valid = { intent: 'enquiry', first: 'Test', last: '', email: 'test@example.com', code: '+971', phone: '501234567', location: '', type: '', message: '', website: '' };

  test('validates on the server', async ({ request }) => {
    const res = await request.post('/api/enquiry', { data: { ...valid, first: ' ', email: 'nope', phone: 'abc' } });
    expect(res.status()).toBe(422);
    expect((await res.json()).fields).toEqual(['first', 'email', 'phone']);
  });

  test('rejects malformed bodies, honeypot hits and cross-site posts', async ({ request }) => {
    expect((await request.post('/api/enquiry', { data: 'not json', headers: { 'Content-Type': 'text/plain' } })).status()).toBe(400);
    expect((await request.post('/api/enquiry', { data: { ...valid, website: 'http://spam.example' } })).status()).toBe(400);
    expect((await request.post('/api/enquiry', { data: valid, headers: { Origin: 'https://evil.example' } })).status()).toBe(400);
    expect((await request.get('/api/enquiry')).status()).toBe(405);
  });

  test('reports 503 when no delivery channel is configured', async ({ request }) => {
    const res = await request.post('/api/enquiry', { data: valid });
    expect(res.status()).toBe(503);
    expect(await res.json()).toEqual({ error: 'not_configured' });
  });
});

test.describe('newsletter form', () => {
  test('validates the email and is honest when sign-up is not connected', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('#x-news');
    await input.scrollIntoViewIfNeeded();
    await expect(page.locator('label[for="x-news"]')).toHaveText('Get updates from Xavier.');
    await input.fill('nope');
    await page.getByRole('button', { name: 'Subscribe' }).click();
    await expect(page.locator('#x-news-msg')).toHaveText('Enter a valid email address.');
    await input.fill('reader@example.com');
    await page.getByRole('button', { name: 'Subscribe' }).click();
    await expect(page.locator('#x-news-msg')).toContainText('no subscription was made');
  });
});
