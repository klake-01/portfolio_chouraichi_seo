import { normalizeKeyword } from './keywordCannibalization.js';

export interface ParsedGoogleOAuthJson {
  clientId: string;
  clientSecret: string;
  projectId: string | null;
  redirectUri: string;
  redirectUris: string[];
  javascriptOrigins: string[];
}

export interface SitePageLookupItem {
  id: string;
  urlPath: string;
  canonicalUrl: string;
  title?: string;
  pageType?: string;
  primaryKeyword?: string | null;
}

export interface GscPropertyCandidate {
  propertyUri: string;
  permissionLevel?: string;
  isVerified?: boolean;
}

export interface GscQueryAggregationRow {
  canonicalUrl: string;
  urlPath: string;
  sitePageId: string | null;
  queryText: string;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
}

export interface GscOpportunitySuggestion {
  queryText: string;
  normalizedQuery: string;
  canonicalUrl: string;
  urlPath: string;
  sitePageId: string | null;
  pageTitle: string | null;
  pageType: string | null;
  currentPrimaryKeyword: string | null;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
  suggestedTargetType: 'PRIMARY' | 'SECONDARY';
  opportunityScore: number;
  reason: string;
}

export interface GscCannibalizationAlert {
  queryText: string;
  normalizedQuery: string;
  totalClicks: number;
  totalImpressions: number;
  pages: Array<{
    canonicalUrl: string;
    urlPath: string;
    sitePageId: string | null;
    pageTitle: string | null;
    clicks: number;
    impressions: number;
    ctr: number;
    averagePosition: number;
    clickShare: number;
  }>;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? '').trim()).filter(Boolean);
}

/**
 * Parse a Google Cloud OAuth 2.0 Web Client JSON payload.
 * Rejects desktop/installed app manifests so admins never connect an invalid OAuth client.
 */
export function parseGoogleOAuthWebJson(
  rawInput: string | Record<string, unknown>,
  preferredRedirectUri?: string
): ParsedGoogleOAuthJson {
  let parsed: Record<string, unknown>;
  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      throw new Error('Le fichier JSON OAuth est vide.');
    }
    try {
      parsed = JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      throw new Error('JSON OAuth invalide : vérifiez la syntaxe du fichier téléchargé depuis Google Cloud.');
    }
  } else if (rawInput && typeof rawInput === 'object') {
    parsed = rawInput;
  } else {
    throw new Error('Format de configuration OAuth invalide.');
  }

  if (parsed.installed && !parsed.web) {
    throw new Error(
      'Ce JSON est un client "Desktop / installed". Veuillez créer et exporter un client OAuth de type "Application Web" (clé racine "web").'
    );
  }

  const section =
    parsed.web && typeof parsed.web === 'object' ? (parsed.web as Record<string, unknown>) : parsed;

  const clientId = String(section.client_id ?? section.clientId ?? '').trim();
  const clientSecret = String(section.client_secret ?? section.clientSecret ?? '').trim();
  const projectIdRaw = section.project_id ?? section.projectId;
  const projectId = projectIdRaw ? String(projectIdRaw).trim() : null;
  const redirectUris = asStringArray(section.redirect_uris ?? section.redirectUris);
  const singleRedirect = String(section.redirect_uri ?? section.redirectUri ?? '').trim();
  if (singleRedirect && !redirectUris.includes(singleRedirect)) {
    redirectUris.unshift(singleRedirect);
  }
  const javascriptOrigins = asStringArray(section.javascript_origins ?? section.javascriptOrigins);

  if (!clientId) {
    throw new Error('Le champ client_id est obligatoire dans le JSON OAuth Google.');
  }
  if (!clientSecret) {
    throw new Error('Le champ client_secret est obligatoire dans le JSON OAuth Google.');
  }

  const normalizedPreferred = preferredRedirectUri?.trim() || '';
  const preferredMatch = normalizedPreferred
    ? redirectUris.find((uri) => uri === normalizedPreferred)
    : undefined;
  const callbackMatch =
    preferredMatch ??
    redirectUris.find((uri) => uri.includes('/api/auth/google/callback') && !uri.includes('localhost')) ??
    redirectUris.find((uri) => uri.includes('/api/auth/google/callback')) ??
    redirectUris[0] ??
    normalizedPreferred;

  if (!callbackMatch) {
    throw new Error(
      'Aucune URI de redirection trouvée. Ajoutez /api/auth/google/callback dans Google Cloud Console.'
    );
  }

  return {
    clientId,
    clientSecret,
    projectId,
    redirectUri: callbackMatch,
    redirectUris,
    javascriptOrigins
  };
}

/**
 * Normalizes any GSC URL or relative path to a clean path (`/`, `/blog/slug`, etc.).
 */
