import type { BehaviorExportSnapshot } from '../services/behaviorExportData.js';

export function makeFixtureSnapshot(overrides: Partial<BehaviorExportSnapshot> = {}): BehaviorExportSnapshot {
  const base: BehaviorExportSnapshot = {
    meta: {
      generatedAt: new Date('2026-12-04T11:00:00.000Z'),
      from: '2026-11-07',
      to: '2026-12-04',
      days: 28,
      compare: true,
      comparisonRange: { from: '2026-10-10', to: '2026-11-06' },
      filters: { source: null, device: null, pageType: null },
      scope: 'full',
      currentView: 'overview',
      sections: ['overview', 'pages', 'sessions', 'heatmaps', 'funnels', 'journeys', 'events', 'conversions'],
      truncated: false,
      sessionsCapped: false,
      totalSessions: 3,
      gscConnected: false,
      settings: { engagedSeconds: 10, retentionDays: 395, openreplayConfigured: false },
      brand: { name: 'Y.CHOURAICHI', tagline: 'SEO & Web Engineering', website: 'https://www.yassinechouraichi.com' }
    },
    overview: {
      metrics: {
        visitors: 3,
        sessions: 3,
        pageViews: 6,
        avgDurationSec: 72,
        engagedSessions: 2,
        engagementRate: 66.7,
        bounceRate: 33.3,
        conversions: 1,
        convertedSessions: 1,
        conversionRate: 33.3,
        intents: 1,
        organicSessions: 2
      },
      previous: {
        visitors: 2,
        sessions: 2,
        pageViews: 4,
        avgDurationSec: 50,
        engagedSessions: 1,
        engagementRate: 50,
        bounceRate: 50,
        conversions: 0,
        convertedSessions: 0,
        conversionRate: 0,
        intents: 0,
        organicSessions: 1
      },
      deltas: {
        visitors: 50,
        sessions: 50,
        pageViews: 50,
        avgDurationSec: 44,
        engagedSessions: 100,
        engagementRate: 33.4,
        bounceRate: -33.4,
        conversions: null,
        convertedSessions: null,
        conversionRate: null,
        intents: null,
        organicSessions: 100
      },
      leads: { clientLeads: 1, auditRequests: 1 },
      trend: [
        { date: '2026-12-02', pageViews: 2, sessions: 1, conversions: 0 },
        { date: '2026-12-03', pageViews: 3, sessions: 1, conversions: 1 },
        { date: '2026-12-04', pageViews: 1, sessions: 1, conversions: 0 }
      ],
      sources: [
        { source: 'organic', sessions: 2, share: 66.7, conversions: 1, conversionRate: 50 },
        { source: 'direct', sessions: 1, share: 33.3, conversions: 0, conversionRate: 0 }
      ],
      devices: [
        { device: 'desktop', sessions: 2, share: 66.7, conversions: 1, conversionRate: 50 },
        { device: 'mobile', sessions: 1, share: 33.3, conversions: 0, conversionRate: 0 }
      ],
      browsers: [
        { browser: 'Chrome', sessions: 2, share: 66.7 },
        { browser: 'Safari', sessions: 1, share: 33.3 }
      ],
      topLandingPages: [
        { path: '/seo/audit-seo/', title: 'Audit SEO Technique', sessions: 2, conversions: 1, conversionRate: 50 },
        { path: '/seo/', title: 'Consultant SEO', sessions: 1, conversions: 0, conversionRate: 0 }
      ],
      insights: [
        'Volume global : 3 session(s) suivie(s) pour 3 visiteur(s) unique(s) et 6 page(s) vue(s) (+50 % vs période précédente).',
        'Canal dominant : Recherche organique représente 66,7 % du trafic (2 session(s), 1 conversion(s)).',
        'Meilleure page d’entrée : /seo/audit-seo/ génère 1 conversion(s) sur 2 session(s) (50,0 %).'
      ]
    },
    pages: [
      {
        path: '/seo/audit-seo/',
        title: 'Audit SEO Technique',
        pageType: 'service',
        cluster: 'SEO',
        keyword: 'audit seo maroc',
        language: 'fr',
        indexable: true,
        inCatalog: true,
        pageViews: 3,
        visitors: 2,
        sessions: 2,
        entries: 2,
        engagementRate: 100,
        ctaClicks: 2,
        conversions: 1,
        conversionRate: 50,
        landingConversions: 1,
        organicEntries: 2,
        gscClicks: null,
        gscImpressions: null
      }
    ],
    sessions: [
      {
        id: 'sess-001',
        start: new Date('2026-12-03T10:00:00.000Z'),
        durationSec: 140,
        entryPage: '/seo/audit-seo/',
        exitPage: '/book-a-call/',
        pageViews: 2,
        pages: ['/seo/audit-seo/', '/book-a-call/'],
        events: 6,
        source: 'organic',
        sourceDetail: 'google.com',
        device: 'desktop',
        browser: 'Chrome',
        converted: true,
        intents: 0,
        engaged: true,
        replayUrl: 'https://replay.yassinechouraichi.com/1/session/sess-001'
      }
    ],
    heatmaps: [
      {
        path: '/seo/audit-seo/',
        title: 'Audit SEO Technique',
        views: 3,
        scroll: {
          views: 3,
          steps: [
            { step: 25, reached: 3, rate: 100 },
            { step: 50, reached: 2, rate: 66.7 },
            { step: 75, reached: 1, rate: 33.3 },
            { step: 90, reached: 0, rate: 0 }
          ]
        },
        clickTargets: [
          {
            event: 'cta_click',
            label: '=HYPERLINK("http://evil.invalid","click")',
            clicks: 2,
            perHundredViews: 66.7
          }
        ],
        sectionsSeen: [{ section: 'hero', views: 3, rate: 100 }],
        devices: [{ key: 'desktop', count: 2 }]
      }
    ],
    funnels: [
      {
        id: '11111111-1111-4111-8111-111111111111',
        name: 'SEO → demande de rendez-vous',
        filters: { source: 'organic' },
        sessions: 2,
        overallRate: 50,
        steps: [
          { type: 'event', value: 'page_view', label: 'Visite', sessions: 2, fromPrevious: 100, dropOff: 0, fromStart: 100 },
          { type: 'event', value: 'contact_form_success', label: 'Demande reçue', sessions: 1, fromPrevious: 50, dropOff: 1, fromStart: 50 }
        ]
      }
    ],
    journeys: {
      sessions: 3,
      paths: [{ pages: ['/seo/audit-seo/', '/book-a-call/'], sessions: 1, converted: 1, conversionRate: 100 }],
      transitions: [{ from: '/seo/audit-seo/', to: '/book-a-call/', count: 1 }],
      entries: [{ key: '/seo/audit-seo/', count: 2, converted: 1 }],
      exits: [{ key: '/book-a-call/', count: 1 }],
      convertingSessions: []
    },
    events: [
      {
        name: 'cta_click',
        category: 'landing',
        kind: 'interaction',
        count: 2,
        visitors: 2,
        sessions: 2,
        topPages: [{ path: '/seo/audit-seo/', count: 2 }],
        topValues: [{ value: '=HYPERLINK("http://evil.invalid","click")', count: 2 }],
        conversionContribution: 50
      }
    ],
    conversions: {
      byName: [
        { name: 'contact_form_success', count: 1, kind: 'conversion' },
        { name: 'whatsapp_click', count: 1, kind: 'intent' }
      ],
      starts: 1,
      attempts: 1,
      successes: 1,
      sessions: 3,
      conversionRate: 33.3,
      byLandingPage: [{ key: '/seo/audit-seo/', count: 1 }],
      bySource: [{ key: 'organic', count: 1 }],
      leads: [
        {
          id: 'lead-1',
          createdAt: new Date('2026-12-03T10:02:00.000Z'),
          serviceInterest: 'Audit SEO',
          landingPage: '/seo/audit-seo/',
          utmSource: 'google',
          referrer: null,
          status: 'NEW',
          analyticsSessionId: 'sess-001',
          tracked: true
        }
      ],
      auditRequests: 1
    }
  };
  return { ...base, ...overrides };
}
