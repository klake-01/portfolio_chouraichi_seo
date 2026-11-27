/**
 * Internal Linking Graph Engine
 * Operates on site_pages (vertices/nodes) and internal_links (directed edges).
 * Calculates graph topology, in-degree/out-degree, orphan pages detection,
 * anchor text diversity (>30% concentration penalty), silo clustering, and smart recommendations.
 */

export interface SitePageVertex {
  id: string;
  urlPath: string;
  canonicalUrl: string;
  language: string;
  pageType: string;
  title: string;
  h1?: string | null;
  topicCluster?: string | null;
  siloPath?: string | null;
  primaryKeyword?: string | null;
  incomingLinksCount: number;
  outgoingLinksCount: number;
  isIndexable: boolean;
}

export interface InternalLinkEdge {
  id: string;
  sourcePageId: string;
  targetPageId: string;
  sourceArticleId?: string | null;
  anchorText: string;
  anchorType: string;
  contextSnippet?: string | null;
  isContextual: boolean;
  httpStatus?: number;
  createdAt?: Date | string;
}

export interface AnchorDistributionItem {
  anchorText: string;
  count: number;
  percentage: number;
  isOverOptimized: boolean; // > 30%
  isGeneric: boolean;
}

export interface SiloClusterMetric {
  siloPath: string;
  totalPages: number;
  intraSiloLinks: number;
  crossSiloLinks: number;
  orphanPagesCount: number;
}

export interface GraphTopologyStats {
  totalPages: number;
  totalLinks: number;
  orphanPagesCount: number;
  orphanPages: SitePageVertex[];
  avgInDegree: number;
  siloClusters: SiloClusterMetric[];
  anchorConcentrationAlerts: Array<{
    targetPageId: string;
    targetUrl: string;
    anchorText: string;
    percentage: number;
    count: number;
  }>;
}

export interface LinkRecommendation {
  targetPageId: string;
  targetUrl: string;
  targetTitle: string;
  siloPath?: string | null;
  suggestedAnchor: string;
  relevanceScore: number; // 0-100
  rationale: string;
}

const GENERIC_ANCHORS = new Set([
  'cliquez ici',
  'en savoir plus',
  'lire la suite',
  'ici',
  'lien',
  'page',
  'cet article',
  'click here',
  'read more',
  'learn more'
]);

/**
 * Computes graph topology, in/out degrees, orphan pages, anchor concentration and silo distribution
 */
export function analyzeInternalLinkGraph(
  pages: SitePageVertex[],
  links: InternalLinkEdge[]
): GraphTopologyStats {
  const inDegreeMap = new Map<string, number>();
  const outDegreeMap = new Map<string, number>();
  const targetAnchorsMap = new Map<string, Map<string, number>>();

  for (const p of pages) {
    inDegreeMap.set(p.id, 0);
    outDegreeMap.set(p.id, 0);
    targetAnchorsMap.set(p.id, new Map());
  }

  for (const l of links) {
    inDegreeMap.set(l.targetPageId, (inDegreeMap.get(l.targetPageId) || 0) + 1);
    outDegreeMap.set(l.sourcePageId, (outDegreeMap.get(l.sourcePageId) || 0) + 1);

    const anchorMap = targetAnchorsMap.get(l.targetPageId);
    if (anchorMap) {
      const normAnchor = (l.anchorText || '').trim().toLowerCase();
      anchorMap.set(normAnchor, (anchorMap.get(normAnchor) || 0) + 1);
    }
  }

  // Detect orphan pages (in-degree == 0, excluding root homepages '/' and '/en/')
  const orphanPages: SitePageVertex[] = [];
  for (const p of pages) {
    const inDeg = inDegreeMap.get(p.id) || 0;
    if (inDeg === 0 && p.urlPath !== '/' && p.urlPath !== '/en/' && p.isIndexable) {
      orphanPages.push({
        ...p,
        incomingLinksCount: inDeg,
        outgoingLinksCount: outDegreeMap.get(p.id) || 0
      });
    }
  }

  // Anchor text concentration check (> 30% on target pages with >= 3 incoming links)
  const anchorAlerts: Array<{
    targetPageId: string;
    targetUrl: string;
    anchorText: string;
    percentage: number;
    count: number;
  }> = [];

  const pageById = new Map<string, SitePageVertex>(pages.map((p) => [p.id, p]));

  for (const [pageId, anchorCounts] of targetAnchorsMap.entries()) {
    const totalIncoming = inDegreeMap.get(pageId) || 0;
    if (totalIncoming >= 3) {
      for (const [anchor, count] of anchorCounts.entries()) {
        const pct = Math.round((count / totalIncoming) * 100);
        if (pct > 30) {
          const target = pageById.get(pageId);
          anchorAlerts.push({
            targetPageId: pageId,
            targetUrl: target?.urlPath || pageId,
            anchorText: anchor,
            percentage: pct,
            count
          });
        }
      }
    }
  }

  // Silo Clustering Analysis
  const siloMap = new Map<string, { total: number; intra: number; cross: number; orphans: number }>();

  for (const p of pages) {
    const silo = p.siloPath || (p.topicCluster ? `/${p.topicCluster}/` : 'GENERAL');
    if (!siloMap.has(silo)) {
      siloMap.set(silo, { total: 0, intra: 0, cross: 0, orphans: 0 });
    }
    const s = siloMap.get(silo)!;
    s.total++;
    if ((inDegreeMap.get(p.id) || 0) === 0 && p.urlPath !== '/' && p.urlPath !== '/en/') {
      s.orphans++;
    }
  }

  for (const l of links) {
    const sourcePage = pageById.get(l.sourcePageId);
    const targetPage = pageById.get(l.targetPageId);
    if (sourcePage && targetPage) {
      const sourceSilo = sourcePage.siloPath || 'GENERAL';
      const targetSilo = targetPage.siloPath || 'GENERAL';
      const s = siloMap.get(sourceSilo);
      if (s) {
        if (sourceSilo === targetSilo) {
          s.intra++;
        } else {
          s.cross++;
        }
      }
    }
  }

  const siloClusters: SiloClusterMetric[] = [];
  for (const [silo, data] of siloMap.entries()) {
    siloClusters.push({
      siloPath: silo,
      totalPages: data.total,
      intraSiloLinks: data.intra,
      crossSiloLinks: data.cross,
      orphanPagesCount: data.orphans
    });
  }

  const avgInDegree = pages.length > 0 ? Number((links.length / pages.length).toFixed(1)) : 0;

  return {
    totalPages: pages.length,
    totalLinks: links.length,
    orphanPagesCount: orphanPages.length,
    orphanPages,
    avgInDegree,
    siloClusters,
    anchorConcentrationAlerts: anchorAlerts
  };
}

