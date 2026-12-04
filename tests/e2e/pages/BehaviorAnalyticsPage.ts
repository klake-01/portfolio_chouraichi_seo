import { Page, expect } from '@playwright/test';

export type BehaviorTab =
  | 'overview'
  | 'pages'
  | 'sessions'
  | 'heatmaps'
  | 'funnels'
  | 'journeys'
  | 'events'
  | 'conversions';

export class BehaviorAnalyticsPage {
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

  async openBehaviorView(view: BehaviorTab) {
    const groupBtn = this.page.getByTestId('nav-group-behavior');
    await groupBtn.waitFor({ state: 'visible', timeout: 10000 });
    const expanded = await groupBtn.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await groupBtn.click();
    }
    await this.page.getByTestId(`nav-behavior-${view}`).click();
    await this.page.getByTestId('behavior-section').waitFor({ state: 'visible', timeout: 10000 });
    await this.page.getByTestId(`behavior-${view}`).waitFor({ state: 'visible', timeout: 15000 });
  }

  async setDateRange(from: string, to: string) {
    const filters = this.page.getByTestId('behavior-filters');
    await filters.getByLabel('Date de début').fill(from);
    await filters.getByLabel('Date de fin').fill(to);
  }

  async selectDevice(device: '' | 'desktop' | 'mobile' | 'tablet') {
    await this.page.getByTestId('behavior-filters').getByLabel('Appareil').selectOption(device);
  }

  async openExportModal() {
    await this.page.getByTestId('behavior-export-open').click();
    await this.page.getByTestId('behavior-export-modal').waitFor({ state: 'visible', timeout: 8000 });
  }

  async triggerExportAndWaitForDownload(opts: { scope?: 'full' | 'current_view' } = {}) {
    if (opts.scope === 'current_view') {
      await this.page.getByTestId('export-scope-current').click();
    } else if (opts.scope === 'full') {
      await this.page.getByTestId('export-scope-full').click();
    }

    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout: 30000 }),
      this.page.getByTestId('behavior-export-confirm').click()
    ]);

    await this.page.getByTestId('behavior-export-success').waitFor({ state: 'visible', timeout: 15000 });
    return download;
  }

  async closeExportModal() {
    await this.page.getByTestId('behavior-export-cancel').click();
    await this.page.getByTestId('behavior-export-modal').waitFor({ state: 'hidden', timeout: 5000 });
  }

  async expectZeroHorizontalOverflowOnMobile() {
    await this.page.setViewportSize({ width: 390, height: 844 });
    await this.page.waitForTimeout(200);
    const overflow = await this.page.evaluate(() => {
      return document.documentElement.scrollWidth - window.innerWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  }
}
