/**
 * Static content prerender, run after `vite build` (npm run build).
 *
 * The SEO plugin (scripts/seoPlugin.ts) writes one dist/<route>/index.html per public page with the
 * right head (title, canonical, hreflang, JSON-LD) and a small hero skeleton. This script replaces
 * that skeleton with the real React render of the page, so crawlers that do not run JavaScript get
 * the full content and every internal link, and the client hydrates it (src/main.tsx).
 *
 * It also writes dist/sitemap-static.xml (indexable, self-canonical pages + hreflang), which nginx
 * serves when the backend-generated sitemaps are unavailable.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { JSDOM } from 'jsdom';

const SITE = 'https://www.yassinechouraichi.com';
const root = process.cwd();
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'node_modules', '.prerender-ssr');

function listPages(dir: string, rel = ''): Array<{ urlPath: string; file: string }> {
  const out: Array<{ urlPath: string; file: string }> = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (rel === '' && entry.name === 'assets') continue;
      out.push(...listPages(path.join(dir, entry.name), `${rel}/${entry.name}`));
    } else if (entry.name === 'index.html') {
      out.push({ urlPath: `${rel}/`, file: path.join(dir, entry.name) });
    }
  }
  return out;
}

const attr = (html: string, re: RegExp) => html.match(re)?.[1] ?? null;

async function main() {
  // 1. Server bundle of the app (same source, React rendered to a string).
  await build({
    configFile: false,
    logLevel: 'warn',
    plugins: [react()],
    resolve: { alias: { '@': root } },
    build: {
      ssr: path.join(root, 'src/entry-prerender.tsx'),
      outDir: ssrDir,
      emptyOutDir: true,
      target: 'node20',
      rollupOptions: { output: { format: 'esm', entryFileNames: 'entry-prerender.mjs' } }
    }
  });

  // 2. Browser-like globals: components read window.location during the first render.
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
    url: `${SITE}/`,
    pretendToBeVisual: true
  });
  const g = globalThis as any;
  g.window = dom.window;
  g.document = dom.window.document;
  for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (key in g) continue;
    try {
      g[key] = (dom.window as any)[key];
    } catch {
      /* read-only global */
    }
  }
  for (const key of ['localStorage', 'sessionStorage', 'navigator'] as const) {
    Object.defineProperty(g, key, { value: (dom.window as any)[key], configurable: true, writable: true });
  }
  g.matchMedia ||= () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  g.IntersectionObserver ||= class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  g.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
  g.requestAnimationFrame ||= (cb: (t: number) => void) => setTimeout(() => cb(Date.now()), 16);
  g.cancelAnimationFrame ||= (id: number) => clearTimeout(id);
  g.fetch = async () => new Response('{}', { status: 503 }); // no network at build time

  const { renderCurrentUrl } = (await import(pathToFileURL(path.join(ssrDir, 'entry-prerender.mjs')).href)) as {
    renderCurrentUrl: () => Promise<string>;
  };

  // 3. Render every prerendered page (301 fallback stubs have no #root and are skipped).
  const pages = listPages(distDir);
  const sitemapEntries: string[] = [];
  let rendered = 0;
  const failures: string[] = [];

  for (const { urlPath, file } of pages) {
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('<div id="root">')) continue;

    dom.reconfigure({ url: `${SITE}${urlPath}` });
    let body: string;
    try {
      body = await renderCurrentUrl();
    } catch (err: any) {
      failures.push(`${urlPath}: ${err?.message || err}`);
      continue;
    }
    // An unresolved or outlined Suspense boundary leaves <main> empty without JavaScript.
    if (/<template id="B:|<!--\$\?-->|<!--\$!-->/.test(body)) {
      failures.push(`${urlPath}: Suspense boundary not inlined (pending, outlined or errored)`);
      continue;
    }
    // Normalised like src/main.tsx compares it (no trailing slash, "/" for the home page).
    const marker = urlPath.replace(/\/+$/, '') || '/';
    // Blog hubs: the article list exists only at request time. nginx includes it (SSI, see
    // nginx.conf /__ssi/blog-hub) at the end of <main>; the client renders these two pages from
    // scratch (data-render="client") with the included JSON, since that markup is not React's.
    const blogHubLang = urlPath === '/blog/' ? 'fr' : urlPath === '/en/blog/' ? 'en' : null;
    let pageBody = body;
    if (blogHubLang) {
      const withInclude = body.replace(/<\/main>/, `<!--# include virtual="/__ssi/blog-hub?lang=${blogHubLang}" --></main>`);
      if (withInclude === body) {
        failures.push(`${urlPath}: <main> not found for the article list include`);
        continue;
      }
      pageBody = withInclude;
    }
    // React's static renderer keeps a few attribute names in camelCase (srcSet, imageSrcSet…).
    // HTML is case-insensitive, but validators and some parsers expect the canonical lowercase form.
    pageBody = pageBody.replace(
      / (srcSet|imageSrcSet|imageSizes|fetchPriority|crossOrigin|referrerPolicy|hrefLang|dateTime|tabIndex)="/g,
      (_m, name: string) => ` ${name.toLowerCase()}="`
    );
    const rootAttrs = `data-prerendered="${marker}"${blogHubLang ? ' data-render="client"' : ''}`;
    let next = html.replace(/<div id="root">[\s\S]*?<\/noscript>/, () => `<div id="root" ${rootAttrs}>${pageBody}</div>`);
    if (next === html) {
      failures.push(`${urlPath}: #root skeleton not found`);
      continue;
    }
    // Cloudflare Scrape Shield safeguard: wrap mailto links and plaintext email addresses in <!--email_off--> comments
    // to prevent Cloudflare from generating 404 links to /cdn-cgi/l/email-protection.
    next = next.replace(
      /(?<!<!--email_off-->)(<a\s+[^>]*href=["']mailto:[^"']+["'][^>]*>[\s\S]*?<\/a>)(?!<!--\/email_off-->)/gi,
      '<!--email_off-->$1<!--/email_off-->'
    );
    next = next.replace(
      /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
      (match, email, offset, fullStr) => {
        const before = fullStr.slice(0, offset);
        const lastOpen = before.lastIndexOf('<!--email_off-->');
        const lastClose = before.lastIndexOf('<!--/email_off-->');
        if (lastOpen !== -1 && lastOpen > lastClose) {
          return match;
        }
        return `<!--email_off-->${match}<!--/email_off-->`;
      }
    );
    fs.writeFileSync(file, next, 'utf8');
    rendered++;

    // Sitemap fallback: indexable pages whose canonical is their own URL.
    const canonical = attr(html, /<link\s+rel="canonical"\s+href="([^"]+)"/);
    const robots = attr(html, /<meta\s+name="robots"\s+content="([^"]+)"/) || '';
    if (canonical !== `${SITE}${urlPath}` || /noindex/i.test(robots)) continue;
    const alternates = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/g)]
      .map(([, lang, href]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`)
      .join('');
    const ogImage = attr(html, /<meta\s+property="og:image"\s+content="([^"]+)"/);
    const ogImageAlt = attr(html, /<meta\s+property="og:image:alt"\s+content="([^"]+)"/);
    const imageXml = ogImage
      ? `\n    <image:image>\n      <image:loc>${ogImage}</image:loc>${ogImageAlt ? `\n      <image:title>${ogImageAlt}</image:title>` : ''}\n    </image:image>`
      : '';
    sitemapEntries.push(`  <url>\n    <loc>${canonical}</loc>${alternates}${imageXml}\n  </url>`);
  }

  fs.writeFileSync(
    path.join(distDir, 'sitemap-static.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapEntries.sort().join('\n')}\n</urlset>\n`,
    'utf8'
  );
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`✓ Content prerender: ${rendered} pages rendered, ${sitemapEntries.length} URLs in sitemap-static.xml`);
  if (failures.length) {
    console.error(`✗ Content prerender failed for ${failures.length} page(s):\n  ${failures.join('\n  ')}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('✗ Content prerender crashed:', err);
  process.exit(1);
});
