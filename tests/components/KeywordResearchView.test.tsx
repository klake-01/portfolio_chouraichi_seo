import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { KeywordResearchView } from '../../src/pages/admin/cms/KeywordResearchView';
import { CmsKeyword } from '../../src/pages/admin/cms/types';

const sampleKeyword: CmsKeyword = {
  id: '11111111-1111-4111-8111-111111111111',
  keywordText: 'audit SEO Maroc',
  normalizedKeyword: 'audit seo maroc',
  language: 'fr',
  country: 'GLOBAL',
  searchIntent: 'COMMERCIAL',
  searchVolume: 950,
  keywordDifficulty: 32,
  cpcUsd: 3.4,
  source: 'Manual',
  metrics: [
    {
      id: 'm-2',
      keywordId: '11111111-1111-4111-8111-111111111111',
      searchVolume: 950,
      keywordDifficulty: 32,
      source: 'Manual',
      recordedAt: '2026-11-19T00:10:00.000Z'
    },
    {
      id: 'm-1',
      keywordId: '11111111-1111-4111-8111-111111111111',
      searchVolume: 720,
      keywordDifficulty: 30,
      source: 'Manual',
      recordedAt: '2026-11-10T00:10:00.000Z'
    }
  ],
  articles: [],
  cannibalizationAlerts: [
    {
      tier: 'TIER_2_COMMERCIAL_SILO',
      severity: 'CRITICAL',
      code: 'TIER2_COMMERCIAL_SILO_CONFLICT',
      keywordId: '11111111-1111-4111-8111-111111111111',
      keywordText: 'audit SEO Maroc',
      language: 'fr',
      message: 'Cannibalisation Tier 2 Silo : appartient déjà à /seo/audit-seo/',
      recommendation: 'Lier vers /seo/audit-seo/',
      conflictingSitePage: {
        urlPath: '/seo/audit-seo/',
        title: 'Audit SEO Maroc',
        pageType: 'CHILD_SILO',
        primaryKeyword: 'audit SEO Maroc'
      }
    }
  ]
};

describe('KeywordResearchView (Phase 3 Component Gate)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';

      if (url === '/api/v1/admin/keywords' && method === 'GET') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              keywords: [sampleKeyword],
              summary: {
                totalKeywords: 1,
                totalSnapshots: 2,
                tier1Count: 0,
                tier2Count: 1,
                intentOverlapCount: 0
              },
              cannibalization: {
                tier1Conflicts: [],
                tier2Conflicts: sampleKeyword.cannibalizationAlerts,
                intentOverlapWarnings: []
              }
            }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url === '/api/v1/admin/articles' && method === 'GET') {
        return new Response(JSON.stringify({ success: true, data: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      if (url === '/api/v1/admin/keywords' && method === 'POST') {
        return new Response(
          JSON.stringify({ success: true, data: { created: true, keyword: sampleKeyword } }),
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

  it('renders keywords vault with GLOBAL country badge, snapshot history drawer & Tier-2 silo alerts', async () => {
    render(<KeywordResearchView />);

    await waitFor(() => {
      expect(screen.getByTestId('keywords-tab-keywords')).toHaveTextContent('1');
    });

    fireEvent.click(screen.getByTestId('keywords-tab-issues'));
    expect(screen.getByTestId('cannibalization-alerts-panel')).toBeInTheDocument();
    expect(screen.getByText(/Page commerciale \/seo\/audit-seo\//)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('keywords-tab-keywords'));
    expect(screen.getAllByText('audit SEO Maroc').length).toBeGreaterThan(0);
    expect(screen.getByTestId(`keyword-country-badge-${sampleKeyword.id}`)).toHaveTextContent('GLOBAL');

    fireEvent.click(screen.getByTestId(`keyword-history-btn-${sampleKeyword.id}`));
    expect(screen.getByTestId(`keyword-history-panel-${sampleKeyword.id}`)).toBeInTheDocument();
  });

  it('opens keyword upsert modal and submits normalized payload', async () => {
    render(<KeywordResearchView />);

    await waitFor(() => {
      expect(screen.getByTestId('new-keyword-btn')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('new-keyword-btn'));
    expect(screen.getByTestId('keyword-form-modal')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('keyword-text-input'), {
      target: { value: 'seo ecommerce maroc' }
    });
    fireEvent.change(screen.getByTestId('keyword-volume-input'), { target: { value: '480' } });
    fireEvent.change(screen.getByTestId('keyword-kd-input'), { target: { value: '24' } });

    fireEvent.click(screen.getByTestId('keyword-submit-btn'));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/admin/keywords',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });
});
