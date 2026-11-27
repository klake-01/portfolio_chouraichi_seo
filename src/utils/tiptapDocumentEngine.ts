import {
  TiptapDoc,
  TiptapNode,
  HeadingOutlineItem,
  HierarchyValidationIssue,
  CmsMediaAsset,
  CmsCtaTemplate
} from '../pages/admin/cms/types';
import { slugifyArticleTitle, sanitizeArticleHtml } from './articleUtils';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts a safe subset of inline markdown on ALREADY-ESCAPED text:
 * **bold**, *italic*, `code` and [label](url) with http(s) or site-relative URLs only.
 */
export function formatInlineMarkdown(escaped: string): string {
  let html = escaped;
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
    const safe = /^https?:\/\//i.test(url) || url.startsWith('/') ? url : '#';
    const external = /^https?:\/\//i.test(safe) && !/yassinechouraichi\.com/i.test(safe);
    return `<a href="${safe}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  return html;
}

export function extractNodePlainText(node: TiptapNode | undefined): string {
  if (!node) return '';
  if (typeof node.text === 'string') return node.text;
  if (!Array.isArray(node.content)) return '';
  return node.content.map((child) => extractNodePlainText(child)).join('');
}

export function normalizeTiptapDoc(raw: unknown): TiptapDoc {
  if (!raw || typeof raw !== 'object') {
    return {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }]
    };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.type === 'doc' && Array.isArray(obj.content) && obj.content.length > 0) {
    return {
      type: 'doc',
      content: obj.content as TiptapNode[]
    };
  }
  return {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }]
  };
}

function serializeInlineContent(nodes?: TiptapNode[]): string {
  if (!Array.isArray(nodes) || nodes.length === 0) return '';
  return nodes
    .map((child) => {
      let html = escapeHtml(child.text || '');
      if (!Array.isArray(child.marks) || child.marks.length === 0) {
        return formatInlineMarkdown(html);
      }
      if (Array.isArray(child.marks)) {
        for (const mark of child.marks) {
          if (mark.type === 'bold') html = `<strong>${html}</strong>`;
          else if (mark.type === 'italic') html = `<em>${html}</em>`;
          else if (mark.type === 'code') html = `<code>${html}</code>`;
          else if (mark.type === 'link' && typeof mark.attrs?.href === 'string') {
            const href = String(mark.attrs.href).trim();
            const safeHref = /^https?:\/\/|^\//i.test(href) ? escapeHtml(href) : '#';
            html = `<a href="${safeHref}">${html}</a>`;
          }
        }
      }
      return html;
    })
    .join('');
}

export function serializeTiptapDocToHtml(doc: TiptapDoc): string {
  const blocks = Array.isArray(doc?.content) ? doc.content : [];
  const rendered: string[] = [];

  for (const node of blocks) {
    switch (node.type) {
      case 'heading': {
        const rawLevel = Number(node.attrs?.level || 2);
        const level = rawLevel === 2 || rawLevel === 3 || rawLevel === 4 ? rawLevel : 2;
        const text = extractNodePlainText(node).trim();
        const headingId = String(node.attrs?.id || slugifyArticleTitle(text || `section-${rendered.length + 1}`));
        rendered.push(`<h${level} id="${escapeHtml(headingId)}">${serializeInlineContent(node.content) || escapeHtml(text)}</h${level}>`);
        break;
      }
      case 'paragraph': {
        const inner = serializeInlineContent(node.content);
        rendered.push(`<p>${inner || ''}</p>`);
        break;
      }
      case 'blockquote': {
        const text = serializeInlineContent(node.content) || formatInlineMarkdown(escapeHtml(extractNodePlainText(node)));
        rendered.push(`<blockquote><p>${text}</p></blockquote>`);
        break;
      }
      case 'bulletList':
      case 'orderedList': {
        const tag = node.type === 'orderedList' ? 'ol' : 'ul';
        const items = Array.isArray(node.content)
          ? node.content
              .map((li) => `<li>${formatInlineMarkdown(escapeHtml(extractNodePlainText(li)))}</li>`)
              .join('')
          : '';
        rendered.push(`<${tag}>${items}</${tag}>`);
        break;
      }
      case 'table': {
        const headers = Array.isArray(node.attrs?.headers) ? (node.attrs!.headers as string[]) : [];
        const rows = Array.isArray(node.attrs?.rows) ? (node.attrs!.rows as string[][]) : [];
        const headHtml = headers.length
          ? `<thead><tr>${headers.map((h) => `<th>${escapeHtml(String(h))}</th>`).join('')}</tr></thead>`
          : '';
        const bodyHtml = rows.length
          ? `<tbody>${rows
              .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(String(cell))}</td>`).join('')}</tr>`)
              .join('')}</tbody>`
          : '';
        rendered.push(`<table>${headHtml}${bodyHtml}</table>`);
        break;
      }
      case 'imageFigure': {
        const attrs = node.attrs || {};
        const mediaId = escapeHtml(String(attrs.mediaId || ''));
        const src = escapeHtml(String(attrs.webpUrl || attrs.src || ''));
        // An image block left empty in the editor must not publish a broken <img src="">.
        if (!src) break;
        const webpUrl = attrs.webpUrl ? escapeHtml(String(attrs.webpUrl)) : '';
        const avifUrl = attrs.avifUrl ? escapeHtml(String(attrs.avifUrl)) : '';
        const alt = escapeHtml(String(attrs.alt || '')); // empty alt stays empty: the audit must flag it
        const caption = attrs.caption ? `<figcaption>${escapeHtml(String(attrs.caption))}</figcaption>` : '';
        const sources = [
          avifUrl ? `<source srcset="${avifUrl}" type="image/avif" />` : '',
          webpUrl ? `<source srcset="${webpUrl}" type="image/webp" />` : ''
        ]
          .filter(Boolean)
          .join('');
        rendered.push(
          `<figure data-media-id="${mediaId}"><picture>${sources}<img src="${src}" alt="${alt}" loading="lazy" /></picture>${caption}</figure>`
        );
        break;
      }
      case 'ctaBlock': {
        // Must stay identical to backend/src/utils/ctaRender.ts (server-side template sync).
        const attrs = node.attrs || {};
        const ctaType = escapeHtml(String(attrs.ctaType || 'CUSTOM'));
        const style = escapeHtml(String(attrs.visualStyle || 'MINT_HIGHLIGHT'));
        const trackingId = escapeHtml(String(attrs.ctaTrackingId || ''));
        const title = escapeHtml(String(attrs.title || ''));
        const desc = String(attrs.description || '').trim();
        const btnText = escapeHtml(String(attrs.buttonText || ''));
        const rawUrl = String(attrs.destinationUrl || '/book-a-call/');
        const safeUrl = /^(https?:\/\/|\/|mailto:|tel:)/i.test(rawUrl) ? rawUrl : '#';
        const external =
          /^(mailto:|tel:)/i.test(safeUrl) || (/^https?:\/\//i.test(safeUrl) && !/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(safeUrl));
        rendered.push(
          `<aside data-cms-block="cta" data-cta-type="${ctaType}" data-cta-style="${style}"${trackingId ? ` data-cta-id="${trackingId}"` : ''}><h3>${title}</h3>${desc ? `<p>${escapeHtml(desc)}</p>` : ''}<a href="${escapeHtml(safeUrl)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${btnText}</a></aside>`
        );
        break;
      }
      case 'faqAccordionBlock': {
        const items = Array.isArray(node.attrs?.items)
          ? (node.attrs!.items as Array<{ question: string; answer: string }>)
          : [];
        const itemsHtml = items
          .map(
            (item) =>
              `<details><summary>${escapeHtml(String(item.question || ''))}</summary><p>${escapeHtml(
                String(item.answer || '')
              )}</p></details>`
          )
          .join('');
        rendered.push(`<section data-cms-block="faq">${itemsHtml}</section>`);
        break;
      }
      case 'callout': {
        const tone = ['info', 'tip', 'warning'].includes(String(node.attrs?.tone)) ? String(node.attrs?.tone) : 'info';
        const calloutTitle = node.attrs?.title ? `<strong>${escapeHtml(String(node.attrs.title))}</strong>` : '';
        const body = serializeInlineContent(node.content) || escapeHtml(extractNodePlainText(node));
        rendered.push(`<aside data-cms-block="callout" data-tone="${tone}">${calloutTitle}<p>${body}</p></aside>`);
        break;
      }
      case 'keyTakeaways': {
        const takeTitle = escapeHtml(String(node.attrs?.title || 'Points clés à retenir'));
        const items = Array.isArray(node.content)
          ? node.content.map((li) => `<li>${formatInlineMarkdown(escapeHtml(extractNodePlainText(li)))}</li>`).join('')
          : '';
        rendered.push(`<aside data-cms-block="takeaways"><p><strong>${takeTitle}</strong></p><ul>${items}</ul></aside>`);
        break;
      }
      case 'codeBlock': {
        const lang = String(node.attrs?.language || '').replace(/[^a-z0-9+#-]/gi, '');
        const code = escapeHtml(extractNodePlainText(node));
        rendered.push(`<pre><code${lang ? ` class="language-${lang}"` : ''}>${code}</code></pre>`);
        break;
      }
      case 'horizontalRule': {
        rendered.push('<hr />');
        break;
      }
      default:
        break;
    }
  }

  return sanitizeArticleHtml(rendered.join('\n')) || '<p></p>';
}

