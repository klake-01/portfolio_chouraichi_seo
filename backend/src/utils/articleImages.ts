import type { MediaAsset, PrismaClient } from '@prisma/client';
import { MEDIA_DEFAULTS, absoluteUrl, buildSrcSets, figureMediaIds, type ResponsiveAsset } from './imagePipeline.js';
import type { SchemaImageInput } from './schemaGenerator.js';

export type ArticleMediaAsset = Pick<
  MediaAsset,
  'id' | 'publicUrl' | 'webpUrl' | 'avifUrl' | 'width' | 'height' | 'altText' | 'title' | 'caption' | 'variants' | 'creator' | 'creditLine' | 'copyrightNotice' | 'licenseUrl'
>;

export const ARTICLE_MEDIA_SELECT = {
  id: true,
  publicUrl: true,
  webpUrl: true,
  avifUrl: true,
  width: true,
  height: true,
  altText: true,
  title: true,
  caption: true,
  variants: true,
  creator: true,
  creditLine: true,
  copyrightNotice: true,
  licenseUrl: true
} as const;

/** Loads the assets behind `<figure data-media-id>` blocks of an article body. */
export async function loadBodyMedia(prisma: PrismaClient, html: string | null | undefined): Promise<Map<string, ArticleMediaAsset>> {
  const ids = figureMediaIds(html || '');
  if (!ids.length) return new Map();
  const rows = await prisma.mediaAsset.findMany({ where: { id: { in: ids } }, select: ARTICLE_MEDIA_SELECT });
  return new Map(rows.map((r) => [r.id, r]));
}

export const toResponsive = (a: ArticleMediaAsset): ResponsiveAsset => ({
  id: a.id,
  publicUrl: a.publicUrl,
  webpUrl: a.webpUrl,
  avifUrl: a.avifUrl,
  width: a.width,
  height: a.height,
  altText: a.altText,
  variants: a.variants
});

/** ImageObject inputs: the banner first (representative of the page), then body images in order. */
export function schemaImages(featured: ArticleMediaAsset | null | undefined, body: Map<string, ArticleMediaAsset>, html: string | null | undefined): SchemaImageInput[] {
  const ordered: ArticleMediaAsset[] = [];
  if (featured) ordered.push(featured);
  for (const id of figureMediaIds(html || '')) {
    const a = body.get(id);
    if (a && a.id !== featured?.id) ordered.push(a);
  }
  return ordered.map((a, i) => ({
    url: absoluteUrl(a.webpUrl || a.publicUrl),
    width: a.width,
    height: a.height,
    name: a.title || null,
    caption: a.caption || a.altText || null,
    creator: a.creator || MEDIA_DEFAULTS.creator,
    creditText: a.creditLine || MEDIA_DEFAULTS.creditLine,
    copyrightNotice: a.copyrightNotice || MEDIA_DEFAULTS.copyrightNotice,
    license: a.licenseUrl || MEDIA_DEFAULTS.licenseUrl,
    representativeOfPage: Boolean(featured) && i === 0
  }));
}

/** Banner `<picture>` sources for the client and the SSR shell. */
export function bannerSources(a: ArticleMediaAsset | null | undefined) {
  if (!a) return null;
  const sets = buildSrcSets(toResponsive(a));
  return sets ? { avifSrcSet: sets.avif || null, webpSrcSet: sets.webp || null, blurDataUrl: null as string | null } : null;
}
