import { Page, expect } from '@playwright/test';

export class SeoAuditsPage {
  constructor(private page: Page) {}

  async gotoSeoAudits() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible' });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId('nav-cms-seo-audits').click();
    await expect(this.page.getByTestId('seo-audits-view')).toBeVisible({ timeout: 10000 });
  }

  async gotoInternalLinking() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible' });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId('nav-cms-internal-links').click();
    await expect(this.page.getByTestId('internal-linking-view')).toBeVisible({ timeout: 10000 });
  }

  async runAudit() {
    const auditBtn = this.page.getByTestId('run-seo-audit-btn');
    await auditBtn.waitFor({ state: 'visible' });
    await expect(auditBtn).toBeEnabled({ timeout: 15000 });
    await auditBtn.click();
    await expect(this.page.getByTestId('score-a-card')).toBeVisible({ timeout: 15000 });
  }

  async expectScoreCards() {
    await expect(this.page.getByTestId('overall-score-card')).toBeVisible({ timeout: 10000 });
    await expect(this.page.getByTestId('score-a-card')).toBeVisible();
    await expect(this.page.getByTestId('score-b-card')).toBeVisible();
    await expect(this.page.getByTestId('rules-list')).toBeVisible();
  }

  async expectGraphMetrics() {
    await expect(this.page.getByTestId('total-pages-card')).toBeVisible();
    await expect(this.page.getByTestId('total-links-card')).toBeVisible();
    await expect(this.page.getByTestId('orphan-pages-card')).toBeVisible();
    await expect(this.page.getByTestId('orphan-count')).toBeVisible();
  }
}
