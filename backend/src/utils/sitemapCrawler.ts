/**
 * Sitemap crawler: keeps sitemap-pages.xml true to the live site.
 *
 * For every non-article site page it fetches the public URL through nginx (no redirect following)
 * and records whether the page belongs in the sitemap: HTTP 200, not noindex, canonical = its own URL.
 * It also reads hreflang alternates for the sitemap, hashes the content so <lastmod> only moves when
 * the page really changes, and discovers new prerendered pages linked from known ones.
 *
 * Runs at startup, every 6 hours, and on demand from the admin (Templates & Redirections > Sitemap).
 * Articles are not crawled here: sitemap-articles.xml is built from the database on every request.
 */
import crypto from 'node:crypto';
import type { PrismaClient } from '@prisma/client';

export const SITE = 'https://www.yassinechouraichi.com';
const FRONTEND = process.env.FRONTEND_INTERNAL_ORIGIN || 'http://frontend';

export interface PageVerdict {
  status: number;
  location: string | null;
  canonical: string | null;
  noindex: boolean;
  alternates: Array<{ lang: string; href: string }>;
  title: string | null;
  h1: string | null;
  contentHash: string | null;
  links: string[];
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1] ?? null;
const decode = (v: string) => v.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/** Pure HTML analysis (unit-tested). */
export function analyzePageHtml(html: string, xRobots: string | null): Omit<PageVerdict, 'status' | 'location'> {
  const head = html.split(/<\/head>/i)[0] || '';
  const linkTags = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const metaTags = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const canonicals = linkTags.filter((t) => /rel="canonical"/i.test(t)).map((t) => attr(t, 'href'));
  const robots = metaTags.filter((t) => /name="robots"/i.test(t)).map((t) => attr(t, 'content') || '');
  const alternates = linkTags
    .filter((t) => /rel="alternate"/i.test(t) && /hreflang=/i.test(t))
    .map((t) => ({ lang: attr(t, 'hreflang') || '', href: attr(t, 'href') || '' }))
    .filter((a) => a.lang && a.href);
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '') || null;
  const body = html.split(/<body[^>]*>/i)[1] || '';
  const h1 = decode((body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) || null;
  const text = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const links = [
    ...new Set(
      [...body.matchAll(/<a\b[^>]*href="([^"#?]+)/gi)]
        .map((m) => m[1].replace(SITE, ''))
        .filter((h) => h.startsWith('/') && !h.startsWith('//') && !/\.[a-z0-9]{2,5}$/i.test(h) && !/^\/(api|uploads|my-admin)/.test(h))
    )
  ];
  return {
    canonical: canonicals.length === 1 ? canonicals[0] : null,
    noindex: robots.some((r) => /noindex|none/i.test(r)) || /noindex|none/i.test(xRobots || ''),
    alternates,
    title,
    h1,
    contentHash: crypto.createHash('sha256').update(`${title}\n${h1}\n${text}`).digest('hex'),
    links
  };
}

/** Sitemap decision for one page (unit-tested). */
export function sitemapDecision(urlPath: string, v: Pick<PageVerdict, 'status' | 'location' | 'canonical' | 'noindex'>): { inSitemap: boolean; note: string | null } {
  const self = `${SITE}${urlPath}`;
  if (v.status >= 300 && v.status < 400) return { inSitemap: false, note: `Redirige (${v.status}) vers ${v.location}` };
  if (v.status !== 200) return { inSitemap: false, note: `Répond ${v.status || 'sans réponse'}` };
  if (v.noindex) return { inSitemap: false, note: 'noindex' };
  if (!v.canonical) return { inSitemap: false, note: 'Balise canonique absente ou multiple' };
  if (v.canonical !== self) return { inSitemap: false, note: `Canonique vers ${v.canonical}` };
  return { inSitemap: true, note: null };
}

async function fetchVerdict(urlPath: string): Promise<PageVerdict> {
  try {
    const res = await fetch(`${FRONTEND}${urlPath}`, { redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'chouraichi-sitemap-crawler' } });
    const location = res.headers.get('location');
    if (res.status !== 200) return { status: res.status, location, canonical: null, noindex: false, alternates: [], title: null, h1: null, contentHash: null, links: [] };
    const html = await res.text();
    return { status: 200, location: null, ...analyzePageHtml(html, res.headers.get('x-robots-tag')) };
  } catch {
    return { status: 0, location: null, canonical: null, noindex: false, alternates: [], title: null, h1: null, contentHash: null, links: [] };
  }
}

const isBlogPath = (p: string) => /^\/(en\/)?blog\//.test(p);

export interface CrawlSummary {
  crawled: number;
  inSitemap: number;
  excluded: number;
  discovered: string[];
  changed: number;
  finishedAt: string;
}

let running: Promise<CrawlSummary> | null = null;
let lastSummary: CrawlSummary | null = null;
export const lastCrawlSummary = () => lastSummary;

/** Crawls every non-article site page; concurrent calls share the same run. */
export function crawlSitePages(prisma: PrismaClient): Promise<CrawlSummary> {
  if (running) return running;
  running = (async () => {
    // Frontend not up yet (it starts after the backend) or briefly down: keep the current sitemap
    // instead of excluding every page because nobody answered.
    if ((await fetchVerdict('/')).status === 0) throw new Error(`frontend not reachable at ${FRONTEND}`);
    const pages = await prisma.sitePage.findMany({ where: { articleId: null }, select: { id: true, urlPath: true, contentHash: true, origin: true } });
    const known = new Set(pages.map((p) => p.urlPath));
    const discoveredLinks = new Set<string>();
    let inSitemap = 0;
    let changed = 0;

    const queue = [...pages];
    const workers = Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const page = queue.shift()!;
        const v = await fetchVerdict(page.urlPath);
        if (v.status === 0) continue; // timeout / network error: keep the page's previous verdict
        const d = sitemapDecision(page.urlPath, v);
        if (d.inSitemap) inSitemap++;
        v.links.forEach((l) => discoveredLinks.add(l.endsWith('/') ? l : `${l}/`));
        const contentChanged = Boolean(v.contentHash && v.contentHash !== page.contentHash);
        if (contentChanged) changed++;
        await prisma.sitePage.update({
          where: { id: page.id },
          data: {
            httpStatus: v.status,
            inSitemap: d.inSitemap,
            sitemapNote: d.note,
            lastCrawledAt: new Date(),
            ...(v.status === 200 ? { alternates: v.alternates, isIndexable: !v.noindex } : {}),
            ...(v.title ? { title: v.title.slice(0, 255) } : {}),
            ...(v.h1 ? { h1: v.h1.slice(0, 255) } : {}),
            ...(contentChanged ? { contentHash: v.contentHash, contentModifiedAt: new Date() } : {})
          }
        });
      }
    });
    await Promise.all(workers);

    // Discovery: prerendered pages linked from the site but missing from the inventory.
    const discovered: string[] = [];
    for (const path of discoveredLinks) {
      if (known.has(path) || isBlogPath(path) || path === '/blog/' || path === '/en/blog/') continue;
      const v = await fetchVerdict(path);
      const d = sitemapDecision(path, v);
      if (!d.inSitemap) continue;
      await prisma.sitePage.create({
        data: {
          urlPath: path,
          canonicalUrl: `${SITE}${path}`,
          language: path.startsWith('/en/') || path === '/en/' ? 'en' : 'fr',
          pageType: 'CHILD_SILO',
          title: (v.title || path).slice(0, 255),
          h1: v.h1?.slice(0, 255) || null,
          origin: 'CRAWL',
          httpStatus: 200,
          isIndexable: true,
          inSitemap: true,
          alternates: v.alternates,
          contentHash: v.contentHash,
          contentModifiedAt: new Date(),
          lastCrawledAt: new Date()
        }
      }).catch(() => undefined);
      discovered.push(path);
      inSitemap++;
    }

    lastSummary = { crawled: pages.length, inSitemap, excluded: pages.length + discovered.length - inSitemap, discovered, changed, finishedAt: new Date().toISOString() };
    return lastSummary;
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Background schedule: shortly after start (nginx must be up), then every 6 hours. */
export function scheduleSitemapCrawl(prisma: PrismaClient, log: (msg: string) => void) {
  const run = (retriesLeft = 0): Promise<void> =>
    crawlSitePages(prisma)
      .then((s) => log(`sitemap crawl: ${s.inSitemap} pages in sitemap, ${s.excluded} excluded, ${s.discovered.length} discovered, ${s.changed} changed`))
      .catch((e) => {
        log(`sitemap crawl failed: ${e?.message || e}${retriesLeft ? ' (retrying in 1 min)' : ''}`);
        if (retriesLeft) setTimeout(() => run(retriesLeft - 1), 60_000).unref();
      });
  // First crawl after start: the frontend container starts after the backend, so retry for ~15 min.
  setTimeout(() => run(15), 20_000).unref();
  setInterval(run, 6 * 60 * 60 * 1000).unref();
}

const xmlEsc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Deterministic primary SERP image per static route for sitemap-pages.xml (mirrors src/data/routeMedia.ts). */
function resolveStaticPageImage(urlPath: string): string {
  const clean = urlPath.replace(/^\/en(?=\/|$)/, '') || '/';
  if (clean === '/') return `${SITE}/silver-laptop-showing-search-console-dashboard.webp`;
  if (clean === '/seo/') return `${SITE}/pages_componente/seo-strategy/seo-performance-dashboard.webp`;
  if (clean === '/seo/audit-seo/' || clean === '/seo/seo-audit/') return `${SITE}/pages_componente/seo-audit/seo-audit-diagnostic-dashboard.webp`;
  if (clean === '/seo/seo-technique/' || clean === '/seo/technical-seo/') return `${SITE}/pages_componente/technical-seo/technical-seo-performance-audit.webp`;
  if (clean === '/seo/seo-local/' || clean === '/seo/local-seo/') return `${SITE}/pages_componente/local-seo/local-seo-maps-dashboard.webp`;
  if (clean === '/seo/seo-ecommerce/' || clean === '/seo/ecommerce-seo/') return `${SITE}/pages_componente/ecommerce-seo/ecommerce-seo-dashboard.webp`;
  if (clean === '/seo/seo-international/' || clean === '/seo/international-seo/') return `${SITE}/pages_componente/international-seo/international-seo-dashboard.webp`;
  if (clean === '/seo/recherche-mots-cles-contenu/' || clean === '/seo/keyword-research-content/') return `${SITE}/pages_componente/keyword-research/keyword-research-dashboard.webp`;
  if (clean === '/seo/geo-ai-search/') return `${SITE}/pages_componente/geo-ai-search/geo-ai-dashboard.webp`;
  if (clean === '/seo/consultant-seo-maroc/' || clean === '/seo/seo-morocco/') return `${SITE}/pages_componente/seo-maroc/seo-morocco-storefront-performance.webp`;
  if (clean === '/seo/tarifs-consulting-seo/' || clean === '/seo/seo-consulting-pricing/' || clean === '/pricing/') {
    return `${SITE}/pages_componente/consulting-pricing/consulting-pricing-dashboard.webp`;
  }
  if (clean.startsWith('/web-development/') || clean === '/book-a-call/') {
    return `${SITE}/own_image_profial.webp`;
  }
  return `${SITE}/Yassine_chouraichi_website.webp`;
}

/** sitemap-pages.xml body from verified pages (unit-tested). */
export function renderPagesSitemap(
  pages: Array<{ urlPath: string; alternates: unknown; contentModifiedAt: Date | null; updatedAt: Date }>
): string {
  const urls = pages.map((p) => {
    const alts = Array.isArray(p.alternates) ? (p.alternates as Array<{ lang: string; href: string }>) : [];
    const altTags = alts.map((a) => `\n    <xhtml:link rel="alternate" hreflang="${xmlEsc(a.lang)}" href="${xmlEsc(a.href)}"/>`).join('');
    const lastmod = (p.contentModifiedAt || p.updatedAt).toISOString();
    const imageLoc = resolveStaticPageImage(p.urlPath);
    const imageTag = `\n    <image:image>\n      <image:loc>${xmlEsc(imageLoc)}</image:loc>\n    </image:image>`;
    return `  <url>\n    <loc>${xmlEsc(SITE + p.urlPath)}</loc>\n    <lastmod>${lastmod}</lastmod>${altTags}${imageTag}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>`;
}
