/**
 * HTML fragment that nginx includes (SSI) into the prerendered blog hubs: a crawlable article list
 * plus the same data as JSON (#blog-hub-data) that the client uses as its first state.
 */
export interface HubArticle {
  title: string;
  urlPath: string;
  language?: string;
  excerpt: string | null;
  publishedAt: string | null;
  readingTimeMinutes: number;
  category: { name: string } | null;
  [key: string]: unknown;
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON safe inside <script>: no "</script>", "<!--" or line separators can break out. */
export const scriptJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function renderBlogHubFragment(lang: 'fr' | 'en', articles: HubArticle[]): string {
  const isEn = lang === 'en';
  const heading = isEn ? 'All articles' : 'Tous les articles';
  const items = articles
    .map((a) => {
      const artLangCode = a.language === 'en' ? 'EN' : 'FR';
      const langBadge =
        artLangCode === 'EN'
          ? '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#F1F9E9] text-[#276A3C] border border-[#C8E5B4] mr-1.5">EN</span>'
          : '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#F1F2EE] text-[#171916] border border-[#DDE0D8] mr-1.5">FR</span>';
      const date = a.publishedAt
        ? `<time datetime="${esc(a.publishedAt)}">${esc(
            new Date(a.publishedAt).toLocaleDateString(isEn ? 'en-US' : 'fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
          )}</time> · `
        : '';
      const meta = `${langBadge}${date}${a.readingTimeMinutes} min ${isEn ? 'read' : 'de lecture'}${a.category ? ` · ${esc(a.category.name)}` : ''}`;
      return `<li class="py-5 border-b border-[#E8EAE5]"><h3 class="text-lg font-semibold text-[#171916]"><a href="${esc(a.urlPath)}" class="hover:text-[#276A3C]">${esc(a.title)}</a></h3>${
        a.excerpt ? `<p class="mt-1 text-sm text-[#525650]">${esc(a.excerpt)}</p>` : ''
      }<p class="mt-1 text-xs text-[#72776E]">${meta}</p></li>`;
    })
    .join('');
  const list = articles.length
    ? `<section id="blog-hub-ssr" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16" aria-label="${heading}"><h2 class="text-2xl font-bold text-[#171916] mb-2">${heading}</h2><ul>${items}</ul></section>`
    : '';
  return `${list}<script type="application/json" id="blog-hub-data">${scriptJson({ lang, scope: 'all', articles })}</script>`;
}
