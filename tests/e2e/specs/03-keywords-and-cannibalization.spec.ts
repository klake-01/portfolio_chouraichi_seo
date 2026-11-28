import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { KeywordManagerPage } from '../pages/KeywordManagerPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR =
  'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9';

test.describe('Phase 3 Quality Gate: Keyword Deduplication, Snapshots & 2-Tier Cannibalization', () => {
  test('Deduplicates GLOBAL keywords, preserves metric snapshots, flags Tier-1 & Tier-2 conflicts, and enforces 409 deletion lock', async ({
    page
  }) => {
    test.setTimeout(150000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const article1Title = `Phase 3 Article Pilier ${ts}`;
    const article2Title = `Phase 3 Article Secondaire ${ts}`;

    const cms = new ArticlesCmsPage(page);
    const kwPage = new KeywordManagerPage(page);

    // 1. Login and create two FR draft articles for Tier-1 cannibalization verification
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();
    await cms.createArticle({
      title: article1Title,
      slug: `phase3-art-1-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });
    await cms.createArticle({
      title: article2Title,
      slug: `phase3-art-2-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });

    // 2. Open Keyword Vault -> Create "audit SEO Maroc" (GLOBAL) with volume 720, then re-upsert with 950
    await kwPage.openKeywordsTab();
    await kwPage.upsertKeyword({
      keywordText: 'audit SEO Maroc',
      language: 'fr',
      country: 'GLOBAL',
      volume: 720,
      kd: 34
    });

    await kwPage.upsertKeyword({
      keywordText: '  audit  seo  maroc  ',
      language: 'fr',
      country: 'GLOBAL',
      volume: 950,
      kd: 36
    });

    // Assert single deduplicated row with GLOBAL country badge & 2 historical snapshots
    const matchingRows = page.locator('tbody tr[data-testid^="keyword-row-"][data-normalized="audit seo maroc"]');
    await expect(matchingRows).toHaveCount(1);

    const kwRow = matchingRows.first();
    await expect(kwRow.locator('[data-testid^="keyword-country-badge-"]')).toHaveText('GLOBAL');
    await expect(kwRow.locator('[data-testid^="keyword-history-btn-"]')).toContainText('2 relevés');

    await kwRow.locator('[data-testid^="keyword-history-btn-"]').click();
    await expect(page.locator('[data-testid^="keyword-history-panel-"]').first()).toContainText('950');
    await expect(page.locator('[data-testid^="keyword-history-panel-"]').first()).toContainText('720');

    // 3. Assign as PRIMARY to Article 1 -> triggers Tier-2 Commercial Silo Alert (/seo/audit-seo/)
    await kwPage.assignKeywordToArticle('audit seo maroc', article1Title, 'PRIMARY');
    await kwPage.openSection('issues');
    await expect(page.getByTestId('cannibalization-alert-TIER2_COMMERCIAL_SILO_CONFLICT').first()).toBeVisible();
    await expect(page.getByTestId('cannibalization-alerts-panel')).toContainText('/seo/audit-seo/');

    // 4. Assign as PRIMARY to Article 2 -> triggers Tier-1 Primary Article Conflict as well!
    await kwPage.openSection('keywords');
    await kwPage.assignKeywordToArticle('audit seo maroc', article2Title, 'PRIMARY');
    await kwPage.openSection('issues');
    await expect(page.getByTestId('cannibalization-alert-TIER1_PRIMARY_ARTICLE_CONFLICT').first()).toBeVisible();
    await expect(page.getByTestId('kpi-tier1-conflicts')).not.toHaveText('0');
    await expect(page.getByTestId('kpi-tier2-conflicts')).not.toHaveText('0');

    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase3_keywords_cannibalization.png`,
      fullPage: true
    });

    // 5. Verify 409 deletion protection while keyword is assigned to articles
    await kwPage.openSection('keywords');
    await kwRow.locator('[data-testid^="keyword-delete-btn-"]').click();
    await page.getByTestId('keyword-error-banner').waitFor({ state: 'visible', timeout: 10000 });
    await expect(page.getByTestId('keyword-error-banner')).toContainText('assigné à');

    // Verify 0px mobile overflow at 390x844
    await cms.expectZeroHorizontalOverflowOnMobile();
    await page.setViewportSize({ width: 1440, height: 900 });

    // 6. Teardown: purge both test articles, confirm shared keyword & snapshots survive, then delete keyword
    await cms.openArticlesLibrary();
    await cms.softDeleteRow(article1Title);
    await cms.softDeleteRow(article2Title);
    await cms.switchToTrash();
    await page.getByTestId('articles-search-input').fill(String(ts));
    await page.waitForTimeout(200);
    await cms.selectAllAndBulkPurgeTrash();

    await kwPage.openKeywordsTab();
    await expect(kwRow).toBeVisible();
    await expect(kwRow.locator('[data-testid^="keyword-history-btn-"]')).toContainText('2 relevés');
    await kwRow.locator('[data-testid^="keyword-delete-btn-"]').click();
    await page.getByTestId('keyword-success-banner').waitFor({ state: 'visible', timeout: 10000 });

    expect(consoleErrors).toEqual([]);
  });
});
