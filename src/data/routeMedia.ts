/**
 * Single source of truth for per-route SERP / OpenGraph / Twitter / Schema.org media.
 *
 * Shared across:
 *  - scripts/seoPlugin.ts (build-time SSG <head> meta & JSON-LD @graph)
 *  - src/router/routeMeta.ts (runtime SPA navigation <head> meta)
 *  - src/data/schemas/routeSchemas.ts (runtime SPA JSON-LD @graph)
 *  - scripts/prerenderContent.ts (sitemap-static.xml <image:image> entries)
 *
 * All dimensions are verified against the actual raster files in public/.
 */

export const SITE_ORIGIN = 'https://www.yassinechouraichi.com';

export interface MediaAsset {
  path: string;
  width: number;
  height: number;
  altFr: string;
  altEn: string;
}

export interface RouteMediaEntry {
  primary: MediaAsset;
  /** Optional secondary images (e.g. brand visual or portrait) included in ImageObject / gallery arrays */
  secondary?: MediaAsset[];
}

export const BRAND_LOGO_MEDIA: MediaAsset = {
  path: '/logo-256.webp',
  width: 256,
  height: 256,
  altFr: 'Logo Y.CHOURAICHI — Consultant SEO & Développement Web',
  altEn: 'Y.CHOURAICHI Logo — SEO Consultant & Web Development',
};

export const AUTHOR_IMAGE_MEDIA: MediaAsset = {
  path: '/own_image_profial.webp',
  width: 1024,
  height: 682,
  altFr: 'Yassine Chouraichi — Consultant SEO & Développeur Web au Maroc',
  altEn: 'Yassine Chouraichi — SEO Consultant & Web Developer in Morocco',
};

export const BRAND_VISUAL_MEDIA: MediaAsset = {
  path: '/Yassine_chouraichi_website.webp',
  width: 1024,
  height: 1024,
  altFr: 'Y.CHOURAICHI — Consulting SEO, Développement Web & Stratégie Digitale',
  altEn: 'Y.CHOURAICHI — SEO Consulting, Web Development & Digital Strategy',
};

/**
 * Base route keys (language-agnostic). Both `seo-audit` and `seo-audit-fr` / `seo-audit-en`
 * resolve to the same entry, with localized alt/caption chosen by `lang`.
 *
 * Per owner preference:
 *  - Pages with dedicated hero visuals (Home, SEO silos, Pricing) use their dedicated `.webp` visuals.
 *  - Pages without dedicated hero visuals (Web Dev silos, Book a Call) use Yassine's profile portrait
 *    (`/own_image_profial.webp`) paired with the brand visual (`/Yassine_chouraichi_website.webp`).
 *  - Blog Hub & Legal/Compliance pages use the official brand visual (`/Yassine_chouraichi_website.webp`).
 */
