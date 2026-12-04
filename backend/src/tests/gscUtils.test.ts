import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDateWindowRange,
  computeQueryOpportunities,
  isGscPropertyMatchForDomain,
  matchGscUrlToSitePage,
  normalizeGscUrlToPath,
  parseGoogleOAuthWebJson,
  pickBestDefaultGscProperty
} from '../utils/gscUtils.js';

test('parseGoogleOAuthWebJson parses valid web OAuth JSON and prefers non-localhost callback', () => {
  const payload = JSON.stringify({
    web: {
      client_id: 'test-client-id.apps.googleusercontent.com',
      project_id: 'seo-portfolio-gsc',
      client_secret: 'test-secret-value',
      redirect_uris: [
        'http://localhost:3000/api/auth/google/callback',
        'https://www.yassinechouraichi.com/api/auth/google/callback'
      ],
      javascript_origins: ['https://www.yassinechouraichi.com', 'http://localhost:3000']
    }
  });

  const parsed = parseGoogleOAuthWebJson(payload);
  assert.equal(parsed.clientId, 'test-client-id.apps.googleusercontent.com');
  assert.equal(parsed.clientSecret, 'test-secret-value');
  assert.equal(parsed.projectId, 'seo-portfolio-gsc');
  assert.equal(parsed.redirectUri, 'https://www.yassinechouraichi.com/api/auth/google/callback');
  assert.equal(parsed.javascriptOrigins.length, 2);

  const localPreferred = parseGoogleOAuthWebJson(
    payload,
    'http://localhost:3000/api/auth/google/callback'
  );
  assert.equal(localPreferred.redirectUri, 'http://localhost:3000/api/auth/google/callback');
});

test('parseGoogleOAuthWebJson rejects installed desktop OAuth JSON cleanly', () => {
  const installedJson = JSON.stringify({
    installed: {
      client_id: 'desktop-client.apps.googleusercontent.com',
      client_secret: 'desktop-secret',
      redirect_uris: ['http://localhost']
    }
  });

  assert.throws(() => parseGoogleOAuthWebJson(installedJson), /Desktop|Application Web/i);
});

test('normalizeGscUrlToPath handles root, trailing slashes, hosts, and query params', () => {
  assert.equal(normalizeGscUrlToPath('https://www.yassinechouraichi.com/'), '/');
  assert.equal(normalizeGscUrlToPath('https://yassinechouraichi.com'), '/');
  assert.equal(
    normalizeGscUrlToPath('https://www.yassinechouraichi.com/blog/audit-seo-technique/?utm_source=gsc#h1'),
    '/blog/audit-seo-technique'
  );
  assert.equal(normalizeGscUrlToPath('/services/seo-technique/'), '/services/seo-technique');
});

test('domain matching and default property selection favor verified sc-domain matching host', () => {
  assert.equal(
    isGscPropertyMatchForDomain('sc-domain:yassinechouraichi.com', 'https://www.yassinechouraichi.com'),
    true
  );
  assert.equal(
    isGscPropertyMatchForDomain('https://autre-site.fr/', 'https://www.yassinechouraichi.com'),
    false
  );

  const picked = pickBestDefaultGscProperty(
    [
      { propertyUri: 'https://autre-site.fr/', permissionLevel: 'siteFullUser', isVerified: true },
      { propertyUri: 'https://www.yassinechouraichi.com/', permissionLevel: 'siteOwner', isVerified: true },
      { propertyUri: 'sc-domain:yassinechouraichi.com', permissionLevel: 'siteOwner', isVerified: true }
    ],
    'https://www.yassinechouraichi.com'
  );

  assert.equal(picked?.propertyUri, 'sc-domain:yassinechouraichi.com');
});

test('matchGscUrlToSitePage matches www, apex, and trailing slash differences cleanly', () => {
  const pages = [
    {
      id: 'p-home',
      urlPath: '/',
      canonicalUrl: 'https://www.yassinechouraichi.com/'
    },
    {
      id: 'p-audit',
      urlPath: '/services/audit-seo-technique',
      canonicalUrl: 'https://www.yassinechouraichi.com/services/audit-seo-technique'
    }
  ];

  assert.equal(matchGscUrlToSitePage('https://yassinechouraichi.com', pages)?.id, 'p-home');
  assert.equal(
    matchGscUrlToSitePage('https://www.yassinechouraichi.com/services/audit-seo-technique/', pages)?.id,
    'p-audit'
  );
  assert.equal(matchGscUrlToSitePage('https://www.yassinechouraichi.com/unknown-url', pages), null);
});

test('computeQueryOpportunities separates unassigned suggestions from cannibalization without overwriting primary', () => {
  const assignedByPageId = new Map<string, Set<string>>([
    ['p1', new Set(['consultant seo maroc'])]
  ]);
  const pageById = new Map([
    ['p1', { title: 'Audit SEO', pageType: 'SERVICE', primaryKeyword: 'consultant seo maroc' }],
    ['p2', { title: 'Guide SEO', pageType: 'ARTICLE', primaryKeyword: null }]
  ]);

  const result = computeQueryOpportunities({
    queryRows: [
      {
        canonicalUrl: 'https://www.yassinechouraichi.com/services/audit',
        urlPath: '/services/audit',
        sitePageId: 'p1',
        queryText: 'audit seo technique prix',
        clicks: 12,
        impressions: 180,
        ctr: 0.0667,
        averagePosition: 6.4
      },
      {
        canonicalUrl: 'https://www.yassinechouraichi.com/blog/guide-seo',
        urlPath: '/blog/guide-seo',
        sitePageId: 'p2',
        queryText: 'audit seo technique prix',
        clicks: 3,
        impressions: 75,
        ctr: 0.04,
        averagePosition: 14.2
      },
      {
        canonicalUrl: 'https://www.yassinechouraichi.com/services/audit',
        urlPath: '/services/audit',
        sitePageId: 'p1',
        queryText: 'consultant seo maroc',
        clicks: 40,
        impressions: 400,
        ctr: 0.1,
        averagePosition: 2.1
      }
    ],
    assignedByPageId,
    pageById
  });

  // Assigned keyword ('consultant seo maroc' on p1) is NOT suggested again
  assert.equal(result.unassignedOpportunities.length, 2);
  const p1Suggestion = result.unassignedOpportunities.find((o) => o.sitePageId === 'p1');
  const p2Suggestion = result.unassignedOpportunities.find((o) => o.sitePageId === 'p2');
  // p1 already has primaryKeyword -> suggested as SECONDARY
  assert.equal(p1Suggestion?.suggestedTargetType, 'SECONDARY');
  // p2 has no primaryKeyword -> suggested as PRIMARY
  assert.equal(p2Suggestion?.suggestedTargetType, 'PRIMARY');

  // 'audit seo technique prix' appears on 2 distinct URLs -> cannibalization alert
  assert.equal(result.cannibalizationAlerts.length, 1);
  assert.equal(result.cannibalizationAlerts[0].pages.length, 2);
});

test('computeDateWindowRange produces exact inclusive 28d UTC range', () => {
  const ref = new Date(Date.UTC(2026, 11, 4));
  const win = computeDateWindowRange(28, ref);
  assert.equal(win.days, 28);
  assert.equal(win.endDate, '2026-12-03');
  assert.equal(win.startDate, '2026-11-06');
});
