import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { ArticleStatus, SearchIntent } from '@prisma/client';
import { requireAdminAuth, AuthenticatedRequest } from '../middleware/authGuard.js';
import {
  slugifyText,
  calculateWordCountAndReadingTime,
  buildArticleCanonicalUrl,
  buildArticleUrlPath,
  extractTextFromContentJson,
  sanitizeArticleHtml,
  extractMediaIdsFromContentJson
} from '../utils/articleUtils.js';
import { flattenAndUpsertRedirect } from '../utils/redirectChainFlattener.js';

/** Revision history kept per article: only the newest snapshots, so article_versions stays small. */
export const MAX_ARTICLE_VERSIONS = 5;

type VersionTx = Pick<typeof prisma, 'articleVersion'>;

/** Writes a revision snapshot, then drops everything older than the newest MAX_ARTICLE_VERSIONS. */
async function createArticleVersion(tx: VersionTx, args: Parameters<typeof prisma.articleVersion.create>[0]) {
  const created = await tx.articleVersion.create(args);
  const keep = await tx.articleVersion.findMany({
    where: { articleId: created.articleId },
    orderBy: { versionNumber: 'desc' },
    take: MAX_ARTICLE_VERSIONS,
    select: { id: true }
  });
  await tx.articleVersion.deleteMany({
    where: { articleId: created.articleId, id: { notIn: keep.map((v) => v.id) } }
  });
  return created;
}

const createArticleSchema = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().min(2).max(255).optional(),
  language: z.enum(['fr', 'en']).default('fr'),
  translationGroupId: z.string().uuid().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  excerpt: z.string().max(1000).nullable().optional(),
  contentJson: z.any().optional(),
  contentHtml: z.string().optional(),
  searchIntent: z.nativeEnum(SearchIntent).optional(),
  seoTitle: z.string().max(150).nullable().optional(),
  metaDescription: z.string().max(350).nullable().optional(),
  status: z.nativeEnum(ArticleStatus).optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
  featuredImageId: z.string().uuid().nullable().optional()
});

const updateArticleSchema = z.object({
  title: z.string().min(3).max(255).optional(),
  slug: z.string().min(2).max(255).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  excerpt: z.string().max(1000).nullable().optional(),
  contentJson: z.any().optional(),
  contentHtml: z.string().optional(),
  searchIntent: z.nativeEnum(SearchIntent).optional(),
  seoTitle: z.string().max(150).nullable().optional(),
  metaDescription: z.string().max(350).nullable().optional(),
  canonicalUrl: z.string().max(255).nullable().optional(),
  ogTitle: z.string().max(150).nullable().optional(),
  ogDescription: z.string().max(350).nullable().optional(),
  robotsDirective: z.string().max(60).optional(),
  featuredImageId: z.string().uuid().nullable().optional(),
  status: z.nativeEnum(ArticleStatus).optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  changeSummary: z.string().max(255).optional()
});

const createTranslationSchema = z.object({
  targetLanguage: z.enum(['fr', 'en']),
  title: z.string().min(3).max(255),
  slug: z.string().min(2).max(255).optional()
});

const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(120).optional(),
  language: z.enum(['fr', 'en']).default('fr'),
  description: z.string().max(500).nullable().optional(),
  siloPath: z.string().max(255).nullable().optional()
});

const idParamSchema = z.object({ id: z.string().uuid() });
const versionParamSchema = z.object({
  id: z.string().uuid(),
  versionNumber: z.coerce.number().int().min(1)
});
const bulkIdsSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(100) });

const autosaveArticleSchema = z.object({
  baseVersion: z.number().int().min(1),
  title: z.string().min(1).max(255).optional(),
  slug: z.string().min(1).max(255).optional(),
  excerpt: z.string().max(1000).nullable().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  searchIntent: z.nativeEnum(SearchIntent).optional(),
  seoTitle: z.string().max(150).nullable().optional(),
  metaDescription: z.string().max(350).nullable().optional(),
  featuredImageId: z.string().uuid().nullable().optional(),
  robotsDirective: z.enum(['index,follow', 'noindex,follow', 'noindex,nofollow', 'index,nofollow']).optional(),
  contentJson: z.any().optional(),
  contentHtml: z.string().optional(),
  createCheckpoint: z.boolean().optional(),
  changeSummary: z.string().max(255).optional()
});

const DEFAULT_EMPTY_DOC = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [] }]
};

async function ensureUniqueSlug(baseSlug: string, language: string, excludeArticleId?: string): Promise<string> {
  const clean = slugifyText(baseSlug);
  let candidate = clean;
  let suffix = 2;

  while (true) {
    const existing = await prisma.article.findFirst({
      where: {
        slug: candidate,
        language,
        ...(excludeArticleId ? { id: { not: excludeArticleId } } : {})
      },
      select: { id: true }
    });
    if (!existing) return candidate;
    candidate = `${clean}-${suffix}`;
    suffix++;
  }
}

