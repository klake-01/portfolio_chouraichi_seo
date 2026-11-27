import { Page, expect, Locator } from '@playwright/test';

export class KeywordManagerPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async openKeywordsTab() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible' });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId('nav-cms-keywords').click();
    await this.page.getByTestId('cms-keywords-root').waitFor({ state: 'visible', timeout: 10000 });
    await this.openSection('keywords');
  }

  /** Workspace sections: issues (diagnostic), clusters, keywords (vault table), inventory. */
  async openSection(section: 'issues' | 'clusters' | 'keywords' | 'inventory') {
    await this.page.getByTestId(`keywords-tab-${section}`).click();
  }

  async upsertKeyword(opts: {
    keywordText: string;
    language?: 'fr' | 'en';
    country?: string;
    volume: number;
    kd: number;
  }) {
    await this.page.getByTestId('new-keyword-btn').click();
    await this.page.getByTestId('keyword-form-modal').waitFor({ state: 'visible' });

    await this.page.getByTestId('keyword-text-input').fill(opts.keywordText);
    if (opts.language) {
      await this.page.getByTestId('keyword-language-select').selectOption(opts.language);
    }
    if (opts.country) {
      await this.page.getByTestId('keyword-country-select').selectOption(opts.country);
    }
    await this.page.getByTestId('keyword-volume-input').fill(String(opts.volume));
    await this.page.getByTestId('keyword-kd-input').fill(String(opts.kd));

    await this.page.getByTestId('keyword-submit-btn').click();
    await this.page.getByTestId('keyword-form-modal').waitFor({ state: 'hidden', timeout: 10000 });
  }

  rowByNormalized(normKeyword: string): Locator {
    return this.page.locator(`tbody tr[data-testid^="keyword-row-"][data-normalized="${normKeyword}"]`).first();
  }

  async assignKeywordToArticle(normKeyword: string, articleTitle: string, targetType: 'PRIMARY' | 'SECONDARY' | 'SEMANTIC' | 'SUPPORTING_QUESTION') {
    const row = this.rowByNormalized(normKeyword);
    await row.waitFor({ state: 'visible' });
    await row.locator('[data-testid^="keyword-assign-btn-"]').click();
    await this.page.getByTestId('assign-keyword-modal').waitFor({ state: 'visible' });

    const select = this.page.getByTestId('assign-article-select');
    const optionValue = await select.locator('option', { hasText: articleTitle }).first().getAttribute('value');
    expect(optionValue).toBeTruthy();
    await select.selectOption(optionValue!);
    await this.page.getByTestId('assign-target-type-select').selectOption(targetType);

    await this.page.getByTestId('assign-keyword-submit-btn').click();
    await this.page.getByTestId('assign-keyword-modal').waitFor({ state: 'hidden', timeout: 10000 });
  }
}
