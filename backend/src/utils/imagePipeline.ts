/**
 * SEO image pipeline.
 *
 * 1. Every raster upload becomes a private, metadata-free, auto-oriented lossless master
 *    (`<UPLOAD_DIR>/_masters/<key>.webp`, unreachable from /uploads/:filename which only serves top-level names).
 *    Camera EXIF, GPS and any third-party XMP/IPTC are dropped at this step.
 * 2. Every public file is rendered from that master: the original format, a full-size WebP + AVIF,
 *    and responsive WebP + AVIF widths. Each one carries our own metadata:
 *      - XMP: Dublin Core (title, description, subject keywords, creator, rights),
 *        IPTC Photo Metadata in its XMP form (Iptc4xmpCore alt text, photoshop:Credit,
 *        xmpRights:WebStatement, plus:Licensor URL), the fields Google Images reads for credit and licensing;
 *      - EXIF IFD0: ImageDescription, Artist, Copyright (ASCII-folded, EXIF strings are ASCII).
 * 3. Editing metadata re-renders from the master: no generational loss, however many edits.
 *
 * Note: the legacy binary IPTC-IIM block is not written (libvips cannot); the same IPTC fields are
 * carried in XMP, which is the IPTC standard's current serialisation and what Google documents.
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

export const VARIANT_WIDTHS = [480, 768, 1200, 1600] as const;
export const MAX_DIMENSION = 2400;
export const MASTER_DIR = '_masters';

export interface ImageMetadataInput {
  title?: string | null;
  altText: string;
  caption?: string | null;
  keywords?: string[];
  creator?: string | null;
  creditLine?: string | null;
  copyrightNotice?: string | null;
  licenseUrl?: string | null;
  language?: string | null;
}

export interface ImageVariant {
  width: number;
  height: number;
  webpUrl: string;
  avifUrl: string;
}

export interface RenderResult {
  width: number;
  height: number;
  publicUrl: string;
  webpUrl: string;
  avifUrl: string;
  variants: ImageVariant[];
  bytes: number;
  blurDataUrl: string;
  files: string[];
}

export const MEDIA_DEFAULTS = {
  creator: process.env.MEDIA_DEFAULT_CREATOR || 'Yassine Chouraichi',
  creditLine: process.env.MEDIA_DEFAULT_CREDIT || 'Yassine Chouraichi, www.yassinechouraichi.com',
  copyrightNotice: process.env.MEDIA_DEFAULT_COPYRIGHT || `© ${new Date().getFullYear()} Yassine Chouraichi`,
  licenseUrl: process.env.MEDIA_DEFAULT_LICENSE_URL || 'https://www.yassinechouraichi.com/legal-notice/'
};

// ------------------------------------------------------------------ metadata builders

const xmlEscape = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** EXIF ASCII tags: fold accents, drop anything outside printable ASCII. */
export const asciiFold = (v: string) =>
  v
    .replace(/©/g, '(c)')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7E]/g, '')
    .trim();

export function normalizeKeywords(input: unknown): string[] {
  const raw = Array.isArray(input) ? input : typeof input === 'string' ? input.split(/[,;\n]/) : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of raw) {
    const v = String(k).trim().replace(/\s+/g, ' ').slice(0, 64);
    const key = v.toLowerCase();
    if (v && !seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
    if (out.length >= 20) break;
  }
  return out;
}

export function buildXmp(meta: ImageMetadataInput): string {
  const lang = meta.language === 'en' ? 'en' : meta.language === 'fr' ? 'fr' : 'x-default';
  const alt = (v: string) =>
    `<rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(v)}</rdf:li>${lang !== 'x-default' ? `<rdf:li xml:lang="${lang}">${xmlEscape(v)}</rdf:li>` : ''}</rdf:Alt>`;
  const title = (meta.title || '').trim();
  const description = (meta.caption || '').trim() || meta.altText.trim();
  const keywords = normalizeKeywords(meta.keywords || []);
  const parts: string[] = [];
  if (title) parts.push(`<dc:title>${alt(title)}</dc:title>`, `<photoshop:Headline>${xmlEscape(title)}</photoshop:Headline>`);
  if (description) parts.push(`<dc:description>${alt(description)}</dc:description>`);
  if (meta.altText.trim()) parts.push(`<Iptc4xmpCore:AltTextAccessibility>${alt(meta.altText.trim())}</Iptc4xmpCore:AltTextAccessibility>`);
  if (keywords.length) parts.push(`<dc:subject><rdf:Bag>${keywords.map((k) => `<rdf:li>${xmlEscape(k)}</rdf:li>`).join('')}</rdf:Bag></dc:subject>`);
  if (meta.creator) parts.push(`<dc:creator><rdf:Seq><rdf:li>${xmlEscape(meta.creator)}</rdf:li></rdf:Seq></dc:creator>`);
  if (meta.copyrightNotice) parts.push(`<dc:rights>${alt(meta.copyrightNotice)}</dc:rights>`, `<xmpRights:Marked>True</xmpRights:Marked>`);
  if (meta.creditLine) parts.push(`<photoshop:Credit>${xmlEscape(meta.creditLine)}</photoshop:Credit>`);
  if (meta.licenseUrl) {
    parts.push(
      `<xmpRights:WebStatement>${xmlEscape(meta.licenseUrl)}</xmpRights:WebStatement>`,
      `<plus:Licensor><rdf:Seq><rdf:li rdf:parseType="Resource"><plus:LicensorURL>${xmlEscape(meta.licenseUrl)}</plus:LicensorURL></rdf:li></rdf:Seq></plus:Licensor>`
    );
  }
  return (
    `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>` +
    `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">` +
    `<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"` +
    ` xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/"` +
    ` xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/">` +
    parts.join('') +
    `</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`
  );
}

