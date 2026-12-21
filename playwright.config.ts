import { defineConfig } from '@playwright/test';

const env = { SITE_EN_URL: 'http://localhost:4321', SITE_RU_URL: 'http://localhost:4322' };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 2,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: 'line',
  use: { baseURL: env.SITE_EN_URL, channel: 'chrome', viewport: { width: 1440, height: 900 } },
  webServer: [
    { command: 'node scripts/build.mjs && node scripts/serve.mjs dist/en 4321', url: env.SITE_EN_URL, env, reuseExistingServer: false, timeout: 600_000 },
    { command: 'node scripts/serve.mjs dist/ru 4322', port: 4322, env, reuseExistingServer: false },
  ],
});
