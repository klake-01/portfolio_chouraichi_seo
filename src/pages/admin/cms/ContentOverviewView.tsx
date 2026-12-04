import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw, ArrowRight, FileJson, AlertCircle, PenLine } from 'lucide-react';
import { CmsOverviewPayload } from './types';
import { formatArticleStatusLabel } from '../../../utils/articleUtils';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_ICON,
  BTN_GHOST,
  CreationSource
} from './components/ArticleCreationDialog';

export interface ContentOverviewViewProps {
  onNavigateTab: (
    tab:
      | 'cms-overview'
      | 'cms-articles'
      | 'cms-keywords'
      | 'cms-gsc'
      | 'cms-seo-audits'
      | 'cms-internal-links'
      | 'cms-media'
      | 'cms-templates'
      | 'settings'
  ) => void;
  onOpenNewArticleModal: (source?: CreationSource) => void;
  /** Opens a specific article directly in the editor workspace. */
  onOpenArticle?: (articleId: string) => void;
}

const relativeTime = (iso: string): string => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 30) return `il y a ${d} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

const scoreTone = (score: number): string => {
  if (score >= 85) return 'text-[#276A3C]';
  if (score >= 70) return 'text-[#4F7F2E]';
  if (score >= 40) return 'text-amber-700';
  return 'text-red-700';
};

const plural = (n: number, singular: string, pluralForm: string) => (n > 1 ? pluralForm : singular);

export const ContentOverviewView: React.FC<ContentOverviewViewProps> = ({
  onNavigateTab,
  onOpenNewArticleModal,
  onOpenArticle
}) => {
  const [overview, setOverview] = useState<CmsOverviewPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);

  const loadOverview = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/admin/cms/overview', { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success) {
        setOverview(data.data);
        setLoadedAt(new Date());
      } else {
        setErrorMsg(data?.error?.message || 'Impossible de charger la vue éditoriale.');
      }
    } catch {
      setErrorMsg('Le serveur ne répond pas. Vérifiez que le backend est démarré puis réessayez.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const openArticle = (id: string) => {
    if (onOpenArticle) onOpenArticle(id);
    else onNavigateTab('cms-articles');
  };

  /* ------------------------------ Header ------------------------------ */
  const header = (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold text-[#171916] font-display">Pilotage éditorial</h2>
        <p className="text-sm text-[#525650] mt-1">
          {loadedAt
            ? `Données du blog FR/EN · mises à jour à ${loadedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
            : 'Données du blog FR/EN'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={loadOverview}
          disabled={isLoading}
          aria-label="Actualiser les données"
          title="Actualiser"
          className={`${BTN_ICON} border border-[#E8EAE5] bg-white`}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#276A3C]' : ''}`} />
        </button>
        <button
          type="button"
          data-testid="cms-overview-import-json-btn"
          onClick={() => onOpenNewArticleModal('json')}
          className={BTN_SECONDARY}
        >
          <FileJson className="w-4 h-4 text-[#525650]" />
          <span>Importer JSON</span>
        </button>
        <button
          type="button"
          data-testid="cms-overview-new-article-btn"
          onClick={() => onOpenNewArticleModal('blank')}
          className={BTN_PRIMARY}
        >
          <Plus className="w-4 h-4" />
          <span>Nouvel article</span>
        </button>
      </div>
    </div>
  );

  if (isLoading && !overview) {
    return (
      <div className="space-y-6" data-testid="cms-overview-loading">
        {header}
        <div className="h-[132px] rounded-2xl bg-white border border-[#E8EAE5] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 h-72 rounded-2xl bg-white border border-[#E8EAE5] animate-pulse" />
          <div className="lg:col-span-2 h-72 rounded-2xl bg-white border border-[#E8EAE5] animate-pulse" />
        </div>
      </div>
    );
  }

  if (errorMsg && !overview) {
    return (
      <div className="space-y-6">
        {header}
        <div role="alert" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-red-200 p-5">
          <p className="flex items-start gap-2 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </p>
          <button type="button" onClick={loadOverview} className={BTN_SECONDARY}>
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const m = overview!.metrics;
  const bands = overview!.seoHealthBands;
  const recent = overview!.recentArticles;
  const totalForBands = Math.max(m.totalArticles, 1);
  const pairedPct = m.totalTranslationGroups > 0 ? Math.round((m.fullyPairedBilingualGroups / m.totalTranslationGroups) * 100) : 0;

  const kpis = [
    {
      label: 'Articles actifs',
      value: m.totalArticles,
      testId: 'cms-kpi-total',
      detail: `${m.publishedCount} ${plural(m.publishedCount, 'publié', 'publiés')} · ${m.draftCount} ${plural(m.draftCount, 'brouillon', 'brouillons')}`
    },
    {
      label: 'Score SEO moyen',
      value: m.averageSeoScore,
      suffix: '/100',
      valueClass: m.totalArticles > 0 ? scoreTone(m.averageSeoScore) : undefined,
      detail:
        m.needsOptimizationCount > 0
          ? `${m.needsOptimizationCount} ${plural(m.needsOptimizationCount, 'article', 'articles')} sous 75`
          : 'Tous les articles au-dessus de 75'
    },
    {
      label: 'En revue',
      value: m.awaitingReviewCount,
      detail: `${m.scheduledCount} ${plural(m.scheduledCount, 'planifié', 'planifiés')} · ${m.recentlyUpdatedCount} modifiés sur 7 j`
    },
    {
      label: 'Pages du site',
      value: m.sitePagesCount,
      testId: 'cms-kpi-site-pages',
      detail: 'Pages de service et articles publiés'
    }
  ];

  return (
    <div className="space-y-6" data-testid="cms-overview-root">
      {header}

      {errorMsg && (
        <p role="status" className="text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {errorMsg}
        </p>
      )}

      {/* KPI strip: one surface, four readings */}
      <section
        aria-label="Indicateurs clés"
        className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E8EAE5] rounded-2xl border border-[#E8EAE5] overflow-hidden"
      >
        {kpis.map((k) => (
          <div key={k.label} className="bg-white p-4 sm:p-5 min-w-0">
            <p className="text-[13px] text-[#525650]">{k.label}</p>
            <p className="mt-2 flex items-baseline gap-1">
              <span
                data-testid={k.testId}
                className={`text-3xl font-semibold tabular-nums tracking-tight ${k.valueClass || 'text-[#171916]'}`}
              >
                {k.value}
              </span>
              {k.suffix && <span className="text-sm text-[#60655C] tabular-nums">{k.suffix}</span>}
            </p>
            <p className="mt-1.5 text-xs text-[#60655C] leading-snug">{k.detail}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent work — the primary task: get back to writing */}
        <section className="lg:col-span-3 bg-white rounded-2xl border border-[#E8EAE5]" aria-labelledby="recent-heading">
          <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
            <h3 id="recent-heading" className="text-base font-semibold text-[#171916] font-display">
              Reprendre l'écriture
            </h3>
            <button type="button" onClick={() => onNavigateTab('cms-articles')} className={`${BTN_GHOST} h-9 sm:h-9 -mr-2`}>
              Tous les articles
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="mx-5 mb-5 px-5 py-8 rounded-xl bg-[#FAFAF8] text-center">
              <p className="text-sm font-medium text-[#171916]">Aucun article pour l'instant</p>
              <p className="text-sm text-[#525650] mt-1 max-w-sm mx-auto">
                Créez un article pilier, ou importez un modèle JSON déjà rédigé : le contenu et les mots-clés seront repris.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => onOpenNewArticleModal('json')} className={BTN_SECONDARY}>
                  <FileJson className="w-4 h-4 text-[#525650]" />
                  Importer JSON
                </button>
                <button type="button" onClick={() => onOpenNewArticleModal('blank')} className={BTN_PRIMARY}>
                  <Plus className="w-4 h-4" />
                  Nouvel article
                </button>
              </div>
            </div>
          ) : (
            <ul className="pb-2">
              {recent.map((art) => {
                const st = formatArticleStatusLabel(art.status);
                return (
                  <li key={art.id}>
                    <button
                      type="button"
                      data-testid="cms-overview-open-article"
                      onClick={() => openArticle(art.id)}
                      className="group w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-[#FAFAF8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-[#F4FAF0]"
                    >
                      <span className="w-8 shrink-0 text-[11px] font-semibold uppercase text-[#525650] tabular-nums">
                        {art.language}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-[#171916] truncate">{art.title}</span>
                        <span className="block text-xs text-[#60655C] truncate mt-0.5">
                          {relativeTime(art.updatedAt)} · {art.wordCount} mots
                          {art.category ? ` · ${art.category.name}` : ''}
                        </span>
                      </span>
                      <span className={`hidden sm:inline text-sm font-semibold tabular-nums ${scoreTone(art.technicalSeoScore)}`} title="Score SEO technique">
                        {art.technicalSeoScore}
                      </span>
                      <span className={`shrink-0 px-2 py-0.5 text-[11px] font-semibold rounded-full ${st.badgeClass}`}>
                        {st.label}
                      </span>
                      <PenLine className="w-4 h-4 shrink-0 text-[#6E736B] group-hover:text-[#276A3C] transition-colors" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Health + coverage */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-[#E8EAE5] p-5 space-y-6" aria-labelledby="health-heading">
          <div>
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <h3 id="health-heading" className="text-base font-semibold text-[#171916] font-display">
                Santé SEO
              </h3>
              <button type="button" onClick={() => onNavigateTab('cms-seo-audits')} className="text-xs font-medium text-[#276A3C] hover:underline underline-offset-2 cursor-pointer">
                Audits
              </button>
            </div>

            {/* Single stacked bar + legend */}
            <div className="flex h-2 w-full rounded-full overflow-hidden bg-[#F1F2EE]" aria-hidden="true">
              {[
                { count: bands.excellent, color: 'bg-[#276A3C]' },
                { count: bands.good, color: 'bg-[#92CC64]' },
                { count: bands.needsWork, color: 'bg-amber-500' },
                { count: bands.critical, color: 'bg-red-500' }
              ].map((b, i) =>
                b.count > 0 ? <span key={i} className={b.color} style={{ width: `${(b.count / totalForBands) * 100}%` }} /> : null
              )}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {[
                { label: 'Optimal', range: '85+', count: bands.excellent, dot: 'bg-[#276A3C]' },
                { label: 'Solide', range: '70–84', count: bands.good, dot: 'bg-[#92CC64]' },
                { label: 'À optimiser', range: '40–69', count: bands.needsWork, dot: 'bg-amber-500' },
                { label: 'Critique', range: '< 40', count: bands.critical, dot: 'bg-red-500' }
              ].map((b) => (
                <div key={b.label} className="flex items-center justify-between gap-2 min-w-0">
                  <dt className="flex items-center gap-2 min-w-0 text-[#525650]">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${b.dot}`} />
                    <span className="truncate">{b.label}</span>
                    <span className="text-xs text-[#6E736B] tabular-nums">{b.range}</span>
                  </dt>
                  <dd className="font-semibold text-[#171916] tabular-nums">{b.count}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pt-5 border-t border-[#E8EAE5]">
            <h3 className="text-base font-semibold text-[#171916] font-display mb-3">Couverture</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#525650]">Paires FR / EN complètes</dt>
                <dd className="font-semibold text-[#171916] tabular-nums">
                  {m.fullyPairedBilingualGroups} / {m.totalTranslationGroups}
                  <span className="ml-1.5 text-xs font-normal text-[#60655C]">{pairedPct} %</span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#525650]">Mots-clés suivis</dt>
                <dd>
                  <button type="button" onClick={() => onNavigateTab('cms-keywords')} className="font-semibold text-[#171916] tabular-nums hover:text-[#276A3C] cursor-pointer">
                    {m.keywordsCount}
                  </button>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#525650]" title="À valider dans l’onglet IA de chaque article">Suggestions IA à valider</dt>
                <dd className="font-semibold text-[#171916] tabular-nums">{m.pendingSuggestionsCount}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#525650]">Catégories</dt>
                <dd className="font-semibold text-[#171916] tabular-nums">{m.categoriesCount}</dd>
              </div>
              <div className="pt-2.5 border-t border-[#EEF0EB] flex items-center justify-between gap-3">
                <dt className="text-[#525650]">
                  Search Console {overview?.gscSummary?.connected && overview.gscSummary.propertyUri ? `(${overview.gscSummary.propertyUri})` : ''}
                </dt>
                <dd>
                  {overview?.gscSummary?.connected ? (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('cms-gsc')}
                      className="font-semibold text-[#276A3C] tabular-nums hover:underline cursor-pointer"
                    >
                      {overview.gscSummary.clicks.toLocaleString('fr-FR')} clics · {overview.gscSummary.impressions.toLocaleString('fr-FR')} imp.
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('cms-gsc')}
                      className="text-xs font-medium text-[#276A3C] hover:underline cursor-pointer"
                    >
                      Connecter GSC
                    </button>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
};
