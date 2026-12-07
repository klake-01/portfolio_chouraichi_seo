/**
 * Head tags of a published article, applied on the client after the article payload is fetched.
 * The server shell already ships the right tags; this keeps client-side navigation consistent and,
 * above all, makes sure nothing in the rendered DOM contradicts the server HTML (Google indexes the
 * rendered DOM: a canonical pointing to the blog hub made every article an "alternate page").
 */
import { updateMetaTag } from './routeMeta';

export interface ArticleHeadData {
  title: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl: string;
  language: 'fr' | 'en' | string;
  robotsDirective?: string | null;
  siblingTranslation?: { language: string; canonicalUrl: string } | null;
}

export function applyArticleHeadMeta(data: ArticleHeadData) {
  if (typeof document === 'undefined') return;

  const title = `${data.seoTitle || data.title} | Yassine Chouraichi`;
  document.title = title;
  document.documentElement.lang = data.language === 'en' ? 'en' : 'fr';

  if (data.metaDescription) {
    updateMetaTag('meta[name="description"]', 'content', data.metaDescription);
    updateMetaTag('meta[property="og:description"]', 'content', data.metaDescription);
    updateMetaTag('meta[name="twitter:description"]', 'content', data.metaDescription);
  }
  updateMetaTag('meta[property="og:title"]', 'content', title);
  updateMetaTag('meta[name="twitter:title"]', 'content', title);

  // Self-referencing canonical (never the blog hub).
  updateMetaTag('link[rel="canonical"]', 'href', data.canonicalUrl);
  updateMetaTag('meta[property="og:url"]', 'content', data.canonicalUrl);
  updateMetaTag('meta[property="og:locale"]', 'content', data.language === 'en' ? 'en_US' : 'fr_FR');

  // Robots follows the article, not a blanket "index, follow".
  const directive = (data.robotsDirective || '').trim();
  updateMetaTag('meta[name="robots"]', 'content', directive || 'index, follow, max-image-preview:large');

  // Reciprocal hreflang: self + sibling translation (+ x-default = French version).
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  const alternates: Array<[string, string]> = [[data.language === 'en' ? 'en' : 'fr', data.canonicalUrl]];
  if (data.siblingTranslation?.canonicalUrl) {
    alternates.push([data.siblingTranslation.language === 'en' ? 'en' : 'fr', data.siblingTranslation.canonicalUrl]);
  }
  const frHref = alternates.find(([l]) => l === 'fr')?.[1] || data.canonicalUrl;
  alternates.push(['x-default', frHref]);
  for (const [hreflang, href] of alternates) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    document.head.appendChild(link);
  }
}
