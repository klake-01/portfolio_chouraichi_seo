// k6 load profile for the LOCAL Docker stack only (never production).
// Run: k6 run -e BASE=http://127.0.0.1:3000 -e PROFILE=normal --summary-export reports/audit-raw/p7-k6-normal.json scripts/audit/k6/load-public.js
// PROFILE: smoke (5 VU / 30s) | normal (30 VU / 2m) | spike (0->100 VU) | stress (ramp to 300 VU)
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE = (__ENV.BASE || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const PROFILE = __ENV.PROFILE || 'smoke';

const profiles = {
  smoke: { vus: 5, duration: '30s' },
  normal: { stages: [{ duration: '20s', target: 30 }, { duration: '1m40s', target: 30 }, { duration: '10s', target: 0 }] },
  spike: { stages: [{ duration: '10s', target: 10 }, { duration: '10s', target: 100 }, { duration: '40s', target: 100 }, { duration: '10s', target: 0 }] },
  stress: { stages: [{ duration: '30s', target: 50 }, { duration: '30s', target: 150 }, { duration: '30s', target: 300 }, { duration: '30s', target: 300 }, { duration: '15s', target: 0 }] },
};

export const options = {
  ...profiles[PROFILE],
  thresholds: {
    'http_req_failed{kind:page}': ['rate<0.01'],
    'http_req_duration{kind:page}': ['p(95)<800'],
    'http_req_duration{kind:api}': ['p(95)<500'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
};

const PAGES = ['/', '/en/', '/seo/', '/seo/referencement-technique/', '/web-development/', '/pricing/', '/book-a-call/', '/blog/', '/en/blog/'];
const API = ['/api/v1/health', '/api/v1/public/articles', '/api/v1/public/blog-hub-fragment', '/sitemap.xml', '/sitemap-articles.xml'];

const rate429 = new Rate('api_429_rate');
const ssrArticle = new Trend('ssr_article_ms', true);

export function setup() {
  const r = http.get(`${BASE}/api/v1/public/articles`);
  let slugs = [];
  try {
    const body = r.json();
    const list = Array.isArray(body) ? body : (body.data && body.data.articles) || body.data || body.articles || [];
    slugs = list.slice(0, 5).map((a) => a.slug).filter(Boolean);
  } catch (_) { /* ignore */ }
  return { slugs };
}

export default function (data) {
  group('pages', () => {
    const p = PAGES[Math.floor(Math.random() * PAGES.length)];
    const res = http.get(`${BASE}${p}`, { tags: { kind: 'page', name: p } });
    check(res, { 'page 200': (r) => r.status === 200 });
  });
  group('api', () => {
    const a = API[Math.floor(Math.random() * API.length)];
    const res = http.get(`${BASE}${a}`, { tags: { kind: 'api', name: a } });
    rate429.add(res.status === 429);
    check(res, { 'api 200': (r) => r.status === 200 });
  });
  if (data.slugs.length) {
    group('ssr-article', () => {
      const s = data.slugs[Math.floor(Math.random() * data.slugs.length)];
      const res = http.get(`${BASE}/blog/${s}/`, { tags: { kind: 'page', name: '/blog/:slug/' } });
      ssrArticle.add(res.timings.duration);
      check(res, { 'article 200': (r) => r.status === 200 });
    });
  }
  sleep(Math.random() * 2 + 0.5);
}
