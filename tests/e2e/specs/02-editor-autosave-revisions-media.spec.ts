import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { ArticleEditorPage } from '../pages/ArticleEditorPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR =
  'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test.describe('Phase 2 Quality Gate: 3-Pane Editor, IndexedDB Recovery, Revisions & Media Library', () => {
  test('Executes 3-pane editing, image upload with WebP/AVIF, offline IndexedDB crash recovery, non-destructive revision restore, and 409 media protection', async ({
    page
  }) => {
    test.setTimeout(90000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const initialTitle = `Phase 2 Studio Editorial ${ts}`;
    const offlineEditedTitle = `Offline Recovery Draft ${ts}`;
    const uploadedFilename = `phase2-diagram-${ts}.png`;

    const cms = new ArticlesCmsPage(page);
    const editor = new ArticleEditorPage(page);

    // 1. Login & create draft article
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();
    await cms.createArticle({
      title: initialTitle,
      slug: `phase2-studio-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });

    // 2. Open 3-pane editor & insert H2, Paragraph, CTA, FAQ blocks
    await editor.openEditorForRow(initialTitle);
    await editor.insertStandardBlocks();

    // 3. Upload PNG directly in editor canvas -> inserts Image Figure & generates WebP/AVIF
    await page.getByTestId('editor-image-upload-input').setInputFiles({
      name: uploadedFilename,
      mimeType: 'image/png',
      buffer: Buffer.from(TINY_PNG_BASE64, 'base64')
    });
    // Every upload goes through the SEO dialog first: alt text is required.
    await page.getByTestId('image-upload-dialog').waitFor({ state: 'visible' });
    await page.getByTestId('image-upload-alt').fill('Schéma du rendu prerender pour Googlebot');
    await page.getByTestId('image-upload-confirm').click();
    await page.getByTestId('image-upload-dialog').waitFor({ state: 'hidden', timeout: 15000 });
    await page.locator('[data-block-type="imageFigure"]').first().waitFor({ state: 'visible', timeout: 10000 });

    // Save checkpoint explicitly -> moves to v2
    await editor.saveNow();

    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase2_article_editor_3pane.png`,
      fullPage: true
    });

    // 4. Simulate offline network outage on autosave, modify H1 title, verify IndexedDB protection & crash recovery on reload
    await page.route('**/api/v1/admin/articles/*/autosave', (route) => route.abort('failed'));
    await page.getByTestId('editor-title-input').fill(offlineEditedTitle);

    await expect(page.getByTestId('editor-autosave-status')).toContainText(/Mode hors-ligne|Protégé en local/, {
      timeout: 8000
    });
    // Wait until full debounced PG attempt fails cleanly so synced=false stays written in IndexedDB
    await expect(page.getByTestId('editor-autosave-status')).toContainText('Mode hors-ligne', {
      timeout: 8000
    });

    // Restore network & reload -> must automatically resume in the article editor with recovery banner
    await page.unroute('**/api/v1/admin/articles/*/autosave');
    await page.reload({ waitUntil: 'networkidle' });

    await page.getByTestId('indexeddb-recovery-banner').waitFor({ state: 'visible', timeout: 10000 });
    await page.getByTestId('indexeddb-restore-btn').click();
    await expect(page.getByTestId('editor-title-input')).toHaveValue(offlineEditedTitle);
    await expect(page.getByTestId('editor-autosave-status')).toContainText(/Enregistré \(v\d+\)/, {
      timeout: 10000
    });

    // 5. Open Revisions tab -> restore initial version v1 non-destructively
    await editor.openRevisionsTab();
    await page.getByTestId('restore-version-btn-1').click();
    await expect(page.getByTestId('editor-title-input')).toHaveValue(initialTitle, { timeout: 10000 });

    // 6. Navigate to Media Library -> verify WebP/AVIF badges & 409 CONFLICT_IN_USE delete lock
    await editor.openMediaLibraryTab();
    const mediaCard = page
      .locator('[data-testid^="media-card-"]', {
        has: page.locator(`span[title*="${`phase2-diagram-${ts}`}"]`)
      })
      .first();
    await mediaCard.waitFor({ state: 'visible' });
    await expect(mediaCard.getByTestId('media-webp-badge')).toBeVisible();
    await expect(mediaCard.getByTestId('media-avif-badge')).toBeVisible();

    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase2_media_library.png`,
      fullPage: false
    });

    await mediaCard.locator('[data-testid^="media-delete-btn-"]').click();
    await page.getByTestId('media-error-banner').waitFor({ state: 'visible', timeout: 10000 });
    await expect(page.getByTestId('media-error-banner')).toContainText('encore utilisé');

    // Verify 0px mobile horizontal overflow on Media Library
    await cms.expectZeroHorizontalOverflowOnMobile();
    await page.setViewportSize({ width: 1440, height: 900 });

    // 7. Clean teardown: soft-delete & permanent purge article -> delete now-unlinked media asset cleanly
    await cms.openArticlesLibrary();
    await cms.softDeleteRow(initialTitle);
    await cms.switchToTrash();
    await page.getByTestId('articles-search-input').fill(String(ts));
    await page.waitForTimeout(200);
    await cms.selectAllAndBulkPurgeTrash();

    await editor.openMediaLibraryTab();
    await mediaCard.locator('[data-testid^="media-delete-btn-"]').click();
    await page.getByTestId('media-success-banner').waitFor({ state: 'visible', timeout: 10000 });

    expect(consoleErrors).toEqual([]);
  });
});
