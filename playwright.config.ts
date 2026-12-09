import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);
const MOCK_PORT = 4010;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `node tests/e2e/mock-email-server.mjs ${MOCK_PORT}`,
      port: MOCK_PORT,
      reuseExistingServer: false,
    },
    {
      // Tests run against the static build (out/) on Cloudflare's local runtime (wrangler dev), in
      // preview mode, with the enquiry Worker's email pointed at the local mock.
      command: [
        `node scripts/e2e-wrangler-config.mjs && npx wrangler dev -c wrangler.e2e.jsonc --port ${PORT} --ip 127.0.0.1`,
        '--var SITE_ENV:preview',
        '--var EMAIL_API_KEY:test-key',
        `--var EMAIL_API_URL:http://127.0.0.1:${MOCK_PORT}/emails`,
      ].join(' '),
      port: PORT,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { WRANGLER_SEND_METRICS: 'false' },
    },
  ],
});
