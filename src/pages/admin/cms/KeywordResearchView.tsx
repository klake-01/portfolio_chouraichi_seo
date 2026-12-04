import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  KeyRound,
  Plus,
  UploadCloud,
  AlertTriangle,
  Search,
  History,
  Link2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Unlink,
  ArrowUpRight,
  ArrowDownRight,
  FileDown,
  Gauge
} from 'lucide-react';
import {
  CmsKeyword,
  CmsArticle,
  CannibalizationAlert,
  SearchIntent,
  KeywordTargetType
} from './types';
import { parseKeywordCsvLines, normalizeKeyword, normalizeCountryCode } from '../../../utils/keywordUtils';
import { BTN_PRIMARY, BTN_SECONDARY, BTN_GHOST } from './components/ArticleCreationDialog';
import { KeywordInsights, InsightFix, InsightIssue } from './keywords/insights';
import { IssuesPanel } from './keywords/IssuesPanel';
import { ClustersPanel } from './keywords/ClustersPanel';
import { InventoryPanel } from './keywords/InventoryPanel';
import { KeywordProfileDrawer } from './keywords/KeywordProfileDrawer';
import { GscPageDetailDrawer } from './components/GscPageDetailDrawer';

export interface KeywordResearchViewProps {
  onKeywordsCountChange?: (count: number) => void;
  onOpenArticle?: (articleId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

type WorkspaceTab = 'issues' | 'clusters' | 'keywords' | 'inventory';
const TAB_IDS: WorkspaceTab[] = ['issues', 'clusters', 'keywords', 'inventory'];
const readTab = (): WorkspaceTab => {
  try {
    const t = new URLSearchParams(window.location.search).get('kwTab') as WorkspaceTab | null;
    return t && TAB_IDS.includes(t) ? t : 'clusters';
  } catch {
    return 'clusters';
  }
};

/** Legacy alerts mapped to diagnostics, used when the insights endpoint is unavailable. */
const issuesFromAlerts = (alerts: CannibalizationAlert[]): InsightIssue[] =>
  alerts.map((a, i) => ({
    id: `legacy:${a.code}:${a.keywordId}:${i}`,
    severity: a.severity === 'ADVISORY' ? 'INFO' : a.severity,
    category: 'CANNIBALIZATION',
    title: `« ${a.keywordText} » · ${ALERT_TITLE(a)}`,
    analysis: `${a.message} ${a.recommendation}`,
    evidence: [
      ...(a.conflictingSitePage ? [{ label: 'Page commerciale', value: `${a.conflictingSitePage.urlPath} · ${a.conflictingSitePage.pageType}` }] : []),
      ...(a.conflictingArticles || []).map((c) => ({ label: 'Article', value: c.title }))
    ],
    fixes: (a.conflictingArticles || []).map((c) => ({ kind: 'OPEN_EDITOR' as const, label: `Ouvrir « ${c.title.slice(0, 40)} »`, articleId: c.id })),
    articleIds: (a.conflictingArticles || []).map((c) => c.id),
    keywordIds: [a.keywordId],
    pageIds: [],
    legacyCode: a.code
  }));

type VaultView = 'ALL' | 'UNASSIGNED' | 'CONFLICTS';
type SortKey = 'volume' | 'kd' | 'alpha' | 'assigned';

const INTENT_LABEL: Record<SearchIntent, string> = {
  INFORMATIONAL: 'Informationnelle',
  COMMERCIAL: 'Commerciale',
  TRANSACTIONAL: 'Transactionnelle',
  NAVIGATIONAL: 'Navigationnelle'
};

const ROLE_LABEL: Record<KeywordTargetType, string> = {
  PRIMARY: 'Principal',
  SECONDARY: 'Secondaire',
  SEMANTIC: 'Sémantique',
  SUPPORTING_QUESTION: 'Question FAQ'
};

const COUNTRIES: Array<[string, string]> = [
  ['GLOBAL', 'Global'],
  ['MA', 'Maroc'],
  ['FR', 'France'],
  ['BE', 'Belgique'],
  ['CA', 'Canada'],
  ['AE', 'Émirats'],
  ['US', 'États-Unis'],
  ['GB', 'Royaume-Uni']
];

const kdTone = (kd: number) =>
  kd < 30
    ? { label: 'Facile', text: 'text-[#276A3C]', bar: 'bg-[#92CC64]' }
    : kd < 60
    ? { label: 'Moyen', text: 'text-amber-700', bar: 'bg-amber-400' }
    : { label: 'Difficile', text: 'text-red-700', bar: 'bg-red-500' };

const ALERT_TITLE = (a: CannibalizationAlert) =>
  a.tier === 'TIER_1_ARTICLE'
    ? 'Deux articles visent le même mot-clé principal'
    : a.tier === 'TIER_2_COMMERCIAL_SILO'
    ? `Page commerciale ${a.conflictingSitePage?.urlPath || ''}`
    : 'Intentions de recherche qui se chevauchent';

const FIELD =
  'w-full h-11 sm:h-10 px-3 bg-white border border-[#E8EAE5] rounded-xl text-sm text-[#171916] placeholder:text-[#6E736B] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25 disabled:bg-[#F7F8F5] disabled:text-[#60655C]';
const SELECT = `${FIELD} pr-8 cursor-pointer`;
const LABEL = 'block text-xs font-medium text-[#525650] mb-1.5';
const FILTER_SELECT =
  'w-full sm:w-auto min-w-0 h-11 sm:h-10 pl-3 pr-8 bg-white border border-[#E8EAE5] rounded-xl text-sm text-[#171916] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25 cursor-pointer';
const ICON_ACTION =
  'inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#60655C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]';

const fmt = (n: number) => n.toLocaleString('fr-FR');

/** Lightweight dialog shell: overlay, Escape to close, consistent header/footer. */
const Dialog: React.FC<{
  testId: string;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}> = ({ testId, title, description, onClose, children, width = 'max-w-md' }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#171916]/40"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        data-testid={testId}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${width} max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl border border-[#E8EAE5] shadow-[0_24px_60px_rgba(23,25,22,0.18)]`}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#171916] font-display break-words">{title}</h3>
            {description && <p className="mt-1 text-sm text-[#525650]">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className={`${ICON_ACTION} -mr-2 -mt-2 hover:bg-[#F1F2EE] hover:text-[#171916]`}>
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const KeywordResearchView: React.FC<KeywordResearchViewProps> = ({ onKeywordsCountChange, onOpenArticle, onNavigateTab }) => {
  const [tab, setTabState] = useState<WorkspaceTab>(readTab);
  const setTab = (t: WorkspaceTab) => {
    setTabState(t);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('kwTab', t);
      window.history.replaceState(window.history.state, '', url.toString());
    } catch {
      /* non-browser env */
    }
  };
  const [insights, setInsights] = useState<KeywordInsights | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [inspectPageId, setInspectPageId] = useState<string | null>(null);
  // Add keyword to a given article (cluster)
  const [addArticleId, setAddArticleId] = useState<string | null>(null);
  const [addKeywordId, setAddKeywordId] = useState<string>('');
  const [addRole, setAddRole] = useState<KeywordTargetType>('SECONDARY');
  const [keywords, setKeywords] = useState<CmsKeyword[]>([]);
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [summary, setSummary] = useState({ totalKeywords: 0, totalSnapshots: 0, tier1Count: 0, tier2Count: 0, intentOverlapCount: 0 });
  const [allAlerts, setAllAlerts] = useState<CannibalizationAlert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string; undo?: () => void } | null>(null);

  // Toolbar
  const [view, setView] = useState<VaultView>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [langFilter, setLangFilter] = useState<string>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [intentFilter, setIntentFilter] = useState<string>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('volume');
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  // Create / update form
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingKw, setEditingKw] = useState<CmsKeyword | null>(null);
  const [kwText, setKwText] = useState<string>('');
  const [kwLang, setKwLang] = useState<'fr' | 'en'>('fr');
  const [kwCountry, setKwCountry] = useState<string>('GLOBAL');
  const [kwIntent, setKwIntent] = useState<SearchIntent>('INFORMATIONAL');
  const [kwVolume, setKwVolume] = useState<string>('0');
  const [kwKd, setKwKd] = useState<string>('0');
  const [kwCpc, setKwCpc] = useState<string>('');
  const [kwNotes, setKwNotes] = useState<string>('');

  // Import
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [csvRaw, setCsvRaw] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Assign
  const [assignTargetKw, setAssignTargetKw] = useState<CmsKeyword | null>(null);
  const [assignArticleId, setAssignArticleId] = useState<string>('');
  const [assignTargetType, setAssignTargetType] = useState<KeywordTargetType>('PRIMARY');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [kwRes, artRes, insRes] = await Promise.all([
        fetch('/api/v1/admin/keywords', { credentials: 'include' }),
        fetch('/api/v1/admin/articles', { credentials: 'include' }),
        fetch('/api/v1/admin/keywords/insights', { credentials: 'include' }).catch(() => null)
      ]);
      try {
        const insJson = insRes && insRes.ok ? await insRes.json() : null;
        const d = insJson?.data;
        setInsights(d && Array.isArray(d.issues) && Array.isArray(d.clusters) && Array.isArray(d.inventory) ? d : null);
      } catch {
        setInsights(null);
      }
      const kwJson = await kwRes.json();
      if (kwRes.ok && kwJson.success) {
        const list: CmsKeyword[] = kwJson.data.keywords || [];
        setKeywords(list);
        setSummary(kwJson.data.summary);
        onKeywordsCountChange?.(list.length);
        setAllAlerts([
          ...(kwJson.data.cannibalization?.tier1Conflicts || []),
          ...(kwJson.data.cannibalization?.tier2Conflicts || []),
          ...(kwJson.data.cannibalization?.intentOverlapWarnings || [])
        ]);
      } else {
        setBanner({ type: 'error', text: kwJson?.error?.message || 'Impossible de charger les mots-clés.' });
      }
      if (artRes.ok) {
        const artJson = await artRes.json();
        if (artJson.success) setArticles((artJson.data || []).filter((a: CmsArticle) => !a.deletedAt));
      }
    } catch {
      setBanner({ type: 'error', text: 'Erreur réseau lors du chargement des mots-clés.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ---------- Derived data ----------
  const activeLinks = (kw: CmsKeyword) => kw.articles.filter((l) => !l.article.deletedAt);

  const primaryByArticle = useMemo(() => {
    const map = new Map<string, { keywordId: string; text: string }>();
    for (const kw of keywords) {
      for (const l of activeLinks(kw)) {
        if (l.targetType === 'PRIMARY') map.set(l.articleId, { keywordId: kw.id, text: kw.keywordText });
      }
    }
    return map;
  }, [keywords]);

  const assignedCount = useMemo(() => keywords.filter((k) => activeLinks(k).length > 0).length, [keywords]);
  const conflictCount = useMemo(() => keywords.filter((k) => k.cannibalizationAlerts?.length).length, [keywords]);

  const distinctCountries = useMemo(() => {
    const set = new Set<string>();
    for (const k of keywords) set.add(k.country);
    return Array.from(set).sort((a, b) => (a === 'GLOBAL' ? -1 : b === 'GLOBAL' ? 1 : a.localeCompare(b)));
  }, [keywords]);

  const filteredKeywords = useMemo(() => {
    const q = normalizeKeyword(searchQuery);
    const list = keywords.filter((kw) => {
      if (view === 'UNASSIGNED' && activeLinks(kw).length > 0) return false;
      if (view === 'CONFLICTS' && !kw.cannibalizationAlerts?.length) return false;
      if (langFilter !== 'ALL' && kw.language !== langFilter) return false;
      if (countryFilter !== 'ALL' && kw.country !== countryFilter) return false;
      if (intentFilter !== 'ALL' && kw.searchIntent !== intentFilter) return false;
      if (q && !kw.normalizedKeyword.includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case 'kd':
          return a.keywordDifficulty - b.keywordDifficulty;
        case 'alpha':
          return a.keywordText.localeCompare(b.keywordText, 'fr');
        case 'assigned':
          return activeLinks(b).length - activeLinks(a).length || b.searchVolume - a.searchVolume;
        default:
          return b.searchVolume - a.searchVolume;
      }
    });
  }, [keywords, view, langFilter, countryFilter, intentFilter, searchQuery, sortKey]);

  const hasActiveFilters = view !== 'ALL' || langFilter !== 'ALL' || countryFilter !== 'ALL' || intentFilter !== 'ALL' || searchQuery.trim() !== '';
  const resetFilters = () => {
    setView('ALL');
    setLangFilter('ALL');
    setCountryFilter('ALL');
    setIntentFilter('ALL');
    setSearchQuery('');
  };

  const issues: InsightIssue[] = useMemo(() => {
    if (insights) return insights.issues;
    const rank = { CRITICAL: 0, WARNING: 1, ADVISORY: 2 } as const;
    return issuesFromAlerts([...allAlerts].sort((a, b) => rank[a.severity] - rank[b.severity]));
  }, [insights, allAlerts]);
  const criticalCount = issues.filter((i) => i.severity === 'CRITICAL').length;
  const warningCount = issues.filter((i) => i.severity === 'WARNING').length;

  // ---------- Form ----------
  const openCreate = () => {
    setEditingKw(null);
    setKwText('');
    setKwLang('fr');
    setKwCountry('GLOBAL');
    setKwIntent('INFORMATIONAL');
    setKwVolume('0');
    setKwKd('0');
    setKwCpc('');
    setKwNotes('');
    setIsFormOpen(true);
  };

  const openEdit = (kw: CmsKeyword) => {
    setEditingKw(kw);
    setKwText(kw.keywordText);
    setKwLang(kw.language);
    setKwCountry(kw.country);
    setKwIntent(kw.searchIntent);
    setKwVolume(String(kw.searchVolume));
    setKwKd(String(kw.keywordDifficulty));
    setKwCpc(kw.cpcUsd != null ? String(kw.cpcUsd) : '');
    setKwNotes(kw.notes || '');
    setIsFormOpen(true);
  };

  const duplicateOf = useMemo(() => {
    if (editingKw || kwText.trim().length < 2) return null;
    const norm = normalizeKeyword(kwText);
    const country = normalizeCountryCode(kwCountry);
    return keywords.find((k) => k.normalizedKeyword === norm && k.language === kwLang && k.country === country) || null;
  }, [editingKw, kwText, kwLang, kwCountry, keywords]);

  const handleSaveKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kwText.trim().length < 2) return;
    setIsMutating(true);
    setBanner(null);
    const volume = Math.max(0, parseInt(kwVolume, 10) || 0);
    const kd = Math.min(100, Math.max(0, parseInt(kwKd, 10) || 0));
    const cpc = kwCpc.trim() === '' ? null : Math.max(0, parseFloat(kwCpc.replace(',', '.')) || 0);

    try {
      // Editing only qualitative fields must not invent a new dated snapshot.
      const metricsChanged =
        !editingKw ||
        volume !== editingKw.searchVolume ||
        kd !== editingKw.keywordDifficulty ||
        (cpc ?? null) !== (editingKw.cpcUsd ?? null);

      if (editingKw && !metricsChanged) {
        const res = await fetch(`/api/v1/admin/keywords/${editingKw.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ searchIntent: kwIntent, notes: kwNotes.trim() || null })
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body.success) {
          setBanner({ type: 'error', text: body?.error?.message || 'Mise à jour impossible.' });
          return;
        }
        setIsFormOpen(false);
        setBanner({ type: 'success', text: `« ${editingKw.keywordText} » mis à jour.` });
        await loadData();
        return;
      }

      const res = await fetch('/api/v1/admin/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          keywordText: kwText.trim(),
          language: kwLang,
          country: kwCountry.trim() || null,
          searchIntent: kwIntent,
          searchVolume: volume,
          keywordDifficulty: kd,
          cpcUsd: cpc,
          notes: kwNotes.trim() || null,
          source: editingKw ? 'Mise à jour manuelle' : 'Manual'
        })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.success) {
        setBanner({ type: 'error', text: body?.error?.message || 'Erreur lors de l’enregistrement.' });
        return;
      }
      setIsFormOpen(false);
      setBanner({
        type: 'success',
        text: body.data.created
          ? `« ${kwText.trim()} » ajouté avec un premier relevé.`
          : `« ${kwText.trim()} » existait déjà : nouveau relevé daté ajouté.`
      });
      await loadData();
    } catch {
      setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
    } finally {
      setIsMutating(false);
    }
  };

  // ---------- Import ----------
  const parsedImport = useMemo(() => parseKeywordCsvLines(csvRaw), [csvRaw]);

  const downloadCsvTemplate = () => {
    const sample =
      'mot_cle,langue,pays,volume,kd,cpc,intention\naudit seo technique,fr,MA,720,28,4.5,COMMERCIAL\ncore web vitals lcp,fr,,540,21,2.1,INFORMATIONAL\n';
    const url = URL.createObjectURL(new Blob([sample], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modele-mots-cles.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedImport.length === 0) {
      setBanner({ type: 'error', text: 'Aucune ligne CSV valide détectée.' });
      return;
    }
    if (parsedImport.length > 250) {
      setBanner({ type: 'error', text: `250 lignes maximum par import (${parsedImport.length} détectées).` });
      return;
    }
    setIsMutating(true);
    setBanner(null);
    try {
      const res = await fetch('/api/v1/admin/keywords/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rows: parsedImport, source: 'CSV Import' })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.success) {
        setBanner({ type: 'error', text: body?.error?.message || "Échec de l'import CSV." });
        return;
      }
      setIsImportOpen(false);
      setCsvRaw('');
      setBanner({
        type: 'success',
        text: `Import terminé : ${body.data.createdCount} créé(s), ${body.data.updatedCount} mis à jour, ${body.data.snapshotsCreatedCount} relevé(s) ajouté(s).`
      });
      await loadData();
    } catch {
      setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
    } finally {
      setIsMutating(false);
    }
  };

  // ---------- Assign ----------
  const openAssign = (kw: CmsKeyword) => {
    const sameLang = articles.filter((a) => a.language === kw.language);
    const linked = new Set(activeLinks(kw).map((l) => l.articleId));
    const firstFree = sameLang.find((a) => !linked.has(a.id)) || sameLang[0] || articles[0];
    setAssignTargetKw(kw);
    setAssignArticleId(firstFree?.id || '');
    setAssignTargetType(activeLinks(kw).some((l) => l.targetType === 'PRIMARY') ? 'SECONDARY' : 'PRIMARY');
  };

  const assignWarnings = useMemo(() => {
    if (!assignTargetKw || !assignArticleId) return [];
    const out: string[] = [];
    const art = articles.find((a) => a.id === assignArticleId);
    if (art && art.language !== assignTargetKw.language) {
      out.push(`Langues différentes : mot-clé ${assignTargetKw.language.toUpperCase()}, article ${art.language.toUpperCase()}.`);
    }
    if (assignTargetType === 'PRIMARY') {
      const current = primaryByArticle.get(assignArticleId);
      if (current && current.keywordId !== assignTargetKw.id) {
        out.push(`« ${current.text} » est déjà le mot-clé principal de cet article : il passera en secondaire.`);
      }
      const other = activeLinks(assignTargetKw).find((l) => l.targetType === 'PRIMARY' && l.articleId !== assignArticleId);
      if (other) out.push(`Déjà principal sur « ${other.article.title} » : cela créera une cannibalisation.`);
    }
    return out;
  }, [assignTargetKw, assignArticleId, assignTargetType, articles, primaryByArticle]);

  const handleAssignArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTargetKw || !assignArticleId) return;
    setIsMutating(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/v1/admin/articles/${assignArticleId}/keywords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ keywordId: assignTargetKw.id, targetType: assignTargetType })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.success) {
        setBanner({ type: 'error', text: body?.error?.message || 'Impossible d’assigner ce mot-clé.' });
        return;
      }
      setAssignTargetKw(null);
      const alerts: CannibalizationAlert[] = body.data?.cannibalizationAlerts || [];
      const critical = alerts.find((a) => a.severity === 'CRITICAL');
      setBanner({
        type: critical ? 'error' : 'success',
        text: critical ? `Mot-clé assigné, mais attention : ${critical.message}` : 'Mot-clé assigné à l’article.'
      });
      await loadData();
    } catch {
      setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
    } finally {
      setIsMutating(false);
    }
  };

  const handleDetachArticle = async (articleId: string, kw: CmsKeyword, title: string) => {
    setIsMutating(true);
    try {
      const previousRole = kw.articles.find((l) => l.articleId === articleId)?.targetType || 'SECONDARY';
      const res = await fetch(`/api/v1/admin/articles/${articleId}/keywords/${kw.id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        setBanner({
          type: 'success',
          text: `« ${kw.keywordText} » détaché de « ${title} »${previousRole === 'PRIMARY' ? ' : cet article n’a plus de mot-clé principal' : ''}.`,
          undo: () => setRole(articleId, kw.id, previousRole, 'undo-detach')
        });
        await loadData();
      } else {
        setBanner({ type: 'error', text: 'Ce lien n’existe plus.' });
        await loadData();
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteKeyword = async (kw: CmsKeyword) => {
    setBanner(null);
    const res = await fetch(`/api/v1/admin/keywords/${kw.id}`, { method: 'DELETE', credentials: 'include' });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.success) {
      setBanner({ type: 'error', text: body?.error?.message || 'Suppression bloquée.' });
      return;
    }
    setBanner({ type: 'success', text: `« ${kw.keywordText} » supprimé.` });
    await loadData();
  };

  // ---------- Workspace actions (clusters & diagnostics) ----------
  const openArticle = (articleId: string) => {
    if (onOpenArticle) return onOpenArticle(articleId);
    const url = new URL(window.location.href);
    url.searchParams.set('cmsTab', 'cms-articles');
    url.searchParams.set('editorId', articleId);
    window.location.assign(url.toString());
  };

  const navigateTab = (target: string) => {
    if (onNavigateTab) return onNavigateTab(target);
    const url = new URL(window.location.href);
    url.searchParams.set('cmsTab', target);
    window.location.assign(url.toString());
  };

  const openEditById = (keywordId: string) => {
    const kw = keywords.find((k) => k.id === keywordId);
    if (kw) openEdit(kw);
  };

  const ownerPageByKeyword = useMemo(() => {
    const m = new Map<string, string>();
    const asc = (t: string) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();
    const pages = (insights?.inventory || []).filter((p) => !p.articleId && p.primaryKeyword);
    for (const k of keywords) {
      const hit = pages.find((p) => p.language === k.language && asc(p.primaryKeyword!) === asc(k.keywordText));
      if (hit) m.set(k.id, hit.urlPath);
    }
    return m;
  }, [insights, keywords]);
  const profileKw = profileId ? keywords.find((k) => k.id === profileId) || null : null;

  const keywordText = (id: string) => keywords.find((k) => k.id === id)?.keywordText || 'Mot-clé';

  const setRole = async (articleId: string, keywordId: string, role: KeywordTargetType, key: string) => {
    const previousPrimary = primaryByArticle.get(articleId);
    const demotes = role === 'PRIMARY' && !!previousPrimary && previousPrimary.keywordId !== keywordId;
    setBusyKey(key);
    setBanner(null);
    try {
      const res = await fetch(`/api/v1/admin/articles/${articleId}/keywords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ keywordId, targetType: role })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.success) {
        setBanner({ type: 'error', text: body?.error?.message || 'Impossible de modifier le rôle.' });
        return;
      }
      const critical = (body.data?.cannibalizationAlerts || []).find((a: CannibalizationAlert) => a.severity === 'CRITICAL');
      setBanner(
        critical
          ? { type: 'error', text: `Rôle enregistré, mais attention : ${critical.message}` }
          : { type: 'success', text: `« ${keywordText(keywordId)} » est maintenant ${ROLE_LABEL[role].toLowerCase()}${demotes ? ` ; « ${previousPrimary!.text} » passe en secondaire` : ''}.` }
      );
      await loadData();
    } catch {
      setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
    } finally {
      setBusyKey(null);
    }
  };

  const runFix = async (fix: InsightFix, key: string) => {
    switch (fix.kind) {
      case 'SET_ROLE':
        return setRole(fix.articleId, fix.keywordId, fix.targetType, key);
      case 'CREATE_PRIMARY': {
        setBusyKey(key);
        setBanner(null);
        try {
          const res = await fetch('/api/v1/admin/keywords', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ keywordText: fix.keywordText, language: fix.language, searchIntent: 'INFORMATIONAL', searchVolume: 0, keywordDifficulty: 0, source: 'Diagnostic' })
          });
          const body = await res.json().catch(() => ({}));
          const id = body?.data?.keyword?.id;
          if (!res.ok || !id) {
            setBanner({ type: 'error', text: body?.error?.message || 'Création du mot-clé impossible.' });
            return;
          }
          setBusyKey(null);
          return setRole(fix.articleId, id, 'PRIMARY', key);
        } catch {
          setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
        } finally {
          setBusyKey(null);
        }
        return;
      }
      case 'TRACK_PAGE_KEYWORDS': {
        setBusyKey(key);
        setBanner(null);
        try {
          const res = await fetch('/api/v1/admin/keywords/track-pages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ pageIds: fix.pageIds })
          });
          const body = await res.json().catch(() => ({}));
          if (!res.ok || !body.success) {
            setBanner({ type: 'error', text: body?.error?.message || 'Suivi impossible.' });
            return;
          }
          setBanner({ type: 'success', text: `${body.data.createdCount} mot(s)-clé(s) de pages de service ajoutés au coffre. Importez leurs volumes pour les prioriser.` });
          await loadData();
        } catch {
          setBanner({ type: 'error', text: 'Le serveur ne répond pas.' });
        } finally {
          setBusyKey(null);
        }
        return;
      }
      case 'OPEN_EDITOR':
        return openArticle(fix.articleId);
      case 'OPEN_URL':
        window.open(fix.url, '_blank', 'noopener');
        return;
      case 'EDIT_KEYWORD':
        return openEditById(fix.keywordId);
      case 'ASSIGN_KEYWORD': {
        if (fix.articleId) return openAddToArticle(fix.articleId);
        const kw = keywords.find((k) => k.id === fix.keywordId);
        if (kw) openAssign(kw);
        return;
      }
      case 'IMPORT_CSV':
        setIsImportOpen(true);
        return;
      case 'SYNC_INVENTORY': {
        setBusyKey(key);
        try {
          const res = await fetch('/api/v1/admin/keywords/sync-inventory', { method: 'POST', credentials: 'include' });
          const body = await res.json().catch(() => ({}));
          setBanner(res.ok && body.success ? { type: 'success', text: `Inventaire synchronisé (${body.data.updated} page(s) mises à jour).` } : { type: 'error', text: 'Synchronisation impossible.' });
          await loadData();
        } finally {
          setBusyKey(null);
        }
        return;
      }
      case 'OPEN_TAB':
        return navigateTab(fix.tab);
    }
  };

  const articleById = (id: string | null) => (id ? articles.find((a) => a.id === id) || null : null);
  const addArticle = articleById(addArticleId);
  const addCandidates = useMemo(() => {
    if (!addArticle) return [] as CmsKeyword[];
    const linked = new Set(keywords.filter((k) => activeLinks(k).some((l) => l.articleId === addArticle.id)).map((k) => k.id));
    return keywords
      .filter((k) => !linked.has(k.id))
      .sort((a, b) => Number(b.language === addArticle.language) - Number(a.language === addArticle.language) || Number(activeLinks(a).length > 0) - Number(activeLinks(b).length > 0) || b.searchVolume - a.searchVolume);
  }, [addArticle, keywords]);

  const openAddToArticle = (articleId: string) => {
    setAddArticleId(articleId);
    const hasPrimary = primaryByArticle.has(articleId);
    setAddRole(hasPrimary ? 'SECONDARY' : 'PRIMARY');
    setAddKeywordId('');
  };

  useEffect(() => {
    if (addArticle && !addKeywordId && addCandidates[0]) setAddKeywordId(addCandidates[0].id);
  }, [addArticle, addCandidates, addKeywordId]);

  const handleAddToArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addArticleId || !addKeywordId) return;
    const id = addArticleId;
    setAddArticleId(null);
    await setRole(id, addKeywordId, addRole, 'add-to-article');
  };

  // ---------- Render helpers ----------
  const renderVolume = (kw: CmsKeyword, withHistory = true) => {
    const prev = kw.metrics[1];
    const delta = prev ? kw.searchVolume - prev.searchVolume : 0;
    const isExpanded = expandedHistoryId === kw.id;
    return (
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-semibold text-[#171916] tabular-nums">{fmt(kw.searchVolume)}</span>
          {delta !== 0 && (
            <span className={`inline-flex items-center text-[11px] tabular-nums ${delta > 0 ? 'text-[#276A3C]' : 'text-red-700'}`}>
              {delta > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {fmt(Math.abs(delta))}
            </span>
          )}
        </div>
        {withHistory && (
          <button
            type="button"
            data-testid={`keyword-history-btn-${kw.id}`}
            aria-expanded={isExpanded}
            onClick={() => setExpandedHistoryId(isExpanded ? null : kw.id)}
            className="inline-flex items-center gap-1 mt-0.5 text-xs text-[#60655C] hover:text-[#276A3C] cursor-pointer"
          >
            <History className="w-3 h-3" />
            {kw.metrics.length} relevé{kw.metrics.length > 1 ? 's' : ''}
          </button>
        )}
      </div>
    );
  };

  const renderKd = (kw: CmsKeyword) => {
    const tone = kdTone(kw.keywordDifficulty);
    return (
      <div title={`Difficulté ${tone.label.toLowerCase()}`}>
        <span className={`text-sm font-medium tabular-nums ${tone.text}`}>{kw.keywordDifficulty}</span>
        <div className="mt-1 h-1 w-14 rounded-full bg-[#EEF0EB] overflow-hidden" aria-hidden="true">
          <div className={`h-full ${tone.bar}`} style={{ width: `${Math.max(4, kw.keywordDifficulty)}%` }} />
        </div>
      </div>
    );
  };

  const renderLinks = (kw: CmsKeyword) => {
    const links = activeLinks(kw);
    if (links.length === 0) return <span className="text-xs text-[#6E736B]">Non assigné</span>;
    return (
      <ul className="space-y-1 min-w-0">
        {links.slice(0, 2).map((link) => (
          <li key={link.id} className="flex items-center gap-1.5 min-w-0 text-[13px]">
            <span
              className={`shrink-0 text-[10px] font-semibold uppercase tracking-wide ${
                link.targetType === 'PRIMARY' ? 'text-[#276A3C]' : 'text-[#6E736B]'
              }`}
            >
              {ROLE_LABEL[link.targetType]}
            </span>
            <span className="truncate text-[#171916]" title={link.article.title}>
              {link.article.title}
            </span>
            <button
              type="button"
              onClick={() => handleDetachArticle(link.articleId, kw, link.article.title)}
              disabled={isMutating}
              aria-label={`Détacher de « ${link.article.title} »`}
              title="Détacher"
              className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#6E736B] hover:text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <Unlink className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
        {links.length > 2 && <li className="text-xs text-[#60655C]">+ {links.length - 2} autre(s)</li>}
      </ul>
    );
  };

  const conflictMark = (kw: CmsKeyword) =>
    kw.cannibalizationAlerts?.length ? (
      <span
        data-testid={`keyword-cannibalization-badge-${kw.id}`}
        className={`inline-flex items-center gap-1 text-[11px] font-medium ${
          kw.cannibalizationAlerts.some((a) => a.severity === 'CRITICAL') ? 'text-red-700' : 'text-amber-700'
        }`}
      >
        <AlertTriangle className="w-3 h-3" />
        {kw.cannibalizationAlerts.some((a) => a.tier === 'TIER_1_ARTICLE')
          ? 'Conflit entre articles'
          : kw.cannibalizationAlerts.some((a) => a.tier === 'TIER_2_COMMERCIAL_SILO')
          ? 'Conflit page commerciale'
          : 'Chevauchement'}
      </span>
    ) : null;

  const historyPanel = (kw: CmsKeyword, asRow: boolean) => {
    const inner = (
      <div className="py-3">
        <p className="text-xs font-medium text-[#525650] mb-2">Historique des relevés ({kw.metrics.length})</p>
        <div className="overflow-x-auto">
          <table className="text-[13px] tabular-nums">
            <thead>
              <tr className="text-[11px] text-[#60655C] text-left">
                <th className="pr-6 pb-1 font-medium">Date</th>
                <th className="pr-6 pb-1 font-medium">Volume</th>
                <th className="pr-6 pb-1 font-medium">KD</th>
                <th className="pr-6 pb-1 font-medium">CPC</th>
                <th className="pb-1 font-medium">Source</th>
              </tr>
            </thead>
            <tbody>
              {kw.metrics.map((m) => (
                <tr key={m.id} className="text-[#383D36]">
                  <td className="pr-6 py-0.5 whitespace-nowrap">{new Date(m.recordedAt).toLocaleDateString('fr-FR')}</td>
                  <td className="pr-6 py-0.5">{fmt(m.searchVolume)}</td>
                  <td className="pr-6 py-0.5">{m.keywordDifficulty}</td>
                  <td className="pr-6 py-0.5">{m.cpcUsd != null ? `${m.cpcUsd.toFixed(2)} $` : '—'}</td>
                  <td className="py-0.5 text-[#60655C] whitespace-nowrap">{m.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {kw.notes && <p className="mt-2 text-xs text-[#525650]">Note : {kw.notes}</p>}
      </div>
    );
    return asRow ? (
      <tr data-testid={`keyword-history-panel-${kw.id}`} className="bg-[#FAFAF8]">
        <td colSpan={6} className="px-4">
          {inner}
        </td>
      </tr>
    ) : (
      <div data-testid={`keyword-history-card-${kw.id}`} className="mt-2 border-t border-[#EEF0EB]">
        {inner}
      </div>
    );
  };

  const viewTabs: Array<{ id: VaultView; label: string; count: number }> = [
    { id: 'ALL', label: 'Tous', count: keywords.length },
    { id: 'UNASSIGNED', label: 'Non assignés', count: keywords.length - assignedCount },
    { id: 'CONFLICTS', label: 'En conflit', count: conflictCount }
  ];

  const coverage = keywords.length ? Math.round((assignedCount / keywords.length) * 100) : 0;

  const gsc = insights?.gsc;
  const tabs: Array<{ id: WorkspaceTab; label: string; count: number | null; tone?: 'bad' }> = [
    { id: 'issues', label: 'Diagnostic', count: criticalCount + warningCount, tone: criticalCount > 0 ? 'bad' : undefined },
    { id: 'clusters', label: 'Clusters', count: insights ? insights.summary.clusters : null },
    { id: 'keywords', label: 'Mots-clés', count: keywords.length },
    { id: 'inventory', label: 'Inventaire', count: insights ? insights.summary.pages : null }
  ];
  const STAT = 'text-left p-4 sm:p-5 hover:bg-[#FCFCFB] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#92CC64]';

  return (
    <div className="space-y-6" data-testid="cms-keywords-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-[#171916] font-display">Mots-clés & Clusters</h2>
          <p className="text-sm text-[#525650] mt-1">Ce que chaque article cible, ce qui se chevauche et ce qu’il faut corriger, URL par URL.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" data-testid="import-keywords-btn" onClick={() => setIsImportOpen(true)} className={BTN_SECONDARY}>
            <UploadCloud className="w-4 h-4 text-[#525650]" />
            <span>Importer CSV</span>
          </button>
          <button type="button" data-testid="new-keyword-btn" onClick={openCreate} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Nouveau mot-clé</span>
          </button>
        </div>
      </div>

      {/* Summary strip: each cell opens its section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-[#E8EAE5] bg-white [&>*]:border-[#E8EAE5] overflow-hidden">
        <button type="button" onClick={() => setTab('issues')} className={`${STAT} border-b lg:border-b-0 border-r`}>
          <span className="block text-xs text-[#60655C]">À corriger</span>
          <span className={`block mt-1 text-2xl font-semibold tabular-nums ${criticalCount ? 'text-red-700' : warningCount ? 'text-amber-800' : 'text-[#171916]'}`} data-testid="kpi-issues-count">
            {criticalCount + warningCount}
          </span>
          <span className="block text-xs text-[#60655C] mt-0.5 tabular-nums">
            <span data-testid="kpi-tier1-conflicts">{summary.tier1Count}</span> entre articles · <span data-testid="kpi-tier2-conflicts">{summary.tier2Count}</span> page commerciale
          </span>
        </button>
        <button type="button" onClick={() => setTab('clusters')} className={`${STAT} border-b lg:border-b-0 lg:border-r`}>
          <span className="block text-xs text-[#60655C]">Clusters d’articles</span>
          <span className="block mt-1 text-2xl font-semibold text-[#171916] tabular-nums" data-testid="kpi-clusters">
            {insights ? insights.summary.clusters : '—'}
          </span>
          <span className="block text-xs text-[#60655C] mt-0.5 tabular-nums">{insights ? `sur ${insights.summary.articles} articles actifs` : ' '}</span>
        </button>
        <button type="button" onClick={() => setTab('keywords')} className={`${STAT} border-r`}>
          <span className="block text-xs text-[#60655C]">Mots-clés suivis</span>
          <span className="block mt-1 text-2xl font-semibold text-[#171916] tabular-nums" data-testid="kpi-total-keywords">
            {summary.totalKeywords}
          </span>
          <span className="mt-1.5 flex items-center gap-2">
            <span className="h-1 flex-1 max-w-24 rounded-full bg-[#EEF0EB] overflow-hidden" aria-hidden="true">
              <span className="block h-full bg-[#92CC64]" style={{ width: `${coverage}%` }} />
            </span>
            <span className="text-xs text-[#60655C] tabular-nums" data-testid="kpi-assigned-keywords">
              {coverage} % assignés
            </span>
          </span>
        </button>
        <button type="button" onClick={() => setTab('inventory')} className={STAT}>
          <span className="block text-xs text-[#60655C]">Pages inventoriées</span>
          <span className="block mt-1 text-2xl font-semibold text-[#171916] tabular-nums" data-testid="kpi-inventory-pages">
            {insights ? insights.summary.pages : '—'}
          </span>
          <span className="block text-xs text-[#60655C] mt-0.5 tabular-nums">{insights ? `${insights.summary.indexablePages} indexables` : ' '}</span>
        </button>
      </div>

      {/* Data sources: where the numbers come from, and where Search Console will plug in */}
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 -mt-3 text-xs text-[#60655C]" data-testid="keyword-data-sources">
        <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
        Sources : saisie et imports CSV ({summary.totalSnapshots} relevés datés)
        <span aria-hidden="true">·</span>
        {gsc?.connected ? (
          <span className="inline-flex flex-wrap items-center gap-x-2 text-[#276A3C]">
            <span>
              Search Console{gsc.propertyUri ? ` (${gsc.propertyUri})` : ''} · 28 derniers jours
              {gsc.lastSyncedAt ? ` · synchronisée le ${new Date(gsc.lastSyncedAt).toLocaleDateString('fr-FR')}` : ''}
            </span>
            <button
              type="button"
              onClick={() => navigateTab('cms-gsc')}
              className="font-medium underline underline-offset-2 hover:text-[#171916] cursor-pointer"
            >
              Ouvrir Search Console
            </button>
          </span>
        ) : (
          <span className="inline-flex flex-wrap items-center gap-x-2">
            <span>Search Console non connectée : clics, impressions et positions s’afficheront dans chaque cluster et chaque page dès la première synchronisation.</span>
            <button
              type="button"
              onClick={() => navigateTab('settings-gsc')}
              className="font-medium text-[#276A3C] underline underline-offset-2 hover:text-[#171916] cursor-pointer"
            >
              Configurer GSC
            </button>
          </span>
        )}
      </p>

      {banner && (
        <div
          role="status"
          data-testid={banner.type === 'error' ? 'keyword-error-banner' : 'keyword-success-banner'}
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm ${
            banner.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-[#F4FAF0] text-[#276A3C]'
          }`}
        >
          <span className="flex items-start gap-2 min-w-0">
            {banner.type === 'error' ? <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
            <span className="break-words">
              {banner.text}
              {banner.undo && (
                <button
                  type="button"
                  data-testid="keyword-banner-undo"
                  onClick={() => {
                    const undo = banner.undo!;
                    setBanner(null);
                    undo();
                  }}
                  className="ml-2 font-semibold underline underline-offset-2 hover:no-underline cursor-pointer"
                >
                  Annuler
                </button>
              )}
            </span>
          </span>
          <button type="button" onClick={() => setBanner(null)} aria-label="Fermer le message" className="shrink-0 p-1.5 rounded-md hover:bg-black/5 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Workspace tabs */}
      <div role="tablist" aria-label="Sections" className="flex items-end gap-1 border-b border-[#E8EAE5] overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`kw-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`kw-panel-${t.id}`}
            data-testid={`keywords-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`relative shrink-0 inline-flex items-center gap-1.5 h-11 px-3 text-sm whitespace-nowrap cursor-pointer rounded-t-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#92CC64] ${
              tab === t.id ? 'text-[#171916] font-semibold' : 'text-[#525650] hover:text-[#171916]'
            }`}
          >
            {t.label}
            {t.count !== null && <span className={`text-xs tabular-nums ${t.tone === 'bad' ? 'text-red-700 font-semibold' : 'text-[#6E736B] font-normal'}`}>{t.count}</span>}
            {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#276A3C]" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`kw-panel-${tab}`} aria-labelledby={`kw-tab-${tab}`} className="space-y-6">
      {isLoading && !insights && tab !== 'keywords' && <p className="py-10 text-center text-sm text-[#60655C]">Chargement de l’analyse…</p>}

      {tab === 'issues' && !(isLoading && !insights) && <IssuesPanel key={issues.length} issues={issues} busyKey={busyKey} onFix={runFix} />}

      {tab === 'clusters' && insights && (
        <ClustersPanel
          clusters={insights.clusters}
          keywords={keywords}
          gscConnected={!!gsc?.connected}
          busyKey={busyKey}
          onSetRole={setRole}
          onDetach={(articleId, keywordId, _text, title) => {
            const kw = keywords.find((k) => k.id === keywordId);
            if (kw) handleDetachArticle(articleId, kw, title);
          }}
          onOpenArticle={openArticle}
          onAddKeyword={openAddToArticle}
          onEditKeyword={(id) => setProfileId(id)}
        />
      )}

      {tab === 'inventory' && insights && (
        <InventoryPanel
          pages={insights.inventory}
          gscConnected={!!gsc?.connected}
          topQueriesByPage={insights.gsc.byPageTopQueries}
          onInspectPage={(pageId) => setInspectPageId(pageId)}
          onOpenArticle={openArticle}
        />
      )}

      {(tab === 'clusters' || tab === 'inventory') && !insights && !isLoading && (
        <p className="py-10 text-center text-sm text-[#60655C]">L’analyse des clusters et de l’inventaire est indisponible. Rechargez la page dans un instant.</p>
      )}

      {tab === 'keywords' && (
      <>
      {/* Toolbar */}
      <div className="flex flex-col 2xl:flex-row 2xl:items-center gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div role="tablist" aria-label="Vue" className="flex items-center gap-1 p-1 h-11 sm:h-10 rounded-xl bg-[#F1F2EE] shrink-0 self-start overflow-x-auto max-w-full">
            {viewTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={view === t.id}
                data-testid={`keywords-view-${t.id.toLowerCase()}`}
                onClick={() => setView(t.id)}
                className={`inline-flex items-center gap-1.5 h-full px-3 rounded-lg text-sm whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                  view === t.id ? 'bg-white text-[#171916] font-semibold shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
                }`}
              >
                {t.label}
                <span className={`text-xs tabular-nums ${t.id === 'CONFLICTS' && t.count > 0 ? 'text-red-700' : 'text-[#6E736B]'}`}>{t.count}</span>
              </button>
            ))}
          </div>
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#6E736B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="keywords-search-input"
              placeholder="Rechercher un mot-clé"
              aria-label="Rechercher un mot-clé"
              className={`${FIELD} pl-9`}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} aria-label="Langue" className={FILTER_SELECT}>
            <option value="ALL">Toutes langues</option>
            <option value="fr">Français</option>
            <option value="en">Anglais</option>
          </select>
          <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} aria-label="Pays" className={FILTER_SELECT}>
            <option value="ALL">Tous pays</option>
            {distinctCountries.map((c) => (
              <option key={c} value={c}>
                {COUNTRIES.find(([code]) => code === c)?.[1] || c}
              </option>
            ))}
          </select>
          <select value={intentFilter} onChange={(e) => setIntentFilter(e.target.value)} aria-label="Intention" className={FILTER_SELECT}>
            <option value="ALL">Toutes intentions</option>
            {(Object.keys(INTENT_LABEL) as SearchIntent[]).map((i) => (
              <option key={i} value={i}>
                {INTENT_LABEL[i]}
              </option>
            ))}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} aria-label="Trier" data-testid="keywords-sort-select" className={FILTER_SELECT}>
            <option value="volume">Volume décroissant</option>
            <option value="kd">Difficulté croissante</option>
            <option value="assigned">Plus assignés</option>
            <option value="alpha">A → Z</option>
          </select>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden">
        <table className="w-full table-fixed text-left text-sm" data-testid="keywords-vault-table">
          <thead>
            <tr className="border-b border-[#E8EAE5] text-xs text-[#60655C]">
              <th className="py-3 pl-4 pr-3 font-medium">Mot-clé</th>
              <th className="w-20 py-3 px-3 font-medium">Marché</th>
              <th className="w-28 py-3 px-3 font-medium">Volume / mois</th>
              <th className="w-24 py-3 px-3 font-medium hidden xl:table-cell">Difficulté</th>
              <th className="w-[26%] py-3 px-3 font-medium">Articles</th>
              <th className="w-[104px] xl:w-[148px] py-3 pl-3 pr-4 font-medium text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF0EB]">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-[#60655C]">
                  Chargement des mots-clés…
                </td>
              </tr>
            ) : filteredKeywords.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-12 text-center">
                  <KeyRound className="w-6 h-6 text-[#6E736B] mx-auto" />
                  <p className="mt-2 font-medium text-[#171916]">{hasActiveFilters ? 'Aucun mot-clé ne correspond' : 'Aucun mot-clé pour le moment'}</p>
                  <p className="mt-1 text-[#60655C]">
                    {hasActiveFilters ? 'Modifiez la recherche ou les filtres.' : 'Ajoutez un mot-clé cible ou importez un fichier CSV.'}
                  </p>
                  {hasActiveFilters && (
                    <button type="button" onClick={resetFilters} className={`${BTN_GHOST} mt-3`}>
                      Réinitialiser les filtres
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredKeywords.map((kw) => (
                <React.Fragment key={kw.id}>
                  <tr data-testid={`keyword-row-${kw.id}`} data-normalized={kw.normalizedKeyword} className="align-top hover:bg-[#FCFCFB]">
                    <td className="py-3.5 pl-4 pr-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setProfileId(kw.id)}
                        data-testid={`keyword-profile-btn-${kw.id}`}
                        title="Ouvrir le profil du mot-clé"
                        className="block max-w-full text-left font-medium text-[#171916] [overflow-wrap:break-word] hyphens-auto hover:text-[#276A3C] cursor-pointer" lang={kw.language}
                      >
                        {kw.keywordText}
                      </button>
                      <p className="mt-0.5 text-xs text-[#60655C] truncate">{INTENT_LABEL[kw.searchIntent]}</p>
                      {ownerPageByKeyword.get(kw.id) && (
                        <p className="mt-0.5 text-[11px] text-[#60655C] [overflow-wrap:anywhere]" title="Page de service qui possède ce mot-clé">
                          Page : <span className="font-mono">{ownerPageByKeyword.get(kw.id)}</span>
                        </p>
                      )}
                      {conflictMark(kw)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <span className="font-semibold uppercase text-[#525650]">{kw.language}</span>
                        <span data-testid={`keyword-country-badge-${kw.id}`} className="px-1.5 py-0.5 rounded-md bg-[#F1F2EE] text-[#525650] font-medium">
                          {kw.country}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      {renderVolume(kw)}
                      <div className="xl:hidden mt-1 text-xs text-[#60655C]">
                        KD <span className={`font-medium ${kdTone(kw.keywordDifficulty).text}`}>{kw.keywordDifficulty}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 hidden xl:table-cell">{renderKd(kw)}</td>
                    <td className="py-3 px-3 min-w-0">{renderLinks(kw)}</td>
                    <td className="py-2.5 pl-3 pr-4">
                      <div className="flex items-center justify-end gap-0.5">
                        <button
                          type="button"
                          data-testid={`keyword-assign-btn-${kw.id}`}
                          onClick={() => openAssign(kw)}
                          className="inline-flex items-center gap-1.5 h-10 px-2.5 rounded-xl text-sm font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                        >
                          <Link2 className="w-4 h-4" />
                          <span className="sr-only xl:not-sr-only">Assigner</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`keyword-delete-btn-${kw.id}`}
                          onClick={() => handleDeleteKeyword(kw)}
                          aria-label={`Supprimer « ${kw.keywordText} »`}
                          title="Supprimer le mot-clé"
                          className={`${ICON_ACTION} hover:text-red-700 hover:bg-red-50`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedHistoryId === kw.id && historyPanel(kw, true)}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="md:hidden rounded-2xl border border-[#E8EAE5] bg-white divide-y divide-[#EEF0EB]" data-testid="keywords-mobile-list">
        {isLoading ? (
          <li className="p-8 text-center text-sm text-[#60655C]">Chargement des mots-clés…</li>
        ) : filteredKeywords.length === 0 ? (
          <li className="p-8 text-center text-sm text-[#60655C]">
            {hasActiveFilters ? 'Aucun mot-clé ne correspond.' : 'Aucun mot-clé pour le moment.'}
            {hasActiveFilters && (
              <button type="button" onClick={resetFilters} className={`${BTN_GHOST} mt-2 w-full`}>
                Réinitialiser les filtres
              </button>
            )}
          </li>
        ) : (
          filteredKeywords.map((kw) => (
            <li key={kw.id} data-testid={`keyword-card-${kw.id}`} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <button type="button" onClick={() => setProfileId(kw.id)} className="text-left font-medium text-[#171916] break-words cursor-pointer">
                    {kw.keywordText}
                  </button>
                  <p className="mt-0.5 text-xs text-[#60655C]">
                    {kw.language.toUpperCase()} · {kw.country} · {INTENT_LABEL[kw.searchIntent]}
                  </p>
                  {conflictMark(kw)}
                </div>
                <div className="flex items-center shrink-0 -mr-2">
                  <button type="button" onClick={() => openAssign(kw)} aria-label={`Assigner « ${kw.keywordText} »`} className={`${ICON_ACTION} w-11 h-11 text-[#276A3C] hover:bg-[#EBF6E4]`}>
                    <Link2 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDeleteKeyword(kw)} aria-label={`Supprimer « ${kw.keywordText} »`} className={`${ICON_ACTION} w-11 h-11 hover:text-red-700 hover:bg-red-50`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-[11px] text-[#60655C] mb-0.5">Volume / mois</p>
                  {renderVolume(kw, false)}
                  <button
                    type="button"
                    onClick={() => setExpandedHistoryId(expandedHistoryId === kw.id ? null : kw.id)}
                    className="inline-flex items-center gap-1 mt-0.5 min-h-[32px] text-xs text-[#60655C] cursor-pointer"
                  >
                    <History className="w-3 h-3" />
                    {kw.metrics.length} relevé{kw.metrics.length > 1 ? 's' : ''}
                  </button>
                </div>
                <div>
                  <p className="text-[11px] text-[#60655C] mb-0.5">Difficulté</p>
                  {renderKd(kw)}
                </div>
              </div>
              <div className="mt-3">{renderLinks(kw)}</div>
              {expandedHistoryId === kw.id && historyPanel(kw, false)}
            </li>
          ))
        )}
      </ul>

      </>
      )}
      </div>

      {/* Create / update */}
      {isFormOpen && (
        <Dialog
          testId="keyword-form-modal"
          title={editingKw ? `Modifier « ${editingKw.keywordText} »` : 'Nouveau mot-clé'}
          description={
            editingKw
              ? 'Changer le volume, le KD ou le CPC ajoute un relevé daté. L’intention et la note se modifient sans relevé.'
              : 'Unique par expression, langue et pays. Un mot-clé existant est mis à jour avec un nouveau relevé.'
          }
          onClose={() => setIsFormOpen(false)}
        >
          <form onSubmit={handleSaveKeyword} className="px-5 pb-5 pt-4 space-y-4">
            <div>
              <label htmlFor="kw-text" className={LABEL}>
                Expression cible
              </label>
              <input
                id="kw-text"
                type="text"
                required
                minLength={2}
                autoFocus={!editingKw}
                disabled={!!editingKw}
                data-testid="keyword-text-input"
                value={kwText}
                onChange={(e) => setKwText(e.target.value)}
                placeholder="ex. audit SEO Maroc"
                className={FIELD}
              />
              {duplicateOf && (
                <p className="mt-1.5 text-xs text-amber-800" data-testid="keyword-duplicate-hint">
                  Existe déjà ({fmt(duplicateOf.searchVolume)} / mois) : l’enregistrement ajoutera un relevé.
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="kw-lang" className={LABEL}>
                  Langue
                </label>
                <select id="kw-lang" data-testid="keyword-language-select" value={kwLang} disabled={!!editingKw} onChange={(e) => setKwLang(e.target.value as 'fr' | 'en')} className={SELECT}>
                  <option value="fr">Français</option>
                  <option value="en">Anglais</option>
                </select>
              </div>
              <div>
                <label htmlFor="kw-country" className={LABEL}>
                  Pays
                </label>
                <select id="kw-country" data-testid="keyword-country-select" value={kwCountry} disabled={!!editingKw} onChange={(e) => setKwCountry(e.target.value)} className={SELECT}>
                  {COUNTRIES.map(([code, label]) => (
                    <option key={code} value={code}>
                      {code === 'GLOBAL' ? 'Global (tous pays)' : `${label} (${code})`}
                    </option>
                  ))}
                  {editingKw && !COUNTRIES.some(([c]) => c === editingKw.country) && <option value={editingKw.country}>{editingKw.country}</option>}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="kw-vol" className={LABEL}>
                  Volume / mois
                </label>
                <input id="kw-vol" type="number" min={0} inputMode="numeric" data-testid="keyword-volume-input" value={kwVolume} onChange={(e) => setKwVolume(e.target.value)} className={`${FIELD} tabular-nums`} />
              </div>
              <div>
                <label htmlFor="kw-kd" className={LABEL}>
                  KD (0–100)
                </label>
                <input id="kw-kd" type="number" min={0} max={100} inputMode="numeric" data-testid="keyword-kd-input" value={kwKd} onChange={(e) => setKwKd(e.target.value)} className={`${FIELD} tabular-nums`} />
              </div>
              <div>
                <label htmlFor="kw-cpc" className={LABEL}>
                  CPC ($)
                </label>
                <input id="kw-cpc" type="text" inputMode="decimal" data-testid="keyword-cpc-input" value={kwCpc} onChange={(e) => setKwCpc(e.target.value)} placeholder="—" className={`${FIELD} tabular-nums`} />
              </div>
            </div>
            <div>
              <label htmlFor="kw-intent" className={LABEL}>
                Intention de recherche
              </label>
              <select id="kw-intent" data-testid="keyword-intent-select" value={kwIntent} onChange={(e) => setKwIntent(e.target.value as SearchIntent)} className={SELECT}>
                {(Object.keys(INTENT_LABEL) as SearchIntent[]).map((i) => (
                  <option key={i} value={i}>
                    {INTENT_LABEL[i]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="kw-notes" className={LABEL}>
                Note <span className="font-normal text-[#6E736B]">(optionnel)</span>
              </label>
              <textarea
                id="kw-notes"
                rows={2}
                value={kwNotes}
                onChange={(e) => setKwNotes(e.target.value)}
                placeholder="Angle, concurrent à battre, page cible…"
                className="w-full px-3 py-2 bg-white border border-[#E8EAE5] rounded-xl text-sm focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25 resize-y"
              />
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button type="button" onClick={() => setIsFormOpen(false)} className={BTN_GHOST}>
                Annuler
              </button>
              <button type="submit" disabled={isMutating || kwText.trim().length < 2} data-testid="keyword-submit-btn" className={BTN_PRIMARY}>
                {isMutating ? 'Enregistrement…' : editingKw ? 'Enregistrer' : duplicateOf ? 'Ajouter un relevé' : 'Ajouter le mot-clé'}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Import */}
      {isImportOpen && (
        <Dialog
          testId="import-keywords-modal"
          title="Importer des mots-clés"
          description="Une ligne par mot-clé : mot_cle, langue, pays, volume, kd, cpc, intention. Virgule ou point-virgule (exports Semrush, Ahrefs, Keyword Planner). Pays vide = Global."
          onClose={() => setIsImportOpen(false)}
          width="max-w-xl"
        >
          <form onSubmit={handleBulkImport} className="px-5 pb-5 pt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => fileInputRef.current?.click()} className={BTN_SECONDARY}>
                <UploadCloud className="w-4 h-4 text-[#525650]" />
                Choisir un fichier .csv
              </button>
              <button type="button" onClick={downloadCsvTemplate} className={BTN_GHOST} data-testid="download-keywords-csv-template">
                <FileDown className="w-4 h-4" />
                Modèle CSV
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv,text/plain"
                className="hidden"
                data-testid="import-keywords-file-input"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => setCsvRaw(String(reader.result || ''));
                  reader.readAsText(f);
                  e.target.value = '';
                }}
              />
            </div>
            <textarea
              rows={7}
              data-testid="import-keywords-textarea"
              value={csvRaw}
              onChange={(e) => setCsvRaw(e.target.value)}
              placeholder={'audit seo technique,fr,MA,720,28,4.5,COMMERCIAL\ncore web vitals lcp,fr,,540,21,2.1,INFORMATIONAL'}
              aria-label="Lignes CSV"
              className="w-full p-3 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl font-mono text-xs leading-relaxed focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
            />
            <p className="text-xs text-[#525650]" data-testid="import-keywords-preview">
              {parsedImport.length === 0 ? (
                'Aucune ligne valide pour le moment.'
              ) : (
                <>
                  <strong className="text-[#171916] tabular-nums">{parsedImport.length}</strong> ligne(s) valide(s)
                  {' · '}
                  {parsedImport.filter((r) => keywords.some((k) => k.normalizedKeyword === normalizeKeyword(r.keywordText) && k.language === r.language && k.country === r.country)).length} déjà
                  présente(s), mises à jour avec un relevé
                </>
              )}
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button type="button" onClick={() => setIsImportOpen(false)} className={BTN_GHOST}>
                Annuler
              </button>
              <button type="submit" disabled={isMutating || parsedImport.length === 0} data-testid="import-keywords-submit-btn" className={BTN_PRIMARY}>
                {isMutating ? 'Import…' : `Importer ${parsedImport.length || ''}`.trim()}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Assign */}
      {assignTargetKw && (
        <Dialog
          testId="assign-keyword-modal"
          title={`Assigner « ${assignTargetKw.keywordText} »`}
          description="Un article n’a qu’un mot-clé principal ; les autres rôles enrichissent les H2, le champ sémantique ou la FAQ."
          onClose={() => setAssignTargetKw(null)}
        >
          <form onSubmit={handleAssignArticle} className="px-5 pb-5 pt-4 space-y-4">
            <div>
              <label htmlFor="assign-article" className={LABEL}>
                Article
              </label>
              <select id="assign-article" required data-testid="assign-article-select" value={assignArticleId} onChange={(e) => setAssignArticleId(e.target.value)} className={SELECT}>
                {(['same', 'other'] as const).map((grp) => {
                  const list = articles.filter((a) => (grp === 'same' ? a.language === assignTargetKw.language : a.language !== assignTargetKw.language));
                  if (!list.length) return null;
                  return (
                    <optgroup key={grp} label={grp === 'same' ? `Articles ${assignTargetKw.language.toUpperCase()}` : 'Autre langue'}>
                      {list.map((art) => (
                        <option key={art.id} value={art.id}>
                          [{art.language.toUpperCase()}] {art.title}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
            <div>
              <label htmlFor="assign-role" className={LABEL}>
                Rôle dans l’article
              </label>
              <select id="assign-role" data-testid="assign-target-type-select" value={assignTargetType} onChange={(e) => setAssignTargetType(e.target.value as KeywordTargetType)} className={SELECT}>
                <option value="PRIMARY">Principal (H1, title, meta)</option>
                <option value="SECONDARY">Secondaire (sections H2/H3)</option>
                <option value="SEMANTIC">Sémantique (entités, cooccurrences)</option>
                <option value="SUPPORTING_QUESTION">Question (FAQ)</option>
              </select>
            </div>
            {assignWarnings.length > 0 && (
              <ul className="space-y-1 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900" data-testid="assign-warnings">
                {assignWarnings.map((w) => (
                  <li key={w} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 mt-px shrink-0" />
                    {w}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAssignTargetKw(null)} className={BTN_GHOST}>
                Annuler
              </button>
              <button type="submit" disabled={isMutating || !assignArticleId} data-testid="assign-keyword-submit-btn" className={BTN_PRIMARY}>
                {isMutating ? 'Assignation…' : 'Assigner'}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Add a keyword to one article's cluster */}
      {addArticle && (
        <Dialog
          testId="add-to-article-modal"
          title="Ajouter un mot-clé au cluster"
          description={addArticle.title}
          onClose={() => setAddArticleId(null)}
        >
          <form onSubmit={handleAddToArticle} className="px-5 pb-5 pt-4 space-y-4">
            {addCandidates.length === 0 ? (
              <p className="text-sm text-[#525650]">Tous les mots-clés du coffre sont déjà dans ce cluster. Créez-en un nouveau.</p>
            ) : (
              <div>
                <label htmlFor="add-kw" className={LABEL}>
                  Mot-clé
                </label>
                <select id="add-kw" data-testid="add-to-article-keyword-select" value={addKeywordId} onChange={(e) => setAddKeywordId(e.target.value)} className={SELECT}>
                  {(['free', 'used', 'other'] as const).map((grp) => {
                    const list = addCandidates.filter((k) =>
                      grp === 'other' ? k.language !== addArticle.language : k.language === addArticle.language && (grp === 'free' ? activeLinks(k).length === 0 : activeLinks(k).length > 0)
                    );
                    if (!list.length) return null;
                    return (
                      <optgroup key={grp} label={grp === 'free' ? 'Sans article' : grp === 'used' ? 'Déjà utilisés ailleurs' : 'Autre langue'}>
                        {list.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.keywordText}
                            {k.searchVolume ? ` · ${fmt(k.searchVolume)}/mois` : ''}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
                </select>
              </div>
            )}
            <div>
              <label htmlFor="add-role" className={LABEL}>
                Rôle dans l’article
              </label>
              <select id="add-role" data-testid="add-to-article-role-select" value={addRole} onChange={(e) => setAddRole(e.target.value as KeywordTargetType)} className={SELECT}>
                <option value="PRIMARY">Principal (H1, title, meta)</option>
                <option value="SECONDARY">Secondaire (sections H2/H3)</option>
                <option value="SEMANTIC">Sémantique (entités, cooccurrences)</option>
                <option value="SUPPORTING_QUESTION">Question (FAQ)</option>
              </select>
              {(() => {
                const picked = keywords.find((k) => k.id === addKeywordId);
                return picked && picked.language !== addArticle.language ? (
                  <p className="mt-1.5 text-xs text-red-800" data-testid="add-to-article-lang-warning">
                    Mot-clé {picked.language.toUpperCase()} sur un article {addArticle.language.toUpperCase()} : il ne pourra pas se positionner. Assignez-le plutôt à la traduction.
                  </p>
                ) : null;
              })()}
              {addRole === 'PRIMARY' && primaryByArticle.get(addArticle.id) && (
                <p className="mt-1.5 text-xs text-amber-800">« {primaryByArticle.get(addArticle.id)!.text} » passera en secondaire.</p>
              )}
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 pt-1">
              <button type="button" onClick={() => { setAddArticleId(null); openCreate(); }} className={BTN_GHOST}>
                <Plus className="w-4 h-4" /> Créer un mot-clé
              </button>
              <div className="flex flex-col-reverse sm:flex-row gap-2">
                <button type="button" onClick={() => setAddArticleId(null)} className={BTN_GHOST}>
                  Annuler
                </button>
                <button type="submit" disabled={!addKeywordId || busyKey !== null} data-testid="add-to-article-submit-btn" className={BTN_PRIMARY}>
                  Ajouter
                </button>
              </div>
            </div>
          </form>
        </Dialog>
      )}

      {profileKw && (
        <KeywordProfileDrawer
          keyword={profileKw}
          insights={insights}
          busyKey={busyKey}
          onClose={() => setProfileId(null)}
          onEdit={(k) => { setProfileId(null); openEdit(k); }}
          onAssign={(k) => { setProfileId(null); openAssign(k); }}
          onSetRole={setRole}
          onDetach={(articleId, k, title) => handleDetachArticle(articleId, k, title)}
          onOpenArticle={(id) => { setProfileId(null); openArticle(id); }}
          onShowIssues={() => { setProfileId(null); setTab('issues'); }}
        />
      )}

      <GscPageDetailDrawer
        pageId={inspectPageId}
        onClose={() => setInspectPageId(null)}
        onAssignedChanged={() => void loadData()}
        onOpenArticle={(id) => {
          setInspectPageId(null);
          openArticle(id);
        }}
      />
    </div>
  );
};
