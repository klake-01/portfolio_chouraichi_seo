/**
 * Pure frontend article utilities (mirrored with backend articleUtils.ts).
 */

export function slugifyArticleTitle(input: string = ''): string {
  return (
    (input || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 120) || 'article'
  );
}

export function buildCanonicalArticleUrl(slug: string, language: 'fr' | 'en'): string {
  const cleanSlug = slugifyArticleTitle(slug);
  return language === 'en'
    ? `https://www.yassinechouraichi.com/en/blog/${cleanSlug}/`
    : `https://www.yassinechouraichi.com/blog/${cleanSlug}/`;
}

export function formatArticleStatusLabel(status: string): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'PUBLISHED':
      return {
        label: 'PUBLIÉ',
        badgeClass: 'bg-[#EBF6E4] text-[#276A3C] border border-[#C8E5B4]'
      };
    case 'SCHEDULED':
      return {
        label: 'PLANIFIÉ',
        badgeClass: 'bg-sky-50 text-sky-700 border border-sky-200'
      };
    case 'APPROVED':
      return {
        label: 'APPROUVÉ',
        badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      };
    case 'EDITORIAL_REVIEW':
      return {
        label: 'REVUE ÉDITO',
        badgeClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200'
      };
    case 'AI_REVIEW':
      return {
        label: 'REVUE IA',
        badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200'
      };
    case 'ARCHIVED':
      return {
        label: 'ARCHIVÉ',
        badgeClass: 'bg-[#F1F2EE] text-[#525650] border border-[#E8EAE5]'
      };
    case 'IDEA':
      return {
        label: 'IDÉE',
        badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200'
      };
    case 'DRAFT':
    default:
      return {
        label: 'BROUILLON',
        badgeClass: 'bg-[#FAFAF8] text-[#525650] border border-[#E8EAE5]'
      };
  }
}

export function sanitizeArticleHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  let safe = rawHtml;
  safe = safe.replace(/<\s*(script|iframe|object|embed|style|meta|link|base|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  safe = safe.replace(/<\s*(script|iframe|object|embed|meta|link|base)[^>]*\/?>/gi, '');
  safe = safe.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  safe = safe.replace(/\b(href|src)\s*=\s*(['"])\s*(?:javascript:|vbscript:|data:\s*text\/html)[^'"]*\2/gi, '$1=$2#$2');
  return safe.trim();
}
