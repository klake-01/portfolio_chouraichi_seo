/**
 * Image pipeline tests (node:test). Run inside the backend image, where sharp is installed:
 *   node --test dist/tests/
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
sharp.cache(false);
import {
  VARIANT_WIDTHS,
  asciiFold,
  buildSrcSets,
  buildXmp,
  createMaster,
  enrichArticleFigures,
  figureMediaIds,
  normalizeKeywords,
  readEmbeddedMetadata,
  renderPublicFiles
} from '../utils/imagePipeline.js';
import { buildImageObject, generateArticleJsonLd } from '../utils/schemaGenerator.js';

const META = {
  altText: 'Consultant SEO analysant un rapport Core Web Vitals',
  title: 'Délais SEO au Maroc',
  caption: 'Étapes réalistes pour un site neuf',
  keywords: ['référencement naturel', 'SEO Maroc', 'seo maroc', ' Core Web Vitals '],
  creator: 'Yassine Chouraichi',
  creditLine: 'Yassine Chouraichi, www.yassinechouraichi.com',
  copyrightNotice: '© 2026 Yassine Chouraichi',
  licenseUrl: 'https://www.yassinechouraichi.com/legal-notice/',
  language: 'fr'
};

/** A JPEG straight out of a "camera": make/model and GPS position in EXIF. */
async function cameraJpeg(width = 2000, height = 1200) {
  return sharp({ create: { width, height, channels: 3, background: '#7aa35a' } })
    .jpeg()
    .withExif({
      IFD0: { Make: 'CameraCo', Model: 'X100', Artist: 'Someone Else' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '33/1 35/1 0/1', GPSLongitudeRef: 'W', GPSLongitude: '7/1 37/1 0/1' }
    })
    .toBuffer();
}

test('keywords are trimmed, de-duplicated case-insensitively and capped', () => {
  assert.deepEqual(normalizeKeywords(META.keywords), ['référencement naturel', 'SEO Maroc', 'Core Web Vitals']);
  assert.deepEqual(normalizeKeywords('a, b;c\nA'), ['a', 'b', 'c']);
  assert.equal(normalizeKeywords(Array.from({ length: 40 }, (_, i) => `k${i}`)).length, 20);
});

test('EXIF strings are folded to ASCII', () => {
  assert.equal(asciiFold('© 2026 Équipe – référencement'), '(c) 2026 Equipe - referencement');
});

test('XMP carries Dublin Core, IPTC and PLUS fields, escaped', () => {
  const xmp = buildXmp({ ...META, title: 'A & B <test>' });
  assert.match(xmp, /<dc:title>.*A &amp; B &lt;test&gt;/);
  assert.match(xmp, /<dc:subject><rdf:Bag><rdf:li>référencement naturel<\/rdf:li>/);
  assert.match(xmp, /<Iptc4xmpCore:AltTextAccessibility>/);
  assert.match(xmp, /<photoshop:Credit>Yassine Chouraichi, www.yassinechouraichi.com<\/photoshop:Credit>/);
  assert.match(xmp, /<xmpRights:WebStatement>https:\/\/www.yassinechouraichi.com\/legal-notice\/<\/xmpRights:WebStatement>/);
  assert.match(xmp, /<plus:LicensorURL>/);
});

