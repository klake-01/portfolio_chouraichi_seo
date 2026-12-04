import crypto from 'node:crypto';
import type { KeywordTargetType } from '@prisma/client';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { requireAdminAuth, type AuthenticatedRequest } from '../middleware/authGuard.js';
import { prisma } from '../plugins/db.js';
import { redis } from '../plugins/redis.js';
import {
  buildGoogleAuthorizeUrl,
  exchangeCodeForTokens,
  fetchGoogleUserEmail,
  GscApiError,
  revokeGoogleToken
} from '../services/gscClient.js';
import {
  CANONICAL_GSC_REDIRECT_URI,
  CANONICAL_SITE_URL,
  getFreshAccessTokenForConnection,
  getResolvedOAuthConfig,
  getSanitizedOAuthConfigView,
  isValidGoogleOAuthClientId,
  saveGscOAuthConfig,
  syncGscPropertyWindow,
  syncPropertiesForConnection
} from '../services/gscSyncService.js';
import { decryptSecret, encryptSecret } from '../utils/cryptoVault.js';
import {
  computeQueryOpportunities,
  isGscPropertyMatchForDomain,
  normalizeGscUrlToPath,
  parseGoogleOAuthWebJson
} from '../utils/gscUtils.js';
import { normalizeKeyword } from '../utils/keywordCannibalization.js';

const oauthStateMemoryFallback = new Map<string, { adminId: string; returnTo: string; expiresAt: number }>();

const oauthConfigSchema = z.object({
  rawJson: z.string().max(40_000).optional(),
  preferredRedirectUri: z.string().max(500).optional(),
  clientId: z.string().max(255).optional(),
  clientSecret: z.string().max(500).optional(),
  projectId: z.string().max(120).nullable().optional(),
  redirectUri: z.string().max(500).optional(),
  javascriptOrigins: z.array(z.string().max(300)).max(20).optional()
});

const startOAuthSchema = z.object({
  returnTo: z.string().max(500).optional()
});

const syncBodySchema = z.object({
  propertyId: z.string().uuid().optional(),
  windowDays: z.union([z.literal(7), z.literal(28), z.literal(90)]).optional()
});

const pageKeywordAssignSchema = z.object({
  keywordId: z.string().uuid().optional(),
  keywordText: z.string().trim().min(1).max(200).optional(),
  targetType: z.enum(['PRIMARY', 'SECONDARY', 'SEMANTIC', 'SUPPORTING_QUESTION']).optional(),
  setAsPrimary: z.boolean().optional(),
  source: z.string().max(80).optional(),
  language: z.enum(['fr', 'en']).optional(),
  country: z.string().max(10).optional()
});

const bulkAssignSchema = z.object({
  items: z
    .array(
      z.object({
        sitePageId: z.string().uuid(),
        keywordText: z.string().trim().min(1).max(200),
        targetType: z.enum(['PRIMARY', 'SECONDARY', 'SEMANTIC', 'SUPPORTING_QUESTION']).optional(),
        setAsPrimary: z.boolean().optional()
      })
    )
    .min(1)
    .max(50),
  preserveExistingPrimary: z.boolean().optional()
});

function getRequestOrigin(request: FastifyRequest): string {
  const originHeader = typeof request.headers.origin === 'string' ? request.headers.origin.trim() : '';
  if (originHeader && /^https?:\/\//i.test(originHeader)) {
    return originHeader.replace(/\/+$/, '');
  }
  const protoHeader = String(request.headers['x-forwarded-proto'] || request.protocol || 'http').split(',')[0].trim();
  const hostHeader = String(request.headers['x-forwarded-host'] || request.headers.host || 'localhost:3000')
    .split(',')[0]
    .trim();
  if (hostHeader) {
    return `${protoHeader}://${hostHeader}`;
  }
  return process.env.SITE_URL || 'http://localhost:3000';
}

async function storeOAuthState(state: string, payload: { adminId: string; returnTo: string }) {
  const serialized = JSON.stringify(payload);
  try {
    if (redis && redis.status === 'ready') {
      await redis.set(`gsc:oauth:state:${state}`, serialized, 'EX', 600);
      return;
    }
  } catch {
    // Fallback below
  }
  oauthStateMemoryFallback.set(state, { ...payload, expiresAt: Date.now() + 600_000 });
}

async function consumeOAuthState(state: string): Promise<{ adminId: string; returnTo: string } | null> {
  try {
    if (redis && redis.status === 'ready') {
      const key = `gsc:oauth:state:${state}`;
      const raw = await redis.get(key);
      if (raw) {
        await redis.del(key);
        return JSON.parse(raw) as { adminId: string; returnTo: string };
      }
    }
  } catch {
    // Check memory fallback
  }
  const mem = oauthStateMemoryFallback.get(state);
  if (!mem) return null;
  oauthStateMemoryFallback.delete(state);
  if (Date.now() > mem.expiresAt) return null;
  return { adminId: mem.adminId, returnTo: mem.returnTo };
}

function buildSettingsRedirectUrl(baseReturnTo: string, status: string, reason?: string): string {
  const safeBase = baseReturnTo && baseReturnTo.startsWith('/') ? baseReturnTo : '/my-admin-portfolio-dashboard?cmsTab=settings';
  const [withoutHash] = safeBase.split('#');
  const url = new URL(withoutHash, 'http://local.invalid');
  url.searchParams.set('cmsTab', 'settings');
  url.searchParams.set('gscAuth', status);
  if (reason) {
    url.searchParams.set('gscReason', reason.slice(0, 120));
  }
  return `${url.pathname}${url.search}#settings-gsc`;
}

async function resolveDefaultProperty() {
  return prisma.gscProperty.findFirst({
    where: {
      connection: { status: { in: ['CONNECTED', 'NEEDS_REAUTH'] } }
    },
    orderBy: [{ isDefault: 'desc' }, { isVerified: 'desc' }, { lastSyncedAt: 'desc' }],
    include: { connection: { select: { id: true, googleAccountEmail: true, status: true, connectedAt: true } } }
  });
}

