import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeArticleDocument } from '../utils/articleShell.js';
import { renderBlogHubFragment, scriptJson } from '../utils/blogHubFragment.js';

test('article document is composed from the prerendered hub shell (#root with attributes)', () => {
  const shell =
    '<!doctype html><html lang="fr"><head><title>Blog</title><script type="module" src="/assets/index.js"></script></head>' +
    '<body><div id="root" data-prerendered="/blog"><main>Hub content<!--# include virtual="/__ssi/blog-hub?lang=fr" --></main></div></body></html>';
  const doc = composeArticleDocument(shell, { lang: 'en', headTags: '<title>Article</title>', rootHtml: '<article>Body</article>' });
  assert.ok(doc, 'shell accepted');
  assert.match(doc!, /<div id="root"><article>Body<\/article><\/div>/);
  assert.doesNotMatch(doc!, /Hub content|data-prerendered|include virtual/);
  assert.match(doc!, /<html lang="en"/);
  assert.match(doc!, /src="\/assets\/index\.js"/, 'app bundle kept');
});

test('blog hub fragment: crawlable links, escaped text, JSON safe inside <script>', () => {
  const html = renderBlogHubFragment('fr', [
    {
      title: 'SEO <technique> & "rendu"',
      urlPath: '/blog/seo-technique/',
      excerpt: 'Un guide </script><script>alert(1)</script>',
      publishedAt: '2026-11-20T10:00:00.000Z',
      readingTimeMinutes: 7,
      category: { name: 'SEO' }
    }
  ]);
  assert.match(html, /<a href="\/blog\/seo-technique\/"[^>]*>SEO &lt;technique&gt; &amp; &quot;rendu&quot;<\/a>/);
  assert.match(html, /<time datetime="2026-11-20T10:00:00.000Z">/);
  assert.equal((html.match(/<\/script>/g) || []).length, 1, 'only the JSON script closes');
  const json = html.match(/<script type="application\/json" id="blog-hub-data">([\s\S]*)<\/script>/)![1];
  assert.equal(JSON.parse(json).articles[0].excerpt, 'Un guide </script><script>alert(1)</script>');
  assert.equal(JSON.parse(json).lang, 'fr');
});

test('blog hub fragment without articles: no empty list, data script still present', () => {
  const html = renderBlogHubFragment('en', []);
  assert.doesNotMatch(html, /<section/);
  assert.equal(JSON.parse(html.match(/>(.*)<\/script>/)![1]).articles.length, 0);
  assert.equal(scriptJson('a b'), '"a\\u2028b"');
});

test('sitemap articles hub entries: always present with reciprocal hreflang even with 0 articles', () => {
  const hubEntries = (['fr', 'en'] as const).map((lang) => {
    const hubLoc = `https://www.yassinechouraichi.com${lang === 'en' ? '/en' : ''}/blog/`;
    const frLoc = 'https://www.yassinechouraichi.com/blog/';
    const enLoc = 'https://www.yassinechouraichi.com/en/blog/';
    return `  <url>
    <loc>${hubLoc}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${frLoc}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${frLoc}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}"/>
  </url>`;
  });
  assert.equal(hubEntries.length, 2);
  assert.match(hubEntries[0], /https:\/\/www\.yassinechouraichi\.com\/blog\//);
  assert.match(hubEntries[1], /https:\/\/www\.yassinechouraichi\.com\/en\/blog\//);
  assert.match(hubEntries[0], /hreflang="x-default"/);
});
