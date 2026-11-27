import type { CmsMediaAsset } from './types';

/** SEO metadata chosen in the upload dialog, embedded in every rendered file by the backend. */
export interface MediaSeoFields {
  seoFilename: string;
  altText: string;
  title: string;
  caption: string;
  keywords: string[];
  creator: string;
  creditLine: string;
  copyrightNotice: string;
  licenseUrl: string;
  language?: 'fr' | 'en';
}

export interface MediaDefaults {
  creator: string;
  creditLine: string;
  copyrightNotice: string;
  licenseUrl: string;
}

export const FALLBACK_MEDIA_DEFAULTS: MediaDefaults = {
  creator: 'Yassine Chouraichi',
  creditLine: 'Yassine Chouraichi, www.yassinechouraichi.com',
  copyrightNotice: `© ${new Date().getFullYear()} Yassine Chouraichi`,
  licenseUrl: 'https://www.yassinechouraichi.com/legal-notice/'
};

let defaultsCache: Promise<MediaDefaults> | null = null;
export function loadMediaDefaults(): Promise<MediaDefaults> {
  if (!defaultsCache) {
    defaultsCache = fetch('/api/v1/admin/media/defaults', { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => ({ ...FALLBACK_MEDIA_DEFAULTS, ...(j?.data || {}) }))
      .catch(() => FALLBACK_MEDIA_DEFAULTS);
  }
  return defaultsCache;
}

export const slugifyFilename = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .slice(0, 8)
    .join('-')
    .slice(0, 80);

/** Camera / screenshot names carry no meaning for search engines. */
export const isGenericFilename = (name: string) => {
  const n = name.normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  return (
    /^(img|image|dsc|dcim|pxl|photo|screenshot|capture|screen[ -_]?shot|untitled|whatsapp[ -_]image|copie|sans[ -_]titre)?[-_ ]?\d[\d-_ ]*$/i.test(n.replace(/\.[a-z0-9]+$/i, '')) ||
    /^(capture d.ecran|screenshot|whatsapp image|img_\d+|dsc_?\d+|pxl_\d+)/i.test(n)
  );
};

/** Suggested SEO file name: the file's own name when meaningful, else focus keyword, else article title. */
export function suggestFilename(fileName: string, context: { focusKeyword?: string | null; title?: string | null }): string {
  const base = fileName.replace(/\.[a-z0-9]+$/i, '');
  if (base && !isGenericFilename(fileName)) {
    const s = slugifyFilename(base);
    if (s.length >= 6) return s;
  }
  return slugifyFilename(context.focusKeyword || context.title || base || 'image');
}

/**
 * Uploads a file with its SEO fields. Fields are appended BEFORE the file: @fastify/multipart only
 * exposes fields that precede the file part.
 */
export async function uploadMedia(
  file: File,
  fields: Partial<MediaSeoFields> & { articleId?: string; usageRole?: 'INLINE' | 'FEATURED' }
): Promise<CmsMediaAsset> {
  const fd = new FormData();
  const put = (k: string, v: unknown) => {
    if (v === undefined || v === null || v === '') return;
    fd.append(k, Array.isArray(v) ? v.join(',') : String(v));
  };
  put('articleId', fields.articleId);
  put('usageRole', fields.usageRole || 'INLINE');
  put('seoFilename', fields.seoFilename);
  put('altText', fields.altText);
  put('title', fields.title);
  put('caption', fields.caption);
  put('keywords', fields.keywords);
  put('creator', fields.creator);
  put('creditLine', fields.creditLine);
  put('copyrightNotice', fields.copyrightNotice);
  put('licenseUrl', fields.licenseUrl);
  put('language', fields.language);
  fd.append('file', file);

  const res = await fetch('/api/v1/admin/media/upload', { method: 'POST', body: fd, credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data?.error?.message || "Échec de l'envoi de l'image.");
  return data.data as CmsMediaAsset;
}
