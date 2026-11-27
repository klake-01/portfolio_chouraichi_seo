export function normalizeKeyword(rawText: string): string {
  return rawText
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeKeywordAscii(rawText: string): string {
  return normalizeKeyword(rawText)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeCountryCode(country?: string | null): string {
  if (!country || typeof country !== 'string') return 'GLOBAL';
  const cleaned = country.trim().toUpperCase();
  if (!cleaned) return 'GLOBAL';
  return cleaned.substring(0, 10);
}

export interface KeywordLinkSnapshot {
  articleId: string;
  targetType: 'PRIMARY' | 'SECONDARY' | 'SEMANTIC' | 'SUPPORTING_QUESTION';
  article: {
    id: string;
    title: string;
    slug: string;
    language: string;
    status: string;
    searchIntent: string;
    deletedAt: Date | null;
  };
}

export interface SitePageSnapshot {
  id: string;
  urlPath: string;
  title: string;
  language: string;
  pageType: string;
  primaryKeyword: string | null;
  articleId: string | null;
}

export interface CannibalizationConflictItem {
  tier: 'TIER_1_ARTICLE' | 'TIER_1_OVERLAP' | 'TIER_2_COMMERCIAL_SILO';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  code:
    | 'TIER1_PRIMARY_ARTICLE_CONFLICT'
    | 'TIER1_INTENT_OVERLAP'
    | 'TIER2_COMMERCIAL_SILO_CONFLICT';
  keywordId: string;
  keywordText: string;
  language: string;
  message: string;
  recommendation: string;
  conflictingArticles?: Array<{ id: string; title: string; slug: string; status: string }>;
  conflictingSitePage?: { urlPath: string; title: string; pageType: string; primaryKeyword: string };
}

export interface EvaluatedCannibalizationWorkspace {
  alertsByKeywordId: Record<string, CannibalizationConflictItem[]>;
  tier1Conflicts: CannibalizationConflictItem[];
  tier2Conflicts: CannibalizationConflictItem[];
  intentOverlapWarnings: CannibalizationConflictItem[];
}

export function evaluateWorkspaceCannibalization(
  keywords: Array<{
    id: string;
    keywordText: string;
    normalizedKeyword: string;
    language: string;
    articles: KeywordLinkSnapshot[];
  }>,
  sitePages: SitePageSnapshot[]
): EvaluatedCannibalizationWorkspace {
  const alertsByKeywordId: Record<string, CannibalizationConflictItem[]> = {};
  const tier1Conflicts: CannibalizationConflictItem[] = [];
  const tier2Conflicts: CannibalizationConflictItem[] = [];
  const intentOverlapWarnings: CannibalizationConflictItem[] = [];

  const pushAlert = (kwId: string, alert: CannibalizationConflictItem) => {
    if (!alertsByKeywordId[kwId]) alertsByKeywordId[kwId] = [];
    alertsByKeywordId[kwId].push(alert);
    if (alert.tier === 'TIER_1_ARTICLE') tier1Conflicts.push(alert);
    else if (alert.tier === 'TIER_2_COMMERCIAL_SILO') tier2Conflicts.push(alert);
    else intentOverlapWarnings.push(alert);
  };

  // Build active article keyword index for overlap detection
  const articleMap = new Map<
    string,
    {
      article: KeywordLinkSnapshot['article'];
      primaryAndSecondaryIds: Set<string>;
    }
  >();

  for (const kw of keywords) {
    const activeLinks = kw.articles.filter(
      (link) => !link.article.deletedAt && link.article.status !== 'ARCHIVED'
    );

    // 1. Tier 1: Multiple active CMS articles in the SAME language claiming PRIMARY keyword
    const primaryLinks = activeLinks.filter((l) => l.targetType === 'PRIMARY');
    const primaryByLang = new Map<string, KeywordLinkSnapshot[]>();
    for (const pl of primaryLinks) {
      const lang = pl.article.language;
      if (!primaryByLang.has(lang)) primaryByLang.set(lang, []);
      primaryByLang.get(lang)!.push(pl);
    }

    for (const [lang, collisions] of primaryByLang.entries()) {
      if (collisions.length > 1) {
        pushAlert(kw.id, {
          tier: 'TIER_1_ARTICLE',
          severity: 'CRITICAL',
          code: 'TIER1_PRIMARY_ARTICLE_CONFLICT',
          keywordId: kw.id,
          keywordText: kw.keywordText,
          language: lang,
          message: `Cannibalisation Tier 1 : ${collisions.length} articles actifs (${lang.toUpperCase()}) ciblent « ${kw.keywordText} » en mot-clé PRINCIPAL.`,
          recommendation:
            'Désignez un seul article pilier PRIMARY pour ce mot-clé et réassignez les autres vers des requêtes longue traîne ou fusionnez-les.',
          conflictingArticles: collisions.map((c) => ({
            id: c.article.id,
            title: c.article.title,
            slug: c.article.slug,
            status: c.article.status
          }))
        });
      }
    }

    // Track per-article keyword sets for >=60% intent overlap check
    for (const link of activeLinks) {
      if (link.targetType === 'PRIMARY' || link.targetType === 'SECONDARY') {
        if (!articleMap.has(link.article.id)) {
          articleMap.set(link.article.id, {
            article: link.article,
            primaryAndSecondaryIds: new Set()
          });
        }
        articleMap.get(link.article.id)!.primaryAndSecondaryIds.add(kw.id);
      }
    }

    // 2. Tier 2: Commercial Silo Inventory Protection (site_pages MOTHER_HUB / CHILD_SILO)
    const kwAscii = normalizeKeywordAscii(kw.keywordText);
    const matchingCommercialPages = sitePages.filter((sp) => {
      if (sp.articleId !== null) return false; // Exclude blog articles; focus on static service silos
      if (!sp.primaryKeyword || sp.language !== kw.language) return false;
      if (sp.pageType !== 'MOTHER_HUB' && sp.pageType !== 'CHILD_SILO') return false;
      return normalizeKeywordAscii(sp.primaryKeyword) === kwAscii;
    });

    for (const sp of matchingCommercialPages) {
      const hasActivePrimaryArticle = activeLinks.some(
        (l) => l.targetType === 'PRIMARY' && l.article.language === sp.language
      );

      pushAlert(kw.id, {
        tier: 'TIER_2_COMMERCIAL_SILO',
        severity: hasActivePrimaryArticle ? 'CRITICAL' : 'ADVISORY',
        code: 'TIER2_COMMERCIAL_SILO_CONFLICT',
        keywordId: kw.id,
        keywordText: kw.keywordText,
        language: kw.language,
        message: hasActivePrimaryArticle
          ? `Cannibalisation Tier 2 Silo : Le mot-clé « ${kw.keywordText} » appartient déjà à la page commerciale ${sp.urlPath} (${sp.pageType}) et est ciblé en PRIMARY par un article.`
          : `Protection Silo Tier 2 : « ${kw.keywordText} » correspond au mot-clé principal du silo commercial ${sp.urlPath}.`,
        recommendation: `Utilisez ce mot-clé uniquement comme lien interne contextuel (SECONDARY) pointant vers ${sp.urlPath}, et ciblez un angle informationnel en PRIMARY.`,
        conflictingSitePage: {
          urlPath: sp.urlPath,
          title: sp.title,
          pageType: sp.pageType,
          primaryKeyword: sp.primaryKeyword || ''
        },
        conflictingArticles: hasActivePrimaryArticle
          ? activeLinks
              .filter((l) => l.targetType === 'PRIMARY' && l.article.language === sp.language)
              .map((l) => ({
                id: l.article.id,
                title: l.article.title,
                slug: l.article.slug,
                status: l.article.status
              }))
          : []
      });
    }
  }

  // 3. Tier 1B: Pairwise >=60% Primary+Secondary overlap on same language & searchIntent
  const articleEntries = Array.from(articleMap.values());
  for (let i = 0; i < articleEntries.length; i++) {
    for (let j = i + 1; j < articleEntries.length; j++) {
      const a = articleEntries[i];
      const b = articleEntries[j];
      if (a.article.language !== b.article.language) continue;
      if (a.article.searchIntent !== b.article.searchIntent) continue;

      const sharedIds: string[] = [];
      for (const kid of a.primaryAndSecondaryIds) {
        if (b.primaryAndSecondaryIds.has(kid)) sharedIds.push(kid);
      }

      const minSize = Math.min(a.primaryAndSecondaryIds.size, b.primaryAndSecondaryIds.size);
      if (minSize >= 2 && sharedIds.length / minSize >= 0.6) {
        const pct = Math.round((sharedIds.length / minSize) * 100);
        const primaryKw = keywords.find((k) => k.id === sharedIds[0]);
        if (primaryKw) {
          pushAlert(primaryKw.id, {
            tier: 'TIER_1_OVERLAP',
            severity: 'WARNING',
            code: 'TIER1_INTENT_OVERLAP',
            keywordId: primaryKw.id,
            keywordText: primaryKw.keywordText,
            language: a.article.language,
            message: `Chevauchement sémantique (${pct}%) entre « ${a.article.title} » et « ${b.article.title} » (même intention ${a.article.searchIntent}).`,
            recommendation:
              'Différenciez les angles éditoriaux ou consolidez les deux articles avec une redirection 301.',
            conflictingArticles: [
              { id: a.article.id, title: a.article.title, slug: a.article.slug, status: a.article.status },
              { id: b.article.id, title: b.article.title, slug: b.article.slug, status: b.article.status }
            ]
          });
        }
      }
    }
  }

  return {
    alertsByKeywordId,
    tier1Conflicts,
    tier2Conflicts,
    intentOverlapWarnings
  };
}
