import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR =
  'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9';

test.describe('Phase 1 Quality Gate: CMS Foundation Navigation, Articles CRUD & Bilingual Pairing', () => {
  test('Navigates ARTICLES & CONTENU, verifies 62 seeded site_pages, creates paired FR/EN articles, duplicates, restores & purges cleanly', async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const frTitle = `Phase 1 Guide SEO Technique ${ts}`;
    const enTitle = `Phase 1 Technical SEO Guide ${ts}`;
    const copyTitle = `${frTitle} (Copie)`;

    const cms = new ArticlesCmsPage(page);
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);

    // 1. Verify ARTICLES & CONTENU expandable sidebar group + Content Overview KPIs (62 seeded site_pages)
    await cms.openContentOverview();
    const sitePagesText = await page.getByTestId('cms-kpi-site-pages').innerText();
    expect(Number(sitePagesText.replace(/\D/g, ''))).toBeGreaterThanOrEqual(62);

    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase1_cms_overview.png`,
      fullPage: true
    });

    // 2. Open Articles Library and create French source article
    await cms.openArticlesLibrary();
    await cms.createArticle({
      title: frTitle,
      slug: `phase1-guide-seo-technique-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });

    const frRow = cms.rowByTitle(frTitle);
    await expect(frRow).toBeVisible();

    // 3. Create paired EN sibling in 1 click and verify reciprocal paired sibling badges
    await cms.createTranslationForRow(
      frTitle,
      enTitle,
      `phase1-technical-seo-guide-${ts}`
    );

    const enRow = cms.rowByTitle(enTitle);
    await expect(enRow).toBeVisible();
    await expect(frRow).toContainText('EN lié');
    await expect(enRow).toContainText('FR lié');

    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase1_cms_articles_bilingual.png`,
      fullPage: false
    });

    // 4. Duplicate FR article -> creates independent "(Copie)" row
    await cms.duplicateRow(frTitle);
    const dupRow = cms.rowByTitle(copyTitle);
    await expect(dupRow).toBeVisible();

    // 5. Soft-delete all 3 synthetic articles (FR, EN, Copie) -> switch to Corbeille
    await cms.softDeleteRow(copyTitle);
    await cms.softDeleteRow(enTitle);
    await cms.softDeleteRow(frTitle);

    await cms.switchToTrash();
    await expect(cms.rowByTitle(frTitle)).toBeVisible();
    await expect(cms.rowByTitle(enTitle)).toBeVisible();
    await expect(cms.rowByTitle(copyTitle)).toBeVisible();

    // 6. Restore FR article, verify it returns to Active view, then soft-delete again so we can purge everything
    await cms.restoreRowFromTrash(frTitle);
    await cms.switchToActive();
    await expect(cms.rowByTitle(frTitle)).toBeVisible();
    await cms.softDeleteRow(frTitle);

    // 7. Purge synthetic test articles permanently via ConfirmDeleteModal
    await cms.switchToTrash();
    await page.getByTestId('articles-search-input').fill(String(ts));
    await page.waitForTimeout(200);
    await cms.selectAllAndBulkPurgeTrash();

    await expect(cms.rowByTitle(frTitle)).toHaveCount(0);
    await expect(cms.rowByTitle(enTitle)).toHaveCount(0);
    await expect(cms.rowByTitle(copyTitle)).toHaveCount(0);

    // Clear search and switch back to Active before testing 390px mobile overflow
    await page.getByTestId('articles-search-input').fill('');
    await cms.switchToActive();
    await cms.expectZeroHorizontalOverflowOnMobile();

    // Return to desktop & test overview mobile too
    await page.setViewportSize({ width: 1440, height: 900 });
    await cms.openContentOverview();
    await cms.expectZeroHorizontalOverflowOnMobile();

    expect(consoleErrors).toEqual([]);
  });
});
