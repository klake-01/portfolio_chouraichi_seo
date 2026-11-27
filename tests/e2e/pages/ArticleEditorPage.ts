import { Page, expect } from '@playwright/test';

export class ArticleEditorPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async openEditorForRow(articleTitle: string) {
    const desktopRow = this.page.locator('tbody tr').filter({ hasText: articleTitle }).first();
    if (await desktopRow.isVisible({ timeout: 3000 }).catch(() => false)) {
      await desktopRow.getByTestId('article-open-editor-btn').click();
    } else {
      // Bento card or fallback
      const row = this.page.locator(`[data-testid*="article-"]`).filter({ hasText: articleTitle }).first();
      await row.waitFor({ state: 'visible', timeout: 10000 });
      await row.getByTestId('article-open-editor-btn').click();
    }
    await this.page.getByTestId('article-editor-workspace').waitFor({ state: 'visible', timeout: 15000 });
  }

  async insertStandardBlocks() {
    await this.page.getByTestId('insert-h2-btn').click();
    await this.page.getByTestId('insert-paragraph-btn').click();
    await this.page.getByTestId('insert-cta-btn').click();
    await this.page.getByTestId('insert-faq-btn').click();
  }

  async saveNow() {
    await this.page.getByTestId('editor-save-now-btn').click();
    await expect(this.page.getByTestId('editor-autosave-status')).toContainText(/Enregistré \(v\d+\)/, {
      timeout: 10000
    });
  }

  async openRevisionsTab() {
    await this.page.getByTestId('dock-tab-revisions').click();
    await this.page.getByTestId('dock-panel-revisions').waitFor({ state: 'visible' });
  }

  async openMediaLibraryTab() {
    await this.page.getByTestId('nav-cms-media').click();
    await this.page.getByTestId('cms-media-library-root').waitFor({ state: 'visible', timeout: 10000 });
  }
}