async function getLatestWindowRows(propertyId: string, windowDays?: number) {
  const latestRow = await prisma.gscPerformance.findFirst({
    where: { propertyId },
    orderBy: { dateEnd: 'desc' },
    select: { dateStart: true, dateEnd: true }
  });
  if (!latestRow) {
    return { dateStart: null as Date | null, dateEnd: null as Date | null, rows: [] as Array<{
      id: string;
      sitePageId: string | null;
      canonicalUrl: string;
      queryText: string | null;
      clicks: number;
      impressions: number;
      ctr: unknown;
      averagePosition: unknown;
      dateStart: Date;
      dateEnd: Date;
    }> };
  }

  let targetStart = latestRow.dateStart;
  let targetEnd = latestRow.dateEnd;

  if (windowDays === 7 || windowDays === 28 || windowDays === 90) {
    const distinctWindows = await prisma.gscPerformance.findMany({
      where: { propertyId },
      distinct: ['dateStart', 'dateEnd'],
      select: { dateStart: true, dateEnd: true },
      orderBy: { dateEnd: 'desc' },
      take: 10
    });
    const matched = distinctWindows.find((w) => {
      const span = Math.round((w.dateEnd.getTime() - w.dateStart.getTime()) / 86400000) + 1;
      return Math.abs(span - windowDays) <= 1;
    });
    if (matched) {
      targetStart = matched.dateStart;
      targetEnd = matched.dateEnd;
    }
  }

  const rows = await prisma.gscPerformance.findMany({
    where: {
      propertyId,
      dateStart: targetStart,
      dateEnd: targetEnd
    }
  });

  return { dateStart: targetStart, dateEnd: targetEnd, rows };
}

async function assignKeywordToPageInternal(params: {
  sitePageId: string;
  keywordId?: string;
  keywordText?: string;
  targetType: KeywordTargetType;
  setAsPrimary: boolean;
  source: string;
  language?: 'fr' | 'en';
  country?: string;
}) {
  const page = await prisma.sitePage.findUnique({
    where: { id: params.sitePageId },
    select: { id: true, urlPath: true, title: true, language: true, articleId: true, primaryKeyword: true }
  });
  if (!page) {
    throw new GscApiError('Page introuvable dans l’inventaire.', 404, 'PAGE_NOT_FOUND');
  }

  let keywordRecord = params.keywordId
    ? await prisma.keyword.findUnique({ where: { id: params.keywordId } })
    : null;

  if (!keywordRecord && params.keywordText) {
    const cleanText = params.keywordText.trim();
    const norm = normalizeKeyword(cleanText);
    const lang = params.language || (page.language === 'en' ? 'en' : 'fr');
    const country = (params.country || 'GLOBAL').toUpperCase();

    keywordRecord = await prisma.keyword.findFirst({
      where: {
        normalizedKeyword: norm,
        language: lang
      }
    });

    if (!keywordRecord) {
      keywordRecord = await prisma.keyword.create({
        data: {
          keywordText: cleanText,
          normalizedKeyword: norm,
          language: lang,
          country,
          searchVolume: 0,
          keywordDifficulty: 0,
          source: params.source || 'GSC'
        }
      });
    }
  }

  if (!keywordRecord) {
    throw new GscApiError('Fournissez keywordId ou keywordText.', 400, 'KEYWORD_REQUIRED');
  }

  const effectivePrimary = params.setAsPrimary || params.targetType === 'PRIMARY';
  const effectiveTargetType: KeywordTargetType = effectivePrimary ? 'PRIMARY' : params.targetType;

  await prisma.$transaction(async (tx) => {
    if (page.articleId) {
      if (effectivePrimary) {
        await tx.articleKeyword.updateMany({
          where: { articleId: page.articleId, targetType: 'PRIMARY', keywordId: { not: keywordRecord.id } },
          data: { targetType: 'SECONDARY', priority: 2 }
        });
      }
      await tx.articleKeyword.upsert({
        where: { articleId_keywordId: { articleId: page.articleId, keywordId: keywordRecord.id } },
        create: {
          articleId: page.articleId,
          keywordId: keywordRecord.id,
          targetType: effectiveTargetType,
          priority: effectivePrimary ? 1 : 2,
          usageStatus: 'ASSIGNED'
        },
        update: {
          targetType: effectiveTargetType,
          priority: effectivePrimary ? 1 : 2
        }
      });
    } else {
      if (effectivePrimary) {
        await tx.pageKeyword.updateMany({
          where: { sitePageId: page.id, targetType: 'PRIMARY', keywordId: { not: keywordRecord.id } },
          data: { targetType: 'SECONDARY' }
        });
      }
      await tx.pageKeyword.upsert({
        where: { sitePageId_keywordId: { sitePageId: page.id, keywordId: keywordRecord.id } },
        create: {
          sitePageId: page.id,
          keywordId: keywordRecord.id,
          targetType: effectiveTargetType,
          source: params.source || 'MANUAL'
        },
        update: {
          targetType: effectiveTargetType,
          source: params.source || 'MANUAL'
        }
      });
    }

    if (effectivePrimary) {
      await tx.sitePage.update({
        where: { id: page.id },
        data: { primaryKeyword: keywordRecord.keywordText }
      });
    }
  });

  const updatedPage = await prisma.sitePage.findUnique({
    where: { id: page.id },
    select: { primaryKeyword: true }
  });

  return {
    sitePageId: page.id,
    articleId: page.articleId,
    keywordId: keywordRecord.id,
    keywordText: keywordRecord.keywordText,
    targetType: effectiveTargetType,
    primaryKeyword: updatedPage?.primaryKeyword ?? null
  };
}

