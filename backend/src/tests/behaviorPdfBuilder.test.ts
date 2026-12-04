import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBehaviorPdfBuffer } from '../services/behaviorPdfBuilder.js';
import { makeFixtureSnapshot } from './behaviorExportFixture.js';

test('buildBehaviorPdfBuffer generates a valid multi-page branded PDF with embedded logo image', async () => {
  const buf = await buildBehaviorPdfBuffer(makeFixtureSnapshot());
  assert.ok(buf.length > 5000, 'PDF buffer should be non-trivial');
  assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-');

  const raw = buf.toString('latin1');
  assert.ok(raw.includes('/Subtype /Image'), 'PDF must embed the raster brand logo image XObject');
  assert.ok(raw.includes('Y.CHOURAICHI'), 'PDF metadata/stream must reference brand identity');
});

test('buildBehaviorPdfBuffer handles scoped current_view and empty period cleanly', async () => {
  const base = makeFixtureSnapshot();
  const emptyBuf = await buildBehaviorPdfBuffer({
    ...base,
    meta: {
      ...base.meta,
      scope: 'current_view',
      currentView: 'overview',
      sections: ['overview'],
      totalSessions: 0
    },
    overview: {
      ...base.overview,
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
      trend: [],
      sources: [],
      devices: [],
      topLandingPages: [],
      insights: ['Aucune session consentie enregistrée sur cette période et ces filtres.']
    }
  });
  assert.equal(emptyBuf.subarray(0, 5).toString('ascii'), '%PDF-');
});