/**
 * Recommends relevant internal links for a given source article/page
 */
export function generateInternalLinkSuggestions(
  source: {
    id: string;
    language: string;
    siloPath?: string | null;
    primaryKeyword?: string | null;
    existingOutgoingTargetIds?: string[];
  },
  availablePages: SitePageVertex[],
  limit = 5
): LinkRecommendation[] {
  const existingSet = new Set(source.existingOutgoingTargetIds || []);
  const sourceLang = source.language || 'fr';
  const recommendations: LinkRecommendation[] = [];

  for (const page of availablePages) {
    // Avoid self-linking or already linked pages
    if (page.id === source.id || existingSet.has(page.id)) continue;

    // Filter by matching language
    if (page.language !== sourceLang) continue;

    // Calculate score
    let score = 50;
    const reasons: string[] = [];

    // 1. Silo matching
    if (source.siloPath && page.siloPath && (source.siloPath === page.siloPath || page.urlPath.startsWith(source.siloPath))) {
      score += 25;
      reasons.push('Même silo sémantique');
    }

    // 2. Commercial pillar boost
    if (page.pageType === 'MOTHER_PAGE' || page.pageType === 'CHILD_PAGE') {
      score += 15;
      reasons.push('Page commerciale stratégique');
    }

    // 3. Link equity redistribution (boost orphan or under-linked pages)
    if (page.incomingLinksCount === 0) {
      score += 20;
      reasons.push('Page orpheline prioritaire à mailler');
    } else if (page.incomingLinksCount <= 2) {
      score += 10;
      reasons.push('Faible maillage entrant');
    }

    // 4. Keyword relevance overlap
    if (source.primaryKeyword && page.primaryKeyword) {
      const kwWords = source.primaryKeyword.toLowerCase().split(/\s+/);
      const targetKwWords = page.primaryKeyword.toLowerCase().split(/\s+/);
      const hasOverlap = kwWords.some((w) => w.length > 3 && targetKwWords.includes(w));
      if (hasOverlap) {
        score += 15;
        reasons.push('Pertinence sémantique directe');
      }
    }

    const suggestedAnchor = page.primaryKeyword || page.title;

    recommendations.push({
      targetPageId: page.id,
      targetUrl: page.urlPath,
      targetTitle: page.title,
      siloPath: page.siloPath,
      suggestedAnchor,
      relevanceScore: Math.min(100, score),
      rationale: reasons.join(' • ') || 'Page connexe du site'
    });
  }

  recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return recommendations.slice(0, limit);
}
