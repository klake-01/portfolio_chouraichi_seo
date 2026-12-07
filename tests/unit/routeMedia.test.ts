import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AUTHOR_IMAGE_MEDIA,
  BRAND_LOGO_MEDIA,
  BRAND_VISUAL_MEDIA,
  ROUTE_MEDIA_BY_BASE_KEY,
  enrichJsonLdWithMedia,
  getRouteMediaLocalized,
} from '../../src/data/routeMedia';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('routeMedia single source of truth', () => {
  it('references only existing raster images in public/ with valid dimensions', () => {
    const assets = [
      BRAND_LOGO_MEDIA,
      AUTHOR_IMAGE_MEDIA,
      BRAND_VISUAL_MEDIA,
      ...Object.values(ROUTE_MEDIA_BY_BASE_KEY).flatMap((entry) => [
        entry.primary,
        ...(entry.secondary || []),
      ]),
    ];

    for (const asset of assets) {
      expect(asset.path.startsWith('/')).toBe(true);
      expect(asset.path).toMatch(/\.(webp|png|jpe?g)$/i);
      expect(asset.width).toBeGreaterThanOrEqual(256);
      expect(asset.height).toBeGreaterThanOrEqual(256);
      expect(asset.altFr.trim().length).toBeGreaterThan(5);
      expect(asset.altEn.trim().length).toBeGreaterThan(5);

      const diskPath = path.join(PUBLIC_DIR, asset.path.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing image asset on disk: ${asset.path}`).toBe(true);
    }
  });

  it('assigns profile portrait to web-dev silos and brand visual to legal/blog hubs', () => {
    expect(getRouteMediaLocalized('web-development-fr', 'fr').path).toBe('/own_image_profial.webp');
    expect(getRouteMediaLocalized('web-dev-custom-en', 'en').path).toBe('/own_image_profial.webp');
    expect(getRouteMediaLocalized('web-dev-ecommerce-fr', 'fr').path).toBe('/own_image_profial.webp');
    expect(getRouteMediaLocalized('blog-fr', 'fr').path).toBe('/Yassine_chouraichi_website.webp');
    expect(getRouteMediaLocalized('privacy-policy-fr', 'fr').path).toBe('/Yassine_chouraichi_website.webp');
  });

  it('enriches JSON-LD graphs with ImageObject, WebPage.primaryImageOfPage, Service.image, and raster logo', () => {
    const input = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: 'Audit SEO',
          provider: {
            '@type': 'Organization',
            name: 'Y.CHOURAICHI',
            logo: 'https://www.yassinechouraichi.com/favicon.svg',
          },
        },
        {
          '@type': 'Person',
          name: 'Yassine Chouraichi',
        },
      ],
    };

    const canonicalUrl = 'https://www.yassinechouraichi.com/seo/audit-seo/';
    const enriched = enrichJsonLdWithMedia(input, {
      pageKey: 'seo-audit-fr',
      canonicalUrl,
      lang: 'fr',
      title: 'Audit SEO',
      description: 'Audit technique complet',
    });

    const graph = enriched['@graph'] as Record<string, any>[];
    const primaryImage = graph.find((n) => n['@id'] === `${canonicalUrl}#primaryimage`);
    const webPage = graph.find((n) => n['@type'] === 'WebPage');
    const service = graph.find((n) => n['@type'] === 'Service');
    const person = graph.find((n) => n['@type'] === 'Person');

    expect(primaryImage).toBeDefined();
    expect(primaryImage?.['@type']).toBe('ImageObject');
    expect(primaryImage?.representativeOfPage).toBe(true);
    expect(primaryImage?.url).toContain('/pages_componente/seo-audit/seo-audit-diagnostic-dashboard.webp');

    expect(webPage?.primaryImageOfPage).toEqual({ '@id': `${canonicalUrl}#primaryimage` });
    expect(webPage?.thumbnailUrl).toBe(primaryImage?.url);

    expect(service?.image).toEqual({ '@id': `${canonicalUrl}#primaryimage` });
    expect(service?.provider?.logo?.url).toBe('https://www.yassinechouraichi.com/logo-256.webp');

    expect(person?.image?.url).toBe('https://www.yassinechouraichi.com/own_image_profial.webp');
  });
});
