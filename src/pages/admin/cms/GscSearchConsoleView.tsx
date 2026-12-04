import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Globe,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Settings,
  Sparkles
} from 'lucide-react';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from './components/ArticleCreationDialog';
import { GscPageDetailDrawer } from './components/GscPageDetailDrawer';

interface OverviewPayload {
  connected: boolean;
  connectionStatus: string;
  googleAccountEmail: string | null;
  propertyId: string | null;
  propertyUri: string | null;
  lastSyncedAt: string | null;
  dateStart: string | null;
  dateEnd: string | null;
  kpis: {
    totalClicks: number;
    totalImpressions: number;
    avgCtr: number;
    avgPosition: number | null;
    pagesWithTraffic: number;
    matchedInventoryPages: number;
    unmatchedUrlsCount: number;
    totalUniqueQueries: number;
    unassignedOpportunitiesCount: number;
    cannibalizedQueriesCount: number;
  };
}

interface GscPageRow {
  canonicalUrl: string;
  urlPath: string;
  sitePageId: string | null;
  articleId: string | null;
  title: string | null;
  pageType: string | null;
  language: string | null;
  primaryKeyword: string | null;
  assignedKeywordsCount: number;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
  queryCount: number;
  topQuery: { queryText: string; clicks: number; impressions: number; position: number } | null;
  inInventory: boolean;
}

interface GscQueryRow {
  queryText: string;
  normalizedQuery: string;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
  topPage: {
    sitePageId: string | null;
    urlPath: string;
    pageTitle: string | null;
    clicks: number;
    impressions: number;
    position: number;
    isAssigned: boolean;
  } | null;
  pageCount: number;
  isAssignedOnTopPage: boolean;
  isAssignedAnywhere: boolean;
  vaultKeyword: { id: string; searchVolume: number; keywordDifficulty: number } | null;
}

interface OpportunityItem {
  queryText: string;
  normalizedQuery: string;
  canonicalUrl: string;
  urlPath: string;
  sitePageId: string;
  pageTitle: string | null;
  pageType: string | null;
  currentPrimaryKeyword: string | null;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
  suggestedTargetType: 'PRIMARY' | 'SECONDARY';
  opportunityScore: number;
  reason: string;
}

interface CannibalizationItem {
  queryText: string;
  normalizedQuery: string;
  totalClicks: number;
  totalImpressions: number;
  pages: Array<{
    canonicalUrl: string;
    urlPath: string;
    sitePageId: string | null;
    pageTitle: string | null;
    clicks: number;
    impressions: number;
    averagePosition: number;
    clickShare: number;
  }>;
}

interface UntrackedUrlItem {
  canonicalUrl: string;
  urlPath: string;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
}

interface OpportunitiesPayload {
  propertyUri: string | null;
  unassignedOpportunities: OpportunityItem[];
  cannibalizationAlerts: CannibalizationItem[];
  untrackedUrls: UntrackedUrlItem[];
}

export interface GscSearchConsoleViewProps {
  onOpenSettings: () => void;
  onOpenArticle?: (articleId: string) => void;
  onOpenKeywordResearch?: () => void;
}

