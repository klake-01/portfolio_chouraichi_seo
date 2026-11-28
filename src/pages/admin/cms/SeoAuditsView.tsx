import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Info,
  Loader2,
  PenLine,
  RefreshCw,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import { SeoAudit, SeoAuditResult } from './types';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from './components/ArticleCreationDialog';

export interface OpenEditorOptions {
  dock?: 'ai' | 'seo';
  focusRules?: string[];
}

interface SeoAuditsViewProps {
  onOpenArticleEditor?: (articleId: string, options?: OpenEditorOptions) => void;
}

interface OverviewRow {
  id: string;
  title: string;
  slug: string;
  language: string;
  status: string;
  updatedAt: string;
  audit: null | {
    id: string;
    createdAt: string;
    technicalScore: number;
    editorialScore: number | null;
    overallScore: number;
    passedCount: number;
    failedCount: number;
    criticalCount: number;
    isStale: boolean;
  };
}

type ListFilter = 'all' | 'fix' | 'unaudited' | 'stale';
type RuleView = 'failing' | 'passed' | 'all';

export const CATEGORY_LABEL: Record<string, string> = {
  CONTENT_QUALITY: 'Qualité du contenu',
  KEYWORD_PLACEMENT: 'Mots-clés',
  METADATA: 'Métadonnées',
  URL_SLUG: 'URL',
  HEADINGS: 'Titres Hn',
  INTERNAL_LINKING: 'Maillage interne',
  EXTERNAL_LINKING: 'Liens externes',
  IMAGE_SEO: 'Images',
  TECHNICAL_SEO: 'Technique',
  SCHEMA: 'Données structurées'
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En relecture',
  SCHEDULED: 'Programmé',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé'
};

const SEVERITY: Record<string, { label: string; rank: number; icon: typeof CircleAlert; tone: string }> = {
  CRITICAL: { label: 'Critique', rank: 0, icon: CircleAlert, tone: 'text-[#B42318]' },
  WARNING: { label: 'Important', rank: 1, icon: AlertTriangle, tone: 'text-[#B45309]' },
  NOTICE: { label: 'Conseil', rank: 2, icon: Info, tone: 'text-[#72776E]' },
  ADVISORY: { label: 'Conseil', rank: 2, icon: Info, tone: 'text-[#72776E]' }
};

/** Where each rule is fixed, and whether the editor's AI audit fix can handle it. */
export const RULE_FIX: Record<string, { where: string; ai: boolean }> = {
  CNT_DEPTH: { where: 'Éditeur · contenu', ai: true },
  CNT_SCANNABILITY: { where: 'Éditeur · contenu', ai: false },
  CNT_NO_CLICHE: { where: 'Éditeur · contenu', ai: false },
  KW_PRIMARY_ASSIGNED: { where: 'Éditeur · onglet Mots-clés', ai: false },
  KW_IN_H1: { where: 'Éditeur · titre', ai: true },
  KW_IN_OPENING: { where: 'Éditeur · introduction', ai: true },
  KW_SUBHEADING_COV: { where: 'Éditeur · sous-titres', ai: true },
  KW_NO_PARA_SPAM: { where: 'Éditeur · contenu', ai: false },
  META_TITLE_PRESENT: { where: 'Éditeur · onglet SEO', ai: true },
  META_TITLE_DISPLAY: { where: 'Éditeur · onglet SEO', ai: true },
  META_DESC_PRESENT: { where: 'Éditeur · onglet SEO', ai: true },
  META_DESC_DISPLAY: { where: 'Éditeur · onglet SEO', ai: true },
  URL_CLEAN_SLUG: { where: 'Éditeur · onglet SEO (slug)', ai: false },
  URL_NO_CANNIBAL: { where: 'Mots-clés & Clusters', ai: false },
  HDG_SINGLE_H1: { where: 'Éditeur · sous-titres', ai: false },
  HDG_SEQUENTIAL: { where: 'Éditeur · plan', ai: false },
  LNK_CONTEXTUAL_OUT: { where: 'Éditeur · liens dans le texte', ai: false },
  LNK_SILO_HUB: { where: 'Éditeur · liens dans le texte', ai: false },
  LNK_DESCRIPTIVE_ANCHOR: { where: 'Éditeur · liens dans le texte', ai: false },
  EXT_VALID_LINKS: { where: 'Éditeur · liens dans le texte', ai: false },
  IMG_FEATURED: { where: 'Éditeur · onglet Médias', ai: false },
  IMG_ALT_100: { where: 'Éditeur · blocs image', ai: false },
  IMG_WEBP_DERIVATIVE: { where: 'Médiathèque', ai: false },
  TECH_CANONICAL_VALID: { where: 'Éditeur · onglet SEO (avancé)', ai: false },
  TECH_HREFLANG_READY: { where: 'Éditeur · onglet SEO (robots)', ai: false },
  SCH_BLOGPOSTING: { where: 'Éditeur · onglet SEO', ai: true },
  SCH_FAQ_CONDITIONAL: { where: 'Éditeur · bloc FAQ', ai: false }
};

