// Prints axe details (failure summary + HTML) for selected rules on one URL.
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const url = process.argv[2] || 'http://127.0.0.1:3000/';
const rules = (process.argv[3] || 'label-content-name-mismatch,color-contrast').split(',');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: Number(process.env.VW || 1440), height: Number(process.env.VH || 900) } });
const page = await context.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const r = await new AxeBuilder({ page }).withRules(rules).analyze();
for (const v of r.violations) {
  for (const n of v.nodes) {
    console.log(`== ${v.id} ${n.target.join(' ')}\n   ${n.failureSummary?.replace(/\s+/g, ' ')}\n   HTML: ${n.html.slice(0, 400)}`);
  }
}
const wa = await page.evaluate(() => {
  const b = document.querySelector('[data-wa-trigger]');
  return b ? { label: b.getAttribute('aria-label'), text: b.innerText } : null;
});
console.log('WA', JSON.stringify(wa));
await browser.close();
