import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './specs',
  // Removes the articles the suite creates (spec 08 JSON import, spec 09 publish) after every run.
  globalTeardown: './global-teardown.ts',
  timeout: 60000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: '../../docs/06-performance-quality/history/playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    }
  ],
});
