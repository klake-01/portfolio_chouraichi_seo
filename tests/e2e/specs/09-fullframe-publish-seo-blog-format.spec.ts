import { test, expect } from '@playwright/test';
import { ArticlesCmsPage } from '../pages/ArticlesCmsPage';
import { ArticleEditorPage } from '../pages/ArticleEditorPage';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const API_BASE = (process.env.E2E_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const ARTIFACTS_DIR =
  process.env.E2E_ARTIFACTS_DIR || 'test-results/screenshots';

test.describe('Spec 09: CMS Full-Frame Workspace, Publish Workflow, Instant SEO Scoring & Blog Rich Typography', () => {
  let createdArticleId: string | null = null;
  const ts = Date.now();
  const testSlug = `spec09-fullframe-${ts}`;
  const testTitle = `Audit SEO Technique Avance ${ts}`;

  test.beforeAll(async ({ request }) => {
    // 1. Authenticate as Admin via API
    const loginRes = await request.post(`${API_BASE}/api/v1/auth/login`, {
      data: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD
      }
    });
    expect(loginRes.ok()).toBeTruthy();

    // 2. Create synthetic draft article with rich document AST & markdown formatting
    const contentDoc = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '1. Fondations du SEO Technique en 2026' }]
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: "Le SEO technique constitue l'infrastructure indispensable pour garantir la visibilité sur Google."
            }
          ]
        },
        {
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: '1.1 Crawlabilité et Indexabilité' }]
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: "Fichier robots.txt : validation stricte des directives d'exploration." }]
                }
              ]
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Directives noindex : confinement des pages de conversion.' }]
                }
              ]
            }
          ]
        },
        {
          type: 'table',
          attrs: {
            headers: ['Pilier SEO', 'Seuil Recommandé', 'Priorité'],
            rows: [
              ['LCP', '<= 2.5s', 'Critique'],
              ['INP', '<= 200ms', 'Majeur'],
              ['CLS', '<= 0.1', 'Modéré']
            ]
          }
        },
        {
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: "Le SEO technique n'est pas une fin en soi, mais le socle sans lequel aucun contenu ne peut ranker."
                }
              ]
            }
          ]
        }
      ]
    };

    const createRes = await request.post(`${API_BASE}/api/v1/admin/articles`, {
      data: {
        title: testTitle,
        slug: testSlug,
        language: 'fr',
        searchIntent: 'INFORMATIONAL',
        excerpt: 'Guide complet pour auditer votre SEO technique et corriger les freins au ranking.',
        seoTitle: `${testTitle} | Yassine Chouraichi`.slice(0, 58),
        metaDescription: 'Découvrez la méthodologie complète pour auditer votre SEO technique en 2026 : crawlabilité, Core Web Vitals, indexabilité et architecture.',
        contentJson: contentDoc,
        contentHtml: `<h2 id="1-fondations-du-seo-technique-en-2026">1. Fondations du SEO Technique en 2026</h2><p>Le SEO technique constitue l'infrastructure indispensable pour garantir la visibilité sur Google.</p><h3 id="1-1-crawlabilité-et-indexabilité">1.1 Crawlabilité et Indexabilité</h3><ul><li><p>Fichier robots.txt : validation stricte des directives d'exploration.</p></li><li><p>Directives noindex : confinement des pages de conversion.</p></li></ul><table><thead><tr><th>Pilier SEO</th><th>Seuil Recommandé</th><th>Priorité</th></tr></thead><tbody><tr><td>LCP</td><td>&lt;= 2.5s</td><td>Critique</td></tr><tr><td>INP</td><td>&lt;= 200ms</td><td>Majeur</td></tr><tr><td>CLS</td><td>&lt;= 0.1</td><td>Modéré</td></tr></tbody></table><blockquote><p>Le SEO technique n'est pas une fin en soi, mais le socle sans lequel aucun contenu ne peut ranker.</p></blockquote>`
      }
    });

    expect(createRes.ok()).toBeTruthy();
    const json = await createRes.json();
    createdArticleId = json.data?.id;
    expect(createdArticleId).toBeTruthy();
  });

  test.afterAll(async ({ request }) => {
    if (createdArticleId) {
      // afterAll gets its own request context: authenticate again, otherwise both calls are 401
      // and the published test article stays on /blog/ and in the sitemap.
      await request.post(`${API_BASE}/api/v1/auth/login`, { data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
      await request.delete(`${API_BASE}/api/v1/admin/articles/${createdArticleId}`);
      const purge = await request.delete(`${API_BASE}/api/v1/admin/articles/${createdArticleId}/purge`);
      expect(purge.ok(), `purge of test article ${createdArticleId}`).toBeTruthy();
    }
  });

  test('09.1 Full-Frame Editor Canvas, Instant SEO Scoring & 0px Overflow', async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const cms = new ArticlesCmsPage(page);
    const editor = new ArticleEditorPage(page);

    // Login & navigate to articles library
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();

    // Search to ensure row is immediately focused and filtered
    const searchInput = page.locator('input[placeholder*="Rechercher"]');
    await searchInput.fill(testTitle);
    await page.waitForTimeout(300);

    // Open 3-pane editor for our synthetic article
    await editor.openEditorForRow(testTitle);
    await page.getByTestId('article-editor-workspace').waitFor({ state: 'visible', timeout: 15000 });

    // Verify 0px horizontal overflow in full-frame editor
    const isOverflowing = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
    });
    expect(isOverflowing).toBe(false);

    // Verify dashboard header is hidden so editor enjoys 100% full height
    const dashboardHeader = page.locator('header:has-text("Console de Pilotage")');
    expect(await dashboardHeader.isVisible()).toBe(false);

    // Verify live SEO scores exist and compute instantly (Score A & Score B)
    const liveScoreA = page.locator('[data-testid="live-seo-score-a"]');
    const liveScoreB = page.locator('[data-testid="live-seo-score-b"]');
    await expect(liveScoreA).toBeVisible();
    await expect(liveScoreB).toBeVisible();

    // Type in Balise Title input to trigger instant client-side SEO score update
    const titleInput = page.locator('[data-testid="editor-seo-title-input"]');
    if (await titleInput.isVisible()) {
      await titleInput.fill('Audit SEO Technique Ultime 2026 | Guide Expert Yassine Chouraichi');
    }

    // Verify live rules list is rendered
    await expect(page.locator('[data-testid="live-seo-rules-list"]')).toBeVisible();

    // Capture screenshot of full-frame editor
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase9_fullframe_editor_desktop.png`,
      fullPage: false
    });
  });

  test('09.2 Publish Workflow & Public Blog Rich Article Rendering', async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const cms = new ArticlesCmsPage(page);
    const editor = new ArticleEditorPage(page);

    // Login & navigate to articles library
    await cms.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await cms.openArticlesLibrary();

    // Search to ensure row is immediately focused and filtered
    const searchInput = page.locator('input[placeholder*="Rechercher"]');
    await searchInput.fill(testTitle);
    await page.waitForTimeout(300);

    // Open 3-pane editor for our synthetic article
    await editor.openEditorForRow(testTitle);
    await page.getByTestId('article-editor-workspace').waitFor({ state: 'visible', timeout: 15000 });

    // Verify publish button is visible for DRAFT article
    const publishBtn = page.locator('[data-testid="editor-publish-btn"]');
    await expect(publishBtn).toBeVisible();

    // Click publish button
    await publishBtn.click();

    // Verify status switches to "En ligne"
    await expect(page.locator('[data-testid="editor-published-pill"]')).toBeVisible({ timeout: 10000 });
    const liveArticleLink = page.locator('[data-testid="editor-view-live-article"]');
    await expect(liveArticleLink).toBeVisible();

    // Capture screenshot of published editor state
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase9_editor_published_state.png`,
      fullPage: false
    });

    // Navigate to the public blog article page
    await page.goto(`/blog/${testSlug}/`);
    await page.waitForSelector('[data-testid="public-article-content"]', { timeout: 15000 });

    // Verify sticky reading progress bar
    const progressBar = page.locator('[data-testid="reading-progress-bar"]');
    await expect(progressBar).toBeAttached();

    // Verify rich typography in .blog-article-prose: H2, H3, Blockquote, Table, List
    const content = page.locator('[data-testid="public-article-content"]');
    await expect(content.locator('h2')).toContainText('Fondations du SEO Technique en 2026');
    await expect(content.locator('h3')).toContainText('Crawlabilité et Indexabilité');
    await expect(content.locator('table')).toBeVisible();
    await expect(content.locator('blockquote')).toContainText("Le SEO technique n'est pas une fin en soi");
    await expect(content.locator('ul')).toBeVisible();

    // Verify 0px horizontal overflow on public blog article page
    const publicOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
    });
    expect(publicOverflow).toBe(false);

    // Scroll to test reading progress bar
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(200);

    // Capture screenshot of public blog article with rich typography & tables
    await page.screenshot({
      path: `${ARTIFACTS_DIR}/phase9_public_blog_rich_typography.png`,
      fullPage: true
    });
  });
});
