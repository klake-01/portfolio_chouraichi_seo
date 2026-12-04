import React, { useEffect, useMemo, useRef } from 'react';
import { X, PenLine, ExternalLink, AlertTriangle, ArrowUpRight, ArrowDownRight, Link2, Unlink, Plus } from 'lucide-react';
import type { CmsKeyword, KeywordTargetType, SearchIntent } from '../types';
import { KeywordInsights, ROLE_LABEL, SEVERITY_DOT, fmtInt, gscText, PAGE_TYPE_LABEL } from './insights';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-1';
const ROLES: KeywordTargetType[] = ['PRIMARY', 'SECONDARY', 'SEMANTIC', 'SUPPORTING_QUESTION'];
const INTENT_LABEL: Record<SearchIntent, string> = {
  INFORMATIONAL: 'Informationnelle',
  COMMERCIAL: 'Commerciale',
  TRANSACTIONAL: 'Transactionnelle',
  NAVIGATIONAL: 'Navigationnelle'
};
const ascii = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();

interface KeywordProfileDrawerProps {
  keyword: CmsKeyword;
  insights: KeywordInsights | null;
  busyKey: string | null;
  onClose: () => void;
  onEdit: (kw: CmsKeyword) => void;
  onAssign: (kw: CmsKeyword) => void;
  onSetRole: (articleId: string, keywordId: string, role: KeywordTargetType, key: string) => void;
  onDetach: (articleId: string, kw: CmsKeyword, title: string) => void;
  onOpenArticle: (articleId: string) => void;
  onShowIssues: () => void;
}

