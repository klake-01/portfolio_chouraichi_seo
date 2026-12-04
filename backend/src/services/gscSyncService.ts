import type { Prisma } from '@prisma/client';
import { prisma } from '../plugins/db.js';
import { decryptSecret, encryptSecret, maskApiKey } from '../utils/cryptoVault.js';
import {
  computeDateWindowRange,
  isVerifiedPermissionLevel,
  matchGscUrlToSitePage,
  pickBestDefaultGscProperty
} from '../utils/gscUtils.js';
import {
  GscApiError,
  listSearchConsoleSites,
  querySearchAnalytics,
  refreshAccessToken
} from './gscClient.js';

export interface ResolvedGscOAuthConfig {
  clientId: string;
  clientSecret: string;
  projectId: string | null;
  redirectUri: string;
  javascriptOrigins: string[];
  source: string;
  updatedAt: Date | null;
}

export const CANONICAL_SITE_URL = (process.env.SITE_URL || 'https://www.yassinechouraichi.com')
  .trim()
  .replace(/\/+$/, '');
export const CANONICAL_GSC_REDIRECT_URI = (
  process.env.GSC_REDIRECT_URI || `${CANONICAL_SITE_URL}/api/auth/google/callback`
).trim();

const activeSyncLocks = new Set<string>();

export function isValidGoogleOAuthClientId(clientId: string): boolean {
  const id = String(clientId || '').trim();
  if (!id || id.includes('@')) return false;
  return id.endsWith('.apps.googleusercontent.com') || id.startsWith('e2e-mock-gsc-');
}

function isLocalhostUri(uri: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(uri.trim());
}

function resolveCanonicalRedirectUri(savedUri?: string | null, clientId?: string): string {
  const trimmed = String(savedUri || '').trim();
  if (clientId && clientId.startsWith('e2e-mock-gsc-') && trimmed) {
    return trimmed;
  }
  if (trimmed && !isLocalhostUri(trimmed)) {
    return trimmed;
  }
  return CANONICAL_GSC_REDIRECT_URI;
}

export async function getResolvedOAuthConfig(): Promise<ResolvedGscOAuthConfig | null> {
  const saved = await prisma.gscOAuthConfig.findUnique({ where: { id: 'default' } });
  if (
    saved &&
    saved.clientId &&
    isValidGoogleOAuthClientId(saved.clientId) &&
    saved.encryptedClientSecret
  ) {
    let clientSecret = '';
    try {
      clientSecret = decryptSecret(saved.encryptedClientSecret);
    } catch {
      clientSecret = '';
    }
    if (clientSecret) {
      return {
        clientId: saved.clientId,
        clientSecret,
        projectId: saved.projectId,
        redirectUri: resolveCanonicalRedirectUri(saved.redirectUri, saved.clientId),
        javascriptOrigins: Array.isArray(saved.javascriptOrigins)
          ? saved.javascriptOrigins.map((x) => String(x))
          : [],
        source: saved.source,
        updatedAt: saved.updatedAt
      };
    }
  }

  const envId = process.env.GSC_CLIENT_ID?.trim() || '';
  const envSecret = process.env.GSC_CLIENT_SECRET?.trim() || '';
  if (envId && envSecret && isValidGoogleOAuthClientId(envId)) {
    return {
      clientId: envId,
      clientSecret: envSecret,
      projectId: process.env.GSC_PROJECT_ID?.trim() || null,
      redirectUri: CANONICAL_GSC_REDIRECT_URI,
      javascriptOrigins: [CANONICAL_SITE_URL],
      source: 'ENV',
      updatedAt: null
    };
  }

  return null;
}