export function extractHeadingOutline(doc: TiptapDoc): HeadingOutlineItem[] {
  const outline: HeadingOutlineItem[] = [];
  const blocks = Array.isArray(doc?.content) ? doc.content : [];

  blocks.forEach((node, idx) => {
    if (node.type === 'heading') {
      const rawLevel = Number(node.attrs?.level || 2);
      const level = (rawLevel === 2 || rawLevel === 3 || rawLevel === 4 ? rawLevel : 2) as 2 | 3 | 4;
      const text = extractNodePlainText(node).trim();
      const id = String(node.attrs?.id || slugifyArticleTitle(text || `section-${idx + 1}`));
      outline.push({ blockIndex: idx, level, id, text });
    }
  });

  return outline;
}

export function validateHeadingHierarchy(outline: HeadingOutlineItem[]): HierarchyValidationIssue[] {
  const issues: HierarchyValidationIssue[] = [];
  let previousLevel: number | null = null;

  for (const item of outline) {
    if (!item.text.trim()) {
      issues.push({
        blockIndex: item.blockIndex,
        level: item.level,
        message: `Le titre H${item.level} est vide.`
      });
    }

    if (previousLevel === null) {
      if (item.level > 2) {
        issues.push({
          blockIndex: item.blockIndex,
          level: item.level,
          message: `Le premier sous-titre doit être un H2 avant d'utiliser un H${item.level}.`
        });
      }
    } else if (item.level - previousLevel > 1) {
      issues.push({
        blockIndex: item.blockIndex,
        level: item.level,
        message: `Saut de niveau hiérarchique détecté : H${previousLevel} suivi d'un H${item.level} (utilisez H${previousLevel + 1}).`
      });
    }

    previousLevel = item.level;
  }

  return issues;
}

