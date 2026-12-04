import { Page } from '@playwright/test';

export class GscAdminPage {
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
      await this.page.locator('aside').waitFor({ state: 'visible', timeout: 15000 });
    }
  }

  async openSettingsGsc() {
    await this.page.getByTestId('nav-settings').click();
    const panel = this.page.getByTestId('gsc-settings-panel');
    await panel.waitFor({ state: 'visible', timeout: 15000 });
    await panel.scrollIntoViewIfNeeded();
  }

  async ensureCmsGroupExpanded() {
    const groupBtn = this.page.getByTestId('nav-group-articles-content');
    await groupBtn.waitFor({ state: 'visible', timeout: 10000 });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
  }

  async openCmsSearchConsole() {
    await this.ensureCmsGroupExpanded();
    await this.page.getByTestId('nav-cms-gsc').click();
    await this.page.getByTestId('gsc-search-console-view').waitFor({ state: 'visible', timeout: 15000 });
  }

  async openCmsKeywords() {
    await this.ensureCmsGroupExpanded();
    await this.page.getByTestId('nav-cms-keywords').click();
    await this.page.getByTestId('keyword-data-sources').waitFor({ state: 'visible', timeout: 15000 });
  }
}
