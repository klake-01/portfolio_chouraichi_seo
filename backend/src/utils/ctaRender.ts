/**
 * CTA block HTML, identical to the editor serializer (src/utils/tiptapDocumentEngine.ts, case 'ctaBlock').
 * Used when a template update is synchronised into existing articles server-side.
 */
export const CTA_STYLES = ['MINT_HIGHLIGHT', 'OBSIDIAN_EXECUTIVE', 'MINIMAL_BORDER'] as const;
export const CTA_TYPES = ['SEO_AUDIT', 'BOOK_CALL', 'QUOTATION', 'WHATSAPP', 'SILO_SERVICE', 'NEWSLETTER', 'DOWNLOAD', 'CUSTOM'] as const;

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const isExternalHref = (url: string) =>
  /^(mailto:|tel:)/i.test(url) || (/^https?:\/\//i.test(url) && !/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(url));

export function renderCtaAside(attrs: Record<string, unknown>): string {
  const ctaType = esc(String(attrs.ctaType || 'CUSTOM'));
  const style = esc(String(attrs.visualStyle || 'MINT_HIGHLIGHT'));
  const trackingId = esc(String(attrs.ctaTrackingId || ''));
  const title = esc(String(attrs.title || ''));
  const desc = String(attrs.description || '').trim();
  const btnText = esc(String(attrs.buttonText || ''));
  const rawUrl = String(attrs.destinationUrl || '/book-a-call/');
  const safeUrl = /^(https?:\/\/|\/|mailto:|tel:)/i.test(rawUrl) ? rawUrl : '#';
  const ext = isExternalHref(safeUrl) ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<aside data-cms-block="cta" data-cta-type="${ctaType}" data-cta-style="${style}"${trackingId ? ` data-cta-id="${trackingId}"` : ''}><h3>${title}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}<a href="${esc(safeUrl)}"${ext}>${btnText}</a></aside>`;
}

export const CTA_ASIDE_RE = /<aside[^>]*data-cms-block="cta"[^>]*>[\s\S]*?<\/aside>/g;
