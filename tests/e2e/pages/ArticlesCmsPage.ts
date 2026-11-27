import { Page, expect, Locator } from '@playwright/test';

export class ArticlesCmsPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async gotoAdminAndLogin(email: string, password: string) {
    await this.page.goto('/my-admin-portfolio-dashboard', { waitUntil: 'networkidle' });
    const emailInput = this.page.locator('input[type="email"]');
    if (await emailInput.isVisible()) {
      await emailInput.fill(email);
      await this.page.locator('input[type="password"]').fill(password);
      await this.page.locator('button[type="submit"]').click();
      await this.page.locator('aside').waitFor({ state: 'visible', timeout: 10000 });
    }
  }

  async openContentOverview() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible' });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId('nav-cms-overview').click();
    await this.page.getByTestId('cms-overview-root').waitFor({ state: 'visible', timeout: 10000 });
  }

  async openArticlesLibrary() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible' });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId('nav-cms-articles').click();
    await this.page.getByTestId('cms-articles-library-root').waitFor({ state: 'visible', timeout: 10000 });
  }

  async createArticle(opts: { title: string; slug?: string; language?: 'fr' | 'en'; status?: string }) {
    await this.page.getByTestId('new-article-btn').click();
    await this.page.getByTestId('article-form-modal').waitFor({ state: 'visible' });

    if (opts.language) {
      await this.page.getByTestId('article-language-select').selectOption(opts.language);
    }
    await this.page.getByTestId('article-title-input').fill(opts.title);
    if (opts.slug) {
      await this.page.getByTestId('article-slug-input').fill(opts.slug);
    }
    if (opts.status) {
      await this.page.getByTestId('article-status-select').selectOption(opts.status);
    }

    await this.page.getByTestId('article-submit-btn').click();
    await this.page.getByTestId('article-form-modal').waitFor({ state: 'hidden', timeout: 10000 });

    // Creation now hands off straight to the editor; return to the library for list-based assertions.
    const editor = this.page.getByTestId('article-editor-workspace');
    await editor.waitFor({ state: 'visible', timeout: 15000 });
    await this.page.getByTestId('editor-back-btn').click();
    await this.page.getByTestId('cms-articles-library-root').waitFor({ state: 'visible', timeout: 10000 });
  }

  rowByTitle(title: string): Locator {
    const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page
      .locator('tbody tr')
      .filter({
        has: this.page.locator('span.font-bold', { hasText: new RegExp(`^${escaped}$`) })
      })
      .first();
  }

  async createTranslationForRow(sourceTitle: string, targetTitle: string, targetSlug?: string) {
    const row = this.rowByTitle(sourceTitle);
    await row.waitFor({ state: 'visible' });
    await row.getByTestId('article-row-menu-btn').click();
    await this.page.getByTestId('create-translation-btn').click();
    await this.page.getByTestId('translation-modal').waitFor({ state: 'visible' });

    await this.page.getByTestId('translation-title-input').fill(targetTitle);
    if (targetSlug) {
      await this.page.getByTestId('translation-slug-input').fill(targetSlug);
    }
    await this.page.getByTestId('translation-submit-btn').click();
    await this.page.getByTestId('translation-modal').waitFor({ state: 'hidden', timeout: 10000 });
  }

  async duplicateRow(title: string) {
    const row = this.rowByTitle(title);
    await row.getByTestId('article-row-menu-btn').click();
    await this.page.getByTestId('article-duplicate-btn').click();
  }

  async softDeleteRow(title: string) {
    const row = this.rowByTitle(title);
    await row.getByTestId('article-delete-btn').click();
    await expect(row).toHaveCount(0);
  }

  async switchToTrash() {
    await this.page.getByTestId('articles-view-trash').click();
  }

  async switchToActive() {
    await this.page.getByTestId('articles-view-active').click();
  }

  async restoreRowFromTrash(title: string) {
    const row = this.rowByTitle(title);
    await row.waitFor({ state: 'visible' });
    await row.getByTestId('article-restore-btn').click();
    await expect(row).toHaveCount(0);
  }

  async selectAllAndBulkPurgeTrash() {
    await this.page.getByTestId('articles-select-all').click();
    await this.page.getByTestId('bulk-action-toolbar').waitFor({ state: 'visible' });
    await this.page.getByTestId('bulk-purge-btn').click();
    await this.page.getByTestId('confirm-delete-modal').waitFor({ state: 'visible' });
    await this.page.getByTestId('confirm-delete-submit-btn').click();
    await this.page.getByTestId('confirm-delete-modal').waitFor({ state: 'hidden', timeout: 10000 });
  }

  async expectZeroHorizontalOverflowOnMobile() {
    await this.page.setViewportSize({ width: 390, height: 844 });
    const overflow = await this.page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  }
}