export const ROUTE_MEDIA_BY_BASE_KEY: Record<string, RouteMediaEntry> = {
  home: {
    primary: {
      path: '/silver-laptop-showing-search-console-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Tableau de bord Google Search Console — Consulting SEO par Yassine Chouraichi',
      altEn: 'Google Search Console performance dashboard — SEO Consulting by Yassine Chouraichi',
    },
    secondary: [AUTHOR_IMAGE_MEDIA, BRAND_VISUAL_MEDIA],
  },

  // --- SEO Silo (dedicated high-res dashboards) ---
  seo: {
    primary: {
      path: '/pages_componente/seo-strategy/seo-performance-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Stratégie SEO & Performance Organique — Y.CHOURAICHI',
      altEn: 'SEO Strategy & Organic Performance Dashboard — Y.CHOURAICHI',
    },
  },
  'seo-audit': {
    primary: {
      path: '/pages_componente/seo-audit/seo-audit-diagnostic-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Audit SEO Technique & Sémantique Complet — Y.CHOURAICHI',
      altEn: 'Comprehensive Technical & Semantic SEO Audit — Y.CHOURAICHI',
    },
  },
  'technical-seo': {
    primary: {
      path: '/pages_componente/technical-seo/technical-seo-performance-audit.webp',
      width: 1024,
      height: 682,
      altFr: 'SEO Technique, Core Web Vitals & Architecture Crawl — Y.CHOURAICHI',
      altEn: 'Technical SEO, Core Web Vitals & Crawl Architecture — Y.CHOURAICHI',
    },
  },
  'local-seo': {
    primary: {
      path: '/pages_componente/local-seo/local-seo-maps-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'SEO Local & Optimisation Google Maps — Y.CHOURAICHI',
      altEn: 'Local SEO & Google Maps Optimization — Y.CHOURAICHI',
    },
  },
  'ecommerce-seo': {
    primary: {
      path: '/pages_componente/ecommerce-seo/ecommerce-seo-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'SEO E-commerce & Croissance Catalogue Produits — Y.CHOURAICHI',
      altEn: 'E-commerce SEO & Product Catalog Growth — Y.CHOURAICHI',
    },
  },
  'international-seo': {
    primary: {
      path: '/pages_componente/international-seo/international-seo-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'SEO International, Hreflang & Expansion Multi-Marchés — Y.CHOURAICHI',
      altEn: 'International SEO, Hreflang & Multi-Market Expansion — Y.CHOURAICHI',
    },
  },
  'keyword-research': {
    primary: {
      path: '/pages_componente/keyword-research/keyword-research-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Recherche de Mots-Clés & Architecture Sémantique — Y.CHOURAICHI',
      altEn: 'Keyword Research & Semantic Content Architecture — Y.CHOURAICHI',
    },
  },
  'geo-ai': {
    primary: {
      path: '/pages_componente/geo-ai-search/geo-ai-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'GEO & Visibilité dans la Recherche IA (ChatGPT, Perplexity, AI Overviews) — Y.CHOURAICHI',
      altEn: 'GEO & AI Search Visibility (ChatGPT, Perplexity, AI Overviews) — Y.CHOURAICHI',
    },
  },
  'seo-maroc': {
    primary: {
      path: '/pages_componente/seo-maroc/seo-morocco-storefront-performance.webp',
      width: 1536,
      height: 1024,
      altFr: 'Consultant SEO au Maroc — Croissance Organique & Visibilité Google',
      altEn: 'SEO Consultant in Morocco — Organic Growth & Google Visibility',
    },
  },
  'consulting-pricing': {
    primary: {
      path: '/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Tarifs Consulting SEO & Forfaits d’Accompagnement — Y.CHOURAICHI',
      altEn: 'SEO Consulting Pricing & Retainer Packages — Y.CHOURAICHI',
    },
  },

  // --- Main Pricing Page ---
  pricing: {
    primary: {
      path: '/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp',
      width: 1024,
      height: 682,
      altFr: 'Tarifs SEO & Développement Web au Maroc — Simulateur & Forfaits Y.CHOURAICHI',
      altEn: 'SEO & Web Development Pricing — Transparent Packages by Y.CHOURAICHI',
    },
  },

  // --- Web Development Silos (Profile portrait + Brand visual per owner preference) ---
  'web-development': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Création de Site Web & Développement Sur Mesure au Maroc',
      altEn: 'Yassine Chouraichi — Custom Web Development & Engineering Services',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-custom': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Développement de Site Web Sur Mesure React & TypeScript',
      altEn: 'Yassine Chouraichi — Custom Website Development in React & TypeScript',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-ecommerce': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Création de Site E-commerce Haute Conversion & SEO',
      altEn: 'Yassine Chouraichi — High-Conversion E-commerce Website Development',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-web-applications': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Développement d’Applications Web & Plateformes SaaS',
      altEn: 'Yassine Chouraichi — Web Application & SaaS Platform Development',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-mobile-apps': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Développement d’Applications Mobiles iOS & Android',
      altEn: 'Yassine Chouraichi — iOS & Android Mobile App Development',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-wordpress': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Développement WordPress Rapide & Optimisé SEO',
      altEn: 'Yassine Chouraichi — High-Performance SEO-Ready WordPress Development',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-ux-ui-design': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Design UX/UI & Systèmes de Design orientés Conversion',
      altEn: 'Yassine Chouraichi — Conversion-Focused UX/UI & Design Systems',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-maintenance-performance': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Maintenance Web, Sécurité & Optimisation Core Web Vitals',
      altEn: 'Yassine Chouraichi — Website Maintenance, Security & Core Web Vitals Optimization',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-website-redesign': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Refonte de Site Web avec Migration SEO Sans Perte de Trafic',
      altEn: 'Yassine Chouraichi — Website Redesign & Zero-Loss SEO Migration',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },
  'web-dev-pricing': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Yassine Chouraichi — Tarifs Création de Site Web & Développement Sur Mesure',
      altEn: 'Yassine Chouraichi — Web Development Pricing & Project Packages',
    },
    secondary: [BRAND_VISUAL_MEDIA],
  },

  // --- Editorial, Conversion & Legal Pages ---
  blog: {
    primary: {
      ...BRAND_VISUAL_MEDIA,
      altFr: 'Blog SEO & Ingénierie Web — Guides Techniques par Y.CHOURAICHI',
      altEn: 'SEO & Web Engineering Blog — Technical Guides by Y.CHOURAICHI',
    },
    secondary: [AUTHOR_IMAGE_MEDIA],
  },
  'book-a-call': {
    primary: {
      ...AUTHOR_IMAGE_MEDIA,
      altFr: 'Planifier un Appel Stratégique avec Yassine Chouraichi',
      altEn: 'Book a Strategy Call with Yassine Chouraichi',
    },
  },
  'privacy-policy': { primary: BRAND_VISUAL_MEDIA },
  'cookie-policy': { primary: BRAND_VISUAL_MEDIA },
  terms: { primary: BRAND_VISUAL_MEDIA },
  'legal-notice': { primary: BRAND_VISUAL_MEDIA },
  accessibility: { primary: BRAND_VISUAL_MEDIA },
  'privacy-requests': { primary: BRAND_VISUAL_MEDIA },
  disclaimer: { primary: BRAND_VISUAL_MEDIA },
  '404': { primary: BRAND_VISUAL_MEDIA },
};