export async function cmsGscRoutes(server: FastifyInstance) {
  // 1. OAuth JSON & Settings Status
  server.get('/api/v1/admin/gsc/status', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const siteOrigin = CANONICAL_SITE_URL;

    const [oauthConfig, activeConnection, recentLogs] = await Promise.all([
      getSanitizedOAuthConfigView(),
      prisma.gscConnection.findFirst({
        where: { status: { not: 'DISCONNECTED' } },
        orderBy: { updatedAt: 'desc' },
        include: {
          properties: {
            orderBy: [{ isDefault: 'desc' }, { isVerified: 'desc' }, { propertyUri: 'asc' }]
          }
        }
      }),
      prisma.gscSyncLog.findMany({
        orderBy: { startedAt: 'desc' },
        take: 10,
        include: { property: { select: { propertyUri: true } } }
      })
    ]);

    const properties = (activeConnection?.properties ?? []).map((p) => ({
      id: p.id,
      propertyUri: p.propertyUri,
      isVerified: p.isVerified,
      isDefault: p.isDefault,
      lastSyncedAt: p.lastSyncedAt,
      matchesConfiguredDomain: isGscPropertyMatchForDomain(p.propertyUri, siteOrigin)
    }));

    return reply.send({
      success: true,
      data: {
        oauthConfig,
        configuredSiteUrl: siteOrigin,
        connection: activeConnection
          ? {
              id: activeConnection.id,
              googleAccountEmail: activeConnection.googleAccountEmail,
              status: activeConnection.status,
              scopes: activeConnection.scopes.split(/\s+/).filter(Boolean),
              connectedAt: activeConnection.connectedAt,
              updatedAt: activeConnection.updatedAt
            }
          : null,
        properties,
        defaultProperty: properties.find((p) => p.isDefault) ?? properties.find((p) => p.isVerified) ?? null,
        recentSyncLogs: recentLogs.map((l) => ({
          id: l.id,
          propertyId: l.propertyId,
          propertyUri: l.property.propertyUri,
          rowsImported: l.rowsImported,
          status: l.status,
          errorMessage: l.errorMessage,
          startedAt: l.startedAt,
          completedAt: l.completedAt
        }))
      }
    });
  });

  server.put('/api/v1/admin/gsc/oauth-config', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = oauthConfigSchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: parsed.error.issues[0]?.message || 'Données invalides.' });
    }

    const defaultRedirect = CANONICAL_GSC_REDIRECT_URI;

    try {
      if (parsed.data.rawJson) {
        const extracted = parseGoogleOAuthWebJson(
          parsed.data.rawJson,
          parsed.data.preferredRedirectUri?.trim() || defaultRedirect
        );
        if (!isValidGoogleOAuthClientId(extracted.clientId)) {
          return reply.code(400).send({
            success: false,
            error: 'client_id OAuth Google invalide (.apps.googleusercontent.com attendu).'
          });
        }
        await saveGscOAuthConfig({
          clientId: extracted.clientId,
          clientSecret: extracted.clientSecret,
          projectId: extracted.projectId,
          redirectUri: parsed.data.redirectUri?.trim() || extracted.redirectUri,
          javascriptOrigins: extracted.javascriptOrigins,
          source: 'SETTINGS_JSON'
        });
      } else {
        const clientId = String(parsed.data.clientId || '').trim();
        if (!clientId) {
          return reply.code(400).send({ success: false, error: 'client_id est requis.' });
        }
        if (!isValidGoogleOAuthClientId(clientId)) {
          return reply.code(400).send({
            success: false,
            error: 'client_id OAuth Google invalide (.apps.googleusercontent.com attendu).'
          });
        }
        const manualRedirect = parsed.data.redirectUri?.trim() || defaultRedirect;
        await saveGscOAuthConfig({
          clientId,
          clientSecret: parsed.data.clientSecret?.trim() || undefined,
          projectId: parsed.data.projectId ?? null,
          redirectUri: clientId.startsWith('e2e-mock-gsc-') ? manualRedirect : defaultRedirect,
          javascriptOrigins: parsed.data.javascriptOrigins ?? [CANONICAL_SITE_URL],
          source: 'SETTINGS_MANUAL'
        });
      }

      return reply.send({ success: true, data: await getSanitizedOAuthConfigView() });
    } catch (err) {
      return reply.code(400).send({
        success: false,
        error: err instanceof Error ? err.message : 'Erreur lors de l’enregistrement OAuth.'
      });
    }
  });

  server.delete('/api/v1/admin/gsc/oauth-config', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    await prisma.gscOAuthConfig.deleteMany({ where: { id: 'default' } });
    return reply.send({ success: true, data: await getSanitizedOAuthConfigView() });
  });

  // 2. OAuth Authorization Start & Callback
  server.post('/api/v1/admin/gsc/oauth/start', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const authReq = request as AuthenticatedRequest;
    const body = startOAuthSchema.safeParse(request.body ?? {});
    const returnTo = body.success && body.data.returnTo ? body.data.returnTo : '/my-admin-portfolio-dashboard?cmsTab=settings';

    const config = await getResolvedOAuthConfig();
    if (!config) {
      return reply.code(400).send({
        success: false,
        error: 'Configuration OAuth Google Search Console absente côté serveur (GSC_CLIENT_ID / GSC_CLIENT_SECRET).'
      });
    }

    const state = crypto.randomBytes(24).toString('hex');
    await storeOAuthState(state, { adminId: authReq.adminUser?.id || 'admin', returnTo });

    const authUrl = buildGoogleAuthorizeUrl({
      clientId: config.clientId,
      redirectUri: config.redirectUri,
      state
    });

    return reply.send({ success: true, data: { authUrl } });
  });

  server.get('/api/auth/google/callback', async (request: FastifyRequest, reply: FastifyReply) => {
    const query = (request.query || {}) as { code?: string; state?: string; error?: string };

    if (query.error) {
      const target = buildSettingsRedirectUrl('/my-admin-portfolio-dashboard?cmsTab=settings', 'denied', query.error);
      return reply.redirect(target);
    }

    const code = String(query.code || '').trim();
    const state = String(query.state || '').trim();
    if (!code || !state) {
      return reply.redirect(buildSettingsRedirectUrl('/my-admin-portfolio-dashboard?cmsTab=settings', 'error', 'missing_code_or_state'));
    }

    const stateData = await consumeOAuthState(state);
    if (!stateData) {
      return reply.redirect(buildSettingsRedirectUrl('/my-admin-portfolio-dashboard?cmsTab=settings', 'error', 'invalid_or_expired_state'));
    }

    const config = await getResolvedOAuthConfig();
    if (!config) {
      return reply.redirect(buildSettingsRedirectUrl(stateData.returnTo, 'error', 'oauth_config_missing'));
    }

    try {
      const tokens = await exchangeCodeForTokens({
        code,
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        redirectUri: config.redirectUri
      });
      const email = await fetchGoogleUserEmail(tokens.access_token, config.clientId);
      const existing = await prisma.gscConnection.findFirst({
        where: { googleAccountEmail: email },
        orderBy: { updatedAt: 'desc' }
      });

      const encryptedRefreshToken = tokens.refresh_token
        ? encryptSecret(tokens.refresh_token)
        : existing?.encryptedRefreshToken ?? null;

      if (!encryptedRefreshToken) {
        return reply.redirect(buildSettingsRedirectUrl(stateData.returnTo, 'error', 'missing_refresh_token'));
      }

      // Single active workspace connection for deterministic Search Console ownership
      await prisma.gscConnection.updateMany({
        where: existing ? { id: { not: existing.id } } : {},
        data: { status: 'DISCONNECTED' }
      });

      const connection = existing
        ? await prisma.gscConnection.update({
            where: { id: existing.id },
            data: {
              encryptedRefreshToken,
              scopes: tokens.scope || 'https://www.googleapis.com/auth/webmasters.readonly',
              status: 'CONNECTED',
              connectedAt: new Date()
            }
          })
        : await prisma.gscConnection.create({
            data: {
              googleAccountEmail: email,
              encryptedRefreshToken,
              scopes: tokens.scope || 'https://www.googleapis.com/auth/webmasters.readonly',
              status: 'CONNECTED',
              connectedAt: new Date()
            }
          });

      await syncPropertiesForConnection({
        connectionId: connection.id,
        accessToken: tokens.access_token,
        clientId: config.clientId,
        preferredHost: CANONICAL_SITE_URL
      });

      return reply.redirect(buildSettingsRedirectUrl(stateData.returnTo, 'connected'));
    } catch (err) {
      const reason = err instanceof GscApiError ? err.code : 'oauth_exchange_failed';
      return reply.redirect(buildSettingsRedirectUrl(stateData.returnTo, 'error', reason));
    }
  });

  server.post('/api/v1/admin/gsc/test', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const connection = await prisma.gscConnection.findFirst({
      where: { status: { not: 'DISCONNECTED' } },
      orderBy: { updatedAt: 'desc' }
    });
    if (!connection) {
      return reply.code(400).send({ success: false, error: 'Aucun compte Google connecté.' });
    }
    try {
      const auth = await getFreshAccessTokenForConnection(connection.id);
      const properties = await syncPropertiesForConnection({
        connectionId: connection.id,
        accessToken: auth.accessToken,
        clientId: auth.clientId,
        preferredHost: CANONICAL_SITE_URL
      });
      await prisma.gscConnection.update({
        where: { id: connection.id },
        data: { status: 'CONNECTED' }
      });
      return reply.send({
        success: true,
        data: {
          googleAccountEmail: auth.email,
          verifiedProperties: properties.filter((p) => p.isVerified).length,
          totalProperties: properties.length
        }
      });
    } catch (err) {
      const status = err instanceof GscApiError ? err.status : 500;
      return reply.code(status).send({
        success: false,
        error: err instanceof Error ? err.message : 'Test de connexion Google échoué.'
      });
    }
  });

  server.post('/api/v1/admin/gsc/disconnect', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const body = (request.body || {}) as { purgeData?: boolean };
    const config = await getResolvedOAuthConfig();
    const active = await prisma.gscConnection.findMany({
      where: { status: { not: 'DISCONNECTED' } }
    });

    for (const conn of active) {
      if (conn.encryptedRefreshToken && config) {
        try {
          await revokeGoogleToken(decryptSecret(conn.encryptedRefreshToken), config.clientId);
        } catch {
          // Ignore revocation error
        }
      }
      if (body.purgeData) {
        await prisma.gscProperty.deleteMany({ where: { connectionId: conn.id } });
      }
      await prisma.gscConnection.update({
        where: { id: conn.id },
        data: { status: 'DISCONNECTED', encryptedRefreshToken: null }
      });
    }

    return reply.send({ success: true, data: { disconnected: active.length, purged: Boolean(body.purgeData) } });
  });

  server.patch(
    '/api/v1/admin/gsc/properties/:propertyId/default',
    { preHandler: [requireAdminAuth] },
    async (request, reply) => {
      const { propertyId } = request.params as { propertyId: string };
      const prop = await prisma.gscProperty.findUnique({ where: { id: propertyId } });
      if (!prop) {
        return reply.code(404).send({ success: false, error: 'Propriété Search Console introuvable.' });
      }
      if (!prop.isVerified) {
        return reply.code(400).send({
          success: false,
          error: 'Impossible de sélectionner une propriété non vérifiée.'
        });
      }

      await prisma.$transaction([
        prisma.gscProperty.updateMany({
          where: { connectionId: prop.connectionId },
          data: { isDefault: false }
        }),
        prisma.gscProperty.update({
          where: { id: prop.id },
          data: { isDefault: true }
        })
      ]);

      return reply.send({ success: true, data: { id: prop.id, propertyUri: prop.propertyUri, isDefault: true } });
    }
  );

  // 3. Sync & Logs
  server.post('/api/v1/admin/gsc/sync', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = syncBodySchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: 'Paramètres de synchronisation invalides.' });
    }

    const origin = getRequestOrigin(request);
    let targetPropId = parsed.data.propertyId;
    if (!targetPropId) {
      const def = await resolveDefaultProperty();
      targetPropId = def?.id;
    }
    if (!targetPropId) {
      return reply.code(400).send({
        success: false,
        error: 'Aucune propriété Search Console active et vérifiée.'
      });
    }

    try {
      const result = await syncGscPropertyWindow({
        propertyId: targetPropId,
        windowDays: parsed.data.windowDays ?? 28,
        requestOrigin: origin
      });
      return reply.send({ success: true, data: result });
    } catch (err) {
      const status = err instanceof GscApiError ? err.status : 500;
      return reply.code(status).send({
        success: false,
        error: err instanceof Error ? err.message : 'Erreur lors de la synchronisation Search Console.'
      });
    }
  });

  server.get('/api/v1/admin/gsc/sync-logs', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const logs = await prisma.gscSyncLog.findMany({
      orderBy: { startedAt: 'desc' },
      take: 25,
      include: { property: { select: { propertyUri: true } } }
    });
    return reply.send({
      success: true,
      data: logs.map((l) => ({
        id: l.id,
        propertyId: l.propertyId,
        propertyUri: l.property.propertyUri,
        rowsImported: l.rowsImported,
        status: l.status,
        errorMessage: l.errorMessage,
        startedAt: l.startedAt,
        completedAt: l.completedAt
      }))
    });
  });

  // 4. ARTICLES & CONTENU — Search Console Analytics & Assignment Views
  server.get('/api/v1/admin/cms/gsc/overview', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { windowDays } = request.query as { windowDays?: string };
    const daysNum = windowDays ? Number(windowDays) : 28;
    const defaultProp = await resolveDefaultProperty();

    if (!defaultProp) {
      return reply.send({
        success: true,
        data: {
          connected: false,
          connectionStatus: 'DISCONNECTED',
          googleAccountEmail: null,
          propertyId: null,
          propertyUri: null,
          lastSyncedAt: null,
          dateStart: null,
          dateEnd: null,
          kpis: {
            totalClicks: 0,
            totalImpressions: 0,
            avgCtr: 0,
            avgPosition: null,
            pagesWithTraffic: 0,
            matchedInventoryPages: 0,
            unmatchedUrlsCount: 0,
            totalUniqueQueries: 0,
            unassignedOpportunitiesCount: 0,
            cannibalizedQueriesCount: 0
          }
        }
      });
    }

    const [{ dateStart, dateEnd, rows }, sitePages, articleKeywords, pageKeywords] = await Promise.all([
      getLatestWindowRows(defaultProp.id, daysNum),
      prisma.sitePage.findMany({
        select: { id: true, urlPath: true, title: true, pageType: true, primaryKeyword: true, articleId: true }
      }),
      prisma.articleKeyword.findMany({
        include: { keyword: { select: { normalizedKeyword: true } } }
      }),
      prisma.pageKeyword.findMany({
        include: { keyword: { select: { normalizedKeyword: true } } }
      })
    ]);

    const hasPageNull = rows.some((r) => r.queryText === null);
    const pageRows = hasPageNull ? rows.filter((r) => r.queryText === null) : rows;
    const queryRowsRaw = rows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);

    let totalClicks = 0;
    let totalImpressions = 0;
    let posWeighted = 0;
    const matchedIds = new Set<string>();
    const unmatchedUrls = new Set<string>();

    for (const r of pageRows) {
      totalClicks += r.clicks;
      totalImpressions += r.impressions;
      posWeighted += Number(r.averagePosition) * Math.max(1, r.impressions);
      if (r.sitePageId) matchedIds.add(r.sitePageId);
      else unmatchedUrls.add(r.canonicalUrl);
    }

    const assignedByPageId = buildAssignedKeywordSetMap(sitePages, articleKeywords, pageKeywords);
    const pageById = new Map(
      sitePages.map((p) => [p.id, { title: p.title, pageType: p.pageType, primaryKeyword: p.primaryKeyword }])
    );
    const aggQueries = aggregateQueryRowsForOpportunities(queryRowsRaw);
    const opportunities = computeQueryOpportunities({
      queryRows: aggQueries,
      assignedByPageId,
      pageById
    });

    const uniqueQueries = new Set(queryRowsRaw.map((r) => normalizeKeyword(r.queryText!)));

    return reply.send({
      success: true,
      data: {
        connected: defaultProp.connection.status === 'CONNECTED',
        connectionStatus: defaultProp.connection.status,
        googleAccountEmail: defaultProp.connection.googleAccountEmail,
        propertyId: defaultProp.id,
        propertyUri: defaultProp.propertyUri,
        lastSyncedAt: defaultProp.lastSyncedAt,
        dateStart: dateStart ? dateStart.toISOString().slice(0, 10) : null,
        dateEnd: dateEnd ? dateEnd.toISOString().slice(0, 10) : null,
        kpis: {
          totalClicks,
          totalImpressions,
          avgCtr: totalImpressions > 0 ? totalClicks / totalImpressions : 0,
          avgPosition: totalImpressions > 0 ? Number((posWeighted / totalImpressions).toFixed(1)) : null,
          pagesWithTraffic: pageRows.length,
          matchedInventoryPages: matchedIds.size,
          unmatchedUrlsCount: unmatchedUrls.size,
          totalUniqueQueries: uniqueQueries.size,
          unassignedOpportunitiesCount: opportunities.unassignedOpportunities.length,
          cannibalizedQueriesCount: opportunities.cannibalizationAlerts.length
        }
      }
    });
  });

  server.get('/api/v1/admin/cms/gsc/pages', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { windowDays, search, matchedOnly, pageType, sortBy } = request.query as {
      windowDays?: string;
      search?: string;
      matchedOnly?: string;
      pageType?: string;
      sortBy?: string;
    };
    const defaultProp = await resolveDefaultProperty();
    if (!defaultProp) {
      return reply.send({ success: true, data: { items: [], propertyUri: null } });
    }

    const [{ rows }, sitePages, articleKeywords, pageKeywords] = await Promise.all([
      getLatestWindowRows(defaultProp.id, windowDays ? Number(windowDays) : 28),
      prisma.sitePage.findMany({
        select: {
          id: true,
          urlPath: true,
          canonicalUrl: true,
          title: true,
          pageType: true,
          language: true,
          primaryKeyword: true,
          articleId: true
        }
      }),
      prisma.articleKeyword.findMany({
        include: { keyword: { select: { id: true, keywordText: true } } }
      }),
      prisma.pageKeyword.findMany({
        include: { keyword: { select: { id: true, keywordText: true } } }
      })
    ]);

    const hasPageNull = rows.some((r) => r.queryText === null);
    const pageRows = hasPageNull ? rows.filter((r) => r.queryText === null) : rows;
    const queryRows = rows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);

    const sitePageById = new Map(sitePages.map((p) => [p.id, p]));
    const assignedCountByPage = new Map<string, number>();
    const kwByArticle = new Map<string, Set<string>>();
    for (const ak of articleKeywords) {
      const set = kwByArticle.get(ak.articleId) ?? new Set<string>();
      set.add(ak.keywordId);
      kwByArticle.set(ak.articleId, set);
    }
    const kwByPage = new Map<string, Set<string>>();
    for (const pk of pageKeywords) {
      const set = kwByPage.get(pk.sitePageId) ?? new Set<string>();
      set.add(pk.keywordId);
      kwByPage.set(pk.sitePageId, set);
    }
    for (const p of sitePages) {
      const set = new Set<string>(kwByPage.get(p.id) ?? []);
      if (p.articleId) {
        for (const kid of kwByArticle.get(p.articleId) ?? []) set.add(kid);
      }
      assignedCountByPage.set(p.id, set.size);
    }

    const queriesByUrl = new Map<
      string,
      Array<{ queryText: string; clicks: number; impressions: number; position: number }>
    >();
    for (const qr of queryRows) {
      const key = qr.sitePageId || normalizeGscUrlToPath(qr.canonicalUrl);
      const list = queriesByUrl.get(key) ?? [];
      list.push({
        queryText: qr.queryText!,
        clicks: qr.clicks,
        impressions: qr.impressions,
        position: Number(qr.averagePosition)
      });
      queriesByUrl.set(key, list);
    }

    let items = pageRows.map((r) => {
      const page = r.sitePageId ? sitePageById.get(r.sitePageId) ?? null : null;
      const urlPath = page?.urlPath || normalizeGscUrlToPath(r.canonicalUrl);
      const qList = (queriesByUrl.get(r.sitePageId || urlPath) ?? []).sort(
        (a, b) => b.clicks - a.clicks || b.impressions - a.impressions
      );
      return {
        canonicalUrl: r.canonicalUrl,
        urlPath,
        sitePageId: page?.id ?? null,
        articleId: page?.articleId ?? null,
        title: page?.title ?? null,
        pageType: page?.pageType ?? null,
        language: page?.language ?? null,
        primaryKeyword: page?.primaryKeyword ?? null,
        assignedKeywordsCount: page ? assignedCountByPage.get(page.id) ?? 0 : 0,
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Number(r.ctr),
        averagePosition: Number(r.averagePosition),
        queryCount: qList.length,
        topQuery: qList[0] ?? null,
        inInventory: Boolean(page)
      };
    });

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.urlPath.toLowerCase().includes(q) ||
          (i.title || '').toLowerCase().includes(q) ||
          (i.primaryKeyword || '').toLowerCase().includes(q) ||
          (i.topQuery?.queryText || '').toLowerCase().includes(q)
      );
    }
    if (matchedOnly === 'true') {
      items = items.filter((i) => i.inInventory);
    } else if (matchedOnly === 'false') {
      items = items.filter((i) => !i.inInventory);
    }
    if (pageType && pageType !== 'ALL') {
      items = items.filter((i) => i.pageType === pageType);
    }

    items.sort((a, b) => {
      if (sortBy === 'impressions') return b.impressions - a.impressions;
      if (sortBy === 'position') return a.averagePosition - b.averagePosition;
      if (sortBy === 'ctr') return b.ctr - a.ctr;
      return b.clicks - a.clicks || b.impressions - a.impressions;
    });

    return reply.send({
      success: true,
      data: {
        propertyUri: defaultProp.propertyUri,
        items
      }
    });
  });

  server.get('/api/v1/admin/cms/gsc/pages/:pageId', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { pageId } = request.params as { pageId: string };
    const { windowDays } = request.query as { windowDays?: string };

    const page = await prisma.sitePage.findUnique({
      where: { id: pageId },
      include: {
        pageKeywords: {
          include: {
            keyword: {
              select: {
                id: true,
                keywordText: true,
                normalizedKeyword: true,
                searchVolume: true,
                keywordDifficulty: true,
                searchIntent: true,
                source: true
              }
            }
          }
        }
      }
    });
    if (!page) {
      return reply.code(404).send({ success: false, error: 'Page introuvable.' });
    }

    const articleKeywords = page.articleId
      ? await prisma.articleKeyword.findMany({
          where: { articleId: page.articleId },
          include: {
            keyword: {
              select: {
                id: true,
                keywordText: true,
                normalizedKeyword: true,
                searchVolume: true,
                keywordDifficulty: true,
                searchIntent: true,
                source: true
              }
            }
          }
        })
      : [];

    const defaultProp = await resolveDefaultProperty();
    const gscWindow = defaultProp ? await getLatestWindowRows(defaultProp.id, windowDays ? Number(windowDays) : 28) : null;
    const normPagePath = normalizeGscUrlToPath(page.urlPath).toLowerCase();

    const pageRows = (gscWindow?.rows ?? []).filter(
      (r) => r.sitePageId === page.id || normalizeGscUrlToPath(r.canonicalUrl).toLowerCase() === normPagePath
    );

    const pageTotalRow = pageRows.find((r) => r.queryText === null) ?? null;
    const rawQueryRows = pageRows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);

    const mergedAssignedMap = new Map<
      string,
      {
        keywordId: string;
        keywordText: string;
        normalizedKeyword: string;
        targetType: KeywordTargetType;
        source: string;
        searchVolume: number;
        keywordDifficulty: number;
        searchIntent: string;
      }
    >();

    for (const ak of articleKeywords) {
      mergedAssignedMap.set(ak.keyword.normalizedKeyword, {
        keywordId: ak.keyword.id,
        keywordText: ak.keyword.keywordText,
        normalizedKeyword: ak.keyword.normalizedKeyword,
        targetType: ak.targetType,
        source: ak.keyword.source,
        searchVolume: ak.keyword.searchVolume,
        keywordDifficulty: ak.keyword.keywordDifficulty,
        searchIntent: ak.keyword.searchIntent
      });
    }
    for (const pk of page.pageKeywords) {
      if (!mergedAssignedMap.has(pk.keyword.normalizedKeyword)) {
        mergedAssignedMap.set(pk.keyword.normalizedKeyword, {
          keywordId: pk.keyword.id,
          keywordText: pk.keyword.keywordText,
          normalizedKeyword: pk.keyword.normalizedKeyword,
          targetType: pk.targetType,
          source: pk.source,
          searchVolume: pk.keyword.searchVolume,
          keywordDifficulty: pk.keyword.keywordDifficulty,
          searchIntent: pk.keyword.searchIntent
        });
      }
    }

    const gscByNormQuery = new Map<
      string,
      { queryText: string; clicks: number; impressions: number; ctr: number; averagePosition: number }
    >();
    for (const qr of rawQueryRows) {
      const qt = qr.queryText!.trim();
      const norm = normalizeKeyword(qt);
      const prev = gscByNormQuery.get(norm);
      if (prev) {
        const totImp = prev.impressions + qr.impressions;
        const totClicks = prev.clicks + qr.clicks;
        gscByNormQuery.set(norm, {
          queryText: prev.queryText,
          clicks: totClicks,
          impressions: totImp,
          ctr: totImp > 0 ? totClicks / totImp : 0,
          averagePosition:
            totImp > 0
              ? Number(
                  (
                    (prev.averagePosition * prev.impressions + Number(qr.averagePosition) * qr.impressions) /
                    totImp
                  ).toFixed(1)
                )
              : prev.averagePosition
        });
      } else {
        gscByNormQuery.set(norm, {
          queryText: qt,
          clicks: qr.clicks,
          impressions: qr.impressions,
          ctr: Number(qr.ctr),
          averagePosition: Number(qr.averagePosition)
        });
      }
    }

    const assignedKeywords = Array.from(mergedAssignedMap.values()).map((kw) => ({
      ...kw,
      gsc: gscByNormQuery.get(kw.normalizedKeyword) ?? null
    }));

    const observedQueries = Array.from(gscByNormQuery.entries())
      .map(([norm, metrics]) => {
        const assigned = mergedAssignedMap.get(norm);
        return {
          ...metrics,
          normalizedQuery: norm,
          isAssigned: Boolean(assigned),
          assignedKeywordId: assigned?.keywordId ?? null,
          assignedTargetType: assigned?.targetType ?? null
        };
      })
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    const summary = pageTotalRow
      ? {
          clicks: pageTotalRow.clicks,
          impressions: pageTotalRow.impressions,
          ctr: Number(pageTotalRow.ctr),
          averagePosition: Number(pageTotalRow.averagePosition)
        }
      : {
          clicks: observedQueries.reduce((s, q) => s + q.clicks, 0),
          impressions: observedQueries.reduce((s, q) => s + q.impressions, 0),
          ctr: 0,
          averagePosition: observedQueries.length
            ? Number(
                (
                  observedQueries.reduce((s, q) => s + q.averagePosition * Math.max(1, q.impressions), 0) /
                  Math.max(1, observedQueries.reduce((s, q) => s + q.impressions, 0))
                ).toFixed(1)
              )
            : null
        };

    return reply.send({
      success: true,
      data: {
        page: {
          id: page.id,
          urlPath: page.urlPath,
          canonicalUrl: page.canonicalUrl,
          title: page.title,
          h1: page.h1,
          pageType: page.pageType,
          language: page.language,
          primaryKeyword: page.primaryKeyword,
          articleId: page.articleId
        },
        propertyUri: defaultProp?.propertyUri ?? null,
        summary,
        assignedKeywords,
        observedQueries
      }
    });
  });

  server.get('/api/v1/admin/cms/gsc/queries', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { windowDays, search, unassignedOnly, pageId } = request.query as {
      windowDays?: string;
      search?: string;
      unassignedOnly?: string;
      pageId?: string;
    };
    const defaultProp = await resolveDefaultProperty();
    if (!defaultProp) {
      return reply.send({ success: true, data: { items: [], propertyUri: null } });
    }

    const [{ rows }, sitePages, articleKeywords, pageKeywords, vaultKeywords] = await Promise.all([
      getLatestWindowRows(defaultProp.id, windowDays ? Number(windowDays) : 28),
      prisma.sitePage.findMany({
        select: { id: true, urlPath: true, title: true, pageType: true, articleId: true, primaryKeyword: true }
      }),
      prisma.articleKeyword.findMany({ include: { keyword: { select: { normalizedKeyword: true } } } }),
      prisma.pageKeyword.findMany({ include: { keyword: { select: { normalizedKeyword: true } } } }),
      prisma.keyword.findMany({ select: { id: true, normalizedKeyword: true, searchVolume: true, keywordDifficulty: true } })
    ]);

    const queryRowsRaw = rows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);
    const assignedByPageId = buildAssignedKeywordSetMap(sitePages, articleKeywords, pageKeywords);
    const pageById = new Map(sitePages.map((p) => [p.id, p]));
    const vaultByNorm = new Map(vaultKeywords.map((k) => [k.normalizedKeyword, k]));

    const grouped = new Map<
      string,
      {
        queryText: string;
        normalizedQuery: string;
        clicks: number;
        impressions: number;
        posWeighted: number;
        pages: Array<{
          sitePageId: string | null;
          urlPath: string;
          pageTitle: string | null;
          clicks: number;
          impressions: number;
          position: number;
          isAssigned: boolean;
        }>;
      }
    >();

    for (const r of queryRowsRaw) {
      if (pageId && r.sitePageId !== pageId) continue;
      const qText = r.queryText!.trim();
      const norm = normalizeKeyword(qText);
      const urlPath = (r.sitePageId && pageById.get(r.sitePageId)?.urlPath) || normalizeGscUrlToPath(r.canonicalUrl);
      const assigned = r.sitePageId ? assignedByPageId.get(r.sitePageId)?.has(norm) ?? false : false;

      const cur = grouped.get(norm) ?? {
        queryText: qText,
        normalizedQuery: norm,
        clicks: 0,
        impressions: 0,
        posWeighted: 0,
        pages: []
      };
      cur.clicks += r.clicks;
      cur.impressions += r.impressions;
      cur.posWeighted += Number(r.averagePosition) * Math.max(1, r.impressions);
      cur.pages.push({
        sitePageId: r.sitePageId,
        urlPath,
        pageTitle: r.sitePageId ? pageById.get(r.sitePageId)?.title ?? null : null,
        clicks: r.clicks,
        impressions: r.impressions,
        position: Number(r.averagePosition),
        isAssigned: assigned
      });
      grouped.set(norm, cur);
    }

    let items = Array.from(grouped.values()).map((g) => {
      g.pages.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
      const topPage = g.pages[0] ?? null;
      const vault = vaultByNorm.get(g.normalizedQuery);
      return {
        queryText: g.queryText,
        normalizedQuery: g.normalizedQuery,
        clicks: g.clicks,
        impressions: g.impressions,
        ctr: g.impressions > 0 ? g.clicks / g.impressions : 0,
        averagePosition: Number((g.posWeighted / Math.max(1, g.impressions)).toFixed(1)),
        topPage,
        pageCount: g.pages.length,
        pages: g.pages,
        isAssignedOnTopPage: Boolean(topPage?.isAssigned),
        isAssignedAnywhere: g.pages.some((p) => p.isAssigned),
        vaultKeyword: vault
          ? { id: vault.id, searchVolume: vault.searchVolume, keywordDifficulty: vault.keywordDifficulty }
          : null
      };
    });

    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      items = items.filter(
        (i) => i.queryText.toLowerCase().includes(s) || i.pages.some((p) => p.urlPath.toLowerCase().includes(s))
      );
    }
    if (unassignedOnly === 'true') {
      items = items.filter((i) => !i.isAssignedAnywhere);
    }

    items.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    return reply.send({
      success: true,
      data: {
        propertyUri: defaultProp.propertyUri,
        items
      }
    });
  });

  server.get('/api/v1/admin/cms/gsc/opportunities', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { windowDays } = request.query as { windowDays?: string };
    const defaultProp = await resolveDefaultProperty();
    if (!defaultProp) {
      return reply.send({
        success: true,
        data: {
          propertyUri: null,
          unassignedOpportunities: [],
          cannibalizationAlerts: [],
          untrackedUrls: []
        }
      });
    }

    const [{ rows }, sitePages, articleKeywords, pageKeywords] = await Promise.all([
      getLatestWindowRows(defaultProp.id, windowDays ? Number(windowDays) : 28),
      prisma.sitePage.findMany({
        select: { id: true, urlPath: true, title: true, pageType: true, articleId: true, primaryKeyword: true }
      }),
      prisma.articleKeyword.findMany({ include: { keyword: { select: { normalizedKeyword: true } } } }),
      prisma.pageKeyword.findMany({ include: { keyword: { select: { normalizedKeyword: true } } } })
    ]);

    const assignedByPageId = buildAssignedKeywordSetMap(sitePages, articleKeywords, pageKeywords);
    const pageById = new Map(
      sitePages.map((p) => [p.id, { title: p.title, pageType: p.pageType, primaryKeyword: p.primaryKeyword }])
    );

    const queryRowsRaw = rows.filter((r) => r.queryText !== null && r.queryText.trim().length > 0);
    const aggQueries = aggregateQueryRowsForOpportunities(queryRowsRaw);
    const { unassignedOpportunities, cannibalizationAlerts } = computeQueryOpportunities({
      queryRows: aggQueries,
      assignedByPageId,
      pageById
    });

    const hasPageNull = rows.some((r) => r.queryText === null);
    const pageRows = hasPageNull ? rows.filter((r) => r.queryText === null) : rows;
    const untrackedUrls = pageRows
      .filter((r) => !r.sitePageId)
      .map((r) => ({
        canonicalUrl: r.canonicalUrl,
        urlPath: normalizeGscUrlToPath(r.canonicalUrl),
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: Number(r.ctr),
        averagePosition: Number(r.averagePosition)
      }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    return reply.send({
      success: true,
      data: {
        propertyUri: defaultProp.propertyUri,
        unassignedOpportunities,
        cannibalizationAlerts,
        untrackedUrls
      }
    });
  });

  // 5. Unified Keyword-to-Page Assignment (handles both Articles and Commercial/Static SitePages)
  server.post('/api/v1/admin/pages/:pageId/keywords', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const { pageId } = request.params as { pageId: string };
    const parsed = pageKeywordAssignSchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: parsed.error.issues[0]?.message || 'Données invalides.' });
    }

    try {
      const result = await assignKeywordToPageInternal({
        sitePageId: pageId,
        keywordId: parsed.data.keywordId,
        keywordText: parsed.data.keywordText,
        targetType: parsed.data.targetType ?? 'SECONDARY',
        setAsPrimary: Boolean(parsed.data.setAsPrimary || parsed.data.targetType === 'PRIMARY'),
        source: parsed.data.source || 'GSC',
        language: parsed.data.language,
        country: parsed.data.country
      });
      return reply.send({ success: true, data: result });
    } catch (err) {
      const status = err instanceof GscApiError ? err.status : 500;
      return reply.code(status).send({
        success: false,
        error: err instanceof Error ? err.message : 'Échec de l’assignation du mot-clé à la page.'
      });
    }
  });

  server.delete(
    '/api/v1/admin/pages/:pageId/keywords/:keywordId',
    { preHandler: [requireAdminAuth] },
    async (request, reply) => {
      const { pageId, keywordId } = request.params as { pageId: string; keywordId: string };
      const page = await prisma.sitePage.findUnique({
        where: { id: pageId },
        select: { id: true, articleId: true, primaryKeyword: true }
      });
      if (!page) {
        return reply.code(404).send({ success: false, error: 'Page introuvable.' });
      }

      const kw = await prisma.keyword.findUnique({ where: { id: keywordId }, select: { keywordText: true } });

      await prisma.$transaction(async (tx) => {
        if (page.articleId) {
          await tx.articleKeyword.deleteMany({
            where: { articleId: page.articleId, keywordId }
          });
        }
        await tx.pageKeyword.deleteMany({
          where: { sitePageId: page.id, keywordId }
        });

        if (kw && page.primaryKeyword && page.primaryKeyword.toLowerCase() === kw.keywordText.toLowerCase()) {
          let nextPrimary: string | null = null;
          if (page.articleId) {
            const nextAk = await tx.articleKeyword.findFirst({
              where: { articleId: page.articleId },
              orderBy: { priority: 'asc' },
              include: { keyword: { select: { keywordText: true } } }
            });
            if (nextAk) {
              await tx.articleKeyword.update({ where: { id: nextAk.id }, data: { targetType: 'PRIMARY', priority: 1 } });
              nextPrimary = nextAk.keyword.keywordText;
            }
          } else {
            const nextPk = await tx.pageKeyword.findFirst({
              where: { sitePageId: page.id },
              orderBy: { createdAt: 'asc' },
              include: { keyword: { select: { keywordText: true } } }
            });
            if (nextPk) {
              await tx.pageKeyword.update({ where: { id: nextPk.id }, data: { targetType: 'PRIMARY' } });
              nextPrimary = nextPk.keyword.keywordText;
            }
          }
          await tx.sitePage.update({
            where: { id: page.id },
            data: { primaryKeyword: nextPrimary }
          });
        }
      });

      return reply.send({ success: true });
    }
  );

  server.post('/api/v1/admin/cms/gsc/assign-bulk', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkAssignSchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: parsed.error.issues[0]?.message || 'Données invalides.' });
    }

    const preserveExistingPrimary = parsed.data.preserveExistingPrimary !== false;
    const results = [];

    for (const item of parsed.data.items) {
      const existingPage = await prisma.sitePage.findUnique({
        where: { id: item.sitePageId },
        select: { primaryKeyword: true }
      });
      if (!existingPage) continue;

      const hasPrimary = Boolean(existingPage.primaryKeyword?.trim());
      const wantsPrimary = Boolean(item.setAsPrimary || item.targetType === 'PRIMARY');
      const allowPrimary = wantsPrimary && (!preserveExistingPrimary || !hasPrimary);

      const res = await assignKeywordToPageInternal({
        sitePageId: item.sitePageId,
        keywordText: item.keywordText,
        targetType: allowPrimary ? 'PRIMARY' : item.targetType === 'PRIMARY' ? 'SECONDARY' : item.targetType ?? 'SECONDARY',
        setAsPrimary: allowPrimary,
        source: 'GSC_BULK'
      });
      results.push(res);
    }

    return reply.send({ success: true, data: { assignedCount: results.length, items: results } });
  });
}

