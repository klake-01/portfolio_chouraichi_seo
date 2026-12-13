import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { prisma } from './plugins/db.js';
import { redis } from './plugins/redis.js';
import { authRoutes } from './routes/auth.js';
import { leadRoutes } from './routes/leads.js';
import { auditRoutes } from './routes/audits.js';
import { analyticsRoutes } from './routes/analytics.js';
import { cmsArticleRoutes } from './routes/cmsArticles.js';
import { cmsMediaRoutes } from './routes/cmsMedia.js';
import { cmsKeywordRoutes } from './routes/cmsKeywords.js';
import { cmsAiRoutes } from './routes/cmsAi.js';
import { cmsSeoRoutes } from './routes/cmsSeo.js';
import { publicBlogRoutes } from './routes/publicBlog.js';
import { cmsCtaRoutes } from './routes/cmsCta.js';
import { scheduleSitemapCrawl } from './utils/sitemapCrawler.js';
import { TRUSTED_PROXIES, isAllowedOrigin } from './utils/origins.js';
import { behaviorRoutes, scheduleAnalyticsRetention } from './routes/behavior.js';
import { cmsGscRoutes } from './routes/cmsGsc.js';
import { invoiceRoutes } from './routes/invoices.js';
import { scheduleGscDailySync } from './services/gscSyncService.js';

const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';
// Production must receive its secrets from the environment (DeployOS encrypted variables / .env):
// the built-in fallbacks below are public and only acceptable in development.
if (process.env.NODE_ENV === 'production') {
  const missing = ['JWT_SECRET', 'COOKIE_SECRET', 'DATABASE_URL'].filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`[Server] Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_yc_portfolio_2026_secure';
const COOKIE_SECRET = process.env.COOKIE_SECRET || 'super_secret_cookie_key_yc_portfolio_2026_secure';

const server = Fastify({
  trustProxy: TRUSTED_PROXIES,
  logger: process.env.NODE_ENV === 'development' ? {
    transport: {
      target: 'pino-pretty',
      options: { translateTime: 'HH:MM:ss Z', ignore: 'pid,hostname' }
    }
  } : true
});

async function bootstrap() {
  // 1. Security & CORS
  await server.register(helmet, {
    // Page CSP is set by nginx (deploy/nginx/security-headers.conf) for every HTML response.
    contentSecurityPolicy: false
  });

  await server.register(cors, {
    origin: (origin, cb) => {
      // No Origin header = same-origin navigation, server-to-server or curl: no CORS headers needed.
      // Unknown origins get no Access-Control-Allow-* headers, so browsers block the response.
      cb(null, !origin || isAllowedOrigin(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    exposedHeaders: ['Content-Disposition', 'X-Export-Scope']
  });

  // 2. Cookie & JWT Session Management
  await server.register(cookie, {
    secret: COOKIE_SECRET,
    hook: 'onRequest'
  });

  await server.register(jwt, {
    secret: JWT_SECRET
  });

  // 3. Redis-backed Rate Limiter
  try {
    await redis.connect();
    await server.register(rateLimit, {
      redis,
      max: 600,
      timeWindow: '1 minute'
    });
  } catch (err) {
    console.warn('[Server] Redis offline, falling back to in-memory rate limiting:', (err as Error).message);
    await server.register(rateLimit, {
      max: 600,
      timeWindow: '1 minute'
    });
  }

  // 4. Container Health & Readiness Probes
  server.get('/api/v1/health', async () => {
    return {
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  });

  server.get('/api/v1/ready', async (_req, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'READY', database: 'CONNECTED' };
    } catch (e) {
      reply.status(503);
      return { status: 'NOT_READY', database: 'DISCONNECTED', error: (e as Error).message };
    }
  });

  // 5. Register Domain Routes
  await server.register(authRoutes);
  await server.register(leadRoutes);
  await server.register(auditRoutes);
  await server.register(analyticsRoutes);
  await server.register(cmsArticleRoutes);
  await server.register(cmsMediaRoutes);
  await server.register(cmsKeywordRoutes);
  await server.register(cmsAiRoutes);
  await server.register(cmsSeoRoutes);
  await server.register(publicBlogRoutes);
  await server.register(cmsCtaRoutes);
  await server.register(behaviorRoutes);
  await server.register(cmsGscRoutes);
  await server.register(invoiceRoutes);

  // 6. Graceful Shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      server.log.info(`Received ${signal}, closing server...`);
      await server.close();
      await prisma.$disconnect();
      redis.disconnect();
      process.exit(0);
    });
  }

  // 7. Start listening
  try {
    await server.listen({ port: PORT, host: HOST });
    console.log(`✓ Fastify API server listening on http://${HOST}:${PORT}`);
    // Keep sitemap-pages.xml true to the live site (startup + every 6 h; admin can force a refresh).
    if (process.env.SITEMAP_CRAWL !== 'off') scheduleSitemapCrawl(prisma, (msg) => console.log(`✓ ${msg}`));
    // Privacy: analytics events older than the configured retention are purged daily.
    scheduleAnalyticsRetention((msg) => console.log(`✓ ${msg}`));
    // Google Search Console: refresh default verified property metrics daily when connected.
    scheduleGscDailySync();
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

bootstrap();
