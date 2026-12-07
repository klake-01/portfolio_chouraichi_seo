import type { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../plugins/db.js';
import { ArticleStatus } from '@prisma/client';
import { lookupRedirect } from '../utils/redirectChainFlattener.js';
import { generateArticleJsonLd } from '../utils/schemaGenerator.js';
import { buildArticleUrlPath, buildArticleCanonicalUrl } from '../utils/articleUtils.js';
import { parseMarkdownToHtml } from '../utils/markdownParser.js';
import { loadAppShell, composeArticleDocument, renderArticleRoot, addHeadingIds, escapeHtml } from '../utils/articleShell.js';
import { ARTICLE_MEDIA_SELECT, bannerSources, loadBodyMedia, schemaImages, toResponsive } from '../utils/articleImages.js';
import { absoluteUrl, enrichArticleFigures, figureMediaIds } from '../utils/imagePipeline.js';
import { renderBlogHubFragment, type HubArticle } from '../utils/blogHubFragment.js';

/** Related reading: same language, same category first, newest first. */
async function findRelatedArticles(article: { id: string; language: string; categoryId: string | null }) {
  const raw = await prisma.article.findMany({
    where: { status: ArticleStatus.PUBLISHED, deletedAt: null, language: article.language, id: { not: article.id } },
    orderBy: { publishedAt: 'desc' },
    take: 12,
    select: {
      id: true,
      title: true,
      slug: true,
      language: true,
      excerpt: true,
      readingTimeMinutes: true,
      publishedAt: true,
      categoryId: true,
      category: { select: { name: true, slug: true } },
      featuredImage: { select: { publicUrl: true, webpUrl: true, altText: true, width: true, height: true } }
    }
  });
  const sameCategory = (x: { categoryId: string | null }) => Number(!!article.categoryId && x.categoryId === article.categoryId);
  return raw
    .sort((x, y) => sameCategory(y) - sameCategory(x))
    .slice(0, 3)
    .map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      urlPath: buildArticleUrlPath(r.slug, r.language),
      excerpt: r.excerpt,
      readingTimeMinutes: r.readingTimeMinutes,
      publishedAt: r.publishedAt,
      category: r.category,
      featuredImage: r.featuredImage ? r.featuredImage.webpUrl || r.featuredImage.publicUrl : null,
      featuredImageAlt: r.featuredImage?.altText || r.title,
      featuredImageWidth: r.featuredImage?.width || null,
      featuredImageHeight: r.featuredImage?.height || null
    }));
}

