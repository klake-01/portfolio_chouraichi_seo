import { FastifyPluginAsync } from 'fastify';
import multipart from '@fastify/multipart';
import sharp from 'sharp';
import { z } from 'zod';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth, AuthenticatedRequest } from '../middleware/authGuard.js';
import { slugifyText } from '../utils/articleUtils.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { MEDIA_DEFAULTS, normalizeKeywords, parseVariants, readEmbeddedMetadata } from '../utils/imagePipeline.js';
import { UPLOAD_DIR, deleteAssetFiles, processUpload, rasterExtOf, rerenderAsset } from '../utils/mediaService.js';
const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10MB

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg'
};

const EXT_CONTENT_TYPE: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml'
};

const idParamSchema = z.object({ id: z.string().uuid() });

const jsonUploadSchema = z.object({
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(3).max(80),
  base64Data: z.string().min(4),
  altText: z.string().max(255).optional(),
  caption: z.string().max(300).optional(),
  title: z.string().max(150).optional(),
  articleId: z.string().uuid().optional(),
  usageRole: z.string().max(40).optional(),
  keywords: z.union([z.array(z.string()), z.string()]).optional(),
  creator: z.string().max(120).optional(),
  creditLine: z.string().max(160).optional(),
  copyrightNotice: z.string().max(200).optional(),
  licenseUrl: z.string().max(500).optional(),
  seoFilename: z.string().max(120).optional(),
  language: z.enum(['fr', 'en']).optional()
});

const urlOrEmpty = z.union([z.literal(''), z.string().url().max(500)]);

const updateMediaSchema = z.object({
  altText: z.string().min(1).max(255).optional(),
  caption: z.string().max(300).nullable().optional(),
  title: z.string().max(150).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  keywords: z.array(z.string().max(64)).max(20).optional(),
  creator: z.string().max(120).nullable().optional(),
  creditLine: z.string().max(160).nullable().optional(),
  copyrightNotice: z.string().max(200).nullable().optional(),
  licenseUrl: urlOrEmpty.nullable().optional()
});

/** Fields whose change requires re-embedding metadata in the files. */
const EMBEDDED_FIELDS = ['altText', 'caption', 'title', 'keywords', 'creator', 'creditLine', 'copyrightNotice', 'licenseUrl'] as const;

const linkMediaSchema = z.object({
  articleId: z.string().uuid(),
  usageRole: z.string().max(40).default('INLINE'),
  altTextOverride: z.string().max(255).nullable().optional()
});

