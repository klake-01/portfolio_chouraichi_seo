import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import { SeoAuditsView } from '../../src/pages/admin/cms/SeoAuditsView';

describe('SeoAuditsView Component (Phase 5 RTL Gate)', () => {
  const mockArticles = [
    {
      id: 'art-1',
      title: 'Guide Audit SEO Technique Casablanca',
      slug: 'guide-audit-seo-technique-casablanca',
      language: 'fr',
      technicalSeoScore: 92,
      editorialQualityScore: 88,
      status: 'PUBLISHED',
      updatedAt: '2026-11-28T12:00:00Z'
    }
  ];

  const mockAudit = {
    id: 'audit-1',
    articleId: 'art-1',
    technicalScore: 92,
    editorialScore: 88,
    passedRulesCount: 24,
    failedRulesCount: 3,
    advisoryCount: 7,
    categoryScoresJson: {
      TECHNICAL_SEO: { earned: 8, max: 8, percentage: 100, passedCount: 2, totalCount: 2 },
      METADATA: { earned: 12, max: 14, percentage: 86, passedCount: 3, totalCount: 4 }
    },
    results: [
      {
        id: 'res-1',
        ruleId: 'META_TITLE_PRESENT',
        passed: true,
        isAdvisory: false,
        scoreEarned: 5,
        maxScore: 5,
        findingDetails: 'Titre SEO configuré',
        recommendation: '',
        rule: {
          id: 'META_TITLE_PRESENT',
          name: 'Balise SEO Title Configurée',
          category: 'METADATA',
          severity: 'CRITICAL',
          weight: 5,
          isAdvisory: false,
          description: 'Un titre SEO distinct et pertinent est défini.'
        }
      },
      {
        id: 'res-2',
        ruleId: 'META_TITLE_DISPLAY',
        passed: true,
        isAdvisory: true,
        scoreEarned: 2,
        maxScore: 2,
        findingDetails: 'Longueur idéale de 55 caractères (50-60 car.)',
        recommendation: '',
        rule: {
          id: 'META_TITLE_DISPLAY',
          name: "Fenêtre d'Affichage SERP Title (50–60 car.)",
          category: 'METADATA',
          severity: 'NOTICE',
          weight: 2,
          isAdvisory: true,
          description: 'Recommandation visuelle Google SERP pour éviter la troncature.'
        }
      }
    ]
  };

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('/api/v1/admin/seo/overview')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockArticles.map((a) => ({
                id: a.id,
                title: a.title,
                slug: a.slug,
                language: a.language,
                updatedAt: a.updatedAt,
                audit: mockAudit
              }))
            })
          });
        }
        if (url.includes('/api/v1/admin/articles') && !url.includes('seo-audit')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: { articles: mockArticles }
            })
          });
        }
        if (url.includes('/seo-audit')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockAudit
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

  it('renders SeoAuditsView with Score Global, Score A, and Score B cards', async () => {
    render(<SeoAuditsView />);

    await waitFor(() => {
      expect(screen.getByTestId('seo-audits-view')).toBeInTheDocument();
      expect(screen.getByTestId('overall-score-card')).toBeInTheDocument();
      expect(screen.getByTestId('score-a-card')).toBeInTheDocument();
      expect(screen.getByTestId('score-b-card')).toBeInTheDocument();
    });

    expect(within(screen.getByTestId('score-a-card')).getByText('Technique')).toBeInTheDocument();
    expect(within(screen.getByTestId('score-b-card')).getByText('Éditorial')).toBeInTheDocument();
  });

  it('renders deterministic rules breakdown table and 1-click audit button', async () => {
    render(<SeoAuditsView />);

    await waitFor(() => {
      expect(screen.getByTestId('run-seo-audit-btn')).toBeInTheDocument();
      expect(screen.getByTestId('rules-list')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('audit-rules-view-all'));
    expect(screen.getByTestId('rule-row-META_TITLE_PRESENT')).toBeInTheDocument();

    expect(screen.getByText('Balise SEO Title Configurée')).toBeInTheDocument();
  });
});
