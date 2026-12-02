import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../plugins/db.js';
import { eventCategory, eventKind, isKnownEvent, parseUserAgent, type EventName } from '../utils/behaviorMetrics.js';

const trackSchema = z.object({
  path: z.string().max(255),
  referrer: z.string().max(255).nullable().optional()
});

const text = (max: number) => z.string().max(max);
const eventSchema = z.object({
  name: text(60),
  ts: z.number().int(),
  sessionId: z.string().min(8).max(64),
  visitorId: z.string().min(8).max(64),
  path: z.string().startsWith('/').max(255),
  pageType: text(30).optional(),
  language: text(5).optional(),
  title: text(255).optional(),
  canonical: text(255).optional(),
  source: z.enum(['organic', 'direct', 'referral', 'social', 'campaign', 'email', 'ai']),
  sourceDetail: text(120).optional(),
  landingPage: text(255).optional(),
  utm: z
    .object({ source: text(100).optional(), medium: text(100).optional(), campaign: text(150).optional(), term: text(150).optional(), content: text(150).optional() })
    .optional(),
  viewport: z.number().int().min(0).max(10000).optional(),
  replayUrl: z.string().url().max(500).optional(),
  properties: z
    .record(z.string(), z.union([z.string().max(200), z.number(), z.boolean(), z.null()]))
    .refine((p) => Object.keys(p).length <= 20, 'too many properties')
    .optional()
});
const collectSchema = z.object({
  consent: z.literal(true),
  events: z.array(eventSchema).min(1).max(25)
});

const consentSchema = z.object({
  preferences: z.record(z.string(), z.boolean()),
  version: z.string().max(20).default('1.0.0')
});

function hashIp(ip: string): string {
  const salt = process.env.COOKIE_SECRET || 'fallback_salt_2026';
  return crypto.createHmac('sha256', salt).update(ip).digest('hex');
}

export const analyticsRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // Legacy endpoint: older cached clients sent page views here WITHOUT consent. Accepted and ignored.
  server.post('/api/v1/analytics/track', async (request, reply) => {
    trackSchema.safeParse(request.body);
    return reply.status(204).send();
  });

  // First-party events (consent-gated client side; `consent: true` is required).
  server.post(
    '/api/v1/analytics/collect',
    { config: { rateLimit: { max: 120, timeWindow: '1 minute' } } },
    async (request, reply) => {
      const parsed = collectSchema.safeParse(request.body);
      if (!parsed.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT' } });

      const userAgent = request.headers['user-agent']?.substring(0, 255) || null;
      const ua = parseUserAgent(userAgent, parsed.data.events[0]?.viewport);
      if (ua.isBot) return reply.status(204).send();

      const ipHash = hashIp(request.ip || '127.0.0.1');
      const now = Date.now();
      const rows = parsed.data.events
        .filter((e) => isKnownEvent(e.name) && !e.path.startsWith('/my-admin-portfolio-dashboard'))
        .map((e) => {
          // Client time keeps the order of a batch; clamped so a wrong device clock cannot rewrite history.
          const ts = e.ts > now - 86_400_000 && e.ts < now + 60_000 ? e.ts : now;
          const kind = eventKind(e.name as EventName);
          return {
            path: e.path,
            referrer: null,
            userAgent,
            ipHash,
            createdAt: new Date(ts),
            eventName: e.name,
            category: eventCategory(e.name as EventName),
            sessionId: e.sessionId,
            visitorId: e.visitorId,
            pageType: e.pageType || null,
            language: e.language || null,
            title: e.title || null,
            canonical: e.canonical || null,
            source: e.source,
            sourceDetail: e.sourceDetail || null,
            landingPage: e.landingPage || null,
            utmSource: e.utm?.source || null,
            utmMedium: e.utm?.medium || null,
            utmCampaign: e.utm?.campaign || null,
            device: ua.device,
            browser: ua.browser,
            properties: e.properties ?? undefined,
            isConversion: kind === 'conversion',
            replayUrl: e.replayUrl || null
          };
        });
      if (rows.length) await prisma.pageAnalyticsEvent.createMany({ data: rows });
      return reply.status(204).send();
    }
  );

  // Public Cookie Consent Logging
  server.post(
    '/api/v1/analytics/consent',
    async (request, reply) => {
      const parsed = consentSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({ success: false });
      }

      const clientIp = request.ip || '127.0.0.1';

      await prisma.consentLog.create({
        data: {
          ipHash: hashIp(clientIp),
          consentPreferences: parsed.data.preferences,
          consentVersion: parsed.data.version
        }
      });

      return reply.send({ success: true });
    }
  );

  // Admin: Get Analytics Summary
  server.get('/api/v1/admin/analytics', async (request, reply) => {
    const token = request.cookies.session_token;
    if (!token) {
      return reply.status(401).send({ success: false, error: { code: 'UNAUTHORIZED' } });
    }

    try {
      server.jwt.verify(token);
    } catch {
      return reply.status(401).send({ success: false, error: { code: 'INVALID_TOKEN' } });
    }

    const totalPageViews = await prisma.pageAnalyticsEvent.count();
    const totalLeads = await prisma.clientLead.count({ where: { deletedAt: null } });
    const totalAudits = await prisma.auditInquiry.count({ where: { deletedAt: null } });
    const totalConsents = await prisma.consentLog.count();

    const recentEvents = await prisma.pageAnalyticsEvent.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' }
    });

    return reply.send({
      success: true,
      data: {
        totalPageViews,
        totalLeads,
        totalAudits,
        totalConsents,
        recentEvents
      }
    });
  });
};
