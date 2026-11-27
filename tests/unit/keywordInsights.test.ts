import { describe, it, expect } from 'vitest';
import { buildKeywordInsights, tokenCoverage } from '../../backend/src/utils/keywordInsights';

const now = new Date('2026-11-21T10:00:00Z');
const art = {
  id: 'a1',
  title: 'Custom WordPress Development: Complete Guide',
  seoTitle: 'Custom WordPress Development Guide',
  metaDescription: 'Everything about custom WordPress development.',
  slug: 'custom-wordpress-development',
  language: 'en',
  status: 'PUBLISHED',
  searchIntent: 'INFORMATIONAL',
  wordCount: 2400,
  publishedAt: now,
  updatedAt: now,
  categoryName: 'WordPress'
};
const page = (id: string, urlPath: string, extra: Record<string, unknown> = {}) => ({
  id,
  urlPath,
  canonicalUrl: `https://example.com${urlPath}`,
  language: 'en',
  pageType: 'CHILD_SILO',
  title: urlPath,
  h1: null,
  topicCluster: 'Web Development',
  siloPath: '/en/web-development/',
  primaryKeyword: null as string | null,
  articleId: null as string | null,
  httpStatus: 200,
  isIndexable: true,
  origin: 'SEED',
  lastCrawledAt: null,
  updatedAt: now,
  ...extra
});
const link = (kwId: string, targetType: 'PRIMARY' | 'SECONDARY') => ({
  articleId: 'a1',
  targetType,
  priority: 1,
  article: { id: 'a1', language: 'en', status: 'PUBLISHED', deletedAt: null }
});
const kw = (id: string, text: string, links: ReturnType<typeof link>[]) => ({
  id,
  keywordText: text,
  normalizedKeyword: text.toLowerCase(),
  language: 'en',
  country: 'GLOBAL',
  searchIntent: 'INFORMATIONAL',
  searchVolume: 0,
  keywordDifficulty: 0,
  source: 'Manual',
  metricsCount: 1,
  articles: links
});

const base = () => ({
  keywords: [kw('k1', 'custom WordPress development', [link('k1', 'PRIMARY')]), kw('k2', 'WordPress development services', [link('k2', 'SECONDARY')])],
  articles: [art],
  pages: [
    page('p-art', '/en/blog/custom-wordpress-development/', { pageType: 'BLOG_ARTICLE', articleId: 'a1', primaryKeyword: 'custom WordPress development' }),
    page('p-wp', '/en/web-development/wordpress/', { primaryKeyword: 'custom WordPress development' }),
    page('p-fr', '/pricing/', { language: 'fr', pageType: 'CONVERSION' })
  ],
  links: [
    { id: 'l1', sourcePageId: 'p-art', targetPageId: 'p-wp', sourceArticleId: 'a1', anchorText: 'around', isContextual: true },
    { id: 'l2', sourcePageId: 'p-art', targetPageId: 'p-fr', sourceArticleId: 'a1', anchorText: 'Simuler mon budget', isContextual: true }
  ],
  gsc: { connected: false, propertyUri: null as string | null, lastSyncedAt: null as Date | null, rows: [] as Array<{ sitePageId: string | null; canonicalUrl: string; queryText: string | null; clicks: number; impressions: number; averagePosition: number }> }
});

describe('buildKeywordInsights', () => {
  it('builds one cluster per article with its parent service page and link anchor', () => {
    const r = buildKeywordInsights(base());
    const c = r.clusters.find((x) => x.articleId === 'a1')!;
    expect(c.members.map((m) => m.targetType)).toEqual(['PRIMARY', 'SECONDARY']);
    expect(c.parentPage?.urlPath).toBe('/en/web-development/wordpress/');
    expect(c.parentPage?.linked).toBe(true);
    expect(c.parentPage?.anchorText).toBe('around');
    expect(r.inventory).toHaveLength(3);
  });

  it('flags the silo conflict as critical with an informational replacement as the first fix', () => {
    const r = buildKeywordInsights(base());
    const silo = r.issues.find((i) => i.legacyCode === 'TIER2_COMMERCIAL_SILO_CONFLICT')!;
    expect(silo.severity).toBe('CRITICAL');
    expect(r.issues[0]).toBe(silo);
    expect(silo.fixes[0]).toMatchObject({ kind: 'CREATE_PRIMARY', keywordText: 'custom WordPress development guide', articleId: 'a1' });
    expect(silo.fixes.some((f) => f.kind === 'SET_ROLE' && f.keywordId === 'k1' && f.targetType === 'SECONDARY')).toBe(true);
    expect(silo.evidence.find((e) => e.label === 'Lien article → page')?.tone).toBe('bad');
  });

  it('detects cross-language links, vague anchors and commercial keywords in an informational article', () => {
    const ids = buildKeywordInsights(base()).issues.map((i) => i.id);
    expect(ids).toContain('crosslang:a1');
    expect(ids).toContain('anchors:a1');
    expect(ids).toContain('intent:a1');
    expect(ids).toContain('data:no-metrics');
  });

  it('aggregates Search Console rows by page and by query (impression-weighted position)', () => {
    const input = base();
    input.gsc = {
      connected: true,
      propertyUri: 'sc-domain:example.com',
      lastSyncedAt: now,
      rows: [
        { sitePageId: 'p-art', canonicalUrl: 'x', queryText: 'Custom WordPress Development', clicks: 10, impressions: 100, averagePosition: 4 },
        { sitePageId: 'p-art', canonicalUrl: 'x', queryText: 'custom wordpress development', clicks: 2, impressions: 300, averagePosition: 8 }
      ]
    };
    const r = buildKeywordInsights(input);
    expect(r.gsc.connected).toBe(true);
    expect(r.gsc.rows).toBe(2);
    const q = r.gsc.byQuery['custom wordpress development'];
    expect(q).toMatchObject({ clicks: 12, impressions: 400, position: 7 });
    const cluster = r.clusters.find((c) => c.articleId === 'a1')!;
    expect(cluster.gsc).toMatchObject({ clicks: 12, impressions: 400 });
    expect(cluster.members.find((m) => m.keywordId === 'k1')!.gsc?.position).toBe(7);
    expect(r.inventory.find((p) => p.id === 'p-art')!.gsc?.clicks).toBe(12);
  });

  it('clears the silo conflict once the article uses an informational primary', () => {
    const input = base();
    input.keywords = [
      kw('k1', 'custom WordPress development', [link('k1', 'SECONDARY')]),
      kw('k3', 'custom WordPress development guide', [link('k3', 'PRIMARY')])
    ];
    const r = buildKeywordInsights(input);
    expect(r.issues.some((i) => i.legacyCode === 'TIER2_COMMERCIAL_SILO_CONFLICT')).toBe(false);
  });

  it('measures keyword token coverage ignoring case, accents and plurals', () => {
    expect(tokenCoverage('Développement WordPress', 'developpement wordpress sur mesure')).toBe(1);
    expect(tokenCoverage('SEO audits', 'a technical SEO audit')).toBe(1);
    expect(tokenCoverage('custom WordPress development', 'around')).toBe(0);
  });
});
