import React, { useMemo, useState } from 'react';
import { ChevronDown, ExternalLink, PenLine, Plus, Unlink, Search, AlertTriangle, Check, Link2 } from 'lucide-react';
import type { CmsKeyword, KeywordTargetType } from '../types';
import { KeywordCluster, ClusterMember, ROLE_LABEL, fmtInt, gscText } from './insights';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-1';
const ROLES: KeywordTargetType[] = ['PRIMARY', 'SECONDARY', 'SEMANTIC', 'SUPPORTING_QUESTION'];
const STATUS_LABEL: Record<string, string> = { PUBLISHED: 'Publié', DRAFT: 'Brouillon', SCHEDULED: 'Planifié', IN_REVIEW: 'En relecture', ARCHIVED: 'Archivé' };

const kdClass = (kd: number) => (kd === 0 ? 'text-[#6E736B]' : kd < 30 ? 'text-[#276A3C]' : kd < 60 ? 'text-amber-700' : 'text-red-700');

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

interface ClustersPanelProps {
  clusters: KeywordCluster[];
  keywords: CmsKeyword[];
  gscConnected: boolean;
  busyKey: string | null;
  onSetRole: (articleId: string, keywordId: string, role: KeywordTargetType, key: string) => void;
  onDetach: (articleId: string, keywordId: string, keywordText: string, articleTitle: string) => void;
  onOpenArticle: (articleId: string) => void;
  onAddKeyword: (articleId: string) => void;
  onEditKeyword: (keywordId: string) => void;
}

