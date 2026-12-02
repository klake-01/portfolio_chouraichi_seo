import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  ChevronDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  LayoutTemplate,
  Loader2,
  Monitor,
  PenLine,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from './components/ArticleCreationDialog';
import { CTA_STYLES, CTA_TYPE_LABEL, CtaPreview } from './components/CtaPreview';
import { CTA_STARTERS, runCtaChecks } from './ctaStarterTemplates';
import { serializeTiptapDocToHtml } from '../../../utils/tiptapDocumentEngine';

// ---------------------------------------------------------------- types

interface CtaTemplate {
  id: string;
  name: string;
  ctaType: string;
  title: string;
  description: string;
  buttonText: string;
  destinationUrl: string;
  language: string;
  visualStyle: string;
  trackingId: string;
  isActive: boolean;
  clickCount: number;
  lastClickAt: string | null;
  destination: { status: 'OK' | 'EXTERNAL' | 'REDIRECT' | 'UNKNOWN'; detail?: string };
  usage: { articles: number; outdated: number; items: Array<{ articleId: string; title: string; status: string; outdated: boolean }> };
}

interface Redirect {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: number;
  hitCount: number;
  lastHitAt: string | null;
  isActive: boolean;
  createdAt: string;
  origin: 'SLUG_CHANGE' | 'MANUAL';
  targetStatus: 'OK' | 'CHAIN' | 'UNKNOWN';
  article?: { id: string; title: string } | null;
}

interface SitemapStatus {
  index: string;
  children: Array<{ url: string; label: string; count: number }>;
  articles: Array<{ id: string; title: string; language: string; status: string; url: string; included: boolean; reason: string | null; lastmod: string }>;
  pages?: Array<{ id: string; title: string; language: string; url: string; included: boolean; reason: string | null; lastmod: string | null; origin: string }>;
  lastCrawl?: string | null;
  lastCrawlSummary?: { crawled: number; inSitemap: number; excluded: number; discovered: string[]; changed: number; finishedAt: string } | null;
  checks: Array<{ id: string; label: string; ok: boolean; detail?: string }>;
}

type Tab = 'cta' | 'redirects' | 'sitemap';

const FIELD =
  'h-11 sm:h-10 w-full rounded-xl border border-[#E8EAE5] bg-white px-3 text-sm text-[#171916] placeholder:text-[#9A9E96] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40';
const LABEL = 'block text-xs font-medium text-[#525650]';

const EMPTY_FORM = {
  name: '',
  ctaType: 'BOOK_CALL',
  title: '',
  description: '',
  buttonText: '',
  destinationUrl: '/book-a-call/',
  language: 'fr',
  visualStyle: 'MINT_HIGHLIGHT',
  trackingId: ''
};
type CtaForm = typeof EMPTY_FORM;

const SAMPLE_JSON = [
  {
    name: 'Audit SEO e-commerce (FR)',
    ctaType: 'SEO_AUDIT',
    language: 'fr',
    visualStyle: 'MINT_HIGHLIGHT',
    title: 'Votre boutique perd-elle du trafic organique ?',
    description: 'Un audit ciblé de vos fiches produits, catégories et performances Core Web Vitals.',
    buttonText: 'Demander un audit',
    destinationUrl: '/seo/seo-ecommerce/'
  }
];

const relative = (iso: string | null) => {
  if (!iso) return 'jamais';
  const d = (Date.now() - new Date(iso).getTime()) / 86400000;
  return d < 1 ? 'aujourd’hui' : d < 2 ? 'hier' : `il y a ${Math.floor(d)} j`;
};

const Segmented = <T extends string>({ value, options, onChange, label, testIdPrefix }: { value: T; options: Array<[T, React.ReactNode]>; onChange: (v: T) => void; label: string; testIdPrefix: string }) => (
  <div className="inline-flex gap-1 rounded-xl bg-[#F4F5F1] p-1" role="tablist" aria-label={label}>
    {options.map(([key, node]) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={value === key}
        onClick={() => onChange(key)}
        className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
          value === key ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
        }`}
        data-testid={`${testIdPrefix}-${key}`}
      >
        {node}
      </button>
    ))}
  </div>
);

const Dialog: React.FC<{ title: string; subtitle?: string; onClose: () => void; wide?: boolean; testId: string; children: React.ReactNode; footer?: React.ReactNode }> = ({
  title,
  subtitle,
  onClose,
  wide,
  testId,
  children,
  footer
}) => (
  // Radix Dialog: focus trap, scroll lock, Escape and outside click, focus restored on close.
  <RadixDialog.Root open onOpenChange={(open) => !open && onClose()}>
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[#171916]/35 p-2 sm:items-center sm:p-6">
        <RadixDialog.Content
          {...(subtitle ? {} : { 'aria-describedby': undefined })}
          className={`dialog-panel flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_64px_-24px_rgba(23,25,22,0.45)] focus:outline-none ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}
          data-testid={testId}
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] p-5">
            <div className="min-w-0">
              <RadixDialog.Title className="font-display text-base font-semibold text-[#171916]">{title}</RadixDialog.Title>
              {subtitle && <RadixDialog.Description className="mt-1 text-sm text-[#60655C]">{subtitle}</RadixDialog.Description>}
            </div>
            <RadixDialog.Close aria-label="Fermer" className="rounded-md p-1.5 text-[#60655C] hover:bg-[#F1F2EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]">
              <X className="h-4 w-4" />
            </RadixDialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8EAE5] p-4">{footer}</div>}
        </RadixDialog.Content>
      </RadixDialog.Overlay>
    </RadixDialog.Portal>
  </RadixDialog.Root>
);

