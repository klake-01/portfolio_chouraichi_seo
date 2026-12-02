import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, ArrowUpRight, ChevronRight, X } from 'lucide-react';
import type { Language } from '../router/routeParser';

export interface PublicArticleItem {
  id: string;
  title: string;
  slug: string;
  urlPath: string;
  canonicalUrl: string;
  excerpt: string | null;
  featuredImage: string | null;
  featuredImageAlt: string | null;
  featuredImageWidth?: number | null;
  featuredImageHeight?: number | null;
  /** Responsive WebP candidates (only when the media pipeline made width variants). */
  featuredImageSrcSet?: string | null;
  language: string;
  readingTimeMinutes: number;
  publishedAt: string | null;
  updatedAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  author: {
    name: string;
    avatarUrl?: string;
  };
  tags: Array<{ id: string; name: string; slug: string }>;
}

interface BlogHubPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
}

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF8]';

/** Same-tab client navigation that still behaves like a real link (new tab, copy URL, crawlers). */
const linkHandler = (href: string, onNavigate: (p: string) => void) => (e: React.MouseEvent) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  onNavigate(href);
};

/** Cover shown when an article has no banner: typographic, not a logo on a gradient. */
const TypographicCover: React.FC<{ category?: string | null; size: 'lg' | 'sm' }> = ({ category, size }) => (
  <div aria-hidden="true" className="absolute inset-0 flex items-end bg-[#EEF2EA] p-5 sm:p-7 overflow-hidden">
    <span
      className={`font-display font-extrabold leading-[0.95] tracking-[-0.045em] text-[#276A3C]/[0.85] text-balance ${
        size === 'lg' ? 'text-5xl sm:text-6xl' : 'text-4xl'
      }`}
    >
      {category || 'Y.CHOURAICHI'}
    </span>
  </div>
);

/**
 * Article list included by nginx (SSI) into the hub's HTML and parsed by src/main.tsx: used once,
 * as the first state, so the hub shows its articles without a loading state or a second request.
 */
type HubWindow = Window & {
  __ycBlogHubData?: { lang?: string; scope?: string; articles?: PublicArticleItem[] };
};

// Read-only during render (React may discard a render attempt and run the initializer again);
// the data is consumed in the mount effect below.
function readIncludedArticles(lang: Language): PublicArticleItem[] | null {
  if (typeof window === 'undefined') return null;
  const data = (window as HubWindow).__ycBlogHubData;
  if (!data || !Array.isArray(data.articles)) return null;
  if (data.scope !== 'all' && data.lang !== lang) return null;
  return data.articles;
}

/** Editorial language tag badge cleanly separating FR and EN articles in the unified grid. */
const LanguageBadge: React.FC<{ articleLang: string; uiIsEn: boolean }> = ({ articleLang, uiIsEn }) => {
  const isEnArticle = articleLang === 'en';
  return (
    <span
      data-testid={`article-lang-badge-${isEnArticle ? 'en' : 'fr'}`}
      aria-label={
        isEnArticle
          ? uiIsEn ? 'English article' : 'Article en anglais'
          : uiIsEn ? 'French article' : 'Article en français'
      }
      className={`inline-flex items-center gap-1.5 h-[22px] px-2 rounded-md text-[11px] font-semibold tracking-[0.04em] uppercase border shrink-0 ${
        isEnArticle
          ? 'bg-[#F1F9E9] text-[#276A3C] border-[#C8E5B4]'
          : 'bg-[#F1F2EE] text-[#171916] border-[#DDE0D8]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full ${isEnArticle ? 'bg-[#6FAE42]' : 'bg-[#171916]'}`}
      />
      <span>{isEnArticle ? 'EN' : 'FR'}</span>
    </span>
  );
};

