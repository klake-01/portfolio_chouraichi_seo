import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ArticlesLibraryView } from '../../src/pages/admin/cms/ArticlesLibraryView';
import { CmsArticle, CmsCategory } from '../../src/pages/admin/cms/types';

const mockCategory: CmsCategory = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'SEO Technique',
  slug: 'seo-technique',
  language: 'fr',
  siloPath: '/seo/',
  _count: { articles: 1 }
};

const baseFrArticle: CmsArticle = {
  id: '22222222-2222-4222-8222-222222222222',
  translationGroupId: '33333333-3333-4333-8333-333333333333',
  language: 'fr',
  title: 'Guide Audit Technique 2026',
  slug: 'guide-audit-technique-2026',
  excerpt: 'Résumé test FR',
  contentJson: { type: 'doc', content: [] },
  contentHtml: '<p></p>',
  wordCount: 450,
  readingTimeMinutes: 3,
  categoryId: mockCategory.id,
  category: mockCategory,
  authorId: '44444444-4444-4444-8444-444444444444',
  searchIntent: 'INFORMATIONAL',
  seoTitle: 'Guide Audit Technique 2026',
  metaDescription: 'Meta test',
  canonicalUrl: 'https://www.yassinechouraichi.com/blog/guide-audit-technique-2026/',
  robotsDirective: 'index,follow',
  technicalSeoScore: 84,
  editorialQualityScore: 80,
  status: 'DRAFT',
  versionNumber: 1,
  scheduledAt: null,
  publishedAt: null,
  deletedAt: null,
  createdAt: '2026-11-18T12:00:00.000Z',
  updatedAt: '2026-11-18T12:00:00.000Z',
  translationGroup: {
    id: '33333333-3333-4333-8333-333333333333',
    articles: [
      {
        id: '22222222-2222-4222-8222-222222222222',
        language: 'fr',
        slug: 'guide-audit-technique-2026',
        title: 'Guide Audit Technique 2026',
        status: 'DRAFT'
      }
    ]
  }
};

describe('ArticlesLibraryView (Phase 1 Component Gate)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';

      if (url === '/api/v1/admin/articles' && method === 'GET') {
        return new Response(JSON.stringify({ success: true, data: [baseFrArticle] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      if (url === '/api/v1/admin/categories' && method === 'GET') {
        return new Response(JSON.stringify({ success: true, data: [mockCategory] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      if (url === '/api/v1/admin/articles' && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}'));
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              ...baseFrArticle,
              id: '55555555-5555-4555-8555-555555555555',
              title: body.title,
              slug: body.slug
            }
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/create-translation') && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}'));
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              ...baseFrArticle,
              id: '66666666-6666-4666-8666-666666666666',
              language: body.targetLanguage,
              title: body.title,
              slug: body.slug
            }
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
    });

    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads articles and exposes Active/Trash toggle and 1-click translation trigger', async () => {
    const onCountChange = vi.fn();
    render(<ArticlesLibraryView onArticlesCountChange={onCountChange} />);

    await waitFor(() => {
      expect(screen.getAllByText('Guide Audit Technique 2026')[0]).toBeInTheDocument();
    });

    expect(onCountChange).toHaveBeenCalledWith(1);
    expect(screen.getByTestId('articles-view-active')).toBeInTheDocument();
    expect(screen.getByTestId('articles-view-trash')).toBeInTheDocument();
    fireEvent.click(screen.getAllByTestId('article-row-menu-btn')[0]);
    expect(screen.getAllByTestId('create-translation-btn')[0]).toBeInTheDocument();
  });

  it('auto-generates kebab-case slug from H1 title and posts new article payload', async () => {
    render(<ArticlesLibraryView />);

    await waitFor(() => {
      expect(screen.getByTestId('new-article-btn')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('new-article-btn'));
    expect(screen.getByTestId('article-form-modal')).toBeInTheDocument();

    const titleInput = screen.getByTestId('article-title-input') as HTMLInputElement;
    const slugInput = screen.getByTestId('article-slug-input') as HTMLInputElement;

    fireEvent.change(titleInput, { target: { value: 'Stratégie Core Web Vitals Maroc' } });
    expect(slugInput.value).toBe('strategie-core-web-vitals-maroc');

    fireEvent.click(screen.getByTestId('article-submit-btn'));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/admin/articles',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('opens the 1-click translation modal and dispatches paired sibling creation', async () => {
    render(<ArticlesLibraryView />);

    await waitFor(() => {
      expect(screen.getAllByTestId('article-row-menu-btn')[0]).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByTestId('article-row-menu-btn')[0]);
    fireEvent.click(screen.getByTestId('create-translation-btn'));
    expect(screen.getByTestId('translation-modal')).toBeInTheDocument();

    const enTitleInput = screen.getByTestId('translation-title-input') as HTMLInputElement;
    const enSlugInput = screen.getByTestId('translation-slug-input') as HTMLInputElement;

    fireEvent.change(enTitleInput, { target: { value: 'Technical SEO Guide Morocco' } });
    expect(enSlugInput.value).toBe('technical-seo-guide-morocco');

    fireEvent.click(screen.getByTestId('translation-submit-btn'));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/v1/admin/articles/${baseFrArticle.id}/create-translation`,
        expect.objectContaining({ method: 'POST' })
      );
    });
  });
});
