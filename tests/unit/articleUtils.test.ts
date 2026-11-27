import { describe, it, expect } from 'vitest';
import {
  slugifyArticleTitle,
  buildCanonicalArticleUrl,
  formatArticleStatusLabel
} from '../../src/utils/articleUtils';
import {
  slugifyText,
  calculateWordCountAndReadingTime,
  buildArticleUrlPath,
  buildArticleCanonicalUrl,
  extractTextFromContentJson
} from '../../backend/src/utils/articleUtils';

describe('Article Domain Utilities (Phase 1 Unit Gate)', () => {
  describe('slugifyArticleTitle & backend slugifyText parity', () => {
    it('normalizes French diacritics, casing, and punctuation to clean kebab-case', () => {
      const input = "L'audit SEO Technique à Casablanca : éèêàùçô (Guide 2026!)";
      expect(slugifyArticleTitle(input)).toBe('laudit-seo-technique-a-casablanca-eeeauco-guide-2026');
      expect(slugifyText(input)).toBe('laudit-seo-technique-a-casablanca-eeeauco-guide-2026');
    });

    it('truncates slugs at 120 characters and falls back to "article" when empty', () => {
      const longTitle = 'a'.repeat(160);
      expect(slugifyArticleTitle(longTitle).length).toBe(120);
      expect(slugifyText(longTitle).length).toBe(120);

      expect(slugifyArticleTitle('   !!!   ')).toBe('article');
      expect(slugifyText('')).toBe('article');
    });
  });

  describe('Canonical & URL Path builders (FR / EN bilingual isolation)', () => {
    it('generates /blog/<slug>/ for French and /en/blog/<slug>/ for English', () => {
      expect(buildArticleUrlPath('Audit SEO Maroc', 'fr')).toBe('/blog/audit-seo-maroc/');
      expect(buildArticleUrlPath('SEO Audit Morocco', 'en')).toBe('/en/blog/seo-audit-morocco/');

      expect(buildCanonicalArticleUrl('Audit SEO Maroc', 'fr')).toBe(
        'https://www.yassinechouraichi.com/blog/audit-seo-maroc/'
      );
      expect(buildCanonicalArticleUrl('SEO Audit Morocco', 'en')).toBe(
        'https://www.yassinechouraichi.com/en/blog/seo-audit-morocco/'
      );

      expect(buildArticleCanonicalUrl('Guide Core Web Vitals', 'fr')).toBe(
        'https://www.yassinechouraichi.com/blog/guide-core-web-vitals/'
      );
      expect(buildArticleCanonicalUrl('Core Web Vitals Guide', 'en')).toBe(
        'https://www.yassinechouraichi.com/en/blog/core-web-vitals-guide/'
      );
    });
  });

  describe('calculateWordCountAndReadingTime', () => {
    it('strips HTML tags & entities and computes reading time at 220 WPM', () => {
      expect(calculateWordCountAndReadingTime('')).toEqual({
        wordCount: 0,
        readingTimeMinutes: 1
      });

      const fiveWords = '<h1>Audit</h1><p>SEO&nbsp;technique rapide performant.</p>';
      expect(calculateWordCountAndReadingTime(fiveWords)).toEqual({
        wordCount: 5,
        readingTimeMinutes: 1
      });

      const twoHundredTwentyOneWords = `<p>${Array(221).fill('mot').join(' ')}</p>`;
      expect(calculateWordCountAndReadingTime(twoHundredTwentyOneWords)).toEqual({
        wordCount: 221,
        readingTimeMinutes: 2
      });
    });
  });

  describe('extractTextFromContentJson', () => {
    it('extracts plain text cleanly from nested Tiptap JSON nodes', () => {
      const tiptapDoc = {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: 'Architecture Silo' }]
          },
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Structure claire ' },
              { type: 'text', text: 'et maillage interne.' }
            ]
          }
        ]
      };

      expect(extractTextFromContentJson(tiptapDoc)).toBe(
        'Architecture Silo Structure claire et maillage interne.'
      );
      expect(extractTextFromContentJson(null)).toBe('');
    });
  });

  describe('formatArticleStatusLabel', () => {
    it('returns French editorial labels and valid badge styles for all 8 workflow statuses', () => {
      const expected: Array<[string, string]> = [
        ['IDEA', 'IDÉE'],
        ['DRAFT', 'BROUILLON'],
        ['AI_REVIEW', 'REVUE IA'],
        ['EDITORIAL_REVIEW', 'REVUE ÉDITO'],
        ['APPROVED', 'APPROUVÉ'],
        ['SCHEDULED', 'PLANIFIÉ'],
        ['PUBLISHED', 'PUBLIÉ'],
        ['ARCHIVED', 'ARCHIVÉ']
      ];

      for (const [status, label] of expected) {
        const res = formatArticleStatusLabel(status);
        expect(res.label).toBe(label);
        expect(res.badgeClass.length).toBeGreaterThan(0);
      }
    });
  });
});
