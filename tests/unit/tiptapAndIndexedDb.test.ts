import { describe, it, expect } from 'vitest';
import {
  extractHeadingOutline,
  validateHeadingHierarchy,
  serializeTiptapDocToHtml,
  computeDocWordStats,
  createHeadingBlock,
  createParagraphBlock,
  createCtaBlock,
  createFaqBlock
} from '../../src/utils/tiptapDocumentEngine';
import { sanitizeArticleHtml as sanitizeFrontendHtml } from '../../src/utils/articleUtils';
import { sanitizeArticleHtml as sanitizeBackendHtml } from '../../backend/src/utils/articleUtils';
import {
  saveDraftToIndexedDb,
  getDraftFromIndexedDb,
  markDraftSyncedInIndexedDb,
  removeDraftFromIndexedDb,
  hasUnsyncedNewerDraft
} from '../../src/utils/cmsIndexedDbRecovery';
import { TiptapDoc } from '../../src/pages/admin/cms/types';

describe('Tiptap Document Engine, XSS Sanitizer & IndexedDB Recovery (Phase 2 Unit Gate)', () => {
  describe('Heading Outline & Hierarchy Validator', () => {
    it('accepts clean H2 -> H3 -> H4 hierarchy with zero warnings', () => {
      const doc: TiptapDoc = {
        type: 'doc',
        content: [
          createHeadingBlock(2, 'Introduction Technique'),
          createHeadingBlock(3, 'Analyse Core Web Vitals'),
          createHeadingBlock(4, 'Mesure du LCP')
        ]
      };

      const outline = extractHeadingOutline(doc);
      expect(outline).toHaveLength(3);
      expect(outline.map((o) => o.level)).toEqual([2, 3, 4]);
      expect(validateHeadingHierarchy(outline)).toEqual([]);
    });

    it('detects skipped H2 -> H4 levels, leading H3 before H2, and empty headings', () => {
      const badDoc: TiptapDoc = {
        type: 'doc',
        content: [
          createHeadingBlock(3, 'Sous-titre prématuré'),
          createHeadingBlock(2, 'Section valide'),
          createHeadingBlock(4, 'Saut illégal H2 vers H4'),
          createHeadingBlock(2, '')
        ]
      };

      const outline = extractHeadingOutline(badDoc);
      const issues = validateHeadingHierarchy(outline);
      expect(issues.length).toBeGreaterThanOrEqual(3);
      expect(issues.some((i) => i.message.includes('premier sous-titre'))).toBe(true);
      expect(issues.some((i) => i.message.includes('Saut de niveau hiérarchique'))).toBe(true);
      expect(issues.some((i) => i.message.includes('vide'))).toBe(true);
    });
  });

  describe('Custom Tiptap Node HTML Serialization & Word Stats', () => {
    it('serializes custom ctaBlock, faqAccordionBlock, imageFigure & computes word stats cleanly', () => {
      const doc: TiptapDoc = {
        type: 'doc',
        content: [
          createHeadingBlock(2, 'Audit SEO Technique'),
          createParagraphBlock('Optimisation complète pour le marché marocain.'),
          createCtaBlock({
            id: 'tpl-1',
            name: 'Audit Express',
            ctaType: 'AUDIT',
            title: 'Obtenez votre Audit SEO',
            description: 'Analyse sous 48h.',
            buttonText: 'Réserver',
            destinationUrl: '/book-a-call/',
            language: 'fr',
            visualStyle: 'MINT_HIGHLIGHT',
            trackingId: 'cta-audit-1'
          }),
          createFaqBlock(),
          {
            type: 'imageFigure',
            attrs: {
              mediaId: '11111111-1111-4111-8111-111111111111',
              src: '/uploads/audit.png',
              webpUrl: '/uploads/audit.webp',
              avifUrl: '/uploads/audit.avif',
              alt: 'Architecture SEO'
            }
          }
        ]
      };

      const html = serializeTiptapDocToHtml(doc);
      expect(html).toContain('<h2 id="audit-seo-technique">Audit SEO Technique</h2>');
      expect(html).toContain('data-cms-block="cta"');
      expect(html).toContain('data-cms-block="faq"');
      expect(html).toContain('<source srcset="/uploads/audit.avif" type="image/avif" />');
      expect(html).toContain('<source srcset="/uploads/audit.webp" type="image/webp" />');

      const stats = computeDocWordStats(doc);
      expect(stats.wordCount).toBeGreaterThan(20);
      expect(stats.readingTimeMinutes).toBeGreaterThanOrEqual(1);
    });
  });

  describe('HTML XSS Sanitizer Parity', () => {
    it('strips <script>, <iframe>, on* event attributes and javascript: URIs', () => {
      const dirty =
        '<p>Bon contenu</p><script>alert(1)</script><iframe src="https://evil.com"></iframe><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">Lien</a>';

      const cleanFront = sanitizeFrontendHtml(dirty);
      const cleanBack = sanitizeBackendHtml(dirty);

      for (const cleaned of [cleanFront, cleanBack]) {
        expect(cleaned).toContain('<p>Bon contenu</p>');
        expect(cleaned.toLowerCase()).not.toContain('<script');
        expect(cleaned.toLowerCase()).not.toContain('<iframe');
        expect(cleaned.toLowerCase()).not.toContain('onerror=');
        expect(cleaned.toLowerCase()).not.toContain('javascript:');
      }
    });
  });

  describe('Asynchronous IndexedDB Recovery Store', () => {
    it('persists unsynced drafts, detects crash-recovery eligibility, marks synced, and deletes cleanly', async () => {
      const id = '99999999-9999-4999-8999-999999999999';
      await removeDraftFromIndexedDb(id);

      const sampleDoc: TiptapDoc = {
        type: 'doc',
        content: [createParagraphBlock('Contenu rédigé hors-ligne')]
      };

      await saveDraftToIndexedDb({
        articleId: id,
        baseVersion: 2,
        title: 'Brouillon Crash Test',
        slug: 'brouillon-crash-test',
        excerpt: null,
        seoTitle: null,
        metaDescription: null,
        categoryId: null,
        searchIntent: 'INFORMATIONAL',
        contentJson: sampleDoc,
        contentHtml: '<p>Contenu rédigé hors-ligne</p>',
        updatedAt: '2026-11-19T00:30:00.000Z',
        synced: false
      });

      const fetched = await getDraftFromIndexedDb(id);
      expect(fetched).not.toBeNull();
      expect(fetched!.title).toBe('Brouillon Crash Test');
      expect(hasUnsyncedNewerDraft(fetched, 2, '2026-11-19T00:25:00.000Z')).toBe(true);

      await markDraftSyncedInIndexedDb(id, 3, '2026-11-19T00:31:00.000Z');
      const synced = await getDraftFromIndexedDb(id);
      expect(synced!.synced).toBe(true);
      expect(synced!.baseVersion).toBe(3);
      expect(hasUnsyncedNewerDraft(synced, 3, '2026-11-19T00:31:00.000Z')).toBe(false);

      await removeDraftFromIndexedDb(id);
      expect(await getDraftFromIndexedDb(id)).toBeNull();
    });
  });
});
