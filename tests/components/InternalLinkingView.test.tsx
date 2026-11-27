import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { InternalLinkingView } from '../../src/pages/admin/cms/InternalLinkingView';

describe('InternalLinkingView Component (Phase 5 RTL Gate)', () => {
  const mockGraphData = {
    nodes: [
      {
        id: 'p-1',
        urlPath: '/',
        canonicalUrl: 'https://www.yassinechouraichi.com/',
        language: 'fr',
        pageType: 'HOME',
        title: 'Accueil',
        incomingLinksCount: 5,
        outgoingLinksCount: 10,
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
        incomingLinksCount: 0,
        outgoingLinksCount: 0,
        isIndexable: true
      }
    ],
    edges: [
      {
        id: 'l-1',
        sourcePageId: 'p-1',
        targetPageId: 'p-orphan',
        anchorText: 'guide crawler google',
        anchorType: 'NATURAL',
        isContextual: true,
        sourcePage: { id: 'p-1', urlPath: '/', title: 'Accueil' },
        targetPage: { id: 'p-orphan', urlPath: '/seo/guide-crawler/', title: 'Guide Crawler' }
      }
    ],
    stats: {
      totalPages: 2,
      totalLinks: 1,
      orphanPagesCount: 1,
      orphanPages: [
        {
          id: 'p-orphan',
          urlPath: '/seo/guide-crawler/',
          canonicalUrl: 'https://www.yassinechouraichi.com/seo/guide-crawler/',
          language: 'fr',
          pageType: 'CHILD_PAGE',
          title: 'Guide Crawler',
          siloPath: '/seo/',
          incomingLinksCount: 0,
          outgoingLinksCount: 0,
          isIndexable: true
        }
      ],
      avgInDegree: 0.5,
      siloClusters: [
        {
          siloPath: '/seo/',
          totalPages: 1,
          intraSiloLinks: 0,
          crossSiloLinks: 1,
          orphanPagesCount: 1
        }
      ],
      anchorConcentrationAlerts: []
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

  it('renders graph metrics cards and orphan pages alert banner', async () => {
    render(<InternalLinkingView />);

    await waitFor(() => {
      expect(screen.getByTestId('internal-linking-view')).toBeInTheDocument();
      expect(screen.getByTestId('total-pages-card')).toBeInTheDocument();
      expect(screen.getByTestId('total-links-card')).toBeInTheDocument();
      expect(screen.getByTestId('orphan-pages-card')).toBeInTheDocument();
      expect(screen.getByTestId('orphan-count')).toHaveTextContent('1');
      expect(screen.getByTestId('orphan-pages-banner')).toBeInTheDocument();
    });

    expect(screen.getAllByText('/seo/guide-crawler/').length).toBeGreaterThan(0);
  });

  it('renders create link action button and subtabs', async () => {
    render(<InternalLinkingView />);

    await waitFor(() => {
      expect(screen.getByTestId('create-internal-link-btn')).toBeInTheDocument();
      expect(screen.getByText('Pages du Site (2)')).toBeInTheDocument();
      expect(screen.getByText('Pages Orphelines (1)')).toBeInTheDocument();
    });
  });
});
