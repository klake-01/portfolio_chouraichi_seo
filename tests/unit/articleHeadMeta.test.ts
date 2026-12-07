// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { updateClientMeta } from '../../src/router/routeMeta';
import { applyArticleHeadMeta } from '../../src/router/articleMeta';

const ARTICLE_URL = 'https://www.yassinechouraichi.com/blog/delai-resultats-seo/';

const seedServerHead = () => {
  document.head.innerHTML = `
    <title>Délai SEO | Yassine Chouraichi</title>
    <meta name="description" content="server description" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${ARTICLE_URL}" />
    <meta property="og:url" content="${ARTICLE_URL}" />
    <link rel="alternate" hreflang="fr" href="${ARTICLE_URL}" />
  `;
};

const attr = (selector: string, name: string) => document.head.querySelector(selector)?.getAttribute(name);

describe('article head metadata', () => {
  beforeEach(seedServerHead);

  it('updateClientMeta never rewrites the head of a blog article', () => {
    updateClientMeta('blog-article', 'fr');
    expect(attr('link[rel="canonical"]', 'href')).toBe(ARTICLE_URL);
    expect(attr('meta[property="og:url"]', 'content')).toBe(ARTICLE_URL);
    expect(attr('meta[name="description"]', 'content')).toBe('server description');
    expect(document.title).toBe('Délai SEO | Yassine Chouraichi');
  });

  it('updateClientMeta still sets the canonical of the blog hub itself', () => {
    updateClientMeta('blog', 'fr');
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://www.yassinechouraichi.com/blog/');
  });

  it('applyArticleHeadMeta sets a self canonical, the article robots and reciprocal hreflang', () => {
    applyArticleHeadMeta({
      title: 'Délai des résultats SEO',
      seoTitle: 'Délai résultats SEO',
      metaDescription: 'Combien de temps pour voir des résultats ?',
      canonicalUrl: ARTICLE_URL,
      language: 'fr',
      robotsDirective: 'noindex, follow',
      siblingTranslation: { language: 'en', canonicalUrl: 'https://www.yassinechouraichi.com/en/blog/seo-results-timeline/' }
    });
    expect(attr('link[rel="canonical"]', 'href')).toBe(ARTICLE_URL);
    expect(attr('meta[property="og:url"]', 'content')).toBe(ARTICLE_URL);
    expect(attr('meta[name="robots"]', 'content')).toBe('noindex, follow');
    expect(document.title).toBe('Délai résultats SEO | Yassine Chouraichi');
    const alternates = Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).map(
      (el) => `${el.getAttribute('hreflang')}=${el.getAttribute('href')}`
    );
    expect(alternates).toEqual([
      `fr=${ARTICLE_URL}`,
      'en=https://www.yassinechouraichi.com/en/blog/seo-results-timeline/',
      `x-default=${ARTICLE_URL}`
    ]);
  });

  it('keeps a default indexable robots value when the article has no directive', () => {
    applyArticleHeadMeta({ title: 'T', canonicalUrl: ARTICLE_URL, language: 'fr' });
    expect(attr('meta[name="robots"]', 'content')).toBe('index, follow, max-image-preview:large');
  });
});
