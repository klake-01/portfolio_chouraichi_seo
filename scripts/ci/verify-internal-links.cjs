#!/usr/bin/env node
/**
 * Pre-Deploy Contextual Internal-Linking & Language-Silo Purity Gate
 * Enforces docs/playbooks/seo-internal-linking-cro-architecture.md:
 *  - 0 cross-language body links (strict FR<->FR and EN<->EN isolation)
 *  - 0 banned generic anchors ("cliquez ici", "en savoir plus", "read more", etc.)
 *  - 0 dead-end commercial service/hub pages (outCtx < 4)
 *  - 0 orphan/starved commercial service/hub pages (inCtx < 3)
 *  - Root homepages (/ and /en/) distribute >= 6 contextual links
 */
const fs = require('node:fs');
const path = require('node:path');

const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(DIST_DIR)) {
  console.error('ERROR: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

function walkHtml(dir, base = '') {
  let out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out = out.concat(walkHtml(full, `${base}/${ent.name}`));
    } else if (ent.name === 'index.html') {
      out.push({ route: base === '' ? '/' : `${base}/`, file: full });
    }
  }
  return out;
}

const BANNED_ANCHORS = new Set([
  'cliquez ici',
  'en savoir plus',
  "plus d'informations",
  'plus d’informations',
  'lire la suite',
  'click here',
  'read more',
  'learn more',
]);

const COMMERCIAL_ROUTES = [
  '/seo/',
  '/seo/audit-seo/',
  '/seo/referencement-technique/',
  '/seo/referencement-local/',
  '/seo/seo-ecommerce/',
  '/seo/seo-international/',
  '/seo/recherche-mots-cles-contenu/',
  '/seo/geo-recherche-ia/',
  '/seo/seo-maroc/',
  '/seo/tarifs-consultant-seo/',
  '/web-development/',
  '/web-development/website-redesign/',
  '/web-development/custom-development/',
  '/web-development/web-applications/',
  '/web-development/ecommerce/',
  '/web-development/wordpress/',
  '/web-development/mobile-apps/',
  '/web-development/ux-ui-design/',
  '/web-development/maintenance-performance/',
  '/en/seo/',
  '/en/seo/seo-audit/',
  '/en/seo/technical-seo/',
  '/en/seo/local-seo/',
  '/en/seo/ecommerce-seo/',
  '/en/seo/international-seo/',
  '/en/seo/keyword-research-content/',
  '/en/seo/geo-ai-search/',
  '/en/seo/seo-morocco/',
  '/en/seo/consulting-pricing/',
  '/en/web-development/',
  '/en/web-development/website-redesign/',
  '/en/web-development/custom-development/',
  '/en/web-development/web-applications/',
  '/en/web-development/ecommerce/',
  '/en/web-development/wordpress/',
  '/en/web-development/mobile-apps/',
  '/en/web-development/ux-ui-design/',
  '/en/web-development/maintenance-performance/',
];

const files = walkHtml(DIST_DIR);
const inMap = {};
const outMap = {};
const crossLangLeaks = [];
const bannedHits = [];

for (const { route, file } of files) {
  if (route.startsWith('/admin') || route.startsWith('/fr/')) continue;
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('http-equiv="refresh"')) continue;

  let body = html;
  const bodyMatch = body.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) body = bodyMatch[1];
  body = body
    .replace(/<header\b[\s\S]*?<\/header>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ');

  const isEnRoute = route === '/en/' || route.startsWith('/en/');
  const targets = new Set();
  const linkRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;

  while ((m = linkRe.exec(body)) !== null) {
    const href = m[1].trim();
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/#') || href.startsWith('/api')) continue;
    const cleanHref = href.split('#')[0].split('?')[0];
    const normHref = cleanHref === '/' ? '/' : cleanHref.endsWith('/') ? cleanHref : `${cleanHref}/`;
    if (normHref === route) continue;

    targets.add(normHref);
    inMap[normHref] = (inMap[normHref] || 0) + 1;

    const targetIsEn = normHref === '/en/' || normHref.startsWith('/en/');
    if (isEnRoute !== targetIsEn && !/français|english|read in/i.test(text)) {
      crossLangLeaks.push({ from: route, to: normHref, anchor: text.slice(0, 60) });
    }

    if (BANNED_ANCHORS.has(text.toLowerCase())) {
      bannedHits.push({ from: route, to: normHref, anchor: text });
    }
  }

  outMap[route] = [...targets];
}

const deadEnds = [];
const orphans = [];
const rootIssues = [];

for (const route of COMMERCIAL_ROUTES) {
  const inCount = inMap[route] || 0;
  const outCount = (outMap[route] || []).length;
  if (outCount < 4) deadEnds.push({ route, outCtx: outCount, minRequired: 4 });
  if (inCount < 3) orphans.push({ route, inCtx: inCount, minRequired: 3 });
}

for (const root of ['/', '/en/']) {
  const outCount = (outMap[root] || []).length;
  if (outCount < 6) rootIssues.push({ route: root, outCtx: outCount, minRequired: 6 });
}

for (const hub of ['/blog/', '/en/blog/']) {
  const inCount = inMap[hub] || 0;
  if (inCount < 3) orphans.push({ route: hub, inCtx: inCount, minRequired: 3 });
}

console.log('=========== PRE-DEPLOY INTERNAL LINKING & SILO GATE ===========');
console.log(`Routes scanned             : ${files.length}`);
console.log(`Cross-language body leaks  : ${crossLangLeaks.length}`);
console.log(`Banned generic anchors     : ${bannedHits.length}`);
console.log(`Dead-end commercial pages  : ${deadEnds.length}`);
console.log(`Orphan/starved pages       : ${orphans.length}`);
console.log(`Homepage distributor gaps  : ${rootIssues.length}`);
console.log('---------------------------------------------------------------');

const totalIssues =
  crossLangLeaks.length + bannedHits.length + deadEnds.length + orphans.length + rootIssues.length;

if (totalIssues > 0) {
  console.error(
    JSON.stringify({ crossLangLeaks, bannedHits, deadEnds, orphans, rootIssues }, null, 2)
  );
  process.exit(1);
}

console.log('PASS: All contextual internal-linking, CRO hub, and language-silo checks passed cleanly.');
