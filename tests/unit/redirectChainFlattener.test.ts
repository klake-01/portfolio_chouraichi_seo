import { describe, it, expect } from 'vitest';
import {
  normalizeRedirectPath,
  simulateChainFlattening,
  type PureRedirectRule
} from '../../src/utils/redirectChainFlattener.js';

describe('Phase 6 Unit: Redirect Path Normalization', () => {
  it('normalizes paths with missing slashes, uppercase characters, and duplicate slashes', () => {
    expect(normalizeRedirectPath('blog/seo-maroc')).toBe('/blog/seo-maroc/');
    expect(normalizeRedirectPath('/BLOG/SEO-MAROC/')).toBe('/blog/seo-maroc/');
    expect(normalizeRedirectPath('//blog///seo-maroc///')).toBe('/blog/seo-maroc/');
    expect(normalizeRedirectPath('https://www.yassinechouraichi.com/blog/guide/')).toBe('/blog/guide/');
  });

  it('preserves file extensions without adding a trailing slash', () => {
    expect(normalizeRedirectPath('/sitemap-articles.xml')).toBe('/sitemap-articles.xml');
    expect(normalizeRedirectPath('sitemap.xml')).toBe('/sitemap.xml');
  });

  it('handles empty input gracefully', () => {
    expect(normalizeRedirectPath('')).toBe('/');
  });
});

describe('Phase 6 Unit: Redirect Chain Flattening Engine', () => {
  it('creates a direct 301 redirect rule when no prior chains exist', () => {
    const existing: PureRedirectRule[] = [];
    const result = simulateChainFlattening(existing, '/blog/ancien-slug/', '/blog/nouveau-slug/');

    expect(result.finalSource).toBe('/blog/ancien-slug/');
    expect(result.finalTarget).toBe('/blog/nouveau-slug/');
    expect(result.rules.length).toBe(1);
    expect(result.rules[0].targetPath).toBe('/blog/nouveau-slug/');
  });

  it('flattens a 2-hop chain A -> B followed by B -> C into A -> C and B -> C', () => {
    const initial: PureRedirectRule[] = [
      {
        id: '1',
        sourcePath: '/blog/version-1/',
        targetPath: '/blog/version-2/',
        statusCode: 301,
        isActive: true
      }
    ];

    // Slug is renamed from version-2 to version-3
    const result = simulateChainFlattening(initial, '/blog/version-2/', '/blog/version-3/');

    // version-1 must now point directly to version-3!
    const rule1 = result.rules.find((r) => r.sourcePath === '/blog/version-1/');
    const rule2 = result.rules.find((r) => r.sourcePath === '/blog/version-2/');

    expect(rule1?.targetPath).toBe('/blog/version-3/');
    expect(rule2?.targetPath).toBe('/blog/version-3/');
  });

  it('flattens a 3-hop chain A -> B, B -> C followed by C -> D into A -> D, B -> D, and C -> D', () => {
    const initial: PureRedirectRule[] = [
      { id: '1', sourcePath: '/blog/v1/', targetPath: '/blog/v2/', statusCode: 301, isActive: true },
      { id: '2', sourcePath: '/blog/v2/', targetPath: '/blog/v3/', statusCode: 301, isActive: true }
    ];

    const result = simulateChainFlattening(initial, '/blog/v3/', '/blog/v4/');

    const ruleV1 = result.rules.find((r) => r.sourcePath === '/blog/v1/');
    const ruleV2 = result.rules.find((r) => r.sourcePath === '/blog/v2/');
    const ruleV3 = result.rules.find((r) => r.sourcePath === '/blog/v3/');

    expect(ruleV1?.targetPath).toBe('/blog/v4/');
    expect(ruleV2?.targetPath).toBe('/blog/v4/');
    expect(ruleV3?.targetPath).toBe('/blog/v4/');
  });

  it('breaks infinite redirect loops like A -> B when B is renamed back to A', () => {
    const initial: PureRedirectRule[] = [
      { id: '1', sourcePath: '/blog/slug-a/', targetPath: '/blog/slug-b/', statusCode: 301, isActive: true }
    ];

    // User attempts to rename slug-b back to slug-a
    const result = simulateChainFlattening(initial, '/blog/slug-b/', '/blog/slug-a/');

    // The old rule slug-a -> slug-b must be deleted so there is no loop!
    const ruleA = result.rules.find((r) => r.sourcePath === '/blog/slug-a/');
    const ruleB = result.rules.find((r) => r.sourcePath === '/blog/slug-b/');

    expect(ruleA).toBeUndefined(); // Deleted
    expect(ruleB?.targetPath).toBe('/blog/slug-a/');
  });

  it('rejects or ignores self-redirects A -> A without creating corrupt rules', () => {
    const initial: PureRedirectRule[] = [];
    const result = simulateChainFlattening(initial, '/blog/same-slug/', '/blog/same-slug/');

    expect(result.rules.length).toBe(0);
    expect(result.finalSource).toBe('/blog/same-slug/');
    expect(result.finalTarget).toBe('/blog/same-slug/');
  });
});