export const ClustersPanel: React.FC<ClustersPanelProps> = ({
  clusters,
  keywords,
  gscConnected,
  busyKey,
  onSetRole,
  onDetach,
  onOpenArticle,
  onAddKeyword,
  onEditKeyword
}) => {
  const [lang, setLang] = useState<'ALL' | 'fr' | 'en'>('ALL');
  const [q, setQ] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const filtered = clusters.filter(
    (c) => (lang === 'ALL' || c.language === lang) && (!q.trim() || `${c.title} ${c.members.map((m) => m.keywordText).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
  );
  const withKeywords = filtered.filter((c) => c.members.length > 0);
  const empty = filtered.filter((c) => c.members.length === 0);

  const topics = useMemo(() => {
    const map = new Map<string, KeywordCluster[]>();
    for (const c of withKeywords) {
      if (!map.has(c.topic)) map.set(c.topic, []);
      map.get(c.topic)!.push(c);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [withKeywords]);

  // Unassigned keywords with the best matching cluster, by shared words.
  const unassigned = useMemo(() => {
    return keywords
      .filter((k) => !k.articles.some((l) => !l.article.deletedAt))
      .filter((k) => lang === 'ALL' || k.language === lang)
      .map((k) => {
        const kw = new Set(words(k.keywordText));
        let best: { c: KeywordCluster; score: number } | null = null;
        for (const c of clusters) {
          if (c.language !== k.language) continue;
          const pool = new Set(words(`${c.title} ${c.members.map((m) => m.keywordText).join(' ')}`));
          const score = kw.size ? Array.from(kw).filter((w) => pool.has(w)).length / kw.size : 0;
          if (score >= 0.5 && (!best || score > best.score)) best = { c, score };
        }
        return { k, suggestion: best?.c || null };
      });
  }, [keywords, clusters, lang]);

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const memberRow = (c: KeywordCluster, m: ClusterMember) => {
    const key = `role:${c.articleId}:${m.keywordId}`;
    const g = gscText(m.gsc);
    const head = m.targetType === 'PRIMARY';
    return (
      <tr key={m.keywordId} data-testid={`cluster-member-${m.keywordId}`} className="align-middle">
        <td className="py-2 pl-4 sm:pl-5 pr-3 min-w-0">
          <button
            type="button"
            onClick={() => onEditKeyword(m.keywordId)}
            className={`text-left [overflow-wrap:anywhere] rounded cursor-pointer hover:text-[#276A3C] ${FOCUS} ${head ? 'font-semibold text-[#171916]' : 'text-[#171916]'}`}
            lang={m.language}
          >
            {m.keywordText}
          </button>
          {m.language !== c.language && <span className="ml-1.5 text-[11px] font-medium text-red-700">{m.language.toUpperCase()}</span>}
        </td>
        <td className="py-2 px-3 text-right tabular-nums text-[13px] text-[#383D36]">{m.searchVolume ? fmtInt(m.searchVolume) : <span className="text-[#6E736B]">—</span>}</td>
        <td className={`py-2 px-3 text-right tabular-nums text-[13px] hidden sm:table-cell ${kdClass(m.keywordDifficulty)}`}>{m.keywordDifficulty || '—'}</td>
        <td className="py-2 px-3 text-right tabular-nums text-[13px] hidden lg:table-cell" title={gscConnected ? undefined : 'Search Console non connectée'}>
          {g ? (
            <span className="text-[#171916]">
              {g.position} <span className="text-[#6E736B]">· {g.clicks} clics</span>
            </span>
          ) : (
            <span className="text-[#C4C8C0]">—</span>
          )}
        </td>
        <td className="py-1.5 px-3">
          <div className="relative">
            <select
              aria-label={`Rôle de « ${m.keywordText} »`}
              data-testid={`cluster-role-select-${m.keywordId}`}
              value={m.targetType}
              disabled={busyKey !== null}
              onChange={(e) => onSetRole(c.articleId, m.keywordId, e.target.value as KeywordTargetType, key)}
              className={`w-full h-9 pl-2.5 pr-7 rounded-lg border text-[13px] cursor-pointer disabled:opacity-60 ${FOCUS} ${
                head ? 'border-[#C8E5B4] bg-[#F4FAF0] text-[#276A3C] font-medium' : 'border-[#E8EAE5] bg-white text-[#383D36] hover:border-[#D5D8D0]'
              }`}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </div>
        </td>
        <td className="py-1.5 pl-1 pr-3 sm:pr-4 text-right">
          <button
            type="button"
            onClick={() => onDetach(c.articleId, m.keywordId, m.keywordText, c.title)}
            disabled={busyKey !== null}
            aria-label={`Détacher « ${m.keywordText} »`}
            title="Détacher de l’article"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#6E736B] hover:text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer ${FOCUS}`}
          >
            <Unlink className="w-3.5 h-3.5" />
          </button>
        </td>
      </tr>
    );
  };

  const clusterBlock = (c: KeywordCluster) => {
    const isCollapsed = collapsed.has(c.articleId);
    const primary = c.members.find((m) => m.targetType === 'PRIMARY');
    const g = gscText(c.gsc);
    return (
      <article key={c.articleId} data-testid={`keyword-cluster-${c.articleId}`} className="rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden">
        <header className="px-4 sm:px-5 pt-4 pb-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => toggle(c.articleId)}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? 'Déplier le cluster' : 'Replier le cluster'}
              className={`mt-0.5 -ml-1 inline-flex items-center justify-center w-7 h-7 rounded-md text-[#60655C] hover:bg-[#F1F2EE] cursor-pointer shrink-0 ${FOCUS}`}
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
            </button>
            <div className="min-w-0 flex-1">
              <h4 className="text-[15px] font-semibold text-[#171916] font-display leading-snug [overflow-wrap:anywhere]">
                {primary ? primary.keywordText : <span className="text-amber-800">Sans mot-clé principal</span>}
              </h4>
              <p className="mt-0.5 text-[13px] text-[#525650] [overflow-wrap:anywhere]">{c.title}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#60655C]">
                <span className="font-semibold text-[#525650]">{c.language.toUpperCase()}</span>
                <span aria-hidden="true">·</span>
                <span className={c.status === 'PUBLISHED' ? 'text-[#276A3C]' : ''}>{STATUS_LABEL[c.status] || c.status}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px] [overflow-wrap:anywhere]">{c.url}</span>
                {c.issueCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                      <AlertTriangle className="w-3 h-3" />
                      {c.issueCount} à corriger
                    </span>
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-0.5 shrink-0 -mr-1.5">
              <button type="button" onClick={() => onOpenArticle(c.articleId)} title="Ouvrir dans l’éditeur" aria-label="Ouvrir dans l’éditeur" className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525650] hover:bg-[#F1F2EE] cursor-pointer ${FOCUS}`}>
                <PenLine className="w-4 h-4" />
              </button>
              {c.status === 'PUBLISHED' && (
                <a href={c.url} target="_blank" rel="noreferrer" title="Voir en ligne" aria-label="Voir l’article en ligne" className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525650] hover:bg-[#F1F2EE] ${FOCUS}`}>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[#EEF0EB] bg-[#EEF0EB] text-[13px]">
            <div className="bg-[#FAFAF8] px-3 py-2">
              <dt className="text-[11px] text-[#60655C]">Mots-clés</dt>
              <dd className="font-semibold tabular-nums text-[#171916]">{c.totals.keywords}</dd>
            </div>
            <div className="bg-[#FAFAF8] px-3 py-2">
              <dt className="text-[11px] text-[#60655C]">Volume cumulé</dt>
              <dd className="font-semibold tabular-nums text-[#171916]">
                {c.totals.volume ? fmtInt(c.totals.volume) : <span className="font-normal text-[#6E736B]">Non renseigné</span>}
              </dd>
            </div>
            <div className="bg-[#FAFAF8] px-3 py-2">
              <dt className="text-[11px] text-[#60655C]">KD moyen</dt>
              <dd className="font-semibold tabular-nums text-[#171916]">{c.totals.avgKd ?? <span className="font-normal text-[#6E736B]">—</span>}</dd>
            </div>
            <div className="bg-[#FAFAF8] px-3 py-2">
              <dt className="text-[11px] text-[#60655C]">Search Console · 28 j</dt>
              <dd className="tabular-nums text-[#171916]">
                {g ? (
                  <span className="font-semibold">
                    {g.clicks} clics · pos. {g.position}
                  </span>
                ) : (
                  <span className="text-[#6E736B]">{gscConnected ? 'Pas encore de données' : 'Non connectée'}</span>
                )}
              </dd>
            </div>
          </dl>

          <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[#525650]">
            <Link2 className="w-3.5 h-3.5 text-[#6E736B]" aria-hidden="true" />
            {c.parentPage ? (
              <>
                Alimente
                <a href={c.parentPage.urlPath} target="_blank" rel="noreferrer" className="font-mono text-xs text-[#171916] underline decoration-[#C8E5B4] underline-offset-2 hover:decoration-[#276A3C] [overflow-wrap:anywhere]">
                  {c.parentPage.urlPath}
                </a>
                {c.parentPage.linked ? (
                  <span className="inline-flex items-center gap-1 text-[#276A3C]">
                    <Check className="w-3 h-3" /> lien, ancre « {c.parentPage.anchorText} »
                  </span>
                ) : (
                  <span className="text-amber-800">· aucun lien depuis l’article</span>
                )}
              </>
            ) : (
              <span className="text-[#60655C]">Aucune page de service associée à ce cluster</span>
            )}
          </p>
        </header>

        {!isCollapsed && (
          <>
            <div className="border-t border-[#EEF0EB] overflow-x-auto">
              <table className="w-full min-w-[460px] text-sm">
                <thead>
                  <tr className="text-[11px] text-[#60655C] text-left">
                    <th className="py-2 pl-4 sm:pl-5 pr-3 font-medium">Mot-clé</th>
                    <th className="w-24 py-2 px-3 font-medium text-right">Volume</th>
                    <th className="w-16 py-2 px-3 font-medium text-right hidden sm:table-cell">KD</th>
                    <th className="w-36 py-2 px-3 font-medium text-right hidden lg:table-cell">Position GSC</th>
                    <th className="w-40 py-2 px-3 font-medium">Rôle</th>
                    <th className="w-12 py-2 pr-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F2EE]">{c.members.map((m) => memberRow(c, m))}</tbody>
              </table>
            </div>
            <div className="px-4 sm:px-5 py-2.5 border-t border-[#EEF0EB]">
              <button type="button" onClick={() => onAddKeyword(c.articleId)} data-testid={`cluster-add-keyword-${c.articleId}`} className={`inline-flex items-center gap-1.5 h-9 px-2.5 -ml-2.5 rounded-lg text-[13px] font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}>
                <Plus className="w-3.5 h-3.5" /> Ajouter un mot-clé au cluster
              </button>
            </div>
          </>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6" data-testid="keyword-clusters-panel">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#6E736B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un article ou un mot-clé"
            aria-label="Rechercher un cluster"
            className={`w-full h-11 sm:h-10 pl-9 pr-3 bg-white border border-[#E8EAE5] rounded-xl text-sm placeholder:text-[#6E736B] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25`}
          />
        </div>
        <select value={lang} onChange={(e) => setLang(e.target.value as 'ALL' | 'fr' | 'en')} aria-label="Langue" className="h-11 sm:h-10 pl-3 pr-8 bg-white border border-[#E8EAE5] rounded-xl text-sm cursor-pointer focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25">
          <option value="ALL">Toutes langues</option>
          <option value="fr">Français</option>
          <option value="en">Anglais</option>
        </select>
      </div>

      {topics.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#D5D8D0] px-6 py-12 text-center">
          <p className="font-medium text-[#171916]">Aucun cluster{q || lang !== 'ALL' ? ' dans ce filtre' : ''}</p>
          <p className="mt-1 text-sm text-[#60655C]">Un cluster naît quand un article reçoit un mot-clé principal et ses mots-clés de soutien.</p>
        </div>
      )}

      {topics.map(([topic, list]) => (
        <section key={topic} aria-label={topic} className="space-y-3">
          <h3 className="flex items-baseline gap-2 text-sm font-semibold text-[#171916]">
            {topic}
            <span className="text-xs font-normal text-[#60655C] tabular-nums">
              {list.length} article{list.length > 1 ? 's' : ''} · {list.reduce((s, c) => s + c.totals.keywords, 0)} mots-clés
            </span>
          </h3>
          {list.map(clusterBlock)}
        </section>
      ))}

      {unassigned.length > 0 && (
        <section aria-label="Mots-clés non assignés" className="space-y-3">
          <h3 className="flex items-baseline gap-2 text-sm font-semibold text-[#171916]">
            Mots-clés sans article
            <span className="text-xs font-normal text-[#60655C] tabular-nums">{unassigned.length}</span>
          </h3>
          <ul className="rounded-2xl border border-[#E8EAE5] bg-white divide-y divide-[#EEF0EB]">
            {unassigned.map(({ k, suggestion }) => (
              <li key={k.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 sm:px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#171916] [overflow-wrap:anywhere]">{k.keywordText}</p>
                  <p className="text-xs text-[#60655C]">
                    {k.language.toUpperCase()} · {k.searchVolume ? `${fmtInt(k.searchVolume)} / mois` : 'volume non renseigné'}
                    {suggestion && <> · proche de « {suggestion.title.slice(0, 50)}{suggestion.title.length > 50 ? '…' : ''} »</>}
                  </p>
                </div>
                {suggestion ? (
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => onSetRole(suggestion.articleId, k.id, 'SECONDARY', `suggest:${k.id}`)}
                    className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E8EAE5] text-[13px] font-medium text-[#171916] hover:bg-[#F7F8F5] disabled:opacity-50 cursor-pointer ${FOCUS}`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Ajouter en secondaire
                  </button>
                ) : (
                  <span className="shrink-0 text-xs text-[#60655C]">Aucun cluster proche : sujet d’un nouvel article</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {empty.length > 0 && (
        <section aria-label="Articles sans cluster" className="space-y-3">
          <h3 className="flex items-baseline gap-2 text-sm font-semibold text-[#171916]">
            Articles sans mot-clé
            <span className="text-xs font-normal text-[#60655C] tabular-nums">{empty.length}</span>
          </h3>
          <ul className="rounded-2xl border border-[#E8EAE5] bg-white divide-y divide-[#EEF0EB]">
            {empty.map((c) => (
              <li key={c.articleId} data-testid={`keyword-cluster-${c.articleId}`} className="flex items-center gap-3 px-4 sm:px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#171916] [overflow-wrap:anywhere]">{c.title}</p>
                  <p className="text-xs text-[#60655C]">
                    {c.language.toUpperCase()} · {STATUS_LABEL[c.status] || c.status}
                  </p>
                </div>
                <button type="button" onClick={() => onAddKeyword(c.articleId)} data-testid={`cluster-add-keyword-${c.articleId}`} className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}>
                  <Plus className="w-3.5 h-3.5" /> Assigner
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