export async function getSanitizedOAuthConfigView() {
  const saved = await prisma.gscOAuthConfig.findUnique({ where: { id: 'default' } });
  if (
    saved &&
    saved.clientId &&
    isValidGoogleOAuthClientId(saved.clientId) &&
    saved.encryptedClientSecret
  ) {
    let masked = '';
    try {
      masked = maskApiKey(decryptSecret(saved.encryptedClientSecret));
    } catch {
      masked = '****';
    }
    return {
      configured: Boolean(saved.clientId && saved.encryptedClientSecret),
      clientId: saved.clientId,
      clientSecretMask: masked,
      projectId: saved.projectId,
      redirectUri: resolveCanonicalRedirectUri(saved.redirectUri, saved.clientId),
      javascriptOrigins: Array.isArray(saved.javascriptOrigins) ? saved.javascriptOrigins : [],
      source: saved.source,
      updatedAt: saved.updatedAt
    };
  }

  const envId = process.env.GSC_CLIENT_ID?.trim() || '';
  const envSecret = process.env.GSC_CLIENT_SECRET?.trim() || '';
  const configured = Boolean(envId && envSecret && isValidGoogleOAuthClientId(envId));
  return {
    configured,
    clientId: configured ? envId : '',
    clientSecretMask: configured ? maskApiKey(envSecret) : '',
    projectId: configured ? process.env.GSC_PROJECT_ID?.trim() || null : null,
    redirectUri: CANONICAL_GSC_REDIRECT_URI,
    javascriptOrigins: configured ? [CANONICAL_SITE_URL] : [],
    source: configured ? 'ENV' : 'NONE',
    updatedAt: null
  };
}

export async function saveGscOAuthConfig(input: {
  clientId: string;
  clientSecret?: string;
  projectId?: string | null;
  redirectUri: string;
  javascriptOrigins?: string[];
  source?: string;
}) {
  const existing = await prisma.gscOAuthConfig.findUnique({ where: { id: 'default' } });
  let encryptedSecret = existing?.encryptedClientSecret ?? null;
  if (input.clientSecret && input.clientSecret.trim()) {
    encryptedSecret = encryptSecret(input.clientSecret.trim());
  }
  if (!encryptedSecret) {
    throw new Error('Le champ client_secret est requis lors de la première configuration.');
  }

  return prisma.gscOAuthConfig.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      clientId: input.clientId.trim(),
      encryptedClientSecret: encryptedSecret,
      projectId: input.projectId?.trim() || null,
      redirectUri: input.redirectUri.trim(),
      javascriptOrigins: (input.javascriptOrigins ?? []) as Prisma.InputJsonValue,
      source: input.source || 'SETTINGS_JSON'
    },
    update: {
      clientId: input.clientId.trim(),
      encryptedClientSecret: encryptedSecret,
      projectId: input.projectId?.trim() || null,
      redirectUri: input.redirectUri.trim(),
      javascriptOrigins: (input.javascriptOrigins ?? []) as Prisma.InputJsonValue,
      source: input.source || 'SETTINGS_JSON'
    }
  });
}

export async function getFreshAccessTokenForConnection(
  connectionId: string
): Promise<{ accessToken: string; clientId: string; connectionId: string; email: string }> {
  const connection = await prisma.gscConnection.findUnique({ where: { id: connectionId } });
  if (!connection || !connection.encryptedRefreshToken || connection.status === 'DISCONNECTED') {
    throw new GscApiError('Aucun compte Google Search Console connecté.', 400, 'NOT_CONNECTED');
  }

  const oauthConfig = await getResolvedOAuthConfig();
  if (!oauthConfig) {
    throw new GscApiError('Configuration OAuth Google manquante dans les paramètres.', 400, 'OAUTH_NOT_CONFIGURED');
  }

  let refreshToken: string;
  try {
    refreshToken = decryptSecret(connection.encryptedRefreshToken);
  } catch {
    await prisma.gscConnection.update({
      where: { id: connection.id },
      data: { status: 'NEEDS_REAUTH' }
    });
    throw new GscApiError('Impossible de déchiffrer le jeton Google. Reconnectez votre compte.', 401, 'TOKEN_DECRYPT_FAILED');
  }

  try {
    const tokens = await refreshAccessToken({
      refreshToken,
      clientId: oauthConfig.clientId,
      clientSecret: oauthConfig.clientSecret
    });
    return {
      accessToken: tokens.access_token,
      clientId: oauthConfig.clientId,
      connectionId: connection.id,
      email: connection.googleAccountEmail
    };
  } catch (err) {
    if (err instanceof GscApiError && /invalid_grant|revoked|expired/i.test(`${err.code} ${err.message}`)) {
      await prisma.gscConnection.update({
        where: { id: connection.id },
        data: { status: 'NEEDS_REAUTH' }
      });
    }
    throw err;
  }
}

