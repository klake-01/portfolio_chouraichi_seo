import { Page, expect } from '@playwright/test';

export class PublicBlogPage {
  constructor(private page: Page) {}

  async gotoHub(lang: 'fr' | 'en' = 'fr') {
    const url = lang === 'en' ? '/en/blog/' : '/blog/';
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async gotoArticle(slug: string, lang: 'fr' | 'en' = 'fr') {
    const url = lang === 'en' ? `/en/blog/${slug}/` : `/blog/${slug}/`;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async verifyHubLoaded() {
    await expect(this.page.locator('h1')).toBeVisible();
    // The newest article is the featured lead story and the grid only holds the others, so on a fresh
    // database (CI) with a single published article there is no grid at all. Any article card counts.
    await expect(this.page.locator('[data-testid^="blog-card-"]').first()).toBeVisible({ timeout: 10000 });
  }

  async clickArticleCard(slug: string) {
    const card = this.page.locator(`[data-testid="blog-card-${slug}"]`);
    await expect(card).toBeVisible({ timeout: 8000 });
    await card.click();
  }

  async verifyArticleLoaded(expectedTitle: string) {
    await expect(this.page.locator('h1')).toContainText(expectedTitle);
    await expect(this.page.locator('[data-testid="public-article-content"]')).toBeVisible({ timeout: 10000 });
  }
}
