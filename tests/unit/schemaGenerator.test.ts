import { describe, it, expect } from 'vitest';
import { generateArticleJsonLd, validateJsonLd } from '../../src/utils/schemaGenerator';

describe('Schema.org Generator & Validator (Phase 5 Unit Gate)', () => {
  it('generates BlogPosting, BreadcrumbList, Person and Organization JSON-LD with correct hierarchy', () => {
    const bundle = generateArticleJsonLd({
      title: 'Guide Architecture SEO & Core Web Vitals',
      seoTitle: 'Guide Architecture SEO & Core Web Vitals 2026',
      slug: 'guide-architecture-seo',
      metaDescription: 'Comprendre et maîtriser le crawl budget et les Core Web Vitals.',
      canonicalUrl: 'https://www.yassinechouraichi.com/blog/guide-architecture-seo/',
      language: 'fr',
      wordCount: 1200,
      publishedAt: '2026-03-15T10:00:00Z',
      category: {
        name: 'SEO Technique',
        slug: 'seo-technique',
        siloPath: '/seo/referencement-technique/'
      },
      featuredImageUrl: 'https://www.yassinechouraichi.com/uploads/guide.webp'
    });

    expect(bundle.isValid).toBe(true);
    expect(bundle.schemaTypes).toContain('BlogPosting');
    expect(bundle.schemaTypes).toContain('BreadcrumbList');
    expect(bundle.schemaTypes).toContain('Person');
    expect(bundle.schemaTypes).toContain('Organization');

    const graph = (bundle.jsonLd as any)['@graph'];
    expect(Array.isArray(graph)).toBe(true);

    const blogPosting = graph.find((item: any) => item['@type'] === 'BlogPosting');
    expect(blogPosting).toBeDefined();
    expect(blogPosting.headline).toBe('Guide Architecture SEO & Core Web Vitals 2026');
    expect(blogPosting.author['@type']).toBe('Person');
    expect(blogPosting.author.name).toBe('Yassine Chouraichi');
    expect(blogPosting.publisher['@type']).toBe('Organization');
    expect(blogPosting.publisher.name).toBe('Y.CHOURAICHI');

    const breadcrumbs = graph.find((item: any) => item['@type'] === 'BreadcrumbList');
    expect(breadcrumbs).toBeDefined();
    expect(breadcrumbs.itemListElement.length).toBe(3);
    expect(breadcrumbs.itemListElement[0].name).toBe('Accueil');
    expect(breadcrumbs.itemListElement[1].name).toBe('SEO Technique');
    expect(breadcrumbs.itemListElement[2].name).toBe('Guide Architecture SEO & Core Web Vitals 2026');
  });

  it('conditionally adds FAQPage schema when article has FAQ items', () => {
    const bundle = generateArticleJsonLd({
      title: 'Article avec FAQ',
      slug: 'article-avec-faq',
      canonicalUrl: 'https://www.yassinechouraichi.com/blog/article-avec-faq/',
      language: 'fr',
      faqItems: [
        {
          question: 'Pourquoi le SEO technique est-il crucial ?',
          answer: 'Il garantit l’indexabilité et la vitesse du site.'
        },
        {
          question: 'Combien de temps prend un audit SEO ?',
          answer: 'Généralement entre 3 et 7 jours ouvrés.'
        }
      ]
    });

    expect(bundle.schemaTypes).toContain('FAQPage');
    const graph = (bundle.jsonLd as any)['@graph'];
    const faq = graph.find((item: any) => item['@type'] === 'FAQPage');
    expect(faq).toBeDefined();
    expect(faq.mainEntity.length).toBe(2);
    expect(faq.mainEntity[0].name).toBe('Pourquoi le SEO technique est-il crucial ?');
  });

  it('validates schema structure using validateJsonLd', () => {
    const validResult = validateJsonLd({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Titre'
    });
    expect(validResult.isValid).toBe(true);
    expect(validResult.errors.length).toBe(0);

    const invalidResult = validateJsonLd({
      title: 'Without Schema.org Context'
    });
    expect(invalidResult.isValid).toBe(false);
    expect(invalidResult.errors.length).toBeGreaterThan(0);
  });
});
