/**
 * Audit-only Playwright spec (not part of the CI suite).
 * For every public route and every project (browser x viewport) it records, as raw JSON:
 *  - console errors/warnings, uncaught page errors, failed or >=400 sub-requests
 *  - horizontal overflow, missing <title>, HTTP status
 *  - axe-core WCAG 2.x A/AA violations (Chromium projects only), plus extra UI states:
 *    cookie banner visible, mobile menu open, cookie preferences modal open.
 * Nothing is asserted: the run always "passes"; the JSON files are the evidence.
 */
import { test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.env.AUDIT_OUT || 'reports/audit-raw/p5-p6-browser';
const DIST = 'dist';

function routes(): string[] {
  const list: string[] = [];
  const walk = (dir: string, rel: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) {
        if (['assets', 'admin', 'pages_componente', 'images', 'fonts'].includes(name)) continue;
        walk(p, `${rel}${name}/`);
      } else if (name === 'index.html') list.push(rel);
    }
  };
  walk(DIST, '/');
  // /fr/* are meta-refresh stubs -> audited separately by vnu/crawl
  return list.filter((r) => !r.startsWith('/fr/')).sort();
}

const ROUTES = routes();
const slug = (r: string) => (r === '/' ? 'home' : r.replace(/^\/|\/$/g, '').replace(/\//g, '__'));

for (const route of ROUTES) {
  test(`audit ${route}`, async ({ page, browserName }, testInfo) => {
    const project = testInfo.project.name;
    const rec: Record<string, unknown> = { route, project, browserName };
    const consoleMsgs: { type: string; text: string }[] = [];
    const pageErrors: string[] = [];
    const badRequests: { url: string; status?: number; failure?: string; type: string }[] = [];

    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') consoleMsgs.push({ type: m.type(), text: m.text().slice(0, 400) });
    });
    page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 600)));
    page.on('requestfailed', (r) => badRequests.push({ url: r.url(), failure: r.failure()?.errorText, type: r.resourceType() }));
    page.on('response', (r) => {
      if (r.status() >= 400) badRequests.push({ url: r.url(), status: r.status(), type: r.request().resourceType() });
    });

    const resp = await page.goto(route, { waitUntil: 'networkidle', timeout: 45000 }).catch((e) => {
      pageErrors.push(`NAVIGATION: ${e}`);
      return null;
    });
    rec.status = resp?.status();
    await page.waitForTimeout(800);

    rec.title = await page.title();
    rec.overflowX = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > w + 1)
        .slice(0, 8)
        .map((el) => `${el.tagName.toLowerCase()}.${String((el as HTMLElement).className).slice(0, 80)}`);
      return { scrollWidth: document.documentElement.scrollWidth, clientWidth: w, offenders };
    });

    if (browserName === 'chromium') {
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
      const scan = async (state: string) => {
        const r = await new AxeBuilder({ page }).withTags(tags).analyze();
        return {
          state,
          violations: r.violations.map((v) => ({
            id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl, count: v.nodes.length,
            targets: v.nodes.slice(0, 6).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.slice(0, 300) })),
          })),
          incomplete: r.incomplete.map((v) => ({ id: v.id, count: v.nodes.length })),
        };
      };
      const axe: unknown[] = [await scan('initial (cookie banner visible)')];

      const menu = page.locator('button[aria-label="Ouvrir le menu"], button[aria-label="Open menu"]').first();
      if (await menu.isVisible().catch(() => false)) {
        await menu.click();
        await page.waitForTimeout(500);
        axe.push(await scan('mobile menu open'));
        await page.keyboard.press('Escape');
        const close = page.locator('button[aria-label="Fermer le menu"], button[aria-label="Close menu"]').first();
        if (await close.isVisible().catch(() => false)) await close.click();
      }
      const prefs = page.getByRole('button', { name: /Personnaliser|Customize|Préférences|Preferences|Paramétrer/i }).first();
      if (await prefs.isVisible().catch(() => false)) {
        await prefs.click();
        await page.waitForTimeout(500);
        axe.push(await scan('cookie preferences modal open'));
      }
      rec.axe = axe;
    }

    rec.console = consoleMsgs;
    rec.pageErrors = pageErrors;
    rec.badRequests = badRequests;

    const dir = join(OUT, project);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${slug(route)}.json`), JSON.stringify(rec, null, 2));
  });
}
