// Lighthouse CI config for the audit (warn-only budgets; collects raw evidence).
// Usage (PowerShell):
//   $env:LHCI_FORM_FACTOR='mobile'; $env:LHCI_BASE='https://www.yassinechouraichi.com'
//   npx lhci collect --config=scripts/audit/lighthouserc.cjs; npx lhci assert --config=scripts/audit/lighthouserc.cjs
//   npx lhci upload --config=scripts/audit/lighthouserc.cjs
const base = (process.env.LHCI_BASE || 'https://www.yassinechouraichi.com').replace(/\/+$/, '');
const desktop = process.env.LHCI_FORM_FACTOR === 'desktop';
const paths = [
  '/', '/en/', '/seo/', '/seo/referencement-technique/', '/web-development/',
  '/web-development/custom-development/', '/pricing/', '/book-a-call/', '/blog/', '/blog/balise-canonical/',
];

module.exports = {
  ci: {
    collect: {
      url: paths.map((p) => base + p),
      numberOfRuns: Number(process.env.LHCI_RUNS || 3),
      chromePath: process.env.CHROME_PATH,
      settings: {
        ...(desktop ? { preset: 'desktop' } : {}),
        chromeFlags: '--headless=new --no-sandbox',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: desktop ? 0.9 : 0.8 }],
        'categories:accessibility': ['warn', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.95 }],
        'categories:seo': ['warn', { minScore: 0.95 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: desktop ? 1500 : 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: desktop ? 150 : 300 }],
        'server-response-time': ['warn', { maxNumericValue: 600 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `reports/audit-raw/p4-lhci-${desktop ? 'desktop' : 'mobile'}`,
    },
  },
};
