import { TiptapDoc, TiptapNode } from '../pages/admin/cms/types';
import { TemplateBlock, convertTemplateBlocksToTiptapDoc } from './articleJsonTemplateEngine';
import { extractNodePlainText } from './tiptapDocumentEngine';

/**
 * Audit-driven AI fixes.
 *
 * The editor sends the failing deterministic rules plus a numbered digest of the article
 * (and the site pages it may link to) to the SEO_AUDIT_FIX task. The model answers with a plan
 * of precise operations. Every operation is validated against the live article before it is
 * offered, and applied as a minimal edit:
 *   - setField     : balise title, meta description, H1 or chapô
 *   - replaceText  : replace an exact passage inside one block (or list item)
 *   - addLink      : turn an exact phrase of one block into a link to a real site page
 *   - insertBlocks : insert new blocks after a given block
 *   - setImageAlt  : fill the alt text of an image block
 *   - manual       : action the editor cannot perform
 */

export type AuditFixOp = 'setField' | 'replaceText' | 'addLink' | 'insertBlocks' | 'setImageAlt' | 'manual';
export type FixField = 'seoTitle' | 'metaDescription' | 'title' | 'excerpt';

export interface AuditFix {
  id: string;
  ruleId: string;
  op: AuditFixOp;
  field?: FixField;
  value?: string;
  block?: number;
  item?: number;
  find?: string;
  replace?: string;
  phrase?: string;
  url?: string;
  /** Insert after this block index; -1 = at the very start. */
  after?: number;
  blocks?: TemplateBlock[];
  alt?: string;
  rationale?: string;
}

export interface AuditFixPlan {
  summary: string;
  fixes: AuditFix[];
  simulated?: boolean;
}

/** A validated fix with a human-readable preview. */
export interface PreparedFix extends AuditFix {
  label: string;
  /** Preview: current value / where it goes, and the proposed result. */
  was?: string;
  now?: string;
}

export interface RejectedFix {
  fix: AuditFix;
  reason: string;
}

export interface AuditFindingLike {
  ruleId: string;
  category?: string;
  passed: boolean;
  findingDetails: string;
  recommendation?: string;
}

export interface EditorFieldState {
  title: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  doc: TiptapDoc;
}

export interface FixValidationContext {
  /** Normalised paths of live site pages the article may link to. */
  targetPaths: Set<string>;
  primaryKeyword?: string;
}