/** Everything known about one keyword: metrics and their history, search performance, who targets it, and its open problems. */
export const KeywordProfileDrawer: React.FC<KeywordProfileDrawerProps> = ({
  keyword: kw,
  insights,
  busyKey,
  onClose,
  onEdit,
  onAssign,
  onSetRole,
  onDetach,
  onOpenArticle,
  onShowIssues
}) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const links = kw.articles.filter((l) => !l.article.deletedAt);
  const ownerPages = useMemo(
    () => (insights?.inventory || []).filter((p) => !p.articleId && p.primaryKeyword && p.language === kw.language && ascii(p.primaryKeyword) === ascii(kw.keywordText)),
    [insights, kw]
  );
  const issues = useMemo(() => (insights?.issues || []).filter((i) => i.keywordIds.includes(kw.id)), [insights, kw.id]);
  const gsc = gscText(insights?.gsc.byQuery[ascii(kw.keywordText)]);
  const observedPages = insights?.gsc.byQueryPages?.[ascii(kw.keywordText)] ?? [];
  const history = kw.metrics;
  const prev = history[1];
  const delta = prev ? kw.searchVolume - prev.searchVolume : 0;
  const maxVol = Math.max(1, ...history.map((m) => m.searchVolume));

  const stat = (label: string, value: React.ReactNode, sub?: React.ReactNode) => (
    <div className="bg-[#FAFAF8] px-3 py-2.5 min-w-0">
      <dt className="text-[11px] text-[#60655C]">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums text-[#171916]">{value}</dd>
      {sub && <dd className="text-[11px] text-[#60655C]">{sub}</dd>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#171916]/30" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Profil du mot-clé ${kw.keywordText}`}
        data-testid="keyword-profile-drawer"
        className="w-full sm:max-w-[520px] h-full overflow-y-auto bg-white shadow-[-12px_0_40px_rgba(23,25,22,0.14)]"
      >
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#EEF0EB] px-5 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-[#171916] font-display leading-snug [overflow-wrap:anywhere]" lang={kw.language}>
                {kw.keywordText}
              </h3>
              <p className="mt-1 text-xs text-[#60655C]">
                <span className="font-semibold text-[#525650]">{kw.language.toUpperCase()}</span> · {kw.country} · intention {INTENT_LABEL[kw.searchIntent].toLowerCase()} · source {kw.source}
              </p>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Fermer le profil" className={`-mr-2 -mt-1 inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#60655C] hover:bg-[#F1F2EE] hover:text-[#171916] cursor-pointer ${FOCUS}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => onEdit(kw)} data-testid="keyword-profile-edit-btn" className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E8EAE5] text-[13px] font-medium text-[#171916] hover:bg-[#F7F8F5] cursor-pointer ${FOCUS}`}>
              <PenLine className="w-3.5 h-3.5" /> Modifier ou ajouter un relevé
            </button>
            <button type="button" onClick={() => onAssign(kw)} className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}>
              <Plus className="w-3.5 h-3.5" /> Assigner à un article
            </button>
          </div>
        </header>

        <div className="px-5 py-5 space-y-7">
          {/* Market data */}
          <section aria-label="Données de marché">
            <h4 className="text-sm font-semibold text-[#171916] mb-2">Données de marché</h4>
            <dl className="grid grid-cols-3 gap-px rounded-xl overflow-hidden border border-[#EEF0EB] bg-[#EEF0EB] text-[13px]">
              {stat(
                'Volume / mois',
                kw.searchVolume ? fmtInt(kw.searchVolume) : <span className="font-normal text-[#6E736B]">—</span>,
                delta !== 0 ? (
                  <span className={`inline-flex items-center ${delta > 0 ? 'text-[#276A3C]' : 'text-red-700'}`}>
                    {delta > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {fmtInt(Math.abs(delta))} vs relevé précédent
                  </span>
                ) : undefined
              )}
              {stat('Difficulté', kw.keywordDifficulty || <span className="font-normal text-[#6E736B]">—</span>)}
              {stat('CPC', kw.cpcUsd != null ? `${kw.cpcUsd.toFixed(2)} $` : <span className="font-normal text-[#6E736B]">—</span>)}
            </dl>
            {!kw.searchVolume && !kw.keywordDifficulty && (
              <p className="mt-2 text-xs text-amber-800">Aucune donnée de volume : importez un export Semrush, Ahrefs ou Keyword Planner pour prioriser ce mot-clé.</p>
            )}
          </section>

          {/* Search Console */}
          <section aria-label="Search Console">
            <h4 className="text-sm font-semibold text-[#171916] mb-2">Search Console · 28 jours</h4>
            {gsc ? (
              <div className="space-y-2.5">
                <dl className="grid grid-cols-3 gap-px rounded-xl overflow-hidden border border-[#EEF0EB] bg-[#EEF0EB] text-[13px]" data-testid="keyword-profile-gsc">
                  {stat('Clics', gsc.clicks)}
                  {stat('Impressions', gsc.impressions)}
                  {stat('Position moy.', gsc.position)}
                </dl>
                {observedPages.length > 0 && (
                  <ul className="rounded-xl border border-[#EEF0EB] bg-[#FAFAF8] divide-y divide-[#EEF0EB] text-xs">
                    {observedPages.slice(0, 4).map((op) => {
                      let urlPath = op.canonicalUrl;
                      try {
                        urlPath = new URL(op.canonicalUrl).pathname || '/';
                      } catch {
                        // keep raw
                      }
                      return (
                        <li key={op.canonicalUrl} className="flex items-center justify-between gap-2 px-3 py-1.5">
                          <span className="font-mono text-[#171916] truncate">{urlPath}</span>
                          <span className="shrink-0 tabular-nums text-[#60655C]">
                            {op.clicks}c · {op.impressions}i · pos. {op.position.toFixed(1)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : (
              <p className="text-[13px] text-[#60655C]" data-testid="keyword-profile-gsc-empty">
                {insights?.gsc.connected ? 'Aucune impression sur cette requête pour le moment.' : 'Search Console non connectée : clics, impressions et position apparaîtront ici.'}
              </p>
            )}
          </section>

          {/* Targeting */}
          <section aria-label="Ciblage">
            <h4 className="text-sm font-semibold text-[#171916] mb-2">Qui cible ce mot-clé</h4>
            <ul className="rounded-xl border border-[#EEF0EB] divide-y divide-[#EEF0EB]">
              {ownerPages.map((p) => (
                <li key={p.id} className="flex items-start gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#171916]">Page de service propriétaire</p>
                    <a href={p.urlPath} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-[#525650] underline decoration-[#C8E5B4] underline-offset-2 [overflow-wrap:anywhere]">
                      {p.urlPath}
                    </a>
                    <p className="text-[11px] text-[#60655C]">{PAGE_TYPE_LABEL[p.pageType] || p.pageType} · les articles doivent l’utiliser en secondaire et renvoyer vers cette page</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 mt-1 text-[#6E736B] shrink-0" aria-hidden="true" />
                </li>
              ))}
              {links.map((l) => (
                <li key={l.id} className="flex items-center gap-2 px-3 py-2">
                  <button type="button" onClick={() => onOpenArticle(l.articleId)} className={`min-w-0 flex-1 text-left rounded cursor-pointer ${FOCUS}`}>
                    <span className="block text-[13px] text-[#171916] hover:text-[#276A3C] [overflow-wrap:anywhere]">{l.article.title}</span>
                    <span className="block text-[11px] text-[#60655C]">
                      Article {l.article.language.toUpperCase()} · {l.article.status === 'PUBLISHED' ? 'publié' : l.article.status.toLowerCase()}
                    </span>
                  </button>
                  <select
                    aria-label={`Rôle dans « ${l.article.title} »`}
                    value={l.targetType}
                    disabled={busyKey !== null}
                    onChange={(e) => onSetRole(l.articleId, kw.id, e.target.value as KeywordTargetType, `profile:${l.articleId}`)}
                    className={`shrink-0 w-32 h-9 pl-2 pr-6 rounded-lg border text-[12px] cursor-pointer ${FOCUS} ${
                      l.targetType === 'PRIMARY' ? 'border-[#C8E5B4] bg-[#F4FAF0] text-[#276A3C] font-medium' : 'border-[#E8EAE5] bg-white text-[#383D36]'
                    }`}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABEL[r]}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => onDetach(l.articleId, kw, l.article.title)} disabled={busyKey !== null} aria-label={`Détacher de « ${l.article.title} »`} className={`shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#6E736B] hover:text-red-700 hover:bg-red-50 cursor-pointer ${FOCUS}`}>
                    <Unlink className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
              {ownerPages.length === 0 && links.length === 0 && (
                <li className="px-3 py-3 text-[13px] text-[#60655C] flex items-center gap-2">
                  <Link2 className="w-3.5 h-3.5" /> Aucune page ni article ne cible ce mot-clé.
                </li>
              )}
            </ul>
          </section>

          {/* Problems */}
          <section aria-label="Problèmes">
            <h4 className="text-sm font-semibold text-[#171916] mb-2">Problèmes liés</h4>
            {issues.length ? (
              <ul className="space-y-2">
                {issues.map((i) => (
                  <li key={i.id} className="flex items-start gap-2 text-[13px] text-[#171916]">
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${SEVERITY_DOT[i.severity]}`} aria-hidden="true" />
                    <span className="[overflow-wrap:anywhere]">{i.title}</span>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={onShowIssues} className={`inline-flex items-center gap-1.5 mt-1 text-[13px] font-medium text-[#276A3C] hover:underline underline-offset-2 rounded cursor-pointer ${FOCUS}`}>
                    <AlertTriangle className="w-3.5 h-3.5" /> Voir l’analyse et les correctifs
                  </button>
                </li>
              </ul>
            ) : (
              <p className="text-[13px] text-[#276A3C]">Aucun problème sur ce mot-clé.</p>
            )}
          </section>

          {/* History */}
          <section aria-label="Historique des relevés">
            <h4 className="text-sm font-semibold text-[#171916] mb-2">Historique des relevés ({history.length})</h4>
            <table className="w-full text-[13px] tabular-nums">
              <thead>
                <tr className="text-[11px] text-[#60655C] text-left">
                  <th className="pb-1.5 font-medium">Date</th>
                  <th className="pb-1.5 font-medium">Volume</th>
                  <th className="pb-1.5 font-medium text-right">KD</th>
                  <th className="pb-1.5 font-medium text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F2EE]">
                {history.map((m) => (
                  <tr key={m.id}>
                    <td className="py-1.5 whitespace-nowrap text-[#383D36]">{new Date(m.recordedAt).toLocaleDateString('fr-FR')}</td>
                    <td className="py-1.5">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-[#171916]">{fmtInt(m.searchVolume)}</span>
                        <span className="h-1 w-20 rounded-full bg-[#EEF0EB] overflow-hidden" aria-hidden="true">
                          <span className="block h-full bg-[#92CC64]" style={{ width: `${(m.searchVolume / maxVol) * 100}%` }} />
                        </span>
                      </span>
                    </td>
                    <td className="py-1.5 text-right text-[#383D36]">{m.keywordDifficulty}</td>
                    <td className="py-1.5 text-right text-[#60655C] whitespace-nowrap">{m.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {kw.notes && (
            <section aria-label="Note">
              <h4 className="text-sm font-semibold text-[#171916] mb-1">Note</h4>
              <p className="text-[13px] text-[#383D36] whitespace-pre-line">{kw.notes}</p>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
};