export function computeDocWordStats(doc: TiptapDoc): { wordCount: number; readingTimeMinutes: number } {
  const textParts: string[] = [];
  for (const node of doc.content || []) {
    if (node.type === 'ctaBlock') {
      textParts.push(String(node.attrs?.title || ''), String(node.attrs?.description || ''));
    } else if (node.type === 'faqAccordionBlock') {
      const items = Array.isArray(node.attrs?.items) ? (node.attrs!.items as Array<{ question: string; answer: string }>) : [];
      for (const it of items) textParts.push(String(it.question || ''), String(it.answer || ''));
    } else if (node.type === 'table') {
      const headers = Array.isArray(node.attrs?.headers) ? (node.attrs!.headers as string[]) : [];
      const rows = Array.isArray(node.attrs?.rows) ? (node.attrs!.rows as string[][]) : [];
      textParts.push(...headers, ...rows.flat());
    } else {
      textParts.push(extractNodePlainText(node));
    }
  }

  const combined = textParts.join(' ').replace(/\s+/g, ' ').trim();
  if (!combined) return { wordCount: 0, readingTimeMinutes: 1 };
  const wordCount = combined.split(' ').filter(Boolean).length;
  return {
    wordCount,
    readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 220))
  };
}

export function createHeadingBlock(level: 2 | 3 | 4, text = ''): TiptapNode {
  return {
    type: 'heading',
    attrs: { level, id: slugifyArticleTitle(text || `section-${Date.now()}`) },
    content: [{ type: 'text', text }]
  };
}

