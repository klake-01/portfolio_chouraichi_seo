import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzePageHtml, renderPagesSitemap, sitemapDecision } from '../utils/sitemapCrawler.js';

const page = (head: string, body = '<h1>Audit SEO</h1><p>Texte.</p><a href="/seo/">Hub</a><a href="https://www.yassinechouraichi.com/en/">EN</a><a href="/uploads/x.webp">img</a><a href="/api/x">api</a>') =>
  `<!doctype html><html lang="fr"><head><title>Audit SEO au Maroc</title>${head}</head><body><div id="root">${body}</div></body></html>`;

test('reads canonical, robots, hreflang and internal links from prerendered HTML', () => {
  const r = analyzePageHtml(
    page(
      '<link rel="canonical" href="https://www.yassinechouraichi.com/seo/audit-seo/" /><meta name="robots" content="index, follow" />' +
        '<link rel="alternate" hreflang="fr" href="https://www.yassinechouraichi.com/seo/audit-seo/" /><link rel="alternate" hreflang="en" href="https://www.yassinechouraichi.com/en/seo/seo-audit/" />'
    ),
    null
  );
  assert.equal(r.canonical, 'https://www.yassinechouraichi.com/seo/audit-seo/');
  assert.equal(r.noindex, false);
  assert.deepEqual(r.alternates.map((a) => a.lang), ['fr', 'en']);
  assert.equal(r.h1, 'Audit SEO');
  assert.deepEqual(r.links, ['/seo/', '/en/'], 'internal page links only (no uploads, api)');
  assert.match(r.contentHash || '', /^[0-9a-f]{64}$/);
});

test('noindex from meta or X-Robots-Tag, and duplicate canonicals are rejected', () => {
  assert.equal(analyzePageHtml(page('<meta name="robots" content="noindex, nofollow" />'), null).noindex, true);
  assert.equal(analyzePageHtml(page(''), 'noindex').noindex, true);
  const two = analyzePageHtml(page('<link rel="canonical" href="https://a/" /><link rel="canonical" href="https://b/" />'), null);
  assert.equal(two.canonical, null);
});

test('content hash only changes when the content changes', () => {
  const a = analyzePageHtml(page('', '<h1>A</h1><p>x</p>'), null).contentHash;
  const b = analyzePageHtml(page('<meta name="x" content="y" />', '<h1>A</h1><p>x</p>'), null).contentHash;
  const c = analyzePageHtml(page('', '<h1>A</h1><p>y</p>'), null).contentHash;
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('sitemap decision: only 200 + indexable + self-canonical pages are included', () => {
  const base = { status: 200, location: null, canonical: 'https://www.yassinechouraichi.com/seo/', noindex: false };
  assert.deepEqual(sitemapDecision('/seo/', base), { inSitemap: true, note: null });
  assert.match(sitemapDecision('/web-development/pricing/', { ...base, status: 301, location: '/pricing/?service=web' }).note!, /Redirige \(301\)/);
  assert.equal(sitemapDecision('/seo/', { ...base, noindex: true }).note, 'noindex');
  assert.match(sitemapDecision('/seo', base).note!, /Canonique vers/);
  assert.match(sitemapDecision('/x/', { ...base, status: 404 }).note!, /404/);
  assert.match(sitemapDecision('/seo/', { ...base, canonical: null }).note!, /canonique/i);
});

test('pages sitemap: loc, content lastmod and hreflang alternates, XML-escaped', () => {
  const xml = renderPagesSitemap([
    {
      urlPath: '/seo/audit-seo/',
      alternates: [
        { lang: 'fr', href: 'https://www.yassinechouraichi.com/seo/audit-seo/' },
        { lang: 'en', href: 'https://www.yassinechouraichi.com/en/seo/seo-audit/' }
      ],
      contentModifiedAt: new Date('2026-11-20T10:00:00Z'),
      updatedAt: new Date('2026-11-26T10:00:00Z')
    },
    { urlPath: '/a&b/', alternates: null, contentModifiedAt: null, updatedAt: new Date('2026-11-01T00:00:00Z') }
  ]);
  assert.match(xml, /<loc>https:\/\/www.yassinechouraichi.com\/seo\/audit-seo\/<\/loc>\n    <lastmod>2026-11-20T10:00:00.000Z<\/lastmod>/);
  assert.match(xml, /<xhtml:link rel="alternate" hreflang="en" href="https:\/\/www.yassinechouraichi.com\/en\/seo\/seo-audit\/"\/>/);
  assert.match(xml, /<loc>https:\/\/www.yassinechouraichi.com\/a&amp;b\/<\/loc>/);
  assert.match(xml, /xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/);
});
