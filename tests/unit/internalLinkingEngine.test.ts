import { describe, it, expect } from 'vitest';
import {
  analyzeInternalLinkGraph,
  generateInternalLinkSuggestions,
  SitePageVertex,
  InternalLinkEdge
} from '../../backend/src/utils/internalLinkingEngine';

describe('Internal Linking Graph Engine (Phase 5 Unit Gate)', () => {
  const mockPages: SitePageVertex[] = [
    {
      id: 'p-home',
      urlPath: '/',
      canonicalUrl: 'https://www.yassinechouraichi.com/',
      language: 'fr',
      pageType: 'HOME',
      title: 'Accueil',
      incomingLinksCount: 1,
      outgoingLinksCount: 2,
      isIndexable: true
    },
    {
      id: 'p-audit',
      urlPath: '/seo/audit-seo/',
      canonicalUrl: 'https://www.yassinechouraichi.com/seo/audit-seo/',
      language: 'fr',
      pageType: 'MOTHER_PAGE',
      title: 'Audit SEO Technique',
      siloPath: '/seo/',
      primaryKeyword: 'audit seo',
      incomingLinksCount: 1,
      outgoingLinksCount: 0,
      isIndexable: true
    },
    {
      id: 'p-orphan',
      urlPath: '/seo/guide-crawler/',
      canonicalUrl: 'https://www.yassinechouraichi.com/seo/guide-crawler/',
      language: 'fr',
      pageType: 'CHILD_PAGE',
      title: 'Guide Crawler',
      siloPath: '/seo/',
      primaryKeyword: 'crawler google',
      incomingLinksCount: 0,
      outgoingLinksCount: 0,
      isIndexable: true
    }
  ];

  const mockLinks: InternalLinkEdge[] = [
    {
      id: 'l-1',
      sourcePageId: 'p-home',
      targetPageId: 'p-audit',
      anchorText: 'audit seo complet',
      anchorType: 'NATURAL',
      isContextual: true
    }
  ];

  it('detects orphan pages where incomingLinks count is zero (excluding root)', () => {
    const stats = analyzeInternalLinkGraph(mockPages, mockLinks);
    expect(stats.totalPages).toBe(3);
    expect(stats.totalLinks).toBe(1);
    expect(stats.orphanPagesCount).toBe(1);
    expect(stats.orphanPages[0].id).toBe('p-orphan');
    expect(stats.orphanPages[0].urlPath).toBe('/seo/guide-crawler/');
  });

  it('flags anchor text over-concentration when a single anchor exceeds 30% on pages with >= 3 links', () => {
    const pages: SitePageVertex[] = [
      {
        id: 'p-target',
        urlPath: '/seo/consultant-seo/',
        canonicalUrl: 'https://www.yassinechouraichi.com/seo/consultant-seo/',
        language: 'fr',
        pageType: 'CHILD_PAGE',
        title: 'Consultant SEO',
        incomingLinksCount: 3,
        outgoingLinksCount: 0,
        isIndexable: true
      },
      { id: 'p-src-1', urlPath: '/a1/', canonicalUrl: 'https://www.yassinechouraichi.com/a1/', language: 'fr', pageType: 'ARTICLE', title: 'A1', incomingLinksCount: 0, outgoingLinksCount: 1, isIndexable: true },
      { id: 'p-src-2', urlPath: '/a2/', canonicalUrl: 'https://www.yassinechouraichi.com/a2/', language: 'fr', pageType: 'ARTICLE', title: 'A2', incomingLinksCount: 0, outgoingLinksCount: 1, isIndexable: true },
      { id: 'p-src-3', urlPath: '/a3/', canonicalUrl: 'https://www.yassinechouraichi.com/a3/', language: 'fr', pageType: 'ARTICLE', title: 'A3', incomingLinksCount: 0, outgoingLinksCount: 1, isIndexable: true },
      { id: 'p-src-4', urlPath: '/a4/', canonicalUrl: 'https://www.yassinechouraichi.com/a4/', language: 'fr', pageType: 'ARTICLE', title: 'A4', incomingLinksCount: 0, outgoingLinksCount: 1, isIndexable: true }
    ];

    const links: InternalLinkEdge[] = [
      { id: 'l1', sourcePageId: 'p-src-1', targetPageId: 'p-target', anchorText: 'consultant seo', anchorType: 'NATURAL', isContextual: true },
      { id: 'l2', sourcePageId: 'p-src-2', targetPageId: 'p-target', anchorText: 'consultant seo', anchorType: 'NATURAL', isContextual: true },
      { id: 'l3', sourcePageId: 'p-src-3', targetPageId: 'p-target', anchorText: 'consultant seo', anchorType: 'NATURAL', isContextual: true },
      { id: 'l4', sourcePageId: 'p-src-4', targetPageId: 'p-target', anchorText: 'autre ancre variée', anchorType: 'NATURAL', isContextual: true }
    ];

    const stats = analyzeInternalLinkGraph(pages, links);
    expect(stats.anchorConcentrationAlerts.length).toBe(1);
    expect(stats.anchorConcentrationAlerts[0].anchorText).toBe('consultant seo');
    expect(stats.anchorConcentrationAlerts[0].percentage).toBe(75); // 3 out of 4 = 75% > 30%
  });

  it('generates smart internal link suggestions boosting orphan pages and matching silos', () => {
    const suggestions = generateInternalLinkSuggestions(
      {
        id: 'p-home',
        language: 'fr',
        siloPath: '/seo/',
        primaryKeyword: 'audit seo technique'
      },
      mockPages,
      5
    );

    expect(suggestions.length).toBeGreaterThan(0);
    // Should prioritize the orphan page or matching silo page
    const orphanSuggestion = suggestions.find((s) => s.targetPageId === 'p-orphan');
    expect(orphanSuggestion).toBeDefined();
    expect(orphanSuggestion?.rationale).toContain('orpheline');
  });
});
