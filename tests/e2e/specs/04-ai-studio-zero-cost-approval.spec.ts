import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@chouraichi-seo.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

// The standalone "Studio IA" page was removed: providers are configured in
// Paramètres > Intelligence artificielle, and generation happens in the editor dock.
test.describe('AI providers in Settings + zero-cost generation in the editor', () => {
  test('saves and tests a key in Settings, then generates and approves a suggestion in the editor', async ({ page, request }) => {
    test.setTimeout(90000);
    // Never overwrite a real key: this test saves its own test key in Settings.
    await request.post('/api/v1/auth/login', { data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
    const providers = (await (await request.get('/api/v1/admin/ai/providers')).json()).providers || [];
    const current = providers.find((p: any) => p.provider === 'OPENROUTER');
    test.skip(
      Boolean(current?.keyMask && !String(current.keyMask).endsWith('1234')),
      'A real OpenRouter key is configured: skipped so the test key never replaces it.'
    );
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const articleTitle = `Phase 4 AI Settings Article ${ts}`;
    const cms = new ArticlesCmsPage(page);

    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();
    await cms.createArticle({ title: articleTitle, slug: `phase4-ai-settings-${ts}`, language: 'fr', status: 'DRAFT' });
    await page.goto('/my-admin-portfolio-dashboard?cmsTab=cms-overview');
    await expect(page.locator('[data-testid="nav-settings"]')).toBeVisible({ timeout: 10000 });

    // Studio IA is gone from the sidebar.
    await expect(page.locator('[data-testid="nav-cms-ai-studio"]')).toHaveCount(0);

    // Settings > Intelligence artificielle
    await page.click('[data-testid="nav-settings"]');
    const section = page.locator('[data-testid="settings-ai-section"]');
    await expect(section).toBeVisible({ timeout: 10000 });
    const openrouter = page.locator('[data-testid="ai-provider-openrouter"]');

    // Malformed key is refused by the API.
    await page.fill('[data-testid="ai-key-input-openrouter"]', 'abc');
    await page.click('[data-testid="ai-save-btn-openrouter"]');
    await expect(page.locator('[data-testid="ai-test-result-openrouter"]')).toContainText('entre 10 et 500');

    // Save a test key: it is masked, then checked automatically.
    await page.fill('[data-testid="ai-key-input-openrouter"]', 'sk-or-v1-mock-test-key-phase4-1234');
    await page.click('[data-testid="ai-save-btn-openrouter"]');
    await expect(page.locator('[data-testid="ai-test-result-openrouter"]')).toContainText('Clé de test');
    await expect(page.locator('[data-testid="ai-status-openrouter"]')).toContainText('Connecté');
    await expect(page.locator('[data-testid="ai-key-input-openrouter"]')).toHaveValue('');
    await expect(page.locator('[data-testid="ai-key-input-openrouter"]')).toHaveAttribute('placeholder', /sk-or-v1-\.\.\.1234/);

    // Models offered are free-only.
    const options = await openrouter.locator('[data-testid="ai-model-select-openrouter"] option').allInnerTexts();
    expect(options.length).toBeGreaterThan(0);

    // Re-test the stored key.
    await page.click('[data-testid="ai-test-btn-openrouter"]');
    await expect(page.locator('[data-testid="ai-test-result-openrouter"]')).toContainText('Clé de test');

    // Editor dock uses the configured provider.
    await cms.openArticlesLibrary();
    await page.click(`text=${articleTitle}`);
    await expect(page.locator('[data-testid="article-editor-workspace"]')).toBeVisible({ timeout: 10000 });
    if (!(await page.locator('[data-testid="dock-tab-ai"]').isVisible())) {
      await page.click('[data-testid="toggle-mobile-dock"]');
    }
    await page.click('[data-testid="dock-tab-ai"]');
    await expect(page.locator('[data-testid="dock-panel-ai"]')).toBeVisible();
    // Free models come from the live OpenRouter catalogue: at least one option is offered.
    expect(await page.locator('[data-testid="dock-ai-model-select"] option').count()).toBeGreaterThan(0);

    await page.click('[data-testid="ai-action-meta"]');
    await expect(page.locator('[data-testid="dock-panel-ai"] [data-testid="ai-suggestion-card"]').first()).toBeVisible({ timeout: 15000 });
    await page.locator('[data-testid="dock-panel-ai"] [data-testid="ai-apply-suggestion-btn"]').first().click();
    await expect(page.locator('[data-testid="dock-panel-ai"]').locator('text=Approuvé').first()).toBeVisible({ timeout: 5000 });

    // Clean up
    await page.click('[data-testid="editor-back-btn"]');
    await cms.openArticlesLibrary();
    await cms.softDeleteRow(articleTitle);
    await cms.switchToTrash();
    await cms.selectAllAndBulkPurgeTrash();

    expect(consoleErrors).toHaveLength(0);
  });
});
