import { test, expect } from '@playwright/test';

/**
 * Rendered-DOM SEO guard. Google indexes the DOM AFTER JavaScript ran, so every indexable URL
 * must tell the same story in the raw HTML and in the hydrated DOM: self canonical, matching
 * og:url, indexable robots, one H1 and hreflang that never contradicts the server.
 * (A client-side canonical pointing to the blog hub once made every article an "alternate page".)
 */
const BASE_URL = (process.env.E2E_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const PROD_ORIGIN = 'https://www.yassinechouraichi.com';
const GOOGLEBOT_UA =
  'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/131.0.0.0 Safari/537.36';

const locs = (xml: string) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const toPath = (u: string) => {
  const url = new URL(u);
  return `${url.pathname}${url.search}`;
};

const headFromHtml = (html: string) => {
  const grab = (re: RegExp) => html.match(re)?.[1]?.trim() ?? null;
  return {
    canonical: grab(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i),
    robots: grab(/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']*)["']/i),
    title: grab(/<title[^>]*>([^<]*)<\/title>/i),
  };
};

test.describe('Rendered DOM SEO invariants (raw HTML vs hydrated DOM)', () => {
  test('every sitemap URL keeps a self canonical, indexable robots, one H1 and coherent hreflang after hydration', async ({
    browser,
    request,
  }) => {
    test.setTimeout(15 * 60 * 1000);

    const index = await (await request.get(`${BASE_URL}/sitemap.xml`)).text();
    const urls = new Set<string>();
    for (const child of locs(index)) {
      const res = await request.get(`${BASE_URL}${toPath(child)}`);
      expect(res.status(), `child sitemap ${child}`).toBe(200);
      locs(await res.text()).forEach((u) => urls.add(u));
    }
    expect(urls.size).toBeGreaterThan(40);
    const sitemapSet = new Set([...urls].map((u) => u.replace(/\/+$/, '/')));

    const context = await browser.newContext({ userAgent: GOOGLEBOT_UA, viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    const problems: string[] = [];

    for (const loc of urls) {
      const expected = loc;
      const path = toPath(loc);
      const rawRes = await request.get(`${BASE_URL}${path}`, { headers: { 'User-Agent': GOOGLEBOT_UA } });
      const raw = headFromHtml(await rawRes.text());

      await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' });
      // Article pages fill their head after an API call: wait until it settled.
      await page.waitForTimeout(path.includes('/blog/') && !/\/blog\/$/.test(path) ? 1500 : 300);

      const dom = await page.evaluate(() => {
        const ldScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
        const graphNodes = ldScripts.flatMap((el) => {
          try {
            const parsed = JSON.parse(el.textContent || '{}');
            return Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
          } catch {
            return [];
          }
        });
        return {
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
          ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? null,
          ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? null,
          robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null,
          title: document.title,
          h1: document.querySelectorAll('h1').length,
          hasPrimaryImage: graphNodes.some((n: any) => n && n['@type'] === 'ImageObject' && n.representativeOfPage === true),
          hasPrimaryImageOfPage: graphNodes.some((n: any) => n && Boolean(n.primaryImageOfPage)),
          hreflang: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
            (el) => `${el.getAttribute('hreflang')}|${el.getAttribute('href')}`
          ),
        };
      });

      if (raw.canonical !== expected) problems.push(`${path}: raw canonical ${raw.canonical} != ${expected}`);
      if (dom.canonical !== expected) problems.push(`${path}: rendered canonical ${dom.canonical} != ${expected}`);
      if (dom.ogUrl && dom.ogUrl !== expected) problems.push(`${path}: rendered og:url ${dom.ogUrl} != ${expected}`);
      if (/noindex|none/i.test(dom.robots || '')) problems.push(`${path}: rendered robots "${dom.robots}" on a sitemap URL`);
      if (!/max-image-preview:large/i.test(dom.robots || '')) problems.push(`${path}: rendered robots "${dom.robots}" missing max-image-preview:large`);
      if (!dom.ogImage || !dom.ogImage.startsWith(PROD_ORIGIN)) problems.push(`${path}: missing or relative og:image "${dom.ogImage}"`);
      if (!dom.hasPrimaryImage || !dom.hasPrimaryImageOfPage) problems.push(`${path}: missing ImageObject/primaryImageOfPage in rendered JSON-LD`);
      if (!dom.title) problems.push(`${path}: empty rendered title`);
      if (raw.title && dom.title && raw.title !== dom.title && /\/blog\/[^/]+\/$/.test(path)) {
        problems.push(`${path}: rendered title "${dom.title}" differs from server title "${raw.title}"`);
      }
      if (dom.h1 !== 1) problems.push(`${path}: ${dom.h1} H1 in the rendered DOM`);

      for (const entry of dom.hreflang) {
        const href = entry.split('|')[1];
        if (!href.startsWith(PROD_ORIGIN)) problems.push(`${path}: hreflang target ${href} is not on the production origin`);
        else if (!sitemapSet.has(href.replace(/\/+$/, '/'))) problems.push(`${path}: hreflang target ${href} is not in the sitemap`);
      }
    }

    await context.close();
    expect(problems, problems.join('\n')).toEqual([]);
  });
});
