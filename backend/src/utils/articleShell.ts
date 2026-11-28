/**
 * Server-rendered article pages served inside the real app shell.
 *
 * nginx sends /blog/<slug>/ and /en/blog/<slug>/ to the backend. Instead of a standalone
 * HTML page (no navigation, no footer, different design), we take the prerendered blog
 * shell built by the frontend (same JS/CSS bundles as every other page), replace its SEO
 * head with the article's own, and pre-render the article inside #root with the same
 * classes the React page uses. Crawlers get full content; visitors get the real site,
 * and React swaps in without a visible jump.
 */

const SHELL_ORIGIN = process.env.FRONTEND_INTERNAL_URL || 'http://frontend';
// Short: a frontend rebuild changes asset hashes, and a stale shell would point at deleted bundles.
const SHELL_TTL_MS = 60 * 1000;
const shellCache = new Map<string, { html: string; at: number }>();

export async function loadAppShell(lang: 'fr' | 'en'): Promise<string | null> {
  const key = lang;
  const hit = shellCache.get(key);
  if (hit && Date.now() - hit.at < SHELL_TTL_MS) return hit.html;
  try {
    const res = await fetch(`${SHELL_ORIGIN}${lang === 'en' ? '/en/blog/' : '/blog/'}`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return hit?.html || null;
    const html = await res.text();
    // The hub is prerendered: #root carries attributes (data-prerendered) and the hub's content.
    if (!/<div id="root"[\s>]/.test(html) || !html.includes('</head>')) return hit?.html || null;
    shellCache.set(key, { html, at: Date.now() });
    return html;
  } catch {
    // Keep serving the last good shell if the frontend restarts.
    return hit?.html || null;
  }
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'section';

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

/** Same ids as the React page (src/pages/BlogArticlePage.tsx), so #anchors survive the swap. */
export function addHeadingIds(html: string): { html: string; toc: { id: string; text: string; level: number }[] } {
  const used = new Set<string>();
  const toc: { id: string; text: string; level: number }[] = [];
  // Headings inside CMS blocks (CTA, callouts) are not article sections: park those blocks first.
  const parked: string[] = [];
  const masked = html.replace(/<aside(?=[\s>])[\s\S]*?<\/aside>/gi, (block) => `%%CMS_BLOCK_${parked.push(block) - 1}%%`);
  const out = masked.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (full, lvl: string, attrs = '', inner: string) => {
    const text = stripTags(inner);
    if (!text) return full;
    const existing = /\sid="([^"]+)"/.exec(attrs)?.[1];
    let id = existing || slugifyHeading(text);
    for (let n = 2; used.has(id); n++) id = `${slugifyHeading(text)}-${n}`;
    used.add(id);
    toc.push({ id, text, level: Number(lvl) });
    const cleanAttrs = existing ? attrs.replace(/\sid="[^"]*"/, '') : attrs;
    return `<h${lvl} id="${id}"${cleanAttrs}>${inner}</h${lvl}>`;
  });
  return { html: out.replace(/%%CMS_BLOCK_(\d+)%%/g, (_m, i: string) => parked[Number(i)]), toc };
}

/** Removes the shell's page-specific SEO tags, then injects the article's head and body. */
export function composeArticleDocument(shell: string, opts: { lang: 'fr' | 'en'; headTags: string; rootHtml: string }): string | null {
  let doc = shell
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(?:description|robots)"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="(?:canonical|alternate)"[^>]*>\s*/gi, '')
    .replace(/<meta\s+(?:property|name)="(?:og|twitter):[^"]*"[^>]*>\s*/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<!--(?!\[)[\s\S]*?-->\s*/g, '')
    .replace(/<html lang="[^"]*"/i, `<html lang="${opts.lang}"`);

  const headEnd = doc.indexOf('</head>');
  const rootStart = doc.search(/<div id="root"[\s>]/);
  const bodyEnd = doc.lastIndexOf('</body>');
  if (headEnd < 0 || rootStart < 0 || bodyEnd < rootStart) return null;

  // Everything after #root in the shell's body is the hub's <noscript> fallback: drop it.
  return (
    doc.slice(0, headEnd) +
    opts.headTags +
    '\n  ' +
    doc.slice(headEnd, rootStart) +
    `<div id="root">${opts.rootHtml}</div>\n  ` +
    doc.slice(bodyEnd)
  );
}

