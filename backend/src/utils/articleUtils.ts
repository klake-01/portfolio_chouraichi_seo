/**
 * Pure domain utilities for article slug generation, canonical URLs, and reading telemetry.
 */

export function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 120) || 'article';
}

export function calculateWordCountAndReadingTime(htmlOrText: string): {
  wordCount: number;
  readingTimeMinutes: number;
} {
  const plainText = htmlOrText
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plainText) {
    return { wordCount: 0, readingTimeMinutes: 1 };
  }

  const words = plainText.split(' ').filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 220));
  return { wordCount, readingTimeMinutes };
}

export function buildArticleUrlPath(slug: string, language: string): string {
  const cleanSlug = slugifyText(slug);
  return language === 'en' ? `/en/blog/${cleanSlug}/` : `/blog/${cleanSlug}/`;
}

export function buildArticleCanonicalUrl(slug: string, language: string): string {
  const path = buildArticleUrlPath(slug, language);
  return `https://www.yassinechouraichi.com${path}`;
}

export function extractTextFromContentJson(contentJson: unknown): string {
  if (!contentJson || typeof contentJson !== 'object') return '';
  const parts: string[] = [];

  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.text === 'string') {
      parts.push(node.text);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) {
        walk(child);
      }
      if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'listItem') {
        parts.push(' ');
      }
    }
  };

  walk(contentJson);
  return parts.join('').replace(/\s+/g, ' ').trim();
}

/**
 * Sanitizes article HTML before storage by stripping script/embed tags,
 * inline event handlers (onerror, onload, onclick, etc.), and dangerous URI schemes.
 */
export function sanitizeArticleHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  let safe = rawHtml;
  // Remove active executable tags & their contents
  safe = safe.replace(/<\s*(script|iframe|object|embed|style|meta|link|base|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  safe = safe.replace(/<\s*(script|iframe|object|embed|meta|link|base)[^>]*\/?>/gi, '');
  // Strip inline on* event handlers (quoted and unquoted)
  safe = safe.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Neutralize javascript: / vbscript: / data:text/html schemes in href/src
  safe = safe.replace(/\b(href|src)\s*=\s*(['"])\s*(?:javascript:|vbscript:|data:\s*text\/html)[^'"]*\2/gi, '$1=$2#$2');
  return safe.trim();
}

/**
 * Extracts UUIDs of inline media figures referenced inside a Tiptap JSON AST.
 */
export function extractMediaIdsFromContentJson(contentJson: unknown): string[] {
  if (!contentJson || typeof contentJson !== 'object') return [];
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const ids = new Set<string>();

  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'imageFigure' && typeof node.attrs?.mediaId === 'string' && uuidRegex.test(node.attrs.mediaId)) {
      ids.add(node.attrs.mediaId);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) walk(child);
    }
  };

  walk(contentJson);
  return Array.from(ids);
}