export function createParagraphBlock(text = ''): TiptapNode {
  return {
    type: 'paragraph',
    content: [{ type: 'text', text }]
  };
}

export function createListBlock(ordered = false, items: string[] = ['Premier point clé', 'Deuxième point clé']): TiptapNode {
  return {
    type: ordered ? 'orderedList' : 'bulletList',
    content: items.map((item) => ({
      type: 'listItem',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: item }] }]
    }))
  };
}

export function createBlockquote(text = ''): TiptapNode {
  return {
    type: 'blockquote',
    content: [{ type: 'text', text }]
  };
}

export function createTableBlock(): TiptapNode {
  return {
    type: 'table',
    attrs: {
      headers: ['Critère', 'Impact SEO'],
      rows: [
        ['Core Web Vitals (LCP < 2.5s)', 'Prioritaire'],
        ['Maillage interne sémantique', 'Élevé']
      ]
    }
  };
}

export function createImageFigureBlock(asset: CmsMediaAsset): TiptapNode {
  return {
    type: 'imageFigure',
    attrs: {
      mediaId: asset.id,
      src: asset.publicUrl,
      webpUrl: asset.webpUrl || null,
      avifUrl: asset.avifUrl || null,
      alt: asset.altText || asset.filename,
      caption: asset.caption || '',
      width: asset.width ?? null,
      height: asset.height ?? null
    }
  };
}

export function createCtaBlock(template?: CmsCtaTemplate): TiptapNode {
  return {
    type: 'ctaBlock',
    attrs: {
      ctaTemplateId: template?.id || '',
      ctaTrackingId: template?.trackingId || '',
      ctaType: template?.ctaType || 'AUDIT',
      title: template?.title || 'Audit Technique & Roadmap SEO Sur-Mesure',
      description:
        template?.description ||
        'Identifiez vos freins d’indexation, améliorez vos Core Web Vitals et structurez vos silos rentables.',
      buttonText: template?.buttonText || 'Réserver un appel stratégique',
      destinationUrl: template?.destinationUrl || '/book-a-call/',
      visualStyle: template?.visualStyle || 'MINT_HIGHLIGHT'
    }
  };
}

export function createFaqBlock(): TiptapNode {
  return {
    type: 'faqAccordionBlock',
    attrs: {
      items: [
        {
          question: 'Combien de temps faut-il pour observer les premiers gains SEO ?',
          answer: 'Les premiers signaux d’indexation et de progression sémantique apparaissent généralement entre 6 et 12 semaines.'
        }
      ]
    }
  };
}

export function createCalloutBlock(tone: 'info' | 'tip' | 'warning' = 'info', title = '', text = ''): TiptapNode {
  return {
    type: 'callout',
    attrs: { tone, title },
    content: [{ type: 'text', text }]
  };
}

export function createKeyTakeawaysBlock(
  title = 'Points clés à retenir',
  items: string[] = ['Premier enseignement', 'Deuxième enseignement', 'Troisième enseignement']
): TiptapNode {
  return {
    type: 'keyTakeaways',
    attrs: { title },
    content: items.map((item) => ({
      type: 'listItem',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: item }] }]
    }))
  };
}

export function createCodeBlock(language = '', code = ''): TiptapNode {
  return {
    type: 'codeBlock',
    attrs: { language },
    content: [{ type: 'text', text: code }]
  };
}

export function createDividerBlock(): TiptapNode {
  return { type: 'horizontalRule' };
}
