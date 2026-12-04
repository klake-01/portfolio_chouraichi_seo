/**
 * Keyword & inventory insights: turns the raw keyword vault, the site page
 * inventory, internal links and (when connected) Search Console rows into
 *   - one inventory row per URL,
 *   - one keyword cluster per article (primary head + supporting keywords),
 *   - a prioritised list of diagnostics, each with evidence and executable fixes.
 * Pure functions only; the route loads data and calls `buildKeywordInsights`.
 */
import { normalizeKeywordAscii } from './keywordCannibalization.js';

export type InsightSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type InsightCategory = 'CANNIBALIZATION' | 'TARGETING' | 'LINKING' | 'DATA' | 'INVENTORY';
export type TargetType = 'PRIMARY' | 'SECONDARY' | 'SEMANTIC' | 'SUPPORTING_QUESTION';

export type InsightFix =
  | { kind: 'SET_ROLE'; label: string; articleId: string; keywordId: string; targetType: TargetType; primary?: boolean }
  | { kind: 'OPEN_EDITOR'; label: string; articleId: string }
  | { kind: 'OPEN_URL'; label: string; url: string }
  | { kind: 'EDIT_KEYWORD'; label: string; keywordId: string }
  | { kind: 'ASSIGN_KEYWORD'; label: string; keywordId?: string; articleId?: string }
  | { kind: 'CREATE_PRIMARY'; label: string; articleId: string; keywordText: string; language: string; primary?: boolean }
  | { kind: 'TRACK_PAGE_KEYWORDS'; label: string; pageIds: string[] }
  | { kind: 'IMPORT_CSV'; label: string }
  | { kind: 'SYNC_INVENTORY'; label: string }
  | { kind: 'OPEN_TAB'; label: string; tab: 'cms-internal-links' | 'cms-seo-audits' };

export interface InsightIssue {
  id: string;
  severity: InsightSeverity;
  category: InsightCategory;
  title: string;
  /** What is wrong and why it costs rankings, in plain language. */
  analysis: string;
  evidence: Array<{ label: string; value: string; tone?: 'bad' | 'good' | 'neutral' }>;
  /** Ordered: the first fix is the recommended one. */
  fixes: InsightFix[];
  articleIds: string[];
  keywordIds: string[];
  pageIds: string[];
  /** Legacy code from keywordCannibalization when the issue mirrors one. */
  legacyCode?: string;
}

export interface GscMetrics {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number | null;
}

interface KwLink {
  articleId: string;
  targetType: TargetType;
  priority: number;
  article: { id: string; language: string; status: string; deletedAt: Date | null };
}

interface PageKwLink {
  sitePageId: string;
  targetType: TargetType;
  source?: string;
}

export interface InsightKeyword {
  id: string;
  keywordText: string;
  normalizedKeyword: string;
  language: string;
  country: string;
  searchIntent: string;
  searchVolume: number;
  keywordDifficulty: number;
  source: string;
  metricsCount: number;
  articles: KwLink[];
  pageKeywords?: PageKwLink[];
}

export interface InsightArticle {
  id: string;
  title: string;
  seoTitle: string | null;
  metaDescription: string | null;
  slug: string;
  language: string;
  status: string;
  searchIntent: string;
  wordCount: number;
  publishedAt: Date | null;
  updatedAt: Date;
  categoryName: string | null;
}

export interface InsightPage {
  id: string;
  urlPath: string;
  canonicalUrl: string;
  language: string;
  pageType: string;
  title: string;
  h1: string | null;
  topicCluster: string | null;
  siloPath: string | null;
  primaryKeyword: string | null;
  articleId: string | null;
  httpStatus: number;
  isIndexable: boolean;
  origin: string;
  lastCrawledAt: Date | null;
  updatedAt: Date;
}

export interface InsightLink {
  id: string;
  sourcePageId: string;
  targetPageId: string;
  sourceArticleId: string | null;
  anchorText: string;
  isContextual: boolean;
}

export interface GscInput {
  connected: boolean;
  propertyUri: string | null;
  lastSyncedAt: Date | null;
  rows: Array<{ sitePageId: string | null; canonicalUrl: string; queryText: string | null; clicks: number; impressions: number; averagePosition: number }>;
}

const COMMERCIAL_PAGE_TYPES = new Set(['MOTHER_HUB', 'CHILD_SILO']);
const COMMERCIAL_MODIFIERS = [
  'service', 'services', 'agency', 'agence', 'company', 'hire', 'price', 'prices', 'pricing', 'cost', 'costs',
  'quote', 'devis', 'prix', 'tarif', 'tarifs', 'developer', 'développeur', 'developpeur', 'consultant', 'freelance', 'expert', 'buy'
];
const INTENT_FR: Record<string, string> = { INFORMATIONAL: 'informationnelle', COMMERCIAL: 'commerciale', TRANSACTIONAL: 'transactionnelle', NAVIGATIONAL: 'navigationnelle' };
const STOP = new Set(['de', 'la', 'le', 'les', 'des', 'du', 'et', 'en', 'a', 'à', 'pour', 'un', 'une', 'the', 'and', 'of', 'to', 'for', 'in', 'on', 'how', 'with', 'your', 'what']);

const tokens = (s: string) =>
  normalizeKeywordAscii(s)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

/** Share of the keyword's meaningful tokens found in the text (0–1). */
export function tokenCoverage(keyword: string, text: string | null | undefined): number {
  const k = tokens(keyword);
  if (!k.length || !text) return 0;
  const t = new Set(tokens(text));
  return k.filter((x) => t.has(x) || t.has(x.replace(/s$/, '')) || t.has(`${x}s`)).length / k.length;
}

