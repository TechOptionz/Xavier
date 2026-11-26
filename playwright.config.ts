import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build by default. `npm run test:dev` runs them against `next dev`.
const dev = process.env.TEST_MODE === 'dev';
const port = Number(process.env.TEST_PORT || (dev ? 3101 : 3100));

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  // One worker in dev: parallel first requests to a page that is still compiling can race in the dev server.
  workers: dev ? 1 : 4,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: dev ? `npx next dev -p ${port}` : `npx next build && npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    // No delivery channel is configured, so the real endpoint must answer "not configured".
    env: { ENQUIRY_RATE_LIMIT: '1000', ENQUIRY_WEBHOOK_URL: '', RESEND_API_KEY: '', NEWSLETTER_WEBHOOK_URL: '' },
  },
});
