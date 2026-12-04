import { computeDateWindowRange } from '../utils/gscUtils.js';

export const GSC_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/userinfo.email'
];

export interface GscTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
}

export interface GscSiteEntry {
  siteUrl: string;
  permissionLevel: string;
}

export interface GscSearchAnalyticsRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export class GscApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'GSC_API_ERROR') {
    super(message);
    this.name = 'GscApiError';
    this.status = status;
    this.code = code;
  }
}

export function isMockGscClient(clientId: string): boolean {
  return String(clientId || '').trim().startsWith('e2e-mock-gsc-');
}

export function buildGoogleAuthorizeUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
}): string {
  if (isMockGscClient(params.clientId)) {
    const callbackUrl = new URL(params.redirectUri);
    callbackUrl.searchParams.set('code', 'e2e-mock-auth-code');
    callbackUrl.searchParams.set('state', params.state);
    return callbackUrl.toString();
  }

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', params.clientId);
  authUrl.searchParams.set('redirect_uri', params.redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', GSC_OAUTH_SCOPES.join(' '));
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');
  authUrl.searchParams.set('include_granted_scopes', 'true');
  authUrl.searchParams.set('state', params.state);
  return authUrl.toString();
}

function getMockOriginFromProperty(propertyUri: string): string {
  if (propertyUri.startsWith('sc-domain:')) {
    const domain = propertyUri.slice('sc-domain:'.length).trim();
    return domain.startsWith('www.') ? `https://${domain}` : `https://www.${domain}`;
  }
  return propertyUri.replace(/\/+$/, '');
}

function buildMockSearchAnalytics(
  propertyUri: string,
  dimensions: Array<'page' | 'query'>,
  days: number
): GscSearchAnalyticsRow[] {
  const origin = getMockOriginFromProperty(propertyUri);
  const scale = days === 7 ? 0.35 : days === 90 ? 2.4 : 1;
  const s = (n: number) => Math.max(1, Math.round(n * scale));

  const querySeed = [
    {
      url: `${origin}/`,
      query: 'consultant seo maroc',
      clicks: s(95),
      impressions: s(820),
      position: 2.3
    },
    {
      url: `${origin}/`,
      query: 'yassine chouraichi seo',
      clicks: s(48),
      impressions: s(180),
      position: 1.2
    },
    {
      url: `${origin}/seo/audit-seo/`,
      query: 'audit seo technique',
      clicks: s(64),
      impressions: s(690),
      position: 4.1
    },
    {
      url: `${origin}/seo/audit-seo/`,
      query: 'audit technique seo maroc',
      clicks: s(22),
      impressions: s(410),
      position: 9.4
    },
    {
      url: `${origin}/seo/audit-seo/`,
      query: 'prix audit seo technique',
      clicks: s(14),
      impressions: s(260),
      position: 7.8
    },
    {
      url: `${origin}/seo/referencement-local/`,
      query: 'audit seo technique',
      clicks: s(6),
      impressions: s(140),
      position: 14.2
    },
    {
      url: `${origin}/seo/referencement-local/`,
      query: 'consultant seo local casablanca',
      clicks: s(31),
      impressions: s(340),
      position: 5.5
    },
    {
      url: `${origin}/legacy-untracked-landing`,
      query: 'creation site seo maroc',
      clicks: s(8),
      impressions: s(210),
      position: 12.6
    }
  ];

  if (dimensions.length === 1 && dimensions[0] === 'page') {
    const byUrl = new Map<string, { clicks: number; impressions: number; posWeighted: number }>();
    for (const row of querySeed) {
      const cur = byUrl.get(row.url) ?? { clicks: 0, impressions: 0, posWeighted: 0 };
      cur.clicks += row.clicks;
      cur.impressions += row.impressions;
      cur.posWeighted += row.position * row.impressions;
      byUrl.set(row.url, cur);
    }
    return Array.from(byUrl.entries()).map(([url, totals]) => ({
      keys: [url],
      clicks: totals.clicks,
      impressions: totals.impressions,
      ctr: totals.impressions > 0 ? totals.clicks / totals.impressions : 0,
      position: Number((totals.posWeighted / Math.max(1, totals.impressions)).toFixed(2))
    }));
  }

  return querySeed.map((row) => ({
    keys: [row.url, row.query],
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.impressions > 0 ? row.clicks / row.impressions : 0,
    position: row.position
  }));
}

async function parseGoogleJson<T>(res: Response, fallbackMsg: string): Promise<T> {
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = {};
  }
  if (!res.ok) {
    const nestedErr = json.error as Record<string, unknown> | string | undefined;
    const rawCode =
      typeof nestedErr === 'string'
        ? nestedErr
        : String(nestedErr?.status ?? nestedErr?.message ?? res.statusText);
    const description =
      typeof json.error_description === 'string'
        ? json.error_description
        : typeof nestedErr === 'object' && typeof nestedErr?.message === 'string'
          ? nestedErr.message
          : fallbackMsg;
    throw new GscApiError(description, res.status, rawCode || 'GSC_API_ERROR');
  }
  return json as T;
}