export function buildExif(meta: ImageMetadataInput): Record<string, Record<string, string>> {
  const ifd0: Record<string, string> = {};
  const description = asciiFold(meta.altText || '');
  if (description) ifd0.ImageDescription = description.slice(0, 250);
  if (meta.creator) ifd0.Artist = asciiFold(meta.creator).slice(0, 120);
  if (meta.copyrightNotice) ifd0.Copyright = asciiFold(meta.copyrightNotice).slice(0, 200);
  ifd0.Software = 'www.yassinechouraichi.com media pipeline';
  return { IFD0: ifd0 };
}

// ------------------------------------------------------------------ master + rendering

export const masterPath = (uploadDir: string, key: string) => path.join(uploadDir, MASTER_DIR, `${key}.webp`);

/** Auto-oriented, capped, lossless and metadata-free copy of the upload. */
export async function createMaster(input: Buffer, uploadDir: string, key: string): Promise<{ width: number; height: number; file: string }> {
  await fs.mkdir(path.join(uploadDir, MASTER_DIR), { recursive: true });
  const file = masterPath(uploadDir, key);
  const info = await sharp(input, { failOn: 'error' })
    .rotate()
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .webp({ lossless: true, effort: 4 })
    .toFile(file);
  return { width: info.width, height: info.height, file };
}

type OriginalFormat = 'jpg' | 'png' | 'webp' | 'avif';

const encode = (img: sharp.Sharp, format: OriginalFormat | 'webp-variant' | 'avif-variant') => {
  switch (format) {
    case 'jpg':
      return img.jpeg({ quality: 88, mozjpeg: true });
    case 'png':
      return img.png({ compressionLevel: 9, palette: false });
    case 'webp':
    case 'webp-variant':
      return img.webp({ quality: 82, effort: 5 });
    case 'avif':
    case 'avif-variant':
      return img.avif({ quality: 58, effort: 4 });
  }
};

/**
 * Renders every public file for one asset from its master, with metadata embedded.
 * File names are stable (`<key>.<ext>`, `<key>-<w>.webp|avif`) so re-rendering never breaks article HTML.
 */
export async function renderPublicFiles(
  masterFile: string,
  uploadDir: string,
  key: string,
  originalExt: OriginalFormat,
  meta: ImageMetadataInput
): Promise<RenderResult> {
  const xmp = buildXmp(meta);
  const exif = buildExif(meta);
  const base = sharp(masterFile);
  const { width = 0, height = 0 } = await base.metadata();
  const files: string[] = [];
  let bytes = 0;

  const write = async (name: string, resizeTo: number | null, format: Parameters<typeof encode>[1]) => {
    let img = sharp(masterFile);
    if (resizeTo) img = img.resize({ width: resizeTo, withoutEnlargement: true });
    const info = await encode(img, format).withExif(exif).withXmp(xmp).toFile(path.join(uploadDir, name));
    files.push(name);
    return info;
  };

  const original = await write(`${key}.${originalExt}`, null, originalExt);
  bytes = original.size;
  if (originalExt !== 'webp') await write(`${key}.webp`, null, 'webp');
  if (originalExt !== 'avif') await write(`${key}.avif`, null, 'avif');

  const variants: ImageVariant[] = [];
  for (const w of VARIANT_WIDTHS) {
    if (w >= width) continue;
    const info = await write(`${key}-${w}.webp`, w, 'webp-variant');
    await write(`${key}-${w}.avif`, w, 'avif-variant');
    variants.push({ width: info.width, height: info.height, webpUrl: `/uploads/${key}-${w}.webp`, avifUrl: `/uploads/${key}-${w}.avif` });
  }

  const blur = await sharp(masterFile).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();

  return {
    width,
    height,
    publicUrl: `/uploads/${key}.${originalExt}`,
    webpUrl: `/uploads/${key}.webp`,
    avifUrl: `/uploads/${key}.avif`,
    variants,
    bytes,
    blurDataUrl: `data:image/webp;base64,${blur.toString('base64')}`,
    files
  };
}

