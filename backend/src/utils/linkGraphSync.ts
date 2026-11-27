/**
 * Internal link graph = links actually written in published articles.
 *
 * The article body is the single source of truth. This module:
 *  1. keeps one `site_pages` row per live (published, not trashed) article and removes the rows
 *     of articles that are no longer live;
 *  2. re-parses every live article's HTML, resolves internal hrefs to `site_pages`, and replaces
 *     the article-sourced rows of `internal_links`;
 *  3. recomputes incoming/outgoing counters from the stored links;
 *  4. reports internal hrefs that resolve to no live page (broken links).
 */
import type { PrismaClient } from '@prisma/client';
import { buildArticleCanonicalUrl, buildArticleUrlPath } from './articleUtils.js';

const SITE_HOST = /^https?:\/\/(www\.)?yassinechouraichi\.com/i;

const GENERIC_ANCHORS = new Set([
  'cliquez ici', 'en savoir plus', 'lire la suite', 'ici', 'lien', 'page', 'cet article', 'voir plus',
  'click here', 'read more', 'learn more', 'here', 'this article'
]);

export interface BrokenLink {
  articleId: string;
  articleTitle: string;
  href: string;
  anchorText: string;
  /** REDIRECT: the URL answers with a 3xx (link through a redirect). NOT_FOUND: no live page. */
  kind: 'REDIRECT' | 'NOT_FOUND';
  redirectTo?: string | null;
}

const FRONTEND_ORIGIN = process.env.FRONTEND_INTERNAL_ORIGIN || 'http://frontend';

/** Unresolved internal paths: CMS redirects first, then the web server's own rewrites (HEAD, no follow). */
async function classifyUnresolved(prisma: PrismaClient, paths: string[]): Promise<Map<string, { kind: 'REDIRECT' | 'NOT_FOUND'; redirectTo: string | null }>> {
  const out = new Map<string, { kind: 'REDIRECT' | 'NOT_FOUND'; redirectTo: string | null }>();
  if (!paths.length) return out;
  const redirects = await prisma.urlRedirect.findMany({ where: { isActive: true }, select: { sourcePath: true, targetPath: true } });
  const dbMap = new Map(redirects.map((r) => [normalizeSitePath(r.sourcePath) || r.sourcePath, r.targetPath]));
  await Promise.all(
    paths.map(async (path) => {
      if (dbMap.has(path)) {
        out.set(path, { kind: 'REDIRECT', redirectTo: dbMap.get(path) || null });
        return;
      }
      try {
        const res = await fetch(`${FRONTEND_ORIGIN}${path}`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(2500) });
        if (res.status >= 300 && res.status < 400) {
          out.set(path, { kind: 'REDIRECT', redirectTo: res.headers.get('location') });
          return;
        }
      } catch {
        /* unreachable web server: report as not found */
      }
      out.set(path, { kind: 'NOT_FOUND', redirectTo: null });
    })
  );
  return out;
}

