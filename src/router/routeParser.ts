/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../data/portfolioData';
export type { Language };

export type RouteType =
  | 'home'
  | 'web-development'
  | 'web-dev-custom'
  | 'web-dev-ecommerce'
  | 'web-dev-web-applications'
  | 'web-dev-mobile-apps'
  | 'web-dev-wordpress'
  | 'web-dev-ux-ui-design'
  | 'web-dev-maintenance-performance'
  | 'web-dev-website-redesign'
  | 'web-dev-pricing'
  | 'seo'
  | 'local-seo'
  | 'technical-seo'
  | 'seo-audit'
  | 'ecommerce-seo'
  | 'international-seo'
  | 'keyword-research-content'
  | 'geo-ai-search'
  | 'seo-maroc'
  | 'consulting-pricing'
  | 'pricing'
  | 'book-a-call'
  | 'blog'
  | 'blog-article'
  | 'privacy-policy'
  | 'cookie-policy'
  | 'terms'
  | 'legal-notice'
  | 'accessibility'
  | 'privacy-requests'
  | 'disclaimer'
  | 'admin-dashboard'
  | 'sign-invoice'
  | '404';

export interface RouteInfo {
  route: RouteType;
  lang: Language;
  slug?: string;
}

export function parseRoute(): RouteInfo {
  if (typeof window === 'undefined') {
    return { route: 'home', lang: 'fr' };
  }

  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const isEn = rawPath.startsWith('/en');
  const lang: Language = isEn ? 'en' : 'fr';

  // Normalize path without language prefix for routing
  let normalized = rawPath;
  if (normalized.startsWith('/en')) {
    normalized = normalized.substring(3) || '/';
  } else if (normalized.startsWith('/fr')) {
    normalized = normalized.substring(3) || '/';
  }

  if (normalized === '/' || normalized === '') {
    return { route: 'home', lang };
  }
  if (normalized === '/web-development' || normalized === '/creation-site-web') {
    return { route: 'web-development', lang };
  }
  if (
    normalized === '/web-development/custom-development' ||
    normalized === '/web-development/sur-mesure' ||
    normalized === '/web-development/custom' ||
    normalized === '/custom-development'
  ) {
    return { route: 'web-dev-custom', lang };
  }
  if (
    normalized === '/web-development/ecommerce' ||
    normalized === '/web-development/e-commerce' ||
    normalized === '/web-development/creation-site-ecommerce' ||
    normalized === '/ecommerce'
  ) {
    return { route: 'web-dev-ecommerce', lang };
  }
  if (
    normalized === '/web-development/web-applications' ||
    normalized === '/web-development/applications-web' ||
    normalized === '/web-development/application-web' ||
    normalized === '/web-applications'
  ) {
    return { route: 'web-dev-web-applications', lang };
  }
  if (
    normalized === '/web-development/mobile-apps' ||
    normalized === '/web-development/applications-mobiles' ||
    normalized === '/web-development/application-mobile' ||
    normalized === '/mobile-apps'
  ) {
    return { route: 'web-dev-mobile-apps', lang };
  }
  if (
    normalized === '/web-development/wordpress' ||
    normalized === '/web-development/developpement-wordpress' ||
    normalized === '/wordpress'
  ) {
    return { route: 'web-dev-wordpress', lang };
  }
  if (
    normalized === '/web-development/ux-ui-design' ||
    normalized === '/web-development/ux-ui' ||
    normalized === '/ux-ui-design' ||
    normalized === '/web-development/design'
  ) {
    return { route: 'web-dev-ux-ui-design', lang };
  }
  if (
    normalized === '/web-development/maintenance-performance' ||
    normalized === '/web-development/maintenance-web' ||
    normalized === '/web-development/maintenance' ||
    normalized === '/maintenance-performance'
  ) {
    return { route: 'web-dev-maintenance-performance', lang };
  }
  if (
    normalized === '/web-development/website-redesign' ||
    normalized === '/web-development/refonte-site-web' ||
    normalized === '/web-development/refonte' ||
    normalized === '/web-development/redesign' ||
    normalized === '/website-redesign'
  ) {
    return { route: 'web-dev-website-redesign', lang };
  }
  if (
    normalized === '/web-development/pricing' ||
    normalized === '/web-development/tarifs'
  ) {
    if (typeof window !== 'undefined' && !window.location?.hash?.includes('web')) {
      const target = lang === 'en' ? '/en/pricing/#web' : '/pricing/#web';
      window.history.replaceState(null, '', target);
    }
    return { route: 'pricing', lang };
  }
  if (normalized === '/seo') {
    return { route: 'seo', lang };
  }
  if (
    normalized === '/seo/referencement-local' ||
    normalized === '/seo/local-seo' ||
    normalized === '/local-seo' ||
    normalized === '/referencement-local'
  ) {
    return { route: 'local-seo', lang };
  }
  if (
    normalized === '/seo/referencement-technique' ||
    normalized === '/seo/technical-seo' ||
    normalized === '/technical-seo' ||
    normalized === '/referencement-technique'
  ) {
    return { route: 'technical-seo', lang };
  }
  if (
    normalized === '/seo/audit-seo' ||
    normalized === '/seo/seo-audit' ||
    normalized === '/audit-seo' ||
    normalized === '/seo-audit'
  ) {
    return { route: 'seo-audit', lang };
  }
  if (
    normalized === '/seo/seo-ecommerce' ||
    normalized === '/seo/ecommerce-seo' ||
    normalized === '/ecommerce-seo'
  ) {
    return { route: 'ecommerce-seo', lang };
  }
  if (
    normalized === '/seo/seo-international' ||
    normalized === '/seo/international-seo' ||
    normalized === '/international-seo'
  ) {
    return { route: 'international-seo', lang };
  }
  if (
    normalized === '/seo/recherche-mots-cles-contenu' ||
    normalized === '/seo/keyword-research-content' ||
    normalized === '/keyword-research-content' ||
    normalized === '/seo/mots-cles' ||
    normalized === '/mots-cles'
  ) {
    return { route: 'keyword-research-content', lang };
  }
  if (
    normalized === '/seo/geo-recherche-ia' ||
    normalized === '/seo/geo-ai-search' ||
    normalized === '/geo-ai-search' ||
    normalized === '/seo/ai-search' ||
    normalized === '/ai-search'
  ) {
    return { route: 'geo-ai-search', lang };
  }
  if (
    normalized === '/seo/seo-maroc' ||
    normalized === '/seo/seo-morocco' ||
    normalized === '/seo-maroc' ||
    normalized === '/seo-morocco' ||
    normalized === '/referencement-maroc' ||
    normalized === '/seo/referencement-maroc'
  ) {
    return { route: 'seo-maroc', lang };
  }
  if (
    normalized === '/seo/tarifs-consultant-seo' ||
    normalized === '/seo/consulting-pricing' ||
    normalized === '/consulting-pricing' ||
    normalized === '/tarifs-seo' ||
    normalized === '/seo/tarifs-seo'
  ) {
    return { route: 'consulting-pricing', lang };
  }
  if (normalized === '/pricing' || normalized === '/tarifs' || normalized === '/prices') {
    return { route: 'pricing', lang };
  }
  if (normalized === '/book-a-call' || normalized === '/reserver' || normalized === '/rendez-vous') {
    return { route: 'book-a-call', lang };
  }
  if (normalized === '/blog') {
    return { route: 'blog', lang };
  }
  if (normalized.startsWith('/blog/')) {
    const slug = normalized.replace(/^\/blog\//, '').replace(/\/+$/, '');
    if (slug) {
      return { route: 'blog-article', lang, slug };
    }
    return { route: 'blog', lang };
  }
  if (normalized === '/privacy-policy') {
    return { route: 'privacy-policy', lang };
  }
  if (normalized === '/cookie-policy') {
    return { route: 'cookie-policy', lang };
  }
  if (
    normalized === '/terms-and-conditions' ||
    normalized === '/terms' ||
    normalized === '/conditions-generales'
  ) {
    return { route: 'terms', lang };
  }
  if (normalized === '/legal-notice' || normalized === '/mentions-legales') {
    return { route: 'legal-notice', lang };
  }
  if (normalized === '/accessibility' || normalized === '/accessibilite') {
    return { route: 'accessibility', lang };
  }
  if (normalized === '/privacy-requests' || normalized === '/exercice-des-droits') {
    return { route: 'privacy-requests', lang };
  }
  if (normalized === '/disclaimer' || normalized === '/avertissement') {
    return { route: 'disclaimer', lang };
  }
  if (normalized === '/my-admin-portfolio-dashboard') {
    return { route: 'admin-dashboard', lang };
  }
  if (normalized.startsWith('/sign-invoice/')) {
    const token = normalized.replace(/^\/sign-invoice\//, '').replace(/\/+$/, '');
    if (token) {
      return { route: 'sign-invoice', lang, slug: token };
    }
  }

  return { route: '404', lang };
}

export function getTargetLangUrl(currentRoute: RouteType, newLang: Language): string {
  if (currentRoute === 'web-development') {
    return newLang === 'en' ? '/en/web-development/' : '/web-development/';
  }
  if (currentRoute === 'web-dev-custom') {
    return newLang === 'en'
      ? '/en/web-development/custom-development/'
      : '/web-development/custom-development/';
  }
  if (currentRoute === 'web-dev-ecommerce') {
    return newLang === 'en'
      ? '/en/web-development/ecommerce/'
      : '/web-development/ecommerce/';
  }
  if (currentRoute === 'web-dev-web-applications') {
    return newLang === 'en'
      ? '/en/web-development/web-applications/'
      : '/web-development/web-applications/';
  }
  if (currentRoute === 'web-dev-mobile-apps') {
    return newLang === 'en'
      ? '/en/web-development/mobile-apps/'
      : '/web-development/mobile-apps/';
  }
  if (currentRoute === 'web-dev-wordpress') {
    return newLang === 'en'
      ? '/en/web-development/wordpress/'
      : '/web-development/wordpress/';
  }
  if (currentRoute === 'web-dev-ux-ui-design') {
    return newLang === 'en'
      ? '/en/web-development/ux-ui-design/'
      : '/web-development/ux-ui-design/';
  }
  if (currentRoute === 'web-dev-maintenance-performance') {
    return newLang === 'en'
      ? '/en/web-development/maintenance-performance/'
      : '/web-development/maintenance-performance/';
  }
  if (currentRoute === 'web-dev-website-redesign') {
    return newLang === 'en'
      ? '/en/web-development/website-redesign/'
      : '/web-development/website-redesign/';
  }
  if (currentRoute === 'web-dev-pricing') {
    return newLang === 'en'
      ? '/en/pricing/#web'
      : '/pricing/#web';
  }
  if (currentRoute === 'seo') {
    return newLang === 'en' ? '/en/seo/' : '/seo/';
  }
  if (currentRoute === 'local-seo') {
    return newLang === 'en' ? '/en/seo/local-seo/' : '/seo/referencement-local/';
  }
  if (currentRoute === 'technical-seo') {
    return newLang === 'en' ? '/en/seo/technical-seo/' : '/seo/referencement-technique/';
  }
  if (currentRoute === 'seo-audit') {
    return newLang === 'en' ? '/en/seo/seo-audit/' : '/seo/audit-seo/';
  }
  if (currentRoute === 'ecommerce-seo') {
    return newLang === 'en' ? '/en/seo/ecommerce-seo/' : '/seo/seo-ecommerce/';
  }
  if (currentRoute === 'international-seo') {
    return newLang === 'en' ? '/en/seo/international-seo/' : '/seo/seo-international/';
  }
  if (currentRoute === 'keyword-research-content') {
    return newLang === 'en'
      ? '/en/seo/keyword-research-content/'
      : '/seo/recherche-mots-cles-contenu/';
  }
  if (currentRoute === 'geo-ai-search') {
    return newLang === 'en' ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/';
  }
  if (currentRoute === 'seo-maroc') {
    return newLang === 'en' ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/';
  }
  if (currentRoute === 'consulting-pricing') {
    return newLang === 'en' ? '/en/seo/consulting-pricing/' : '/seo/tarifs-consultant-seo/';
  }
  if (currentRoute === 'pricing') {
    return newLang === 'en' ? '/en/pricing/' : '/pricing/';
  }
  if (currentRoute === 'book-a-call') {
    return newLang === 'en' ? '/en/book-a-call/' : '/book-a-call/';
  }
  if (currentRoute === 'blog') {
    return newLang === 'en' ? '/en/blog/' : '/blog/';
  }
  if (currentRoute === 'blog-article') {
    return newLang === 'en' ? '/en/blog/' : '/blog/';
  }
  if (currentRoute === 'privacy-policy') {
    return newLang === 'en' ? '/en/privacy-policy/' : '/privacy-policy/';
  }
  if (currentRoute === 'cookie-policy') {
    return newLang === 'en' ? '/en/cookie-policy/' : '/cookie-policy/';
  }
  if (currentRoute === 'terms') {
    return newLang === 'en' ? '/en/terms-and-conditions/' : '/terms-and-conditions/';
  }
  if (currentRoute === 'legal-notice') {
    return newLang === 'en' ? '/en/legal-notice/' : '/legal-notice/';
  }
  if (currentRoute === 'accessibility') {
    return newLang === 'en' ? '/en/accessibility/' : '/accessibility/';
  }
  if (currentRoute === 'privacy-requests') {
    return newLang === 'en' ? '/en/privacy-requests/' : '/privacy-requests/';
  }
  if (currentRoute === 'disclaimer') {
    return newLang === 'en' ? '/en/disclaimer/' : '/disclaimer/';
  }
  if (currentRoute === 'admin-dashboard') {
    return '/my-admin-portfolio-dashboard';
  }
  if (currentRoute === 'sign-invoice') {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  }

  const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
  if (newLang === 'en') {
    return hash ? `/en/${hash}` : '/en/';
  }
  return hash ? `/${hash}` : '/';
}
