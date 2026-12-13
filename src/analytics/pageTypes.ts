import type { RouteType } from '../router/routeParser';
import type { PageType } from './events';

/** Router route → analytics page type (used for filters and SEO landing analysis). */
export function pageTypeFor(route: RouteType): PageType {
  switch (route) {
    case 'home':
      return 'home';
    case 'seo':
    case 'web-development':
      return 'hub';
    case 'pricing':
    case 'consulting-pricing':
    case 'web-dev-pricing':
      return 'pricing';
    case 'blog':
      return 'blog_hub';
    case 'blog-article':
      return 'blog_article';
    case 'book-a-call':
      return 'conversion';
    case 'privacy-policy':
    case 'cookie-policy':
    case 'terms':
    case 'legal-notice':
    case 'accessibility':
    case 'privacy-requests':
    case 'disclaimer':
      return 'legal';
    case 'admin-dashboard':
    case 'sign-invoice':
    case '404':
      return 'other';
    default:
      // local-seo, technical-seo, seo-audit, …, web-dev-* children
      return 'service';
  }
}