export function normalizeGscUrlToPath(rawUrl: string): string {
  const input = String(rawUrl || '').trim();
  if (!input) return '/';

  let pathname = input;
  if (/^https?:\/\//i.test(input)) {
    try {
      const parsed = new URL(input);
      pathname = parsed.pathname || '/';
    } catch {
      pathname = input;
    }
  } else {
    pathname = input.split('?')[0].split('#')[0];
  }

  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // Keep original pathname if percent-encoding is malformed
  }

  if (!pathname.startsWith('/')) {
    pathname = `/${pathname}`;
  }
  pathname = pathname.replace(/\/{2,}/g, '/');
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }
  return pathname || '/';
}

/**
 * Strips protocol and optional `www.` to compare domains consistently across `sc-domain:` and URL properties.
 */
export function extractPropertyDomain(propertyOrUrl: string): string {
  const raw = String(propertyOrUrl || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw.startsWith('sc-domain:')) {
    return raw.slice('sc-domain:'.length).replace(/^www\./, '').replace(/\/+$/, '');
  }
  try {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const u = new URL(withScheme);
    return u.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return raw.replace(/^www\./, '').split('/')[0];
  }
}

export function isGscPropertyMatchForDomain(propertyUri: string, siteOriginOrHost: string): boolean {
  const propDomain = extractPropertyDomain(propertyUri);
  const siteDomain = extractPropertyDomain(siteOriginOrHost);
  if (!propDomain || !siteDomain) return false;
  return propDomain === siteDomain;
}

export function isVerifiedPermissionLevel(permissionLevel?: string): boolean {
  const level = String(permissionLevel || '').trim();
  if (!level) return false;
  return level !== 'siteUnverifiedUser';
}

/**
 * Picks the safest default GSC property for the workspace:
 * 1) Verified domain property (`sc-domain:`) matching configured host
 * 2) Verified URL-prefix property matching configured host
 * 3) Any verified property
 * 4) First available property
 */