/** All file names an asset may own on disk (for deletion and cleanup). */
export function assetFileNames(key: string, ext: string): string[] {
  const names = [`${key}.${ext}`, `${key}.webp`, `${key}.avif`];
  for (const w of VARIANT_WIDTHS) names.push(`${key}-${w}.webp`, `${key}-${w}.avif`);
  return [...new Set(names)];
}

export function extensionFor(mime: string): OriginalFormat | 'svg' | null {
  const m = mime.toLowerCase();
  if (m === 'image/jpeg' || m === 'image/jpg') return 'jpg';
  if (m === 'image/png') return 'png';
  if (m === 'image/webp') return 'webp';
  if (m === 'image/avif') return 'avif';
  if (m === 'image/svg+xml') return 'svg';
  return null;
}

// ------------------------------------------------------------------ read-back

export interface EmbeddedMetadata {
  file: string;
  format: string | null;
  bytes: number;
  width: number | null;
  height: number | null;
  hasExif: boolean;
  hasGps: boolean;
  cameraMake: boolean;
  exifArtist: string | null;
  exifCopyright: string | null;
  exifDescription: string | null;
  hasXmp: boolean;
  xmp: {
    title: string | null;
    description: string | null;
    altText: string | null;
    keywords: string[];
    creator: string | null;
    rights: string | null;
    credit: string | null;
    webStatement: string | null;
    licensorUrl: string | null;
  };
}

const firstLi = (block?: string | null) => {
  if (!block) return null;
  const m = block.match(/<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/);
  return m ? decodeXml(m[1]) : null;
};
const decodeXml = (v: string) => v.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? m[1] : null;
};

/** Pulls a NUL-terminated ASCII EXIF value that follows a known string we wrote; good enough for verification. */
function exifAscii(exif: Buffer | undefined, tagId: number): string | null {
  if (!exif) return null;
  // Minimal TIFF IFD0 walk: enough to read our three ASCII tags back.
  const start = exif.indexOf('Exif\0\0') === 0 ? 6 : 0;
  const le = exif.toString('ascii', start, start + 2) === 'II';
  const u16 = (o: number) => (le ? exif.readUInt16LE(start + o) : exif.readUInt16BE(start + o));
  const u32 = (o: number) => (le ? exif.readUInt32LE(start + o) : exif.readUInt32BE(start + o));
  try {
    const ifd = u32(4);
    const count = u16(ifd);
    for (let i = 0; i < count; i++) {
      const e = ifd + 2 + i * 12;
      if (u16(e) !== tagId) continue;
      const n = u32(e + 4);
      const off = n <= 4 ? e + 8 : u32(e + 8);
      return exif.toString('latin1', start + off, start + off + n).replace(/\0+$/, '') || null;
    }
  } catch {
    return null;
  }
  return null;
}

/** IFD0 contains the GPS pointer (0x8825) only when GPS data exists. */
function exifHasTag(exif: Buffer | undefined, tagId: number): boolean {
  if (!exif) return false;
  const start = exif.indexOf('Exif\0\0') === 0 ? 6 : 0;
  const le = exif.toString('ascii', start, start + 2) === 'II';
  try {
    const u16 = (o: number) => (le ? exif.readUInt16LE(start + o) : exif.readUInt16BE(start + o));
    const ifd = le ? exif.readUInt32LE(start + 4) : exif.readUInt32BE(start + 4);
    const count = u16(ifd);
    for (let i = 0; i < count; i++) if (u16(ifd + 2 + i * 12) === tagId) return true;
  } catch {
    return false;
  }
  return false;
}

export async function readEmbeddedMetadata(filePath: string): Promise<EmbeddedMetadata> {
  const [m, stat] = await Promise.all([sharp(filePath).metadata(), fs.stat(filePath)]);
  const xml = m.xmp ? m.xmp.toString('utf8') : '';
  const subject = tag(xml, 'dc:subject');
  return {
    file: path.basename(filePath),
    format: m.format || null,
    bytes: stat.size,
    width: m.width ?? null,
    height: m.height ?? null,
    hasExif: Boolean(m.exif),
    hasGps: exifHasTag(m.exif, 0x8825),
    cameraMake: exifHasTag(m.exif, 0x010f),
    exifArtist: exifAscii(m.exif, 0x013b),
    exifCopyright: exifAscii(m.exif, 0x8298),
    exifDescription: exifAscii(m.exif, 0x010e),
    hasXmp: Boolean(xml),
    xmp: {
      title: firstLi(tag(xml, 'dc:title')),
      description: firstLi(tag(xml, 'dc:description')),
      altText: firstLi(tag(xml, 'Iptc4xmpCore:AltTextAccessibility')),
      keywords: subject ? [...subject.matchAll(/<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/g)].map((x) => decodeXml(x[1])) : [],
      creator: firstLi(tag(xml, 'dc:creator')),
      rights: firstLi(tag(xml, 'dc:rights')),
      credit: (() => {
        const v = tag(xml, 'photoshop:Credit');
        return v ? decodeXml(v) : null;
      })(),
      webStatement: (() => {
        const v = tag(xml, 'xmpRights:WebStatement');
        return v ? decodeXml(v) : null;
      })(),
      licensorUrl: (() => {
        const v = tag(xml, 'plus:LicensorURL');
        return v ? decodeXml(v) : null;
      })()
    }
  };
}