function buildAssignedKeywordSetMap(
  sitePages: Array<{ id: string; articleId: string | null; primaryKeyword: string | null }>,
  articleKeywords: Array<{ articleId: string; keyword: { normalizedKeyword: string } }>,
  pageKeywords: Array<{ sitePageId: string; keyword: { normalizedKeyword: string } }>
) {
  const byArticle = new Map<string, Set<string>>();
  for (const ak of articleKeywords) {
    const s = byArticle.get(ak.articleId) ?? new Set<string>();
    s.add(ak.keyword.normalizedKeyword);
    byArticle.set(ak.articleId, s);
  }

  const out = new Map<string, Set<string>>();
  for (const pk of pageKeywords) {
    const s = out.get(pk.sitePageId) ?? new Set<string>();
    s.add(pk.keyword.normalizedKeyword);
    out.set(pk.sitePageId, s);
  }

  for (const page of sitePages) {
    const s = out.get(page.id) ?? new Set<string>();
    if (page.primaryKeyword) {
      s.add(normalizeKeyword(page.primaryKeyword));
    }
    if (page.articleId) {
      for (const norm of byArticle.get(page.articleId) ?? []) {
        s.add(norm);
      }
    }
    out.set(page.id, s);
  }
  return out;
}

function aggregateQueryRowsForOpportunities(
  rows: Array<{
    sitePageId: string | null;
    canonicalUrl: string;
    queryText: string | null;
    clicks: number;
    impressions: number;
    ctr: unknown;
    averagePosition: unknown;
  }>
) {
  const map = new Map<
    string,
    {
      canonicalUrl: string;
      urlPath: string;
      sitePageId: string | null;
      queryText: string;
      clicks: number;
      impressions: number;
      posWeighted: number;
    }
  >();

  for (const r of rows) {
    const qt = String(r.queryText || '').trim();
    if (!qt) continue;
    const norm = normalizeKeyword(qt);
    const urlPath = normalizeGscUrlToPath(r.canonicalUrl);
    const key = `${r.sitePageId || urlPath}::${norm}`;
    const prev = map.get(key);
    if (prev) {
      prev.clicks += r.clicks;
      prev.impressions += r.impressions;
      prev.posWeighted += Number(r.averagePosition) * Math.max(1, r.impressions);
    } else {
      map.set(key, {
        canonicalUrl: r.canonicalUrl,
        urlPath,
        sitePageId: r.sitePageId,
        queryText: qt,
        clicks: r.clicks,
        impressions: r.impressions,
        posWeighted: Number(r.averagePosition) * Math.max(1, r.impressions)
      });
    }
  }

  return Array.from(map.values()).map((v) => ({
    canonicalUrl: v.canonicalUrl,
    urlPath: v.urlPath,
    sitePageId: v.sitePageId,
    queryText: v.queryText,
    clicks: v.clicks,
    impressions: v.impressions,
    ctr: v.impressions > 0 ? v.clicks / v.impressions : 0,
    averagePosition: v.impressions > 0 ? Number((v.posWeighted / v.impressions).toFixed(1)) : 0
  }));
}
