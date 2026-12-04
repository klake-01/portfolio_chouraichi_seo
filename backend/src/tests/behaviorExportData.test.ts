import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  behaviorExportRequestSchema,
  buildExecutiveInsights,
  resolveExportSections
} from '../services/behaviorExportData.js';
import { sanitizeExcelCell } from '../utils/behaviorExportLabels.js';

test('sanitizeExcelCell neutralizes formula injection prefixes', () => {
  assert.equal(sanitizeExcelCell('=HYPERLINK("http://evil","x")'), "'=HYPERLINK(\"http://evil\",\"x\")");
  assert.equal(sanitizeExcelCell('+CMD|"/C calc"!A0'), "'+CMD|\"/C calc\"!A0");
  assert.equal(sanitizeExcelCell('-1+1'), "'-1+1");
  assert.equal(sanitizeExcelCell('@SUM(1+1)'), "'@SUM(1+1)");
  assert.equal(sanitizeExcelCell('\t=1'), "'\t=1");
  assert.equal(sanitizeExcelCell('\r=1'), "'\r=1");
  assert.equal(sanitizeExcelCell('/seo/audit-seo/'), '/seo/audit-seo/');
  assert.equal(sanitizeExcelCell(42), 42);
  assert.equal(sanitizeExcelCell(null), null);
});

test('behaviorExportRequestSchema validates full and scoped payloads and rejects invalid dates/sections', () => {
  const valid = behaviorExportRequestSchema.parse({
    from: '2026-11-01',
    to: '2026-11-28',
    compare: true,
    scope: 'full',
    currentView: 'overview'
  });
  assert.equal(valid.scope, 'full');

  const scoped = behaviorExportRequestSchema.parse({
    from: '2026-11-01',
    to: '2026-11-28',
    scope: 'current_view',
    currentView: 'heatmaps',
    selectedHeatmapPath: '/seo/audit-seo/'
  });
  assert.equal(scoped.selectedHeatmapPath, '/seo/audit-seo/');

  assert.throws(() =>
    behaviorExportRequestSchema.parse({
      from: '2026-11-28',
      to: '2026-11-01',
      scope: 'full'
    })
  );

  assert.throws(() =>
    behaviorExportRequestSchema.parse({
      scope: 'full',
      sections: []
    })
  );
});

test('resolveExportSections handles current_view and custom section sets', () => {
  assert.deepEqual(resolveExportSections('current_view', 'overview'), ['overview']);
  assert.deepEqual(resolveExportSections('current_view', 'pages'), ['overview', 'pages']);
  assert.deepEqual(resolveExportSections('full', 'overview', ['conversions', 'pages']), ['pages', 'conversions']);
  assert.equal(resolveExportSections('full', 'overview').length, 8);
});

test('buildExecutiveInsights generates deterministic French bullets for both active and empty datasets', () => {
  const populated = buildExecutiveInsights({
    metrics: {
      visitors: 12,
      sessions: 15,
      pageViews: 42,
      avgDurationSec: 95,
      engagedSessions: 10,
      engagementRate: 66.7,
      bounceRate: 20,
      conversions: 2,
      convertedSessions: 2,
      conversionRate: 13.3,
      intents: 3,
      organicSessions: 10
    },
    deltas: { sessions: 25 },
    sources: [{ source: 'organic', sessions: 10, share: 66.7, conversions: 2, conversionRate: 20 }],
    devices: [{ device: 'desktop', sessions: 11, share: 73.3, conversions: 2, conversionRate: 18.2 }],
    topLandingPages: [{ path: '/seo/audit-seo/', title: 'Audit SEO', sessions: 8, conversions: 2, conversionRate: 25 }],
    leads: { clientLeads: 2, auditRequests: 1 }
  });
  assert.ok(populated.length >= 4 && populated.length <= 5);
  assert.ok(populated[0].includes('15 session(s)'));
  assert.ok(populated[1].includes('Recherche organique'));

  const empty = buildExecutiveInsights({
    metrics: {
      visitors: 0,
      sessions: 0,
      pageViews: 0,
      avgDurationSec: 0,
      engagedSessions: 0,
      engagementRate: 0,
      bounceRate: 0,
      conversions: 0,
      convertedSessions: 0,
      conversionRate: 0,
      intents: 0,
      organicSessions: 0
    },
    deltas: null,
    sources: [],
    devices: [],
    topLandingPages: [],
    leads: { clientLeads: 0, auditRequests: 0 }
  });
  assert.ok(empty.some((l) => l.includes('Aucune session consentie')));
});
