import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from './ArticleCreationDialog';

interface AssignedKeywordItem {
  keywordId: string;
  keywordText: string;
  normalizedKeyword: string;
  targetType: 'PRIMARY' | 'SECONDARY' | 'SEMANTIC' | 'SUPPORTING_QUESTION';
  source: string;
  searchVolume: number;
  keywordDifficulty: number;
  searchIntent: string;
  gsc: {
    queryText: string;
    clicks: number;
    impressions: number;
    ctr: number;
    averagePosition: number;
  } | null;
}

interface ObservedQueryItem {
  queryText: string;
  normalizedQuery: string;
  clicks: number;
  impressions: number;
  ctr: number;
  averagePosition: number;
  isAssigned: boolean;
  assignedKeywordId: string | null;
  assignedTargetType: string | null;
}

interface PageDetailPayload {
  page: {
    id: string;
    urlPath: string;
    canonicalUrl: string;
    title: string;
    h1: string | null;
    pageType: string;
    language: string;
    primaryKeyword: string | null;
    articleId: string | null;
  };
  propertyUri: string | null;
  summary: {
    clicks: number;
    impressions: number;
    ctr: number;
    averagePosition: number | null;
  };
  assignedKeywords: AssignedKeywordItem[];
  observedQueries: ObservedQueryItem[];
}

export interface GscPageDetailDrawerProps {
  pageId: string | null;
  windowDays?: 7 | 28 | 90;
  onClose: () => void;
  onAssignedChanged?: () => void;
  onOpenArticle?: (articleId: string) => void;
}

const TARGET_LABEL: Record<string, string> = {
  PRIMARY: 'Principal',
  SECONDARY: 'Secondaire',
  SEMANTIC: 'Sémantique',
  SUPPORTING_QUESTION: 'Question'
};

