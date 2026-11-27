import { test, expect } from '@playwright/test';

/**
 * Proposed E2E Smoke Suite
 * Tests core landing pages, HTTP response codes, H1 visibility, and console hygiene.
 */

const SMOKE_ROUTES = [
  '/',
  '/fr/',
  '/en/',
  '/seo/referencement-technique/',
  '/en/seo/technical-seo/',
  '/seo/audit-seo/',
  '/seo/seo-ecommerce/',
  '/pricing/',
  '/book-a-call/',
  '/legal-notice/',
  '/accessibility/',
];

for (const route of SMOKE_ROUTES) {
  test(`Smoke check route "${route}" should return 200 and render H1`, async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    // Verify presence of single visible H1 headline
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible();

    // Verify zero uncaught JavaScript errors in console
    expect(consoleErrors).toEqual([]);
  });
}

test('Quick Audit Modal opens and closes properly', async ({ page }) => {
  await page.goto('/');

  // Find floating audit trigger button
  const trigger = page.locator('button[title*="SEO"]').first();
  await trigger.click();

  // Modal dialog should be visible
  const modal = page.locator('[role="dialog"], .fixed.inset-0').first();
  await expect(modal).toBeVisible();

  // Close via Escape key
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});