const looksCommercial = (kw: string) => {
  const t = tokens(kw);
  return COMMERCIAL_MODIFIERS.some((m) => t.includes(normalizeKeywordAscii(m)));
};

export const articleUrl = (a: { language: string; slug: string }) => `${a.language === 'en' ? '/en' : ''}/blog/${a.slug}/`;

const isActive = (a: { deletedAt: Date | null; status: string }) => !a.deletedAt && a.status !== 'ARCHIVED';

function aggregateGsc(rows: GscInput['rows'], keyOf: (r: GscInput['rows'][number]) => string | null) {
  const acc = new Map<string, { clicks: number; impressions: number; posWeighted: number }>();
  for (const r of rows) {
    const key = keyOf(r);
    if (!key) continue;
    const cur = acc.get(key) || { clicks: 0, impressions: 0, posWeighted: 0 };
    cur.clicks += r.clicks;
    cur.impressions += r.impressions;
    cur.posWeighted += r.averagePosition * Math.max(1, r.impressions);
    acc.set(key, cur);
  }
  const out: Record<string, GscMetrics> = {};
  for (const [k, v] of acc) {
    const w = Math.max(1, v.impressions);
    out[k] = {
      clicks: v.clicks,
      impressions: v.impressions,
      ctr: v.impressions ? v.clicks / v.impressions : 0,
      position: v.impressions ? Math.round((v.posWeighted / w) * 10) / 10 : null
    };
  }
  return out;
}