const TEXT_BLOCKS = new Set(['paragraph', 'blockquote', 'callout']);
const LIST_BLOCKS = new Set(['bulletList', 'orderedList', 'keyTakeaways']);
const ALLOWED_BLOCK_TYPES = new Set([
  'heading', 'paragraph', 'bulletList', 'orderedList', 'blockquote', 'table', 'faqAccordionBlock', 'callout', 'keyTakeaways', 'codeBlock'
]);
const PLACEHOLDER_RE = /\[(?:DONN[ÉE]E|VERIFY|TODO|À V[ÉE]RIFIER|A VERIFIER)|lorem ipsum|\{\{|\bXX+\b|\[insert/i;
const GENERIC_ANCHORS = new Set(['cliquez ici', 'ici', 'en savoir plus', 'lire la suite', 'click here', 'here', 'read more', 'learn more', 'lien', 'page']);
const LINK_RE = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;

export const FIELD_LABEL: Record<FixField, string> = {
  seoTitle: 'Balise title',
  metaDescription: 'Meta description',
  title: 'Titre H1',
  excerpt: 'Chapô'
};

// ---------------------------------------------------------------- helpers

export function buildAuditFindings(results: AuditFindingLike[]) {
  return results
    .filter((r) => !r.passed)
    .map((r) => ({ ruleId: r.ruleId, category: r.category, finding: r.findingDetails, recommendation: r.recommendation }));
}

export function docHasFaq(doc: TiptapDoc): boolean {
  return (doc.content || []).some((n) => n.type === 'faqAccordionBlock');
}

export function docHeadings(doc: TiptapDoc): string[] {
  return (doc.content || []).filter((n) => n.type === 'heading').map((n) => `H${n.attrs?.level || 2} ${extractNodePlainText(n)}`);
}

export function normalizePath(href: string): string | null {
  const raw = (href || '').trim();
  if (!raw || raw.startsWith('#')) return null;
  let path: string;
  if (raw.startsWith('/') && !raw.startsWith('//')) path = raw;
  else if (/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(raw)) path = raw.replace(/^https?:\/\/(www\.)?yassinechouraichi\.com/i, '') || '/';
  else return null;
  path = (path.split(/[?#]/)[0] || '/').toLowerCase();
  if (!path.endsWith('/') && !/\.[a-z0-9]{2,5}$/.test(path)) path = `${path}/`;
  return path;
}

const norm = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function mentionsTopic(text: string, keyword?: string): boolean {
  if (!keyword) return true;
  const t = ` ${norm(text)} `;
  const k = norm(keyword);
  if (!k) return true;
  if (t.includes(` ${k} `)) return true;
  const tokens = k.split(' ').filter((w) => w.length >= 3);
  return tokens.length > 0 && tokens.every((w) => t.includes(` ${w}`));
}

/** Text of a block (or of one list item) exactly as the editor shows it. */
export function getBlockText(node: TiptapNode | undefined, item?: number): string | null {
  if (!node) return null;
  if (TEXT_BLOCKS.has(node.type)) return extractNodePlainText(node);
  if (LIST_BLOCKS.has(node.type)) {
    const li = node.content?.[item ?? -1];
    return li ? extractNodePlainText(li) : null;
  }
  return null;
}

function setBlockText(node: TiptapNode, text: string, item?: number): TiptapNode {
  if (TEXT_BLOCKS.has(node.type)) return { ...node, content: [{ type: 'text', text }] };
  if (LIST_BLOCKS.has(node.type) && typeof item === 'number') {
    const content = [...(node.content || [])];
    content[item] = { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] };
    return { ...node, content };
  }
  return node;
}

/** Numbered digest of the article sent to the model (and used to resolve its answers). */
export function buildDocDigest(doc: TiptapDoc, maxChars = 14000) {
  const out: Array<{ i: number; type: string; level?: number; text?: string; items?: string[]; alt?: string; caption?: string }> = [];
  let budget = maxChars;
  (doc.content || []).forEach((n, i) => {
    if (budget <= 0) return;
    const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max)}…` : s);
    if (n.type === 'heading') out.push({ i, type: 'heading', level: Number(n.attrs?.level || 2), text: extractNodePlainText(n) });
    else if (TEXT_BLOCKS.has(n.type)) out.push({ i, type: n.type, text: clip(extractNodePlainText(n), 900) });
    else if (LIST_BLOCKS.has(n.type)) out.push({ i, type: n.type, items: (n.content || []).map((li) => clip(extractNodePlainText(li), 300)) });
    else if (n.type === 'imageFigure') out.push({ i, type: 'image', alt: String(n.attrs?.alt || ''), caption: String(n.attrs?.caption || '') });
    else if (n.type === 'faqAccordionBlock') out.push({ i, type: 'faq', items: ((n.attrs?.items as Array<{ question: string }>) || []).map((q) => q.question) });
    else out.push({ i, type: n.type });
    budget -= JSON.stringify(out[out.length - 1]).length;
  });
  return out;
}

function sanitizeBlocks(raw: unknown): TemplateBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: TemplateBlock[] = [];
  for (const b of raw.slice(0, 8)) {
    if (!b || typeof b !== 'object') continue;
    const block = b as Record<string, unknown>;
    if (typeof block.type !== 'string' || !ALLOWED_BLOCK_TYPES.has(block.type)) continue;
    if (block.type === 'heading') {
      const level = Number(block.level);
      const text = String(block.text || '').trim();
      if (text) out.push({ type: 'heading', level: level === 3 || level === 4 ? level : 2, text });
    } else if (block.type === 'paragraph' || block.type === 'blockquote') {
      const text = String(block.text || '').trim();
      if (text) out.push({ type: block.type, text } as TemplateBlock);
    } else if (block.type === 'bulletList' || block.type === 'orderedList' || block.type === 'keyTakeaways') {
      const items = Array.isArray(block.items) ? block.items.map((i) => String(i).trim()).filter(Boolean) : [];
      if (items.length) out.push({ ...(block as object), type: block.type, items } as TemplateBlock);
    } else if (block.type === 'faqAccordionBlock') {
      const items = Array.isArray(block.items)
        ? (block.items as Array<Record<string, unknown>>)
            .map((i) => ({ question: String(i?.question || '').trim(), answer: String(i?.answer || '').trim() }))
            .filter((i) => i.question && i.answer)
        : [];
      if (items.length) out.push({ type: 'faqAccordionBlock', items });
    } else {
      out.push(block as unknown as TemplateBlock);
    }
  }
  return out;
}

const blockText = (b: TemplateBlock): string => {
  const x = b as any;
  return [x.text, ...(x.items || []).map((i: any) => (typeof i === 'string' ? i : `${i.question} ${i.answer}`))].filter(Boolean).join(' ');
};

// ---------------------------------------------------------------- parsing

/** Tolerant parser: fenced JSON, leading prose, v2 `op` plans and legacy `target` plans. */
export function parseAuditFixResponse(text: string): AuditFixPlan | null {
  if (!text) return null;
  let candidate = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  candidate = candidate.slice(start, end + 1);
  let parsed: any;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    return null;
  }
  const raw: any[] = Array.isArray(parsed?.fixes) ? parsed.fixes : [];
  const fixes: AuditFix[] = [];
  raw.forEach((f, i) => {
    if (!f || typeof f !== 'object') return;
    const id = `fix-${i}`;
    const ruleId = String(f.ruleId || 'GENERAL');
    const rationale = f.rationale ? String(f.rationale) : f.note ? String(f.note) : undefined;
    let op = String(f.op || '') as AuditFixOp;
    // Legacy shape: { target: 'seoTitle' | ... | 'insertBlocks' | 'manual', value, position, blocks }
    if (!op && f.target) {
      if (['seoTitle', 'metaDescription', 'title', 'excerpt'].includes(f.target)) {
        fixes.push({ id, ruleId, op: 'setField', field: f.target, value: String(f.value || '').trim(), rationale });
      } else if (f.target === 'insertBlocks') {
        fixes.push({ id, ruleId, op: 'insertBlocks', after: f.position === 'start' ? -1 : Number.MAX_SAFE_INTEGER, blocks: sanitizeBlocks(f.blocks), rationale });
      } else if (f.target === 'manual') fixes.push({ id, ruleId, op: 'manual', rationale });
      return;
    }
    switch (op) {
      case 'setField':
        fixes.push({ id, ruleId, op, field: f.field, value: String(f.value ?? '').trim(), rationale });
        break;
      case 'replaceText':
        fixes.push({ id, ruleId, op, block: Number(f.block), item: f.item === undefined ? undefined : Number(f.item), find: String(f.find ?? ''), replace: String(f.replace ?? ''), rationale });
        break;
      case 'addLink':
        fixes.push({ id, ruleId, op, block: Number(f.block), item: f.item === undefined ? undefined : Number(f.item), phrase: String(f.phrase ?? '').trim(), url: String(f.url ?? '').trim(), rationale });
        break;
      case 'insertBlocks':
        fixes.push({ id, ruleId, op, after: f.after === 'start' ? -1 : Number(f.after), blocks: sanitizeBlocks(f.blocks), rationale });
        break;
      case 'setImageAlt':
        fixes.push({ id, ruleId, op, block: Number(f.block), alt: String(f.alt ?? '').trim(), rationale });
        break;
      case 'manual':
        fixes.push({ id, ruleId, op, rationale });
        break;
      default:
        break;
    }
  });
  if (!fixes.length) return null;
  return { summary: String(parsed.summary || ''), fixes, simulated: Boolean(parsed.simulated) };
}

// ---------------------------------------------------------------- validation

/** Same length as the input: typographic quotes, apostrophes and non-breaking spaces folded. */
const foldQuotes = (v: string) => v.replace(/[’‘ʼ]/g, "'").replace(/[“”«»]/g, '"').replace(/[  ]/g, ' ');

/** Index of `find` in `text`, tolerant to quote/apostrophe styles (models rarely copy ’ exactly). */
export const indexOfLoose = (text: string, find: string): number => {
  const exact = text.indexOf(find);
  return exact !== -1 ? exact : foldQuotes(text).indexOf(foldQuotes(find));
};

const occurrenceOutsideLinks = (text: string, phrase: string): number => {
  const ranges: Array<[number, number]> = [];
  LINK_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = LINK_RE.exec(text)) !== null) ranges.push([m.index, m.index + m[0].length]);
  const lower = foldQuotes(text).toLowerCase();
  const needle = foldQuotes(phrase).toLowerCase();
  let at = lower.indexOf(needle);
  while (at !== -1) {
    const inLink = ranges.some(([s, e]) => at >= s && at < e);
    const before = at === 0 ? ' ' : lower[at - 1];
    const after = at + needle.length >= lower.length ? ' ' : lower[at + needle.length];
    const wordBounded = !/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after);
    if (!inLink && wordBounded) return at;
    at = lower.indexOf(needle, at + 1);
  }
  return -1;
};

/** Checks every fix against the live article; nothing is applied blindly. */
export function validateAuditFixes(
  state: EditorFieldState,
  plan: AuditFixPlan,
  ctx: FixValidationContext
): { valid: PreparedFix[]; rejected: RejectedFix[] } {
  const valid: PreparedFix[] = [];
  const rejected: RejectedFix[] = [];
  const content = state.doc.content || [];
  const linked = new Set<string>();
  for (const n of content) {
    const t = extractNodePlainText(n);
    LINK_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = LINK_RE.exec(t)) !== null) {
      const p = normalizePath(m[2]);
      if (p) linked.add(p);
    }
  }
  const reject = (fix: AuditFix, reason: string) => rejected.push({ fix, reason });
  const usedFields = new Set<string>();

  for (let fix of plan.fixes) {
    if (fix.op === 'manual') {
      valid.push({ ...fix, label: 'Action manuelle' });
      continue;
    }
    const texts = [fix.value, fix.replace, fix.alt, ...(fix.blocks || []).map(blockText)].filter(Boolean).join(' ');
    if (PLACEHOLDER_RE.test(texts)) {
      reject(fix, 'Contient un texte provisoire ou une donnée à vérifier.');
      continue;
    }

    if (fix.op === 'setField') {
      // The rule decides the field: models sometimes put a title tag into the H1 ("title").
      let field = fix.field;
      if (/^META_TITLE/.test(fix.ruleId)) field = 'seoTitle';
      else if (/^META_DESC/.test(fix.ruleId)) field = 'metaDescription';
      else if (fix.ruleId === 'KW_IN_H1') field = 'title';
      fix = { ...fix, field };
      const value = (fix.value || '').replace(/\s+/g, ' ').trim();
      if (!field || !(field in FIELD_LABEL)) {
        reject(fix, 'Champ inconnu.');
        continue;
      }
      if (usedFields.has(field)) {
        reject(fix, `Une autre correction modifie déjà : ${FIELD_LABEL[field]}.`);
        continue;
      }
      const current = state[field] || '';
      const len = value.length;
      const limits: Record<FixField, [number, number]> = { seoTitle: [40, 65], metaDescription: [100, 165], title: [10, 110], excerpt: [40, 400] };
      const [min, max] = limits[field];
      if (!value || value === current.trim()) {
        reject(fix, 'Identique à la valeur actuelle.');
        continue;
      }
      if (len < min || len > max) {
        reject(fix, `${len} caractères (attendu ${min}–${max}).`);
        continue;
      }
      if (field === 'title' && /\s[|·–]\s/.test(value)) {
        reject(fix, 'Le H1 ne doit pas contenir de marque ni de séparateur « | ».');
        continue;
      }
      if ((field === 'title' || field === 'seoTitle') && ctx.primaryKeyword && !mentionsTopic(value, ctx.primaryKeyword)) {
        reject(fix, `Ne mentionne pas le mot-clé « ${ctx.primaryKeyword} ».`);
        continue;
      }
      usedFields.add(field);
      valid.push({ ...fix, value, label: FIELD_LABEL[field], was: current || '(vide)', now: value });
      continue;
    }

    if (fix.op === 'replaceText' || fix.op === 'addLink') {
      const node = content[fix.block ?? -1];
      const text = getBlockText(node, fix.item);
      if (text === null) {
        reject(fix, `Bloc ${fix.block} introuvable ou non modifiable.`);
        continue;
      }
      if (fix.op === 'replaceText') {
        const find = fix.find || '';
        if (!find || find.includes('](')) {
          reject(fix, 'Passage à remplacer invalide.');
          continue;
        }
        const at = indexOfLoose(text, find);
        if (at === -1) {
          reject(fix, `Passage « ${find.slice(0, 50)} » absent du bloc ${fix.block}.`);
          continue;
        }
        if ((fix.replace || '').length > find.length * 3 + 240) {
          reject(fix, 'Remplacement trop long pour une correction ciblée.');
          continue;
        }
        // Keep the article's own characters for the passage being replaced.
        const exactFind = text.slice(at, at + find.length);
        valid.push({ ...fix, find: exactFind, label: 'Texte corrigé', was: exactFind, now: fix.replace || '(supprimé)' });
        continue;
      }
      // addLink
      const phrase = (fix.phrase || '').trim();
      const path = normalizePath(fix.url || '');
      const external = /^https:\/\//i.test(fix.url || '') && !path;
      if (!phrase || phrase.length < 3 || phrase.length > 90 || GENERIC_ANCHORS.has(phrase.toLowerCase())) {
        reject(fix, 'Ancre trop courte, trop longue ou générique.');
        continue;
      }
      if (!external && (!path || !ctx.targetPaths.has(path))) {
        reject(fix, `${fix.url} n’est pas une page publiée du site.`);
        continue;
      }
      if (path && linked.has(path)) {
        reject(fix, `L’article lie déjà ${path}.`);
        continue;
      }
      const at = occurrenceOutsideLinks(text, phrase);
      if (at === -1) {
        reject(fix, `« ${phrase} » introuvable (hors liens) dans le bloc ${fix.block}.`);
        continue;
      }
      if (path) linked.add(path);
      const exact = text.slice(at, at + phrase.length);
      valid.push({ ...fix, phrase: exact, label: path ? 'Lien interne' : 'Lien externe', was: exact, now: path || fix.url });
      continue;
    }

    if (fix.op === 'setImageAlt') {
      const node = content[fix.block ?? -1];
      const alt = (fix.alt || '').trim();
      if (!node || node.type !== 'imageFigure') {
        reject(fix, `Le bloc ${fix.block} n’est pas une image.`);
        continue;
      }
      if (alt.length < 5 || alt.length > 125) {
        reject(fix, 'Texte alternatif de 5 à 125 caractères attendu.');
        continue;
      }
      valid.push({ ...fix, alt, label: 'Texte alternatif', was: String(node.attrs?.alt || '(vide)'), now: alt });
      continue;
    }

    if (fix.op === 'insertBlocks') {
      const proposed = fix.blocks || [];
      if (!proposed.length) {
        reject(fix, 'Blocs proposés vides ou d’un type non pris en charge.');
        continue;
      }
      const blocks = docHasFaq(state.doc) ? proposed.filter((b) => b.type !== 'faqAccordionBlock') : proposed;
      if (!blocks.length) {
        reject(fix, 'L’article contient déjà une FAQ : une seule est autorisée.');
        continue;
      }
      const existingHeadings = new Set(content.filter((n) => n.type === 'heading').map((n) => norm(extractNodePlainText(n))));
      if (blocks.some((b) => b.type === 'heading' && existingHeadings.has(norm((b as any).text)))) {
        reject(fix, 'Un sous-titre proposé existe déjà dans l’article.');
        continue;
      }
      const after = fix.after === undefined || Number.isNaN(fix.after) ? content.length - 1 : Math.min(Math.max(-1, fix.after), content.length - 1);
      const where = after === -1 ? 'en ouverture' : `après le bloc ${after}${content[after]?.type === 'heading' ? ` « ${extractNodePlainText(content[after]).slice(0, 40)} »` : ''}`;
      valid.push({
        ...fix,
        blocks,
        after,
        label: 'Contenu ajouté',
        was: where,
        now: blocks.map((b) => blockText(b)).join(' · ').slice(0, 220)
      });
    }
  }
  return { valid, rejected };
}

// ---------------------------------------------------------------- application

/** Applies validated fixes as minimal edits; returns the new state. */
export function applyAuditFixes(state: EditorFieldState, fixes: PreparedFix[]): EditorFieldState {
  const next: EditorFieldState = { ...state, doc: { type: 'doc', content: [...(state.doc.content || [])] } };
  const content = next.doc.content;

  // 1. In-place edits first (indexes are still the original ones).
  for (const fix of fixes) {
    if (fix.op === 'setField' && fix.field && fix.value) next[fix.field] = fix.value;
    if ((fix.op === 'replaceText' || fix.op === 'addLink') && typeof fix.block === 'number') {
      const node = content[fix.block];
      const text = getBlockText(node, fix.item);
      if (!node || text === null) continue;
      let updated = text;
      if (fix.op === 'replaceText' && fix.find) {
        const at = indexOfLoose(text, fix.find);
        if (at === -1) continue;
        updated = text.slice(0, at) + (fix.replace || '') + text.slice(at + fix.find.length);
      } else if (fix.op === 'addLink' && fix.phrase) {
        const at = occurrenceOutsideLinks(text, fix.phrase);
        if (at === -1) continue;
        const url = normalizePath(fix.url || '') || fix.url;
        updated = `${text.slice(0, at)}[${text.slice(at, at + fix.phrase.length)}](${url})${text.slice(at + fix.phrase.length)}`;
      }
      updated = updated.replace(/ {2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1');
      content[fix.block] = setBlockText(node, updated, fix.item);
    }
    if (fix.op === 'setImageAlt' && typeof fix.block === 'number' && content[fix.block]?.type === 'imageFigure') {
      content[fix.block] = { ...content[fix.block], attrs: { ...(content[fix.block].attrs || {}), alt: fix.alt } };
    }
  }

  // 2. Insertions, from the bottom up so earlier indexes stay valid.
  const inserts = fixes
    .filter((f) => f.op === 'insertBlocks' && f.blocks?.length)
    .sort((a, b) => Number(b.after ?? content.length) - Number(a.after ?? content.length));
  for (const fix of inserts) {
    let blocks = fix.blocks || [];
    if (docHasFaq(next.doc)) blocks = blocks.filter((b) => b.type !== 'faqAccordionBlock');
    if (!blocks.length) continue;
    const nodes = convertTemplateBlocksToTiptapDoc(blocks).content;
    const after = typeof fix.after === 'number' ? Math.min(fix.after, content.length - 1) : content.length - 1;
    const lone = content.length === 1 && content[0].type === 'paragraph' && !extractNodePlainText(content[0]).trim();
    if (lone) content.splice(0, 1, ...nodes);
    else content.splice(after + 1, 0, ...nodes);
  }
  return next;
}
