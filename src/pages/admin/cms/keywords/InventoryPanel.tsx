import React, { useMemo, useState } from 'react';
import { ChevronDown, Download, ExternalLink, Search, PenLine, Check, Minus, Globe } from 'lucide-react';
import { InventoryPage, PAGE_TYPE_LABEL, ROLE_LABEL, fmtInt, gscText } from './insights';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-1';
const TYPE_ORDER = ['HOME', 'MOTHER_HUB', 'CHILD_SILO', 'BLOG_ARTICLE', 'CONVERSION', 'LEGAL'];

interface InventoryPanelProps {
  pages: InventoryPage[];
  gscConnected: boolean;
  topQueriesByPage?: Record<
    string,
    Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>
  >;
  onInspectPage?: (pageId: string) => void;
  onOpenArticle: (articleId: string) => void;
}

const csvCell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  pages,
  gscConnected,
  topQueriesByPage,
  onInspectPage,
  onOpenArticle
}) => {
  const [type, setType] = useState<string>('ALL');
  const [lang, setLang] = useState<'ALL' | 'fr' | 'en'>('ALL');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const typeCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of pages) if (lang === 'ALL' || p.language === lang) c[p.pageType] = (c[p.pageType] || 0) + 1;
    return c;
  }, [pages, lang]);
  const types = [...TYPE_ORDER.filter((t) => typeCounts[t]), ...Object.keys(typeCounts).filter((t) => !TYPE_ORDER.includes(t))];

  const visible = pages.filter((p) => {
    if (lang !== 'ALL' && p.language !== lang) return false;
    if (type !== 'ALL' && p.pageType !== type) return false;
    const needle = q.trim().toLowerCase();
    if (needle && !`${p.urlPath} ${p.title} ${p.primaryKeyword || ''} ${p.topicCluster || ''}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  const exportCsv = () => {
    const head = ['url', 'langue', 'type', 'silo', 'titre', 'h1', 'mot_cle_principal', 'suivi', 'volume', 'kd', 'liens_entrants', 'liens_sortants', 'indexable', 'http', 'gsc_clics', 'gsc_impressions', 'gsc_position'];
    const rows = visible.map((p) => [
      p.urlPath, p.language, p.pageType, p.topicCluster, p.title, p.h1, p.primaryKeyword, p.trackedKeyword ? 'oui' : 'non',
      p.trackedKeyword?.searchVolume ?? '', p.trackedKeyword?.keywordDifficulty ?? '', p.incoming.length, p.outgoing.length,
      p.isIndexable ? 'oui' : 'non', p.httpStatus, p.gsc?.clicks ?? '', p.gsc?.impressions ?? '', p.gsc?.position ?? ''
    ]);
    const csv = [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventaire-pages.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const detail = (p: InventoryPage) => (
    <div className="grid gap-4 md:grid-cols-3 text-[13px] py-4">
      <dl className="space-y-1.5 min-w-0">
        <div>
          <dt className="text-[11px] text-[#60655C]">Titre</dt>
          <dd className="text-[#171916] [overflow-wrap:anywhere]">{p.title}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#60655C]">H1</dt>
          <dd className="text-[#171916] [overflow-wrap:anywhere]">{p.h1 || <span className="text-[#6E736B]">Non renseigné</span>}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#60655C]">Canonique</dt>
          <dd className="font-mono text-[11px] text-[#525650] [overflow-wrap:anywhere]">{p.canonicalUrl}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#60655C]">Origine · HTTP</dt>
          <dd className="text-[#525650]">
            {p.origin === 'CMS' ? 'CMS' : 'Inventaire importé'} · {p.httpStatus}
            {p.lastCrawledAt ? ` · exploré le ${new Date(p.lastCrawledAt).toLocaleDateString('fr-FR')}` : ''}
          </dd>
        </div>
      </dl>
      <div className="min-w-0">
        <p className="text-[11px] text-[#60655C] mb-1">Mots-clés ciblés</p>
        {p.keywords.length ? (
          <ul className="space-y-0.5">
            {p.keywords.map((k) => (
              <li key={k.keywordId} className="flex gap-2">
                <span className={`shrink-0 w-20 text-[11px] ${k.targetType === 'PRIMARY' ? 'text-[#276A3C] font-semibold' : 'text-[#6E736B]'}`}>{ROLE_LABEL[k.targetType]}</span>
                <span className="text-[#171916] [overflow-wrap:anywhere]">{k.keywordText}</span>
              </li>
            ))}
          </ul>
        ) : p.primaryKeyword ? (
          <p className="text-[#171916]">
            {p.primaryKeyword} <span className="text-[#60655C]">{p.trackedKeyword ? '· suivi dans le coffre' : '· non suivi'}</span>
          </p>
        ) : (
          <p className="text-[#6E736B]">Aucun</p>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        <div>
          <p className="text-[11px] text-[#60655C] mb-1">Liens entrants depuis le blog ({p.incoming.length})</p>
          {p.incoming.length ? (
            <ul className="space-y-0.5">
              {p.incoming.map((l, i) => (
                <li key={i} className="[overflow-wrap:anywhere]">
                  <span className="font-mono text-[11px] text-[#525650]">{l.fromPath}</span> <span className="text-[#60655C]">« {l.anchorText} »</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#6E736B]">Aucun</p>
          )}
        </div>
        {p.outgoing.length > 0 && (
          <div>
            <p className="text-[11px] text-[#60655C] mb-1">Liens sortants ({p.outgoing.length})</p>
            <ul className="space-y-0.5">
              {p.outgoing.map((l, i) => (
                <li key={i} className="[overflow-wrap:anywhere]">
                  <span className="font-mono text-[11px] text-[#525650]">{l.toPath}</span> <span className="text-[#60655C]">« {l.anchorText} »</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          <a href={p.urlPath} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E8EAE5] bg-white text-[13px] font-medium text-[#171916] hover:bg-[#F7F8F5] ${FOCUS}`}>
            <ExternalLink className="w-3.5 h-3.5" /> Voir la page
          </a>
          {p.articleId && (
            <button type="button" onClick={() => onOpenArticle(p.articleId!)} className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E8EAE5] bg-white text-[13px] font-medium text-[#171916] hover:bg-[#F7F8F5] cursor-pointer ${FOCUS}`}>
              <PenLine className="w-3.5 h-3.5" /> Éditer l’article
            </button>
          )}
          {onInspectPage && (
            <button
              type="button"
              onClick={() => onInspectPage(p.id)}
              data-testid={`inventory-inspect-gsc-${p.id}`}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#C8E5B4] bg-[#F4FAF0] text-[13px] font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}
            >
              <Globe className="w-3.5 h-3.5" /> Search Console & requêtes
            </button>
          )}
        </div>
        {topQueriesByPage && (topQueriesByPage[p.id]?.length ?? 0) > 0 && (
          <div className="pt-1">
            <p className="text-[11px] text-[#60655C] mb-1">Principales requêtes Google observées</p>
            <ul className="space-y-0.5 text-xs">
              {topQueriesByPage[p.id].slice(0, 4).map((q) => (
                <li key={q.query} className="flex items-center justify-between gap-2 text-[#171916]">
                  <span className="truncate">{q.query}</span>
                  <span className="shrink-0 tabular-nums text-[#60655C]">
                    {q.clicks}c · {q.impressions}i · pos. {q.position.toFixed(1)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-3" data-testid="inventory-panel">
      <div className="flex flex-col lg:flex-row lg:items-center gap-2">
        <div role="group" aria-label="Type de page" className="flex flex-wrap gap-1.5">
          {['ALL', ...types].map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-[13px] transition-colors cursor-pointer ${FOCUS} ${
                type === t ? 'border-[#171916] bg-[#171916] text-white' : 'border-[#E8EAE5] bg-white text-[#383D36] hover:border-[#D5D8D0]'
              }`}
            >
              {t === 'ALL' ? 'Toutes' : PAGE_TYPE_LABEL[t] || t}
              <span className={`tabular-nums text-xs ${type === t ? 'text-white/70' : 'text-[#6E736B]'}`}>
                {t === 'ALL' ? Object.values(typeCounts).reduce((a, b) => a + b, 0) : typeCounts[t]}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          <div className="relative flex-1 lg:w-64 min-w-0">
            <Search className="w-4 h-4 text-[#6E736B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="URL, titre, mot-clé"
              aria-label="Rechercher une page"
              data-testid="inventory-search-input"
              className="w-full h-10 pl-9 pr-3 bg-white border border-[#E8EAE5] rounded-xl text-sm placeholder:text-[#6E736B] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
            />
          </div>
          <select value={lang} onChange={(e) => setLang(e.target.value as 'ALL' | 'fr' | 'en')} aria-label="Langue" className="h-10 pl-3 pr-8 bg-white border border-[#E8EAE5] rounded-xl text-sm cursor-pointer focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25">
            <option value="ALL">FR + EN</option>
            <option value="fr">FR</option>
            <option value="en">EN</option>
          </select>
          <button type="button" onClick={exportCsv} title="Exporter la vue en CSV" aria-label="Exporter la vue en CSV" className={`shrink-0 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-[#E8EAE5] bg-white text-sm font-medium text-[#171916] hover:bg-[#F7F8F5] cursor-pointer ${FOCUS}`}>
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden">
        <table className="w-full table-fixed text-sm" data-testid="inventory-table">
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-[#E8EAE5] text-xs text-[#60655C] text-left">
              <th className="py-3 pl-4 pr-3 font-medium">Page</th>
              <th className="w-32 py-3 px-3 font-medium hidden xl:table-cell">Type · silo</th>
              <th className="w-[28%] py-3 px-3 font-medium">Mot-clé principal</th>
              <th className="w-20 py-3 px-3 font-medium text-right" title="Liens entrants / sortants enregistrés par le CMS">Liens</th>
              <th className="w-20 py-3 px-3 font-medium text-center">Index</th>
              <th className="w-28 py-3 pl-3 pr-4 font-medium text-right hidden lg:table-cell" title={gscConnected ? 'Search Console, 28 derniers jours' : 'Search Console non connectée'}>
                Clics · pos.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF0EB]">
            {visible.map((p) => {
              const isOpen = openId === p.id;
              const g = gscText(p.gsc);
              return (
                <React.Fragment key={p.id}>
                  <tr data-testid={`inventory-row-${p.id}`} className="align-top hover:bg-[#FCFCFB] cursor-pointer" onClick={() => setOpenId(isOpen ? null : p.id)}>
                    <td className="py-3 pl-4 pr-3 min-w-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenId(isOpen ? null : p.id);
                        }}
                        className={`flex items-start gap-1.5 text-left w-full rounded cursor-pointer ${FOCUS}`}
                      >
                        <ChevronDown className={`w-3.5 h-3.5 mt-1 shrink-0 text-[#6E736B] transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                        <span className="min-w-0">
                          <span className="block font-mono text-[12px] text-[#171916] [overflow-wrap:anywhere]">{p.urlPath}</span>
                          <span className="block text-xs text-[#60655C] truncate">{p.title}</span>
                          <span className="md:hidden block mt-1 text-xs text-[#525650] [overflow-wrap:anywhere]">
                            {PAGE_TYPE_LABEL[p.pageType] || p.pageType}
                            {p.primaryKeyword ? ` · ${p.primaryKeyword}` : ''}
                            {!p.isIndexable ? ' · noindex' : ''}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="py-3 px-3 hidden xl:table-cell text-xs">
                      <span className="block text-[#383D36]">{PAGE_TYPE_LABEL[p.pageType] || p.pageType}</span>
                      <span className="block text-[#60655C] truncate">{p.topicCluster || '—'}</span>
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell min-w-0">
                      {p.primaryKeyword ? (
                        <>
                          <span className="block text-[13px] text-[#171916] [overflow-wrap:anywhere]">{p.primaryKeyword}</span>
                          <span className="block text-[11px] text-[#60655C] tabular-nums">
                            {p.trackedKeyword
                              ? p.trackedKeyword.searchVolume
                                ? `${fmtInt(p.trackedKeyword.searchVolume)} / mois · KD ${p.trackedKeyword.keywordDifficulty}`
                                : 'Suivi · sans volume'
                              : 'Non suivi'}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-[#6E736B]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell text-right tabular-nums text-[13px] text-[#383D36]">
                      {p.incoming.length}
                      <span className="text-[#6E736B]"> / {p.outgoing.length}</span>
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell text-center">
                      {p.isIndexable ? (
                        <Check className="w-4 h-4 inline text-[#276A3C]" aria-label="Indexable" />
                      ) : (
                        <span className="text-[11px] font-medium text-[#60655C]">noindex</span>
                      )}
                    </td>
                    <td className="py-3 pl-3 pr-4 hidden lg:table-cell text-right tabular-nums text-[13px]">
                      {g ? (
                        <span className="text-[#171916]">
                          {g.clicks} <span className="text-[#6E736B]">· {g.position}</span>
                        </span>
                      ) : (
                        <Minus className="w-3.5 h-3.5 inline text-[#C4C8C0]" aria-label="Pas de données Search Console" />
                      )}
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="bg-[#FAFAF8]">
                      <td colSpan={6} className="px-4 sm:pl-9">
                        {detail(p)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#60655C]">
                  Aucune page dans ce filtre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-[#60655C]">
        Les liens comptés sont ceux enregistrés par le CMS (articles et blocs). La navigation du site n’y figure pas.
      </p>
    </div>
  );
};