export interface ParsedArticleLink {
  path: string;
  anchorText: string;
  contextSnippet: string;
  isContextual: boolean;
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

/** "/seo/audit-seo" , "https://www.yassinechouraichi.com/seo/audit-seo/?x#y" -> "/seo/audit-seo/" */
export function normalizeSitePath(href: string): string | null {
  const raw = (href || '').trim();
  if (!raw || raw.startsWith('#') || /^(mailto|tel|javascript):/i.test(raw)) return null;
  let path: string;
  if (raw.startsWith('/') && !raw.startsWith('//')) path = raw;
  else if (SITE_HOST.test(raw)) path = raw.replace(SITE_HOST, '') || '/';
  else return null;
  path = path.split(/[?#]/)[0] || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/{2,}/g, '/').toLowerCase();
  // Site URLs end with a slash; files (e.g. /sitemap.xml) keep their extension.
  if (!path.endsWith('/') && !/\.[a-z0-9]{2,5}$/.test(path)) path = `${path}/`;
  return path;
}

/** Internal links written in an article body. CTA buttons are kept but flagged non-contextual. */
export function parseArticleLinks(contentHtml: string): ParsedArticleLink[] {
  const html = contentHtml || '';
  const ctaRanges: Array<[number, number]> = [];
  const ctaRe = /<aside[^>]*data-cms-block="cta"[\s\S]*?<\/aside>/gi;
  let m: RegExpExecArray | null;
  while ((m = ctaRe.exec(html)) !== null) ctaRanges.push([m.index, m.index + m[0].length]);

  // Enclosing block text gives the context snippet shown in the admin.
  const blocks: Array<[number, number, string]> = [];
  const blockRe = /<(p|li|blockquote|td|figcaption|aside)[^>]*>([\s\S]*?)<\/\1>/gi;
  while ((m = blockRe.exec(html)) !== null) blocks.push([m.index, m.index + m[0].length, stripTags(m[2])]);

  const links: ParsedArticleLink[] = [];
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = re.exec(html)) !== null) {
    const path = normalizeSitePath(m[1]);
    if (!path) continue;
    const at = m.index;
    const block = blocks.find(([s, e]) => at >= s && at < e);
    links.push({
      path,
      anchorText: stripTags(m[2]).slice(0, 255),
      contextSnippet: (block?.[2] || '').slice(0, 280),
      isContextual: !ctaRanges.some(([s, e]) => at >= s && at < e)
    });
  }
  return links;
}

const norm = (v?: string | null) =>
  (v || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

export function classifyAnchor(anchor: string, targetKeyword?: string | null, isContextual = true): string {
  if (!isContextual) return 'CTA';
  const a = norm(anchor);
  if (!a || GENERIC_ANCHORS.has(anchor.trim().toLowerCase())) return 'GENERIC';
  const k = norm(targetKeyword);
  if (k && a === k) return 'EXACT';
  if (k && (a.includes(k) || k.split(' ').filter((w) => w.length > 3).every((w) => a.includes(w)))) return 'PARTIAL';
  return 'NATURAL';
}

export async function rebuildLinkGraph(prisma: PrismaClient): Promise<{ brokenLinks: BrokenLink[] }> {
  const articles = await prisma.article.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      title: true,
      seoTitle: true,
      slug: true,
      language: true,
      status: true,
      canonicalUrl: true,
      contentHtml: true,
      category: { select: { siloPath: true } },
      keywords: { where: { targetType: 'PRIMARY' }, select: { keyword: { select: { keywordText: true } } }, take: 1 }
    }
  });
  const live = articles.filter((a) => a.status === 'PUBLISHED');
  const liveIds = new Set(live.map((a) => a.id));

  const result = await prisma.$transaction(
    async (tx) => {
      // 1. Article pages follow the publication state.
      await tx.sitePage.deleteMany({ where: { articleId: { not: null }, NOT: { articleId: { in: [...liveIds] } } } });
      for (const a of live) {
        const urlPath = buildArticleUrlPath(a.slug, a.language);
        const canonicalUrl = buildArticleCanonicalUrl(a.slug, a.language);
        const data = {
          urlPath,
          canonicalUrl,
          language: a.language,
          pageType: 'BLOG_ARTICLE',
          title: a.seoTitle || a.title,
          h1: a.title,
          siloPath: a.category?.siloPath || null,
          primaryKeyword: a.keywords[0]?.keyword.keywordText || null,
          isIndexable: true
        };
        // A stale row may still hold this URL (old slug of another article): free it first.
        await tx.sitePage.deleteMany({ where: { urlPath, NOT: { articleId: a.id } , articleId: { not: null } } });
        await tx.sitePage.upsert({ where: { articleId: a.id }, update: data, create: { ...data, articleId: a.id } });
      }

      // 2. Replace article-sourced links with what the bodies contain.
      const pages = await tx.sitePage.findMany({ select: { id: true, urlPath: true, articleId: true, primaryKeyword: true } });
      const byPath = new Map<string, (typeof pages)[number]>();
      for (const p of pages) {
        const key = normalizeSitePath(p.urlPath);
        if (key) byPath.set(key, p);
      }
      const pageOfArticle = new Map(pages.filter((p) => p.articleId).map((p) => [p.articleId as string, p]));

      await tx.internalLink.deleteMany({ where: { sourceArticleId: { not: null } } });

      const brokenLinks: BrokenLink[] = [];
      const rows: Array<{
        sourcePageId: string;
        targetPageId: string;
        sourceArticleId: string;
        anchorText: string;
        anchorType: string;
        contextSnippet: string;
        isContextual: boolean;
      }> = [];
      for (const a of live) {
        const source = pageOfArticle.get(a.id);
        if (!source) continue;
        const seen = new Set<string>();
        for (const link of parseArticleLinks(a.contentHtml || '')) {
          const target = byPath.get(link.path);
          if (!target) {
            brokenLinks.push({ articleId: a.id, articleTitle: a.title, href: link.path, anchorText: link.anchorText, kind: 'NOT_FOUND' });
            continue;
          }
          if (target.id === source.id) continue;
          const key = `${target.id}|${link.anchorText.toLowerCase()}|${link.isContextual}`;
          if (seen.has(key)) continue;
          seen.add(key);
          rows.push({
            sourcePageId: source.id,
            targetPageId: target.id,
            sourceArticleId: a.id,
            anchorText: link.anchorText || link.path,
            anchorType: classifyAnchor(link.anchorText, target.primaryKeyword, link.isContextual),
            contextSnippet: link.contextSnippet,
            isContextual: link.isContextual
          });
        }
      }
      if (rows.length) await tx.internalLink.createMany({ data: rows });

      // 3. Counters always derived from stored links.
      await tx.$executeRawUnsafe(`
        UPDATE site_pages s SET
          incoming_links_count = COALESCE((SELECT COUNT(*) FROM internal_links l WHERE l.target_page_id = s.id), 0),
          outgoing_links_count = COALESCE((SELECT COUNT(*) FROM internal_links l WHERE l.source_page_id = s.id), 0)
      `);

      return { brokenLinks };
    },
    { timeout: 30000, maxWait: 10000 }
  );

  const kinds = await classifyUnresolved(prisma, [...new Set(result.brokenLinks.map((b) => b.href))]);
  return {
    brokenLinks: result.brokenLinks.map((b) => ({ ...b, ...(kinds.get(b.href) || { kind: 'NOT_FOUND', redirectTo: null }) }))
  };
}