export function buildKeywordInsights(input: {
  keywords: InsightKeyword[];
  articles: InsightArticle[];
  pages: InsightPage[];
  links: InsightLink[];
  gsc: GscInput;
}) {
  const { keywords, pages, links, gsc } = input;
  const articles = input.articles.filter((a) => a.status !== 'ARCHIVED');
  const articleById = new Map(articles.map((a) => [a.id, a]));
  const pageById = new Map(pages.map((p) => [p.id, p]));
  const pageByArticle = new Map(pages.filter((p) => p.articleId).map((p) => [p.articleId as string, p]));
  const commercialPages = pages.filter((p) => !p.articleId && COMMERCIAL_PAGE_TYPES.has(p.pageType));
  const vaultKeys = new Set(keywords.map((k) => `${k.language}|${normalizeKeywordAscii(k.keywordText)}`));

  // ---------- GSC ----------
  // Page totals are stored with queryText = null (dimensions: ['page']); page×query rows have queryText != null.
  // Never sum both together or clicks/impressions double-count.
  const hasPageTotals = gsc.rows.some((r) => r.queryText === null);
  const pageTotalRows = hasPageTotals ? gsc.rows.filter((r) => r.queryText === null) : gsc.rows;
  const queryOnlyRows = gsc.rows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);

  const gscByPage = aggregateGsc(pageTotalRows, (r) => r.sitePageId);
  const gscByQuery = aggregateGsc(queryOnlyRows, (r) =>
    r.queryText ? normalizeKeywordAscii(r.queryText) : null
  );

  const byPageTopQueries: Record<
    string,
    Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>
  > = {};
  const pageQueryAgg = new Map<
    string,
    Map<string, { query: string; clicks: number; impressions: number; posWeighted: number }>
  >();
  const queryPagesAgg = new Map<
    string,
    Map<string, { sitePageId: string | null; canonicalUrl: string; clicks: number; impressions: number; posWeighted: number }>
  >();

  for (const r of queryOnlyRows) {
    const qText = r.queryText!.trim();
    const qKey = normalizeKeywordAscii(qText);
    if (r.sitePageId) {
      let pageMap = pageQueryAgg.get(r.sitePageId);
      if (!pageMap) {
        pageMap = new Map();
        pageQueryAgg.set(r.sitePageId, pageMap);
      }
      const cur = pageMap.get(qKey) || { query: qText, clicks: 0, impressions: 0, posWeighted: 0 };
      cur.clicks += r.clicks;
      cur.impressions += r.impressions;
      cur.posWeighted += r.averagePosition * Math.max(1, r.impressions);
      pageMap.set(qKey, cur);
    }

    let qpMap = queryPagesAgg.get(qKey);
    if (!qpMap) {
      qpMap = new Map();
      queryPagesAgg.set(qKey, qpMap);
    }
    const urlKey = r.sitePageId || r.canonicalUrl;
    const qpCur = qpMap.get(urlKey) || {
      sitePageId: r.sitePageId,
      canonicalUrl: r.canonicalUrl,
      clicks: 0,
      impressions: 0,
      posWeighted: 0
    };
    qpCur.clicks += r.clicks;
    qpCur.impressions += r.impressions;
    qpCur.posWeighted += r.averagePosition * Math.max(1, r.impressions);
    qpMap.set(urlKey, qpCur);
  }

  for (const [pageId, map] of pageQueryAgg.entries()) {
    byPageTopQueries[pageId] = Array.from(map.values())
      .map((v) => ({
        query: v.query,
        clicks: v.clicks,
        impressions: v.impressions,
        ctr: v.impressions ? v.clicks / v.impressions : 0,
        position: v.impressions ? Math.round((v.posWeighted / Math.max(1, v.impressions)) * 10) / 10 : 0
      }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
      .slice(0, 20);
  }

  const byQueryPages: Record<
    string,
    Array<{ sitePageId: string | null; canonicalUrl: string; clicks: number; impressions: number; position: number }>
  > = {};
  for (const [qKey, map] of queryPagesAgg.entries()) {
    byQueryPages[qKey] = Array.from(map.values())
      .map((v) => ({
        sitePageId: v.sitePageId,
        canonicalUrl: v.canonicalUrl,
        clicks: v.clicks,
        impressions: v.impressions,
        position: v.impressions ? Math.round((v.posWeighted / Math.max(1, v.impressions)) * 10) / 10 : 0
      }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
  }

  // ---------- Link indexes ----------
  const incoming = new Map<string, InsightLink[]>();
  const outgoing = new Map<string, InsightLink[]>();
  for (const l of links) {
    if (!incoming.has(l.targetPageId)) incoming.set(l.targetPageId, []);
    incoming.get(l.targetPageId)!.push(l);
    if (!outgoing.has(l.sourcePageId)) outgoing.set(l.sourcePageId, []);
    outgoing.get(l.sourcePageId)!.push(l);
  }

  // ---------- Clusters (one per active article) ----------
  type Member = { keywordId: string; keywordText: string; targetType: TargetType; searchVolume: number; keywordDifficulty: number; searchIntent: string; country: string; language: string; gsc: GscMetrics | null };
  const membersByArticle = new Map<string, Member[]>();
  for (const kw of keywords) {
    for (const l of kw.articles) {
      if (!isActive(l.article) || !articleById.has(l.articleId)) continue;
      if (!membersByArticle.has(l.articleId)) membersByArticle.set(l.articleId, []);
      membersByArticle.get(l.articleId)!.push({
        keywordId: kw.id,
        keywordText: kw.keywordText,
        targetType: l.targetType,
        searchVolume: kw.searchVolume,
        keywordDifficulty: kw.keywordDifficulty,
        searchIntent: kw.searchIntent,
        country: kw.country,
        language: kw.language,
        gsc: gscByQuery[normalizeKeywordAscii(kw.keywordText)] || null
      });
    }
  }
  const roleRank: Record<TargetType, number> = { PRIMARY: 0, SECONDARY: 1, SEMANTIC: 2, SUPPORTING_QUESTION: 3 };

  /** The commercial page an article should feed: exact primary match, else the most linked silo page, else best token overlap. */
  const parentPageFor = (articleId: string, primary: Member | undefined): { page: InsightPage; reason: string } | null => {
    const art = articleById.get(articleId)!;
    const sameLang = commercialPages.filter((p) => p.language === art.language);
    if (primary) {
      const exact = sameLang.find((p) => p.primaryKeyword && normalizeKeywordAscii(p.primaryKeyword) === normalizeKeywordAscii(primary.keywordText));
      if (exact) return { page: exact, reason: 'Même mot-clé principal' };
    }
    const own = pageByArticle.get(articleId);
    const linked = (own ? outgoing.get(own.id) || [] : [])
      .map((l) => pageById.get(l.targetPageId))
      .filter((p): p is InsightPage => !!p && COMMERCIAL_PAGE_TYPES.has(p.pageType) && p.language === art.language);
    if (primary) {
      let best: { page: InsightPage; score: number } | null = null;
      for (const p of sameLang) {
        const score = tokenCoverage(primary.keywordText, `${p.primaryKeyword || ''} ${p.title}`);
        if (score >= 0.5 && (!best || score > best.score)) best = { page: p, score };
      }
      if (best) return { page: best.page, reason: 'Sujet proche du mot-clé principal' };
    }
    if (linked.length) return { page: linked[0], reason: 'Page commerciale liée depuis l’article' };
    return null;
  };

  const clusters = articles
    .filter((a) => !a.status || isActive({ deletedAt: null, status: a.status }))
    .map((a) => {
      const members = (membersByArticle.get(a.id) || []).sort(
        (x, y) => roleRank[x.targetType] - roleRank[y.targetType] || y.searchVolume - x.searchVolume || x.keywordText.localeCompare(y.keywordText)
      );
      const primary = members.find((m) => m.targetType === 'PRIMARY');
      const parent = parentPageFor(a.id, primary);
      const own = pageByArticle.get(a.id) || null;
      const ownOut = own ? outgoing.get(own.id) || [] : [];
      const linkToParent = parent ? ownOut.find((l) => l.targetPageId === parent.page.id) || null : null;
      const kd = members.filter((m) => m.keywordDifficulty > 0);
      return {
        articleId: a.id,
        title: a.title,
        language: a.language,
        status: a.status,
        searchIntent: a.searchIntent,
        url: articleUrl(a),
        categoryName: a.categoryName,
        wordCount: a.wordCount,
        updatedAt: a.updatedAt,
        sitePageId: own?.id || null,
        primaryKeywordId: primary?.keywordId || null,
        members,
        totals: {
          keywords: members.length,
          volume: members.reduce((s, m) => s + m.searchVolume, 0),
          avgKd: kd.length ? Math.round(kd.reduce((s, m) => s + m.keywordDifficulty, 0) / kd.length) : null,
          withData: members.filter((m) => m.searchVolume > 0 || m.keywordDifficulty > 0).length
        },
        parentPage: parent
          ? {
              id: parent.page.id,
              urlPath: parent.page.urlPath,
              title: parent.page.title,
              pageType: parent.page.pageType,
              topicCluster: parent.page.topicCluster,
              primaryKeyword: parent.page.primaryKeyword,
              reason: parent.reason,
              linked: !!linkToParent,
              anchorText: linkToParent?.anchorText || null
            }
          : null,
        topic: parent?.page.topicCluster || a.categoryName || 'Sans silo',
        outgoingLinks: ownOut.length,
        incomingLinks: own ? (incoming.get(own.id) || []).length : 0,
        gsc: own ? gscByPage[own.id] || null : null,
        issueCount: 0
      };
    });

  // ---------- Inventory ----------
  const keywordsByPage = new Map<string, Array<{ keywordId: string; keywordText: string; targetType: TargetType }>>();
  for (const c of clusters) {
    if (c.sitePageId) keywordsByPage.set(c.sitePageId, c.members.map((m) => ({ keywordId: m.keywordId, keywordText: m.keywordText, targetType: m.targetType })));
  }
  for (const kw of keywords) {
    for (const pk of kw.pageKeywords ?? []) {
      const existing = keywordsByPage.get(pk.sitePageId) ?? [];
      if (!existing.some((item) => item.keywordId === kw.id)) {
        existing.push({ keywordId: kw.id, keywordText: kw.keywordText, targetType: pk.targetType });
        keywordsByPage.set(pk.sitePageId, existing);
      }
    }
  }
  const vaultKwByKey = new Map(keywords.map((k) => [`${k.language}|${normalizeKeywordAscii(k.keywordText)}`, k]));
  const inventory = pages
    .map((p) => {
      const tracked = p.primaryKeyword ? vaultKwByKey.get(`${p.language}|${normalizeKeywordAscii(p.primaryKeyword)}`) : undefined;
      const art = p.articleId ? articleById.get(p.articleId) : undefined;
      return {
        id: p.id,
        urlPath: p.urlPath,
        canonicalUrl: p.canonicalUrl,
        language: p.language,
        pageType: p.pageType,
        title: p.title,
        h1: p.h1,
        topicCluster: p.topicCluster,
        siloPath: p.siloPath,
        primaryKeyword: p.primaryKeyword,
        trackedKeyword: tracked ? { id: tracked.id, searchVolume: tracked.searchVolume, keywordDifficulty: tracked.keywordDifficulty } : null,
        articleId: p.articleId,
        articleStatus: art?.status || null,
        httpStatus: p.httpStatus,
        isIndexable: p.isIndexable,
        origin: p.origin,
        lastCrawledAt: p.lastCrawledAt,
        updatedAt: p.updatedAt,
        incoming: (incoming.get(p.id) || []).map((l) => ({ fromPath: pageById.get(l.sourcePageId)?.urlPath || '?', anchorText: l.anchorText })),
        outgoing: (outgoing.get(p.id) || []).map((l) => ({ toPath: pageById.get(l.targetPageId)?.urlPath || '?', anchorText: l.anchorText })),
        keywords: keywordsByPage.get(p.id) || [],
        gsc: gscByPage[p.id] || null
      };
    })
    .sort((a, b) => a.urlPath.localeCompare(b.urlPath));

  // ---------- Diagnostics ----------
  const issues: InsightIssue[] = [];
  const push = (i: InsightIssue) => issues.push(i);
  const openEditor = (a: InsightArticle, label = 'Ouvrir l’article dans l’éditeur'): InsightFix => ({ kind: 'OPEN_EDITOR', label, articleId: a.id });

  // 1. Article primary = commercial page primary (Tier 2).
  for (const c of clusters) {
    const art = articleById.get(c.articleId)!;
    const primary = c.members.find((m) => m.targetType === 'PRIMARY');
    if (!primary || !c.parentPage || c.parentPage.reason !== 'Même mot-clé principal') continue;
    const page = c.parentPage;
    const candidates = c.members
      .filter((m) => m.targetType !== 'PRIMARY' && m.language === art.language)
      .filter((m) => !commercialPages.some((p) => p.language === art.language && p.primaryKeyword && normalizeKeywordAscii(p.primaryKeyword) === normalizeKeywordAscii(m.keywordText)))
      .filter((m) => !looksCommercial(m.keywordText))
      .map((m) => ({ m, score: tokenCoverage(m.keywordText, art.title) + m.searchVolume / 1e6 }))
      .sort((x, y) => y.score - x.score);
    const best = candidates[0]?.m;
    const anchorOk = page.anchorText ? tokenCoverage(page.primaryKeyword || primary.keywordText, page.anchorText) >= 0.6 : false;
    const evidence: InsightIssue['evidence'] = [
      { label: 'Mot-clé', value: primary.keywordText },
      { label: 'Article (principal)', value: `${c.url} · intention ${INTENT_FR[art.searchIntent] || art.searchIntent}` },
      { label: 'Page commerciale (principal)', value: `${page.urlPath} · ${page.pageType}` },
      page.linked
        ? { label: 'Lien article → page', value: `Oui, ancre « ${page.anchorText} »${anchorOk ? '' : ' (peu descriptive)'}`, tone: anchorOk ? 'good' : 'bad' }
        : { label: 'Lien article → page', value: 'Absent', tone: 'bad' }
    ];
    const fixes: InsightFix[] = [];
    // An informational variant of the head term keeps topical relevance without competing with the service page.
    const proposal = art.language === 'en' ? `${primary.keywordText} guide` : `guide ${primary.keywordText}`;
    const proposalExists = keywords.some((k) => k.language === art.language && normalizeKeywordAscii(k.keywordText) === normalizeKeywordAscii(proposal));
    if (!proposalExists && art.searchIntent === 'INFORMATIONAL') {
      fixes.push({ kind: 'CREATE_PRIMARY', label: `Viser « ${proposal} » en principal`, articleId: art.id, keywordText: proposal, language: art.language, primary: true });
    }
    if (best) {
      fixes.push({ kind: 'SET_ROLE', label: `Faire de « ${best.keywordText} » le principal`, articleId: art.id, keywordId: best.keywordId, targetType: 'PRIMARY', primary: fixes.length === 0 });
    }
    fixes.push({ kind: 'SET_ROLE', label: `Passer « ${primary.keywordText} » en secondaire`, articleId: art.id, keywordId: primary.keywordId, targetType: 'SECONDARY', primary: fixes.length === 0 });
    fixes.push(openEditor(art, page.linked && !anchorOk ? `Corriger l’ancre vers ${page.urlPath}` : `Ajouter un lien vers ${page.urlPath}`));
    fixes.push({ kind: 'OPEN_URL', label: 'Voir la page commerciale', url: page.urlPath });
    push({
      id: `silo:${art.id}:${primary.keywordId}`,
      severity: 'CRITICAL',
      category: 'CANNIBALIZATION',
      title: `L’article et la page ${page.urlPath} visent « ${primary.keywordText} »`,
      analysis:
        `Google ne classera qu’une de ces deux URL sur « ${primary.keywordText} ». La page commerciale doit gagner : c’est elle qui convertit. ` +
        `L’article doit viser un angle informationnel en principal, garder ce mot-clé en secondaire et renvoyer vers la page avec une ancre exacte.` +
        (art.searchIntent === 'INFORMATIONAL' && !proposalExists
          ? ` Correctif conseillé : « ${proposal} » en principal (créé dans le coffre et assigné ; l’ancien principal passe en secondaire automatiquement).`
          : best
          ? ` Meilleur remplaçant dans ce cluster : « ${best.keywordText} ».`
          : ' Aucun mot-clé informationnel du cluster ne peut le remplacer : ajoutez-en un.'),
      evidence,
      fixes,
      articleIds: [art.id],
      keywordIds: [primary.keywordId],
      pageIds: [page.id],
      legacyCode: 'TIER2_COMMERCIAL_SILO_CONFLICT'
    });
  }

  // 2. Same primary on several active articles in one language (Tier 1).
  for (const kw of keywords) {
    const byLang = new Map<string, KwLink[]>();
    for (const l of kw.articles) {
      if (l.targetType !== 'PRIMARY' || !isActive(l.article) || !articleById.has(l.articleId)) continue;
      if (!byLang.has(l.article.language)) byLang.set(l.article.language, []);
      byLang.get(l.article.language)!.push(l);
    }
    for (const [lang, list] of byLang) {
      if (list.length < 2) continue;
      const arts = list.map((l) => articleById.get(l.articleId)!).sort((x, y) => Number(y.status === 'PUBLISHED') - Number(x.status === 'PUBLISHED') || y.wordCount - x.wordCount);
      const keep = arts[0];
      push({
        id: `primary:${kw.id}:${lang}`,
        severity: 'CRITICAL',
        category: 'CANNIBALIZATION',
        title: `${arts.length} articles ${lang.toUpperCase()} ont « ${kw.keywordText} » comme principal`,
        analysis:
          `Ces articles se disputent la même requête : Google alterne entre eux et aucun ne se stabilise. Gardez un seul pilier ` +
          `(suggestion : « ${keep.title} », ${keep.status === 'PUBLISHED' ? 'publié' : 'brouillon'}, ${keep.wordCount} mots) et passez les autres en secondaire avec un angle distinct, ou fusionnez-les avec une redirection 301.`,
        evidence: arts.map((a) => ({ label: a.status === 'PUBLISHED' ? 'Publié' : 'Brouillon', value: `${a.title} · ${a.wordCount} mots` })),
        fixes: [
          ...arts.slice(1).map<InsightFix>((a, i) => ({ kind: 'SET_ROLE', label: `Passer en secondaire sur « ${a.title.slice(0, 48)} »`, articleId: a.id, keywordId: kw.id, targetType: 'SECONDARY', primary: i === 0 })),
          ...arts.map((a) => openEditor(a, `Ouvrir « ${a.title.slice(0, 40)} »`))
        ],
        articleIds: arts.map((a) => a.id),
        keywordIds: [kw.id],
        pageIds: [],
        legacyCode: 'TIER1_PRIMARY_ARTICLE_CONFLICT'
      });
    }
  }

  // 3. Per-article targeting checks.
  for (const c of clusters) {
    const art = articleById.get(c.articleId)!;
    const primary = c.members.find((m) => m.targetType === 'PRIMARY');
    const isLive = art.status === 'PUBLISHED' || art.status === 'SCHEDULED';
    if (!primary) {
      push({
        id: `noprimary:${art.id}`,
        severity: isLive ? 'WARNING' : 'INFO',
        category: 'TARGETING',
        title: `« ${art.title} » n’a pas de mot-clé principal`,
        analysis:
          'Sans mot-clé principal, le score SEO, la détection de cannibalisation et le maillage n’ont pas de cible. ' +
          (c.members.length ? `Promouvez le mot-clé le plus proche du titre parmi les ${c.members.length} déjà assignés.` : 'Assignez une requête informationnelle du coffre, ou créez-la.'),
        evidence: [
          { label: 'Statut', value: art.status === 'PUBLISHED' ? 'Publié' : art.status.toLowerCase() },
          { label: 'Mots-clés assignés', value: String(c.members.length) }
        ],
        fixes: (() => {
          const best = [...c.members].sort((x, y) => tokenCoverage(y.keywordText, art.title) - tokenCoverage(x.keywordText, art.title))[0];
          const out: InsightFix[] = [];
          if (best) out.push({ kind: 'SET_ROLE', label: `Faire de « ${best.keywordText} » le principal`, articleId: art.id, keywordId: best.keywordId, targetType: 'PRIMARY', primary: true });
          out.push({ kind: 'ASSIGN_KEYWORD', label: 'Assigner un mot-clé', articleId: art.id });
          out.push(openEditor(art));
          return out;
        })(),
        articleIds: [art.id],
        keywordIds: [],
        pageIds: []
      });
      continue;
    }

    const where = [
      { label: 'Titre (H1)', text: art.title },
      { label: 'Title SEO', text: art.seoTitle },
      { label: 'Meta description', text: art.metaDescription },
      { label: 'URL', text: art.slug.replace(/-/g, ' ') }
    ];
    const missing = where.filter((w) => tokenCoverage(primary.keywordText, w.text) < 0.75);
    if (missing.length) {
      const inH1 = !missing.some((m) => m.label === 'Titre (H1)');
      push({
        id: `placement:${art.id}`,
        severity: !inH1 && isLive ? 'WARNING' : 'INFO',
        category: 'TARGETING',
        title: `« ${primary.keywordText} » manque dans ${missing.map((m) => m.label.toLowerCase()).join(', ')}`,
        analysis:
          'Le mot-clé principal doit apparaître dans le H1, le title, la meta description et l’URL : ce sont les signaux que Google et les IA lisent en premier. ' +
          (missing.some((m) => m.label === 'URL') && art.status === 'PUBLISHED' ? 'Pour l’URL d’un article publié, ne changez le slug qu’avec une redirection 301.' : ''),
        evidence: where.map((w) => ({
          label: w.label,
          value: w.text ? (w.text.length > 90 ? `${w.text.slice(0, 90)}…` : w.text) : 'Vide',
          tone: tokenCoverage(primary.keywordText, w.text) >= 0.75 ? 'good' : 'bad'
        })),
        fixes: [openEditor(art, 'Modifier le titre et la meta')],
        articleIds: [art.id],
        keywordIds: [primary.keywordId],
        pageIds: []
      });
    }

    const wrongLang = c.members.filter((m) => m.language !== art.language);
    if (wrongLang.length) {
      push({
        id: `lang:${art.id}`,
        severity: 'WARNING',
        category: 'TARGETING',
        title: `${wrongLang.length} mot(s)-clé(s) d’une autre langue sur « ${art.title} »`,
        analysis: `Un article ${art.language.toUpperCase()} ne peut pas se positionner sur des requêtes d’une autre langue. Détachez-les et assignez-les à la traduction.`,
        evidence: wrongLang.map((m) => ({ label: m.language.toUpperCase(), value: m.keywordText, tone: 'bad' })),
        fixes: wrongLang.map((m) => ({ kind: 'EDIT_KEYWORD', label: `Voir « ${m.keywordText} »`, keywordId: m.keywordId } as InsightFix)),
        articleIds: [art.id],
        keywordIds: wrongLang.map((m) => m.keywordId),
        pageIds: []
      });
    }

    const commercialOnInfo = art.searchIntent === 'INFORMATIONAL'
      ? c.members.filter((m) => (m.targetType === 'SECONDARY' || m.targetType === 'SUPPORTING_QUESTION') && looksCommercial(m.keywordText))
      : [];
    if (commercialOnInfo.length) {
      const owners = commercialOnInfo.map((m) => {
        let best: { p: InsightPage; s: number } | null = null;
        for (const p of commercialPages) {
          if (p.language !== art.language) continue;
          const s = tokenCoverage(m.keywordText, `${p.primaryKeyword || ''} ${p.title}`);
          if (s >= 0.5 && (!best || s > best.s)) best = { p, s };
        }
        return { m, page: best?.p || null };
      });
      push({
        id: `intent:${art.id}`,
        severity: 'INFO',
        category: 'TARGETING',
        title: `${commercialOnInfo.length} mot(s)-clé(s) commerciaux dans un article informationnel`,
        analysis:
          'Des requêtes comme « services », « prix » ou « développeur » cherchent un prestataire : elles appartiennent aux pages de service. ' +
          'Dans l’article, gardez-les comme sémantique et utilisez-les en ancre vers la page de service correspondante ; mettez leur intention à « commerciale » dans le coffre.',
        evidence: owners.map(({ m, page }) => ({
          label: m.keywordText,
          value: page ? `→ ${page.urlPath}` : 'Aucune page de service correspondante',
          tone: page ? 'neutral' : 'bad'
        })),
        fixes: [
          ...commercialOnInfo.slice(0, 3).map<InsightFix>((m, i) => ({ kind: 'SET_ROLE', label: `« ${m.keywordText} » en sémantique`, articleId: art.id, keywordId: m.keywordId, targetType: 'SEMANTIC', primary: i === 0 })),
          ...commercialOnInfo.slice(0, 2).map<InsightFix>((m) => ({ kind: 'EDIT_KEYWORD', label: `Intention de « ${m.keywordText} »`, keywordId: m.keywordId }))
        ],
        articleIds: [art.id],
        keywordIds: commercialOnInfo.map((m) => m.keywordId),
        pageIds: owners.map((o) => o.page?.id).filter((x): x is string => !!x)
      });
    }

    // Linking from the article's own page.
    if (c.sitePageId) {
      const out = outgoing.get(c.sitePageId) || [];
      const crossLang = out.filter((l) => {
        const t = pageById.get(l.targetPageId);
        return t && t.language !== art.language;
      });
      if (crossLang.length) {
        push({
          id: `crosslang:${art.id}`,
          severity: 'WARNING',
          category: 'LINKING',
          title: `« ${art.title} » renvoie vers ${crossLang.length} page(s) d’une autre langue`,
          analysis:
            `Un lecteur ${art.language.toUpperCase()} qui clique arrive sur une page qu’il ne lit pas, et le lien dilue le signal hreflang. ` +
            'Ces liens viennent souvent d’un bloc CTA réutilisé : choisissez la version du CTA dans la bonne langue ou corrigez l’URL.',
          evidence: crossLang.map((l) => {
            const t = pageById.get(l.targetPageId)!;
            return { label: `« ${l.anchorText} »`, value: `${t.urlPath} (${t.language.toUpperCase()})`, tone: 'bad' as const };
          }),
          fixes: [openEditor(art, 'Corriger les liens dans l’éditeur'), { kind: 'OPEN_TAB', label: 'Ouvrir le maillage interne', tab: 'cms-internal-links' }],
          articleIds: [art.id],
          keywordIds: [],
          pageIds: crossLang.map((l) => l.targetPageId)
        });
      }
      const weak = out.filter((l) => {
        const t = pageById.get(l.targetPageId);
        if (!t || !COMMERCIAL_PAGE_TYPES.has(t.pageType) || t.language !== art.language) return false;
        const target = t.primaryKeyword || t.title;
        return tokenCoverage(target, l.anchorText) < 0.5;
      });
      if (weak.length) {
        push({
          id: `anchors:${art.id}`,
          severity: 'WARNING',
          category: 'LINKING',
          title: `« ${art.title.length > 60 ? art.title.slice(0, 60) + '…' : art.title} » : ${weak.length} ancre(s) vague(s) vers des pages de service`,
          analysis:
            'L’ancre dit à Google de quoi parle la page cible. Une ancre comme « around » ou « search » ne transmet aucun signal : reprenez le mot-clé principal de la page cible, intégré dans une phrase naturelle.',
          evidence: weak.map((l) => {
            const t = pageById.get(l.targetPageId)!;
            return { label: `« ${l.anchorText} »`, value: `${t.urlPath} → ancre conseillée « ${t.primaryKeyword || t.title} »`, tone: 'bad' as const };
          }),
          fixes: [openEditor(art, 'Réécrire les ancres dans l’éditeur')],
          articleIds: [art.id],
          keywordIds: [],
          pageIds: weak.map((l) => l.targetPageId)
        });
      }
      if (c.parentPage && !c.parentPage.linked) {
        push({
          id: `parent:${art.id}`,
          severity: 'WARNING',
          category: 'LINKING',
          title: `« ${art.title} » ne renvoie pas vers ${c.parentPage.urlPath}`,
          analysis:
            `Cet article alimente le silo « ${c.parentPage.topicCluster || c.parentPage.title} ». Sans lien vers la page commerciale du silo, son autorité ne profite pas à la page qui convertit.`,
          evidence: [
            { label: 'Page du silo', value: `${c.parentPage.urlPath} (${c.parentPage.reason.toLowerCase()})` },
            { label: 'Ancre conseillée', value: c.parentPage.primaryKeyword || c.parentPage.title }
          ],
          fixes: [openEditor(art, `Ajouter un lien vers ${c.parentPage.urlPath}`), { kind: 'OPEN_URL', label: 'Voir la page', url: c.parentPage.urlPath }],
          articleIds: [art.id],
          keywordIds: [],
          pageIds: [c.parentPage.id]
        });
      }
    }
  }

  // 4. Keyword vault data quality.
  const noData = keywords.filter((k) => k.searchVolume === 0 && k.keywordDifficulty === 0);
  if (noData.length) {
    const assigned = noData.filter((k) => k.articles.some((l) => isActive(l.article)));
    push({
      id: 'data:no-metrics',
      severity: assigned.length ? 'WARNING' : 'INFO',
      category: 'DATA',
      title: `${noData.length} mot(s)-clé(s) sans volume ni difficulté`,
      analysis:
        'Sans volume ni KD, impossible de prioriser les clusters ou de choisir le bon principal. Importez un export Semrush / Ahrefs / Keyword Planner : ' +
        'les mots-clés existants sont mis à jour avec un relevé daté, sans doublon. Une fois Search Console connectée, impressions et position compléteront ces données.',
      evidence: [
        { label: 'Assignés à un article', value: String(assigned.length), tone: assigned.length ? 'bad' : 'neutral' },
        { label: 'Exemples', value: noData.slice(0, 4).map((k) => k.keywordText).join(', ') }
      ],
      fixes: [{ kind: 'IMPORT_CSV', label: 'Importer les métriques (CSV)', }, ...(noData[0] ? [{ kind: 'EDIT_KEYWORD', label: `Saisir « ${noData[0].keywordText} »`, keywordId: noData[0].id } as InsightFix] : [])],
      articleIds: [],
      keywordIds: noData.map((k) => k.id),
      pageIds: []
    });
  }

  // Keywords owned by a service page are targeted by that page, not orphans.
  const pageOwned = new Set(pages.filter((p) => !p.articleId && p.primaryKeyword).map((p) => `${p.language}|${normalizeKeywordAscii(p.primaryKeyword!)}`));
  const unassigned = keywords.filter(
    (k) => !k.articles.some((l) => isActive(l.article)) && !pageOwned.has(`${k.language}|${normalizeKeywordAscii(k.keywordText)}`)
  );
  if (unassigned.length) {
    push({
      id: 'data:unassigned',
      severity: 'INFO',
      category: 'DATA',
      title: `${unassigned.length} mot(s)-clé(s) sans article`,
      analysis: 'Ces requêtes sont suivies mais aucun contenu ne les cible. Rattachez-les à un cluster existant ou planifiez un nouvel article.',
      evidence: unassigned.slice(0, 6).map((k) => ({ label: k.language.toUpperCase(), value: k.keywordText })),
      fixes: [{ kind: 'ASSIGN_KEYWORD', label: `Assigner « ${unassigned[0].keywordText} »`, keywordId: unassigned[0].id }],
      articleIds: [],
      keywordIds: unassigned.map((k) => k.id),
      pageIds: []
    });
  }

  // 5. Inventory coverage.
  const untracked = commercialPages.filter((p) => p.primaryKeyword && !vaultKeys.has(`${p.language}|${normalizeKeywordAscii(p.primaryKeyword)}`));
  if (untracked.length) {
    push({
      id: 'inventory:untracked',
      severity: 'INFO',
      category: 'INVENTORY',
      title: `${untracked.length} page(s) de service dont le mot-clé n’est pas suivi`,
      analysis:
        'Le mot-clé principal de ces pages existe dans l’inventaire mais pas dans le coffre : pas d’historique de volume, et pas de position Search Console rapprochée plus tard. ' +
        'Ajoutez-les au coffre en un clic (intention commerciale, source « Inventaire »).',
      evidence: untracked.slice(0, 6).map((p) => ({ label: p.urlPath, value: p.primaryKeyword || '' })),
      fixes: [{ kind: 'TRACK_PAGE_KEYWORDS', label: `Suivre les ${untracked.length} mots-clés`, pageIds: untracked.map((p) => p.id) }],
      articleIds: [],
      keywordIds: [],
      pageIds: untracked.map((p) => p.id)
    });
  }

  const blogLinkedIds = new Set(links.filter((l) => l.sourceArticleId).map((l) => l.targetPageId));
  const unfed = commercialPages.filter((p) => p.isIndexable && p.pageType === 'CHILD_SILO' && !blogLinkedIds.has(p.id));
  if (unfed.length) {
    push({
      id: 'inventory:unfed',
      severity: 'INFO',
      category: 'INVENTORY',
      title: `${unfed.length} page(s) de service ne reçoivent aucun lien du blog`,
      analysis:
        'Les articles transmettent de l’autorité aux pages qui convertissent. Ces pages n’en reçoivent aucun : ce sont les sujets des prochains articles ou des liens à ajouter dans les articles existants.',
      evidence: unfed.slice(0, 8).map((p) => ({ label: p.urlPath, value: p.primaryKeyword || p.title })),
      fixes: [{ kind: 'OPEN_TAB', label: 'Ouvrir le maillage interne', tab: 'cms-internal-links' }],
      articleIds: [],
      keywordIds: [],
      pageIds: unfed.map((p) => p.id)
    });
  }

  const drift = clusters.filter((c) => {
    if (!c.sitePageId || !c.primaryKeywordId) return false;
    const p = pageById.get(c.sitePageId);
    const primary = c.members.find((m) => m.targetType === 'PRIMARY');
    return !!p && !!primary && normalizeKeywordAscii(p.primaryKeyword || '') !== normalizeKeywordAscii(primary.keywordText);
  });
  if (drift.length) {
    push({
      id: 'inventory:drift',
      severity: 'INFO',
      category: 'INVENTORY',
      title: `${drift.length} article(s) dont l’inventaire n’a pas le bon mot-clé`,
      analysis: 'L’inventaire garde l’ancien mot-clé principal : la détection de silo et le maillage s’appuient dessus. Synchronisez-le (il se met désormais à jour à chaque changement d’assignation).',
      evidence: drift.map((c) => ({
        label: c.url,
        value: `inventaire « ${pageById.get(c.sitePageId!)?.primaryKeyword || 'vide'} » ≠ principal « ${c.members.find((m) => m.targetType === 'PRIMARY')?.keywordText} »`,
        tone: 'bad' as const
      })),
      fixes: [{ kind: 'SYNC_INVENTORY', label: 'Synchroniser l’inventaire' }],
      articleIds: drift.map((c) => c.articleId),
      keywordIds: [],
      pageIds: drift.map((c) => c.sitePageId!)
    });
  }

  const rank: Record<InsightSeverity, number> = { CRITICAL: 0, WARNING: 1, INFO: 2 };
  issues.sort((a, b) => rank[a.severity] - rank[b.severity]);
  for (const c of clusters) c.issueCount = issues.filter((i) => i.articleIds.includes(c.articleId) && i.severity !== 'INFO').length;

  return {
    clusters,
    inventory,
    issues,
    summary: {
      clusters: clusters.filter((c) => c.primaryKeywordId).length,
      articles: clusters.length,
      pages: inventory.length,
      indexablePages: inventory.filter((p) => p.isIndexable).length,
      critical: issues.filter((i) => i.severity === 'CRITICAL').length,
      warning: issues.filter((i) => i.severity === 'WARNING').length,
      info: issues.filter((i) => i.severity === 'INFO').length
    },
    gsc: {
      connected: gsc.connected,
      propertyUri: gsc.propertyUri,
      lastSyncedAt: gsc.lastSyncedAt,
      windowDays: 28,
      rows: gsc.rows.length,
      byPage: gscByPage,
      byQuery: gscByQuery,
      byPageTopQueries,
      byQueryPages
    }
  };
}
