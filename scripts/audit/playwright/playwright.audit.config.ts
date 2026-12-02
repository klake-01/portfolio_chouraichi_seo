import { defineConfig, devices } from '@playwright/test';

// Audit-only config: run from repo root
//   npx playwright test --config=scripts/audit/playwright/playwright.audit.config.ts
export default defineConfig({
  testDir: '.',
  testMatch: 'site-audit.spec.ts',
  timeout: 120000,
  fullyParallel: true,
  workers: Number(process.env.AUDIT_WORKERS || 3),
  retries: 0,
  reporter: [['line'], ['json', { outputFile: '../../../reports/audit-raw/p5-p6-browser/playwright-results.json' }]],
  outputDir: '../../../reports/audit-raw/p5-p6-browser/test-output',
  use: {
    baseURL: process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3000',
    trace: 'off',
    screenshot: 'off',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
    { name: 'webkit-mobile', use: { ...devices['iPhone 14'] } },
    { name: 'webkit-tablet', use: { ...devices['iPad (gen 7)'] } },
  ],
});