export const BlogHubPage: React.FC<BlogHubPageProps> = ({ lang, onNavigate }) => {
  const isEn = lang === 'en';
  const [included] = useState(() => readIncludedArticles(lang));
  const [articles, setArticles] = useState<PublicArticleItem[]>(included || []);
  const [isLoading, setIsLoading] = useState(!included);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<'ALL' | 'fr' | 'en'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const skipFirstFetch = React.useRef(!!included);

  useEffect(() => {
    if (skipFirstFetch.current) {
      // Used once: a later visit to the hub (client navigation) loads a fresh list.
      skipFirstFetch.current = false;
      delete (window as HubWindow).__ycBlogHubData;
      return;
    }
    let isMounted = true;
    setIsLoading(true);
    setLoadError(false);

    fetch('/api/v1/public/articles?lang=all&limit=50')
      .then((res) => res.json())
      .then((json) => {
        if (!isMounted) return;
        if (json.success && json.data) {
          setArticles(Array.isArray(json.data) ? json.data : json.data.articles || []);
        } else {
          setLoadError(true);
        }
      })
      .catch(() => isMounted && setLoadError(true))
      .finally(() => isMounted && setIsLoading(false));

    return () => {
      isMounted = false;
    };
  }, [lang]);

  const { frCount, enCount } = React.useMemo(() => {
    let fr = 0;
    let en = 0;
    articles.forEach((a) => {
      if (a.language === 'en') en += 1;
      else fr += 1;
    });
    return { frCount: fr, enCount: en };
  }, [articles]);

  const langScopedArticles = React.useMemo(() => {
    if (selectedLanguage === 'ALL') return articles;
    return articles.filter((a) => (selectedLanguage === 'en' ? a.language === 'en' : a.language !== 'en'));
  }, [articles, selectedLanguage]);

  const categories = React.useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    langScopedArticles.forEach((a) => {
      if (!a.category) return;
      const cur = map.get(a.category.slug);
      map.set(a.category.slug, { name: a.category.name, count: (cur?.count || 0) + 1 });
    });
    return Array.from(map.entries()).map(([slug, v]) => ({ slug, ...v }));
  }, [langScopedArticles]);

  const handleSelectLanguage = (nextLang: 'ALL' | 'fr' | 'en') => {
    setSelectedLanguage(nextLang);
    if (selectedCategory !== 'ALL' && nextLang !== 'ALL') {
      const hasCat = articles.some(
        (a) =>
          (nextLang === 'en' ? a.language === 'en' : a.language !== 'en') &&
          a.category?.slug === selectedCategory
      );
      if (!hasCat) setSelectedCategory('ALL');
    }
  };

  const filteredArticles = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return langScopedArticles.filter((a) => {
      const matchesCategory = selectedCategory === 'ALL' || a.category?.slug === selectedCategory;
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        (a.excerpt || '').toLowerCase().includes(q) ||
        (a.category?.name || '').toLowerCase().includes(q) ||
        a.language.toLowerCase() === q;
      return matchesCategory && matchesSearch;
    });
  }, [langScopedArticles, selectedCategory, searchQuery]);

  const isFiltering = selectedLanguage !== 'ALL' || selectedCategory !== 'ALL' || !!searchQuery.trim();
  const [lead, ...rest] = filteredArticles;
  // The lead story only reads as "featured" on the unfiltered index.
  const showLead = !isFiltering && !!lead;
  const gridItems = showLead ? rest : filteredArticles;

  const hrefFor = (a: PublicArticleItem) =>
    a.urlPath || (a.language === 'en' ? `/en/blog/${a.slug}/` : `/blog/${a.slug}/`);
  const dateFor = (a: PublicArticleItem, month: 'short' | 'long' = 'short') =>
    a.publishedAt
      ? new Date(a.publishedAt).toLocaleDateString(isEn ? 'en-US' : 'fr-FR', { year: 'numeric', month, day: 'numeric' })
      : null;
  const readLabel = (m: number) => `${m} min ${isEn ? 'read' : 'de lecture'}`;
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLanguage('ALL');
    setSelectedCategory('ALL');
  };

  const chip = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1.5 h-9 px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${FOCUS} ${
      active ? 'bg-[#171916] text-white' : 'text-[#525650] hover:bg-[#EEF0EB] hover:text-[#171916]'
    }`;

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916]">
      {/* Masthead */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <nav aria-label={isEn ? 'Breadcrumb' : "Fil d'Ariane"} className="flex items-center gap-1.5 text-[13px] text-[#60655C]">
          <a href={isEn ? '/en/' : '/'} onClick={linkHandler(isEn ? '/en/' : '/', onNavigate)} className={`rounded hover:text-[#276A3C] transition-colors ${FOCUS}`}>
            {isEn ? 'Home' : 'Accueil'}
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-[#A4A9A0]" aria-hidden="true" />
          <span className="text-[#171916]" aria-current="page">
            Blog
          </span>
        </nav>

        <div className="mt-6 sm:mt-8 grid gap-4 lg:grid-cols-12 lg:items-end">
          <h1 className="lg:col-span-8 font-display text-[2.25rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.035em] text-balance">
            {isEn ? 'Actionable Organic Growth & Engineering Blueprints' : 'Analyses Techniques & Stratégies d’Acquisition Google'}
          </h1>
          <p className="lg:col-span-4 text-base sm:text-[17px] leading-relaxed text-[#525650] lg:pb-2">
            {isEn
              ? 'Empirical SEO experiments, Core Web Vitals optimization, and enterprise architecture blueprints designed for scale.'
              : 'Articles approfondis, décryptages d’algorithmes Google et retours d’expérience concrets pour bâtir une autorité organique pérenne.'}
          </p>
        </div>

        {/* Toolbar */}
        <div className="mt-8 sm:mt-10 py-3 border-y border-[#E8EAE5] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
            {/* Editorial Language Segmented Filter */}
            <div
              role="group"
              aria-label={isEn ? 'Filter by article language' : 'Filtrer par langue'}
              data-testid="blog-language-filter"
              className="inline-flex self-start shrink-0 items-center p-1 rounded-full bg-[#F1F2EE] border border-[#E8EAE5]"
            >
              {(
                [
                  { id: 'ALL' as const, label: isEn ? 'All' : 'Toutes', count: articles.length },
                  { id: 'fr' as const, label: 'FR', count: frCount },
                  { id: 'en' as const, label: 'EN', count: enCount },
                ] as const
              ).map((tab) => {
                const active = selectedLanguage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectLanguage(tab.id)}
                    className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs transition-all cursor-pointer ${FOCUS} ${
                      active
                        ? 'bg-white text-[#171916] font-semibold shadow-[0_1px_2px_rgba(23,25,22,0.08)]'
                        : 'text-[#525650] hover:text-[#171916] font-medium'
                    }`}
                  >
                    {tab.id !== 'ALL' && (
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          tab.id === 'en' ? 'bg-[#6FAE42]' : 'bg-[#171916]'
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                    <span className="tabular-nums text-[11px] text-[#60655C]">{tab.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:block w-px h-5 bg-[#E8EAE5] shrink-0" aria-hidden="true" />

            {/* Category Pills */}
            <div role="group" aria-label={isEn ? 'Filter by category' : 'Filtrer par catégorie'} className="-mx-1 px-1 flex items-center gap-1 overflow-x-auto scrollbar-none min-w-0">
              <button type="button" aria-pressed={selectedCategory === 'ALL'} onClick={() => setSelectedCategory('ALL')} className={chip(selectedCategory === 'ALL')}>
                {isEn ? 'All topics' : 'Tous'}
                <span className={`tabular-nums text-xs ${selectedCategory === 'ALL' ? 'text-white/60' : 'text-[#6E736B]'}`}>{langScopedArticles.length}</span>
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={selectedCategory === c.slug}
                  onClick={() => setSelectedCategory(c.slug)}
                  className={chip(selectedCategory === c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <label className="relative block w-full lg:w-72 shrink-0">
            <span className="sr-only">{isEn ? 'Search articles' : 'Rechercher un article'}</span>
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E736B] pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search articles...' : 'Rechercher un guide...'}
              className="w-full h-10 pl-10 pr-9 bg-white border border-[#E8EAE5] rounded-full text-sm text-[#171916] placeholder:text-[#6E736B] hover:border-[#D5D8D0] focus:outline-none focus:border-[#276A3C] focus:ring-2 focus:ring-[#92CC64]/30 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={isEn ? 'Clear search' : 'Effacer la recherche'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-7 h-7 rounded-full text-[#60655C] hover:bg-[#F1F2EE] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </label>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-20">
        {isLoading ? (
          <div role="status" aria-busy="true" aria-label={isEn ? 'Loading articles' : 'Chargement des articles'}>
            <div className="grid gap-8 lg:grid-cols-12 animate-pulse">
              <div className="lg:col-span-7 aspect-[40/21] rounded-2xl bg-[#EEF0EB]" />
              <div className="lg:col-span-5 space-y-4 lg:pt-6">
                <div className="h-3 w-32 rounded bg-[#EEF0EB]" />
                <div className="h-8 w-full rounded bg-[#EEF0EB]" />
                <div className="h-8 w-4/5 rounded bg-[#EEF0EB]" />
                <div className="h-4 w-full rounded bg-[#EEF0EB]" />
              </div>
            </div>
          </div>
        ) : loadError && articles.length === 0 ? (
          <div className="max-w-md mx-auto py-16 text-center">
            <h2 className="font-display text-xl font-bold">{isEn ? 'Articles could not load' : 'Les articles n’ont pas pu être chargés'}</h2>
            <p className="mt-2 text-sm text-[#525650]">{isEn ? 'Check your connection, then reload the page.' : 'Vérifiez votre connexion puis rechargez la page.'}</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="max-w-md mx-auto py-16 text-center">
            <h2 className="font-display text-xl font-bold">{isEn ? 'No articles found' : 'Aucun article trouvé'}</h2>
            <p className="mt-2 text-sm text-[#525650]">
              {isEn
                ? 'Try broadening your search keywords or resetting category filters.'
                : 'Aucun guide ne correspond à vos filtres actuels. Réinitialisez la recherche pour afficher tous les articles.'}
            </p>
            {isFiltering && (
              <button type="button" onClick={resetFilters} className={`mt-6 inline-flex items-center h-10 px-5 rounded-full bg-[#171916] text-white text-sm font-semibold hover:bg-[#2A2E28] transition-colors cursor-pointer ${FOCUS}`}>
                {isEn ? 'Reset filters' : 'Réinitialiser les filtres'}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Lead story */}
            {showLead && (
              <a
                href={hrefFor(lead)}
                onClick={linkHandler(hrefFor(lead), onNavigate)}
                data-testid={`blog-card-${lead.slug}`}
                className={`group grid gap-6 lg:gap-10 lg:grid-cols-12 lg:items-center rounded-2xl ${FOCUS}`}
              >
                <div className="relative lg:col-span-7 aspect-[40/21] overflow-hidden rounded-2xl bg-[#EEF0EB]">
                  {lead.featuredImage ? (
                    <img
                      src={lead.featuredImage}
                      srcSet={lead.featuredImageSrcSet || undefined}
                      sizes={lead.featuredImageSrcSet ? '(min-width: 1024px) 680px, 100vw' : undefined}
                      alt={lead.featuredImageAlt || lead.title}
                      width={lead.featuredImageWidth || 1600}
                      height={lead.featuredImageHeight || 840}
                      fetchPriority="high"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <TypographicCover category={lead.category?.name} size="lg" />
                  )}
                </div>
                <div className="lg:col-span-5">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[13px] text-[#60655C]">
                    <LanguageBadge articleLang={lead.language} uiIsEn={isEn} />
                    {lead.category && <span className="font-semibold text-[#276A3C]">{lead.category.name}</span>}
                    {lead.category && <span aria-hidden="true">·</span>}
                    {dateFor(lead, 'long') && <time dateTime={lead.publishedAt || undefined}>{dateFor(lead, 'long')}</time>}
                    <span aria-hidden="true">·</span>
                    <span>{readLabel(lead.readingTimeMinutes)}</span>
                  </p>
                  <h2 className="mt-3 font-display text-[1.75rem] sm:text-[2.125rem] leading-[1.15] font-bold tracking-[-0.03em] text-balance group-hover:text-[#276A3C] transition-colors">
                    {lead.title}
                  </h2>
                  {lead.excerpt && <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#525650] line-clamp-3">{lead.excerpt}</p>}
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#171916]">
                    {isEn ? 'Read the article' : 'Lire l’article'}
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            )}

            {gridItems.length > 0 && (
              <section aria-label={isEn ? 'All articles' : 'Tous les articles'} className={showLead ? 'mt-14 sm:mt-20' : ''}>
                {showLead && (
                  <h2 className="mb-6 font-display text-lg font-bold tracking-[-0.02em]">{isEn ? 'Latest articles' : 'Derniers articles'}</h2>
                )}
                <div data-testid="public-blog-articles-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                  {gridItems.map((article) => (
                    <a
                      key={article.id}
                      href={hrefFor(article)}
                      onClick={linkHandler(hrefFor(article), onNavigate)}
                      data-testid={`blog-card-${article.slug}`}
                      className={`group flex flex-col rounded-2xl ${FOCUS}`}
                    >
                      <div className="relative aspect-[40/21] overflow-hidden rounded-2xl bg-[#EEF0EB]">
                        {article.featuredImage ? (
                          <img
                            src={article.featuredImage}
                            srcSet={article.featuredImageSrcSet || undefined}
                            sizes={article.featuredImageSrcSet ? '(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw' : undefined}
                            alt={article.featuredImageAlt || article.title}
                            width={article.featuredImageWidth || 1600}
                            height={article.featuredImageHeight || 840}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                          />
                        ) : (
                          <TypographicCover category={article.category?.name} size="sm" />
                        )}
                      </div>
                      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#60655C]">
                        <LanguageBadge articleLang={article.language} uiIsEn={isEn} />
                        {article.category && <span className="font-semibold text-[#276A3C]">{article.category.name}</span>}
                        {article.category && <span aria-hidden="true">·</span>}
                        {dateFor(article) && <time dateTime={article.publishedAt || undefined}>{dateFor(article)}</time>}
                        <span aria-hidden="true">·</span>
                        <span>{readLabel(article.readingTimeMinutes)}</span>
                      </p>
                      <h3 className="mt-2 font-display text-lg sm:text-xl leading-snug font-bold tracking-[-0.02em] text-balance group-hover:text-[#276A3C] transition-colors">
                        {article.title}
                      </h3>
                      {article.excerpt && <p className="mt-2 text-sm leading-relaxed text-[#525650] line-clamp-2">{article.excerpt}</p>}
                    </a>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Editorial Pillars & Search Engineering Framework */}
        <section className="mt-16 sm:mt-24 pt-12 border-t border-[#E8EAE5]">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-mono uppercase tracking-wider text-[#276A3C] font-bold block mb-2">
              {isEn ? 'EDITORIAL PILLARS & SEARCH ARCHITECTURE' : 'LIGNES ÉDITORIALES & INGÉNIERIE SEO'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#171916]">
              {isEn
                ? 'Empirical SEO Engineering, Core Web Vitals, and Organic Growth Blueprint'
                : 'Méthodologie d’Ingénierie SEO, Core Web Vitals et Architecture de Recherche'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#525650] leading-relaxed">
              {isEn
                ? 'Our publications dissect the intersection of modern software engineering and search engine indexing mechanics. We reject speculative guesswork in favor of reproducible data, server-side log analysis, and documented Google Search Console performance benchmarks.'
                : 'Nos publications décryptent les mécanismes profonds de l’exploration, de l’indexation et de la pertinence algorithmique de Google. Loin des recettes superficielles, chaque analyse repose sur des tests réels, l’analyse des logs de serveurs et des données de trafic vérifiées.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-2xs">
              <span className="text-xs font-bold text-[#276A3C] uppercase tracking-wider block mb-2 font-mono">01 · TECH</span>
              <h3 className="text-base font-bold text-[#171916] mb-2">{isEn ? 'Technical SEO & Crawlability' : 'SEO Technique & Rendu'}</h3>
              <p className="text-xs text-[#525650] leading-relaxed">
                {isEn
                  ? 'Server-side rendering, hydration debugging, crawl budget preservation, XML sitemaps, and strict canonicalization contracts.'
                  : 'Rendu côté serveur, résolution des conflits d’hydratation, préservation du budget de crawl, sitemaps XML et balisage canonique.'}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-2xs">
              <span className="text-xs font-bold text-[#276A3C] uppercase tracking-wider block mb-2 font-mono">02 · SPEED</span>
              <h3 className="text-base font-bold text-[#171916] mb-2">{isEn ? 'Core Web Vitals & Latency' : 'Core Web Vitals & Vitesse'}</h3>
              <p className="text-xs text-[#525650] leading-relaxed">
                {isEn
                  ? 'Targeting sub-second LCP, zero CLS, and instant INP through image pipeline compression, edge CDN caching, and modern bundle splitting.'
                  : 'Atteinte de scores Core Web Vitals parfaits (LCP sub-seconde, CLS nul, INP fluide) via compression d’assets et mise en cache edge.'}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-2xs">
              <span className="text-xs font-bold text-[#276A3C] uppercase tracking-wider block mb-2 font-mono">03 · E-COMMERCE</span>
              <h3 className="text-base font-bold text-[#171916] mb-2">{isEn ? 'E-Commerce & Faceted Silos' : 'E-Commerce & Filtres Facettés'}</h3>
              <p className="text-xs text-[#525650] leading-relaxed">
                {isEn
                  ? 'Structured data, Merchant schema, faceted filter governance, category pagination, and conversion-focused commercial content hubs.'
                  : 'Gestion des filtres facettés, données structurées Merchant, pagination propre et maillage interne orienté conversion marchande.'}
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#E8EAE5] shadow-2xs">
              <span className="text-xs font-bold text-[#276A3C] uppercase tracking-wider block mb-2 font-mono">04 · GLOBAL</span>
              <h3 className="text-base font-bold text-[#171916] mb-2">{isEn ? 'International & Hreflang' : 'SEO International & Hreflang'}</h3>
              <p className="text-xs text-[#525650] leading-relaxed">
                {isEn
                  ? 'Bidirectional hreflang tag alignment, geographic market targeting, multi-region content parity, and international legal compliance.'
                  : 'Alignement bilatéral des balises hreflang, ciblage géographique par pays, parité sémantique et conformité réglementaire.'}
              </p>
            </div>
          </div>
        </section>

        {/* Conversion */}
        <section className="mt-20 sm:mt-28 rounded-3xl bg-[#171B19] text-white px-6 py-10 sm:px-12 sm:py-14 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[1.75rem] sm:text-4xl leading-[1.15] font-bold tracking-[-0.03em] text-balance">
              {isEn ? 'Ready to Scale Your Search Engine Acquisition?' : 'Besoin d’un Accompagnement SEO Sur-Mesure ?'}
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#C9CCC4] max-w-xl">
              {isEn
                ? 'Book an exploratory strategic call with Yassine Chouraichi to diagnose bottlenecks and unlock revenue-driving organic visibility.'
                : 'Réservez un échange stratégique direct pour auditer votre site, résoudre vos blocages techniques et structurer votre feuille de route de croissance.'}
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <a
              href={isEn ? '/en/book-a-call/' : '/book-a-call/'}
              onClick={linkHandler(isEn ? '/en/book-a-call/' : '/book-a-call/', onNavigate)}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl whitespace-nowrap bg-[#92CC64] text-[#171916] text-[15px] font-semibold hover:bg-[#A3D879] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B19]"
            >
              {isEn ? 'Book a Strategic Call' : 'Réserver un Échange Stratégique'}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={isEn ? '/en/pricing/' : '/pricing/'}
              onClick={linkHandler(isEn ? '/en/pricing/' : '/pricing/', onNavigate)}
              className="inline-flex items-center justify-center gap-1.5 h-12 px-6 rounded-xl whitespace-nowrap border border-white/15 text-[15px] font-medium text-white hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
            >
              {isEn ? 'View Pricing & Packages' : 'Consulter les Tarifs'}
              <ArrowUpRight className="w-4 h-4 text-white/60" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