export async function syncPropertiesForConnection(params: {
  connectionId: string;
  accessToken: string;
  clientId: string;
  preferredHost?: string;
}) {
  const sites = await listSearchConsoleSites(params.accessToken, params.clientId);
  const existingDefault = await prisma.gscProperty.findFirst({
    where: { connectionId: params.connectionId, isDefault: true }
  });

  const targetHost = params.preferredHost || process.env.SITE_URL || 'https://www.yassinechouraichi.com';
  const candidates = sites.map((s) => ({
    propertyUri: s.siteUrl,
    permissionLevel: s.permissionLevel,
    isVerified: isVerifiedPermissionLevel(s.permissionLevel)
  }));

  const fallbackDefault =
    existingDefault && candidates.some((c) => c.propertyUri === existingDefault.propertyUri && c.isVerified)
      ? existingDefault.propertyUri
      : pickBestDefaultGscProperty(candidates, targetHost)?.propertyUri ?? null;

  const savedProps = [];
  for (const c of candidates) {
    const shouldBeDefault = fallbackDefault === c.propertyUri;
    const upserted = await prisma.gscProperty.upsert({
      where: { propertyUri: c.propertyUri },
      create: {
        connectionId: params.connectionId,
        propertyUri: c.propertyUri,
        isVerified: c.isVerified,
        isDefault: shouldBeDefault
      },
      update: {
        connectionId: params.connectionId,
        isVerified: c.isVerified,
        ...(existingDefault ? {} : { isDefault: shouldBeDefault })
      }
    });
    savedProps.push(upserted);
  }

  // Ensure exactly one default if none ended up marked true
  if (savedProps.length > 0 && !savedProps.some((p) => p.isDefault)) {
    const firstVerified = savedProps.find((p) => p.isVerified) ?? savedProps[0];
    await prisma.gscProperty.updateMany({
      where: { connectionId: params.connectionId },
      data: { isDefault: false }
    });
    const updated = await prisma.gscProperty.update({
      where: { id: firstVerified.id },
      data: { isDefault: true }
    });
    return savedProps.map((p) => (p.id === updated.id ? updated : { ...p, isDefault: false }));
  }

  return savedProps;
}

