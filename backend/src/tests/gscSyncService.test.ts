import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGoogleAuthorizeUrl,
  exchangeCodeForTokens,
  fetchGoogleUserEmail,
  isMockGscClient,
  listSearchConsoleSites,
  querySearchAnalytics
} from '../services/gscClient.js';
import { buildKeywordInsights } from '../utils/keywordInsights.js';

test('gscClient provides deterministic mock OAuth & analytics responses for e2e-mock-gsc client IDs', async () => {
  const clientId = 'e2e-mock-gsc-portfolio-client.apps.googleusercontent.com';
  assert.equal(isMockGscClient(clientId), true);
  assert.equal(isMockGscClient('real-client-id.apps.googleusercontent.com'), false);

  const authUrl = buildGoogleAuthorizeUrl({
    clientId,
    redirectUri: 'http://localhost:3000/api/auth/google/callback',
    state: 'nonce-123'
  });
  assert.match(authUrl, /code=e2e-mock-auth-code/);
  assert.match(authUrl, /state=nonce-123/);

  const tokens = await exchangeCodeForTokens({
    code: 'e2e-mock-auth-code',
    clientId,
    clientSecret: 'e2e-mock-secret',
    redirectUri: 'http://localhost:3000/api/auth/google/callback'
  });
  assert.equal(tokens.refresh_token, 'e2e-mock-refresh-token');

  const email = await fetchGoogleUserEmail(tokens.access_token, clientId);
  assert.equal(email, 'e2e-seo-admin@yassinechouraichi.com');

  const sites = await listSearchConsoleSites(tokens.access_token, clientId);
  assert.equal(sites.some((s) => s.siteUrl === 'sc-domain:yassinechouraichi.com'), true);

  const pageRows = await querySearchAnalytics({
    accessToken: tokens.access_token,
    clientId,
    propertyUri: 'sc-domain:yassinechouraichi.com',
    startDate: '2026-11-06',
    endDate: '2026-12-03',
    dimensions: ['page']
  });
  const queryRows = await querySearchAnalytics({
    accessToken: tokens.access_token,
    clientId,
    propertyUri: 'sc-domain:yassinechouraichi.com',
    startDate: '2026-11-06',
    endDate: '2026-12-03',
    dimensions: ['page', 'query']
  });
  assert.ok(pageRows.length >= 4);
  assert.ok(queryRows.length > pageRows.length);
  assert.ok(queryRows.every((r) => r.keys.length === 2));
});

test('buildKeywordInsights never double-counts page totals alongside page×query rows and merges PageKeyword', () => {
  const now = new Date();
  const insights = buildKeywordInsights({
    keywords: [
      {
        id: 'kw-1',
        keywordText: 'audit seo technique',
        normalizedKeyword: 'audit seo technique',
        language: 'fr',
        country: 'MA',
        searchIntent: 'COMMERCIAL',
        searchVolume: 320,
        keywordDifficulty: 34,
        source: 'Semrush',
        metricsCount: 1,
        articles: [],
        pageKeywords: [{ sitePageId: 'page-audit', targetType: 'PRIMARY', source: 'MANUAL' }]
      }
    ],
    articles: [],
    pages: [
      {
        id: 'page-audit',
        urlPath: '/services/audit-seo-technique',
        canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
        language: 'fr',
        pageType: 'CHILD_SILO',
        title: 'Audit SEO Technique',
        h1: 'Audit SEO Technique',
        topicCluster: 'SEO Technique',
        siloPath: '/services/seo-technique',
        primaryKeyword: 'audit seo technique',
        articleId: null,
        httpStatus: 200,
        isIndexable: true,
        origin: 'SEED',
        lastCrawledAt: now,
        updatedAt: now
      }
    ],
    links: [],
    gsc: {
      connected: true,
      propertyUri: 'sc-domain:yassinechouraichi.com',
      lastSyncedAt: now,
      rows: [
        // Page-level total row (queryText: null)
        {
          sitePageId: 'page-audit',
          canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
          queryText: null,
          clicks: 100,
          impressions: 1360,
          averagePosition: 5.7
        },
        // Page×query rows summing to 100 clicks (must NOT be added on top of 100!)
        {
          sitePageId: 'page-audit',
          canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
          queryText: 'audit seo technique',
          clicks: 64,
          impressions: 690,
          averagePosition: 4.1
        },
        {
          sitePageId: 'page-audit',
          canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique',
          queryText: 'prix audit seo',
          clicks: 36,
          impressions: 670,
          averagePosition: 7.4
        }
      ]
    }
  });

  const auditPage = insights.inventory.find((p) => p.id === 'page-audit');
  assert.ok(auditPage);
  assert.equal(auditPage.gsc?.clicks, 100);
  assert.equal(auditPage.gsc?.impressions, 1360);
  assert.equal(auditPage.keywords.length, 1);
  assert.equal(auditPage.keywords[0].keywordId, 'kw-1');
  assert.equal(insights.gsc.byQuery['audit seo technique']?.clicks, 64);
  assert.equal(insights.gsc.byPageTopQueries['page-audit']?.length, 2);
});