test('upload pipeline: strips camera/GPS, renders responsive AVIF/WebP, embeds metadata in every file', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'media-'));
  try {
    const source = await cameraJpeg();
    const before = await sharp(source).metadata();
    assert.ok(before.exif, 'fixture has EXIF');

    const master = await createMaster(source, dir, 'test-image');
    const masterMeta = await readEmbeddedMetadata(master.file);
    assert.equal(masterMeta.hasExif, false, 'master has no EXIF');
    assert.equal(masterMeta.hasXmp, false, 'master has no XMP');

    const r = await renderPublicFiles(master.file, dir, 'test-image', 'jpg', META);
    assert.equal(r.width, 2000);
    assert.deepEqual(
      r.variants.map((v) => v.width),
      VARIANT_WIDTHS.filter((w) => w < 2000)
    );
    // original + full webp + full avif + 2 per variant
    assert.equal(r.files.length, 3 + r.variants.length * 2);
    assert.match(r.blurDataUrl, /^data:image\/webp;base64,/);

    for (const name of r.files) {
      const m = await readEmbeddedMetadata(path.join(dir, name));
      assert.equal(m.hasGps, false, `${name}: no GPS`);
      assert.equal(m.cameraMake, false, `${name}: no camera make`);
      assert.equal(m.exifArtist, 'Yassine Chouraichi', `${name}: EXIF Artist`);
      assert.equal(m.exifCopyright, '(c) 2026 Yassine Chouraichi', `${name}: EXIF Copyright`);
      assert.equal(m.xmp.title, META.title, `${name}: XMP title`);
      assert.equal(m.xmp.altText, META.altText, `${name}: IPTC alt text`);
      assert.deepEqual(m.xmp.keywords, ['référencement naturel', 'SEO Maroc', 'Core Web Vitals'], `${name}: XMP keywords`);
      assert.equal(m.xmp.creator, 'Yassine Chouraichi', `${name}: XMP creator`);
      assert.equal(m.xmp.rights, '© 2026 Yassine Chouraichi', `${name}: XMP rights`);
      assert.equal(m.xmp.credit, META.creditLine, `${name}: IPTC credit line`);
      assert.equal(m.xmp.webStatement, META.licenseUrl, `${name}: web statement`);
      assert.equal(m.xmp.licensorUrl, META.licenseUrl, `${name}: licensor URL`);
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('metadata rewrite re-renders from the master with the new values', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'media-'));
  try {
    const master = await createMaster(await cameraJpeg(900, 600), dir, 'rewrite');
    await renderPublicFiles(master.file, dir, 'rewrite', 'png', META);
    const r2 = await renderPublicFiles(master.file, dir, 'rewrite', 'png', { ...META, title: 'Nouveau titre', keywords: ['audit seo'] });
    assert.deepEqual(r2.variants.map((v) => v.width), [480, 768]);
    for (const name of r2.files) {
      const m = await readEmbeddedMetadata(path.join(dir, name));
      assert.equal(m.xmp.title, 'Nouveau titre', name);
      assert.deepEqual(m.xmp.keywords, ['audit seo'], name);
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('small images get no upscaled variants', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'media-'));
  try {
    const master = await createMaster(await cameraJpeg(400, 300), dir, 'small');
    const r = await renderPublicFiles(master.file, dir, 'small', 'webp', META);
    assert.equal(r.variants.length, 0);
    assert.equal(r.files.length, 2, 'webp original + avif');
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

const ASSET = {
  id: '11111111-2222-3333-4444-555555555555',
  publicUrl: '/uploads/a.png',
  webpUrl: '/uploads/a.webp',
  avifUrl: '/uploads/a.avif',
  width: 1672,
  height: 941,
  altText: 'Alt par défaut',
  variants: [
    { width: 768, height: 432, webpUrl: '/uploads/a-768.webp', avifUrl: '/uploads/a-768.avif' },
    { width: 480, height: 270, webpUrl: '/uploads/a-480.webp', avifUrl: '/uploads/a-480.avif' }
  ]
};

test('srcset lists widths ascending and ends with the full-size file', () => {
  const sets = buildSrcSets(ASSET)!;
  assert.equal(sets.webp, '/uploads/a-480.webp 480w, /uploads/a-768.webp 768w, /uploads/a.webp 1672w');
  assert.equal(sets.avif, '/uploads/a-480.avif 480w, /uploads/a-768.avif 768w, /uploads/a.avif 1672w');
});

test('article figures become responsive pictures, keeping the article alt and caption', () => {
  const html = `<p>x</p><figure data-media-id="${ASSET.id}"><picture><source srcset="/uploads/a.avif" type="image/avif" /><img src="/uploads/a.png" alt="Alt de l’article" loading="lazy" /></picture><figcaption>Légende</figcaption></figure>`;
  assert.deepEqual(figureMediaIds(html), [ASSET.id]);
  const out = enrichArticleFigures(html, new Map([[ASSET.id, ASSET]]));
  assert.match(out, /<source type="image\/avif" srcset="\/uploads\/a-480.avif 480w, \/uploads\/a-768.avif 768w, \/uploads\/a.avif 1672w" sizes="/);
  assert.match(out, /<source type="image\/webp" srcset="/);
  assert.match(out, /<img src="\/uploads\/a.webp" alt="Alt de l’article" width="1672" height="941" loading="lazy" decoding="async" \/>/);
  assert.match(out, /<figcaption>Légende<\/figcaption><\/figure>$/);
  assert.equal(enrichArticleFigures(html, new Map()), html, 'unknown media left untouched');
});

test('empty image blocks are dropped instead of publishing <img src="">', () => {
  const html = '<p>a</p><figure data-media-id=""><picture><img src="" alt="" loading="lazy" /></picture></figure><ul><li>b</li></ul>';
  assert.equal(enrichArticleFigures(html, new Map()), '<p>a</p><ul><li>b</li></ul>');
});

test('BlogPosting.image becomes ImageObjects with credit and licence', () => {
  const img = buildImageObject({
    url: 'https://www.yassinechouraichi.com/uploads/a.webp',
    width: 1672,
    height: 941,
    creator: 'Yassine Chouraichi',
    creditText: 'Yassine Chouraichi, www.yassinechouraichi.com',
    copyrightNotice: '© 2026 Yassine Chouraichi',
    license: 'https://www.yassinechouraichi.com/legal-notice/',
    representativeOfPage: true
  });
  assert.equal(img['@type'], 'ImageObject');
  assert.deepEqual(img.creator, { '@type': 'Person', name: 'Yassine Chouraichi' });
  assert.equal(img.acquireLicensePage, 'https://www.yassinechouraichi.com/legal-notice/');
  assert.equal(img.representativeOfPage, true);

  const bundle = generateArticleJsonLd({
    title: 'T',
    slug: 't',
    images: [{ url: 'https://www.yassinechouraichi.com/uploads/a.webp', creator: 'Y' }]
  });
  const posting = (bundle.jsonLd['@graph'] as any[]).find((n) => n['@type'] === 'BlogPosting');
  assert.ok(Array.isArray(posting.image));
  assert.equal(posting.image[0]['@type'], 'ImageObject');

  const noImages = generateArticleJsonLd({ title: 'T', slug: 't', featuredImageUrl: 'https://x/y.webp' });
  const p2 = (noImages.jsonLd['@graph'] as any[]).find((n) => n['@type'] === 'BlogPosting');
  assert.equal(p2.image?.['@type'], 'ImageObject', 'emits structured ImageObject for featuredImageUrl');
  assert.equal(p2.image?.url, 'https://x/y.webp', 'preserves featuredImageUrl on fallback ImageObject');
});
