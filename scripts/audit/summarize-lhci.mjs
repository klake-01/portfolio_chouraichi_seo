// Summarize LHCI filesystem uploads (one representative run per URL).
// Usage: node scripts/audit/summarize-lhci.mjs reports/audit-raw/p4-lhci-mobile
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const files = readdirSync(dir).filter((f) => f.endsWith('.report.json'));
const failing = new Map();
const rows = [];
for (const f of files) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const a = r.audits;
  const n = (id) => a[id]?.numericValue;
  const lcpEl = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet
    || a['largest-contentful-paint-element']?.details?.items?.[0]?.node?.snippet || '';
  rows.push({
    url: r.finalDisplayedUrl || r.finalUrl,
    perf: Math.round(r.categories.performance.score * 100),
    a11y: Math.round(r.categories.accessibility.score * 100),
    bp: Math.round(r.categories['best-practices'].score * 100),
    seo: Math.round(r.categories.seo.score * 100),
    fcp: Math.round(n('first-contentful-paint')), lcp: Math.round(n('largest-contentful-paint')),
    tbt: Math.round(n('total-blocking-time')), cls: +(n('cumulative-layout-shift') ?? 0).toFixed(3),
    si: Math.round(n('speed-index')), ttfb: Math.round(n('server-response-time') ?? 0),
    bytes: Math.round((n('total-byte-weight') ?? 0) / 1024), lcpEl: lcpEl.slice(0, 140),
  });
  for (const [catId, cat] of Object.entries(r.categories)) {
    for (const ref of cat.auditRefs) {
      const au = a[ref.id];
      if (!au || au.score === null || au.score >= 0.9 || au.scoreDisplayMode === 'informative' || au.scoreDisplayMode === 'notApplicable' || au.scoreDisplayMode === 'manual') continue;
      const k = `${catId} | ${ref.id} — ${au.title}`;
      const g = failing.get(k) || { urls: [], disp: [] };
      g.urls.push((r.finalDisplayedUrl || '').replace('https://www.yassinechouraichi.com', ''));
      if (au.displayValue) g.disp.push(au.displayValue);
      failing.set(k, g);
    }
  }
}
console.log('url | perf a11y bp seo | FCP LCP TBT CLS SI TTFB(ms) | KB | LCP element');
for (const r of rows.sort((x, y) => x.url.localeCompare(y.url)))
  console.log(`${r.url.replace('https://www.yassinechouraichi.com', '')} | ${r.perf} ${r.a11y} ${r.bp} ${r.seo} | ${r.fcp} ${r.lcp} ${r.tbt} ${r.cls} ${r.si} ${r.ttfb} | ${r.bytes} | ${r.lcpEl}`);
console.log('\nAUDITS SCORING < 0.9 (category | audit — title : pages [display values])');
for (const [k, g] of [...failing].sort((a, b) => b[1].urls.length - a[1].urls.length))
  console.log(`${g.urls.length}/${rows.length}  ${k}  [${[...new Set(g.disp)].slice(0, 3).join(' ; ')}]\n      ${g.urls.join(' ')}`);