// ------------------------------------------------------------------ public HTML helpers

export interface ResponsiveAsset {
  id: string;
  publicUrl: string;
  webpUrl: string | null;
  avifUrl: string | null;
  width: number | null;
  height: number | null;
  altText: string;
  variants: unknown;
}

export const ARTICLE_IMAGE_SIZES = '(min-width: 768px) 704px, calc(100vw - 32px)';

const escAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function parseVariants(raw: unknown): ImageVariant[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((v: any) => v && typeof v.width === 'number' && typeof v.webpUrl === 'string' && typeof v.avifUrl === 'string')
    .map((v: any) => ({ width: v.width, height: Number(v.height) || 0, webpUrl: v.webpUrl, avifUrl: v.avifUrl }))
    .sort((a, b) => a.width - b.width);
}

/** srcset strings for an asset: responsive widths plus the full-size file. */
export function buildSrcSets(asset: ResponsiveAsset): { avif: string; webp: string } | null {
  const variants = parseVariants(asset.variants);
  if (!asset.width || (!asset.webpUrl && !asset.avifUrl)) return null;
  const list = (k: 'webpUrl' | 'avifUrl', full: string | null) =>
    [...variants.map((v) => `${v[k]} ${v.width}w`), ...(full ? [`${full} ${asset.width}w`] : [])].join(', ');
  return { avif: asset.avifUrl ? list('avifUrl', asset.avifUrl) : '', webp: asset.webpUrl ? list('webpUrl', asset.webpUrl) : '' };
}

/**
 * Rewrites `<figure data-media-id="…">` blocks of stored article HTML into responsive pictures
 * (AVIF + WebP srcset, sizes, intrinsic width/height). The article-specific alt text and caption are kept.
 */
export function enrichArticleFigures(html: string, assets: Map<string, ResponsiveAsset>): string {
  if (!html) return html;
  // Image blocks saved empty in the editor: never publish a broken <img src="">.
  html = html.replace(/<figure data-media-id=""[^>]*>(?:(?!<\/figure>)[\s\S])*?<img src=""(?:(?!<\/figure>)[\s\S])*<\/figure>/g, '');
  if (!assets.size) return html;
  return html.replace(/<figure data-media-id="([^"]+)"([^>]*)>([\s\S]*?)<\/figure>/g, (whole, id: string, rest: string, inner: string) => {
    const asset = assets.get(id);
    if (!asset) return whole;
    const sets = buildSrcSets(asset);
    if (!sets) return whole;
    const altMatch = inner.match(/<img[^>]*\balt="([^"]*)"/);
    const alt = altMatch ? altMatch[1] : escAttr(asset.altText || '');
    const caption = (inner.match(/<figcaption>[\s\S]*?<\/figcaption>/) || [''])[0];
    const src = asset.webpUrl || asset.publicUrl;
    const sources = [
      sets.avif ? `<source type="image/avif" srcset="${escAttr(sets.avif)}" sizes="${ARTICLE_IMAGE_SIZES}" />` : '',
      sets.webp ? `<source type="image/webp" srcset="${escAttr(sets.webp)}" sizes="${ARTICLE_IMAGE_SIZES}" />` : ''
    ].join('');
    const dims = asset.width && asset.height ? ` width="${asset.width}" height="${asset.height}"` : '';
    return `<figure data-media-id="${id}"${rest}><picture>${sources}<img src="${escAttr(src)}" alt="${alt}"${dims} loading="lazy" decoding="async" /></picture>${caption}</figure>`;
  });
}

/** Media ids referenced by `<figure data-media-id>` in HTML. */
export function figureMediaIds(html: string): string[] {
  return [...new Set([...(html || '').matchAll(/<figure data-media-id="([0-9a-f-]{36})"/g)].map((m) => m[1]))];
}

export const absoluteUrl = (u: string) => (/^https?:\/\//.test(u) ? u : `https://www.yassinechouraichi.com${u.startsWith('/') ? '' : '/'}${u}`);
