import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Link2, Loader2, Search, Unlink, X } from 'lucide-react';

/**
 * Inline link tool for the article canvas.
 *
 * Text blocks are plain textareas whose inline syntax is markdown: `[ancre](/chemin/)`.
 * Selecting text inside a textarea flagged `data-inline-links` shows a small toolbar;
 * "Lier" (or Ctrl/Cmd+K) opens a picker fed by the site's live pages, ranked for this article.
 * The chosen link is written into the textarea through a native input event, so every block
 * keeps its own onChange logic (autosave, history) untouched.
 */

export interface LinkTarget {
  id: string;
  urlPath: string;
  title: string;
  pageType: string;
  siloPath?: string | null;
  primaryKeyword?: string | null;
  incomingLinksCount?: number;
  score?: number;
  reasons?: string[];
}

export const PAGE_TYPE_LABEL: Record<string, string> = {
  BLOG_ARTICLE: 'Article',
  CHILD_SILO: 'Service',
  MOTHER_HUB: 'Page pilier',
  CONVERSION: 'Conversion',
  HOME: 'Accueil',
  LEGAL: 'Légal',
  OTHER: 'Autre'
};

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function normalizeSitePath(href: string): string | null {
  const raw = (href || '').trim();
  if (!raw || raw.startsWith('#') || /^(mailto|tel|javascript):/i.test(raw)) return null;
  let path: string;
  if (raw.startsWith('/') && !raw.startsWith('//')) path = raw;
  else if (/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(raw)) path = raw.replace(/^https?:\/\/(www\.)?yassinechouraichi\.com/i, '') || '/';
  else return null;
  path = (path.split(/[?#]/)[0] || '/').replace(/\/{2,}/g, '/').toLowerCase();
  if (!path.endsWith('/') && !/\.[a-z0-9]{2,5}$/.test(path)) path = `${path}/`;
  return path;
}

/** Every `[label](url)` written in the article's text blocks. */
export function collectDocLinks(texts: string[]): Array<{ label: string; url: string; path: string | null }> {
  const out: Array<{ label: string; url: string; path: string | null }> = [];
  for (const t of texts) {
    LINK_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = LINK_RE.exec(t)) !== null) out.push({ label: m[1], url: m[2], path: normalizeSitePath(m[2]) });
  }
  return out;
}

interface Selection {
  el: HTMLTextAreaElement;
  start: number;
  end: number;
  text: string;
  link: { start: number; end: number; label: string; url: string } | null;
}

/** Pixel position of a character offset inside a textarea (mirror-div technique). */
function caretRect(el: HTMLTextAreaElement, pos: number): { top: number; left: number; height: number } {
  const style = window.getComputedStyle(el);
  const div = document.createElement('div');
  const props = [
    'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth',
    'borderBottomWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight',
    'textTransform', 'wordSpacing', 'textIndent', 'tabSize'
  ] as const;
  for (const p of props) (div.style as any)[p] = (style as any)[p];
  div.style.position = 'absolute';
  div.style.visibility = 'hidden';
  div.style.whiteSpace = 'pre-wrap';
  div.style.overflowWrap = 'break-word';
  div.style.top = '0';
  div.style.left = '-9999px';
  div.textContent = el.value.slice(0, pos);
  const span = document.createElement('span');
  span.textContent = el.value.slice(pos) || '.';
  div.appendChild(span);
  document.body.appendChild(div);
  const r = el.getBoundingClientRect();
  const top = r.top + span.offsetTop - el.scrollTop;
  const left = r.left + span.offsetLeft - el.scrollLeft;
  const height = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
  document.body.removeChild(div);
  return { top, left, height };
}

/** Writes a new value into a React-controlled textarea so its onChange runs. */
function writeValue(el: HTMLTextAreaElement, value: string, caret: number) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus();
  requestAnimationFrame(() => el.setSelectionRange(caret, caret));
}

const cleanAnchor = (v: string) => v.replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();