export interface ShellArticle {
  lang: 'fr' | 'en';
  title: string;
  excerpt: string | null;
  bodyHtml: string;
  toc: { id: string; text: string; level: number }[];
  categoryName: string | null;
  authorName: string;
  publishedAt: Date | null;
  readingTimeMinutes: number;
  banner: { src: string; alt: string; width: number; height: number; avifSrcSet?: string | null; webpSrcSet?: string | null } | null;
  sibling: { urlPath: string } | null;
  related: { urlPath: string; title: string; categoryName: string | null; readingTimeMinutes: number; image: string | null; imageAlt: string; width: number; height: number }[];
}

/** Static markup mirroring BlogArticlePage's layout and Tailwind classes. */
export function renderArticleRoot(a: ShellArticle): string {
  const en = a.lang === 'en';
  const home = en ? '/en/' : '/';
  const blog = en ? '/en/blog/' : '/blog/';
  const call = en ? '/en/book-a-call/' : '/book-a-call/';
  const date = a.publishedAt
    ? new Date(a.publishedAt).toLocaleDateString(en ? 'en-US' : 'fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';
  const read = `${a.readingTimeMinutes} min ${en ? 'read' : 'de lecture'}`;
  const tocLabel = en ? 'In this article' : 'Sommaire de l’Article';

  const toc = a.toc.length
    ? `<aside class="hidden lg:block"><div class="sticky top-28 space-y-8"><nav aria-label="${en ? 'Table of contents' : 'Sommaire'}"><p class="mb-3 pl-3 text-[13px] font-semibold text-[#171916]">${tocLabel}</p><ol class="space-y-0.5 border-l border-[#E8EAE5]">${a.toc
        .map(
          (t) =>
            `<li><a href="#${t.id}" class="block py-1.5 pr-2 text-[13px] leading-snug text-[#72776E] ${t.level === 3 ? 'pl-6' : 'pl-3'}">${escapeHtml(t.text)}</a></li>`
        )
        .join('')}</ol></nav></div></aside>`
    : '';

  const related = a.related.length
    ? `<section aria-label="${en ? 'Keep reading' : 'À lire ensuite'}" class="max-w-6xl mx-auto px-4 sm:px-6 mt-20 sm:mt-24"><div class="flex items-end justify-between gap-4 border-b border-[#E8EAE5] pb-4"><h2 class="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em]">${
        en ? 'Keep reading' : 'À lire ensuite'
      }</h2><a href="${blog}" class="text-[13px] font-semibold text-[#276A3C]">${en ? 'All articles' : 'Tous les articles'}</a></div><div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">${a.related
        .map(
          (r) =>
            `<a href="${r.urlPath}" class="group flex flex-col rounded-2xl"><div class="relative aspect-[40/21] overflow-hidden rounded-2xl bg-[#EEF2EA]">${
              r.image
                ? `<img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.imageAlt)}" width="${r.width}" height="${r.height}" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover">`
                : ''
            }</div><p class="mt-4 text-xs text-[#72776E]">${r.categoryName ? `<span class="font-semibold text-[#276A3C]">${escapeHtml(r.categoryName)} · </span>` : ''}${r.readingTimeMinutes} min ${
              en ? 'read' : 'de lecture'
            }</p><h3 class="mt-1.5 font-display text-lg leading-snug font-bold tracking-[-0.02em]">${escapeHtml(r.title)}</h3></a>`
        )
        .join('')}</div></section>`
    : '';

  return `<div class="min-h-screen flex flex-col bg-[#FAFAF8] text-[#171916]"><main class="flex-1 pt-16 sm:pt-20"><article>
<header class="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
<nav aria-label="${en ? 'Breadcrumb' : "Fil d'Ariane"}" class="flex items-center gap-1.5 text-[13px] text-[#72776E] min-w-0"><a href="${home}">${en ? 'Home' : 'Accueil'}</a><span aria-hidden="true">/</span><a href="${blog}">Blog</a>${
    a.categoryName ? `<span aria-hidden="true">/</span><span class="truncate text-[#171916]">${escapeHtml(a.categoryName)}</span>` : ''
  }</nav>
${
  a.sibling
    ? `<p class="mt-5 text-[13px] text-[#525650]">${en ? 'Cet article est également disponible en français.' : 'This article is also available in English.'} <a href="${a.sibling.urlPath}" hreflang="${en ? 'fr' : 'en'}" class="font-semibold text-[#276A3C] underline underline-offset-4">${en ? 'Lire en Français' : 'Read in English'}</a></p>`
    : ''
}
<h1 class="mt-6 sm:mt-8 font-display text-[2.125rem] leading-[1.1] sm:text-[2.75rem] lg:text-[3.25rem] font-extrabold tracking-[-0.035em] text-balance">${escapeHtml(a.title)}</h1>
${a.excerpt ? `<p class="mt-5 text-lg sm:text-xl leading-relaxed text-[#525650] text-pretty">${escapeHtml(a.excerpt)}</p>` : ''}
<div class="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E8EAE5] pt-5"><img src="/logo-96.webp" alt="" width="40" height="40" class="w-10 h-10 rounded-full border border-[#E8EAE5] bg-white object-cover"><div class="text-[13px] leading-tight"><p class="font-semibold text-[#171916]">${escapeHtml(
    a.authorName
  )}</p><p class="mt-1 text-[#72776E]">${date ? `<time datetime="${new Date(a.publishedAt as Date).toISOString()}">${date}</time> · ` : ''}${read}</p></div></div>
</header>
${
  a.banner
    ? `<figure class="max-w-5xl mx-auto px-4 sm:px-6 mt-10 sm:mt-12"><picture>${a.banner.avifSrcSet ? `<source type="image/avif" srcset="${escapeHtml(a.banner.avifSrcSet)}" sizes="(min-width: 1024px) 976px, 100vw">` : ''}${a.banner.webpSrcSet ? `<source type="image/webp" srcset="${escapeHtml(a.banner.webpSrcSet)}" sizes="(min-width: 1024px) 976px, 100vw">` : ''}<img src="${escapeHtml(a.banner.src)}" alt="${escapeHtml(a.banner.alt)}" width="${a.banner.width}" height="${a.banner.height}" fetchpriority="high" decoding="async" class="w-full aspect-[40/21] object-cover rounded-2xl bg-[#EEF0EB]"></picture></figure>`
    : ''
}
<div class="max-w-6xl mx-auto px-4 sm:px-6 mt-10 sm:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16 xl:gap-20"><div class="min-w-0 max-w-[44rem] w-full mx-auto lg:mx-0 lg:justify-self-end"><div data-testid="public-article-content" class="blog-article-prose">${a.bodyHtml}</div></div>${toc}</div>
</article>
${related}
<section class="max-w-6xl mx-auto px-4 sm:px-6 mt-20 sm:mt-24 pb-20"><div class="rounded-3xl bg-[#171B19] text-white px-6 py-10 sm:px-12 sm:py-14"><h2 class="font-display text-[1.75rem] sm:text-4xl leading-[1.15] font-bold tracking-[-0.03em]">${
    en ? 'Ready to Scale Your Search Engine Acquisition?' : 'Besoin d’un Accompagnement SEO Sur-Mesure ?'
  }</h2><p class="mt-6"><a href="${call}" class="inline-flex items-center h-12 px-6 rounded-xl bg-[#92CC64] text-[#171916] text-[15px] font-semibold">${
    en ? 'Book a Strategic Call' : 'Réserver un Échange Stratégique'
  }</a></p></div></section>
</main></div>`;
}