const scoreTone = (score: number) =>
  score >= 85
    ? { text: 'text-[#276A3C]', bar: 'bg-[#4E9A3A]', dot: 'bg-[#4E9A3A]' }
    : score >= 65
      ? { text: 'text-[#9A5B00]', bar: 'bg-[#D99A1E]', dot: 'bg-[#D99A1E]' }
      : { text: 'text-[#B42318]', bar: 'bg-[#D9483B]', dot: 'bg-[#D9483B]' };

const overallOf = (audit: SeoAudit) => Math.round(audit.technicalScore * 0.7 + (audit.editorialScore ?? audit.technicalScore) * 0.3);

const relativeTime = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'à l’instant';
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 86400 * 30) return `il y a ${Math.floor(diff / 86400)} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

const FILTER_INPUT =
  'h-11 sm:h-10 rounded-xl border border-[#E8EAE5] bg-white text-sm text-[#171916] placeholder:text-[#9A9E96] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40';

const ScorePill: React.FC<{ score: number }> = ({ score }) => {
  const tone = scoreTone(score);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${tone.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {score}
    </span>
  );
};

export const SeoAuditsView: React.FC<SeoAuditsViewProps> = ({ onOpenArticleEditor }) => {
  const [rows, setRows] = useState<OverviewRow[]>([]);
  const [rowsLoading, setRowsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [listFilter, setListFilter] = useState<ListFilter>('all');
  // Deep link from the editor: ?auditArticle=<id>
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    const id = url.searchParams.get('auditArticle') || '';
    if (id) {
      url.searchParams.delete('auditArticle');
      window.history.replaceState({}, '', url.toString());
    }
    return id;
  });
  const [pickerOpen, setPickerOpen] = useState(false);

  const [audit, setAudit] = useState<SeoAudit | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [ruleView, setRuleView] = useState<RuleView>('failing');
  const [category, setCategory] = useState('ALL');
  const [ruleQuery, setRuleQuery] = useState('');
  const [selectedRules, setSelectedRules] = useState<Set<string>>(new Set());

  const loadRows = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/admin/seo/overview', { credentials: 'include' });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const json = await res.json().catch(() => ({}));
      const list: OverviewRow[] = Array.isArray(json.data) ? json.data : Array.isArray(json.data?.rows) ? json.data.rows : [];
      setRows(list);
      setSelectedId((current) => (current && list.some((r) => r.id === current) ? current : list[0]?.id || ''));
    } catch (err: any) {
      setNotice({ type: 'error', text: `Impossible de charger les articles (${err.message}).` });
    } finally {
      setRowsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const loadAudit = useCallback(async (articleId: string) => {
    setAuditLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/articles/${articleId}/seo-audit`, { credentials: 'include' });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const json = await res.json();
      setAudit(json.data || null);
    } catch (err: any) {
      setAudit(null);
      setNotice({ type: 'error', text: `Audit introuvable (${err.message}).` });
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setSelectedRules(new Set());
    setCategory('ALL');
    setRuleQuery('');
    loadAudit(selectedId);
  }, [selectedId, loadAudit]);

  const runAudit = async () => {
    if (!selectedId) return;
    setIsRunning(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/v1/admin/articles/${selectedId}/seo-audit`, { method: 'POST', credentials: 'include' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.data) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      setAudit(json.data);
      setSelectedRules(new Set());
      setRuleView(json.data.results?.some((r: SeoAuditResult) => !r.passed) ? 'failing' : 'all');
      await loadRows();
    } catch (err: any) {
      setNotice({ type: 'error', text: `L’audit a échoué : ${err.message}` });
    } finally {
      setIsRunning(false);
    }
  };

  const safeRows = Array.isArray(rows) ? rows : [];
  const outdatedCount = safeRows.filter((r) => !r.audit || r.audit.isStale).length;

  const runBulk = async () => {
    setBulkRunning(true);
    setNotice(null);
    try {
      const res = await fetch('/api/v1/admin/seo/audit-all', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'outdated' })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const { audited, failed } = json.data;
      setNotice({
        type: failed.length ? 'error' : 'success',
        text: `${audited} article(s) audité(s)${failed.length ? `, ${failed.length} en échec` : ''}.`
      });
      await loadRows();
      if (selectedId) await loadAudit(selectedId);
    } catch (err: any) {
      setNotice({ type: 'error', text: `Audit groupé interrompu : ${err.message}` });
    } finally {
      setBulkRunning(false);
    }
  };

  // ---- Article list ----
  const listCounts = useMemo(
    () => ({
      all: safeRows.length,
      fix: safeRows.filter((r) => r.audit && r.audit.criticalCount > 0).length,
      unaudited: safeRows.filter((r) => !r.audit).length,
      stale: safeRows.filter((r) => r.audit?.isStale).length
    }),
    [safeRows]
  );

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return safeRows.filter((r) => {
      if (listFilter === 'fix' && !(r.audit && r.audit.criticalCount > 0)) return false;
      if (listFilter === 'unaudited' && r.audit) return false;
      if (listFilter === 'stale' && !r.audit?.isStale) return false;
      return !q || r.title.toLowerCase().includes(q) || r.slug.includes(q);
    });
  }, [safeRows, query, listFilter]);

  const selectedRow = safeRows.find((r) => r.id === selectedId);

  // ---- Rules ----
  const results = audit?.results || [];
  const failing = useMemo(
    () =>
      results
        .filter((r) => !r.passed)
        .sort(
          (a, b) =>
            (SEVERITY[a.rule?.severity || 'NOTICE']?.rank ?? 2) - (SEVERITY[b.rule?.severity || 'NOTICE']?.rank ?? 2) ||
            b.maxScore - b.scoreEarned - (a.maxScore - a.scoreEarned)
        ),
    [results]
  );
  const passed = useMemo(() => results.filter((r) => r.passed), [results]);
  const lostPoints = (r: SeoAuditResult) => r.maxScore - r.scoreEarned;

  const shownRules = useMemo(() => {
    const base = ruleView === 'failing' ? failing : ruleView === 'passed' ? passed : [...failing, ...passed];
    const q = ruleQuery.trim().toLowerCase();
    return base.filter((r) => {
      if (category !== 'ALL' && r.rule?.category !== category) return false;
      if (!q) return true;
      return [r.rule?.name, r.ruleId, r.findingDetails, r.recommendation].some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [ruleView, failing, passed, category, ruleQuery]);

  const categories = useMemo(() => Object.entries(audit?.categoryScoresJson || {}).sort((a, b) => a[1].percentage - b[1].percentage), [audit]);
  const criticalFailing = failing.filter((r) => r.rule?.severity === 'CRITICAL').length;
  const aiFixable = failing.filter((r) => RULE_FIX[r.ruleId]?.ai);

  const toggleRule = (ruleId: string) =>
    setSelectedRules((prev) => {
      const next = new Set(prev);
      if (next.has(ruleId)) next.delete(ruleId);
      else next.add(ruleId);
      return next;
    });

  const openAiFix = () => {
    if (!selectedId || !onOpenArticleEditor) return;
    const focus = selectedRules.size ? [...selectedRules] : failing.map((r) => r.ruleId);
    onOpenArticleEditor(selectedId, { dock: 'ai', focusRules: focus });
  };

  const isStale = Boolean(selectedRow?.audit?.isStale);

  // ---- Render helpers ----
  const listPanel = (
    <div className="flex min-h-0 flex-col" data-testid="audit-article-list">
      <div className="space-y-2 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un article"
            aria-label="Rechercher un article"
            className={`${FILTER_INPUT} w-full pl-9 pr-3`}
            data-testid="audit-article-search"
          />
        </div>
        <div className="flex gap-1 rounded-xl bg-[#F4F5F1] p-1" role="tablist" aria-label="Filtrer les articles">
          {(
            [
              ['all', 'Tous'],
              ['fix', 'Critiques'],
              ['unaudited', 'Jamais'],
              ['stale', 'Modifiés']
            ] as Array<[ListFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={listFilter === key}
              onClick={() => setListFilter(key)}
              title={key === 'unaudited' ? 'Jamais audités' : key === 'stale' ? 'Modifiés depuis le dernier audit' : undefined}
              className={`flex h-9 flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                listFilter === key ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
              }`}
              data-testid={`audit-list-filter-${key}`}
            >
              <span>{label}</span>
              <span className="tabular-nums text-[#9A9E96]">{listCounts[key]}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" aria-label="Articles">
        {rowsLoading ? (
          <li className="flex items-center gap-2 px-3 py-6 text-sm text-[#72776E]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Chargement…
          </li>
        ) : visibleRows.length === 0 ? (
          <li className="px-3 py-6 text-sm text-[#72776E]">Aucun article dans ce filtre.</li>
        ) : (
          visibleRows.map((r) => {
            const active = r.id === selectedId;
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(r.id);
                    setPickerOpen(false);
                  }}
                  aria-current={active ? 'true' : undefined}
                  className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                    active ? 'bg-[#EEF5E8]' : 'hover:bg-[#F6F7F4]'
                  }`}
                  data-testid={`audit-article-row-${r.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`line-clamp-2 text-sm ${active ? 'font-semibold text-[#171916]' : 'font-medium text-[#2A2D29]'}`}>{r.title}</span>
                    {r.audit ? <ScorePill score={r.audit.overallScore} /> : <span className="shrink-0 text-xs text-[#9A9E96]">—</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#72776E]">
                    <span className="font-medium uppercase">{r.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{STATUS_LABEL[r.status] || r.status}</span>
                    {!r.audit ? (
                      <span className="text-[#9A9E96]">· jamais audité</span>
                    ) : r.audit.isStale ? (
                      <span className="text-[#9A5B00]">· modifié depuis l’audit</span>
                    ) : r.audit.criticalCount > 0 ? (
                      <span className="text-[#B42318]">· {r.audit.criticalCount} critique(s)</span>
                    ) : null}
                  </div>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );

  const scoreCell = (testId: string, label: string, hint: string, value: number) => {
    const tone = scoreTone(value);
    return (
      <div className="min-w-0 p-4 sm:p-5" data-testid={testId}>
        <p className="text-xs font-medium text-[#72776E]">{label}</p>
        <p className="mt-1 flex items-baseline gap-1">
          <span className={`font-display text-3xl font-bold tabular-nums ${tone.text}`}>{value}</span>
          <span className="text-sm text-[#9A9E96]">/100</span>
        </p>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#EDEEEA]">
          <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${value}%` }} />
        </div>
        <p className="mt-2 text-xs text-[#72776E]">{hint}</p>
      </div>
    );
  };

  return (
    <div className="space-y-6" data-testid="seo-audits-view">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#171916]">Audits SEO</h1>
          <p className="mt-1 text-sm text-[#525650]">
            27 règles déterministes, le même moteur que l’éditeur. Les corrections passent par l’éditeur et son assistant IA.
          </p>
        </div>
        <button
          type="button"
          onClick={runBulk}
          disabled={bulkRunning || outdatedCount === 0}
          className={`${BTN_SECONDARY} self-start sm:self-auto`}
          data-testid="audit-outdated-btn"
          title="Audite les articles jamais audités ou modifiés depuis leur dernier audit"
        >
          {bulkRunning ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          {outdatedCount > 0 ? `Mettre à jour ${outdatedCount} audit(s)` : 'Audits à jour'}
        </button>
      </div>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === 'error' ? 'border-[#F5C2BC] bg-[#FEF3F2] text-[#912018]' : 'border-[#CFE6BF] bg-[#F3F9EE] text-[#276A3C]'
          }`}
          data-testid="seo-audit-notice"
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Fermer" className="-m-1 rounded p-1 hover:bg-black/5">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* Article picker: sidebar list on xl, collapsible picker below */}
        <aside className="hidden overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white xl:sticky xl:top-20 xl:flex xl:max-h-[calc(100vh-7rem)] xl:flex-col">
          {listPanel}
        </aside>

        <div className="xl:hidden">
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            aria-expanded={pickerOpen}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E8EAE5] bg-white px-4 py-3 text-left hover:border-[#D5D8D0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
            data-testid="article-audit-select"
          >
            <span className="min-w-0">
              <span className="block text-xs text-[#72776E]">Article audité</span>
              <span className="block truncate text-sm font-semibold text-[#171916]">{selectedRow?.title || 'Choisir un article'}</span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              {selectedRow?.audit && <ScorePill score={selectedRow.audit.overallScore} />}
              <ChevronDown className={`h-4 w-4 text-[#72776E] transition-transform ${pickerOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </span>
          </button>
          {pickerOpen && (
            <div className="mt-2 flex max-h-[60vh] flex-col overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white">{listPanel}</div>
          )}
        </div>

        {/* Detail */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white" aria-label="Résultat de l’audit">
          {!selectedRow ? (
            <div className="p-10 text-center text-sm text-[#72776E]">{rowsLoading ? 'Chargement…' : 'Aucun article à auditer.'}</div>
          ) : (
            <>
              {/* Article header */}
              <div className="flex flex-col gap-4 border-b border-[#E8EAE5] p-4 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold leading-snug text-[#171916] break-words" data-testid="audit-article-title">
                    {selectedRow.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#72776E]">
                    <span className="uppercase">{selectedRow.language}</span> · {STATUS_LABEL[selectedRow.status] || selectedRow.status} · /{selectedRow.slug}
                  </p>
                  {audit && (
                    <p className={`mt-1 text-xs ${isStale ? 'text-[#9A5B00]' : 'text-[#72776E]'}`} data-testid="audit-freshness">
                      {isStale ? `Modifié après l’audit du ${new Date(audit.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} : relancez pour des résultats à jour.` : `Audité ${relativeTime(audit.createdAt)}`}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                  {onOpenArticleEditor && (
                    <button type="button" onClick={() => onOpenArticleEditor(selectedRow.id, { dock: 'seo' })} className={BTN_GHOST} data-testid="audit-open-editor-btn">
                      <PenLine className="h-4 w-4" aria-hidden="true" /> Éditer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={runAudit}
                    disabled={isRunning || auditLoading}
                    className={!audit || isStale || failing.length === 0 ? BTN_PRIMARY : BTN_SECONDARY}
                    data-testid="run-seo-audit-btn"
                  >
                    <RefreshCw className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} aria-hidden="true" />
                    {isRunning ? 'Audit…' : audit ? 'Relancer l’audit' : 'Lancer l’audit'}
                  </button>
                  {audit && failing.length > 0 && onOpenArticleEditor && (
                    <button type="button" onClick={openAiFix} className={isStale ? BTN_SECONDARY : BTN_PRIMARY} data-testid="audit-ai-fix-btn">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {selectedRules.size ? `Corriger ${selectedRules.size} règle(s) avec l’IA` : 'Corriger avec l’IA'}
                    </button>
                  )}
                </div>
              </div>

              {auditLoading && !audit ? (
                <div className="flex items-center gap-2 p-10 text-sm text-[#72776E]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Chargement de l’audit…
                </div>
              ) : !audit ? (
                <div className="p-10 text-center" data-testid="audit-empty">
                  <p className="text-sm font-medium text-[#171916]">Cet article n’a jamais été audité.</p>
                  <p className="mt-1 text-sm text-[#72776E]">Lancez l’audit pour obtenir les scores et la liste des corrections.</p>
                </div>
              ) : (
                <>
                  {/* Scores */}
                  <div className="grid grid-cols-2 gap-px border-b border-[#E8EAE5] bg-[#E8EAE5] lg:grid-cols-4 [&>*]:bg-white">
                    {scoreCell('overall-score-card', 'Score global', '70 % technique, 30 % éditorial', overallOf(audit))}
                    {scoreCell('score-a-card', 'Technique', 'Méta, URL, Hn, liens, images, schéma', audit.technicalScore)}
                    {scoreCell('score-b-card', 'Éditorial', 'Profondeur, lisibilité, mots-clés', audit.editorialScore ?? 100)}
                    <div className="min-w-0 p-4 sm:p-5" data-testid="rules-count-card">
                      <p className="text-xs font-medium text-[#72776E]">Règles conformes</p>
                      <p className="mt-1 flex items-baseline gap-1">
                        <span className="font-display text-3xl font-bold tabular-nums text-[#171916]">{passed.length}</span>
                        <span className="text-sm text-[#9A9E96]">/{results.length}</span>
                      </p>
                      <p className="mt-3 text-xs text-[#72776E]">
                        {criticalFailing > 0 ? <span className="font-medium text-[#B42318]">{criticalFailing} critique(s)</span> : 'Aucune règle critique en échec'}
                        {aiFixable.length > 0 && <> · {aiFixable.length} corrigeable(s) par l’IA</>}
                      </p>
                    </div>
                  </div>

                  {/* Category breakdown */}
                  {categories.length > 0 && (
                    <div className="border-b border-[#E8EAE5] p-4 sm:p-6" data-testid="audit-categories">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#72776E]">Par catégorie</h3>
                      <ul className="mt-3 grid gap-x-8 gap-y-1 md:grid-cols-2">
                        {categories.map(([cat, val]) => {
                          const tone = scoreTone(val.percentage);
                          const active = category === cat;
                          return (
                            <li key={cat}>
                              <button
                                type="button"
                                onClick={() => {
                                  setCategory(active ? 'ALL' : cat);
                                  setRuleView('all');
                                }}
                                aria-pressed={active}
                                className={`grid h-10 w-full grid-cols-[minmax(0,9rem)_minmax(0,1fr)_3rem] items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                                  active ? 'bg-[#EEF5E8]' : 'hover:bg-[#F6F7F4]'
                                }`}
                                data-testid={`audit-category-${cat}`}
                              >
                                <span className="truncate text-[#2A2D29]">{CATEGORY_LABEL[cat] || cat}</span>
                                <span className="h-1.5 overflow-hidden rounded-full bg-[#EDEEEA]">
                                  <span className={`block h-full rounded-full ${tone.bar}`} style={{ width: `${val.percentage}%` }} />
                                </span>
                                <span className="text-right text-xs tabular-nums text-[#72776E]">
                                  {val.passedCount}/{val.totalCount}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {/* Rules toolbar */}
                  <div className="flex flex-col gap-3 p-4 sm:px-6 2xl:flex-row 2xl:items-center 2xl:justify-between">
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4F5F1] p-1 sm:inline-grid sm:w-auto" role="tablist" aria-label="Règles">
                      {(
                        [
                          ['failing', 'À corriger', failing.length],
                          ['passed', 'Conformes', passed.length],
                          ['all', 'Toutes', results.length]
                        ] as Array<[RuleView, string, number]>
                      ).map(([key, label, count]) => (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={ruleView === key}
                          onClick={() => setRuleView(key)}
                          className={`flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                            ruleView === key ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
                          }`}
                          data-testid={`audit-rules-view-${key}`}
                        >
                          {label} <span className="tabular-nums text-[#9A9E96]">{count}</span>
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[12rem_minmax(0,1fr)] 2xl:w-[30rem]">
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        aria-label="Filtrer par catégorie"
                        className={`${FILTER_INPUT} cursor-pointer px-3`}
                        data-testid="audit-category-select"
                      >
                        <option value="ALL">Toutes catégories</option>
                        {categories.map(([cat]) => (
                          <option key={cat} value={cat}>
                            {CATEGORY_LABEL[cat] || cat}
                          </option>
                        ))}
                      </select>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
                        <input
                          type="search"
                          value={ruleQuery}
                          onChange={(e) => setRuleQuery(e.target.value)}
                          placeholder="Rechercher une règle"
                          aria-label="Rechercher une règle"
                          className={`${FILTER_INPUT} w-full pl-9 pr-3`}
                          data-testid="audit-rule-search"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Selection bar */}
                  {selectedRules.size > 0 && (
                    <div className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#171916] px-4 py-2.5 text-sm text-white sm:mx-6" data-testid="audit-selection-bar">
                      <span>
                        {selectedRules.size} règle(s) sélectionnée(s)
                      </span>
                      <span className="flex items-center gap-1">
                        <button type="button" onClick={() => setSelectedRules(new Set())} className="h-9 rounded-lg px-3 text-white/80 hover:bg-white/10 hover:text-white">
                          Effacer
                        </button>
                        <button type="button" onClick={openAiFix} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#92CC64] px-3 font-semibold text-[#171916] hover:bg-[#7DB950]">
                          <Sparkles className="h-4 w-4" aria-hidden="true" /> Corriger avec l’IA
                        </button>
                      </span>
                    </div>
                  )}

                  {/* Rules */}
                  <div className="border-t border-[#E8EAE5]" data-testid="rules-list">
                    {shownRules.length === 0 ? (
                      <div className="p-10 text-center text-sm text-[#72776E]">
                        {ruleView === 'failing' && failing.length === 0 ? 'Toutes les règles sont conformes.' : 'Aucune règle ne correspond à ces filtres.'}
                      </div>
                    ) : (
                      <ul className="divide-y divide-[#E8EAE5]">
                        {shownRules.map((r) => {
                          const sev = SEVERITY[r.rule?.severity || 'NOTICE'] || SEVERITY.NOTICE;
                          const fix = RULE_FIX[r.ruleId];
                          const Icon = r.passed ? CheckCircle2 : sev.icon;
                          const checked = selectedRules.has(r.ruleId);
                          return (
                            <li key={r.id || r.ruleId} className={`flex gap-3 px-4 py-4 sm:px-6 ${checked ? 'bg-[#F6FAF2]' : ''}`} data-testid={`rule-row-${r.ruleId}`}>
                              {!r.passed ? (
                                <label className="-m-2.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleRule(r.ruleId)}
                                    aria-label={`Sélectionner « ${r.rule?.name || r.ruleId} »`}
                                    className="h-4 w-4 cursor-pointer rounded border-[#C9CCC4] accent-[#276A3C]"
                                    data-testid={`rule-select-${r.ruleId}`}
                                  />
                                </label>
                              ) : (
                                <span className="w-6 shrink-0" aria-hidden="true" />
                              )}
                              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${r.passed ? 'text-[#4E9A3A]' : sev.tone}`} aria-hidden="true" />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                  <p className="text-sm font-semibold text-[#171916]">{r.rule?.name || r.ruleId}</p>
                                  <span className="text-xs tabular-nums text-[#72776E]">
                                    {r.scoreEarned}/{r.maxScore} pts
                                    {!r.passed && lostPoints(r) > 0 && <span className="text-[#B42318]"> · −{lostPoints(r)}</span>}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-[#72776E]">
                                  {!r.passed && <span className={`font-medium ${sev.tone}`}>{sev.label} · </span>}
                                  {CATEGORY_LABEL[r.rule?.category || ''] || r.rule?.category}
                                </p>
                                <p className="mt-2 text-sm text-[#2A2D29] break-words">{r.findingDetails}</p>
                                {!r.passed && (
                                  <>
                                    {r.recommendation && <p className="mt-1 text-sm text-[#525650]">{r.recommendation}</p>}
                                    {fix && (
                                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#72776E]">
                                        <span>Où corriger : {fix.where}</span>
                                        {fix.ai && (
                                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF5E8] px-1.5 py-0.5 font-medium text-[#276A3C]">
                                            <Sparkles className="h-3 w-3" aria-hidden="true" /> IA
                                          </span>
                                        )}
                                      </p>
                                    )}
                                  </>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
