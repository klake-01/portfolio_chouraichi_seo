/**
 * Lightweight Zero-Dependency Markdown-to-HTML Parser
 * Formats headings (H1-H4), tables, lists, blockquotes, bold/italic, code, links, and images.
 * Preserves existing HTML while parsing any raw markdown blocks.
 */

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(text: string): string {
  let s = text;
  // Code spans
  s = s.replace(/`([^`]+)`/g, (_, code) => `<code>${escapeHtml(code)}</code>`);
  // Bold + Italic
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  // Italic
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/_([^_]+)_/g, '<em>$1</em>');
  // Images ![alt](url)
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
    return `<figure><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" />${
      alt ? `<figcaption>${escapeHtml(alt)}</figcaption>` : ''
    }</figure>`;
  });
  // Links [text](url)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const isExt = url.startsWith('http://') || url.startsWith('https://');
    return `<a href="${escapeHtml(url)}"${
      isExt ? ' target="_blank" rel="noopener noreferrer"' : ''
    }>${label}</a>`;
  });
  return s;
}

export function parseMarkdownToHtml(input: string): string {
  if (!input || typeof input !== 'string') return '<p></p>';

  // If input already has <p>, <h2>, <h3> and NO unparsed markdown markers like '## ' or '|---|', return sanitized HTML
  const hasHtml = /<\/?(p|h[1-6]|ul|ol|table|blockquote|div)[^>]*>/i.test(input);
  const hasMarkdownHeadings = /(?:^|\n)#{1,4}\s+/m.test(input);
  const hasMarkdownTables = /(?:^|\n)\|.+?\|\s*\n\|[-:|\s]+?\|/m.test(input);
  const hasMarkdownLists = /(?:^|\n)[*-]\s+\S+/m.test(input);

  if (hasHtml && !hasMarkdownHeadings && !hasMarkdownTables && !hasMarkdownLists) {
    return input;
  }

  // Pre-clean line breaks
  const rawLines = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const output: string[] = [];

  let inList: 'ul' | 'ol' | null = null;
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(' ').trim();
      if (text) {
        // If the buffer itself already contains HTML block tags, don't wrap in <p>
        if (/^<(h[1-6]|table|blockquote|figure|div|picture)/i.test(text)) {
          output.push(text);
        } else {
          output.push(`<p>${formatInline(text)}</p>`);
        }
      }
      paragraphBuffer = [];
    }
  };

  const flushList = () => {
    if (inList) {
      output.push(`</${inList}>`);
      inList = null;
    }
  };

  const flushTable = () => {
    if (inTable) {
      let tHtml = '<table>';
      if (tableHeaders.length > 0) {
        tHtml += '<thead><tr>';
        for (const h of tableHeaders) {
          tHtml += `<th>${formatInline(h)}</th>`;
        }
        tHtml += '</tr></thead>';
      }
      if (tableRows.length > 0) {
        tHtml += '<tbody>';
        for (const r of tableRows) {
          tHtml += '<tr>';
          for (const c of r) {
            tHtml += `<td>${formatInline(c)}</td>`;
          }
          tHtml += '</tr>';
        }
        tHtml += '</tbody>';
      }
      tHtml += '</table>';
      output.push(tHtml);

      inTable = false;
      tableHeaders = [];
      tableRows = [];
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // 1. Blank line
    if (!trimmed) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    // 2. Table row detected: starts and ends with |
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushParagraph();
      flushList();

      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());

      // Check if delimiter row: e.g. |---|---|
      const isDelimiter = cells.every((c) => /^:?-+:?$/.test(c));

      if (isDelimiter) {
        // Already handled headers on preceding row
        continue;
      }

      if (!inTable) {
        inTable = true;
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // 3. Headings: #, ##, ###, ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length;
      const hText = headingMatch[2].trim();
      const id = slugify(hText);
      output.push(`<h${level} id="${id}">${formatInline(hText)}</h${level}>`);
      continue;
    }

    // 4. Blockquotes: > quote
    const bqMatch = trimmed.match(/^>\s*(.+)$/);
    if (bqMatch) {
      flushParagraph();
      flushList();
      output.push(`<blockquote><p>${formatInline(bqMatch[1].trim())}</p></blockquote>`);
      continue;
    }

    // 5. Unordered List: * or -
    const ulMatch = trimmed.match(/^[*+-]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      if (inList !== 'ul') {
        flushList();
        inList = 'ul';
        output.push('<ul>');
      }
      output.push(`<li>${formatInline(ulMatch[1].trim())}</li>`);
      continue;
    }

    // 6. Ordered List: 1.
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      if (inList !== 'ol') {
        flushList();
        inList = 'ol';
        output.push('<ol>');
      }
      output.push(`<li>${formatInline(olMatch[1].trim())}</li>`);
      continue;
    }

    // If we were in a list and hit normal text
    if (inList) {
      flushList();
    }

    // Normal text line - buffer for paragraph
    paragraphBuffer.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushTable();

  return output.join('\n') || '<p></p>';
}
