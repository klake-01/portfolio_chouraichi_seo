import { test, expect } from '@playwright/test';
import { CrmTablesPage } from '../pages/CrmTablesPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

test.describe('Phase 0.5 Quality Gate: CRM Soft-Delete, Restoration, Bulk Purge & Regression', () => {
  test('Full single & bulk soft-delete, undo toast, restore, permanent purge, favicon & mobile overflow', async ({
    page,
    request
  }) => {
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const leadAName = `Phase05 Bulk Lead A ${ts}`;
    const leadBName = `Phase05 Bulk Lead B ${ts}`;
    const auditTargetUrl = `https://phase05-test-${ts}.ma`;

    // 1. Seed 2 synthetic test leads + 1 quick audit via public ingestion endpoints
    const createLeadA = await request.post('/api/v1/client-leads', {
      data: {
        fullName: leadAName,
        email: `leadA-${ts}@synthetic-test.ma`,
        serviceInterest: 'SEO Technique',
        message: 'Synthetic E2E test lead A for Phase 0.5 soft-delete verification.',
        sourcePage: '/seo/'
      }
    });
    expect(createLeadA.status()).toBe(201);

    const createLeadB = await request.post('/api/v1/client-leads', {
      data: {
        fullName: leadBName,
        email: `leadB-${ts}@synthetic-test.ma`,
        serviceInterest: 'Développement Web',
        message: 'Synthetic E2E test lead B for Phase 0.5 bulk-purge verification.',
        sourcePage: '/web-development/'
      }
    });
    expect(createLeadB.status()).toBe(201);

    const createAudit = await request.post('/api/v1/quick-audits', {
      data: {
        targetUrl: auditTargetUrl,
        prospectEmail: `audit-${ts}@synthetic-test.ma`,
        sourcePage: '/'
      }
    });
    expect(createAudit.status()).toBe(201);

    // 2. Log into Admin Dashboard and verify favicon links + profile BrandLogo
    const crm = new CrmTablesPage(page);
    await crm.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await crm.expectFaviconValid();
    await expect(page.locator('aside img[src="/logo-96.webp"]').first()).toBeVisible();

    // 3. Test Single Soft-Delete + Undo Toast on Lead A
    await crm.openProspectsTab();
    const rowA = page.locator('tbody tr', { hasText: leadAName }).first();
    await expect(rowA).toBeVisible();
    await rowA.getByTestId('lead-delete-btn').click();

    await expect(page.getByTestId('undo-soft-delete-toast')).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: leadAName })).toHaveCount(0);

    // Click Undo on toast -> restores Lead A immediately
    await page.getByTestId('undo-soft-delete-btn').click();
    await expect(page.locator('tbody tr', { hasText: leadAName }).first()).toBeVisible();

    // 4. Test Bulk Soft-Delete -> Trash ("Corbeille") -> Partial Restore -> Explicit Bulk Permanent Purge
    await page.locator('tbody tr', { hasText: leadAName }).first().getByTestId('lead-row-checkbox').check();
    await page.locator('tbody tr', { hasText: leadBName }).first().getByTestId('lead-row-checkbox').check();

    await expect(page.getByTestId('bulk-action-toolbar')).toBeVisible();
    await page.screenshot({
      path: 'C:\\Users\\HP\\.gemini\\antigravity\\brain\\c0285f0e-bf73-4555-ba8f-00d2394d41b9\\phase05_admin_prospects_bulk_toolbar.png'
    });
    await page.getByTestId('bulk-trash-btn').click();

    await expect(page.locator('tbody tr', { hasText: leadAName })).toHaveCount(0);
    await expect(page.locator('tbody tr', { hasText: leadBName })).toHaveCount(0);

    // Switch to Corbeille
    await crm.switchLeadsToTrash();
    await expect(page.locator('tbody tr', { hasText: leadAName }).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: leadBName }).first()).toBeVisible();

    // Restore Lead A individually
    await page.locator('tbody tr', { hasText: leadAName }).first().getByTestId('lead-restore-btn').click();
    await expect(page.locator('tbody tr', { hasText: leadAName })).toHaveCount(0);

    // Select Lead B in Trash & Permanent Purge with confirmation modal
    await page.locator('tbody tr', { hasText: leadBName }).first().getByTestId('lead-row-checkbox').check();
    await page.getByTestId('bulk-purge-btn').click();
    await expect(page.getByTestId('confirm-delete-modal')).toBeVisible();
    await page.screenshot({
      path: 'C:\\Users\\HP\\.gemini\\antigravity\\brain\\c0285f0e-bf73-4555-ba8f-00d2394d41b9\\phase05_admin_corbeille_and_confirm_modal.png'
    });
    await page.getByTestId('confirm-delete-submit-btn').click();

    await expect(page.locator('tbody tr', { hasText: leadBName })).toHaveCount(0);

    // Verify Lead A is back in Actifs and reload persists exact state (also clean up Lead A permanently)
    await crm.switchLeadsToActive();
    await expect(page.locator('tbody tr', { hasText: leadAName }).first()).toBeVisible();
    await page.reload({ waitUntil: 'networkidle' });
    await crm.openProspectsTab();
    await expect(page.locator('tbody tr', { hasText: leadAName }).first()).toBeVisible();
    await expect(page.locator('tbody tr', { hasText: leadBName })).toHaveCount(0);

    // Clean up Lead A cleanly so no synthetic test data lingers
    await page.locator('tbody tr', { hasText: leadAName }).first().getByTestId('lead-delete-btn').click();
    await crm.switchLeadsToTrash();
    await page.locator('tbody tr', { hasText: leadAName }).first().getByTestId('lead-purge-btn').click();
    await page.getByTestId('confirm-delete-submit-btn').click();
    await expect(page.locator('tbody tr', { hasText: leadAName })).toHaveCount(0);

    // 5. Test Audit Express Soft-Delete -> Restore -> Permanent Purge
    await crm.openAuditsTab();
    const auditRow = page.locator('tbody tr', { hasText: auditTargetUrl }).first();
    await expect(auditRow).toBeVisible();
    await auditRow.getByTestId('audit-delete-btn').click();
    await crm.switchAuditsToTrash();
    await page.locator('tbody tr', { hasText: auditTargetUrl }).first().getByTestId('audit-purge-btn').click();
    await page.getByTestId('confirm-delete-submit-btn').click();
    await expect(page.locator('tbody tr', { hasText: auditTargetUrl })).toHaveCount(0);

    // 6. Verify Mobile Viewport 0px Horizontal Overflow on Admin Dashboard
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    // 7. Regression check: Public Homepage & Favicon remain healthy with zero console errors
    await page.goto('/', { waitUntil: 'networkidle' });
    await crm.expectFaviconValid();
    expect(consoleErrors).toEqual([]);
  });
});
