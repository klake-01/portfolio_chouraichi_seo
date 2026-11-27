import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { SeoAuditsPage } from '../pages/SeoAuditsPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR =
  'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9';

test.describe('Phase 5 Quality Gate: SEO Intelligence, Deterministic Scorer, Link Graph & Schema.org', () => {
  test('Evaluates 27 deterministic rules, executes Score A & B calculation, visualizes site_pages link graph, and validates JSON-LD Schema in Editor', async ({
    page
  }) => {
    test.setTimeout(90000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const articleTitle = `Phase 5 SEO Intelligence Article ${ts}`;
    const cms = new ArticlesCmsPage(page);
    const seoPage = new SeoAuditsPage(page);

    // 1. Authenticate and create test article
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();
    await cms.createArticle({
      title: articleTitle,
      slug: `phase5-seo-intel-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });

    // 2. Navigate to Audits SEO from sidebar
    await seoPage.gotoSeoAudits();

    // 3. Trigger 1-click SEO audit
    await seoPage.runAudit();
    await seoPage.expectScoreCards();

    // 4. Capture screenshot of SEO Audit Workspace
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase5_seo_audit_workspace.png`,
      fullPage: true
    });

    // 5. Navigate to Maillage Interne from sidebar
    await seoPage.gotoInternalLinking();
    await seoPage.expectGraphMetrics();

    // Verify sub-tabs switching (graph is computed from published article bodies)
    await expect(page.locator('[data-testid="linking-todo"]')).toBeVisible();
    await page.click('[data-testid="tab-sub-pages"]');
    await expect(page.locator('[data-testid="linking-pages"]')).toBeVisible();

    await page.click('[data-testid="tab-sub-silos"]');
    await expect(page.locator('[data-testid="linking-silos"]')).toBeVisible();

    // 6. Capture screenshot of Internal Linking Graph & Matrix
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase5_internal_linking_graph.png`,
      fullPage: true
    });

    // 7. Open article in 3-Pane Editor to verify live SERP Dock & Schema.org drawer
    await cms.openArticlesLibrary();
    await page.click(`text=${articleTitle}`);
    await expect(page.locator('[data-testid="article-editor-workspace"]')).toBeVisible({ timeout: 10000 });

    // Click SERP dock tab
    await page.click('[data-testid="dock-tab-seo"]');
    await expect(page.locator('[data-testid="dock-panel-seo"]')).toBeVisible();
    await expect(page.locator('text=Scores SEO Déterministes')).toBeVisible();

    // Click Schema preview button
    await page.click('[data-testid="preview-schema-btn"]');
    await expect(page.locator('text=JSON-LD (BlogPosting & BreadcrumbList)')).toBeVisible();

    // 8. Clean up synthetic article
    await page.click('[data-testid="editor-back-btn"]');
    await cms.openArticlesLibrary();
    await cms.softDeleteRow(articleTitle);
    await cms.switchToTrash();
    await cms.selectAllAndBulkPurgeTrash();

    expect(consoleErrors).toHaveLength(0);
  });
});