export const cmsArticleRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // -------------------------------------------------------------------------
  // 1. CONTENT OVERVIEW DASHBOARD STATS
  // -------------------------------------------------------------------------
  server.get('/api/v1/admin/cms/overview', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const activeWhere = { deletedAt: null };
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      allActive,
      trashedCount,
      sitePagesCount,
      totalTranslationGroups,
      keywordsCount,
      pendingSuggestionsCount,
      categoriesCount,
      defaultGscProperty
    ] = await Promise.all([
      prisma.article.findMany({
        where: activeWhere,
        orderBy: { updatedAt: 'desc' },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          translationGroup: {
            include: {
              articles: {
                where: { deletedAt: null },
                select: { id: true, language: true, status: true, slug: true }
              }
            }
          }
        }
      }),
      prisma.article.count({ where: { deletedAt: { not: null } } }),
      prisma.sitePage.count(),
      prisma.translationGroup.count(),
      prisma.keyword.count(),
      prisma.aiSuggestion.count({ where: { status: 'PENDING' } }),
      prisma.category.count(),
      prisma.gscProperty.findFirst({
        where: { isDefault: true, connection: { status: { not: 'DISCONNECTED' } } },
        include: { connection: { select: { googleAccountEmail: true, status: true } } }
      })
    ]);

    let gscSummary: {
      connected: boolean;
      propertyUri: string | null;
      googleAccountEmail: string | null;
      lastSyncedAt: Date | null;
      clicks: number;
      impressions: number;
      avgCtr: number;
      avgPosition: number | null;
      matchedPagesCount: number;
    } = {
      connected: false,
      propertyUri: null,
      googleAccountEmail: null,
      lastSyncedAt: null,
      clicks: 0,
      impressions: 0,
      avgCtr: 0,
      avgPosition: null,
      matchedPagesCount: 0
    };

    if (defaultGscProperty) {
      const latestSnap = await prisma.gscPerformance.findFirst({
        where: { propertyId: defaultGscProperty.id, queryText: null },
        orderBy: { dateEnd: 'desc' },
        select: { dateStart: true, dateEnd: true }
      });
      const gscPageRows = latestSnap
        ? await prisma.gscPerformance.findMany({
            where: {
              propertyId: defaultGscProperty.id,
              queryText: null,
              dateStart: latestSnap.dateStart,
              dateEnd: latestSnap.dateEnd
            },
            select: { sitePageId: true, clicks: true, impressions: true, averagePosition: true }
          })
        : [];
      const clicks = gscPageRows.reduce((s, r) => s + r.clicks, 0);
      const impressions = gscPageRows.reduce((s, r) => s + r.impressions, 0);
      const posWeighted = gscPageRows.reduce((s, r) => s + Number(r.averagePosition) * Math.max(1, r.impressions), 0);
      const matchedPagesCount = new Set(gscPageRows.map((r) => r.sitePageId).filter(Boolean)).size;
      gscSummary = {
        connected: defaultGscProperty.connection.status === 'CONNECTED',
        propertyUri: defaultGscProperty.propertyUri,
        googleAccountEmail: defaultGscProperty.connection.googleAccountEmail,
        lastSyncedAt: defaultGscProperty.lastSyncedAt,
        clicks,
        impressions,
        avgCtr: impressions > 0 ? clicks / impressions : 0,
        avgPosition: impressions > 0 ? Number((posWeighted / impressions).toFixed(1)) : null,
        matchedPagesCount
      };
    }

    const publishedArticles = allActive.filter((a) => a.status === ArticleStatus.PUBLISHED);
    const draftArticles = allActive.filter(
      (a) => a.status === ArticleStatus.DRAFT || a.status === ArticleStatus.IDEA
    );
    const reviewArticles = allActive.filter(
      (a) => a.status === ArticleStatus.AI_REVIEW || a.status === ArticleStatus.EDITORIAL_REVIEW
    );
    const needsSeoOptimization = allActive.filter((a) => a.technicalSeoScore < 75);
    const recentlyUpdated = allActive.filter((a) => a.updatedAt >= sevenDaysAgo);
    const upcomingScheduled = allActive
      .filter((a) => a.status === ArticleStatus.SCHEDULED)
      .sort((a, b) => (a.scheduledAt?.getTime() || 0) - (b.scheduledAt?.getTime() || 0))
      .slice(0, 5);

    const averageSeoScore =
      allActive.length > 0
        ? Math.round(
            allActive.reduce((sum, a) => sum + a.technicalSeoScore, 0) / allActive.length
          )
        : 0;

    // Bilingual group coverage
    const groupMap = new Map<string, Set<string>>();
    for (const a of allActive) {
      if (!groupMap.has(a.translationGroupId)) {
        groupMap.set(a.translationGroupId, new Set());
      }
      groupMap.get(a.translationGroupId)!.add(a.language);
    }
    let fullyPairedGroups = 0;
    for (const langs of groupMap.values()) {
      if (langs.has('fr') && langs.has('en')) fullyPairedGroups++;
    }

    const seoHealthBands = {
      excellent: allActive.filter((a) => a.technicalSeoScore >= 85).length,
      good: allActive.filter((a) => a.technicalSeoScore >= 70 && a.technicalSeoScore < 85).length,
      needsWork: allActive.filter((a) => a.technicalSeoScore >= 40 && a.technicalSeoScore < 70).length,
      critical: allActive.filter((a) => a.technicalSeoScore < 40).length
    };

    return reply.send({
      success: true,
      data: {
        metrics: {
          totalArticles: allActive.length,
          publishedCount: publishedArticles.length,
          draftCount: draftArticles.length,
          awaitingReviewCount: reviewArticles.length,
          needsOptimizationCount: needsSeoOptimization.length,
          averageSeoScore,
          recentlyUpdatedCount: recentlyUpdated.length,
          scheduledCount: upcomingScheduled.length,
          trashedCount,
          sitePagesCount,
          keywordsCount,
          pendingSuggestionsCount,
          categoriesCount,
          totalTranslationGroups: groupMap.size || totalTranslationGroups,
          fullyPairedBilingualGroups: fullyPairedGroups
        },
        seoHealthBands,
        gscSummary,
        upcomingScheduled: upcomingScheduled.map((a) => ({
          id: a.id,
          title: a.title,
          slug: a.slug,
          language: a.language,
          scheduledAt: a.scheduledAt
        })),
        recentArticles: allActive.slice(0, 6).map((a) => ({
          id: a.id,
          title: a.title,
          slug: a.slug,
          language: a.language,
          status: a.status,
          technicalSeoScore: a.technicalSeoScore,
          wordCount: a.wordCount,
          updatedAt: a.updatedAt,
          category: a.category,
          siblings: a.translationGroup?.articles || []
        }))
      }
    });
  });

  // -------------------------------------------------------------------------
  // 2. CATEGORIES & TAGS MANAGEMENT
  // -------------------------------------------------------------------------
  server.get('/api/v1/admin/categories', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ language: 'asc' }, { name: 'asc' }],
      include: {
        _count: {
          select: { articles: { where: { deletedAt: null } } }
        }
      }
    });
    return reply.send({ success: true, data: categories });
  });

  server.post('/api/v1/admin/categories', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = createCategorySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const { name, language, description, siloPath } = parsed.data;
    const slug = slugifyText(parsed.data.slug || name);

    const existing = await prisma.category.findUnique({
      where: { slug_language: { slug, language } }
    });
    if (existing) {
      return reply.status(409).send({
        success: false,
        error: { code: 'CATEGORY_EXISTS', message: `Une catégorie avec le slug "${slug}" existe déjà en ${language}.` }
      });
    }

    const created = await prisma.category.create({
      data: {
        name,
        slug,
        language,
        description: description || null,
        siloPath: siloPath || null
      }
    });

    return reply.status(201).send({ success: true, data: created });
  });

  server.delete('/api/v1/admin/categories/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    await prisma.category.delete({ where: { id: paramParsed.data.id } });
    return reply.send({ success: true, data: { deletedId: paramParsed.data.id } });
  });

  server.get('/api/v1/admin/tags', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const tags = await prisma.tag.findMany({
      orderBy: [{ language: 'asc' }, { name: 'asc' }]
    });
    return reply.send({ success: true, data: tags });
  });

  server.post('/api/v1/admin/tags', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const schema = z.object({
      name: z.string().min(2).max(80),
      language: z.enum(['fr', 'en']).default('fr')
    });
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT' } });
    }

    const slug = slugifyText(parsed.data.name);
    const tag = await prisma.tag.upsert({
      where: { slug_language: { slug, language: parsed.data.language } },
      update: { name: parsed.data.name },
      create: { name: parsed.data.name, slug, language: parsed.data.language }
    });

    return reply.status(201).send({ success: true, data: tag });
  });

  // -------------------------------------------------------------------------
  // 3. ARTICLE CRUD, BILINGUAL TRANSLATION GROUPS & SOFT-DELETE / PURGE
  // -------------------------------------------------------------------------
  server.get('/api/v1/admin/articles', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const articles = await prisma.article.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        category: true,
        author: { select: { id: true, fullName: true, email: true } },
        tags: { include: { tag: true } },
        translationGroup: {
          include: {
            articles: {
              where: { deletedAt: null },
              select: { id: true, language: true, slug: true, title: true, status: true }
            }
          }
        },
        keywords: {
          where: { targetType: 'PRIMARY' },
          include: { keyword: true }
        }
      }
    });

    return reply.send({ success: true, data: articles });
  });

  server.get('/api/v1/admin/articles/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const article = await prisma.article.findUnique({
      where: { id: paramParsed.data.id },
      include: {
        category: true,
        author: { select: { id: true, fullName: true, email: true } },
        tags: { include: { tag: true } },
        translationGroup: {
          include: {
            articles: {
              where: { deletedAt: null },
              select: { id: true, language: true, slug: true, title: true, status: true }
            }
          }
        },
        media: { include: { media: true } },
        featuredImage: true,
        keywords: { include: { keyword: true }, orderBy: { priority: 'asc' } },
        versions: { orderBy: { versionNumber: 'desc' }, take: 50 }
      }
    });

    if (!article) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    return reply.send({ success: true, data: article });
  });

  server.post('/api/v1/admin/articles', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const adminUser = (request as AuthenticatedRequest).adminUser!;
    const parsed = createArticleSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const data = parsed.data;
    const finalSlug = await ensureUniqueSlug(data.slug || data.title, data.language);
    const contentJson = data.contentJson || DEFAULT_EMPTY_DOC;
    const rawContentHtml = data.contentHtml || '<p></p>';
    const contentHtml = sanitizeArticleHtml(rawContentHtml) || '<p></p>';
    const textSource = contentHtml !== '<p></p>' ? contentHtml : extractTextFromContentJson(contentJson);
    const { wordCount, readingTimeMinutes } = calculateWordCountAndReadingTime(textSource);
    const canonicalUrl = buildArticleCanonicalUrl(finalSlug, data.language);
    const status = data.status || ArticleStatus.DRAFT;

    const created = await prisma.$transaction(async (tx) => {
      let groupId = data.translationGroupId;
      if (!groupId) {
        const group = await tx.translationGroup.create({
          data: { groupKey: finalSlug }
        });
        groupId = group.id;
      }

      const article = await tx.article.create({
        data: {
          translationGroupId: groupId,
          language: data.language,
          title: data.title,
          slug: finalSlug,
          excerpt: data.excerpt || null,
          contentJson,
          contentHtml,
          wordCount,
          readingTimeMinutes,
          categoryId: data.categoryId || null,
          featuredImageId: data.featuredImageId || null,
          authorId: adminUser.id,
          searchIntent: data.searchIntent || SearchIntent.INFORMATIONAL,
          seoTitle: data.seoTitle || data.title.substring(0, 140),
          metaDescription: data.metaDescription || data.excerpt?.substring(0, 340) || null,
          canonicalUrl,
          status,
          scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
          publishedAt: status === ArticleStatus.PUBLISHED ? new Date() : null,
          versionNumber: 1,
          ...(data.tagIds && data.tagIds.length > 0
            ? { tags: { create: data.tagIds.map((tagId) => ({ tagId })) } }
            : {})
        },
        include: {
          category: true,
          translationGroup: { include: { articles: true } }
        }
      });

      await createArticleVersion(tx, {
        data: {
          articleId: article.id,
          versionNumber: 1,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          contentJson: article.contentJson as any,
          contentHtml: article.contentHtml,
          seoTitle: article.seoTitle,
          metaDescription: article.metaDescription,
          changeSummary: 'Création initiale',
          createdById: adminUser.id
        }
      });

      await tx.publishingLog.create({
        data: {
          articleId: article.id,
          action: 'CREATED',
          newSlug: article.slug,
          versionNumber: 1,
          performedById: adminUser.id,
          notes: `Article créé en ${data.language.toUpperCase()}`
        }
      });

      if (status === ArticleStatus.PUBLISHED) {
        const urlPath = buildArticleUrlPath(article.slug, article.language);
        await tx.sitePage.upsert({
          where: { urlPath },
          update: {
            canonicalUrl,
            title: article.seoTitle || article.title,
            h1: article.title,
            articleId: article.id,
            pageType: 'BLOG_ARTICLE',
            language: article.language
          },
          create: {
            urlPath,
            canonicalUrl,
            language: article.language,
            pageType: 'BLOG_ARTICLE',
            title: article.seoTitle || article.title,
            h1: article.title,
            articleId: article.id
          }
        });
      }

      return article;
    });

    return reply.status(201).send({ success: true, data: created });
  });

  // Create linked opposite-language translation inside same TranslationGroup
  server.post(
    '/api/v1/admin/articles/:id/create-translation',
    { preHandler: [requireAdminAuth] },
    async (request, reply) => {
      const adminUser = (request as AuthenticatedRequest).adminUser!;
      const paramParsed = idParamSchema.safeParse(request.params);
      if (!paramParsed.success) {
        return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
      }

      const parsed = createTranslationSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
        });
      }

      const source = await prisma.article.findUnique({
        where: { id: paramParsed.data.id },
        include: { translationGroup: { include: { articles: true } } }
      });

      if (!source) {
        return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
      }

      const existingTarget = source.translationGroup.articles.find(
        (a) => a.language === parsed.data.targetLanguage && !a.deletedAt
      );
      if (existingTarget) {
        return reply.status(409).send({
          success: false,
          error: {
            code: 'SIBLING_ALREADY_EXISTS',
            message: `Une traduction ${parsed.data.targetLanguage.toUpperCase()} existe déjà dans ce groupe.`,
            siblingId: existingTarget.id
          }
        });
      }

      const slug = await ensureUniqueSlug(
        parsed.data.slug || parsed.data.title,
        parsed.data.targetLanguage
      );
      const canonicalUrl = buildArticleCanonicalUrl(slug, parsed.data.targetLanguage);

      const createdSibling = await prisma.$transaction(async (tx) => {
        const sibling = await tx.article.create({
          data: {
            translationGroupId: source.translationGroupId,
            language: parsed.data.targetLanguage,
            title: parsed.data.title,
            slug,
            contentJson: DEFAULT_EMPTY_DOC,
            contentHtml: '<p></p>',
            authorId: adminUser.id,
            searchIntent: source.searchIntent,
            seoTitle: parsed.data.title.substring(0, 140),
            canonicalUrl,
            status: ArticleStatus.DRAFT,
            versionNumber: 1
          },
          include: {
            category: true,
            translationGroup: {
              include: {
                articles: {
                  where: { deletedAt: null },
                  select: { id: true, language: true, slug: true, title: true, status: true }
                }
              }
            }
          }
        });

        await createArticleVersion(tx, {
          data: {
            articleId: sibling.id,
            versionNumber: 1,
            title: sibling.title,
            slug: sibling.slug,
            contentJson: sibling.contentJson as any,
            contentHtml: sibling.contentHtml,
            seoTitle: sibling.seoTitle,
            changeSummary: `Création traduction liée (${source.language.toUpperCase()} -> ${parsed.data.targetLanguage.toUpperCase()})`,
            createdById: adminUser.id
          }
        });

        return sibling;
      });

      return reply.status(201).send({ success: true, data: createdSibling });
    }
  );

  // Update article metadata, content, or status (+ HTTP 301 redirect chain flattening if published slug changed)
  server.put('/api/v1/admin/articles/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const adminUser = (request as AuthenticatedRequest).adminUser!;
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const parsed = updateArticleSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const existing = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const data = parsed.data;
    if (data.featuredImageId) {
      const media = await prisma.mediaAsset.findUnique({ where: { id: data.featuredImageId }, select: { id: true } });
      if (!media) {
        return reply.status(400).send({ success: false, error: { code: 'MEDIA_NOT_FOUND', message: 'Image à la une introuvable dans la médiathèque.' } });
      }
    }

    const nextSlug = data.slug
      ? await ensureUniqueSlug(data.slug, existing.language, existing.id)
      : existing.slug;
    const slugChanged = nextSlug !== existing.slug;

    const rawNextHtml = data.contentHtml ?? existing.contentHtml;
    const nextHtml = sanitizeArticleHtml(rawNextHtml) || '<p></p>';
    const nextJson = data.contentJson ?? existing.contentJson;
    const textSource = nextHtml || extractTextFromContentJson(nextJson);
    const { wordCount, readingTimeMinutes } = calculateWordCountAndReadingTime(textSource);

    const nextStatus = data.status ?? existing.status;
    const nextCanonical =
      data.canonicalUrl ||
      (slugChanged ? buildArticleCanonicalUrl(nextSlug, existing.language) : existing.canonicalUrl);

    const updated = await prisma.$transaction(async (tx) => {
      const nextVersion = existing.versionNumber + 1;
      const article = await tx.article.update({
        where: { id: existing.id },
        data: {
          title: data.title ?? existing.title,
          slug: nextSlug,
          categoryId: data.categoryId !== undefined ? data.categoryId : existing.categoryId,
          excerpt: data.excerpt !== undefined ? data.excerpt : existing.excerpt,
          contentJson: nextJson as any,
          contentHtml: nextHtml,
          wordCount,
          readingTimeMinutes,
          searchIntent: data.searchIntent ?? existing.searchIntent,
          seoTitle: data.seoTitle !== undefined ? data.seoTitle : existing.seoTitle,
          metaDescription: data.metaDescription !== undefined ? data.metaDescription : existing.metaDescription,
          canonicalUrl: nextCanonical,
          ogTitle: data.ogTitle !== undefined ? data.ogTitle : existing.ogTitle,
          ogDescription: data.ogDescription !== undefined ? data.ogDescription : existing.ogDescription,
          robotsDirective: data.robotsDirective ?? existing.robotsDirective,
          featuredImageId: data.featuredImageId !== undefined ? data.featuredImageId : existing.featuredImageId,
          status: nextStatus,
          scheduledAt:
            data.scheduledAt !== undefined
              ? data.scheduledAt
                ? new Date(data.scheduledAt)
                : null
              : existing.scheduledAt,
          publishedAt:
            nextStatus === ArticleStatus.PUBLISHED && !existing.publishedAt
              ? new Date()
              : existing.publishedAt,
          versionNumber: nextVersion
        },
        include: {
          category: true,
          translationGroup: {
            include: {
              articles: {
                where: { deletedAt: null },
                select: { id: true, language: true, slug: true, title: true, status: true }
              }
            }
          }
        }
      });

      await createArticleVersion(tx, {
        data: {
          articleId: article.id,
          versionNumber: nextVersion,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          contentJson: article.contentJson as any,
          contentHtml: article.contentHtml,
          seoTitle: article.seoTitle,
          metaDescription: article.metaDescription,
          changeSummary: data.changeSummary || 'Mise à jour',
          createdById: adminUser.id
        }
      });

      // Handle published slug rename with HTTP 301 redirect chain flattening
      if (slugChanged && (existing.status === ArticleStatus.PUBLISHED || nextStatus === ArticleStatus.PUBLISHED)) {
        const oldPath = buildArticleUrlPath(existing.slug, existing.language);
        const newPath = buildArticleUrlPath(nextSlug, existing.language);

        // Flatten redirect chains and record 301 rule
        await flattenAndUpsertRedirect(tx, oldPath, newPath, article.id);

        await tx.publishingLog.create({
          data: {
            articleId: article.id,
            action: 'SLUG_REDIRECT_CREATED',
            previousSlug: existing.slug,
            newSlug: nextSlug,
            versionNumber: nextVersion,
            performedById: adminUser.id,
            notes: `301 Redirect: ${oldPath} -> ${newPath}`
          }
        });
      }

      if (nextStatus === ArticleStatus.PUBLISHED) {
        const urlPath = buildArticleUrlPath(article.slug, article.language);
        await tx.sitePage.upsert({
          where: { articleId: article.id },
          update: {
            urlPath,
            canonicalUrl: buildArticleCanonicalUrl(article.slug, article.language), // the page record is the article's own URL
            title: article.seoTitle || article.title,
            h1: article.title,
            language: article.language
          },
          create: {
            urlPath,
            canonicalUrl: buildArticleCanonicalUrl(article.slug, article.language), // the page record is the article's own URL
            language: article.language,
            pageType: 'BLOG_ARTICLE',
            title: article.seoTitle || article.title,
            h1: article.title,
            articleId: article.id
          }
        });
      }

      return article;
    });

    return reply.send({ success: true, data: updated });
  });

  // Duplicate article as new DRAFT
  server.post('/api/v1/admin/articles/:id/duplicate', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const adminUser = (request as AuthenticatedRequest).adminUser!;
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const source = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
    if (!source) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const copyTitle = `${source.title} (Copie)`;
    const copySlug = await ensureUniqueSlug(`${source.slug}-copie`, source.language);
    const canonicalUrl = buildArticleCanonicalUrl(copySlug, source.language);

    const duplicated = await prisma.$transaction(async (tx) => {
      const group = await tx.translationGroup.create({ data: { groupKey: copySlug } });

      const clone = await tx.article.create({
        data: {
          translationGroupId: group.id,
          language: source.language,
          title: copyTitle,
          slug: copySlug,
          excerpt: source.excerpt,
          contentJson: source.contentJson as any,
          contentHtml: source.contentHtml,
          wordCount: source.wordCount,
          readingTimeMinutes: source.readingTimeMinutes,
          categoryId: source.categoryId,
          authorId: adminUser.id,
          searchIntent: source.searchIntent,
          seoTitle: source.seoTitle,
          metaDescription: source.metaDescription,
          canonicalUrl,
          status: ArticleStatus.DRAFT,
          versionNumber: 1
        },
        include: {
          category: true,
          translationGroup: {
            include: {
              articles: {
                where: { deletedAt: null },
                select: { id: true, language: true, slug: true, title: true, status: true }
              }
            }
          }
        }
      });

      await createArticleVersion(tx, {
        data: {
          articleId: clone.id,
          versionNumber: 1,
          title: clone.title,
          slug: clone.slug,
          contentJson: clone.contentJson as any,
          contentHtml: clone.contentHtml,
          changeSummary: `Dupliqué depuis ${source.slug}`,
          createdById: adminUser.id
        }
      });

      return clone;
    });

    return reply.status(201).send({ success: true, data: duplicated });
  });

  // Soft-delete single article
  server.delete('/api/v1/admin/articles/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const updated = await prisma.article.update({
      where: { id: existing.id },
      data: {
        deletedAt: new Date(),
        status: existing.status === ArticleStatus.PUBLISHED ? ArticleStatus.ARCHIVED : existing.status
      }
    });

    return reply.send({ success: true, data: updated });
  });

  // Bulk soft-delete articles
  server.post('/api/v1/admin/articles/bulk-trash', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT' } });
    }

    const result = await prisma.$transaction((tx) =>
      tx.article.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: new Date() }
      })
    );

    return reply.send({ success: true, data: { updatedCount: result.count } });
  });

  // Restore soft-deleted articles
  server.post('/api/v1/admin/articles/restore', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT' } });
    }

    const result = await prisma.$transaction((tx) =>
      tx.article.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { deletedAt: null }
      })
    );

    return reply.send({ success: true, data: { restoredCount: result.count } });
  });

  // Permanent purge single article (preserves shared keywords, media_assets, categories)
  server.delete('/api/v1/admin/articles/:id/purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    // Redirects leading to a permanently deleted article would end on a 404: remove them too.
    await prisma.$transaction([
      prisma.urlRedirect.deleteMany({ where: { OR: [{ articleId: existing.id }, { targetPath: buildArticleUrlPath(existing.slug, existing.language) }] } }),
      prisma.article.delete({ where: { id: existing.id } })
    ]);
    return reply.send({ success: true, data: { purgedId: existing.id } });
  });

  // Bulk permanent purge articles inside atomic transaction
  server.post('/api/v1/admin/articles/bulk-purge', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const parsed = bulkIdsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_INPUT' } });
    }

    const doomed = await prisma.article.findMany({ where: { id: { in: parsed.data.ids } }, select: { id: true, slug: true, language: true } });
    const result = await prisma.$transaction(async (tx) => {
      await tx.urlRedirect.deleteMany({
        where: { OR: [{ articleId: { in: doomed.map((a) => a.id) } }, { targetPath: { in: doomed.map((a) => buildArticleUrlPath(a.slug, a.language)) } }] }
      });
      return tx.article.deleteMany({ where: { id: { in: parsed.data.ids } } });
    });

    return reply.send({ success: true, data: { purgedCount: result.count } });
  });

  // --- PHASE 2: CTA Templates, Debounced Autosave (Optimistic Concurrency + XSS Sanitization) & Non-Destructive Revisions ---

  // CTA templates: see routes/cmsCta.ts

  server.put('/api/v1/admin/articles/:id/autosave', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const adminUser = (request as AuthenticatedRequest).adminUser!;
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const parsed = autosaveArticleSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const existing = await prisma.article.findUnique({
      where: { id: paramParsed.data.id },
      include: {
        versions: { orderBy: { versionNumber: 'desc' }, take: 1 }
      }
    });

    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const data = parsed.data;
    if (data.featuredImageId) {
      const media = await prisma.mediaAsset.findUnique({ where: { id: data.featuredImageId }, select: { id: true } });
      if (!media) {
        return reply.status(400).send({ success: false, error: { code: 'MEDIA_NOT_FOUND', message: 'Image à la une introuvable dans la médiathèque.' } });
      }
    }

    if (data.baseVersion !== existing.versionNumber) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'VERSION_CONFLICT',
          message: `Conflit d'édition détecté : la version serveur est v${existing.versionNumber} alors que votre brouillon est basé sur v${data.baseVersion}.`,
          serverVersion: existing.versionNumber,
          serverArticle: existing
        }
      });
    }

    const nextSlug = data.slug
      ? await ensureUniqueSlug(data.slug, existing.language, existing.id)
      : existing.slug;
    const slugChanged = nextSlug !== existing.slug;
    const titleChanged = data.title !== undefined && data.title.trim() !== existing.title;

    const rawNextHtml = data.contentHtml ?? existing.contentHtml;
    const nextHtml = sanitizeArticleHtml(rawNextHtml) || '<p></p>';
    const nextJson = data.contentJson ?? existing.contentJson;
    const textSource = nextHtml !== '<p></p>' ? nextHtml : extractTextFromContentJson(nextJson);
    const { wordCount, readingTimeMinutes } = calculateWordCountAndReadingTime(textSource);

    const latestVersion = existing.versions[0];
    const elapsedMs = latestVersion ? Date.now() - latestVersion.createdAt.getTime() : Number.MAX_SAFE_INTEGER;
    const shouldCreateCheckpoint = Boolean(
      data.createCheckpoint ||
      !latestVersion ||
      elapsedMs >= 5 * 60 * 1000 ||
      Math.abs(wordCount - existing.wordCount) >= 30 ||
      titleChanged ||
      slugChanged
    );

    const nextVersion = existing.versionNumber + 1;
    const inlineMediaIds = extractMediaIdsFromContentJson(nextJson);

    const result = await prisma.$transaction(async (tx) => {
      const updatedArticle = await tx.article.update({
        where: { id: existing.id },
        data: {
          title: data.title !== undefined ? data.title.trim() : existing.title,
          slug: nextSlug,
          excerpt: data.excerpt !== undefined ? data.excerpt : existing.excerpt,
          categoryId: data.categoryId !== undefined ? data.categoryId : existing.categoryId,
          searchIntent: data.searchIntent ?? existing.searchIntent,
          seoTitle: data.seoTitle !== undefined ? data.seoTitle : existing.seoTitle,
          metaDescription: data.metaDescription !== undefined ? data.metaDescription : existing.metaDescription,
          featuredImageId: data.featuredImageId !== undefined ? data.featuredImageId : existing.featuredImageId,
          robotsDirective: data.robotsDirective ?? existing.robotsDirective,
          contentJson: nextJson as any,
          contentHtml: nextHtml,
          wordCount,
          readingTimeMinutes,
          versionNumber: nextVersion
        },
        include: {
          category: true,
          translationGroup: {
            include: {
              articles: {
                where: { deletedAt: null },
                select: { id: true, language: true, slug: true, title: true, status: true }
              }
            }
          },
          media: { include: { media: true } },
          featuredImage: true,
          versions: { orderBy: { versionNumber: 'desc' }, take: 50 }
        }
      });

      let checkpointCreated = false;
      if (shouldCreateCheckpoint) {
        await createArticleVersion(tx, {
          data: {
            articleId: existing.id,
            versionNumber: nextVersion,
            title: updatedArticle.title,
            slug: updatedArticle.slug,
            excerpt: updatedArticle.excerpt,
            contentJson: updatedArticle.contentJson as any,
            contentHtml: updatedArticle.contentHtml,
            seoTitle: updatedArticle.seoTitle,
            metaDescription: updatedArticle.metaDescription,
            changeSummary: data.changeSummary || (data.createCheckpoint ? 'Enregistrement manuel' : 'Sauvegarde automatique'),
            createdById: adminUser.id
          }
        });
        checkpointCreated = true;
      }

      if (data.contentJson !== undefined) {
        const validAssets =
          inlineMediaIds.length > 0
            ? await tx.mediaAsset.findMany({ where: { id: { in: inlineMediaIds } }, select: { id: true } })
            : [];
        const validIds = validAssets.map((m) => m.id);

        await tx.articleMedia.deleteMany({
          where: {
            articleId: existing.id,
            usageRole: 'INLINE',
            ...(validIds.length > 0 ? { mediaId: { notIn: validIds } } : {})
          }
        });

        for (const mediaId of validIds) {
          await tx.articleMedia.upsert({
            where: {
              articleId_mediaId_usageRole: {
                articleId: existing.id,
                mediaId,
                usageRole: 'INLINE'
              }
            },
            update: {},
            create: {
              articleId: existing.id,
              mediaId,
              usageRole: 'INLINE'
            }
          });
        }
      }

      const freshArticle = await tx.article.findUniqueOrThrow({
        where: { id: existing.id },
        include: {
          category: true,
          translationGroup: {
            include: {
              articles: {
                where: { deletedAt: null },
                select: { id: true, language: true, slug: true, title: true, status: true }
              }
            }
          },
          media: { include: { media: true } },
          featuredImage: true,
          keywords: { include: { keyword: true }, orderBy: { priority: 'asc' } },
          versions: { orderBy: { versionNumber: 'desc' }, take: 50 }
        }
      });

      return { article: freshArticle, checkpointCreated };
    });

    return reply.send({
      success: true,
      data: {
        versionNumber: result.article.versionNumber,
        updatedAt: result.article.updatedAt,
        wordCount: result.article.wordCount,
        readingTimeMinutes: result.article.readingTimeMinutes,
        technicalSeoScore: result.article.technicalSeoScore,
        checkpointCreated: result.checkpointCreated,
        article: result.article
      }
    });
  });

  server.get('/api/v1/admin/articles/:id/versions', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const versions = await prisma.articleVersion.findMany({
      where: { articleId: paramParsed.data.id },
      include: { createdBy: { select: { id: true, fullName: true } } },
      orderBy: { versionNumber: 'desc' }
    });

    return reply.send({ success: true, data: versions });
  });

  // Non-destructive revision restoration: saves current state as N+1 backup, restores target as N+2
  server.post(
    '/api/v1/admin/articles/:id/versions/:versionNumber/restore',
    { preHandler: [requireAdminAuth] },
    async (request, reply) => {
      const adminUser = (request as AuthenticatedRequest).adminUser!;
      const paramParsed = versionParamSchema.safeParse(request.params);
      if (!paramParsed.success) {
        return reply.status(400).send({ success: false, error: { code: 'INVALID_PARAMS' } });
      }

      const existing = await prisma.article.findUnique({ where: { id: paramParsed.data.id } });
      if (!existing) {
        return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
      }

      const targetVersion = await prisma.articleVersion.findUnique({
        where: {
          articleId_versionNumber: {
            articleId: existing.id,
            versionNumber: paramParsed.data.versionNumber
          }
        }
      });

      if (!targetVersion) {
        return reply.status(404).send({
          success: false,
          error: { code: 'VERSION_NOT_FOUND', message: 'Révision cible introuvable.' }
        });
      }

      const safeSlug = await ensureUniqueSlug(targetVersion.slug, existing.language, existing.id);
      const safeHtml = sanitizeArticleHtml(targetVersion.contentHtml) || '<p></p>';
      const textSource = safeHtml !== '<p></p>' ? safeHtml : extractTextFromContentJson(targetVersion.contentJson);
      const { wordCount, readingTimeMinutes } = calculateWordCountAndReadingTime(textSource);

      const backupVersionNumber = existing.versionNumber + 1;
      const restoredVersionNumber = existing.versionNumber + 2;

      const restored = await prisma.$transaction(async (tx) => {
        // 1. Preserve current state cleanly as backup N+1
        await createArticleVersion(tx, {
          data: {
            articleId: existing.id,
            versionNumber: backupVersionNumber,
            title: existing.title,
            slug: existing.slug,
            excerpt: existing.excerpt,
            contentJson: existing.contentJson as any,
            contentHtml: existing.contentHtml,
            seoTitle: existing.seoTitle,
            metaDescription: existing.metaDescription,
            changeSummary: `Sauvegarde automatique avant restauration de v${targetVersion.versionNumber}`,
            createdById: adminUser.id
          }
        });

        // 2. Apply target snapshot as version N+2
        const article = await tx.article.update({
          where: { id: existing.id },
          data: {
            title: targetVersion.title,
            slug: safeSlug,
            excerpt: targetVersion.excerpt,
            contentJson: targetVersion.contentJson as any,
            contentHtml: safeHtml,
            seoTitle: targetVersion.seoTitle,
            metaDescription: targetVersion.metaDescription,
            wordCount,
            readingTimeMinutes,
            versionNumber: restoredVersionNumber
          },
          include: {
            category: true,
            translationGroup: {
              include: {
                articles: {
                  where: { deletedAt: null },
                  select: { id: true, language: true, slug: true, title: true, status: true }
                }
              }
            },
            media: { include: { media: true } },
            featuredImage: true,
            keywords: { include: { keyword: true }, orderBy: { priority: 'asc' } },
            versions: { orderBy: { versionNumber: 'desc' }, take: 50 }
          }
        });

        await createArticleVersion(tx, {
          data: {
            articleId: existing.id,
            versionNumber: restoredVersionNumber,
            title: article.title,
            slug: article.slug,
            excerpt: article.excerpt,
            contentJson: article.contentJson as any,
            contentHtml: article.contentHtml,
            seoTitle: article.seoTitle,
            metaDescription: article.metaDescription,
            changeSummary: `Restauration de la version v${targetVersion.versionNumber}`,
            createdById: adminUser.id
          }
        });

        return article;
      });

      return reply.send({
        success: true,
        data: {
          backupVersionNumber,
          restoredVersionNumber,
          article: restored
        }
      });
    }
  );

  // ============================================================================
  // PHASE 6: REDIRECTS & CTA TEMPLATES MANAGEMENT
  // ============================================================================

  // Redirects and CTA templates management: see routes/cmsCta.ts
};