/** Normalize a pageKey like `seo-audit-fr` or `web-dev-custom-en` to its base key (`seo-audit`, `web-dev-custom`). */
export function normalizeMediaKey(routeOrPageKey: string): string {
  const stripped = routeOrPageKey.replace(/-(fr|en)$/, '');
  if (stripped in ROUTE_MEDIA_BY_BASE_KEY) return stripped;
  return 'home';
}

export function getRouteMedia(routeOrPageKey: string): RouteMediaEntry {
  const key = normalizeMediaKey(routeOrPageKey);
  return ROUTE_MEDIA_BY_BASE_KEY[key] || { primary: BRAND_VISUAL_MEDIA };
}

export function getRouteMediaLocalized(routeOrPageKey: string, lang: 'fr' | 'en') {
  const entry = getRouteMedia(routeOrPageKey);
  const alt = lang === 'en' ? entry.primary.altEn : entry.primary.altFr;
  const absoluteUrl = entry.primary.path.startsWith('http')
    ? entry.primary.path
    : `${SITE_ORIGIN}${entry.primary.path}`;
  return {
    path: entry.primary.path,
    url: absoluteUrl,
    width: entry.primary.width,
    height: entry.primary.height,
    alt,
    secondary: (entry.secondary || []).map((s) => ({
      path: s.path,
      url: s.path.startsWith('http') ? s.path : `${SITE_ORIGIN}${s.path}`,
      width: s.width,
      height: s.height,
      alt: lang === 'en' ? s.altEn : s.altFr,
    })),
  };
}

export function buildImageObject(
  asset: { url: string; width: number; height: number; alt: string },
  id?: string,
  representativeOfPage?: boolean
): Record<string, unknown> {
  return {
    '@type': 'ImageObject',
    ...(id ? { '@id': id } : {}),
    url: asset.url,
    contentUrl: asset.url,
    width: asset.width,
    height: asset.height,
    caption: asset.alt,
    ...(representativeOfPage ? { representativeOfPage: true } : {}),
  };
}

const WEBPAGE_TYPES = new Set([
  'WebPage',
  'CollectionPage',
  'ContactPage',
  'AboutPage',
  'ItemPage',
  'ProfilePage',
  'FAQPage',
]);

const ENTITY_IMAGE_TYPES = new Set([
  'Service',
  'ProfessionalService',
  'Product',
  'OfferCatalog',
]);

/**
 * Enriches any page JSON-LD object (`@graph` or standalone node) with:
 *  - A canonical `#primaryimage` `ImageObject` (`url`, `contentUrl`, `width`, `height`, `caption`, `representativeOfPage: true`)
 *  - A `WebPage` node (existing or newly added) linked to `primaryImageOfPage`, `image`, and `thumbnailUrl`
 *  - Entity `image` references on `Service`, `ProfessionalService`, `Product`, `OfferCatalog`
 *  - `Person.image` (Yassine's portrait) and raster `Organization.logo` (`/logo-256.webp`, never SVG)
 *
 * Non-destructive: clones the input so static `PAGES_META` definitions are never mutated.
 */