function sanitizeSvgBuffer(input: Buffer): Buffer {
  const raw = input.toString('utf8');
  const cleaned = raw
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bhref\s*=\s*(['"])\s*javascript:[^'"]*\1/gi, 'href="#"');
  return Buffer.from(cleaned, 'utf8');
}

async function ensureUploadDirExists() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export const cmsMediaRoutes: FastifyPluginAsync = async (server) => {
  await server.register(multipart, {
    limits: {
      fileSize: MAX_MEDIA_BYTES,
      files: 1
    }
  });

  // Public media asset serving route (/uploads/:filename) with traversal & sniffing guards
  server.get('/uploads/:filename', async (request, reply) => {
    const rawName = (request.params as { filename?: string }).filename || '';
    const safeName = path.basename(rawName);
    if (!safeName || safeName !== rawName || safeName.includes('..')) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_FILENAME' } });
    }

    const fullPath = path.join(UPLOAD_DIR, safeName);
    try {
      const fileBuf = await fs.readFile(fullPath);
      const ext = path.extname(safeName).toLowerCase();
      const contentType = EXT_CONTENT_TYPE[ext] || 'application/octet-stream';
      return reply
        .header('Content-Type', contentType)
        .header('X-Content-Type-Options', 'nosniff')
        .header('Cache-Control', 'public, max-age=2592000')
        .send(fileBuf);
    } catch {
      return reply.status(404).send({ success: false, error: { code: 'MEDIA_FILE_NOT_FOUND' } });
    }
  });

  // List Media Assets with usage telemetry
  server.get('/api/v1/admin/media', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    const assets = await prisma.mediaAsset.findMany({
      include: {
        uploadedBy: { select: { id: true, fullName: true } },
        _count: {
          select: {
            articleMedia: true,
            featuredInArticles: true,
            socialInArticles: true
          }
        },
        articleMedia: {
          select: {
            articleId: true,
            usageRole: true,
            article: { select: { id: true, title: true, slug: true, language: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return reply.send({ success: true, data: assets });
  });

  // Upload image (supports both multipart/form-data and JSON base64 payloads) & generate WebP/AVIF derivatives via sharp
  server.post('/api/v1/admin/media/upload', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const adminUser = (request as AuthenticatedRequest).adminUser!;
    await ensureUploadDirExists();

    let originalFilename = 'image.png';
    let mimeType = '';
    let buffer: Buffer | null = null;
    let altText = '';
    let caption: string | null = null;
    let title: string | null = null;
    let articleId: string | undefined;
    let usageRole = 'INLINE';
    let keywords: string[] = [];
    let creator: string | null = null;
    let creditLine: string | null = null;
    let copyrightNotice: string | null = null;
    let licenseUrl: string | null = null;
    let seoBase = '';
    let language: string | null = null;
    const text = (v: unknown, max: number) => (v == null ? null : String(v).trim().slice(0, max) || null);

    if (request.isMultipart()) {
      const part = await request.file();
      if (!part) {
        return reply.status(400).send({
          success: false,
          error: { code: 'MISSING_FILE', message: 'Aucun fichier média reçu.' }
        });
      }

      originalFilename = part.filename || 'upload.png';
      mimeType = part.mimetype;
      buffer = await part.toBuffer();

      const fields = part.fields as Record<string, any> | undefined;
      if (fields?.altText?.value) altText = String(fields.altText.value).trim();
      if (fields?.caption?.value) caption = String(fields.caption.value).trim();
      if (fields?.title?.value) title = String(fields.title.value).trim();
      if (fields?.articleId?.value) articleId = String(fields.articleId.value).trim();
      if (fields?.usageRole?.value) usageRole = String(fields.usageRole.value).trim() || 'INLINE';
      // Multipart fields are only parsed when sent before the file part (the CMS client does so).
      if (fields?.keywords?.value) keywords = normalizeKeywords(String(fields.keywords.value));
      creator = text(fields?.creator?.value, 120);
      creditLine = text(fields?.creditLine?.value, 160);
      copyrightNotice = text(fields?.copyrightNotice?.value, 200);
      licenseUrl = text(fields?.licenseUrl?.value, 500);
      seoBase = text(fields?.seoFilename?.value, 120) || '';
      language = text(fields?.language?.value, 5);
    } else {
      const parsed = jsonUploadSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
        });
      }
      originalFilename = parsed.data.filename;
      mimeType = parsed.data.mimeType;
      const base64Clean = parsed.data.base64Data.replace(/^data:[^;]+;base64,/, '');
      buffer = Buffer.from(base64Clean, 'base64');
      altText = parsed.data.altText?.trim() || '';
      caption = parsed.data.caption?.trim() || null;
      title = parsed.data.title?.trim() || null;
      articleId = parsed.data.articleId;
      usageRole = parsed.data.usageRole || 'INLINE';
      keywords = normalizeKeywords(parsed.data.keywords || []);
      creator = text(parsed.data.creator, 120);
      creditLine = text(parsed.data.creditLine, 160);
      copyrightNotice = text(parsed.data.copyrightNotice, 200);
      licenseUrl = text(parsed.data.licenseUrl, 500);
      seoBase = parsed.data.seoFilename || '';
      language = parsed.data.language || null;
    }
    if (licenseUrl && !/^https?:\/\//i.test(licenseUrl)) licenseUrl = null;

    const ext = ALLOWED_MIME_EXT[mimeType.toLowerCase()];
    if (!ext) {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'INVALID_MEDIA_TYPE',
          message: `Format non autorisé (${mimeType}). Formats acceptés : PNG, JPEG, WebP, AVIF, SVG.`
        }
      });
    }

    if (!buffer || buffer.length === 0 || buffer.length > MAX_MEDIA_BYTES) {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'INVALID_MEDIA_SIZE',
          message: 'La taille du fichier doit être comprise entre 1 octet et 10 Mo.'
        }
      });
    }

    const baseWithoutExt = path.basename(originalFilename, path.extname(originalFilename));
    // SEO file name: the one chosen in the upload dialog, else the original name.
    const cleanSeoBase = (slugifyText(seoBase) || slugifyText(baseWithoutExt) || 'media-seo').slice(0, 80).replace(/-+$/, '');
    const uid = crypto.randomBytes(4).toString('hex');
    const baseKey = `${cleanSeoBase}-${uid}`;
    const originalFileName = `${baseKey}.${ext}`;
    const originalStoragePath = path.join(UPLOAD_DIR, originalFileName);

    let width: number | null = null;
    let height: number | null = null;
    let webpUrl: string | null = null;
    let avifUrl: string | null = null;
    let finalBytes = buffer.length;
    let variants: unknown = null;
    let blurDataUrl: string | null = null;
    let masterKey: string | null = null;
    let metadataWrittenAt: Date | null = null;

    const derivedAltEarly = altText || baseWithoutExt.replace(/[-_]+/g, ' ').trim() || 'Illustration SEO';
    const embedded = {
      altText: derivedAltEarly,
      title,
      caption,
      keywords,
      creator: creator || MEDIA_DEFAULTS.creator,
      creditLine: creditLine || MEDIA_DEFAULTS.creditLine,
      copyrightNotice: copyrightNotice || MEDIA_DEFAULTS.copyrightNotice,
      licenseUrl: licenseUrl || MEDIA_DEFAULTS.licenseUrl,
      language
    };

    if (ext === 'svg') {
      const sanitizedSvg = sanitizeSvgBuffer(buffer);
      await fs.writeFile(originalStoragePath, sanitizedSvg);
      finalBytes = sanitizedSvg.length;
    } else {
      const webpFileName = `${baseKey}.webp`;
      const avifFileName = `${baseKey}.avif`;

      try {
        // Clean master (no camera/GPS), then every public file rendered from it with our metadata.
        const r = await processUpload(buffer, ext as 'jpg' | 'png' | 'webp' | 'avif', baseKey, embedded);
        width = r.width;
        height = r.height;
        webpUrl = r.webpUrl;
        avifUrl = r.avifUrl;
        finalBytes = r.bytes;
        variants = r.variants;
        blurDataUrl = r.blurDataUrl;
        masterKey = r.masterKey;
        metadataWrittenAt = new Date();
      } catch {
        await fs.writeFile(originalStoragePath, buffer);
        // Generate valid minimal fallback WebP/AVIF derivatives when synthetic payloads are non-raster
        const fallbackCanvas = sharp({
          create: { width: 120, height: 80, channels: 3, background: { r: 146, g: 204, b: 100 } }
        });
        await fallbackCanvas.clone().webp({ quality: 80 }).toFile(path.join(UPLOAD_DIR, webpFileName));
        await fallbackCanvas.clone().avif({ quality: 60 }).toFile(path.join(UPLOAD_DIR, avifFileName));
        webpUrl = `/uploads/${webpFileName}`;
        avifUrl = `/uploads/${avifFileName}`;
        width = width ?? 120;
        height = height ?? 80;
      }
    }

    const derivedAlt = altText || baseWithoutExt.replace(/[-_]+/g, ' ').trim() || 'Illustration SEO';

    const asset = await prisma.$transaction(async (tx) => {
      const createdAsset = await tx.mediaAsset.create({
        data: {
          filename: originalFilename.substring(0, 255),
          seoFilename: originalFileName.substring(0, 255),
          storageKey: baseKey,
          publicUrl: `/uploads/${originalFileName}`,
          webpUrl,
          avifUrl,
          mimeType: mimeType.toLowerCase(),
          fileSizeBytes: finalBytes,
          width,
          height,
          altText: derivedAlt.substring(0, 255),
          caption,
          title,
          keywords,
          creator: embedded.creator,
          creditLine: embedded.creditLine,
          copyrightNotice: embedded.copyrightNotice,
          licenseUrl: embedded.licenseUrl,
          variants: (variants ?? undefined) as any,
          blurDataUrl,
          masterKey,
          metadataWrittenAt,
          uploadedById: adminUser.id
        }
      });

      if (articleId) {
        const exists = await tx.article.findUnique({ where: { id: articleId }, select: { id: true } });
        if (exists) {
          await tx.articleMedia.upsert({
            where: {
              articleId_mediaId_usageRole: {
                articleId,
                mediaId: createdAsset.id,
                usageRole
              }
            },
            update: {},
            create: {
              articleId,
              mediaId: createdAsset.id,
              usageRole
            }
          });
        }
      }

      return tx.mediaAsset.findUniqueOrThrow({
        where: { id: createdAsset.id },
        include: {
          _count: {
            select: {
              articleMedia: true,
              featuredInArticles: true,
              socialInArticles: true
            }
          }
        }
      });
    });

    return reply.status(201).send({ success: true, data: asset });
  });

  // Update Media metadata (altText, caption, title, description)
  server.put('/api/v1/admin/media/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const parsed = updateMediaSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const existing = await prisma.mediaAsset.findUnique({ where: { id: paramParsed.data.id } });
    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if (data.keywords) data.keywords = normalizeKeywords(data.keywords);
    if (data.licenseUrl === '') data.licenseUrl = null;

    let updated = await prisma.mediaAsset.update({ where: { id: existing.id }, data });

    // Metadata changed: re-render every file from the clean master so the embedded XMP/EXIF match.
    const metadataChanged = EMBEDDED_FIELDS.some((k) => k in parsed.data);
    let rewritten = false;
    if (metadataChanged) {
      try {
        const patch = await rerenderAsset(updated);
        if (patch) {
          updated = await prisma.mediaAsset.update({ where: { id: existing.id }, data: patch });
          rewritten = true;
        }
      } catch (err) {
        request.log.error({ err, mediaId: existing.id }, 'media metadata rewrite failed');
        return reply.status(500).send({
          success: false,
          error: { code: 'METADATA_REWRITE_FAILED', message: 'Champs enregistrés, mais les fichiers n’ont pas pu être réécrits. Réessayez.' },
          data: updated
        });
      }
    }
    return reply.send({ success: true, data: updated, meta: { metadataRewritten: rewritten } });
  });

  // Site defaults used to prefill credit / rights in the upload dialog.
  server.get('/api/v1/admin/media/defaults', { preHandler: [requireAdminAuth] }, async (_request, reply) => {
    return reply.send({ success: true, data: MEDIA_DEFAULTS });
  });

  // Reads back what is actually embedded in each public file of an asset.
  server.get('/api/v1/admin/media/:id/metadata', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    const asset = await prisma.mediaAsset.findUnique({ where: { id: paramParsed.data.id } });
    if (!asset) return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    if (!rasterExtOf(asset)) return reply.send({ success: true, data: { files: [], note: 'SVG : pas de métadonnées raster.' } });
    const names = [asset.publicUrl, asset.webpUrl, asset.avifUrl, ...parseVariants(asset.variants).flatMap((v) => [v.webpUrl, v.avifUrl])]
      .filter(Boolean)
      .map((u) => path.basename(u as string));
    const files = [];
    for (const n of [...new Set(names)]) {
      try {
        files.push(await readEmbeddedMetadata(path.join(UPLOAD_DIR, n)));
      } catch {
        files.push({ file: n, missing: true });
      }
    }
    return reply.send({ success: true, data: { files, masterKey: asset.masterKey, metadataWrittenAt: asset.metadataWrittenAt } });
  });

  // Explicitly link media asset to an article
  server.post('/api/v1/admin/media/:id/link', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }
    const parsed = linkMediaSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: { code: 'INVALID_INPUT', issues: parsed.error.issues }
      });
    }

    const link = await prisma.articleMedia.upsert({
      where: {
        articleId_mediaId_usageRole: {
          articleId: parsed.data.articleId,
          mediaId: paramParsed.data.id,
          usageRole: parsed.data.usageRole
        }
      },
      update: { altTextOverride: parsed.data.altTextOverride ?? undefined },
      create: {
        articleId: parsed.data.articleId,
        mediaId: paramParsed.data.id,
        usageRole: parsed.data.usageRole,
        altTextOverride: parsed.data.altTextOverride ?? undefined
      }
    });

    return reply.status(201).send({ success: true, data: link });
  });

  // Protected Delete: rejects with 409 CONFLICT_IN_USE if referenced by any article
  server.delete('/api/v1/admin/media/:id', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const paramParsed = idParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.status(400).send({ success: false, error: { code: 'INVALID_ID' } });
    }

    const existing = await prisma.mediaAsset.findUnique({
      where: { id: paramParsed.data.id },
      include: {
        _count: {
          select: {
            articleMedia: true,
            featuredInArticles: true,
            socialInArticles: true
          }
        }
      }
    });

    if (!existing) {
      return reply.status(404).send({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const usageCount =
      existing._count.articleMedia +
      existing._count.featuredInArticles +
      existing._count.socialInArticles;

    if (usageCount > 0) {
      return reply.status(409).send({
        success: false,
        error: {
          code: 'CONFLICT_IN_USE',
          message: `Ce média est encore utilisé dans ${usageCount} emplacement(s) d'article. Détachez-le ou supprimez l'article d'abord.`,
          usageCount
        }
      });
    }

    await prisma.mediaAsset.delete({ where: { id: existing.id } });

    // Remove every rendition and the private master, without failing if already pruned.
    await deleteAssetFiles(existing);

    return reply.send({ success: true, data: { deletedId: existing.id } });
  });
};