export async function syncGscPropertyWindow(params: {
  propertyId: string;
  windowDays?: number;
  requestOrigin?: string;
}): Promise<{
  logId: string;
  propertyId: string;
  propertyUri: string;
  windowDays: 7 | 28 | 90;
  startDate: string;
  endDate: string;
  pageRowsImported: number;
  queryRowsImported: number;
  matchedPages: number;
}> {
  const property = await prisma.gscProperty.findUnique({
    where: { id: params.propertyId },
    include: { connection: true }
  });
  if (!property) {
    throw new GscApiError('Propriété Search Console introuvable.', 404, 'PROPERTY_NOT_FOUND');
  }
  if (!property.isVerified) {
    throw new GscApiError(
      `La propriété ${property.propertyUri} n’est pas vérifiée dans Google Search Console.`,
      400,
      'PROPERTY_UNVERIFIED'
    );
  }
  if (activeSyncLocks.has(property.id)) {
    throw new GscApiError('Une synchronisation est déjà en cours pour cette propriété.', 409, 'SYNC_IN_PROGRESS');
  }

  activeSyncLocks.add(property.id);
  const windowRange = computeDateWindowRange(params.windowDays ?? 28);
  const syncLog = await prisma.gscSyncLog.create({
    data: {
      propertyId: property.id,
      status: 'RUNNING',
      rowsImported: 0
    }
  });

  try {
    const auth = await getFreshAccessTokenForConnection(property.connectionId);
    const sitePages = await prisma.sitePage.findMany({
      select: { id: true, urlPath: true, canonicalUrl: true, title: true }
    });

    const [pageRows, queryRows] = await Promise.all([
      querySearchAnalytics({
        accessToken: auth.accessToken,
        clientId: auth.clientId,
        propertyUri: property.propertyUri,
        startDate: windowRange.startDate,
        endDate: windowRange.endDate,
        dimensions: ['page']
      }),
      querySearchAnalytics({
        accessToken: auth.accessToken,
        clientId: auth.clientId,
        propertyUri: property.propertyUri,
        startDate: windowRange.startDate,
        endDate: windowRange.endDate,
        dimensions: ['page', 'query']
      })
    ]);

    const matchedPageIds = new Set<string>();
    const toInsert: Prisma.GscPerformanceCreateManyInput[] = [];

    for (const r of pageRows) {
      const canonicalUrl = String(r.keys[0] ?? '').slice(0, 255);
      if (!canonicalUrl) continue;
      const matched = matchGscUrlToSitePage(canonicalUrl, sitePages);
      if (matched) matchedPageIds.add(matched.id);
      toInsert.push({
        propertyId: property.id,
        sitePageId: matched?.id ?? null,
        canonicalUrl,
        queryText: null,
        clicks: Math.max(0, Math.round(r.clicks || 0)),
        impressions: Math.max(0, Math.round(r.impressions || 0)),
        ctr: Number((r.ctr || 0).toFixed(4)),
        averagePosition: Number((r.position || 0).toFixed(2)),
        dateStart: windowRange.startDt,
        dateEnd: windowRange.endDt
      });
    }

    for (const r of queryRows) {
      const canonicalUrl = String(r.keys[0] ?? '').slice(0, 255);
      const queryText = String(r.keys[1] ?? '').trim().slice(0, 255);
      if (!canonicalUrl || !queryText) continue;
      const matched = matchGscUrlToSitePage(canonicalUrl, sitePages);
      if (matched) matchedPageIds.add(matched.id);
      toInsert.push({
        propertyId: property.id,
        sitePageId: matched?.id ?? null,
        canonicalUrl,
        queryText,
        clicks: Math.max(0, Math.round(r.clicks || 0)),
        impressions: Math.max(0, Math.round(r.impressions || 0)),
        ctr: Number((r.ctr || 0).toFixed(4)),
        averagePosition: Number((r.position || 0).toFixed(2)),
        dateStart: windowRange.startDt,
        dateEnd: windowRange.endDt
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.gscPerformance.deleteMany({
        where: {
          propertyId: property.id,
          dateStart: windowRange.startDt,
          dateEnd: windowRange.endDt
        }
      });

      const chunkSize = 500;
      for (let i = 0; i < toInsert.length; i += chunkSize) {
        await tx.gscPerformance.createMany({
          data: toInsert.slice(i, i + chunkSize)
        });
      }

      await tx.gscProperty.update({
        where: { id: property.id },
        data: { lastSyncedAt: new Date() }
      });

      await tx.gscSyncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'SUCCESS',
          rowsImported: toInsert.length,
          completedAt: new Date()
        }
      });
    });

    return {
      logId: syncLog.id,
      propertyId: property.id,
      propertyUri: property.propertyUri,
      windowDays: windowRange.days,
      startDate: windowRange.startDate,
      endDate: windowRange.endDate,
      pageRowsImported: pageRows.length,
      queryRowsImported: queryRows.length,
      matchedPages: matchedPageIds.size
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await prisma.gscSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: 'FAILED',
        errorMessage: msg.slice(0, 1500),
        completedAt: new Date()
      }
    });
    throw err;
  } finally {
    activeSyncLocks.delete(property.id);
  }
}

export async function runScheduledGscSyncIfDue(): Promise<void> {
  const defaultProp = await prisma.gscProperty.findFirst({
    where: {
      isDefault: true,
      isVerified: true,
      connection: { status: 'CONNECTED' }
    },
    include: { connection: true }
  });
  if (!defaultProp) return;

  const twentyHoursAgo = Date.now() - 20 * 60 * 60 * 1000;
  if (defaultProp.lastSyncedAt && defaultProp.lastSyncedAt.getTime() > twentyHoursAgo) {
    return;
  }

  await syncGscPropertyWindow({
    propertyId: defaultProp.id,
    windowDays: 28
  });
}

let schedulerTimer: NodeJS.Timeout | null = null;

export function scheduleGscDailySync() {
  if (schedulerTimer) return;
  const check = () => {
    void runScheduledGscSyncIfDue().catch((err) => {
      console.warn('[gsc-sync] Scheduled sync skipped/failed:', err instanceof Error ? err.message : err);
    });
  };
  // Initial check 45s after startup, then every 6h
  setTimeout(check, 45_000).unref();
  schedulerTimer = setInterval(check, 6 * 60 * 60 * 1000);
  schedulerTimer.unref();
}