export const GscPageDetailDrawer: React.FC<GscPageDetailDrawerProps> = ({
  pageId,
  windowDays = 28,
  onClose,
  onAssignedChanged,
  onOpenArticle
}) => {
  const [data, setData] = useState<PageDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [querySearch, setQuerySearch] = useState('');
  const [customKeyword, setCustomKeyword] = useState('');
  const [customRole, setCustomRole] = useState<'PRIMARY' | 'SECONDARY'>('SECONDARY');

  const fetchDetail = useCallback(async () => {
    if (!pageId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/cms/gsc/pages/${pageId}?windowDays=${windowDays}`, {
        credentials: 'include'
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || `Erreur ${res.status}`);
      setData(json.data as PageDetailPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger le détail de la page.');
    } finally {
      setLoading(false);
    }
  }, [pageId, windowDays]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  const handleAssign = async (opts: {
    keywordId?: string;
    keywordText?: string;
    targetType: 'PRIMARY' | 'SECONDARY';
    setAsPrimary?: boolean;
  }) => {
    if (!pageId || busyKey) return;
    const key = opts.keywordId || opts.keywordText || 'custom';
    setBusyKey(key);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/pages/${pageId}/keywords`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...opts,
          source: 'GSC'
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || `Erreur ${res.status}`);
      setCustomKeyword('');
      await fetchDetail();
      onAssignedChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’assigner le mot-clé.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemove = async (keywordId: string) => {
    if (!pageId || busyKey) return;
    setBusyKey(`del:${keywordId}`);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/pages/${pageId}/keywords/${keywordId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json?.error || `Erreur ${res.status}`);
      }
      await fetchDetail();
      onAssignedChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de retirer ce mot-clé.');
    } finally {
      setBusyKey(null);
    }
  };

  const filteredQueries = useMemo(() => {
    const list = data?.observedQueries ?? [];
    if (!querySearch.trim()) return list;
    const s = querySearch.trim().toLowerCase();
    return list.filter((q) => q.queryText.toLowerCase().includes(s));
  }, [data?.observedQueries, querySearch]);

  if (!pageId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171916]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Détail Search Console de la page"
      data-testid="gsc-page-detail-drawer"
    >
      <div className="h-full w-full max-w-2xl bg-white border-l border-[#E8EAE5] shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] bg-[#FAFAF8] px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#276A3C]">
              Search Console · Page & Requêtes
            </p>
            <h3 className="mt-0.5 truncate text-base font-semibold text-[#171916]">
              {data?.page.title || 'Chargement…'}
            </h3>
            {data?.page.urlPath && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5C6158]">
                <span className="font-mono text-[#171916]">{data.page.urlPath}</span>
                <span>·</span>
                <span>{data.page.pageType}</span>
                {data.page.articleId && onOpenArticle && (
                  <button
                    type="button"
                    onClick={() => onOpenArticle(data.page.articleId!)}
                    className="inline-flex items-center gap-1 text-[#276A3C] font-medium hover:underline cursor-pointer"
                  >
                    Ouvrir l’article
                    <ExternalLink className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#5C6158] hover:bg-[#EFECE7] hover:text-[#171916]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {error && (
            <div className="rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] px-4 py-3 text-xs text-[#B42318]">
              {error}
            </div>
          )}

          {loading && !data ? (
            <div className="flex items-center gap-2 py-10 justify-center text-sm text-[#5C6158]">
              <Loader2 className="h-4 w-4 animate-spin text-[#276A3C]" />
              Chargement des données page & requêtes…
            </div>
          ) : (
            data && (
              <>
                {/* Totaux page Search Console */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Clics page', value: data.summary.clicks.toLocaleString('fr-FR') },
                    { label: 'Impressions page', value: data.summary.impressions.toLocaleString('fr-FR') },
                    { label: 'CTR page', value: `${(data.summary.ctr * 100).toFixed(1)}%` },
                    {
                      label: 'Position moy.',
                      value: data.summary.averagePosition != null ? data.summary.averagePosition.toFixed(1) : '—'
                    }
                  ].map((m) => (
                    <div key={m.label} className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-3.5 py-2.5">
                      <p className="text-[11px] text-[#5C6158]">{m.label}</p>
                      <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#171916]">{m.value}</p>
                    </div>
                  ))}
                </div>

                {/* Mots-clés assignés à cette page */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-[#171916]">Mots-clés assignés à cette page</h4>
                      <p className="text-xs text-[#5C6158]">
                        Séparé de l’étude marché (volume/KD) : suivi des mots-clés ciblés par la page.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#EFECE7] px-2.5 py-0.5 text-xs font-medium text-[#171916]">
                      {data.assignedKeywords.length}
                    </span>
                  </div>

                  {data.assignedKeywords.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#E8EAE5] px-4 py-4 text-xs text-[#5C6158]">
                      Aucun mot-clé assigné à cette page pour l’instant. Cliquez sur « + Secondaire » ou « Principal » sur une requête ci-dessous.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E8EAE5] rounded-xl border border-[#E8EAE5] bg-white">
                      {data.assignedKeywords.map((kw) => (
                        <li key={kw.keywordId} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium text-[#171916]">{kw.keywordText}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                  kw.targetType === 'PRIMARY'
                                    ? 'bg-[#92CC64]/25 text-[#276A3C]'
                                    : 'bg-[#F7F8F5] text-[#5C6158]'
                                }`}
                              >
                                {TARGET_LABEL[kw.targetType] || kw.targetType}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#5C6158]">
                              {kw.gsc
                                ? `GSC : ${kw.gsc.clicks} clics · ${kw.gsc.impressions} imp. · pos. ${kw.gsc.averagePosition.toFixed(1)}`
                                : 'Aucune impression directe dans cette fenêtre'}
                              {kw.searchVolume > 0 ? ` · Vol. marché : ${kw.searchVolume}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {kw.targetType !== 'PRIMARY' && (
                              <button
                                type="button"
                                disabled={Boolean(busyKey)}
                                onClick={() =>
                                  handleAssign({
                                    keywordId: kw.keywordId,
                                    targetType: 'PRIMARY',
                                    setAsPrimary: true
                                  })
                                }
                                className={`${BTN_GHOST} min-h-[36px] text-xs inline-flex items-center gap-1 text-[#276A3C]`}
                              >
                                <Star className="h-3.5 w-3.5" />
                                Principal
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={Boolean(busyKey)}
                              onClick={() => handleRemove(kw.keywordId)}
                              aria-label={`Retirer ${kw.keywordText}`}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl text-[#5C6158] hover:bg-[#FFF5F5] hover:text-[#B42318]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Quick manual assignment */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!customKeyword.trim()) return;
                      void handleAssign({
                        keywordText: customKeyword.trim(),
                        targetType: customRole,
                        setAsPrimary: customRole === 'PRIMARY'
                      });
                    }}
                    className="flex flex-wrap items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={customKeyword}
                      onChange={(e) => setCustomKeyword(e.target.value)}
                      placeholder="Ajouter un mot-clé personnalisé à cette page…"
                      className="flex-1 min-w-[180px] min-h-[44px] rounded-xl border border-[#E8EAE5] px-3 text-sm text-[#171916] focus:border-[#276A3C] focus:outline-none"
                    />
                    <select
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value as 'PRIMARY' | 'SECONDARY')}
                      aria-label="Rôle du mot-clé"
                      className="min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white px-3 text-xs font-medium text-[#171916]"
                    >
                      <option value="SECONDARY">Secondaire</option>
                      <option value="PRIMARY">Principal</option>
                    </select>
                    <button
                      type="submit"
                      disabled={!customKeyword.trim() || Boolean(busyKey)}
                      className={`${BTN_SECONDARY} min-h-[44px] inline-flex items-center gap-1.5`}
                    >
                      <Plus className="h-4 w-4" />
                      Assigner
                    </button>
                  </form>
                </section>

                {/* Requêtes Google observées */}
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-[#171916]">
                        Requêtes Google observées ({data.observedQueries.length})
                      </h4>
                      <p className="text-xs text-[#5C6158]">
                        Requêtes réelles ayant déclenché des impressions ou clics vers cette URL.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9A9E96]" />
                      <input
                        type="text"
                        value={querySearch}
                        onChange={(e) => setQuerySearch(e.target.value)}
                        placeholder="Filtrer les requêtes…"
                        className="w-full min-h-[40px] rounded-xl border border-[#E8EAE5] pl-8 pr-3 text-xs text-[#171916] focus:border-[#276A3C] focus:outline-none"
                      />
                    </div>
                  </div>

                  {filteredQueries.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#E8EAE5] px-4 py-6 text-center text-xs text-[#5C6158]">
                      Aucune requête Search Console observée pour cette page sur cette fenêtre.
                    </p>
                  ) : (
                    <div className="rounded-xl border border-[#E8EAE5] overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FAFAF8] text-[#5C6158] border-b border-[#E8EAE5]">
                          <tr>
                            <th className="px-3 py-2.5 font-medium">Requête</th>
                            <th className="px-2.5 py-2.5 font-medium text-right">Clics</th>
                            <th className="px-2.5 py-2.5 font-medium text-right">Imp.</th>
                            <th className="px-2.5 py-2.5 font-medium text-right">Pos.</th>
                            <th className="px-3 py-2.5 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8EAE5] bg-white">
                          {filteredQueries.map((q) => (
                            <tr key={q.queryText} className="hover:bg-[#FAFAF8]">
                              <td className="px-3 py-2.5 font-medium text-[#171916]">{q.queryText}</td>
                              <td className="px-2.5 py-2.5 text-right tabular-nums">{q.clicks}</td>
                              <td className="px-2.5 py-2.5 text-right tabular-nums text-[#5C6158]">{q.impressions}</td>
                              <td className="px-2.5 py-2.5 text-right tabular-nums">{q.averagePosition.toFixed(1)}</td>
                              <td className="px-3 py-2.5 text-right">
                                {q.isAssigned ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#92CC64]/20 px-2 py-0.5 text-[11px] font-medium text-[#276A3C]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    {q.assignedTargetType === 'PRIMARY' ? 'Principal' : 'Assigné'}
                                  </span>
                                ) : (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={Boolean(busyKey)}
                                      onClick={() =>
                                        handleAssign({
                                          keywordText: q.queryText,
                                          targetType: 'SECONDARY',
                                          setAsPrimary: false
                                        })
                                      }
                                      data-testid={`assign-secondary-${q.normalizedQuery}`}
                                      className="min-h-[34px] rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-[11px] font-medium text-[#171916] hover:border-[#276A3C] hover:text-[#276A3C]"
                                    >
                                      + Secondaire
                                    </button>
                                    <button
                                      type="button"
                                      disabled={Boolean(busyKey)}
                                      onClick={() =>
                                        handleAssign({
                                          keywordText: q.queryText,
                                          targetType: 'PRIMARY',
                                          setAsPrimary: true
                                        })
                                      }
                                      data-testid={`assign-primary-${q.normalizedQuery}`}
                                      className={`${BTN_PRIMARY} min-h-[34px] px-2.5 py-1 text-[11px] inline-flex items-center gap-1`}
                                    >
                                      <Sparkles className="h-3 w-3" />
                                      Principal
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