export function enrichJsonLdWithMedia(
  jsonLd: Record<string, any>,
  opts: {
    pageKey: string;
    canonicalUrl: string;
    lang: 'fr' | 'en';
    title?: string;
    description?: string;
  }
): Record<string, any> {
  const media = getRouteMediaLocalized(opts.pageKey, opts.lang);
  const primaryImageId = `${opts.canonicalUrl}#primaryimage`;
  const primaryImageNode = buildImageObject(media, primaryImageId, true);

  const logoObj = buildImageObject({
    url: `${SITE_ORIGIN}${BRAND_LOGO_MEDIA.path}`,
    width: BRAND_LOGO_MEDIA.width,
    height: BRAND_LOGO_MEDIA.height,
    alt: opts.lang === 'en' ? BRAND_LOGO_MEDIA.altEn : BRAND_LOGO_MEDIA.altFr,
  });

  const personImageObj = buildImageObject({
    url: `${SITE_ORIGIN}${AUTHOR_IMAGE_MEDIA.path}`,
    width: AUTHOR_IMAGE_MEDIA.width,
    height: AUTHOR_IMAGE_MEDIA.height,
    alt: opts.lang === 'en' ? AUTHOR_IMAGE_MEDIA.altEn : AUTHOR_IMAGE_MEDIA.altFr,
  });

  // Deep clone to avoid mutating shared static definitions
  const cloned = JSON.parse(JSON.stringify(jsonLd || {}));
  let graph: Record<string, any>[];

  if (Array.isArray(cloned['@graph'])) {
    graph = cloned['@graph'];
  } else if (cloned['@type']) {
    const { ['@context']: _ctx, ...rest } = cloned;
    graph = [rest];
  } else {
    graph = [];
  }

  let hasPrimaryImageNode = false;
  let hasWebPageNode = false;

  for (const node of graph) {
    if (!node || typeof node !== 'object') continue;
    const rawTypes = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];

    if (node['@id'] === primaryImageId) {
      hasPrimaryImageNode = true;
    }

    // Attach primaryImageOfPage + image + thumbnailUrl to WebPage-family nodes (excluding pure FAQPage)
    if (rawTypes.some((t) => WEBPAGE_TYPES.has(t) && t !== 'FAQPage')) {
      hasWebPageNode = true;
      node.primaryImageOfPage = { '@id': primaryImageId };
      node.image = { '@id': primaryImageId };
      node.thumbnailUrl = media.url;
    }

    // Attach image to Service / ProfessionalService / Product / OfferCatalog
    if (rawTypes.some((t) => ENTITY_IMAGE_TYPES.has(t))) {
      if (!node.image || typeof node.image === 'string') {
        node.image = { '@id': primaryImageId };
      }
    }

    // Ensure Organization / ProfessionalService uses raster logo (never SVG)
    if (rawTypes.includes('Organization') || rawTypes.includes('ProfessionalService')) {
      if (!node.logo || typeof node.logo === 'string' || String(node.logo?.url || '').endsWith('.svg')) {
        node.logo = logoObj;
      }
    }

    // Ensure Person carries portrait ImageObject
    if (rawTypes.includes('Person')) {
      if (!node.image || typeof node.image === 'string') {
        node.image = personImageObj;
      }
    }

    // Recursively normalize nested provider / publisher / author logos if SVG
    for (const key of ['provider', 'publisher'] as const) {
      const sub = node[key];
      if (sub && typeof sub === 'object' && !Array.isArray(sub)) {
        if (sub.logo && (typeof sub.logo === 'string' || String(sub.logo?.url || '').endsWith('.svg'))) {
          sub.logo = logoObj;
        }
      }
    }
  }

  if (!hasWebPageNode) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${opts.canonicalUrl}#webpage`,
      url: opts.canonicalUrl,
      ...(opts.title ? { name: opts.title } : {}),
      ...(opts.description ? { description: opts.description } : {}),
      inLanguage: opts.lang,
      primaryImageOfPage: { '@id': primaryImageId },
      image: { '@id': primaryImageId },
      thumbnailUrl: media.url,
    });
  }

  if (!hasPrimaryImageNode) {
    graph.push(primaryImageNode);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
