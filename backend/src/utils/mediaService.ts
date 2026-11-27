import fs from 'node:fs/promises';
import path from 'node:path';
import type { MediaAsset, Prisma } from '@prisma/client';
import {
  MEDIA_DEFAULTS,
  assetFileNames,
  createMaster,
  masterPath,
  normalizeKeywords,
  renderPublicFiles,
  type ImageMetadataInput
} from './imagePipeline.js';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || '/app/uploads');

type Raster = 'jpg' | 'png' | 'webp' | 'avif';

export const rasterExtOf = (asset: Pick<MediaAsset, 'publicUrl'>): Raster | null => {
  const ext = path.extname(asset.publicUrl).slice(1).toLowerCase();
  return ext === 'jpg' || ext === 'jpeg' ? 'jpg' : ext === 'png' || ext === 'webp' || ext === 'avif' ? (ext as Raster) : null;
};

/** Metadata to embed for an asset: its own fields, falling back to the site defaults for rights. */
export function metadataFor(
  asset: Pick<MediaAsset, 'altText' | 'title' | 'caption' | 'keywords' | 'creator' | 'creditLine' | 'copyrightNotice' | 'licenseUrl'>,
  language?: string | null
): ImageMetadataInput {
  return {
    altText: asset.altText,
    title: asset.title,
    caption: asset.caption,
    keywords: normalizeKeywords(asset.keywords),
    creator: asset.creator || MEDIA_DEFAULTS.creator,
    creditLine: asset.creditLine || MEDIA_DEFAULTS.creditLine,
    copyrightNotice: asset.copyrightNotice || MEDIA_DEFAULTS.copyrightNotice,
    licenseUrl: asset.licenseUrl || MEDIA_DEFAULTS.licenseUrl,
    language
  };
}

/** Upload path: build the clean master, then render every public file with metadata. */
export async function processUpload(buffer: Buffer, ext: Raster, key: string, meta: ImageMetadataInput) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await createMaster(buffer, UPLOAD_DIR, key);
  const result = await renderPublicFiles(masterPath(UPLOAD_DIR, key), UPLOAD_DIR, key, ext, meta);
  return { ...result, masterKey: key };
}

/**
 * Re-renders an existing asset from its master with its current metadata.
 * Assets that predate the pipeline get a master built from their public original first (backfill),
 * which also removes any camera/GPS metadata that original carried.
 */
export async function rerenderAsset(asset: MediaAsset): Promise<Prisma.MediaAssetUpdateInput | null> {
  const ext = rasterExtOf(asset);
  if (!ext) return null; // SVG and unknown formats carry no raster metadata
  const key = asset.storageKey;
  let master = masterPath(UPLOAD_DIR, key);
  const hasMaster = await fs
    .access(master)
    .then(() => true)
    .catch(() => false);
  if (!hasMaster) {
    const source = path.join(UPLOAD_DIR, path.basename(asset.publicUrl));
    const buf = await fs.readFile(source);
    master = (await createMaster(buf, UPLOAD_DIR, key)).file;
  }
  const r = await renderPublicFiles(master, UPLOAD_DIR, key, ext, metadataFor(asset));
  return {
    publicUrl: r.publicUrl,
    webpUrl: r.webpUrl,
    avifUrl: r.avifUrl,
    width: r.width,
    height: r.height,
    fileSizeBytes: r.bytes,
    variants: r.variants as unknown as Prisma.InputJsonValue,
    blurDataUrl: r.blurDataUrl,
    masterKey: key,
    metadataWrittenAt: new Date()
  };
}

export async function deleteAssetFiles(asset: Pick<MediaAsset, 'storageKey' | 'publicUrl' | 'webpUrl' | 'avifUrl'>) {
  const ext = path.extname(asset.publicUrl).slice(1) || 'png';
  const names = new Set([...assetFileNames(asset.storageKey, ext), ...[asset.publicUrl, asset.webpUrl, asset.avifUrl].filter(Boolean).map((u) => path.basename(u!))]);
  for (const n of names) await fs.unlink(path.join(UPLOAD_DIR, n)).catch(() => undefined);
  await fs.unlink(masterPath(UPLOAD_DIR, asset.storageKey)).catch(() => undefined);
}
