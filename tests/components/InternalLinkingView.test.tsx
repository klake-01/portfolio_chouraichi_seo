import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { InternalLinkingView } from '../../src/pages/admin/cms/InternalLinkingView';

describe('InternalLinkingView Component (Phase 5 RTL Gate)', () => {
  const mockGraphData = {
    generatedAt: new Date().toISOString(),
    pages: [
      {
        id: 'p-1',
        urlPath: '/',
        title: 'Accueil',
        pageType: 'HOME',
        language: 'fr',
        siloPath: null,
        primaryKeyword: 'consultant seo',
        articleId: null,
        isIndexable: true,
        incoming: 5,
        incomingCta: 0,
        outgoing: 10
      },
      {
        id: 'p-orphan',
        urlPath: '/seo/guide-crawler/',
        title: 'Guide Crawler',
        pageType: 'CHILD_PAGE',
        language: 'fr',
        siloPath: '/seo/',
        primaryKeyword: 'guide crawler google',
        articleId: null,
        isIndexable: true,
        incoming: 0,
        incomingCta: 0,
        outgoing: 0
      }
    ],
    links: [
      {
        id: 'l-1',
        sourceArticleId: null,
        sourceTitle: 'Accueil',
        sourcePath: '/',
        targetPageId: 'p-orphan',
        targetTitle: 'Guide Crawler',
        targetPath: '/seo/guide-crawler/',
        targetType: 'CHILD_PAGE',
        anchorText: 'guide crawler google',
        anchorType: 'EXACT',
        contextSnippet: 'Découvrez notre guide crawler google pour optimiser.',
        isContextual: true
      }
    ],
    brokenLinks: [],
    anchorAlerts: [],
    articleScores: [],
    stats: {
      pages: 2,
      liveArticles: 1,
      contextualLinks: 1,
      ctaLinks: 0,
      articlesWithoutIncoming: 0,
      articlesUnderLinked: 1,
      moneyPagesWithoutLinks: 1,
      brokenLinks: 0,
      redirectedLinks: 0,
      avgOutgoingPerArticle: 1,
      linkScore: 82
    }
  };

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('/api/v1/admin/internal-links/graph')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockGraphData
            })
          });
        }
        if (url.includes('/api/v1/admin/articles')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: { articles: [] }
            })
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: {} })
        });
      })
    );
  });

  it('renders graph metrics cards and orphan pages count', async () => {
    render(<InternalLinkingView />);

    await waitFor(() => {
      expect(screen.getByTestId('internal-linking-view')).toBeInTheDocument();
      expect(screen.getByTestId('total-pages-card')).toBeInTheDocument();
      expect(screen.getByTestId('total-links-card')).toBeInTheDocument();
      expect(screen.getByTestId('orphan-pages-card')).toBeInTheDocument();
      expect(screen.getByTestId('orphan-count')).toHaveTextContent('1');
    });

    expect(screen.getByText('Score de maillage')).toBeInTheDocument();
  });

  it('renders subtabs and navigates to pages view with add URLs capability', async () => {
    render(<InternalLinkingView />);

    await waitFor(() => {
      expect(screen.getByTestId('tab-sub-todo')).toBeInTheDocument();
      expect(screen.getByTestId('tab-sub-pages')).toBeInTheDocument();
      expect(screen.getByTestId('tab-sub-links')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('tab-sub-pages'));
    expect(screen.getByTestId('add-urls-btn')).toBeInTheDocument();
    expect(screen.getByTestId('linking-page-search')).toBeInTheDocument();
  });
});