export const publicBlogRoutes: FastifyPluginAsync = async (server) => {
  // ============================================================================
  // 1. PUBLIC ARTICLES LIST (PAGINATED, FILTERED)
  // ============================================================================
  server.get('/api/v1/public/articles', async (req: FastifyRequest, reply: FastifyReply) => {
    const query = req.query as {
      lang?: string;
      category?: string;
      search?: string;
      tag?: string;
      page?: string;
      limit?: string;
    };

    const rawLang = query.lang;
    const langFilter = rawLang === 'all' ? null : (rawLang === 'en' ? 'en' : 'fr');
    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(query.limit || '12', 10)));
    const skip = (page - 1) * limit;

    const where: any = {
      status: ArticleStatus.PUBLISHED,
      deletedAt: null,
    };
    if (langFilter) {
      where.language = langFilter;
    }

    if (query.category) {
      where.category = {
        slug: query.category
      };
    }

    if (query.tag) {
      where.tags = {
        some: {
          tag: {
            slug: query.tag
          }
        }
      };
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { slug: { contains: q, mode: 'insensitive' } },
        { excerpt: { contains: q, mode: 'insensitive' } },
        { metaDescription: { contains: q, mode: 'insensitive' } }
      ];
    }

    const [total, articles] = await Promise.all([
      prisma.article.count({ where }),
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: { publishedAt: 'desc' },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          language: true,
          readingTimeMinutes: true,
          publishedAt: true,
          updatedAt: true,
          featuredImage: { select: ARTICLE_MEDIA_SELECT },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              language: true
            }
          },
          author: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          },
          tags: {
            select: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              }
            }
          }
        }
      })
    ]);

    const formatted = articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      urlPath: buildArticleUrlPath(a.slug, a.language),
      canonicalUrl: buildArticleCanonicalUrl(a.slug, a.language),
      excerpt: a.excerpt,
      featuredImage: a.featuredImage ? (a.featuredImage.webpUrl || a.featuredImage.publicUrl) : null,
      featuredImageAlt: a.featuredImage?.altText || a.title,
      featuredImageWidth: a.featuredImage?.width || null,
      featuredImageHeight: a.featuredImage?.height || null,
      // Responsive WebP candidates, only when the media pipeline produced width variants
      // (a lone full-size candidate would add nothing over src).
      featuredImageSrcSet: (() => {
        const set = bannerSources(a.featuredImage)?.webpSrcSet || null;
        return set && set.includes(',') ? set : null;
      })(),
      language: a.language,
      readingTimeMinutes: a.readingTimeMinutes,
      publishedAt: a.publishedAt,
      updatedAt: a.updatedAt,
      category: a.category ? {
        id: a.category.id,
        name: a.category.name,
        slug: a.category.slug
      } : null,
      author: a.author ? {
        name: a.author.fullName,
        avatarUrl: '/logo-96.webp'
      } : { name: 'Yassine Chouraichi', avatarUrl: '/logo-96.webp' },
      tags: a.tags.map((t) => t.tag)
    }));

    return reply.send({
      success: true,
      data: {
        articles: formatted,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  });

  // ============================================================================
  // 1b. BLOG HUB FRAGMENT (nginx SSI into the prerendered /blog/ and /en/blog/)
  // ============================================================================
  // The hub files are built without a database, so nginx includes this fragment at request time:
  // a crawlable list of the published articles (links, excerpts, dates) plus the same data as JSON,
  // which the client reuses as its first state (no loading flash, no second request).
  server.get('/api/v1/public/blog-hub-fragment', async (req: FastifyRequest, reply: FastifyReply) => {
    const uiLang = (req.query as { lang?: string }).lang === 'en' ? 'en' : 'fr';
    const res = await server.inject({ method: 'GET', url: '/api/v1/public/articles?lang=all&limit=50' });
    if (res.statusCode !== 200) return reply.status(503).type('text/html; charset=utf-8').send('');
    const articles: HubArticle[] = res.json()?.data?.articles || [];
    reply.header('Cache-Control', 'public, max-age=0, s-maxage=300');
    return reply.type('text/html; charset=utf-8').send(renderBlogHubFragment(uiLang, articles));
  });

  // ============================================================================
  // 2. PUBLIC SINGLE ARTICLE BY SLUG
  // ============================================================================
  server.get('/api/v1/public/articles/:slug', async (req: FastifyRequest, reply: FastifyReply) => {
    const { slug } = req.params as { slug: string };
    const query = req.query as { lang?: string };
    const lang = query.lang === 'en' ? 'en' : (query.lang === 'fr' ? 'fr' : undefined);

    // First check if this slug has an active 301 redirect
    const rawPath = lang === 'en' ? `/en/blog/${slug}/` : `/blog/${slug}/`;
    const redirectHit = await lookupRedirect(prisma, rawPath);
    if (redirectHit) {
      return reply.send({
        success: true,
        redirect: {
          targetPath: redirectHit.targetPath,
          statusCode: redirectHit.statusCode
        }
      });
    }

    const where: any = {
      slug,
      status: ArticleStatus.PUBLISHED,
      deletedAt: null
    };
    if (lang) where.language = lang;

    const article = await prisma.article.findFirst({
      where,
      include: {
        category: true,
        author: true,
        featuredImage: true,
        tags: { include: { tag: true } },
        ctas: { include: { ctaTemplate: true }, orderBy: { sortOrder: 'asc' } },
        schema: true,
        translationGroup: {
          include: {
            articles: {
              where: { status: ArticleStatus.PUBLISHED, deletedAt: null },
              select: { id: true, slug: true, language: true, title: true, canonicalUrl: true }
            }
          }
        }
      }
    });

    if (!article) {
      return reply.status(404).send({
        success: false,
        error: { code: 'ARTICLE_NOT_FOUND', message: 'Article not found or not published' }
      });
    }

    const relatedArticles = await findRelatedArticles(article);
    const bodyMedia = await loadBodyMedia(prisma, article.contentHtml);
    const responsiveBodyHtml = enrichArticleFigures(article.contentHtml || '', new Map([...bodyMedia].map(([id, a]) => [id, toResponsive(a)])));

    // Find sibling translation for hreflang and UI language switch
    const sibling = article.translationGroup?.articles.find((a) => a.id !== article.id);
    const siblingData = sibling ? {
      id: sibling.id,
      slug: sibling.slug,
      language: sibling.language,
      title: sibling.title,
      urlPath: buildArticleUrlPath(sibling.slug, sibling.language),
      canonicalUrl: sibling.canonicalUrl || buildArticleCanonicalUrl(sibling.slug, sibling.language)
    } : null;

    // Build or fetch Schema.org structured data
    let schemaJsonLd = null;
    if (article.schema && (article.schema.customOverrideJsonLd || article.schema.generatedJsonLd)) {
      schemaJsonLd = article.schema.customOverrideJsonLd || article.schema.generatedJsonLd;
    } else {
      const generated = generateArticleJsonLd({
        title: article.title,
        seoTitle: article.seoTitle || article.title,
        metaDescription: article.metaDescription || article.excerpt,
        canonicalUrl: article.canonicalUrl || buildArticleCanonicalUrl(article.slug, article.language),
        slug: article.slug,
        language: article.language,
        featuredImageUrl: article.featuredImage ? (article.featuredImage.webpUrl || article.featuredImage.publicUrl) : null,
        images: schemaImages(article.featuredImage, bodyMedia, article.contentHtml),
        publishedAt: article.publishedAt,
        updatedAt: article.updatedAt,
        authorName: article.author?.fullName || 'Yassine Chouraichi',
        category: article.category ? {
          name: article.category.name,
          slug: article.category.slug,
          siloPath: article.category.siloPath
        } : null
      });
      schemaJsonLd = generated.jsonLd;
    }

    return reply.send({
      success: true,
      data: {
        id: article.id,
        title: article.title,
        seoTitle: article.seoTitle || article.title,
        metaDescription: article.metaDescription || article.excerpt,
        slug: article.slug,
        urlPath: buildArticleUrlPath(article.slug, article.language),
        canonicalUrl: article.canonicalUrl || buildArticleCanonicalUrl(article.slug, article.language),
        robotsDirective: article.robotsDirective,
        language: article.language,
        contentHtml: responsiveBodyHtml,
        excerpt: article.excerpt,
        featuredImage: article.featuredImage ? (article.featuredImage.webpUrl || article.featuredImage.publicUrl) : null,
        featuredImageAlt: article.featuredImage?.altText || article.title,
        featuredImageWidth: article.featuredImage?.width || null,
        featuredImageHeight: article.featuredImage?.height || null,
        featuredImageSources: bannerSources(article.featuredImage),
        readingTimeMinutes: article.readingTimeMinutes,
        publishedAt: article.publishedAt,
        updatedAt: article.updatedAt,
        category: article.category ? {
          id: article.category.id,
          name: article.category.name,
          slug: article.category.slug
        } : null,
        author: article.author ? {
          name: article.author.fullName,
          avatarUrl: '/logo-96.webp'
        } : { name: 'Yassine Chouraichi', avatarUrl: '/logo-96.webp' },
        tags: article.tags.map((t) => t.tag),
        ctas: article.ctas.map((c) => ({
          position: c.position,
          sortOrder: c.sortOrder,
          template: c.ctaTemplate
        })),
        schemaJsonLd,
        siblingTranslation: siblingData,
        relatedArticles
      }
    });
  });

  // ============================================================================
  // 3. DYNAMIC XML SITEMAP (/sitemap-articles.xml)
  // ============================================================================
  const sitemapHandler = async (_req: FastifyRequest, reply: FastifyReply) => {
    const articles = await prisma.article.findMany({
      where: {
        status: ArticleStatus.PUBLISHED,
        deletedAt: null
      },
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        language: true,
        canonicalUrl: true,
        robotsDirective: true,
        publishedAt: true,
        updatedAt: true,
        contentHtml: true,
        featuredImage: { select: { webpUrl: true, publicUrl: true } },
        translationGroup: {
          include: {
            articles: {
              where: { status: ArticleStatus.PUBLISHED, deletedAt: null },
              select: { id: true, slug: true, language: true, canonicalUrl: true }
            }
          }
        }
      }
    });

    // Only indexable, self-canonical articles belong in a sitemap.
    const indexable = articles.filter((art) => {
      const self = buildArticleCanonicalUrl(art.slug, art.language);
      return !/noindex|none/i.test(art.robotsDirective || '') && (!art.canonicalUrl || art.canonicalUrl === self);
    });
    const indexableIds = new Set(indexable.map((a) => a.id));

    // Image sitemap: banner + every body image of each indexable article (one query for all of them).
    const bodyIds = [...new Set(indexable.flatMap((a) => figureMediaIds(a.contentHtml || '')))];
    const bodyAssets = bodyIds.length
      ? new Map((await prisma.mediaAsset.findMany({ where: { id: { in: bodyIds } }, select: ARTICLE_MEDIA_SELECT })).map((m) => [m.id, m]))
      : new Map();
    const imageTags = (art: (typeof indexable)[number]) => {
      const urls: string[] = [];
      if (art.featuredImage) {
        urls.push(absoluteUrl(art.featuredImage.webpUrl || art.featuredImage.publicUrl));
      } else {
        urls.push('https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp');
      }
      for (const id of figureMediaIds(art.contentHtml || '')) {
        const m = bodyAssets.get(id);
        if (m) urls.push(absoluteUrl(m.webpUrl || m.publicUrl));
      }
      return [...new Set(urls)]
        .slice(0, 1000)
        .map((u) => `
    <image:image>
      <image:loc>${escapeHtml(u)}</image:loc>
    </image:image>`)
        .join('');
    };
    const hubEntries = (['fr', 'en'] as const).map((lang) => {
      const latest = indexable.find((a) => a.language === lang);
      const lastmod = (latest?.updatedAt || new Date()).toISOString();
      const hubLoc = `https://www.yassinechouraichi.com${lang === 'en' ? '/en' : ''}/blog/`;
      const frLoc = 'https://www.yassinechouraichi.com/blog/';
      const enLoc = 'https://www.yassinechouraichi.com/en/blog/';
      return `  <url>
    <loc>${hubLoc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${frLoc}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${frLoc}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}"/>
    <image:image>
      <image:loc>https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp</image:loc>
    </image:image>
  </url>`;
    });

    const urlEntries = indexable.map((art) => {
      const loc = buildArticleCanonicalUrl(art.slug, art.language);
      const lastmod = (art.updatedAt || art.publishedAt || new Date()).toISOString();

      const siblings = (art.translationGroup?.articles || []).filter((s) => indexableIds.has(s.id) || s.id === art.id);
      const frArt = siblings.find((s) => s.language === 'fr') || (art.language === 'fr' ? art : null);
      const enArt = siblings.find((s) => s.language === 'en') || (art.language === 'en' ? art : null);
      const paired = Boolean(frArt && enArt);

      let alternateTags = '';
      if (paired && frArt) {
        const frUrl = frArt.canonicalUrl || buildArticleCanonicalUrl(frArt.slug, frArt.language);
        alternateTags += `\n    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>`;
        alternateTags += `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>`;
      }
      if (paired && enArt) {
        const enUrl = enArt.canonicalUrl || buildArticleCanonicalUrl(enArt.slug, enArt.language);
        alternateTags += `\n    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>`;
      }

      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${alternateTags}${imageTags(art)}
  </url>`;
    });
    urlEntries.unshift(...hubEntries);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries.join('\n')}
</urlset>`;

    reply.header('Content-Type', 'application/xml; charset=utf-8');
    reply.header('Cache-Control', 'public, max-age=900');
    return reply.send(xml);
  };

  server.get('/api/v1/public/sitemap-articles.xml', sitemapHandler);
  server.get('/sitemap-articles.xml', sitemapHandler);

  // ============================================================================
  // 4. FASTIFY SSR / PRERENDER & 301 REDIRECT HANDLER
  // ============================================================================
  const ssrArticleHandler = async (req: FastifyRequest, reply: FastifyReply) => {
    const rawUrl = req.url.split('?')[0];
    const isEn = rawUrl.startsWith('/en');
    const lang = isEn ? 'en' : 'fr';

    // Check for HTTP 301 redirect
    const redirectHit = await lookupRedirect(prisma, rawUrl);
    if (redirectHit) {
      return reply.status(redirectHit.statusCode).redirect(redirectHit.targetPath);
    }

    // Extract slug
    const cleanUrl = rawUrl.replace(/\/+$/, '');
    const parts = cleanUrl.split('/');
    const slug = parts[parts.length - 1];

    if (!slug || slug === 'blog') {
      const hubTitle = isEn
        ? 'SEO & Engineering Insights | Yassine Chouraichi'
        : 'Blog & Études de Cas SEO | Yassine Chouraichi';
      const hubDesc = isEn
        ? 'Actionable SEO engineering guides, algorithm breakdown and technical strategies for high-growth businesses.'
        : 'Analyses approfondies, guides d’ingénierie SEO, benchmarks et méthodologies d’acquisition Google à Casablanca et à l’international.';
      const canonical = isEn ? 'https://www.yassinechouraichi.com/en/blog/' : 'https://www.yassinechouraichi.com/blog/';

      const hubHtml = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${hubTitle}</title>
  <meta name="description" content="${hubDesc}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="fr" href="https://www.yassinechouraichi.com/blog/">
  <link rel="alternate" hreflang="en" href="https://www.yassinechouraichi.com/en/blog/">
  <link rel="alternate" hreflang="x-default" href="https://www.yassinechouraichi.com/blog/">
  <link rel="stylesheet" href="/assets/index.css">
  <script type="module" src="/src/main.tsx"></script>
</head>
<body class="bg-[#FAFAF8] text-[#171916]">
  <div id="root">
    <main class="max-w-6xl mx-auto px-4 py-16">
      <h1 class="text-4xl font-extrabold tracking-tight">${hubTitle}</h1>
      <p class="mt-4 text-lg text-neutral-600">${hubDesc}</p>
    </main>
  </div>
</body>
</html>`;
      reply.header('Content-Type', 'text/html; charset=utf-8');
      return reply.send(hubHtml);
    }

    // Fetch published article
    const article = await prisma.article.findFirst({
      where: {
        slug,
        language: lang,
        status: ArticleStatus.PUBLISHED,
        deletedAt: null
      },
      include: {
        category: true,
        author: true,
        featuredImage: true,
        translationGroup: {
          include: {
            articles: {
              where: { status: ArticleStatus.PUBLISHED, deletedAt: null },
              select: { id: true, slug: true, language: true, canonicalUrl: true }
            }
          }
        }
      }
    });

    if (!article) {
      reply.status(404);
      reply.header('Content-Type', 'text/html; charset=utf-8');
      return reply.send(`<!DOCTYPE html>
<html lang="${lang}">
<head><title>Article introuvable</title><meta name="robots" content="noindex"></head>
<body class="bg-[#FAFAF8] text-center py-20 font-sans">
  <h1 class="text-3xl font-bold">404 — Article introuvable</h1>
  <p class="mt-4"><a href="/blog/" class="text-[#276A3C] underline">Retourner au blog</a></p>
</body>
</html>`);
    }

    const title = article.seoTitle || article.title;
    const desc = article.metaDescription || article.excerpt || '';
    const canonical = article.canonicalUrl || buildArticleCanonicalUrl(article.slug, article.language);

    const sibling = article.translationGroup?.articles.find((a) => a.id !== article.id);
    const frUrl = article.language === 'fr' ? canonical : (sibling ? buildArticleCanonicalUrl(sibling.slug, 'fr') : null);
    const enUrl = article.language === 'en' ? canonical : (sibling ? buildArticleCanonicalUrl(sibling.slug, 'en') : null);

    let hreflangTags = '';
    if (frUrl) hreflangTags += `\n  <link rel="alternate" hreflang="fr" href="${frUrl}">\n  <link rel="alternate" hreflang="x-default" href="${frUrl}">`;
    if (enUrl) hreflangTags += `\n  <link rel="alternate" hreflang="en" href="${enUrl}">`;
    // English-only article: x-default must still be declared (it points to the only version).
    if (!frUrl && enUrl) hreflangTags += `\n  <link rel="alternate" hreflang="x-default" href="${enUrl}">`;

    const ssrBodyMedia = await loadBodyMedia(prisma, article.contentHtml);
    const generatedSchema = generateArticleJsonLd({
      title: article.title,
      seoTitle: title,
      metaDescription: desc,
      canonicalUrl: canonical,
      slug: article.slug,
      language: article.language,
      featuredImageUrl: article.featuredImage ? (article.featuredImage.webpUrl || article.featuredImage.publicUrl) : null,
      wordCount: article.wordCount || undefined,
      images: schemaImages(article.featuredImage, ssrBodyMedia, article.contentHtml),
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      authorName: article.author?.fullName || 'Yassine Chouraichi',
      category: article.category ? {
        name: article.category.name,
        slug: article.category.slug,
        siloPath: article.category.siloPath
      } : null,
      // FAQPage JSON-LD from the editor's FAQ block (complete pairs only).
      faqItems: (() => {
        const blocks = Array.isArray((article.contentJson as any)?.content) ? (article.contentJson as any).content : [];
        const faq = blocks.find((n: any) => n?.type === 'faqAccordionBlock');
        const items = Array.isArray(faq?.attrs?.items) ? faq.attrs.items : [];
        return items
          .map((i: any) => ({ question: String(i?.question || '').trim(), answer: String(i?.answer || '').trim() }))
          .filter((i: { question: string; answer: string }) => i.question && i.answer);
      })()
    });

    const formattedBodyHtml = enrichArticleFigures(
      parseMarkdownToHtml(article.contentHtml || ''),
      new Map([...ssrBodyMedia].map(([id, a]) => [id, toResponsive(a)]))
    );

    // Preferred: the real app shell (navigation, footer, design system) with the article pre-rendered.
    const shell = await loadAppShell(lang);
    if (shell) {
      const { html: bodyWithIds, toc } = addHeadingIds(formattedBodyHtml);
      const related = await findRelatedArticles(article);
      const img = article.featuredImage;
      const imgSrc = img ? img.webpUrl || img.publicUrl : null;
      const absImg = imgSrc ? (imgSrc.startsWith('http') ? imgSrc : `https://www.yassinechouraichi.com${imgSrc}`) : 'https://www.yassinechouraichi.com/Yassine_chouraichi_website.webp';
      const imgWidth = img?.width || (imgSrc ? 1600 : 1024);
      const imgHeight = img?.height || (imgSrc ? 840 : 1024);
      const imgAlt = img?.altText || article.title;
      const robots = /noindex|none/i.test(article.robotsDirective || '') ? escapeHtml(article.robotsDirective) : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
      const jsonLd = JSON.stringify(generatedSchema.jsonLd).replace(/</g, String.fromCharCode(92) + 'u003c');
      const headTags = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(desc)}" />`,
        `<meta name="robots" content="${robots}" />`,
        `<link rel="canonical" href="${canonical}" />`,
        hreflangTags.trim(),
        `<meta property="og:type" content="article" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        `<meta property="og:description" content="${escapeHtml(desc)}" />`,
        `<meta property="og:url" content="${canonical}" />`,
        `<meta property="og:site_name" content="Yassine CHOURAICHI" />`,
        `<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'fr_FR'}" />`,
        `<meta property="og:image" content="${escapeHtml(absImg)}" />`,
        `<meta property="og:image:width" content="${imgWidth}" />`,
        `<meta property="og:image:height" content="${imgHeight}" />`,
        `<meta property="og:image:alt" content="${escapeHtml(imgAlt)}" />`,
        article.publishedAt ? `<meta property="article:published_time" content="${article.publishedAt.toISOString()}" />` : '',
        `<meta property="article:modified_time" content="${article.updatedAt.toISOString()}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(desc)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(absImg)}" />`,
        `<meta name="twitter:image:alt" content="${escapeHtml(imgAlt)}" />`,
        imgSrc ? `<link rel="preload" as="image" href="${escapeHtml(imgSrc)}" fetchpriority="high" />` : '',
        `<script type="application/ld+json">${jsonLd}</script>`
      ]
        .filter(Boolean)
        .join('\n    ');
      const rootHtml = renderArticleRoot({
        lang,
        title: article.title,
        excerpt: article.excerpt,
        bodyHtml: bodyWithIds,
        toc,
        categoryName: article.category?.name || null,
        authorName: article.author?.fullName || 'Yassine Chouraichi',
        publishedAt: article.publishedAt,
        readingTimeMinutes: article.readingTimeMinutes,
        banner: imgSrc
          ? {
              src: imgSrc,
              alt: img!.altText || article.title,
              width: img!.width || 1600,
              height: img!.height || 840,
              avifSrcSet: bannerSources(img)?.avifSrcSet,
              webpSrcSet: bannerSources(img)?.webpSrcSet
            }
          : null,
        sibling: sibling ? { urlPath: buildArticleUrlPath(sibling.slug, sibling.language) } : null,
        related: related.map((r) => ({
          urlPath: r.urlPath,
          title: r.title,
          categoryName: r.category?.name || null,
          readingTimeMinutes: r.readingTimeMinutes,
          image: r.featuredImage,
          imageAlt: r.featuredImageAlt,
          width: r.featuredImageWidth || 1600,
          height: r.featuredImageHeight || 840
        }))
      });
      const doc = composeArticleDocument(shell, { lang, headTags, rootHtml });
      if (doc) {
        reply.header('Content-Type', 'text/html; charset=utf-8');
        reply.header('Cache-Control', 'public, max-age=300, s-maxage=3600');
        return reply.send(doc);
      }
    }

    // Fallback when the frontend shell is unreachable: self-contained page.

    const fullHtml = `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}">
  <meta name="robots" content="${/noindex|none/i.test(article.robotsDirective || '') ? escapeHtml(article.robotsDirective) : 'index, follow, max-image-preview:large'}">
  <link rel="canonical" href="${canonical}">${hreflangTags}
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(desc)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonical}">
  ${article.featuredImage ? `<meta property="og:image" content="${article.featuredImage.webpUrl || article.featuredImage.publicUrl}">` : ''}
  <script type="application/ld+json">
${JSON.stringify(generatedSchema.jsonLd, null, 2)}
  </script>
  <link rel="preload" href="/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>
    @font-face { font-family: 'Inter'; font-weight: 400 600; font-display: swap; src: url('/fonts/inter-latin.woff2') format('woff2'); }
    @font-face { font-family: 'Plus Jakarta Sans'; font-weight: 600 800; font-display: swap; src: url('/fonts/plus-jakarta-sans-latin.woff2') format('woff2'); }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; background-color: #FAFAF8; color: #171916; margin: 0; line-height: 1.6; }
    h1, h2, h3, h4 { font-family: 'Plus Jakarta Sans', sans-serif; }
    .blog-article-prose { max-width: 100%; color: #2E332D; font-size: 1.0625rem; line-height: 1.8; }
    .blog-article-prose h2 { font-size: 1.65rem; font-weight: 800; color: #171916; margin-top: 2.5rem; margin-bottom: 1rem; border-bottom: 1px solid #E8EAE5; padding-bottom: 0.5rem; }
    .blog-article-prose h3 { font-size: 1.3rem; font-weight: 700; color: #171916; margin-top: 2rem; margin-bottom: 0.75rem; }
    .blog-article-prose p { margin-bottom: 1.25rem; }
    .blog-article-prose ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1.5rem; }
    .blog-article-prose ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 1.5rem; }
    .blog-article-prose li { margin-bottom: 0.5rem; }
    .blog-article-prose blockquote { border-left: 3px solid #92CC64; background: #F4F6F2; padding: 1rem 1.25rem; margin: 1.5rem 0; border-radius: 0 0.75rem 0.75rem 0; font-style: italic; color: #383D36; }
    .blog-article-prose table { width: 100%; border-collapse: collapse; margin: 2rem 0; font-size: 0.9375rem; border: 1px solid #E8EAE5; border-radius: 0.75rem; overflow: hidden; background: #FFFFFF; }
    .blog-article-prose th { background: #F4F6F2; padding: 0.75rem 1rem; text-align: left; font-weight: 700; color: #171916; border-bottom: 1px solid #E8EAE5; }
    .blog-article-prose td { padding: 0.75rem 1rem; border-bottom: 1px solid #E8EAE5; color: #2E332D; }
    .blog-article-prose tr:last-child td { border-bottom: none; }
    .blog-article-prose tr:hover td { background: #FAFAF8; }
    .blog-article-prose code { font-family: monospace; background: #F1F2EE; padding: 0.2rem 0.4rem; border-radius: 0.375rem; font-size: 0.875em; color: #171916; }
    .blog-article-prose figure { margin: 2rem 0; text-align: center; }
    .blog-article-prose figure img { max-width: 100%; height: auto; border-radius: 0.75rem; border: 1px solid #E8EAE5; }
    .blog-article-prose figcaption { font-size: 0.8125rem; color: #72776E; margin-top: 0.5rem; }
    .blog-article-prose h4 { font-size: 1.1rem; font-weight: 700; color: #171916; margin-top: 1.5rem; margin-bottom: 0.5rem; }
    .blog-article-prose pre { background: #171916; color: #F1F2EE; padding: 1.25rem; border-radius: 0.875rem; overflow-x: auto; margin: 1.75rem 0; }
    .blog-article-prose pre code { background: none; color: inherit; padding: 0; }
    .blog-article-prose hr { border: 0; height: 1px; background: #E8EAE5; margin: 2.5rem 0; }
    .blog-article-prose aside[data-cms-block] { margin: 1.75rem 0; padding: 1.125rem 1.25rem; border-radius: 0.875rem; background: #F4F6F2; border: 1px solid #E8EAE5; }
    .blog-article-prose aside[data-cms-block] p { margin-bottom: 0.5rem; }
    .blog-article-prose aside[data-cms-block="callout"][data-tone="tip"] { background: #F4FAF0; border-color: #D7EBC8; }
    .blog-article-prose aside[data-cms-block="callout"][data-tone="warning"] { background: #FFF8EB; border-color: #F3DEB4; }
    .blog-article-prose aside[data-cms-block="takeaways"] { background: #FFFFFF; border-color: #C8E5B4; }
    .blog-article-prose aside[data-cms-block="cta"] { margin: 2.75rem 0; padding: 1.5rem; border-radius: 1.25rem; border: 1px solid #C8E5B4; background: #F4FAF0; box-shadow: 0 1px 2px rgba(23,25,22,0.04), 0 14px 34px -22px rgba(39,106,60,0.35); }
    .blog-article-prose aside[data-cms-block="cta"] h3 { margin: 0 0 0.5rem; padding: 0; border: 0; font-size: 1.3rem; line-height: 1.3; letter-spacing: -0.022em; color: #171916; }
    .blog-article-prose aside[data-cms-block="cta"] p { margin: 0 0 1.25rem; color: #454A43; font-size: 0.98rem; line-height: 1.62; }
    .blog-article-prose aside[data-cms-block="cta"] a { display: inline-flex; align-items: center; gap: 0.625rem; min-height: 48px; padding: 0.75rem 1.375rem 0.75rem 1.5rem; border-radius: 0.875rem; background: linear-gradient(180deg, #9DE06A 0%, #92CC64 48%, #80BD52 100%); color: #171916; font-weight: 650; font-size: 0.98rem; text-decoration: none; box-shadow: inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 20px -10px rgba(39,106,60,0.6); transition: box-shadow 0.3s; }
    .blog-article-prose aside[data-cms-block="cta"] a::after { content: ""; width: 1.0625rem; height: 1.0625rem; background: currentColor; -webkit-mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14M12 5l7 7-7 7'/%3E%3C/svg%3E\") center / contain no-repeat; mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14M12 5l7 7-7 7'/%3E%3C/svg%3E\") center / contain no-repeat; }
    .blog-article-prose aside[data-cms-block="cta"] a:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 14px 28px -12px rgba(39,106,60,0.7); }
    .blog-article-prose aside[data-cms-block="cta"][data-cta-style="OBSIDIAN_EXECUTIVE"] { background: #171B19; border-color: rgba(255,255,255,0.08); }
    .blog-article-prose aside[data-cms-block="cta"][data-cta-style="OBSIDIAN_EXECUTIVE"] h3 { color: #FFFFFF; }
    .blog-article-prose aside[data-cms-block="cta"][data-cta-style="OBSIDIAN_EXECUTIVE"] p { color: #C9CCC4; }
    .blog-article-prose aside[data-cms-block="cta"][data-cta-style="MINIMAL_BORDER"] { background: #FFFFFF; border-color: #E8EAE5; }
    .blog-article-prose aside[data-cms-block="cta"][data-cta-style="MINIMAL_BORDER"] a { background: #171916; color: #FFFFFF; }
    .blog-article-prose section[data-cms-block="faq"] { margin: 1.25rem 0 2.75rem; overflow: hidden; border: 1px solid #E8EAE5; border-radius: 1.25rem; background: #FFFFFF; }
    .blog-article-prose section[data-cms-block="faq"] details + details { border-top: 1px solid #EEF0EB; }
    .blog-article-prose section[data-cms-block="faq"] summary { display: flex; align-items: center; justify-content: space-between; gap: 1.25rem; min-height: 3.75rem; padding: 1.125rem 1.25rem 1.125rem 1.5rem; list-style: none; cursor: pointer; font-family: "Plus Jakarta Sans", sans-serif; font-size: 1.0625rem; font-weight: 650; line-height: 1.45; color: #171916; }
    .blog-article-prose section[data-cms-block="faq"] summary::-webkit-details-marker { display: none; }
    .blog-article-prose section[data-cms-block="faq"] summary::after { content: ""; flex: none; width: 2rem; height: 2rem; border: 1px solid #E8EAE5; border-radius: 9999px; background: #FFFFFF url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23171916' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 8v8M8 12h8'/%3E%3C/svg%3E\") center / 1rem no-repeat; }
    .blog-article-prose section[data-cms-block="faq"] details[open] summary::after { background: #171916 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 12h8'/%3E%3C/svg%3E\") center / 1rem no-repeat; border-color: #171916; }
    .blog-article-prose section[data-cms-block="faq"] details > p { margin: 0; padding: 0 1.5rem 1.375rem; color: #454A43; line-height: 1.7; }
  </style>
</head>
<body>
  <div id="reading-progress-bar" data-testid="reading-progress-bar" style="position:fixed;top:0;left:0;right:0;height:4px;background-color:#276A3C;z-index:9999;width:2%;min-width:4px;transition:width 0.1s ease;"></div>
  <div id="root">
    <main style="max-width: 820px; margin: 0 auto; padding: 3rem 1.25rem;">
      <article>
        <header style="margin-bottom: 2.5rem;">
          <div style="font-size: 0.75rem; font-weight: 700; color: #276A3C; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">
            ${article.category ? article.category.name : 'SEO Insight'}
          </div>
          <h1 style="font-size: 2.25rem; font-weight: 800; color: #171916; line-height: 1.2; margin-bottom: 1rem;">${escapeHtml(article.title)}</h1>
          <div style="font-size: 0.875rem; color: #72776E;">
            Publié le ${article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'long' }) : ''} • Par ${article.author?.fullName || 'Yassine Chouraichi'}
          </div>
        </header>
        ${article.excerpt ? `<p style="font-size: 1.125rem; font-weight: 500; color: #525650; line-height: 1.7; margin-bottom: 2rem; border-left: 2px solid #276A3C; padding-left: 1rem;">${escapeHtml(article.excerpt)}</p>` : ''}
        <div data-testid="public-article-content" class="blog-article-prose">
          ${formattedBodyHtml}
          <script>
            document.addEventListener('click', function (e) {
              var a = e.target && e.target.closest ? e.target.closest('aside[data-cms-block="cta"] a') : null;
              if (!a) return;
              var id = a.parentElement && a.parentElement.getAttribute('data-cta-id');
              if (id && navigator.sendBeacon) navigator.sendBeacon('/api/v1/public/cta-click', new Blob([JSON.stringify({ trackingId: id })], { type: 'application/json' }));
            });
          </script>
        </div>
      </article>
    </main>
  </div>
  <script>
    window.addEventListener('scroll', function() {
      var bar = document.getElementById('reading-progress-bar');
      if (!bar) return;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    });
  </script>
</body>
</html>`;

    reply.header('Content-Type', 'text/html; charset=utf-8');
    reply.header('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    return reply.send(fullHtml);
  };

  server.get('/blog', ssrArticleHandler);
  server.get('/blog/', ssrArticleHandler);
  server.get('/blog/:slug', ssrArticleHandler);
  server.get('/blog/:slug/', ssrArticleHandler);

  server.get('/en/blog', ssrArticleHandler);
  server.get('/en/blog/', ssrArticleHandler);
  server.get('/en/blog/:slug', ssrArticleHandler);
  server.get('/en/blog/:slug/', ssrArticleHandler);
};

