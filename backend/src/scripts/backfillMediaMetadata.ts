/**
 * Backfill: brings media uploaded before the SEO pipeline up to date.
 *
 * For every raster asset without a master (or all of them with --force):
 *   - builds the private lossless master from the public original (drops camera/GPS metadata),
 *   - re-renders the original, full-size WebP/AVIF and responsive widths with embedded XMP/IPTC/EXIF,
 *   - fills default creator / credit / copyright / licence when empty,
 *   - stores variants, blur placeholder and dimensions.
 * File names are unchanged (<storageKey>.<ext>), so article HTML keeps working.
 *
 * Usage (inside the backend container):
 *   node dist/scripts/backfillMediaMetadata.js --dry-run
 *   node dist/scripts/backfillMediaMetadata.js
 *   node dist/scripts/backfillMediaMetadata.js --force
 */
import { PrismaClient } from '@prisma/client';
import fs from 'node:fs/promises';
import path from 'node:path';
import { MEDIA_DEFAULTS } from '../utils/imagePipeline.js';
import { UPLOAD_DIR, rasterExtOf, rerenderAsset } from '../utils/mediaService.js';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const force = args.has('--force');

async function main() {
  const prisma = new PrismaClient();
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'asc' } });
  let done = 0;
  let skipped = 0;
  let failed = 0;

  for (const asset of assets) {
    const ext = rasterExtOf(asset);
    const label = `${asset.seoFilename} (${asset.id.slice(0, 8)})`;
    if (!ext) {
      console.log(`skip   ${label}: not a raster image`);
      skipped++;
      continue;
    }
    if (asset.masterKey && !force) {
      console.log(`skip   ${label}: already processed`);
      skipped++;
      continue;
    }
    const source = path.join(UPLOAD_DIR, path.basename(asset.publicUrl));
    const exists = await fs
      .access(source)
      .then(() => true)
      .catch(() => false);
    if (!exists) {
      console.log(`fail   ${label}: original file missing (${source})`);
      failed++;
      continue;
    }
    if (dryRun) {
      console.log(`would  ${label}: master + ${ext.toUpperCase()}/WebP/AVIF + responsive widths, metadata embedded`);
      done++;
      continue;
    }
    try {
      // Fill the rights defaults first so they are both stored and embedded.
      const withDefaults = await prisma.mediaAsset.update({
        where: { id: asset.id },
        data: {
          creator: asset.creator || MEDIA_DEFAULTS.creator,
          creditLine: asset.creditLine || MEDIA_DEFAULTS.creditLine,
          copyrightNotice: asset.copyrightNotice || MEDIA_DEFAULTS.copyrightNotice,
          licenseUrl: asset.licenseUrl || MEDIA_DEFAULTS.licenseUrl
        }
      });
      const patch = await rerenderAsset(withDefaults);
      if (patch) await prisma.mediaAsset.update({ where: { id: asset.id }, data: patch });
      const variants = Array.isArray((patch as any)?.variants) ? (patch as any).variants.length : 0;
      console.log(`done   ${label}: ${variants} responsive width(s), ${(patch as any)?.fileSizeBytes ?? '?'} bytes original`);
      done++;
    } catch (err: any) {
      console.log(`fail   ${label}: ${err?.message || err}`);
      failed++;
    }
  }

  console.log(`\n${dryRun ? 'Dry run: ' : ''}${done} ${dryRun ? 'to process' : 'processed'}, ${skipped} skipped, ${failed} failed (of ${assets.length}).`);
  await prisma.$disconnect();
  if (failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
