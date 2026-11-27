import { Page, expect } from '@playwright/test';

export class CrmTablesPage {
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

  async openProspectsTab() {
    await this.page.locator('aside button:has-text("Prospects")').click();
    await this.page.getByTestId('leads-view-active').waitFor({ state: 'visible' });
  }

  async openAuditsTab() {
    await this.page.locator('aside button:has-text("Audits Express")').click();
    await this.page.getByTestId('audits-view-active').waitFor({ state: 'visible' });
  }

  async switchLeadsToTrash() {
    await this.page.getByTestId('leads-view-trash').click();
  }

  async switchLeadsToActive() {
    await this.page.getByTestId('leads-view-active').click();
  }

  async switchAuditsToTrash() {
    await this.page.getByTestId('audits-view-trash').click();
  }

  async expectFaviconValid() {
    const iconHref = await this.page.locator('head link[rel="icon"]').first().getAttribute('href');
    expect(iconHref).toBe('/favicon.svg');
    const shortcutHref = await this.page.locator('head link[rel="shortcut icon"]').first().getAttribute('href');
    expect(shortcutHref).toBe('/favicon.ico');
  }
}