interface InlineLinkToolProps {
  articleId: string;
  container: HTMLElement | null;
  /** Paths already linked anywhere in the article (to flag "déjà lié"). */
  linkedPaths: Set<string>;
  /** Target chosen from Maillage interne: one-click link for the next selection. */
  presetTarget: LinkTarget | null;
  onPresetUsed: () => void;
  onTargetsLoaded?: (targets: LinkTarget[]) => void;
  onToast: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export const InlineLinkTool: React.FC<InlineLinkToolProps> = ({
  articleId,
  container,
  linkedPaths,
  presetTarget,
  onPresetUsed,
  onTargetsLoaded,
  onToast
}) => {
  const [sel, setSel] = useState<Selection | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [targets, setTargets] = useState<LinkTarget[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [anchor, setAnchor] = useState('');
  const [active, setActive] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const loadTargets = useCallback(async () => {
    if (targets || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/internal-links/targets?articleId=${articleId}`, { credentials: 'include' });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error();
      setTargets(json.data.targets);
      onTargetsLoaded?.(json.data.targets);
    } catch {
      onToast({ type: 'error', text: 'Impossible de charger les pages du site.' });
      setTargets([]);
    } finally {
      setLoading(false);
    }
  }, [articleId, targets, loading, onTargetsLoaded, onToast]);

  // Preload once so the picker opens instantly and the SEO tab can resolve link titles.
  useEffect(() => {
    loadTargets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  const readSelection = useCallback(() => {
    if (pickerOpen) return;
    const el = document.activeElement;
    if (!(el instanceof HTMLTextAreaElement) || !el.hasAttribute('data-inline-links') || (container && !container.contains(el))) {
      setSel(null);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    LINK_RE.lastIndex = 0;
    let link: Selection['link'] = null;
    let m: RegExpExecArray | null;
    while ((m = LINK_RE.exec(el.value)) !== null) {
      const s = m.index;
      const e = m.index + m[0].length;
      if (start >= s && end <= e && !(start === end && (start === s || start === e))) {
        link = { start: s, end: e, label: m[1], url: m[2] };
        break;
      }
    }
    if (start === end && !link) {
      setSel(null);
      return;
    }
    setSel({ el, start, end, text: el.value.slice(start, end), link });
  }, [container, pickerOpen]);

  useEffect(() => {
    document.addEventListener('selectionchange', readSelection);
    return () => document.removeEventListener('selectionchange', readSelection);
  }, [readSelection]);

  // Position the toolbar above the start of the selection; follow scrolling.
  useEffect(() => {
    if (!sel) {
      setPos(null);
      return;
    }
    const place = () => {
      const r = caretRect(sel.el, sel.link ? sel.link.start : sel.start);
      const box = sel.el.getBoundingClientRect();
      const top = Math.max(8, r.top - 44);
      const left = Math.min(Math.max(8, r.left), window.innerWidth - 300);
      // Hide when the anchor point scrolled out of the textarea's visible area.
      if (r.top < box.top - 4 || r.top > box.bottom) setPos(null);
      else setPos({ top, left });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [sel]);

  const openPicker = useCallback(() => {
    if (!sel) return;
    setAnchor(cleanAnchor(sel.link ? sel.link.label : sel.text));
    setQuery('');
    setActive(0);
    setPickerOpen(true);
    loadTargets();
    requestAnimationFrame(() => searchRef.current?.focus());
  }, [sel, loadTargets]);

  // Ctrl/Cmd + K inside a linkable block.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const el = document.activeElement;
        if (el instanceof HTMLTextAreaElement && el.hasAttribute('data-inline-links') && sel) {
          e.preventDefault();
          openPicker();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sel, openPicker]);

  const closePicker = useCallback(
    (refocus = true) => {
      setPickerOpen(false);
      if (refocus && sel) {
        sel.el.focus();
        sel.el.setSelectionRange(sel.start, sel.end);
      }
    },
    [sel]
  );

  useEffect(() => {
    if (!pickerOpen) return;
    const onDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) closePicker(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [pickerOpen, closePicker]);

  const applyLink = (url: string, label?: string) => {
    if (!sel) return;
    const text = cleanAnchor(label ?? anchor) || cleanAnchor(sel.text) || url;
    const markup = `[${text}](${url})`;
    const from = sel.link ? sel.link.start : sel.start;
    const to = sel.link ? sel.link.end : sel.end;
    const value = sel.el.value.slice(0, from) + markup + sel.el.value.slice(to);
    setPickerOpen(false);
    writeValue(sel.el, value, from + markup.length);
    setSel(null);
    onToast({ type: 'success', text: `Lien ajouté vers ${url}` });
  };

  const removeLink = () => {
    if (!sel?.link) return;
    const { start, end, label } = sel.link;
    const value = sel.el.value.slice(0, start) + label + sel.el.value.slice(end);
    writeValue(sel.el, value, start + label.length);
    setSel(null);
  };

  const q = query.trim().toLowerCase();
  const isExternal = /^https?:\/\//i.test(query.trim()) && !/yassinechouraichi\.com/i.test(query.trim());
  const filtered = useMemo(() => {
    const list = targets || [];
    if (!q) return list;
    return list.filter((t) => `${t.title} ${t.urlPath} ${t.primaryKeyword || ''}`.toLowerCase().includes(q));
  }, [targets, q]);
  const suggested = !q ? filtered.filter((t) => (t.score || 0) > 0).slice(0, 6) : [];
  const rest = !q ? filtered.filter((t) => !suggested.includes(t)) : filtered;
  const flat = [...suggested, ...rest];

  const onPickerKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePicker();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(flat.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (isExternal) applyLink(query.trim());
      else if (flat[active]) applyLink(flat[active].urlPath);
    }
  };

  useEffect(() => {
    document.getElementById(`link-target-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const row = (t: LinkTarget, i: number) => {
    const already = linkedPaths.has(normalizeSitePath(t.urlPath) || '');
    return (
      <li key={t.id} role="option" aria-selected={i === active} id={`link-target-${i}`}>
        <button
          type="button"
          onMouseEnter={() => setActive(i)}
          onClick={() => applyLink(t.urlPath)}
          className={`w-full rounded-lg px-3 py-2 text-left transition-colors ${i === active ? 'bg-[#EEF5E8]' : 'hover:bg-[#F6F7F4]'}`}
          data-testid={`link-target-option-${t.id}`}
        >
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-[#171916]">{t.title}</span>
              <span className="block truncate font-mono text-[11px] text-[#60655C]">{t.urlPath}</span>
            </span>
            <span className="shrink-0 text-[11px] text-[#60655C]">{PAGE_TYPE_LABEL[t.pageType] || t.pageType}</span>
          </span>
          {(already || (t.reasons && t.reasons.length > 0)) && (
            <span className="mt-1 flex flex-wrap gap-1">
              {already && <span className="rounded bg-[#FFF6E5] px-1.5 py-0.5 text-[10px] font-medium text-[#8A5A00]">Déjà lié dans l’article</span>}
              {(t.reasons || []).slice(0, 2).map((r) => (
                <span key={r} className="rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[10px] text-[#525650]">
                  {r}
                </span>
              ))}
            </span>
          )}
        </button>
      </li>
    );
  };

  if (!sel || !pos) return null;

  const pickerTop = Math.min(pos.top + 44, window.innerHeight - 440);
  const pickerLeft = Math.min(pos.left, window.innerWidth - 400);

  return (
    <>
      {!pickerOpen && (
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label="Lien"
          onMouseDown={(e) => e.preventDefault()}
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 flex items-center gap-0.5 rounded-xl border border-[#E8EAE5] bg-white p-1 shadow-[0_8px_24px_rgba(23,25,22,0.12)]"
          data-testid="inline-link-toolbar"
        >
          {sel.link ? (
            <>
              <span className="max-w-[180px] truncate px-2 font-mono text-[11px] text-[#525650]" title={sel.link.url}>
                {sel.link.url}
              </span>
              <button type="button" onClick={openPicker} className="h-8 rounded-lg px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F1F2EE]" data-testid="inline-link-edit">
                Modifier
              </button>
              <button
                type="button"
                onClick={removeLink}
                aria-label="Retirer le lien"
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]"
                data-testid="inline-link-remove"
              >
                <Unlink className="h-3.5 w-3.5" /> Retirer
              </button>
            </>
          ) : (
            <>
              {presetTarget && (
                <button
                  type="button"
                  onClick={() => {
                    applyLink(presetTarget.urlPath, sel.text);
                    onPresetUsed();
                  }}
                  className="inline-flex h-8 max-w-[260px] items-center gap-1.5 rounded-lg bg-[#92CC64] px-2.5 text-xs font-semibold text-[#171916] hover:bg-[#7DB950]"
                  data-testid="inline-link-preset"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Lier vers {presetTarget.urlPath}</span>
                </button>
              )}
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F1F2EE]"
                data-testid="inline-link-btn"
              >
                <Link2 className="h-3.5 w-3.5" /> {presetTarget ? 'Autre page' : 'Lier'}
                <kbd className="ml-1 hidden rounded border border-[#E8EAE5] px-1 font-sans text-[10px] text-[#9A9E96] sm:inline">Ctrl K</kbd>
              </button>
            </>
          )}
        </div>
      )}

      {pickerOpen && (
        <div
          ref={pickerRef}
          role="dialog"
          aria-label="Lier vers une page"
          onKeyDown={onPickerKey}
          style={window.innerWidth >= 640 ? { top: Math.max(8, pickerTop), left: Math.max(8, pickerLeft) } : undefined}
          className="fixed inset-x-2 bottom-2 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white shadow-[0_16px_48px_rgba(23,25,22,0.18)] sm:inset-x-auto sm:bottom-auto sm:max-h-[420px] sm:w-[380px]"
          data-testid="inline-link-picker"
        >
          <div className="space-y-2 border-b border-[#E8EAE5] p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#171916]">{sel.link ? 'Modifier le lien' : 'Lier vers une page'}</p>
              <button type="button" onClick={() => closePicker()} aria-label="Fermer" className="rounded-md p-1 text-[#60655C] hover:bg-[#F1F2EE]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="block">
              <span className="text-[11px] font-medium text-[#60655C]">Texte d’ancre</span>
              <input
                value={anchor}
                onChange={(e) => setAnchor(e.target.value)}
                className="mt-0.5 h-9 w-full rounded-lg border border-[#E8EAE5] px-2.5 text-sm focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40"
                data-testid="inline-link-anchor"
              />
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder="Rechercher une page ou coller une URL https://"
                aria-label="Rechercher une page"
                className="h-9 w-full rounded-lg border border-[#E8EAE5] pl-8 pr-2.5 text-sm focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40"
                data-testid="inline-link-search"
              />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {loading && !targets ? (
              <p className="flex items-center gap-2 px-3 py-4 text-sm text-[#60655C]">
                <Loader2 className="h-4 w-4 animate-spin" /> Chargement des pages…
              </p>
            ) : isExternal ? (
              <button
                type="button"
                onClick={() => applyLink(query.trim())}
                className="flex w-full items-center gap-2 rounded-lg bg-[#EEF5E8] px-3 py-2.5 text-left text-sm text-[#171916]"
                data-testid="inline-link-external"
              >
                <ExternalLink className="h-4 w-4 shrink-0 text-[#276A3C]" />
                <span className="min-w-0 truncate">Lien externe : {query.trim()}</span>
              </button>
            ) : flat.length === 0 ? (
              <p className="px-3 py-4 text-sm text-[#60655C]">Aucune page publiée ne correspond.</p>
            ) : (
              <ul role="listbox" aria-label="Pages du site">
                {suggested.length > 0 && <li className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#60655C]">Suggérées pour cet article</li>}
                {suggested.map((t, i) => row(t, i))}
                {suggested.length > 0 && rest.length > 0 && (
                  <li className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-[#60655C]">Toutes les pages</li>
                )}
                {rest.map((t, i) => row(t, i + suggested.length))}
              </ul>
            )}
          </div>
          <p className="border-t border-[#E8EAE5] px-3 py-2 text-[11px] text-[#60655C]">
            Seules les pages publiées dans la langue de l’article sont proposées. ↑↓ pour naviguer, Entrée pour lier.
          </p>
        </div>
      )}
    </>
  );
};