export function pickBestDefaultGscProperty<T extends GscPropertyCandidate>(
  properties: T[],
  siteOriginOrHost: string
): T | null {
  if (!properties.length) return null;

  const isVerified = (p: T) =>
    typeof p.isVerified === 'boolean' ? p.isVerified : isVerifiedPermissionLevel(p.permissionLevel);

  const scored = properties.map((prop) => {
    const verified = isVerified(prop);
    const domainMatch = isGscPropertyMatchForDomain(prop.propertyUri, siteOriginOrHost);
    const isScDomain = prop.propertyUri.toLowerCase().startsWith('sc-domain:');
    let score = 0;
    if (verified) score += 100;
    if (domainMatch) score += 50;
    if (isScDomain) score += 10;
    return { prop, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.prop ?? null;
}

/**
 * Matches a GSC URL cleanly to an inventory SitePage by normalized urlPath first, then canonicalUrl path/origin.
 */
export function matchGscUrlToSitePage<T extends SitePageLookupItem>(
  rawUrl: string,
  sitePages: T[]
): T | null {
  if (!sitePages.length) return null;
  const targetPath = normalizeGscUrlToPath(rawUrl);
  const targetPathLower = targetPath.toLowerCase();

  for (const page of sitePages) {
    if (normalizeGscUrlToPath(page.urlPath).toLowerCase() === targetPathLower) {
      return page;
    }
  }
  for (const page of sitePages) {
    if (normalizeGscUrlToPath(page.canonicalUrl).toLowerCase() === targetPathLower) {
      return page;
    }
  }
  return null;
}

export function computeDateWindowRange(daysInput: number, referenceDate = new Date()): {
  days: 7 | 28 | 90;
  startDate: string;
  endDate: string;
  startDt: Date;
  endDt: Date;
} {
  const days: 7 | 28 | 90 = daysInput === 7 ? 7 : daysInput === 90 ? 90 : 28;
  const endDt = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate() - 1)
  );
  const startDt = new Date(endDt);
  startDt.setUTCDate(endDt.getUTCDate() - (days - 1));

  return {
    days,
    startDate: startDt.toISOString().slice(0, 10),
    endDate: endDt.toISOString().slice(0, 10),
    startDt,
    endDt
  };
}

/**
 * Computes unassigned query-to-page suggestions and real GSC multi-page cannibalization alerts.
 * Never proposes overwriting an existing PRIMARY keyword as PRIMARY (downgrades suggestion to SECONDARY).
 */
export function computeQueryOpportunities(params: {
  queryRows: GscQueryAggregationRow[];
  assignedByPageId: Map<string, Set<string>>;
  pageById: Map<string, { title: string; pageType: string; primaryKeyword: string | null }>;
  limit?: number;
}): {
  unassignedOpportunities: GscOpportunitySuggestion[];
  cannibalizationAlerts: GscCannibalizationAlert[];
} {
  const { queryRows, assignedByPageId, pageById, limit = 50 } = params;

  const unassignedOpportunities: GscOpportunitySuggestion[] = [];
  const byQuery = new Map<string, { display: string; rows: GscQueryAggregationRow[] }>();

  for (const row of queryRows) {
    const norm = normalizeKeyword(row.queryText);
    if (!norm) continue;

    const bucket = byQuery.get(norm) ?? { display: row.queryText, rows: [] };
    bucket.rows.push(row);
    byQuery.set(norm, bucket);

    if (!row.sitePageId) continue;
    const assignedSet = assignedByPageId.get(row.sitePageId) ?? new Set<string>();
    if (assignedSet.has(norm)) continue;

    const pageInfo = pageById.get(row.sitePageId);
    const hasPrimary = Boolean(pageInfo?.primaryKeyword && pageInfo.primaryKeyword.trim().length > 0);
    const suggestedTargetType: 'PRIMARY' | 'SECONDARY' = hasPrimary ? 'SECONDARY' : 'PRIMARY';

    // Opportunity prioritizes strong impressions + clicks + top-20 striking distance
    const positionFactor = row.averagePosition <= 10 ? 1.4 : row.averagePosition <= 20 ? 1.2 : 1.0;
    const opportunityScore = Math.round((row.clicks * 12 + row.impressions * 0.6) * positionFactor);

    const reason =
      suggestedTargetType === 'PRIMARY'
        ? `Page sans mot-clé principal — requête observée en pos. ${row.averagePosition.toFixed(1)} (${row.impressions} imp.)`
        : row.averagePosition > 8 && row.averagePosition <= 20 && row.impressions >= 20
          ? `Opportunité Top 10 (pos. ${row.averagePosition.toFixed(1)}, ${row.impressions} imp.) — recommandée en secondaire`
          : `Requête active non assignée (${row.clicks} clics, ${row.impressions} imp.)`;

    unassignedOpportunities.push({
      queryText: row.queryText,
      normalizedQuery: norm,
      canonicalUrl: row.canonicalUrl,
      urlPath: row.urlPath,
      sitePageId: row.sitePageId,
      pageTitle: pageInfo?.title ?? null,
      pageType: pageInfo?.pageType ?? null,
      currentPrimaryKeyword: pageInfo?.primaryKeyword ?? null,
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      averagePosition: row.averagePosition,
      suggestedTargetType,
      opportunityScore,
      reason
    });
  }

  unassignedOpportunities.sort(
    (a, b) => b.opportunityScore - a.opportunityScore || b.impressions - a.impressions
  );

  const cannibalizationAlerts: GscCannibalizationAlert[] = [];
  for (const [norm, bucket] of byQuery.entries()) {
    // Group by urlPath so trailing slash variants don't trigger false cannibalization
    const byUrl = new Map<string, GscQueryAggregationRow>();
    for (const r of bucket.rows) {
      const existing = byUrl.get(r.urlPath);
      if (!existing || r.impressions > existing.impressions) {
        byUrl.set(r.urlPath, r);
      }
    }
    if (byUrl.size < 2) continue;

    const distinctRows = Array.from(byUrl.values()).sort(
      (a, b) => b.clicks - a.clicks || b.impressions - a.impressions
    );
    const totalClicks = distinctRows.reduce((s, r) => s + r.clicks, 0);
    const totalImpressions = distinctRows.reduce((s, r) => s + r.impressions, 0);
    if (totalImpressions < 5 && totalClicks === 0) continue;

    cannibalizationAlerts.push({
      queryText: bucket.display,
      normalizedQuery: norm,
      totalClicks,
      totalImpressions,
      pages: distinctRows.map((r) => {
        const pageInfo = r.sitePageId ? pageById.get(r.sitePageId) : undefined;
        const shareBase = totalClicks > 0 ? totalClicks : totalImpressions;
        const shareVal = totalClicks > 0 ? r.clicks : r.impressions;
        return {
          canonicalUrl: r.canonicalUrl,
          urlPath: r.urlPath,
          sitePageId: r.sitePageId,
          pageTitle: pageInfo?.title ?? null,
          clicks: r.clicks,
          impressions: r.impressions,
          ctr: r.ctr,
          averagePosition: r.averagePosition,
          clickShare: shareBase > 0 ? Number((shareVal / shareBase).toFixed(2)) : 0
        };
      })
    });
  }

  cannibalizationAlerts.sort(
    (a, b) => b.totalClicks - a.totalClicks || b.totalImpressions - a.totalImpressions
  );

  return {
    unassignedOpportunities: unassignedOpportunities.slice(0, limit),
    cannibalizationAlerts: cannibalizationAlerts.slice(0, limit)
  };
}
