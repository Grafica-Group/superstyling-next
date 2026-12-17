import { defineConfig, devices } from '@playwright/test';

// BASE_URL is the build under test: the local Worker (wrangler dev, the default), the preview, staging or production.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: process.env.BASE_URL || 'http://localhost:8787', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
