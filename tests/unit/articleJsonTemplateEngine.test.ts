import { describe, it, expect } from 'vitest';
import {
  generateBlankMasterTemplate,
  validateMasterTemplate,
  convertTiptapDocToTemplateBlocks,
  convertTemplateBlocksToTiptapDoc,
  exportArticleToMasterTemplate,
  TemplateBlock
} from '../../src/utils/articleJsonTemplateEngine';
import { CmsArticle, TiptapDoc } from '../../src/pages/admin/cms/types';

describe('Article JSON Template Engine (Unit Tests)', () => {
  it('should generate a valid French blank master template', () => {
    const frTemplate = generateBlankMasterTemplate('fr');
    expect(frTemplate.meta.language).toBe('fr');
    expect(frTemplate.meta.title).toBeTruthy();
    expect(frTemplate.content.sections.length).toBeGreaterThan(0);

    const validation = validateMasterTemplate(frTemplate);
    expect(validation.success).toBe(true);
    if (validation.success) {
      expect(validation.data.keywords.primary.keywordText).toBe('guide seo technique');
    }
  });

  it('should generate a valid English blank master template', () => {
    const enTemplate = generateBlankMasterTemplate('en');
    expect(enTemplate.meta.language).toBe('en');
    expect(enTemplate.meta.title).toContain('Complete Guide');
    expect(enTemplate.keywords.primary.country).toBe('US');

    const validation = validateMasterTemplate(enTemplate);
    expect(validation.success).toBe(true);
  });

  it('should reject invalid template data with descriptive error paths', () => {
    const invalidData = {
      meta: {
        language: 'de', // unsupported
        title: '', // empty title
        slug: ''
      },
      content: {
        sections: [] // empty sections
      }
    };

    const validation = validateMasterTemplate(invalidData);
    expect(validation.success).toBe(false);
    if (!validation.success) {
      expect(validation.errors.length).toBeGreaterThan(0);
      const combined = validation.errors.join(' | ');
      expect(combined).toContain('meta.language');
      expect(combined).toContain('meta.title');
    }
  });

  it('should convert template blocks to Tiptap doc and roundtrip accurately', () => {
    const blocks: TemplateBlock[] = [
      {
        type: 'heading',
        level: 2,
        text: 'Section Architecture Crawl',
        id: 'section-crawl'
      },
      {
        type: 'paragraph',
        text: 'Le crawl budget dépend directement de la performance serveur.'
      },
      {
        type: 'bulletList',
        items: ['Point 1 : Fastify', 'Point 2 : Redis', 'Point 3 : Indexation']
      },
      {
        type: 'table',
        headers: ['Critère', 'Score'],
        rows: [
          ['TTFB', '120ms'],
          ['LCP', '1.8s']
        ]
      },
      {
        type: 'ctaBlock',
        ctaType: 'AUDIT',
        title: 'Demander un audit',
        description: 'Audit complet',
        buttonText: 'Réserver',
        destinationUrl: '/book-a-call/'
      },
      {
        type: 'faqAccordionBlock',
        items: [
          { question: 'Q1 ?', answer: 'R1.' },
          { question: 'Q2 ?', answer: 'R2.' }
        ]
      }
    ];

    const tiptapDoc = convertTemplateBlocksToTiptapDoc(blocks);
    expect(tiptapDoc.type).toBe('doc');
    expect(tiptapDoc.content.length).toBe(6);

    const backToBlocks = convertTiptapDocToTemplateBlocks(tiptapDoc);
    expect(backToBlocks.length).toBe(6);
    expect(backToBlocks[0].type).toBe('heading');
    expect((backToBlocks[0] as any).text).toBe('Section Architecture Crawl');
    expect(backToBlocks[2].type).toBe('bulletList');
    expect((backToBlocks[2] as any).items).toEqual(['Point 1 : Fastify', 'Point 2 : Redis', 'Point 3 : Indexation']);
    expect(backToBlocks[4].type).toBe('ctaBlock');
    expect((backToBlocks[5] as any).items.length).toBe(2);
  });

  it('should export an existing CmsArticle into a valid master JSON template', () => {
    const sampleDoc: TiptapDoc = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2, id: 'h2-sample' },
          content: [{ type: 'text', text: 'Introduction au Silo' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Ceci est le premier paragraphe du guide.' }]
        }
      ]
    };

    const sampleArticle: CmsArticle = {
      id: 'art-123',
      translationGroupId: 'tg-123',
      language: 'fr',
      title: 'Article Test Exportation JSON',
      slug: 'article-test-exportation-json',
      excerpt: 'Chapo introductif',
      contentJson: sampleDoc,
      contentHtml: '<h2>Introduction au Silo</h2><p>Ceci est le premier paragraphe du guide.</p>',
      wordCount: 120,
      readingTimeMinutes: 1,
      categoryId: 'cat-1',
      category: {
        id: 'cat-1',
        name: 'SEO Technique',
        slug: 'seo-technique',
        language: 'fr'
      },
      authorId: 'auth-1',
      searchIntent: 'INFORMATIONAL',
      seoTitle: 'Article Test Exportation JSON | SEO YC',
      metaDescription: 'Description meta test pour export.',
      robotsDirective: 'index, follow',
      technicalSeoScore: 92,
      editorialQualityScore: 88,
      status: 'PUBLISHED',
      versionNumber: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      keywords: [
        {
          targetType: 'PRIMARY',
          keyword: {
            id: 'kw-1',
            keywordText: 'exportation json seo',
            normalizedKeyword: 'exportation json seo',
            language: 'fr',
            country: 'MA',
            searchVolume: 500
          }
        },
        {
          targetType: 'SECONDARY',
          keyword: {
            id: 'kw-2',
            keywordText: 'modele article json',
            normalizedKeyword: 'modele article json',
            language: 'fr',
            country: 'MA',
            searchVolume: 200
          }
        }
      ]
    };

    const exported = exportArticleToMasterTemplate(sampleArticle, sampleDoc);
    expect(exported.meta.title).toBe('Article Test Exportation JSON');
    expect(exported.keywords.primary.keywordText).toBe('exportation json seo');
    expect(exported.keywords.secondary.length).toBe(1);
    expect(exported.content.sections.length).toBe(2);

    const validation = validateMasterTemplate(exported);
    expect(validation.success).toBe(true);
  });
});
