import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GscSearchConsoleView } from '../../src/pages/admin/cms/GscSearchConsoleView';

describe('GscSearchConsoleView', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders KPI strip, Pages/Queries/Opportunities tabs, and opens page detail drawer for assignment', async () => {
    let assignedAuditQuery = false;

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/v1/admin/cms/gsc/overview')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              connected: true,
              connectionStatus: 'CONNECTED',
              googleAccountEmail: 'seo@yassinechouraichi.com',
              propertyId: 'prop-1',
              propertyUri: 'sc-domain:yassinechouraichi.com',
              lastSyncedAt: '2026-12-04T11:00:00.000Z',
              dateStart: '2026-11-06',
              dateEnd: '2026-12-03',
              kpis: {
                totalClicks: 288,
                totalImpressions: 2800,
                avgCtr: 0.1028,
                avgPosition: 4.8,
                pagesWithTraffic: 4,
                matchedInventoryPages: 3,
                unmatchedUrlsCount: 1,
                totalUniqueQueries: 7,
                unassignedOpportunitiesCount: 1,
                cannibalizedQueriesCount: 1
              }
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/cms/gsc/pages/page-audit')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              page: {
                id: 'page-audit',
                urlPath: '/services/audit-seo-technique',
                canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
                title: 'Audit SEO Technique',
                h1: 'Audit SEO Technique',
                pageType: 'CHILD_SILO',
                language: 'fr',
                primaryKeyword: 'audit seo technique',
                articleId: null
              },
              propertyUri: 'sc-domain:yassinechouraichi.com',
              summary: { clicks: 100, impressions: 1360, ctr: 0.0735, averagePosition: 5.7 },
              assignedKeywords: [
                {
                  keywordId: 'kw-primary',
                  keywordText: 'audit seo technique',
                  normalizedKeyword: 'audit seo technique',
                  targetType: 'PRIMARY',
                  source: 'SEED',
                  searchVolume: 320,
                  keywordDifficulty: 34,
                  searchIntent: 'COMMERCIAL',
                  gsc: {
                    queryText: 'audit seo technique',
                    clicks: 64,
                    impressions: 690,
                    ctr: 0.092,
                    averagePosition: 4.1
                  }
                }
              ],
              observedQueries: [
                {
                  queryText: 'audit seo technique',
                  normalizedQuery: 'audit seo technique',
                  clicks: 64,
                  impressions: 690,
                  ctr: 0.092,
                  averagePosition: 4.1,
                  isAssigned: true,
                  assignedKeywordId: 'kw-primary',
                  assignedTargetType: 'PRIMARY'
                },
                {
                  queryText: 'prix audit seo technique',
                  normalizedQuery: 'prix audit seo technique',
                  clicks: 14,
                  impressions: 260,
                  ctr: 0.0538,
                  averagePosition: 7.8,
                  isAssigned: assignedAuditQuery,
                  assignedKeywordId: assignedAuditQuery ? 'kw-new' : null,
                  assignedTargetType: assignedAuditQuery ? 'SECONDARY' : null
                }
              ]
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/cms/gsc/pages')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              propertyUri: 'sc-domain:yassinechouraichi.com',
              items: [
                {
                  canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
                  urlPath: '/services/audit-seo-technique',
                  sitePageId: 'page-audit',
                  articleId: null,
                  title: 'Audit SEO Technique',
                  pageType: 'CHILD_SILO',
                  language: 'fr',
                  primaryKeyword: 'audit seo technique',
                  assignedKeywordsCount: assignedAuditQuery ? 2 : 1,
                  clicks: 100,
                  impressions: 1360,
                  ctr: 0.0735,
                  averagePosition: 5.7,
                  queryCount: 3,
                  topQuery: {
                    queryText: 'audit seo technique',
                    clicks: 64,
                    impressions: 690,
                    position: 4.1
                  },
                  inInventory: true
                }
              ]
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/cms/gsc/queries')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              propertyUri: 'sc-domain:yassinechouraichi.com',
              items: [
                {
                  queryText: 'prix audit seo technique',
                  normalizedQuery: 'prix audit seo technique',
                  clicks: 14,
                  impressions: 260,
                  ctr: 0.0538,
                  averagePosition: 7.8,
                  topPage: {
                    sitePageId: 'page-audit',
                    urlPath: '/services/audit-seo-technique',
                    pageTitle: 'Audit SEO Technique',
                    clicks: 14,
                    impressions: 260,
                    position: 7.8,
                    isAssigned: assignedAuditQuery
                  },
                  pageCount: 1,
                  isAssignedOnTopPage: assignedAuditQuery,
                  isAssignedAnywhere: assignedAuditQuery,
                  vaultKeyword: null
                }
              ]
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/cms/gsc/opportunities')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              propertyUri: 'sc-domain:yassinechouraichi.com',
              unassignedOpportunities: assignedAuditQuery
                ? []
                : [
                    {
                      queryText: 'prix audit seo technique',
                      normalizedQuery: 'prix audit seo technique',
                      canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
                      urlPath: '/services/audit-seo-technique',
                      sitePageId: 'page-audit',
                      pageTitle: 'Audit SEO Technique',
                      pageType: 'CHILD_SILO',
                      currentPrimaryKeyword: 'audit seo technique',
                      clicks: 14,
                      impressions: 260,
                      ctr: 0.0538,
                      averagePosition: 7.8,
                      suggestedTargetType: 'SECONDARY',
                      opportunityScore: 320,
                      reason: 'Opportunité Top 10 — recommandée en secondaire'
                    }
                  ],
              cannibalizationAlerts: [
                {
                  queryText: 'audit seo technique',
                  normalizedQuery: 'audit seo technique',
                  totalClicks: 70,
                  totalImpressions: 830,
                  pages: [
                    {
                      canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
                      urlPath: '/services/audit-seo-technique',
                      sitePageId: 'page-audit',
                      pageTitle: 'Audit SEO Technique',
                      clicks: 64,
                      impressions: 690,
                      averagePosition: 4.1,
                      clickShare: 0.91
                    },
                    {
                      canonicalUrl: 'https://www.yassinechouraichi.com/services/seo-local',
                      urlPath: '/services/seo-local',
                      sitePageId: 'page-local',
                      pageTitle: 'SEO Local',
                      clicks: 6,
                      impressions: 140,
                      averagePosition: 14.2,
                      clickShare: 0.09
                    }
                  ]
                }
              ],
              untrackedUrls: [
                {
                  canonicalUrl: 'https://www.yassinechouraichi.com/legacy-untracked-landing',
                  urlPath: '/legacy-untracked-landing',
                  clicks: 8,
                  impressions: 210,
                  ctr: 0.038,
                  averagePosition: 12.6
                }
              ]
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/pages/page-audit/keywords') && init?.method === 'POST') {
        assignedAuditQuery = true;
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              sitePageId: 'page-audit',
              keywordId: 'kw-new',
              keywordText: 'prix audit seo technique',
              targetType: 'SECONDARY'
            }
          }),
          { status: 200 }
        );
      }

      return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<GscSearchConsoleView onOpenSettings={vi.fn()} />);

    expect(await screen.findByText('sc-domain:yassinechouraichi.com')).toBeTruthy();
    expect(screen.getByText('288')).toBeTruthy();
    expect(screen.getByText('Audit SEO Technique')).toBeTruthy();

    // Open Page Detail Drawer
    fireEvent.click(screen.getByTestId('gsc-inspect-page-/services/audit-seo-technique'));
    expect(await screen.findByTestId('gsc-page-detail-drawer')).toBeTruthy();
    expect(await screen.findByText('prix audit seo technique')).toBeTruthy();

    // Assign observed query as Secondary
    fireEvent.click(screen.getByTestId('assign-secondary-prix audit seo technique'));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/admin/pages/page-audit/keywords',
        expect.objectContaining({ method: 'POST' })
      );
    });

    // Switch to Opportunities tab and verify cannibalization + untracked URLs
    fireEvent.click(screen.getByLabelText('Fermer le panneau'));
    fireEvent.click(screen.getByTestId('gsc-tab-opportunities'));
    expect(await screen.findByText('/legacy-untracked-landing')).toBeTruthy();
    expect(screen.getByText('/services/seo-local')).toBeTruthy();
  });
});