async function fetchGsc<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...(init?.body ? { headers: { 'Content-Type': 'application/json' } } : {}),
    ...init
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Erreur ${res.status}`);
  }
  return payload.data as T;
}

export const GscSearchConsoleView: React.FC<GscSearchConsoleViewProps> = ({
  onOpenSettings,
  onOpenArticle,
  onOpenKeywordResearch
}) => {
  const [subTab, setSubTab] = useState<'pages' | 'queries' | 'opportunities'>('pages');
  const [windowDays, setWindowDays] = useState<7 | 28 | 90>(28);

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [pages, setPages] = useState<GscPageRow[]>([]);
  const [queries, setQueries] = useState<GscQueryRow[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunitiesPayload | null>(null);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [assigningBulk, setAssigningBulk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [pageSearch, setPageSearch] = useState('');
  const [pageMatchedFilter, setPageMatchedFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [pageSort, setPageSort] = useState<'clicks' | 'impressions' | 'position' | 'ctr'>('clicks');

  const [querySearch, setQuerySearch] = useState('');
  const [unassignedOnly, setUnassignedOnly] = useState(false);

  const [selectedOpportunityKeys, setSelectedOpportunityKeys] = useState<string[]>([]);
  const [drawerPageId, setDrawerPageId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, pg, qr, opp] = await Promise.all([
        fetchGsc<OverviewPayload>(`/api/v1/admin/cms/gsc/overview?windowDays=${windowDays}`),
        fetchGsc<{ items: GscPageRow[] }>(`/api/v1/admin/cms/gsc/pages?windowDays=${windowDays}&sortBy=${pageSort}`),
        fetchGsc<{ items: GscQueryRow[] }>(`/api/v1/admin/cms/gsc/queries?windowDays=${windowDays}`),
        fetchGsc<OpportunitiesPayload>(`/api/v1/admin/cms/gsc/opportunities?windowDays=${windowDays}`)
      ]);
      setOverview(ov);
      setPages(pg.items);
      setQueries(qr.items);
      setOpportunities(opp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les données Search Console.');
    } finally {
      setLoading(false);
    }
  }, [windowDays, pageSort]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSyncNow = async () => {
    setSyncing(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetchGsc<{ pageRowsImported: number; queryRowsImported: number; matchedPages: number }>(
        '/api/v1/admin/gsc/sync',
        { method: 'POST', body: JSON.stringify({ windowDays }) }
      );
      await loadAll();
      setNotice(
        `Synchronisation terminée (${res.pageRowsImported} pages, ${res.queryRowsImported} requêtes, ${res.matchedPages} pages de l’inventaire associées).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de synchronisation Search Console.');
    } finally {
      setSyncing(false);
    }
  };

  const handleQuickAssign = async (
    sitePageId: string,
    keywordText: string,
    targetType: 'PRIMARY' | 'SECONDARY'
  ) => {
    setError(null);
    setNotice(null);
    try {
      await fetchGsc(`/api/v1/admin/pages/${sitePageId}/keywords`, {
        method: 'POST',
        body: JSON.stringify({
          keywordText,
          targetType,
          setAsPrimary: targetType === 'PRIMARY',
          source: 'GSC'
        })
      });
      await loadAll();
      setNotice(`Mot-clé « ${keywordText} » assigné (${targetType === 'PRIMARY' ? 'Principal' : 'Secondaire'}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’assignation.');
    }
  };

  const handleBulkAssignSelected = async () => {
    const oppList = opportunities?.unassignedOpportunities ?? [];
    const chosen = oppList.filter((o) =>
      selectedOpportunityKeys.includes(`${o.sitePageId}::${o.normalizedQuery}`)
    );
    if (!chosen.length) return;
    setAssigningBulk(true);
    setError(null);
    try {
      const res = await fetchGsc<{ assignedCount: number }>('/api/v1/admin/cms/gsc/assign-bulk', {
        method: 'POST',
        body: JSON.stringify({
          preserveExistingPrimary: true,
          items: chosen.map((o) => ({
            sitePageId: o.sitePageId,
            keywordText: o.queryText,
            targetType: o.suggestedTargetType,
            setAsPrimary: o.suggestedTargetType === 'PRIMARY'
          }))
        })
      });
      setSelectedOpportunityKeys([]);
      await loadAll();
      setNotice(`${res.assignedCount} mot(s)-clé(s) assigné(s) aux pages correspondantes.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’assignation groupée.');
    } finally {
      setAssigningBulk(false);
    }
  };

  const filteredPages = pages.filter((p) => {
    if (pageMatchedFilter === 'IN' && !p.inInventory) return false;
    if (pageMatchedFilter === 'OUT' && p.inInventory) return false;
    if (pageSearch.trim()) {
      const s = pageSearch.trim().toLowerCase();
      return (
        p.urlPath.toLowerCase().includes(s) ||
        (p.title || '').toLowerCase().includes(s) ||
        (p.primaryKeyword || '').toLowerCase().includes(s) ||
        (p.topQuery?.queryText || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  const filteredQueries = queries.filter((q) => {
    if (unassignedOnly && q.isAssignedAnywhere) return false;
    if (querySearch.trim()) {
      const s = querySearch.trim().toLowerCase();
      return (
        q.queryText.toLowerCase().includes(s) ||
        (q.topPage?.urlPath || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  if (!loading && overview && !overview.connected && overview.kpis.pagesWithTraffic === 0) {
    return (
      <div className="rounded-2xl border border-[#E8EAE5] bg-white p-8 text-center space-y-4" data-testid="gsc-empty-state">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#92CC64]/20 text-[#276A3C]">
          <Globe className="h-6 w-6" />
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h2 className="text-lg font-semibold text-[#171916]">
            Connectez Google Search Console pour analyser vos pages et requêtes
          </h2>
          <p className="text-sm text-[#5C6158]">
            Connectez votre compte Google Search Console dans les paramètres, sélectionnez votre propriété domaine vérifiée et synchronisez vos données sans jamais écraser vos mots-clés existants.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenSettings}
            data-testid="gsc-go-settings-btn"
            className={`${BTN_PRIMARY} min-h-[44px] inline-flex items-center gap-2`}
          >
            <Settings className="h-4 w-4" />
            Configurer Google Search Console
          </button>
          {onOpenKeywordResearch && (
            <button
              type="button"
              onClick={onOpenKeywordResearch}
              className={`${BTN_SECONDARY} min-h-[44px]`}
            >
              Retour à Mots-clés & Clusters
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5" data-testid="gsc-search-console-view">
      {/* Header Bar */}
      <div className="rounded-2xl border border-[#E8EAE5] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-[#171916]">Google Search Console</h2>
            {overview?.propertyUri && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#92CC64]/20 px-2.5 py-0.5 font-mono text-xs font-medium text-[#276A3C]">
                <Globe className="h-3.5 w-3.5" />
                {overview.propertyUri}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#5C6158]">
            {overview?.googleAccountEmail ? `Compte : ${overview.googleAccountEmail} · ` : ''}
            {overview?.dateStart && overview?.dateEnd
              ? `Période : ${overview.dateStart} → ${overview.dateEnd}`
              : 'Aucune donnée synchronisée'}
            {overview?.lastSyncedAt
              ? ` · Dernière synchro : ${new Date(overview.lastSyncedAt).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] p-1">
            {([7, 28, 90] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWindowDays(w)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                  windowDays === w ? 'bg-[#171916] text-white' : 'text-[#5C6158] hover:text-[#171916]'
                }`}
              >
                {w}j
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing || !overview?.connected}
            data-testid="gsc-view-sync-btn"
            className={`${BTN_PRIMARY} min-h-[44px] inline-flex items-center gap-2`}
          >
            {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Synchroniser
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`${BTN_SECONDARY} min-h-[44px] inline-flex items-center gap-1.5`}
          >
            <Settings className="h-4 w-4" />
            Paramètres GSC
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] px-4 py-3 text-xs text-[#B42318]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#C6E5B1] bg-[#F4FBF0] px-4 py-3 text-xs text-[#276A3C]">
          {notice}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Clics réels (pages)', value: (overview?.kpis.totalClicks ?? 0).toLocaleString('fr-FR'), accent: true },
          { label: 'Impressions réelles (pages)', value: (overview?.kpis.totalImpressions ?? 0).toLocaleString('fr-FR') },
          { label: 'CTR moyen', value: `${((overview?.kpis.avgCtr ?? 0) * 100).toFixed(2)}%` },
          {
            label: 'Position moyenne',
            value: overview?.kpis.avgPosition != null ? overview.kpis.avgPosition.toFixed(1) : '—'
          }
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-2xl border p-4 ${
              kpi.accent ? 'border-[#C6E5B1] bg-[#F4FBF0]' : 'border-[#E8EAE5] bg-white'
            }`}
          >
            <p className="text-xs text-[#5C6158]">{kpi.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#171916]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAE5] pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('pages')}
            data-testid="gsc-tab-pages"
            className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors inline-flex items-center gap-2 ${
              subTab === 'pages' ? 'bg-[#171916] text-white' : 'bg-white border border-[#E8EAE5] text-[#5C6158] hover:text-[#171916]'
            }`}
          >
            <FileSearch className="h-4 w-4" />
            Pages ({overview?.kpis.pagesWithTraffic ?? pages.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab('queries')}
            data-testid="gsc-tab-queries"
            className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors inline-flex items-center gap-2 ${
              subTab === 'queries' ? 'bg-[#171916] text-white' : 'bg-white border border-[#E8EAE5] text-[#5C6158] hover:text-[#171916]'
            }`}
          >
            <Search className="h-4 w-4" />
            Requêtes ({overview?.kpis.totalUniqueQueries ?? queries.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab('opportunities')}
            data-testid="gsc-tab-opportunities"
            className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors inline-flex items-center gap-2 ${
              subTab === 'opportunities' ? 'bg-[#171916] text-white' : 'bg-white border border-[#E8EAE5] text-[#5C6158] hover:text-[#171916]'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Assignations & Opportunités (
            {(overview?.kpis.unassignedOpportunitiesCount ?? 0) +
              (overview?.kpis.cannibalizedQueriesCount ?? 0)}
            )
          </button>
        </div>

        {onOpenKeywordResearch && (
          <button type="button" onClick={onOpenKeywordResearch} className={`${BTN_GHOST} min-h-[44px] text-xs`}>
            Ouvrir Mots-clés & Clusters
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#5C6158]">
          <Loader2 className="h-4 w-4 animate-spin text-[#276A3C]" />
          Chargement des métriques Search Console…
        </div>
      )}

      {/* TAB 1: PAGES */}
      {!loading && subTab === 'pages' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9E96]" />
              <input
                type="text"
                value={pageSearch}
                onChange={(e) => setPageSearch(e.target.value)}
                placeholder="Filtrer par URL, titre, mot-clé ou requête…"
                className="w-full min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white pl-9 pr-3 text-sm text-[#171916] focus:border-[#276A3C] focus:outline-none"
              />
            </div>

            <select
              value={pageMatchedFilter}
              onChange={(e) => setPageMatchedFilter(e.target.value as 'ALL' | 'IN' | 'OUT')}
              aria-label="Filtrer par inventaire"
              className="min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white px-3 text-xs font-medium text-[#171916]"
            >
              <option value="ALL">Toutes les URL</option>
              <option value="IN">Dans l’inventaire uniquement</option>
              <option value="OUT">Hors inventaire ({overview?.kpis.unmatchedUrlsCount ?? 0})</option>
            </select>

            <select
              value={pageSort}
              onChange={(e) => setPageSort(e.target.value as typeof pageSort)}
              aria-label="Trier les pages"
              className="min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white px-3 text-xs font-medium text-[#171916]"
            >
              <option value="clicks">Trier : Clics</option>
              <option value="impressions">Trier : Impressions</option>
              <option value="ctr">Trier : CTR</option>
              <option value="position">Trier : Meilleure position</option>
            </select>
          </div>

          <div className="rounded-2xl border border-[#E8EAE5] bg-white overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAFAF8] border-b border-[#E8EAE5] text-[#5C6158] text-xs">
                <tr>
                  <th className="px-4 py-3 font-medium">Page & Inventaire</th>
                  <th className="px-3 py-3 font-medium">Mot-clé principal / Requête principale</th>
                  <th className="px-3 py-3 font-medium text-right">Clics</th>
                  <th className="px-3 py-3 font-medium text-right">Impressions</th>
                  <th className="px-3 py-3 font-medium text-right">CTR</th>
                  <th className="px-3 py-3 font-medium text-right">Pos.</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE5]">
                {filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#5C6158]">
                      Aucune page Search Console ne correspond à ce filtre.
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((p) => (
                    <tr key={p.canonicalUrl} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3 min-w-[220px]">
                        <p className="font-mono text-xs font-medium text-[#171916] break-all">{p.urlPath}</p>
                        <p className="mt-0.5 text-xs text-[#5C6158] truncate max-w-xs">
                          {p.title || 'URL non présente dans l’inventaire du site'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {p.primaryKeyword ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#92CC64]/20 px-2.5 py-0.5 text-xs font-medium text-[#276A3C]">
                            {p.primaryKeyword}
                          </span>
                        ) : (
                          <span className="text-xs text-[#9A9E96]">Aucun principal</span>
                        )}
                        {p.topQuery && (
                          <p className="mt-1 text-[11px] text-[#5C6158]">
                            Top GSC : <strong className="font-medium text-[#171916]">{p.topQuery.queryText}</strong> ({p.queryCount} req.)
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums">{p.clicks.toLocaleString('fr-FR')}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-[#5C6158]">{p.impressions.toLocaleString('fr-FR')}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{(p.ctr * 100).toFixed(1)}%</td>
                      <td className="px-3 py-3 text-right tabular-nums">{p.averagePosition.toFixed(1)}</td>
                      <td className="px-4 py-3 text-right">
                        {p.sitePageId ? (
                          <button
                            type="button"
                            onClick={() => setDrawerPageId(p.sitePageId)}
                            data-testid={`gsc-inspect-page-${p.urlPath}`}
                            className={`${BTN_SECONDARY} min-h-[38px] text-xs inline-flex items-center gap-1.5`}
                          >
                            <Link2 className="h-3.5 w-3.5 text-[#276A3C]" />
                            Inspecter / Assigner ({p.assignedKeywordsCount})
                          </button>
                        ) : (
                          <span className="rounded-full bg-[#FFF5F5] px-2.5 py-1 text-[11px] font-medium text-[#B42318]">
                            Hors inventaire
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: QUERIES */}
      {!loading && subTab === 'queries' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A9E96]" />
              <input
                type="text"
                value={querySearch}
                onChange={(e) => setQuerySearch(e.target.value)}
                placeholder="Rechercher une requête ou URL…"
                className="w-full min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white pl-9 pr-3 text-sm text-[#171916] focus:border-[#276A3C] focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white px-3.5 text-xs font-medium text-[#171916] cursor-pointer">
              <input
                type="checkbox"
                checked={unassignedOnly}
                onChange={(e) => setUnassignedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[#D5D8D0] text-[#276A3C]"
              />
              Non assignées uniquement
            </label>
          </div>

          <div className="rounded-2xl border border-[#E8EAE5] bg-white overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAFAF8] border-b border-[#E8EAE5] text-[#5C6158] text-xs">
                <tr>
                  <th className="px-4 py-3 font-medium">Requête Google</th>
                  <th className="px-3 py-3 font-medium">URL principale classée</th>
                  <th className="px-3 py-3 font-medium text-right">Clics</th>
                  <th className="px-3 py-3 font-medium text-right">Impressions</th>
                  <th className="px-3 py-3 font-medium text-right">Pos.</th>
                  <th className="px-4 py-3 font-medium text-right">Statut / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAE5]">
                {filteredQueries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#5C6158]">
                      Aucune requête observée pour ce filtre.
                    </td>
                  </tr>
                ) : (
                  filteredQueries.map((q) => (
                    <tr key={q.queryText} className="hover:bg-[#FAFAF8]">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#171916]">{q.queryText}</p>
                        <p className="mt-0.5 text-[11px] text-[#5C6158]">
                          {q.pageCount > 1 ? `${q.pageCount} URL en concurrence` : '1 URL classée'}
                          {q.vaultKeyword?.searchVolume ? ` · Vol. marché : ${q.vaultKeyword.searchVolume}` : ''}
                        </p>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-[#5C6158]">
                        {q.topPage?.urlPath || '—'}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums">{q.clicks}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-[#5C6158]">{q.impressions}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{q.averagePosition.toFixed(1)}</td>
                      <td className="px-4 py-3 text-right">
                        {q.isAssignedOnTopPage ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#92CC64]/20 px-2.5 py-0.5 text-xs font-medium text-[#276A3C]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Assignée
                          </span>
                        ) : q.topPage?.sitePageId ? (
                          <button
                            type="button"
                            onClick={() => handleQuickAssign(q.topPage!.sitePageId!, q.queryText, 'SECONDARY')}
                            className={`${BTN_SECONDARY} min-h-[38px] text-xs`}
                          >
                            Assigner à {q.topPage.urlPath}
                          </button>
                        ) : (
                          <span className="text-xs text-[#9A9E96]">URL hors inventaire</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: OPPORTUNITIES & CANNIBALIZATION */}
      {!loading && subTab === 'opportunities' && opportunities && (
        <div className="space-y-6">
          {/* Unassigned Query -> Page Suggestions */}
          <section className="rounded-2xl border border-[#E8EAE5] bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#171916]">
                  Suggestions d’assignation requête → page ({opportunities.unassignedOpportunities.length})
                </h3>
                <p className="text-xs text-[#5C6158]">
                  Les pages ayant déjà un mot-clé principal reçoivent une proposition en Secondaire pour éviter tout écrasement accidentel.
                </p>
              </div>
              {selectedOpportunityKeys.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkAssignSelected}
                  disabled={assigningBulk}
                  data-testid="gsc-bulk-assign-btn"
                  className={`${BTN_PRIMARY} min-h-[44px] inline-flex items-center gap-2`}
                >
                  {assigningBulk && <Loader2 className="h-4 w-4 animate-spin" />}
                  Assigner la sélection ({selectedOpportunityKeys.length})
                </button>
              )}
            </div>

            {opportunities.unassignedOpportunities.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#E8EAE5] px-4 py-6 text-center text-xs text-[#5C6158]">
                Toutes les requêtes observées sur les pages de l’inventaire sont déjà assignées.
              </p>
            ) : (
              <div className="divide-y divide-[#E8EAE5] rounded-xl border border-[#E8EAE5]">
                {opportunities.unassignedOpportunities.map((opp) => {
                  const key = `${opp.sitePageId}::${opp.normalizedQuery}`;
                  const checked = selectedOpportunityKeys.includes(key);
                  return (
                    <div key={key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <label className="flex items-start gap-3 min-w-0 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedOpportunityKeys((prev) =>
                              e.target.checked ? [...prev, key] : prev.filter((x) => x !== key)
                            )
                          }
                          className="mt-1 h-4 w-4 rounded border-[#D5D8D0] text-[#276A3C]"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#171916]">{opp.queryText}</span>
                            <span className="font-mono text-xs text-[#276A3C]">→ {opp.urlPath}</span>
                            <span className="rounded-full bg-[#EFECE7] px-2 py-0.5 text-[11px] font-medium text-[#171916]">
                              {opp.suggestedTargetType === 'PRIMARY' ? 'Principal suggéré' : 'Secondaire suggéré'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#5C6158]">{opp.reason}</p>
                        </div>
                      </label>

                      <div className="flex items-center gap-2">
                        <span className="text-xs tabular-nums text-[#5C6158]">
                          {opp.clicks} clics · {opp.impressions} imp. · pos. {opp.averagePosition.toFixed(1)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickAssign(opp.sitePageId, opp.queryText, opp.suggestedTargetType)}
                          className={`${BTN_SECONDARY} min-h-[38px] text-xs`}
                        >
                          Assigner
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Real GSC Multi-Page Cannibalization Alerts */}
          <section className="rounded-2xl border border-[#E8EAE5] bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#B45309]" />
              <h3 className="text-sm font-semibold text-[#171916]">
                Concurrence réelle Search Console (multi-URL sur une même requête · {opportunities.cannibalizationAlerts.length})
              </h3>
            </div>
            {opportunities.cannibalizationAlerts.length === 0 ? (
              <p className="text-xs text-[#5C6158]">Aucune requête concurrente multi-pages détectée dans cette fenêtre.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {opportunities.cannibalizationAlerts.map((alert) => (
                  <div key={alert.normalizedQuery} className="rounded-xl border border-[#F3D7B6] bg-[#FFFDF7] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#171916]">{alert.queryText}</p>
                      <span className="text-xs tabular-nums text-[#5C6158]">
                        {alert.totalClicks} clics · {alert.totalImpressions} imp.
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {alert.pages.map((p) => (
                        <li key={p.urlPath} className="flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            disabled={!p.sitePageId}
                            onClick={() => p.sitePageId && setDrawerPageId(p.sitePageId)}
                            className="font-mono text-left text-[#276A3C] hover:underline truncate disabled:text-[#5C6158] disabled:no-underline"
                          >
                            {p.urlPath}
                          </button>
                          <span className="shrink-0 tabular-nums text-[#5C6158]">
                            {p.clicks}c / {p.impressions}i · pos. {p.averagePosition.toFixed(1)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Out of inventory URLs */}
          {opportunities.untrackedUrls.length > 0 && (
            <section className="rounded-2xl border border-[#E8EAE5] bg-white p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#171916]">
                  URL Search Console absentes de l’inventaire ({opportunities.untrackedUrls.length})
                </h3>
              </div>
              <ul className="divide-y divide-[#E8EAE5] rounded-xl border border-[#E8EAE5]">
                {opportunities.untrackedUrls.map((u) => (
                  <li key={u.canonicalUrl} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[#171916]">
                      <ExternalLink className="h-3.5 w-3.5 text-[#9A9E96]" />
                      {u.urlPath}
                    </span>
                    <span className="tabular-nums text-[#5C6158]">
                      {u.clicks} clics · {u.impressions} imp. · pos. {u.averagePosition.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <GscPageDetailDrawer
        pageId={drawerPageId}
        windowDays={windowDays}
        onClose={() => setDrawerPageId(null)}
        onAssignedChanged={() => void loadAll()}
        onOpenArticle={onOpenArticle}
      />
    </div>
  );
};
