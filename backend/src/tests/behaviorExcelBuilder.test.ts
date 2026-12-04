import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { buildBehaviorExcelBuffer } from '../services/behaviorExcelBuilder.js';
import { makeFixtureSnapshot } from './behaviorExportFixture.js';

test('buildBehaviorExcelBuffer builds all 9 styled sheets and neutralizes formula injection', async () => {
  const buf = await buildBehaviorExcelBuffer(makeFixtureSnapshot());
  assert.ok(buf.length > 2000);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);

  assert.deepEqual(
    wb.worksheets.map((w) => w.name),
    [
      '01_Synthese',
      '02_Tendance_Journaliere',
      '03_Pages',
      '04_Sessions',
      '05_Heatmaps_Scroll',
      '06_Funnels',
      '07_Parcours',
      '08_Evenements',
      '09_Conversions_Leads'
    ]
  );

  const syn = wb.getWorksheet('01_Synthese')!;
  assert.equal(syn.getCell('A5').value, 'Indicateur');
  assert.equal(syn.getCell('A6').value, 'Visiteurs uniques');
  assert.equal(syn.getCell('B6').value, 3);
  assert.equal(syn.getCell('A7').value, 'Sessions');
  assert.equal(syn.getCell('B7').value, 3);
  assert.equal(syn.getCell('A11').value, 'Taux d’engagement');
  assert.equal(syn.getCell('B11').numFmt, '0.0%');

  // Formula injection in 05_Heatmaps_Scroll & 08_Evenements must be neutralized with leading single quote
  const hm = wb.getWorksheet('05_Heatmaps_Scroll')!;
  let foundSafeHyperlink = false;
  hm.eachRow((r) => {
    r.eachCell((c) => {
      if (typeof c.value === 'string' && c.value.includes('HYPERLINK')) {
        assert.ok(c.value.startsWith("'=HYPERLINK"), `Expected escaped formula, got: ${c.value}`);
        foundSafeHyperlink = true;
      }
    });
  });
  assert.ok(foundSafeHyperlink);
});

test('buildBehaviorExcelBuffer supports scoped current_view and empty period cleanly', async () => {
  const emptySnap = makeFixtureSnapshot({
    meta: {
      ...makeFixtureSnapshot().meta,
      scope: 'current_view',
      currentView: 'pages',
      sections: ['overview', 'pages'],
      totalSessions: 0
    },
    overview: {
      ...makeFixtureSnapshot().overview,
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
      topLandingPages: []
    },
    pages: [],
    sessions: [],
    heatmaps: [],
    funnels: [],
    journeys: { sessions: 0, paths: [], transitions: [], entries: [], exits: [], convertingSessions: [] },
    events: []
  });

  const buf = await buildBehaviorExcelBuffer(emptySnap);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);
  assert.deepEqual(
    wb.worksheets.map((w) => w.name),
    ['01_Synthese', '02_Tendance_Journaliere', '03_Pages']
  );
});