const DestinationChip: React.FC<{ d?: CtaTemplate['destination'] }> = ({ d }) => {
  if (!d) return null;
  const map = {
    OK: ['bg-[#EEF5E8] text-[#276A3C]', 'Page en ligne'],
    EXTERNAL: ['bg-[#F4F5F1] text-[#525650]', 'Externe'],
    REDIRECT: ['bg-[#FFF6E5] text-[#8A5A00]', `Redirige vers ${d.detail || ''}`],
    UNKNOWN: ['bg-[#FEF3F2] text-[#B42318]', 'Page introuvable']
  } as const;
  const [cls, label] = map[d.status] || map.UNKNOWN;
  return <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${cls}`}>{label}</span>;
};

// ---------------------------------------------------------------- view

export const ContentTemplatesView: React.FC = () => {
  const [tab, setTab] = useState<Tab>(() => {
    const p = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('templatesTab') : null;
    return p === 'redirects' || p === 'sitemap' ? p : 'cta';
  });
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // CTA state
  const [templates, setTemplates] = useState<CtaTemplate[] | null>(null);
  const [ctaQuery, setCtaQuery] = useState('');
  const [ctaLang, setCtaLang] = useState<'all' | 'fr' | 'en'>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<{ id: string | null; form: CtaForm } | null>(null);
  const [formMode, setFormMode] = useState<'form' | 'json' | 'html'>('form');
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [htmlText, setHtmlText] = useState('');
  const [previewWidth, setPreviewWidth] = useState<'desktop' | 'mobile'>('desktop');
  const [startersOpen, setStartersOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [copiedCode, setCopiedCode] = useState<'json' | 'html' | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importResults, setImportResults] = useState<Array<{ name: string; ok: boolean; message?: string }> | null>(null);
  const [confirmArchive, setConfirmArchive] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [pages, setPages] = useState<Array<{ urlPath: string; title: string; language: string }>>([]);

  // Redirect state
  const [redirects, setRedirects] = useState<Redirect[] | null>(null);
  const [redirectQuery, setRedirectQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [redirectError, setRedirectError] = useState<string | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkResults, setBulkResults] = useState<Array<{ sourcePath: string; ok: boolean; message?: string }> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Sitemap state
  const [sitemap, setSitemap] = useState<SitemapStatus | null>(null);
  const [sitemapLoading, setSitemapLoading] = useState(false);
  const [sitemapFilter, setSitemapFilter] = useState<'all' | 'in' | 'out'>('all');
  const [sitemapScope, setSitemapScope] = useState<'articles' | 'pages'>('articles');
  const [sitemapRefreshing, setSitemapRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const flash = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice((n) => (n?.text === text ? null : n)), 5000);
  };

  const loadTemplates = useCallback(async () => {
    const res = await fetch('/api/v1/admin/cta-templates?includeArchived=1', { credentials: 'include' });
    const json = await res.json().catch(() => ({}));
    setTemplates(json.data || []);
  }, []);
  const loadRedirects = useCallback(async () => {
    const res = await fetch('/api/v1/admin/redirects', { credentials: 'include' });
    const json = await res.json().catch(() => ({}));
    setRedirects(json.data || []);
  }, []);
  const loadSitemap = useCallback(async () => {
    setSitemapLoading(true);
    try {
      const res = await fetch('/api/v1/admin/sitemap/status', { credentials: 'include' });
      const json = await res.json();
      setSitemap(json.data);
    } finally {
      setSitemapLoading(false);
    }
  }, []);
  // Re-crawls every site page (status, canonical, robots, hreflang) and rebuilds sitemap-pages.xml.
  const refreshSitemap = async () => {
    setSitemapRefreshing(true);
    try {
      const res = await fetch('/api/v1/admin/sitemap/refresh', { method: 'POST', credentials: 'include' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      const d = json.data;
      const parts = [`${d.inSitemap} pages incluses`, `${d.excluded} exclues`];
      if (d.discovered.length) parts.push(`${d.discovered.length} nouvelle(s) page(s) détectée(s)`);
      if (d.changed) parts.push(`${d.changed} contenu(s) modifié(s)`);
      flash('success', `Sitemap mis à jour : ${parts.join(', ')}.`);
      await loadSitemap();
    } catch (err: any) {
      flash('error', err.message || 'Mise à jour impossible.');
    } finally {
      setSitemapRefreshing(false);
    }
  };

  const loadPages = useCallback(async () => {
    if (pages.length) return;
    const res = await fetch('/api/v1/admin/internal-links/graph', { credentials: 'include' });
    const json = await res.json().catch(() => ({}));
    setPages((json.data?.pages || []).filter((p: any) => p.pageType !== 'LEGAL').map((p: any) => ({ urlPath: p.urlPath, title: p.title, language: p.language })));
  }, [pages.length]);

  useEffect(() => {
    loadTemplates();
    loadRedirects();
  }, [loadTemplates, loadRedirects]);
  useEffect(() => {
    if (tab === 'sitemap' && !sitemap) loadSitemap();
  }, [tab, sitemap, loadSitemap]);

  // ------------------------------------------------ CTA actions
  const visibleTemplates = useMemo(() => {
    const q = ctaQuery.trim().toLowerCase();
    return (templates || []).filter(
      (t) =>
        t.isActive !== showArchived &&
        (ctaLang === 'all' || t.language === ctaLang) &&
        (!q || [t.name, t.title, t.destinationUrl, t.trackingId].some((v) => v.toLowerCase().includes(q)))
    );
  }, [templates, ctaQuery, ctaLang, showArchived]);
  const activeCount = (templates || []).filter((t) => t.isActive).length;
  const archivedCount = (templates || []).length - activeCount;

  const openEditor = (t?: CtaTemplate) => {
    const form: CtaForm = t
      ? { name: t.name, ctaType: t.ctaType, title: t.title, description: t.description, buttonText: t.buttonText, destinationUrl: t.destinationUrl, language: t.language, visualStyle: t.visualStyle, trackingId: t.trackingId }
      : { ...EMPTY_FORM };
    setEditing({ id: t?.id || null, form });
    setStartersOpen(!t);
    setFormMode('form');
    setJsonError(null);
    setFormError(null);
    setHtmlText('');
    loadPages();
  };

  const setForm = (patch: Partial<CtaForm>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e));

  /** Fills the form from a starter template in the form's language; keeps name if already set, never the tracking id. */
  const applyStarter = (id: string) => {
    const s = CTA_STARTERS.find((x) => x.id === id);
    if (!s || !editing) return;
    const lang = editing.form.language === 'en' ? 'en' : 'fr';
    setForm({
      ...s[lang],
      ctaType: s.ctaType,
      visualStyle: s.visualStyle,
      name: editing.form.name.trim() ? editing.form.name : `${s.name} (${lang.toUpperCase()})`
    });
    setStartersOpen(false);
    setReplayKey((k) => k + 1);
    flash('success', `Modèle de départ « ${s.name} » appliqué : adaptez le texte à l’article puis enregistrez.`);
  };

  const copyCode = async (kind: 'json' | 'html') => {
    if (!editing) return;
    const { trackingId, ...rest } = editing.form;
    const text =
      kind === 'json'
        ? JSON.stringify(trackingId ? editing.form : rest, null, 2)
        : serializeTiptapDocToHtml({ type: 'doc', content: [{ type: 'ctaBlock', attrs: { ...editing.form, ctaTrackingId: trackingId } }] });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(kind);
      window.setTimeout(() => setCopiedCode((c) => (c === kind ? null : c)), 2000);
    } catch {
      flash('error', 'Copie impossible : le navigateur a refusé l’accès au presse-papiers.');
    }
  };

  useEffect(() => {
    if (editing && formMode === 'json') {
      const { trackingId, ...rest } = editing.form;
      setJsonText(JSON.stringify(trackingId ? editing.form : rest, null, 2));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formMode]);

  const applyJson = (text: string) => {
    setJsonText(text);
    try {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('Un objet JSON est attendu.');
      const patch: Partial<CtaForm> = {};
      for (const k of Object.keys(EMPTY_FORM) as Array<keyof CtaForm>) if (typeof obj[k] === 'string') patch[k] = obj[k];
      setForm(patch);
      setJsonError(null);
    } catch (err: any) {
      setJsonError(err.message || 'JSON invalide');
    }
  };

  const extractHtml = () => {
    const doc = new DOMParser().parseFromString(htmlText, 'text/html');
    const heading = doc.querySelector('h1, h2, h3, h4, strong');
    const para = [...doc.querySelectorAll('p')].find((p) => p.textContent?.trim() && !p.querySelector('a:only-child'));
    const link = doc.querySelector('a[href]');
    const patch: Partial<CtaForm> = {};
    if (heading?.textContent?.trim()) patch.title = heading.textContent.trim().slice(0, 110);
    if (para?.textContent?.trim()) patch.description = para.textContent.trim().replace(/\s+/g, ' ').slice(0, 240);
    if (link?.textContent?.trim()) patch.buttonText = link.textContent.trim().slice(0, 40);
    const href = link?.getAttribute('href') || '';
    if (href) patch.destinationUrl = href.replace(/^https?:\/\/(www\.)?yassinechouraichi\.com/i, '') || '/';
    if (!Object.keys(patch).length) {
      setFormError('Aucun titre, paragraphe ou lien trouvé dans ce HTML.');
      return;
    }
    setForm(patch);
    setFormError(null);
    setFormMode('form');
    flash('success', `${Object.keys(patch).length} champ(s) extrait(s) du HTML : vérifiez puis enregistrez.`);
  };

  const saveTemplate = async () => {
    if (!editing) return;
    setSaving(true);
    setFormError(null);
    const { trackingId, ...rest } = editing.form;
    try {
      const res = await fetch(editing.id ? `/api/v1/admin/cta-templates/${editing.id}` : '/api/v1/admin/cta-templates', {
        method: editing.id ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trackingId ? editing.form : rest)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      const outdated = json.data?.usage?.outdated || 0;
      setEditing(null);
      await loadTemplates();
      flash('success', outdated ? `Modèle enregistré. ${outdated} article(s) utilisent l’ancienne version : synchronisez-les depuis la carte.` : 'Modèle enregistré.');
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const ctaAction = async (url: string, method: string, success: (json: any) => string) => {
    const res = await fetch(url, { method, credentials: 'include' });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return flash('error', json?.error?.message || `Erreur ${res.status}`);
    await loadTemplates();
    flash('success', success(json));
  };

  const syncTemplate = async (t: CtaTemplate) => {
    setSyncing(t.id);
    try {
      await ctaAction(`/api/v1/admin/cta-templates/${t.id}/sync`, 'POST', (j) => `${j.data.updated} article(s) mis à jour avec « ${t.name} ».${j.data.skipped ? ` ${j.data.skipped} à ouvrir dans l’éditeur.` : ''}`);
    } finally {
      setSyncing(null);
    }
  };

  const parsedImport = useMemo(() => {
    if (!importText.trim()) return null;
    try {
      const data = JSON.parse(importText);
      const list = Array.isArray(data) ? data : [data];
      return { ok: true as const, list };
    } catch (err: any) {
      return { ok: false as const, error: err.message };
    }
  }, [importText]);

  const submitImport = async () => {
    if (!parsedImport?.ok) return;
    const res = await fetch('/api/v1/admin/cta-templates/import', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templates: parsedImport.list })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setImportResults([{ name: '', ok: false, message: json?.error?.message || `Erreur ${res.status}` }]);
    setImportResults(json.data.results);
    await loadTemplates();
    if (json.data.created) flash('success', `${json.data.created} modèle(s) importé(s).`);
  };

  // ------------------------------------------------ redirect actions
  const visibleRedirects = useMemo(() => {
    const q = redirectQuery.trim().toLowerCase();
    return (redirects || []).filter((r) => !q || r.sourcePath.includes(q) || r.targetPath.includes(q));
  }, [redirects, redirectQuery]);

  const addRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedirectError(null);
    const res = await fetch('/api/v1/admin/redirects', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourcePath: source, targetPath: target })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setRedirectError(json?.error?.message || `Erreur ${res.status}`);
    setSource('');
    setTarget('');
    setAddOpen(false);
    await loadRedirects();
    flash('success', `Redirection ${json.data.sourcePath} → ${json.data.targetPath} active.`);
  };

  const submitBulk = async () => {
    const rules = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [s = '', t = ''] = l.split(/\s*(?:;|\t|\s->\s|→)\s*/);
        return { sourcePath: s, targetPath: t };
      });
    if (!rules.length) return;
    const res = await fetch('/api/v1/admin/redirects/import', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setBulkResults([{ sourcePath: '', ok: false, message: json?.error?.message }]);
    setBulkResults(json.data.results);
    await loadRedirects();
    if (json.data.created) flash('success', `${json.data.created} redirection(s) créée(s).`);
  };

  const toggleRedirect = async (r: Redirect) => {
    await fetch(`/api/v1/admin/redirects/${r.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !r.isActive })
    });
    await loadRedirects();
  };

  const deleteRedirect = async (r: Redirect) => {
    if (confirmDelete !== r.id) return setConfirmDelete(r.id);
    setConfirmDelete(null);
    await fetch(`/api/v1/admin/redirects/${r.id}`, { method: 'DELETE', credentials: 'include' });
    await loadRedirects();
    flash('success', `Redirection ${r.sourcePath} supprimée.`);
  };

  // ------------------------------------------------ render
  const form = editing?.form;
  const pageOptions = pages.filter((p) => !form || p.language === form.language);
  const sitemapList: Array<{ id: string; title: string; url: string; included: boolean; reason: string | null; lastmod: string | null }> = sitemap
    ? sitemapScope === 'pages'
      ? sitemap.pages || []
      : sitemap.articles || []
    : [];
  const checks = form ? runCtaChecks(form, pages.map((p) => p.urlPath)) : [];
  const passed = checks.filter((c) => c.ok).length;

  return (
    <div className="space-y-6" data-testid="content-templates-view">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#171916]">Templates & Redirections</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#525650]">Appels à l’action réutilisables dans les articles, redirections 301 du site et sitemaps envoyés à Google.</p>
        </div>
        <div className="overflow-x-auto">
          <Segmented<Tab>
            value={tab}
            onChange={setTab}
            label="Sections"
            testIdPrefix="templates-tab"
            options={[
              ['cta', <>CTA <span className="tabular-nums text-[#9A9E96]">{activeCount}</span></>],
              ['redirects', <>Redirections <span className="tabular-nums text-[#9A9E96]">{(redirects || []).length}</span></>],
              ['sitemap', 'Sitemap']
            ]}
          />
        </div>
      </div>

      {notice && (
        <div role={notice.type === 'error' ? 'alert' : 'status'} className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === 'error' ? 'border-[#F5C2BC] bg-[#FEF3F2] text-[#912018]' : 'border-[#CFE6BF] bg-[#F3F9EE] text-[#276A3C]'}`} data-testid="templates-notice">
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Fermer" className="-m-1 rounded p-1 hover:bg-black/5">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ======================================================= CTA */}
      {tab === 'cta' && (
        <section className="space-y-4" data-testid="cta-section">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
              <input type="search" value={ctaQuery} onChange={(e) => setCtaQuery(e.target.value)} placeholder="Rechercher un modèle, un titre ou une URL" aria-label="Rechercher un modèle" className={`${FIELD} pl-9`} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented<'all' | 'fr' | 'en'> value={ctaLang} onChange={setCtaLang} label="Langue" testIdPrefix="cta-lang" options={[['all', 'Tous'], ['fr', 'FR'], ['en', 'EN']]} />
              <button type="button" onClick={() => setShowArchived((v) => !v)} aria-pressed={showArchived} className={BTN_GHOST} data-testid="cta-archived-toggle">
                <Archive className="h-4 w-4" /> {showArchived ? 'Modèles actifs' : `Archivés (${archivedCount})`}
              </button>
              <button type="button" onClick={() => { setImportOpen(true); setImportResults(null); }} className={BTN_SECONDARY} data-testid="cta-import-btn">
                <Upload className="h-4 w-4" /> Importer JSON
              </button>
              <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY} data-testid="cta-new-btn">
                <Plus className="h-4 w-4" /> Nouveau CTA
              </button>
            </div>
          </div>

          {!templates ? (
            <p className="flex items-center gap-2 py-10 text-sm text-[#60655C]">
              <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
            </p>
          ) : visibleTemplates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D5D8D0] bg-white p-10 text-center">
              <p className="text-sm font-medium text-[#171916]">{showArchived ? 'Aucun modèle archivé.' : 'Aucun modèle ne correspond.'}</p>
              {!showArchived && <p className="mt-1 text-sm text-[#60655C]">Créez un CTA ou importez-en depuis un fichier JSON.</p>}
            </div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {visibleTemplates.map((t) => (
                <li key={t.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white" data-testid={`cta-card-${t.trackingId}`}>
                  <div className="flex items-start justify-between gap-3 px-5 pt-5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#171916]">{t.name}</p>
                      <p className="mt-0.5 text-xs text-[#60655C]">
                        {CTA_TYPE_LABEL[t.ctaType] || t.ctaType} · <span className="uppercase">{t.language}</span>
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#F4F5F1] px-1.5 py-0.5 font-mono text-[10px] text-[#60655C]" title="Identifiant de suivi des clics">
                      {t.trackingId}
                    </span>
                  </div>
                  <div className="px-5 pt-4">
                    <CtaPreview cta={{ ...t, ctaTrackingId: t.trackingId }} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 px-5 text-xs text-[#60655C]">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 truncate font-mono">{t.destinationUrl}</span>
                    <DestinationChip d={t.destination} />
                  </div>
                  <dl className="mx-5 mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#E8EAE5] bg-[#E8EAE5] text-xs [&>*]:bg-[#FAFAF8]">
                    <div className="px-3 py-2">
                      <dt className="text-[#60655C]">Articles</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-[#171916]" data-testid={`cta-usage-${t.trackingId}`}>
                        {t.usage?.articles ?? 0}
                        {(t.usage?.outdated ?? 0) > 0 && <span className="ml-1 font-medium text-[#9A5B00]">· {t.usage?.outdated} à mettre à jour</span>}
                      </dd>
                    </div>
                    <div className="px-3 py-2">
                      <dt className="text-[#60655C]">Clics</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-[#171916]">
                        {t.clickCount} <span className="font-normal text-[#9A9E96]">· {relative(t.lastClickAt)}</span>
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-wrap items-center gap-1 px-3 py-3">
                    {t.isActive ? (
                      <>
                        <button type="button" onClick={() => openEditor(t)} className={BTN_GHOST} data-testid={`cta-edit-${t.trackingId}`}>
                          <PenLine className="h-4 w-4" /> Modifier
                        </button>
                        <button type="button" onClick={() => ctaAction(`/api/v1/admin/cta-templates/${t.id}/duplicate`, 'POST', () => `« ${t.name} » dupliqué.`)} className={BTN_GHOST} data-testid={`cta-duplicate-${t.trackingId}`}>
                          <Copy className="h-4 w-4" /> Dupliquer
                        </button>
                        {(t.usage?.outdated ?? 0) > 0 && (
                          <button type="button" onClick={() => syncTemplate(t)} disabled={syncing === t.id} className={BTN_SECONDARY} data-testid={`cta-sync-${t.trackingId}`}>
                            {syncing === t.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Synchroniser
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (confirmArchive !== t.id) return setConfirmArchive(t.id);
                            setConfirmArchive(null);
                            ctaAction(`/api/v1/admin/cta-templates/${t.id}`, 'DELETE', (j) =>
                              j.data.usedInArticles ? `« ${t.name} » archivé. ${j.data.usedInArticles} article(s) gardent leur copie.` : `« ${t.name} » archivé.`
                            );
                          }}
                          onBlur={() => setConfirmArchive((c) => (c === t.id ? null : c))}
                          className={`${BTN_GHOST} ml-auto ${confirmArchive === t.id ? '!bg-[#FEF3F2] !text-[#B42318]' : ''}`}
                          data-testid={`cta-archive-${t.trackingId}`}
                        >
                          <Archive className="h-4 w-4" /> {confirmArchive === t.id ? 'Confirmer' : 'Archiver'}
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => ctaAction(`/api/v1/admin/cta-templates/${t.id}/restore`, 'POST', () => `« ${t.name} » restauré.`)} className={BTN_GHOST} data-testid={`cta-restore-${t.trackingId}`}>
                        <RotateCcw className="h-4 w-4" /> Restaurer
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ======================================================= Redirects */}
      {tab === 'redirects' && (
        <section className="overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white" data-testid="redirects-section">
          <div className="flex flex-col gap-2 border-b border-[#E8EAE5] p-4 sm:flex-row sm:items-center sm:px-6">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
              <input type="search" value={redirectQuery} onChange={(e) => setRedirectQuery(e.target.value)} placeholder="Rechercher une adresse" aria-label="Rechercher une redirection" className={`${FIELD} pl-9`} />
            </div>
            <button type="button" onClick={() => { setBulkOpen(true); setBulkResults(null); loadPages(); }} className={BTN_SECONDARY} data-testid="redirect-bulk-btn">
              <Upload className="h-4 w-4" /> Importer
            </button>
            <button type="button" onClick={() => { setAddOpen((v) => !v); loadPages(); setRedirectError(null); }} className={BTN_PRIMARY} data-testid="redirect-add-btn">
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>

          {addOpen && (
            <form onSubmit={addRedirect} className="grid gap-3 border-b border-[#E8EAE5] bg-[#FAFAF8] p-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] lg:items-end" data-testid="redirect-form">
              <label className={LABEL}>
                Ancienne adresse (source)
                <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="/ancienne-page/" className={`${FIELD} mt-1 font-mono`} data-testid="redirect-source" required />
              </label>
              <ArrowRight className="hidden h-4 w-4 self-center text-[#9A9E96] lg:mb-3 lg:block" aria-hidden="true" />
              <label className={LABEL}>
                Nouvelle adresse (page publiée)
                <input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="/seo/audit-seo/" list="redirect-targets" className={`${FIELD} mt-1 font-mono`} data-testid="redirect-target" required />
                <datalist id="redirect-targets">
                  {pages.map((p) => (
                    <option key={p.urlPath} value={p.urlPath}>
                      {p.title}
                    </option>
                  ))}
                </datalist>
              </label>
              <button type="submit" className={BTN_PRIMARY} data-testid="redirect-submit">
                Créer la 301
              </button>
              {redirectError && (
                <p role="alert" className="text-sm text-[#B42318] lg:col-span-4" data-testid="redirect-error">
                  {redirectError}
                </p>
              )}
              <p className="text-xs text-[#60655C] lg:col-span-4">Les chaînes sont aplaties automatiquement (A → B → C devient A → C). Les changements de slug créent leur redirection seuls.</p>
            </form>
          )}

          {!redirects ? (
            <p className="flex items-center gap-2 p-10 text-sm text-[#60655C]">
              <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
            </p>
          ) : visibleRedirects.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-[#171916]">Aucune redirection.</p>
              <p className="mt-1 text-sm text-[#60655C]">Ajoutez une 301 quand une page change d’adresse ou disparaît, pour conserver son trafic et ses liens.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF0EB]" data-testid="redirects-table">
              {visibleRedirects.map((r) => (
                <li key={r.id} className={`grid gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_10rem_auto] lg:items-center ${r.isActive ? '' : 'opacity-60'}`} data-testid={`redirect-row-${r.sourcePath}`}>
                  <div className="min-w-0">
                    <p className="flex min-w-0 flex-wrap items-center gap-x-2 font-mono text-sm">
                      <span className="truncate text-[#171916]">{r.sourcePath}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9A9E96]" aria-hidden="true" />
                      <span className="truncate text-[#276A3C]">{r.targetPath}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-[#60655C]">
                      <span>{r.origin === 'SLUG_CHANGE' ? `Slug modifié${r.article ? ` · ${r.article.title}` : ''}` : 'Manuelle'}</span>
                      <span>· {r.statusCode}</span>
                      {r.targetStatus !== 'OK' && <span className="font-medium text-[#B42318]">· destination {r.targetStatus === 'CHAIN' ? 'elle-même redirigée' : 'introuvable'}</span>}
                    </p>
                  </div>
                  <p className="text-xs text-[#60655C] lg:text-right">
                    <span className="font-semibold tabular-nums text-[#171916]">{r.hitCount}</span> visite(s) · {relative(r.lastHitAt)}
                  </p>
                  <div className="flex items-center gap-1 lg:justify-end">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.isActive}
                      aria-label={r.isActive ? 'Désactiver la redirection' : 'Activer la redirection'}
                      onClick={() => toggleRedirect(r)}
                      className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${r.isActive ? 'bg-[#4E9A3A]' : 'bg-[#D5D8D0]'}`}
                      data-testid={`redirect-toggle-${r.sourcePath}`}
                    >
                      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${r.isActive ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                    </button>
                    <a href={r.sourcePath} target="_blank" rel="noreferrer" aria-label={`Tester ${r.sourcePath}`} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#525650] hover:bg-[#F1F2EE]">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteRedirect(r)}
                      onBlur={() => setConfirmDelete((c) => (c === r.id ? null : c))}
                      aria-label={confirmDelete === r.id ? 'Confirmer la suppression' : 'Supprimer'}
                      className={`inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs ${confirmDelete === r.id ? 'bg-[#FEF3F2] font-medium text-[#B42318]' : 'w-9 justify-center text-[#525650] hover:bg-[#F1F2EE] hover:text-[#B42318]'}`}
                      data-testid={`redirect-delete-${r.sourcePath}`}
                    >
                      <Trash2 className="h-4 w-4" />
                      {confirmDelete === r.id && 'Confirmer'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ======================================================= Sitemap */}
      {tab === 'sitemap' && (
        <section className="space-y-4" data-testid="sitemap-section">
          {!sitemap ? (
            <p className="flex items-center gap-2 py-10 text-sm text-[#60655C]">
              <Loader2 className="h-4 w-4 animate-spin" /> Vérification des sitemaps…
            </p>
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="rounded-2xl border border-[#E8EAE5] bg-white p-5">
                  <p className="text-xs font-medium text-[#60655C]">Sitemap principal (à déclarer dans Google Search Console)</p>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-lg bg-[#F4F5F1] px-3 py-2 text-sm text-[#171916]" data-testid="sitemap-index-url">
                      {sitemap.index}
                    </code>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard?.writeText(sitemap.index).catch(() => undefined);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1500);
                      }}
                      aria-label="Copier l’URL du sitemap"
                      data-testid="copy-sitemap-btn"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8EAE5] text-[#525650] hover:bg-[#F7F8F5]"
                    >
                      {copied ? <Check className="h-4 w-4 text-[#276A3C]" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <ul className="mt-4 divide-y divide-[#EEF0EB] text-sm">
                    {(sitemap?.children || []).map((c) => (
                      <li key={c.url} className="flex items-center justify-between gap-3 py-2">
                        <span className="min-w-0">
                          <span className="block text-[#171916]">{c.label}</span>
                          <a href={c.url.replace('https://www.yassinechouraichi.com', '')} target="_blank" rel="noreferrer" className="block truncate font-mono text-xs text-[#276A3C] hover:underline">
                            {c.url.replace('https://www.yassinechouraichi.com', '')}
                          </a>
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-[#60655C]">{c.count} URL</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-[#60655C]">
                    Articles : un article publié entre dans le sitemap immédiatement ; il en sort s’il est dépublié, passé en noindex ou mis à la corbeille.
                    Pages du site : vérifiées automatiquement au démarrage puis toutes les 6 h (statut 200, indexable, canonique propre) ; les nouvelles pages liées depuis le site sont détectées.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#F7F8F5] p-3">
                    <button type="button" onClick={refreshSitemap} disabled={sitemapRefreshing} className={BTN_PRIMARY} data-testid="sitemap-refresh-btn">
                      <RefreshCw className={`h-4 w-4 ${sitemapRefreshing ? 'animate-spin' : ''}`} /> {sitemapRefreshing ? 'Vérification des pages…' : 'Mettre à jour le sitemap'}
                    </button>
                    <span className="text-xs text-[#60655C]" data-testid="sitemap-last-crawl">
                      {sitemap.lastCrawl ? `Dernière vérification : ${new Date(sitemap.lastCrawl).toLocaleString('fr-FR')}` : 'Pages jamais vérifiées'}
                      {sitemap.lastCrawlSummary?.discovered?.length ? ` · détectées : ${sitemap.lastCrawlSummary.discovered.join(', ')}` : ''}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#E8EAE5] bg-white p-5" data-testid="sitemap-checks">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#171916]">Vérifications</p>
                    <button type="button" onClick={loadSitemap} disabled={sitemapLoading} className={BTN_GHOST} data-testid="sitemap-recheck">
                      <RefreshCw className={`h-4 w-4 ${sitemapLoading ? 'animate-spin' : ''}`} /> Relancer
                    </button>
                  </div>
                  <ul className="mt-2 space-y-2">
                    {(sitemap?.checks || []).map((c) => (
                      <li key={c.id} className="flex items-start gap-2 text-sm" data-testid={`sitemap-check-${c.id}`} data-ok={c.ok}>
                        {c.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4E9A3A]" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" />}
                        <span className="text-[#2A2D29]">
                          {c.label}
                          {c.detail && <span className="text-[#9A9E96]"> · {c.detail}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EAE5] p-4 sm:px-6">
                  <Segmented<'articles' | 'pages'>
                    value={sitemapScope}
                    onChange={setSitemapScope}
                    label="Contenu"
                    testIdPrefix="sitemap-scope"
                    options={[
                      ['articles', <>Articles <span className="text-[#9A9E96]">{(sitemap?.articles || []).length}</span></>],
                      ['pages', <>Pages du site <span className="text-[#9A9E96]">{(sitemap.pages || []).length}</span></>]
                    ]}
                  />
                  <Segmented<'all' | 'in' | 'out'>
                    value={sitemapFilter}
                    onChange={setSitemapFilter}
                    label="Filtre"
                    testIdPrefix="sitemap-filter"
                    options={[
                      ['all', <>Tous <span className="text-[#9A9E96]">{sitemapList.length}</span></>],
                      ['in', <>Inclus <span className="text-[#9A9E96]">{sitemapList.filter((a) => a.included).length}</span></>],
                      ['out', <>Exclus <span className="text-[#9A9E96]">{sitemapList.filter((a) => !a.included).length}</span></>]
                    ]}
                  />
                </div>
                <ul className="divide-y divide-[#EEF0EB]" data-testid="redirects-table">
                  {sitemapList
                    .filter((a) => sitemapFilter === 'all' || (sitemapFilter === 'in' ? a.included : !a.included))
                    .map((a) => (
                      <li key={a.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6" data-testid="sitemap-article-row">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#171916]">{a.title}</p>
                          <p className="truncate font-mono text-xs text-[#60655C]">{a.url.replace('https://www.yassinechouraichi.com', '')}</p>
                        </div>
                        <span className="flex shrink-0 items-center gap-2 text-xs">
                          {a.lastmod && <span className="text-[#9A9E96]">{new Date(a.lastmod).toLocaleDateString('fr-FR')}</span>}
                          {a.included ? (
                            <span className="rounded bg-[#EEF5E8] px-1.5 py-0.5 font-medium text-[#276A3C]">Inclus</span>
                          ) : (
                            <span className="rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[#525650]">Exclu · {a.reason}</span>
                          )}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </>
          )}
        </section>
      )}

      {/* ======================================================= CTA editor dialog */}
      {editing && form && (
        <Dialog
          title={editing.id ? 'Modifier le CTA' : 'Nouveau CTA'}
          subtitle="Le rendu à droite est exactement celui des articles publiés."
          onClose={() => setEditing(null)}
          wide
          testId="cta-editor-dialog"
          footer={
            <>
              {formError && (
                <p role="alert" className="mr-auto text-sm text-[#B42318]" data-testid="cta-form-error">
                  {formError}
                </p>
              )}
              <button type="button" onClick={() => setEditing(null)} className={BTN_GHOST}>
                Annuler
              </button>
              <button type="button" onClick={saveTemplate} disabled={saving || Boolean(jsonError)} className={BTN_PRIMARY} data-testid="cta-save-btn">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Enregistrer
              </button>
            </>
          }
        >
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-4 border-b border-[#E8EAE5] p-5 lg:border-b-0 lg:border-r">
              <Segmented<'form' | 'json' | 'html'>
                value={formMode}
                onChange={setFormMode}
                label="Mode d’édition"
                testIdPrefix="cta-mode"
                options={[
                  ['form', 'Formulaire'],
                  ['json', 'JSON'],
                  ['html', 'Coller du HTML']
                ]}
              />
              {formMode === 'form' && (
                <div className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8]" data-testid="cta-starters">
                  <button
                    type="button"
                    onClick={() => setStartersOpen((v) => !v)}
                    aria-expanded={startersOpen}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                    data-testid="cta-starters-toggle"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <LayoutTemplate className="h-4 w-4 shrink-0 text-[#276A3C]" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-[#171916]">Partir d’un modèle éprouvé</span>
                        <span className="block truncate text-xs text-[#60655C]">{CTA_STARTERS.length} structures de conversion, en {form.language === 'en' ? 'anglais' : 'français'}, liées à de vraies pages</span>
                      </span>
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#60655C] transition-transform duration-300 ${startersOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {startersOpen && (
                    <ul className="grid gap-2 border-t border-[#E8EAE5] p-2 sm:grid-cols-2">
                      {CTA_STARTERS.map((s) => {
                        const copy = form.language === 'en' ? s.en : s.fr;
                        const style = CTA_STYLES.find((st) => st.id === s.visualStyle);
                        return (
                          <li key={s.id}>
                            <button
                              type="button"
                              onClick={() => applyStarter(s.id)}
                              className="group flex h-full w-full flex-col gap-1.5 rounded-lg border border-[#E8EAE5] bg-white p-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-[#C8E5B4] hover:shadow-[0_6px_18px_-12px_rgba(39,106,60,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                              data-testid={`cta-starter-${s.id}`}
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-semibold text-[#171916]">{s.name}</span>
                                <span className={`h-3.5 w-3.5 shrink-0 rounded border ${style?.swatch || ''}`} title={style?.label} aria-hidden="true" />
                              </span>
                              <span className="line-clamp-2 text-xs leading-snug text-[#525650]">« {copy.title} »</span>
                              <span className="mt-auto text-[11px] text-[#60655C]">{s.intent}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
              {formMode === 'form' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={`${LABEL} sm:col-span-2`}>
                    Nom interne
                    <input value={form.name} onChange={(e) => setForm({ name: e.target.value })} placeholder="Audit SEO e-commerce (FR)" className={`${FIELD} mt-1`} data-testid="cta-name" />
                  </label>
                  <label className={LABEL}>
                    Objectif
                    <select value={form.ctaType} onChange={(e) => setForm({ ctaType: e.target.value })} className={`${FIELD} mt-1 cursor-pointer`}>
                      {Object.entries(CTA_TYPE_LABEL).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={LABEL}>
                    Langue
                    <select value={form.language} onChange={(e) => setForm({ language: e.target.value })} className={`${FIELD} mt-1 cursor-pointer`} data-testid="cta-language">
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                  <div className="sm:col-span-2">
                    <p className={LABEL}>Style</p>
                    <div className="mt-1 grid grid-cols-3 gap-1.5">
                      {CTA_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setForm({ visualStyle: st.id });
                            setReplayKey((k) => k + 1);
                          }}
                          aria-pressed={form.visualStyle === st.id}
                          title={st.hint}
                          className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${form.visualStyle === st.id ? 'border-[#276A3C] bg-[#F4FAF0] font-medium text-[#171916]' : 'border-[#E8EAE5] text-[#525650] hover:border-[#D5D8D0]'}`}
                          data-testid={`cta-style-${st.id}`}
                        >
                          <span className={`h-4 w-4 shrink-0 rounded border ${st.swatch}`} aria-hidden="true" />
                          <span className="truncate">{st.label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs text-[#60655C]">{CTA_STYLES.find((st) => st.id === form.visualStyle)?.hint}</p>
                  </div>
                  <label className={`${LABEL} sm:col-span-2`}>
                    <span className="flex justify-between">
                      Titre <span className={form.title.length > 110 ? 'text-[#B42318]' : 'text-[#9A9E96]'}>{form.title.length}/110</span>
                    </span>
                    <input value={form.title} onChange={(e) => setForm({ title: e.target.value })} className={`${FIELD} mt-1`} data-testid="cta-title" />
                  </label>
                  <label className={`${LABEL} sm:col-span-2`}>
                    <span className="flex justify-between">
                      Description <span className={form.description.length > 240 ? 'text-[#B42318]' : 'text-[#9A9E96]'}>{form.description.length}/240</span>
                    </span>
                    <textarea value={form.description} onChange={(e) => setForm({ description: e.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40" data-testid="cta-description" />
                  </label>
                  <label className={LABEL}>
                    <span className="flex justify-between">
                      Bouton <span className={form.buttonText.length > 40 ? 'text-[#B42318]' : 'text-[#9A9E96]'}>{form.buttonText.length}/40</span>
                    </span>
                    <input value={form.buttonText} onChange={(e) => setForm({ buttonText: e.target.value })} className={`${FIELD} mt-1`} data-testid="cta-button" />
                  </label>
                  <label className={LABEL}>
                    Destination
                    <input value={form.destinationUrl} onChange={(e) => setForm({ destinationUrl: e.target.value })} list="cta-destinations" className={`${FIELD} mt-1 font-mono`} data-testid="cta-destination" />
                    <datalist id="cta-destinations">
                      {pageOptions.map((p) => (
                        <option key={p.urlPath} value={p.urlPath}>
                          {p.title}
                        </option>
                      ))}
                    </datalist>
                  </label>
                  <label className={`${LABEL} sm:col-span-2`}>
                    Identifiant de suivi des clics <span className="font-normal text-[#9A9E96]">(automatique si vide)</span>
                    <input value={form.trackingId} onChange={(e) => setForm({ trackingId: e.target.value.toLowerCase() })} placeholder="cta-audit-ecommerce" className={`${FIELD} mt-1 font-mono`} />
                  </label>
                </div>
              )}
              {formMode === 'json' && (
                <div className="space-y-2">
                  <textarea value={jsonText} onChange={(e) => applyJson(e.target.value)} rows={16} spellCheck={false} className="w-full rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-3 py-2 font-mono text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40" data-testid="cta-json" />
                  {jsonError ? <p className="text-xs text-[#B42318]">{jsonError}</p> : <p className="text-xs text-[#60655C]">Chaque modification valide met à jour l’aperçu.</p>}
                </div>
              )}
              {formMode === 'html' && (
                <div className="space-y-2">
                  <textarea
                    value={htmlText}
                    onChange={(e) => setHtmlText(e.target.value)}
                    rows={12}
                    spellCheck={false}
                    placeholder={'<h3>Besoin d’un audit ?</h3>\n<p>Un diagnostic de vos freins d’indexation.</p>\n<a href="/seo/audit-seo/">Demander un audit</a>'}
                    className="w-full rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-3 py-2 font-mono text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40"
                    data-testid="cta-html"
                  />
                  <p className="text-xs text-[#60655C]">Le titre, le premier paragraphe et le premier lien sont repris dans le modèle. Le HTML lui-même n’est jamais publié (aucun script, aucun style).</p>
                  <button type="button" onClick={extractHtml} disabled={!htmlText.trim()} className={BTN_SECONDARY} data-testid="cta-html-extract">
                    Extraire les champs
                  </button>
                </div>
              )}
            </div>
            <div className="space-y-4 bg-[#FAFAF8] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#60655C]">Aperçu dans un article</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReplayKey((k) => k + 1)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                    data-testid="cta-replay"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" /> Rejouer l’animation
                  </button>
                  <Segmented<'desktop' | 'mobile'>
                    value={previewWidth}
                    onChange={(v) => {
                      setPreviewWidth(v);
                      setReplayKey((k) => k + 1);
                    }}
                    label="Largeur d’aperçu"
                    testIdPrefix="cta-preview"
                    options={[
                      ['desktop', <Monitor key="d" className="h-4 w-4" aria-label="Ordinateur" />],
                      ['mobile', <Smartphone key="m" className="h-4 w-4" aria-label="Mobile" />]
                    ]}
                  />
                </div>
              </div>
              <div className={`mx-auto rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-4 transition-[max-width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${previewWidth === 'mobile' ? 'max-w-[360px]' : 'max-w-full'}`} data-testid="cta-live-preview">
                <p className="mb-3 text-sm leading-relaxed text-[#9A9E96]">… fin d’une section de l’article, juste avant l’appel à l’action.</p>
                <CtaPreview
                  cta={{
                    ...form,
                    title: form.title.trim() || (form.language === 'en' ? 'Your heading appears here' : 'Votre titre apparaîtra ici'),
                    buttonText: form.buttonText.trim() || (form.language === 'en' ? 'Button label' : 'Texte du bouton'),
                    ctaTrackingId: form.trackingId
                  }}
                  replayKey={replayKey}
                />
                <p className="mt-3 text-xs text-[#9A9E96]">Survolez le bouton pour voir l’effet magnétique et la lumière.</p>
              </div>

              {/* Conversion checklist: live, advisory, never blocks saving. */}
              <section aria-labelledby="cta-checks-title" className="rounded-xl border border-[#E8EAE5] bg-white" data-testid="cta-checks">
                <div className="flex items-center justify-between gap-3 border-b border-[#EEF0EB] px-4 py-3">
                  <h3 id="cta-checks-title" className="text-sm font-semibold text-[#171916]">Contrôle conversion</h3>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${passed === checks.length ? 'bg-[#EEF5E8] text-[#276A3C]' : 'bg-[#FFF6E5] text-[#8A5A00]'}`} data-testid="cta-checks-score">
                    {passed}/{checks.length}
                  </span>
                </div>
                <ul className="divide-y divide-[#F1F2EE]">
                  {checks.map((c) => (
                    <li key={c.id} className="flex items-start gap-2.5 px-4 py-2.5">
                      {c.ok ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#276A3C]" aria-label="Validé" />
                      ) : (
                        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" aria-label="À améliorer" />
                      )}
                      <span className="min-w-0">
                        <span className={`block text-[13px] ${c.ok ? 'text-[#525650]' : 'font-medium text-[#171916]'}`}>{c.label}</span>
                        {!c.ok && <span className="mt-0.5 block text-xs text-[#60655C]">{c.tip}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Code export: the JSON accepted by the import, the HTML published in articles. */}
              <div className="flex flex-wrap items-center gap-2">
                <Code2 className="h-4 w-4 text-[#60655C]" aria-hidden="true" />
                <span className="mr-auto text-xs font-medium text-[#60655C]">Code du CTA</span>
                <button type="button" onClick={() => copyCode('json')} className={BTN_SECONDARY} data-testid="cta-copy-json">
                  {copiedCode === 'json' ? <Check className="h-4 w-4 text-[#276A3C]" /> : <Copy className="h-4 w-4" />} {copiedCode === 'json' ? 'JSON copié' : 'Copier le JSON'}
                </button>
                <button type="button" onClick={() => copyCode('html')} className={BTN_SECONDARY} data-testid="cta-copy-html">
                  {copiedCode === 'html' ? <Check className="h-4 w-4 text-[#276A3C]" /> : <Copy className="h-4 w-4" />} {copiedCode === 'html' ? 'HTML copié' : 'Copier le HTML'}
                </button>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {/* ======================================================= Import CTA JSON */}
      {importOpen && (
        <Dialog
          title="Importer des CTA (JSON)"
          subtitle="Un objet ou une liste d’objets. Chaque modèle est vérifié comme dans le formulaire."
          onClose={() => setImportOpen(false)}
          testId="cta-import-dialog"
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(SAMPLE_JSON, null, 2)], { type: 'application/json' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'cta-templates-exemple.json';
                  a.click();
                }}
                className={`${BTN_GHOST} mr-auto`}
              >
                <Download className="h-4 w-4" /> Exemple
              </button>
              <button type="button" onClick={() => setImportOpen(false)} className={BTN_GHOST}>
                Fermer
              </button>
              <button type="button" onClick={submitImport} disabled={!parsedImport?.ok} className={BTN_PRIMARY} data-testid="cta-import-submit">
                Importer {parsedImport?.ok ? `(${parsedImport.list.length})` : ''}
              </button>
            </>
          }
        >
          <div className="space-y-3 p-5">
            <textarea value={importText} onChange={(e) => { setImportText(e.target.value); setImportResults(null); }} rows={12} spellCheck={false} placeholder={JSON.stringify(SAMPLE_JSON, null, 2)} className="w-full rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-3 py-2 font-mono text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40" data-testid="cta-import-text" />
            {parsedImport && !parsedImport.ok && <p className="text-xs text-[#B42318]">JSON invalide : {parsedImport.error}</p>}
            {importResults && (
              <ul className="divide-y divide-[#EEF0EB] rounded-xl border border-[#E8EAE5] text-xs" data-testid="cta-import-results">
                {importResults.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate text-[#171916]">{r.name}</span>
                    {r.ok ? <span className="shrink-0 font-medium text-[#276A3C]">Importé</span> : <span className="shrink-0 text-right text-[#B42318]">{r.message}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog>
      )}

      {/* ======================================================= Bulk redirects */}
      {bulkOpen && (
        <Dialog
          title="Importer des redirections"
          subtitle="Une règle par ligne : /ancienne-adresse/ ; /nouvelle-adresse/"
          onClose={() => setBulkOpen(false)}
          testId="redirect-bulk-dialog"
          footer={
            <>
              <button type="button" onClick={() => setBulkOpen(false)} className={BTN_GHOST}>
                Fermer
              </button>
              <button type="button" onClick={submitBulk} disabled={!bulkText.trim()} className={BTN_PRIMARY} data-testid="redirect-bulk-submit">
                Créer les redirections
              </button>
            </>
          }
        >
          <div className="space-y-3 p-5">
            <textarea value={bulkText} onChange={(e) => { setBulkText(e.target.value); setBulkResults(null); }} rows={8} spellCheck={false} placeholder={'/ancien-guide-seo/ ; /seo/audit-seo/\n/tarifs-2025/ ; /pricing/'} className="w-full rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-3 py-2 font-mono text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40" data-testid="redirect-bulk-text" />
            {bulkResults && (
              <ul className="divide-y divide-[#EEF0EB] rounded-xl border border-[#E8EAE5] text-xs" data-testid="redirect-bulk-results">
                {bulkResults.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate font-mono text-[#171916]">{r.sourcePath}</span>
                    {r.ok ? <span className="shrink-0 font-medium text-[#276A3C]">Créée</span> : <span className="shrink-0 text-right text-[#B42318]">{r.message}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
};
