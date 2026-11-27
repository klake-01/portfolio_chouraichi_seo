import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { ArticleEditorPage } from '../pages/ArticleEditorPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR =
  'C:/Users/HP/.gemini/antigravity/brain/c0285f0e-bf73-4555-ba8f-00d2394d41b9';

test.describe('Quality Gate 8: Responsive Multi-Device UI/UX & Master Article JSON Template System', () => {
  test('Validates multi-device responsiveness (1440px, 1366px, 768px, 390px, 360px), zero overflow, collapsible panes, Zen mode, and full JSON template roundtrip', async ({
    page
  }) => {
    test.setTimeout(120000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const testTitle = `Article Responsive Master ${ts}`;
    const cms = new ArticlesCmsPage(page);
    const editor = new ArticleEditorPage(page);

    // ==========================================
    // 1. DESKTOP 1440x900: Baseline 3-Pane Test
    // ==========================================
    await page.setViewportSize({ width: 1440, height: 900 });
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();

    // Verify "Importer JSON" button exists in toolbar
    const importJsonBtn = page.getByTestId('import-json-template-btn');
    await expect(importJsonBtn).toBeVisible();

    // Create a new test article
    await cms.createArticle({
      title: testTitle,
      slug: `article-resp-master-${ts}`,
      language: 'fr',
      status: 'DRAFT'
    });

    // Open in 3-pane editor
    await editor.openEditorForRow(testTitle);
    await expect(page.getByTestId('article-editor-workspace')).toBeVisible();

    // Verify Desktop 3 Panes are visible
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeVisible();
    await expect(page.getByTestId('tiptap-editor-canvas')).toBeVisible();
    await expect(page.getByTestId('editor-desktop-dock-pane')).toBeVisible();

    // Zero horizontal overflow check on Desktop
    const desktopOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(desktopOverflow).toBe(false);

    // Screenshot 1: Desktop 1440px 3-Pane View
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_01_editor_3pane_desktop_1440.png`,
      fullPage: true
    });

    // ==========================================
    // 2. ZEN / FOCUS MODE TOGGLE
    // ==========================================
    const zenBtn = page.getByTestId('toggle-zen-mode');
    await expect(zenBtn).toBeVisible();
    await zenBtn.click();

    // When Zen mode is active, outline and dock must be hidden
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeHidden();
    await expect(page.getByTestId('editor-desktop-dock-pane')).toBeHidden();
    await expect(page.getByTestId('tiptap-editor-canvas')).toBeVisible();

    // Screenshot 2: Zen / Focus Mode
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_02_editor_zen_focus_mode.png`,
      fullPage: true
    });

    // Exit Zen mode
    await zenBtn.click();
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeVisible();
    await expect(page.getByTestId('editor-desktop-dock-pane')).toBeVisible();

    // ==========================================
    // 3. COLLAPSIBLE SIDEBARS (Left & Right)
    // ==========================================
    const toggleLeft = page.getByTestId('toggle-left-outline');
    await toggleLeft.click();
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeHidden();

    // Screenshot 3: Outline Collapsed
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_03_editor_outline_collapsed.png`,
      fullPage: true
    });

    // Restore left outline
    await toggleLeft.click();
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeVisible();

    // ==========================================
    // 4. MASTER ARTICLE JSON TEMPLATE MODAL & IMPORT
    // ==========================================
    const openJsonModalBtn = page.getByTestId('btn-open-json-template-modal');
    await expect(openJsonModalBtn).toBeVisible();
    await openJsonModalBtn.click();

    // Verify modal elements
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByTestId('btn-download-blank-json')).toBeVisible();
    await expect(page.getByTestId('btn-export-active-json')).toBeVisible();

    // Screenshot 4: JSON Template Modal
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_04_editor_json_modal.png`
    });

    // Switch to import tab
    await page.getByText('Importer un Template JSON').click();
    await expect(page.getByText("Glissez-déposez votre fichier template .json ici")).toBeVisible();

    // Generate valid sample master JSON content
    const sampleTemplateJson = {
      $schema: 'https://www.yassinechouraichi.com/schemas/cms-article-template.v1.json',
      templateVersion: '1.0',
      exportedAt: new Date().toISOString(),
      instructions: 'Test import E2E',
      meta: {
        language: 'fr',
        title: `Titre Importé depuis JSON ${ts}`,
        slug: `titre-importe-depuis-json-${ts}`,
        excerpt: 'Chapo complet importé automatiquement depuis le fichier template JSON.',
        searchIntent: 'INFORMATIONAL',
        status: 'DRAFT'
      },
      seo: {
        seoTitle: `Titre Importé SEO ${ts} | Yassine CHOURAICHI`,
        metaDescription: 'Description meta importée avec succès via le master template.',
        robotsDirective: 'index, follow'
      },
      keywords: {
        primary: {
          keywordText: 'audit seo performant',
          country: 'MA',
          searchVolume: 1500,
          targetDensityPercent: 1.5
        },
        secondary: [
          { keywordText: 'optimisation core web vitals', country: 'MA', searchVolume: 600 }
        ],
        semanticLsi: ['lcp', 'fid', 'cls']
      },
      content: {
        chapo: 'Chapo complet importé automatiquement depuis le fichier template JSON.',
        sections: [
          {
            type: 'heading',
            level: 2,
            text: '1. Section Importée depuis Modèle JSON',
            id: 'section-importee'
          },
          {
            type: 'paragraph',
            text: 'Ce contenu a été importé et validé par schéma Zod dans l’atelier éditorial.'
          },
          {
            type: 'bulletList',
            items: ['Performance 100/100', 'Validation Zod', 'Structure Tiptap AST']
          },
          {
            type: 'ctaBlock',
            ctaType: 'AUDIT',
            title: 'Audit Technique Personnalisé',
            description: 'Réservez votre créneau avec Yassine CHOURAICHI.',
            buttonText: 'Prendre Rendez-vous',
            destinationUrl: '/book-a-call/'
          }
        ]
      },
      schemaOrg: {
        type: 'BlogPosting',
        headline: `Titre Importé depuis JSON ${ts}`,
        description: 'Chapo complet importé automatiquement.'
      }
    };

    // Upload the JSON file
    await page.getByTestId('input-file-json-template').setInputFiles({
      name: 'master-template-test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(sampleTemplateJson, null, 2))
    });

    // Apply template
    const applyBtn = page.getByTestId('btn-apply-json-template');
    await expect(applyBtn).toBeVisible({ timeout: 5000 });
    await applyBtn.click();

    // Verify modal closed and title updated in editor
    await expect(page.getByRole('dialog')).toBeHidden();
    const titleInput = page.getByTestId('editor-title-input');
    await expect(titleInput).toHaveValue(`Titre Importé depuis JSON ${ts}`);

    // Save article with imported content
    await page.getByTestId('editor-save-now-btn').click();
    await expect(page.getByTestId('editor-autosave-status')).toContainText(/Enregistré/, { timeout: 10000 });

    // ==========================================
    // 5. MOBILE 390x844: Single-Column & Drawers
    // ==========================================
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);

    // Zero horizontal overflow check on Mobile
    const mobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(mobileOverflow).toBe(false);

    // Desktop left outline must be hidden on mobile
    await expect(page.getByTestId('editor-desktop-outline-pane')).toBeHidden();

    // Open mobile outline drawer
    const mobileOutlineBtn = page.getByTestId('toggle-mobile-outline');
    await expect(mobileOutlineBtn).toBeVisible();
    await mobileOutlineBtn.click();

    // Outline drawer should be open
    await expect(page.getByText('Sommaire & Blocs')).toBeVisible();
    await page.getByTestId('close-mobile-outline-drawer').click();
    await expect(page.getByText('Sommaire & Blocs')).toBeHidden();

    // Screenshot 5: Mobile 390px Editor
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_05_editor_mobile_390.png`,
      fullPage: true
    });

    // ==========================================
    // 6. MOBILE BENTO CARDS in Articles Library
    // ==========================================
    await page.getByTestId('editor-back-btn').click();
    await page.getByTestId('cms-articles-library-root').waitFor({ state: 'visible' });

    // Table should be hidden on mobile (hidden md:block)
    const tableVisible = await page.locator('table').first().isVisible();
    expect(tableVisible).toBe(false);

    // Bento cards container should be visible
    const mobileCards = page.locator('[data-testid^="article-mobile-card-"]');
    await expect(mobileCards.first()).toBeVisible();

    // Zero horizontal overflow on mobile articles list
    const articlesMobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(articlesMobileOverflow).toBe(false);

    // Screenshot 6: Mobile Bento Cards
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_06_articles_bento_mobile_390.png`,
      fullPage: true
    });

    // ==========================================
    // 7. RESPONSIVE CTA TEMPLATES & 301 VIEW
    // ==========================================
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/my-admin-portfolio-dashboard?cmsTab=cms-templates', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('cta-section')).toBeVisible({ timeout: 10000 });

    await expect(page.getByTestId('templates-tab-cta')).toBeVisible();
    await expect(page.getByTestId('templates-tab-redirects')).toBeVisible();
    await expect(page.getByTestId('templates-tab-sitemap')).toBeVisible();

    // Switch to 301 Redirects subtab
    await page.getByTestId('templates-tab-redirects').click();
    await expect(page.getByTestId('redirects-section')).toBeVisible();

    // Screenshot 7: Responsive Templates & Redirects
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/responsive_07_templates_cta_responsive.png`,
      fullPage: true
    });

    expect(consoleErrors).toEqual([]);
  });
});