export async function exchangeCodeForTokens(params: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}): Promise<GscTokenResponse> {
  if (isMockGscClient(params.clientId)) {
    return {
      access_token: 'e2e-mock-access-token',
      refresh_token: 'e2e-mock-refresh-token',
      expires_in: 3600,
      scope: GSC_OAUTH_SCOPES.join(' '),
      token_type: 'Bearer'
    };
  }

  const body = new URLSearchParams({
    code: params.code,
    client_id: params.clientId,
    client_secret: params.clientSecret,
    redirect_uri: params.redirectUri,
    grant_type: 'authorization_code'
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });
  return parseGoogleJson<GscTokenResponse>(res, 'Échec d’échange du code OAuth Google.');
}

export async function refreshAccessToken(params: {
  refreshToken: string;
  clientId: string;
  clientSecret: string;
}): Promise<GscTokenResponse> {
  if (isMockGscClient(params.clientId)) {
    return {
      access_token: 'e2e-mock-access-token-refreshed',
      expires_in: 3600,
      scope: GSC_OAUTH_SCOPES.join(' '),
      token_type: 'Bearer'
    };
  }

  const body = new URLSearchParams({
    refresh_token: params.refreshToken,
    client_id: params.clientId,
    client_secret: params.clientSecret,
    grant_type: 'refresh_token'
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });
  return parseGoogleJson<GscTokenResponse>(res, 'Impossible de rafraîchir le jeton Google Search Console.');
}

export async function revokeGoogleToken(token: string, clientId: string): Promise<void> {
  if (!token || isMockGscClient(clientId)) return;
  try {
    const body = new URLSearchParams({ token });
    await fetch('https://oauth2.googleapis.com/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
  } catch {
    // Non-fatal: local connection is still cleared
  }
}

export async function fetchGoogleUserEmail(accessToken: string, clientId: string): Promise<string> {
  if (isMockGscClient(clientId)) {
    return 'e2e-seo-admin@yassinechouraichi.com';
  }
  const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const info = await parseGoogleJson<{ email?: string }>(res, 'Impossible de lire l’email du compte Google.');
  return String(info.email || 'google-account@unknown').trim();
}

export async function listSearchConsoleSites(accessToken: string, clientId: string): Promise<GscSiteEntry[]> {
  if (isMockGscClient(clientId)) {
    return [
      { siteUrl: 'sc-domain:yassinechouraichi.com', permissionLevel: 'siteOwner' },
      { siteUrl: 'https://www.yassinechouraichi.com/', permissionLevel: 'siteOwner' },
      { siteUrl: 'https://staging-unverified.example.org/', permissionLevel: 'siteUnverifiedUser' }
    ];
  }

  const res = await fetch('https://www.googleapis.com/webmasters/v3/sites', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const data = await parseGoogleJson<{ siteEntry?: GscSiteEntry[] }>(
    res,
    'Impossible de lister les propriétés Search Console.'
  );
  return Array.isArray(data.siteEntry) ? data.siteEntry : [];
}

export async function querySearchAnalytics(params: {
  accessToken: string;
  clientId: string;
  propertyUri: string;
  startDate: string;
  endDate: string;
  dimensions: Array<'page' | 'query'>;
  maxRows?: number;
}): Promise<GscSearchAnalyticsRow[]> {
  if (isMockGscClient(params.clientId)) {
    const startMs = Date.parse(`${params.startDate}T00:00:00Z`);
    const endMs = Date.parse(`${params.endDate}T00:00:00Z`);
    const spanDays = Number.isFinite(startMs) && Number.isFinite(endMs)
      ? Math.max(1, Math.round((endMs - startMs) / 86400000) + 1)
      : computeDateWindowRange(28).days;
    return buildMockSearchAnalytics(params.propertyUri, params.dimensions, spanDays);
  }

  const cap = Math.min(25000, Math.max(500, params.maxRows ?? 10000));
  const pageSize = 2500;
  const collected: GscSearchAnalyticsRow[] = [];
  let startRow = 0;

  while (collected.length < cap) {
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
      params.propertyUri
    )}/searchAnalytics/query`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        startDate: params.startDate,
        endDate: params.endDate,
        dimensions: params.dimensions,
        type: 'web',
        rowLimit: pageSize,
        startRow
      })
    });

    const data = await parseGoogleJson<{ rows?: GscSearchAnalyticsRow[] }>(
      res,
      'Échec lors de la lecture des données Search Analytics.'
    );
    const batch = Array.isArray(data.rows) ? data.rows : [];
    collected.push(...batch);
    if (batch.length < pageSize) break;
    startRow += batch.length;
  }

  return collected.slice(0, cap);
}
