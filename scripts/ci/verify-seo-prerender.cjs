#!/usr/bin/env node
/**
 * Pre-Deploy Static Prerender & SEO Verification Gate
 * Exits with code 1 on any SEO, canonical, hreflang, schema, email-obfuscation,
 * broken asset, heading outline, or thin-content regression in dist/.
 */
const fs = require('node:fs');
const path = require('node:path');

const SITE = 'https://www.yassinechouraichi.com';
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(DIST_DIR)) {
  console.error('ERROR: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

function walkHtml(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkHtml(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

const htmlFiles = walkHtml(DIST_DIR);
console.log(`Starting Pre-Deploy SEO & Prerender Gate across ${htmlFiles.length} HTML files in dist/...\n`);

const issues = {
  BUILD_PRERENDER: [],   // missing root / unexpected ssr error / missing blog SSI hook
  SITEMAP_ROBOTS: [],    // sitemap-static.xml, robots.txt, llms.txt integrity
  TECH_002_EMAIL: [],    // /cdn-cgi/l/email-protection or unwrapped visible emails
  IMG_004_BROKEN: [],    // broken internal images
  IMG_002_ALT: [],       // unhidden empty alt=""
  SCHEMA_JSONLD: [],     // malformed JSON-LD blocks
  SERP_MEDIA: [],        // missing max-image-preview:large, og:image, ImageObject, primaryImageOfPage, or 404 schema image
  CANONICAL_HREFLANG: [],// missing/non-self canonical or missing reciprocal hreflang
  IDX_005_NOINDEX: [],   // links to noindex pages from depth-1 hubs
  CONT_001_THIN: [],     // indexable self-canonical pages < 300 words
  LNK_007_NOINDEX: [],   // internal links targeting noindex pages
  LNK_008_LEGACY: [],    // legacy ?service=web links
  HEAD_004_OUTLINE: [],  // missing H1 or skipped heading levels
};

// 1. Validate sitemap-static.xml, robots.txt, llms.txt
const sitemapStaticPath = path.join(DIST_DIR, 'sitemap-static.xml');
if (!fs.existsSync(sitemapStaticPath)) {
  issues.SITEMAP_ROBOTS.push('dist/sitemap-static.xml missing');
} else {
  const xml = fs.readFileSync(sitemapStaticPath, 'utf8');
  const locs = (xml.match(/<loc>([^<]+)<\/loc>/g) || []).map((m) => m.replace(/<\/?loc>/g, ''));
  if (locs.length < 50) {
    issues.SITEMAP_ROBOTS.push(`dist/sitemap-static.xml has only ${locs.length} URLs (expected >= 50)`);
  }
  for (const required of ['/blog/', '/en/blog/', '/book-a-call/', '/privacy-requests/']) {
    if (!locs.includes(`${SITE}${required}`)) {
      issues.SITEMAP_ROBOTS.push(`${required} missing from dist/sitemap-static.xml`);
    }
  }
  if (!xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"')) {
    issues.SITEMAP_ROBOTS.push('dist/sitemap-static.xml missing xmlns:image namespace');
  }
  const imageLocs = xml.match(/<image:loc>[^<]+<\/image:loc>/g) || [];
  if (imageLocs.length < locs.length) {
    issues.SITEMAP_ROBOTS.push(`dist/sitemap-static.xml has ${imageLocs.length} <image:loc> entries for ${locs.length} URLs`);
  }
}

const robotsPath = path.join(DIST_DIR, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  issues.SITEMAP_ROBOTS.push('dist/robots.txt missing');
} else {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  if (!robotsTxt.includes(`${SITE}/sitemap.xml`)) {
    issues.SITEMAP_ROBOTS.push(`dist/robots.txt missing ${SITE}/sitemap.xml directive`);
  }
}

const llmsPath = path.join(DIST_DIR, 'llms.txt');
if (!fs.existsSync(llmsPath)) {
  issues.SITEMAP_ROBOTS.push('dist/llms.txt missing');
} else {
  const llmsTxt = fs.readFileSync(llmsPath, 'utf8');
  if (!llmsTxt.includes(SITE)) {
    issues.SITEMAP_ROBOTS.push(`dist/llms.txt does not reference ${SITE}`);
  }
}

// 2. Verify blog hub Nginx SSI markers
for (const hubRel of ['blog/index.html', 'en/blog/index.html']) {
  const hubFile = path.join(DIST_DIR, hubRel);
  if (!fs.existsSync(hubFile)) {
    issues.BUILD_PRERENDER.push(`${hubRel} missing from dist/`);
  } else {
    const content = fs.readFileSync(hubFile, 'utf8');
    if (!content.includes('include virtual="/__ssi/blog-hub')) {
      issues.BUILD_PRERENDER.push(`${hubRel} missing /__ssi/blog-hub SSI directive`);
    }
  }
}

// Build map of noindex pages
const noindexPages = new Set();
for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const robots = content.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i)?.[1] || '';
  if (/noindex/i.test(robots)) {
    const norm = '/' + path.relative(DIST_DIR, file).replace(/\\/g, '/').replace(/index\.html$/, '');
    noindexPages.add(norm);
  }
}

// Strip <!--email_off-->...<!--/email_off--> and <script>/<style> to scan visible HTML for raw emails
function findUnwrappedEmails(html) {
  const body = html.split(/<body[^>]*>/i)[1] || html;
  const scrubbed = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/gi, ' ');
  return scrubbed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
}

// 3. Crawl every generated HTML file
for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = '/' + path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const isRedirect = /http-equiv=["']refresh["']/i.test(content);
  const is404 = rel.includes('404');

  // 3a. Email protection 404s or unwrapped visible emails
  if (content.includes('/cdn-cgi/l/email-protection')) {
    issues.TECH_002_EMAIL.push({ file: rel, reason: 'Contains /cdn-cgi/l/email-protection' });
  }
  const rawEmails = findUnwrappedEmails(content);
  if (rawEmails.length > 0) {
    issues.TECH_002_EMAIL.push({ file: rel, reason: `Unwrapped email(s): ${rawEmails.join(', ')}` });
  }

  // 3b. Image existence & alt checks
  if (content.includes('/src/assets/images')) {
    issues.IMG_004_BROKEN.push({ file: rel, reason: 'Legacy /src/assets/images path found' });
  }
  const imgMatches = [...content.matchAll(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi)];
  for (const m of imgMatches) {
    const src = m[1];
    if (src.startsWith('/') && !src.startsWith('//') && !src.startsWith('/api/') && !src.startsWith('/uploads/')) {
      const diskPath = path.join(DIST_DIR, src.split('?')[0]);
      if (!fs.existsSync(diskPath)) {
        issues.IMG_004_BROKEN.push({ file: rel, missingSrc: src });
      }
    }
    const tag = m[0];
    if (/alt=["']\s*["']/i.test(tag) && !/aria-hidden=["']true["']/i.test(tag)) {
      issues.IMG_002_ALT.push({ file: rel, tag: tag.slice(0, 80) });
    }
  }

  // 3c. JSON-LD validation
  const ldBlocks = [...content.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const parsedLdBlocks = [];
  for (const block of ldBlocks) {
    try {
      parsedLdBlocks.push(JSON.parse(block[1]));
    } catch (err) {
      issues.SCHEMA_JSONLD.push({ file: rel, error: err.message });
    }
  }

  // 3d. Canonical, hreflang, word count & headings for indexable self-canonical pages
  const robots = content.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i)?.[1] || '';
  const isNoindex = /noindex/i.test(robots);
  const canonical = content.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] || '';
  const expectedUrlPath = rel.replace(/index\.html$/, '');
  const selfUrl = `${SITE}${expectedUrlPath}`;
  const isSelfCanonical = canonical === selfUrl;

  if (!isRedirect && !is404 && !isNoindex && rel !== '/index.html') {
    if (!canonical) {
      issues.CANONICAL_HREFLANG.push({ file: rel, reason: 'Missing canonical link' });
    }
  }

  if (isSelfCanonical && !isNoindex && !isRedirect && !is404) {
    // SERP media & schema invariants
    if (!/max-image-preview:large/i.test(robots)) {
      issues.SERP_MEDIA.push({ file: rel, reason: `Missing max-image-preview:large in robots ("${robots}")` });
    }
    const ogImg = content.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1] || '';
    const ogImgW = content.match(/<meta\s+property=["']og:image:width["']\s+content=["']([^"']+)["']/i)?.[1] || '';
    const ogImgH = content.match(/<meta\s+property=["']og:image:height["']\s+content=["']([^"']+)["']/i)?.[1] || '';
    const ogImgAlt = content.match(/<meta\s+property=["']og:image:alt["']\s+content=["']([^"']+)["']/i)?.[1] || '';
    const twImg = content.match(/<meta\s+name=["']twitter:image["']\s+content=["']([^"']+)["']/i)?.[1] || '';
    if (!ogImg || !ogImgW || !ogImgH || !ogImgAlt || !twImg) {
      issues.SERP_MEDIA.push({ file: rel, reason: 'Incomplete og:image / twitter:image metadata' });
    } else if (ogImg.startsWith(`${SITE}/`)) {
      const ogDisk = path.join(DIST_DIR, ogImg.slice(SITE.length + 1).split('?')[0]);
      if (!fs.existsSync(ogDisk)) {
        issues.SERP_MEDIA.push({ file: rel, reason: `og:image asset missing in dist/: ${ogImg}` });
      }
    }

    const graphNodes = parsedLdBlocks.flatMap((doc) => (Array.isArray(doc['@graph']) ? doc['@graph'] : [doc]));
    const primaryImageNode = graphNodes.find(
      (n) => n && n['@type'] === 'ImageObject' && n['@id'] === `${canonical}#primaryimage`
    );
    const hasPrimaryImageRef = graphNodes.some((n) => n && n.primaryImageOfPage && n.primaryImageOfPage['@id'] === `${canonical}#primaryimage`);
    if (!primaryImageNode || !hasPrimaryImageRef) {
      issues.SERP_MEDIA.push({ file: rel, reason: 'Missing #primaryimage ImageObject or WebPage.primaryImageOfPage' });
    } else if (typeof primaryImageNode.url === 'string' && primaryImageNode.url.startsWith(`${SITE}/`)) {
      const schemaDisk = path.join(DIST_DIR, primaryImageNode.url.slice(SITE.length + 1).split('?')[0]);
      if (!fs.existsSync(schemaDisk)) {
        issues.SERP_MEDIA.push({ file: rel, reason: `Schema primaryImage asset missing in dist/: ${primaryImageNode.url}` });
      }
    }
    const svgLogo = graphNodes.some((n) => {
      const logoUrl = typeof n?.logo === 'string' ? n.logo : n?.logo?.url;
      return typeof logoUrl === 'string' && logoUrl.endsWith('.svg');
    });
    if (svgLogo) {
      issues.SERP_MEDIA.push({ file: rel, reason: 'SVG URL used for Organization.logo in JSON-LD (must be raster)' });
    }

    const hasFr = /<link\s+rel=["']alternate["']\s+hreflang=["']fr["']/i.test(content);
    const hasEn = /<link\s+rel=["']alternate["']\s+hreflang=["']en["']/i.test(content);
    const hasDefault = /<link\s+rel=["']alternate["']\s+hreflang=["']x-default["']/i.test(content);
    if (!hasFr || !hasEn || !hasDefault) {
      issues.CANONICAL_HREFLANG.push({
        file: rel,
        reason: `Incomplete hreflang alternates (fr=${hasFr}, en=${hasEn}, x-default=${hasDefault})`,
      });
    }

    const body = content.split(/<body[^>]*>/i)[1] || content;
    const cleanText = body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = cleanText.split(/\s+/).filter(Boolean).length;
    if (words < 300) {
      issues.CONT_001_THIN.push({ file: rel, words });
    }

    const headings = [...content.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => ({
      level: parseInt(m[1].slice(1), 10),
      text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    }));
    const h1Count = headings.filter((h) => h.level === 1).length;
    if (h1Count !== 1) {
      issues.HEAD_004_OUTLINE.push({ file: rel, reason: `Expected 1 H1, found ${h1Count}` });
    }
    let prev = 0;
    for (const h of headings) {
      if (prev > 0 && h.level > prev + 1) {
        issues.HEAD_004_OUTLINE.push({ file: rel, from: prev, to: h.level, heading: h.text });
      }
      prev = h.level;
    }
  }

  // 3e. Legacy ?service=web or links to noindex
  if (content.includes('?service=web')) {
    issues.LNK_008_LEGACY.push(rel);
  }
  const linkMatches = [...content.matchAll(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>/gi)];
  for (const m of linkMatches) {
    let href = m[1].split('#')[0].split('?')[0];
    if (href.endsWith('/index.html')) href = href.replace(/index\.html$/, '');
    if (href && noindexPages.has(href)) {
      issues.LNK_007_NOINDEX.push({ file: rel, target: href });
      if (rel === '/index.html' || rel === '/en/index.html') {
        issues.IDX_005_NOINDEX.push({ file: rel, target: href });
      }
    }
  }
}

console.log('================ PRE-DEPLOY SEO & PRERENDER REPORT ================');
for (const [key, list] of Object.entries(issues)) {
  console.log(`${key.padEnd(24, ' ')}: ${list.length} issue(s)`);
}

const totalIssues = Object.values(issues).reduce((sum, arr) => sum + arr.length, 0);
console.log('-------------------------------------------------------------------');
console.log(`TOTAL ISSUES: ${totalIssues}`);

if (totalIssues > 0) {
  console.error('\nFailed SEO/Prerender details:\n', JSON.stringify(issues, null, 2));
  process.exit(1);
}

console.log('\nPASS: All SEO, canonical, hreflang, schema, email_off, and prerender checks passed cleanly.');
