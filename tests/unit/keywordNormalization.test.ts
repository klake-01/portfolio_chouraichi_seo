import { describe, it, expect } from 'vitest';
import {
  normalizeKeyword,
  normalizeKeywordAscii,
  normalizeCountryCode,
  parseKeywordCsvLines
} from '../../src/utils/keywordUtils';
import { evaluateWorkspaceCannibalization } from '../../backend/src/utils/keywordCannibalization';

describe('Keyword Normalization, GLOBAL Country Default & Cannibalization Logic (Phase 3 Unit Gate)', () => {
  describe('Normalization & Country Default Helpers', () => {
    it('normalizes whitespace, casing, apostrophes, and strips accents cleanly', () => {
      expect(normalizeKeyword("  L’Audit   SEO  Technique  au   Maroc ")).toBe(
        "l'audit seo technique au maroc"
      );
      expect(normalizeKeywordAscii('Référencement Naturel à Casablanca')).toBe(
        'referencement naturel a casablanca'
      );
    });

    it('defaults null, undefined, and empty country codes to non-nullable GLOBAL', () => {
      expect(normalizeCountryCode(undefined)).toBe('GLOBAL');
      expect(normalizeCountryCode(null)).toBe('GLOBAL');
      expect(normalizeCountryCode('')).toBe('GLOBAL');
      expect(normalizeCountryCode('   ')).toBe('GLOBAL');
      expect(normalizeCountryCode('ma')).toBe('MA');
      expect(normalizeCountryCode(' fr ')).toBe('FR');
    });

    it('parses CSV lines ignoring headers and applying GLOBAL when country column is blank', () => {
      const csv = [
        'keyword,language,country,searchVolume,keywordDifficulty,cpcUsd,searchIntent',
        'audit seo technique,fr,MA,720,28,4.5,COMMERCIAL',
        'core web vitals guide,en,,540,21,,INFORMATIONAL'
      ].join('\n');

      const rows = parseKeywordCsvLines(csv);
      expect(rows).toHaveLength(2);
      expect(rows[0]).toEqual({
        keywordText: 'audit seo technique',
        language: 'fr',
        country: 'MA',
        searchVolume: 720,
        keywordDifficulty: 28,
        cpcUsd: 4.5,
        searchIntent: 'COMMERCIAL'
      });
      expect(rows[1].country).toBe('GLOBAL');
      expect(rows[1].language).toBe('en');
      expect(rows[1].searchVolume).toBe(540);
    });
  });

  describe('2-Tier Cannibalization Engine Pure Evaluation', () => {
    it('detects Tier-1 PRIMARY collisions in same language and Tier-2 commercial silo matches without FR/EN false positives', () => {
      const kwFrId = 'kw-fr-1';
      const kwEnId = 'kw-en-1';

      const result = evaluateWorkspaceCannibalization(
        [
          {
            id: kwFrId,
            keywordText: 'audit SEO Maroc',
            normalizedKeyword: 'audit seo maroc',
            language: 'fr',
            articles: [
              {
                articleId: 'art-fr-1',
                targetType: 'PRIMARY',
                article: {
                  id: 'art-fr-1',
                  title: 'Guide Audit SEO 1',
                  slug: 'guide-1',
                  language: 'fr',
                  status: 'DRAFT',
                  searchIntent: 'COMMERCIAL',
                  deletedAt: null
                }
              },
              {
                articleId: 'art-fr-2',
                targetType: 'PRIMARY',
                article: {
                  id: 'art-fr-2',
                  title: 'Guide Audit SEO 2',
                  slug: 'guide-2',
                  language: 'fr',
                  status: 'PUBLISHED',
                  searchIntent: 'COMMERCIAL',
                  deletedAt: null
                }
              }
            ]
          },
          {
            id: kwEnId,
            keywordText: 'comprehensive SEO audit',
            normalizedKeyword: 'comprehensive seo audit',
            language: 'en',
            articles: [
              {
                articleId: 'art-en-1',
                targetType: 'SECONDARY',
                article: {
                  id: 'art-en-1',
                  title: 'English Audit Guide',
                  slug: 'en-audit-guide',
                  language: 'en',
                  status: 'DRAFT',
                  searchIntent: 'INFORMATIONAL',
                  deletedAt: null
                }
              }
            ]
          }
        ],
        [
          {
            id: 'sp-fr-audit',
            urlPath: '/seo/audit-seo/',
            title: 'Audit SEO Maroc',
            language: 'fr',
            pageType: 'CHILD_SILO',
            primaryKeyword: 'audit SEO Maroc',
            articleId: null
          }
        ]
      );

      expect(result.tier1Conflicts).toHaveLength(1);
      expect(result.tier1Conflicts[0].code).toBe('TIER1_PRIMARY_ARTICLE_CONFLICT');
      expect(result.tier1Conflicts[0].conflictingArticles).toHaveLength(2);

      expect(result.tier2Conflicts).toHaveLength(1);
      expect(result.tier2Conflicts[0].code).toBe('TIER2_COMMERCIAL_SILO_CONFLICT');
      expect(result.tier2Conflicts[0].severity).toBe('CRITICAL');
      expect(result.tier2Conflicts[0].conflictingSitePage?.urlPath).toBe('/seo/audit-seo/');
      expect(result.alertsByKeywordId[kwEnId]).toBeUndefined();
    });
  });
});
