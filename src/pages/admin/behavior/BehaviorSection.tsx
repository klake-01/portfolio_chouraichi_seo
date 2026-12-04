import React, { useCallback, useEffect, useMemo, useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { ArrowRight, Check, ChevronRight, Download, Loader2, Plus, Save, Search, Trash2, X } from 'lucide-react';
import {
  DEVICE_LABEL,
  EVENT_LABEL,
  PAGE_TYPE_LABEL,
  SOURCE_LABEL,
  api,
  defaultFilters,
  fmtDate,
  fmtDuration,
  fmtNumber,
  query,
  type Filters,
  type SessionRow
} from './api';
import { Bar, CARD, Empty, ErrorBox, FilterBar, Kpi, Loading, OpenReplayButton, ReplayLink, SectionTitle, TD, TH, TrendChart } from './ui';
import { BehaviorExportModal } from './BehaviorExportModal';

export type BehaviorView = 'overview' | 'pages' | 'sessions' | 'heatmaps' | 'funnels' | 'journeys' | 'events' | 'conversions';

export const BEHAVIOR_VIEWS: Array<{ id: BehaviorView; label: string }> = [
  { id: 'overview', label: 'Vue d’ensemble' },
  { id: 'pages', label: 'Pages' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'heatmaps', label: 'Heatmaps' },
  { id: 'funnels', label: 'Funnels' },
  { id: 'journeys', label: 'Parcours' },
  { id: 'events', label: 'Événements' },
  { id: 'conversions', label: 'Conversions' }
];

/** Fetch helper re-running when its key changes. */
function useData<T>(key: string | null, path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    if (!key) return;
    setLoading(true);
    setError(null);
    try {
      setData(await api<T>(path));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    load();
  }, [load]);
  return { data, error, loading, reload: load };
}

const NO_DATA_HINT = (
  <>
    Les visites ne sont enregistrées qu’après acceptation des cookies <strong>analytiques</strong> par le visiteur (bannière de consentement).
    Les données apparaissent ici dès les premières visites consenties.
  </>
);

const pct = (v: number) => `${v.toLocaleString('fr-FR')} %`;
const pageName = (path: string, title?: string | null) => (
  <span className="block min-w-0">
    {title && <span className="block max-w-[22rem] truncate text-[13px] font-medium text-[#171916]">{title}</span>}
    <span className="block max-w-[22rem] truncate font-mono text-[11px] text-[#60655C]">{path}</span>
  </span>
);

// ============================================================ Overview

interface OverviewData {
  metrics: Record<string, number>;
  deltas: Record<string, number | null> | null;
  leads: { clientLeads: number; auditRequests: number };
  trend: Array<{ date: string; pageViews: number; sessions: number; conversions: number }>;
  topLandingPages: Array<{ path: string; title: string | null; sessions: number; conversions: number }>;
  topPages: Array<{ path: string; title: string | null; pageViews: number; engagementRate: number; conversionRate: number }>;
  sources: Array<{ source: string; sessions: number; conversions: number }>;
  conversions: Array<{ name: string; count: number; kind: string }>;
  truncated: boolean;
}

const OverviewView: React.FC<{ filters: Filters; openPage: (path: string) => void }> = ({ filters, openPage }) => {
  const { data, error, loading } = useData<OverviewData>(query(filters), `/overview?${query(filters)}`);
  if (error) return <ErrorBox message={error} />;
  if (!data || loading) return <Loading />;
  const m = data.metrics;
  const d = data.deltas || {};
  const c = filters.compare;
  return (
    <div className="space-y-4" data-testid="behavior-overview">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi label="Visiteurs uniques" value={fmtNumber(m.visitors)} delta={d.visitors} compare={c} definition="Navigateurs distincts ayant accepté les cookies analytiques sur la période." testId="kpi-visitors" />
        <Kpi label="Sessions" value={fmtNumber(m.sessions)} delta={d.sessions} compare={c} definition="Visites ; une nouvelle session commence après 30 minutes d’inactivité." testId="kpi-sessions" />
        <Kpi label="Pages vues" value={fmtNumber(m.pageViews)} delta={d.pageViews} compare={c} definition="Une par URL affichée (les rechargements de composant ne comptent pas)." />
        <Kpi label="Durée moyenne" value={fmtDuration(m.avgDurationSec)} delta={d.avgDurationSec} compare={c} definition="Temps entre le premier et le dernier événement d’une session (0 s pour une seule action)." />
        <Kpi label="Sessions engagées" value={pct(m.engagementRate)} delta={d.engagementRate} compare={c} definition="Au moins 10 s (réglable), 2 pages, une conversion ou un article lu." />
        <Kpi label="Rebond" value={pct(m.bounceRate)} delta={d.bounceRate} invert compare={c} definition="Sessions d’une seule page, non engagées. Plus bas = mieux." />
        <Kpi label="Taux de conversion" value={pct(m.conversionRate)} delta={d.conversionRate} compare={c} definition="Sessions avec une demande confirmée par le serveur ÷ sessions. Les clics WhatsApp/e-mail n’y sont pas inclus." testId="kpi-conversion" />
        <Kpi
          label="Leads (formulaires)"
          value={fmtNumber(data.leads.clientLeads + data.leads.auditRequests)}
          definition="Demandes enregistrées en base sur la période (rendez-vous + audits express), avec ou sans consentement analytique."
        />
        <Kpi label="Trafic organique" value={fmtNumber(m.organicSessions)} delta={d.organicSessions} compare={c} definition="Sessions arrivées depuis un moteur de recherche (Google, Bing…) ou avec utm_medium=organic." />
        <Kpi label="Intentions de contact" value={fmtNumber(m.intents)} delta={d.intents} compare={c} definition="Clics WhatsApp, e-mail et téléphone : signal fort mais non confirmé." />
      </div>

      {m.sessions === 0 ? (
        <Empty title="Aucune session suivie sur cette période">{NO_DATA_HINT}</Empty>
      ) : (
        <>
          <section className={`${CARD} p-5`}>
            <SectionTitle title="Tendance" hint="Pages vues et sessions par jour (UTC)" />
            <div className="mt-3">
              <TrendChart data={data.trend.map((t) => ({ date: t.date, primary: t.pageViews, secondary: t.sessions }))} primaryLabel="Pages vues" secondaryLabel="Sessions" />
            </div>
          </section>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className={`${CARD} overflow-hidden`}>
              <div className="p-5 pb-3">
                <SectionTitle title="Pages d’entrée" hint="Où commencent les sessions, et lesquelles finissent par une demande" />
              </div>
              <table className="w-full">
                <thead className="border-y border-[#EEF0EB] bg-[#FAFAF8]">
                  <tr>
                    <th className={TH}>Page</th>
                    <th className={`${TH} text-right`}>Sessions</th>
                    <th className={`${TH} text-right`}>Conversions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F2EE]">
                  {data.topLandingPages.map((p) => (
                    <tr key={p.path} className="cursor-pointer hover:bg-[#FAFAF8]" onClick={() => openPage(p.path)}>
                      <td className={TD}>{pageName(p.path, p.title)}</td>
                      <td className={`${TD} text-right tabular-nums`}>{p.sessions}</td>
                      <td className={`${TD} text-right tabular-nums`}>{p.conversions || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className="space-y-4">
              <section className={`${CARD} p-5`}>
                <SectionTitle title="Sources de trafic" />
                <ul className="mt-3 space-y-2.5">
                  {data.sources.map((s) => (
                    <li key={s.source} className="grid grid-cols-[8.5rem_minmax(0,1fr)_auto] items-center gap-3 text-[13px]">
                      <span className="truncate text-[#2A2D29]">{SOURCE_LABEL[s.source] || s.source}</span>
                      <Bar value={s.sessions} max={data.sources[0]?.sessions || 1} />
                      <span className="tabular-nums text-[#525650]">
                        {s.sessions} <span className="text-[#9A9E96]">· {s.conversions} conv.</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className={`${CARD} p-5`}>
                <SectionTitle title="Conversions et intentions" hint="Confirmées par le serveur vs simples clics de contact" />
                {data.conversions.length === 0 ? (
                  <p className="mt-3 text-[13px] text-[#60655C]">Aucune sur la période.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#F1F2EE]">
                    {data.conversions.map((x) => (
                      <li key={x.name} className="flex items-center justify-between py-2 text-[13px]">
                        <span>
                          {EVENT_LABEL[x.name] || x.name}{' '}
                          <span className={`ml-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${x.kind === 'conversion' ? 'bg-[#EEF5E8] text-[#276A3C]' : 'bg-[#F4F5F1] text-[#525650]'}`}>
                            {x.kind === 'conversion' ? 'Conversion' : 'Intention'}
                          </span>
                        </span>
                        <span className="tabular-nums font-semibold">{x.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
          {data.truncated && <p className="text-xs text-[#8A5A00]">Période très volumineuse : seuls les 250 000 premiers événements sont analysés. Réduisez la période.</p>}
        </>
      )}
    </div>
  );
};

// ============================================================ Pages

interface PageRow {
  path: string;
  title: string | null;
  pageType: string;
  cluster: string | null;
  keyword: string | null;
  indexable: boolean;
  pageViews: number;
  visitors: number;
  sessions: number;
  entries: number;
  engagementRate: number;
  ctaClicks: number;
  conversions: number;
  conversionRate: number;
  landingConversions: number;
  organicEntries: number;
  gscClicks: number | null;
  gscImpressions: number | null;
}

const PAGE_TABS: Array<[string, string]> = [
  ['', 'Toutes'],
  ['service', 'Services'],
  ['hub', 'Hubs'],
  ['blog_article', 'Articles'],
  ['pricing', 'Tarifs'],
  ['home', 'Accueil'],
  ['conversion', 'Conversion'],
  ['legal', 'Légal']
];

const PagesView: React.FC<{ filters: Filters; openPage: (path: string) => void }> = ({ filters, openPage }) => {
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [onlyTraffic, setOnlyTraffic] = useState(false);
  const qs = query({ ...filters, pageType: type });
  const { data, error, loading } = useData<{ pages: PageRow[]; gscConnected: boolean }>(qs, `/pages?${qs}`);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data?.pages || []).filter((p) => (!onlyTraffic || p.pageViews > 0) && (!needle || p.path.includes(needle) || (p.title || '').toLowerCase().includes(needle) || (p.keyword || '').toLowerCase().includes(needle)));
  }, [data, q, onlyTraffic]);
  return (
    <div className="space-y-3" data-testid="behavior-pages">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F4F5F1] p-1" role="tablist" aria-label="Type de page">
          {PAGE_TABS.map(([k, v]) => (
            <button
              key={k || 'all'}
              type="button"
              role="tab"
              aria-selected={type === k}
              onClick={() => setType(k)}
              className={`h-8 rounded-lg px-3 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${type === k ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'}`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Titre, URL, mot-clé…" aria-label="Rechercher une page" className="h-9 w-full rounded-lg border border-[#E8EAE5] bg-white pl-8 pr-2.5 text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30" />
        </div>
        <label className="flex items-center gap-2 text-xs text-[#525650]">
          <input type="checkbox" checked={onlyTraffic} onChange={(e) => setOnlyTraffic(e.target.checked)} className="h-4 w-4 accent-[#276A3C]" /> Avec trafic seulement
        </label>
      </div>
      {error ? (
        <ErrorBox message={error} />
      ) : !data || loading ? (
        <Loading />
      ) : (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="w-full min-w-[960px]">
            <thead className="border-b border-[#EEF0EB] bg-[#FAFAF8]">
              <tr>
                <th className={TH}>Page</th>
                <th className={TH}>Type</th>
                <th className={`${TH} text-right`} title="Visiteurs uniques ayant vu la page">Visiteurs</th>
                <th className={`${TH} text-right`}>Vues</th>
                <th className={`${TH} text-right`} title="Sessions où la page a été vue">Sessions</th>
                <th className={`${TH} text-right`} title="Part des sessions engagées parmi celles qui ont vu la page">Engagement</th>
                <th className={`${TH} text-right`} title="Clics sur un CTA (bloc ou hero) sur cette page">Clics CTA</th>
                <th className={`${TH} text-right`} title="Sessions ayant vu la page puis converti">Conv.</th>
                <th className={`${TH} text-right`}>Taux</th>
                {data.gscConnected && <th className={`${TH} text-right`}>Clics Google</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2EE]">
              {rows.map((p) => (
                <tr key={p.path} className="cursor-pointer hover:bg-[#FAFAF8]" onClick={() => openPage(p.path)} data-testid="behavior-page-row">
                  <td className={TD}>
                    {pageName(p.path, p.title)}
                    {p.keyword && <span className="block max-w-[22rem] truncate text-[11px] text-[#9A9E96]">Mot-clé : {p.keyword}</span>}
                  </td>
                  <td className={TD}>
                    <span className="rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[11px] text-[#525650]">{PAGE_TYPE_LABEL[p.pageType] || p.pageType}</span>
                  </td>
                  <td className={`${TD} text-right tabular-nums`}>{p.visitors || '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.pageViews || '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.sessions || '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.sessions ? pct(p.engagementRate) : '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.ctaClicks || '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.conversions || '—'}</td>
                  <td className={`${TD} text-right tabular-nums`}>{p.sessions ? pct(p.conversionRate) : '—'}</td>
                  {data.gscConnected && <td className={`${TD} text-right tabular-nums`}>{p.gscClicks ?? '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-6 text-center text-sm text-[#60655C]">Aucune page ne correspond.</p>}
          {!data.gscConnected && (
            <p className="border-t border-[#EEF0EB] px-4 py-2.5 text-[11px] text-[#60655C]">
              Impressions, positions et requêtes Google viennent de Search Console, pas d’OpenReplay : aucune donnée Search Console n’est importée pour l’instant (table gsc_performance vide).
            </p>
          )}
        </div>
      )}
    </div>
  );
};

interface PageDetailData {
  path: string;
  meta: { title: string; pageType: string; cluster: string | null; keyword: string | null } | null;
  stats: PageRow | null;
  scroll: { views: number; steps: Array<{ step: number; reached: number; rate: number }> };
  events: Array<{ name: string; count: number; topValues: Array<{ value: string; count: number }> }>;
  sources: Array<{ key: string; count: number }>;
  devices: Array<{ key: string; count: number }>;
  nextPages: Array<{ to: string; count: number }>;
  previousPages: Array<{ from: string; count: number }>;
  sessions: SessionRow[];
}

const PageDetail: React.FC<{ filters: Filters; path: string; onClose: () => void; openSession: (id: string) => void }> = ({ filters, path, onClose, openSession }) => {
  const qs = query(filters, { path });
  const { data, error } = useData<PageDetailData>(qs, `/pages/detail?${qs}`);
  return (
    <Drawer title={data?.meta?.title || path} subtitle={path} onClose={onClose} testId="behavior-page-detail">
      {error ? (
        <ErrorBox message={error} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['Vues', data.stats?.pageViews ?? 0],
              ['Entrées', data.stats?.entries ?? 0],
              ['Engagement', data.stats ? pct(data.stats.engagementRate) : '—'],
              ['Conversions', data.stats?.conversions ?? 0]
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-xl bg-[#FAFAF8] px-3 py-2">
                <p className="text-[11px] text-[#60655C]">{k}</p>
                <p className="font-display text-lg font-semibold tabular-nums">{v}</p>
              </div>
            ))}
          </div>
          <ScrollBars scroll={data.scroll} />
          <div className="grid gap-4 sm:grid-cols-2">
            <MiniList title="Arrivent depuis" items={data.previousPages.map((x) => ({ label: x.from, count: x.count }))} empty="Page d’entrée ou accès direct." />
            <MiniList title="Continuent vers" items={data.nextPages.map((x) => ({ label: x.to, count: x.count }))} empty="Sortie du site après cette page." />
            <MiniList title="Sources" items={data.sources.map((x) => ({ label: SOURCE_LABEL[x.key] || x.key, count: x.count }))} />
            <MiniList title="Appareils" items={data.devices.map((x) => ({ label: DEVICE_LABEL[x.key] || x.key, count: x.count }))} />
          </div>
          <MiniList
            title="Interactions sur la page"
            items={data.events.map((e) => ({ label: `${EVENT_LABEL[e.name] || e.name}${e.topValues[0] ? ` · ${e.topValues[0].value}` : ''}`, count: e.count }))}
            empty="Aucune interaction enregistrée."
          />
          <SessionTable sessions={data.sessions} openSession={openSession} compact />
        </div>
      )}
    </Drawer>
  );
};

const ScrollBars: React.FC<{ scroll: PageDetailData['scroll'] }> = ({ scroll }) => (
  <section>
    <p className="mb-2 text-xs font-semibold text-[#171916]">Profondeur de défilement</p>
    {scroll.views === 0 ? (
      <p className="text-[13px] text-[#60655C]">Aucune vue sur la période.</p>
    ) : (
      <ul className="space-y-2">
        {scroll.steps.map((s) => (
          <li key={s.step} className="grid grid-cols-[3rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-[13px]">
            <span className="tabular-nums text-[#525650]">{s.step} %</span>
            <Bar value={s.rate} max={100} />
            <span className="text-right tabular-nums text-[#2A2D29]">{pct(s.rate)}</span>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const MiniList: React.FC<{ title: string; items: Array<{ label: string; count: number }>; empty?: string }> = ({ title, items, empty }) => (
  <section>
    <p className="mb-1.5 text-xs font-semibold text-[#171916]">{title}</p>
    {items.length === 0 ? (
      <p className="text-[13px] text-[#60655C]">{empty || 'Aucune donnée.'}</p>
    ) : (
      <ul className="divide-y divide-[#F1F2EE] rounded-xl border border-[#EEF0EB]">
        {items.map((i) => (
          <li key={i.label} className="flex items-center justify-between gap-3 px-3 py-1.5 text-[13px]">
            <span className="min-w-0 truncate" title={i.label}>
              {i.label}
            </span>
            <span className="shrink-0 tabular-nums text-[#525650]">{i.count}</span>
          </li>
        ))}
      </ul>
    )}
  </section>
);

// ============================================================ Sessions

const SessionTable: React.FC<{ sessions: SessionRow[]; openSession: (id: string) => void; compact?: boolean }> = ({ sessions, openSession, compact }) =>
  sessions.length === 0 ? (
    <Empty title="Aucune session">{NO_DATA_HINT}</Empty>
  ) : (
    <div className={`${CARD} overflow-x-auto`}>
      <table className={`w-full ${compact ? '' : 'min-w-[960px]'}`}>
        <thead className="border-b border-[#EEF0EB] bg-[#FAFAF8]">
          <tr>
            <th className={TH}>Date</th>
            <th className={TH}>Page d’entrée</th>
            {!compact && <th className={TH}>Source</th>}
            {!compact && <th className={TH}>Appareil</th>}
            <th className={`${TH} text-right`}>Durée</th>
            <th className={`${TH} text-right`}>Pages</th>
            {!compact && <th className={`${TH} text-right`}>Événements</th>}
            <th className={TH}>Résultat</th>
            <th className={TH}>Replay</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F2EE]">
          {sessions.map((s) => (
            <tr key={s.id} className="cursor-pointer hover:bg-[#FAFAF8]" onClick={() => openSession(s.id)} data-testid="behavior-session-row">
              <td className={`${TD} tabular-nums text-[#525650]`}>{fmtDate(s.start)}</td>
              <td className={TD}>
                <span className="block max-w-[16rem] truncate font-mono text-[12px]">{s.entryPage}</span>
              </td>
              {!compact && <td className={TD}>{SOURCE_LABEL[s.source] || s.source}{s.sourceDetail ? <span className="text-[#9A9E96]"> · {s.sourceDetail}</span> : null}</td>}
              {!compact && (
                <td className={TD}>
                  {DEVICE_LABEL[s.device] || s.device} <span className="text-[#9A9E96]">· {s.browser}</span>
                </td>
              )}
              <td className={`${TD} text-right tabular-nums`}>{fmtDuration(s.durationSec)}</td>
              <td className={`${TD} text-right tabular-nums`}>{s.pageViews}</td>
              {!compact && <td className={`${TD} text-right tabular-nums`}>{s.events}</td>}
              <td className={TD}>
                {s.converted ? (
                  <span className="rounded bg-[#EEF5E8] px-1.5 py-0.5 text-[11px] font-semibold text-[#276A3C]">Conversion</span>
                ) : s.intents ? (
                  <span className="rounded bg-[#FFF6E5] px-1.5 py-0.5 text-[11px] font-semibold text-[#8A5A00]">Intention</span>
                ) : s.engaged ? (
                  <span className="text-[11px] text-[#525650]">Engagée</span>
                ) : (
                  <span className="text-[11px] text-[#9A9E96]">Rebond</span>
                )}
              </td>
              <td className={TD} onClick={(e) => e.stopPropagation()}>
                <ReplayLink url={s.replayUrl} compact />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

const SessionsView: React.FC<{ filters: Filters; openSession: (id: string) => void; openreplayUrl: string | null }> = ({ filters, openSession, openreplayUrl }) => {
  const [converted, setConverted] = useState(false);
  const [page, setPage] = useState(1);
  const qs = query(filters, { converted: converted ? '1' : undefined, page: String(page) });
  const { data, error, loading } = useData<{ total: number; page: number; pageSize: number; sessions: SessionRow[] }>(qs, `/sessions?${qs}`);
  return (
    <div className="space-y-3" data-testid="behavior-sessions">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-[#525650]">
          <input
            type="checkbox"
            checked={converted}
            onChange={(e) => {
              setConverted(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 accent-[#276A3C]"
          />
          Sessions avec conversion uniquement
        </label>
        <span className="text-xs text-[#60655C]">{data ? `${fmtNumber(data.total)} session(s)` : ''}</span>
        <span className="ml-auto">
          <OpenReplayButton base={openreplayUrl} label="Ouvrir OpenReplay" hint="Toutes les sessions enregistrées, filtres avancés" />
        </span>
      </div>
      {error ? <ErrorBox message={error} /> : !data || loading ? <Loading /> : <SessionTable sessions={data.sessions} openSession={openSession} />}
      {data && data.total > data.pageSize && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-8 rounded-lg border border-[#E8EAE5] bg-white px-3 disabled:opacity-40">
            Précédent
          </button>
          <span className="tabular-nums text-[#60655C]">
            {page} / {Math.ceil(data.total / data.pageSize)}
          </span>
          <button type="button" disabled={page * data.pageSize >= data.total} onClick={() => setPage((p) => p + 1)} className="h-8 rounded-lg border border-[#E8EAE5] bg-white px-3 disabled:opacity-40">
            Suivant
          </button>
        </div>
      )}
    </div>
  );
};

interface SessionDetailData extends SessionRow {
  timeline: Array<{ name: string; path: string; at: string; properties: Record<string, unknown> | null }>;
  lead: { id: string; fullName: string; serviceInterest: string; status: string } | null;
  audit: { id: string; targetUrl: string; status: string } | null;
}

const SessionDetail: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { data, error } = useData<SessionDetailData>(id, `/sessions/${encodeURIComponent(id)}`);
  return (
    <Drawer title="Parcours de la session" subtitle={data ? `${fmtDate(data.start)} · ${SOURCE_LABEL[data.source] || data.source} · ${DEVICE_LABEL[data.device] || data.device}` : ''} onClose={onClose} testId="behavior-session-detail">
      {error ? (
        <ErrorBox message={error} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <ReplayLink url={data.replayUrl} />
            {data.lead && <span className="rounded-lg bg-[#EEF5E8] px-2 py-1 text-xs font-semibold text-[#276A3C]">Lead : {data.lead.fullName} · {data.lead.serviceInterest}</span>}
            {data.audit && <span className="rounded-lg bg-[#EEF5E8] px-2 py-1 text-xs font-semibold text-[#276A3C]">Audit demandé : {data.audit.targetUrl}</span>}
            <span className="ml-auto text-xs tabular-nums text-[#60655C]">
              {fmtDuration(data.durationSec)} · {data.pageViews} page(s) · {data.events} événement(s)
            </span>
          </div>
          <ol className="relative space-y-0 border-l border-[#E8EAE5] pl-4">
            {data.timeline.map((t, i) => {
              const prop = t.properties && (t.properties.label ?? t.properties.form ?? t.properties.percent ?? t.properties.section ?? t.properties.host);
              const conv = t.name === 'contact_form_success' || t.name === 'audit_request_success';
              return (
                <li key={i} className="relative py-1.5">
                  <span className={`absolute -left-[21px] top-3 h-2.5 w-2.5 rounded-full border-2 border-white ${conv ? 'bg-[#276A3C]' : t.name === 'page_view' ? 'bg-[#92CC64]' : 'bg-[#D5D8D0]'}`} aria-hidden="true" />
                  <p className="text-[13px]">
                    <span className={t.name === 'page_view' ? 'font-semibold text-[#171916]' : conv ? 'font-semibold text-[#276A3C]' : 'text-[#2A2D29]'}>{EVENT_LABEL[t.name] || t.name}</span>
                    {prop !== undefined && prop !== null && <span className="text-[#60655C]"> · {String(prop)}</span>}
                    <span className="float-right tabular-nums text-[11px] text-[#9A9E96]">{new Date(t.at).toLocaleTimeString('fr-FR')}</span>
                  </p>
                  <p className="font-mono text-[11px] text-[#60655C]">{t.path}</p>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </Drawer>
  );
};

// ============================================================ Heatmaps

interface HeatmapData {
  candidates: Array<{ path: string; title: string | null; pageType: string | null; pageViews: number }>;
  openreplayUrl: string | null;
  path?: string;
  views?: number;
  scroll?: PageDetailData['scroll'];
  clickTargets?: Array<{ event: string; label: string; clicks: number; perHundredViews: number }>;
  sectionsSeen?: Array<{ section: string; views: number; rate: number }>;
  devices?: Array<{ key: string; count: number }>;
}

const HeatmapsView: React.FC<{ filters: Filters; path: string; onPathChange: (p: string) => void }> = ({ filters, path, onPathChange }) => {
  const qs = query(filters, { path: path || undefined });
  const { data, error, loading } = useData<HeatmapData>(qs, `/heatmaps?${qs}`);
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4" data-testid="behavior-heatmaps">
      <section className={`${CARD} p-5`}>
        <SectionTitle
          title="Analyse d’une page"
          hint="Les cartes de clics visuelles sont dans OpenReplay ; le défilement et les clics par élément sont calculés ici."
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select value={path} onChange={(e) => onPathChange(e.target.value)} className="h-9 min-w-[18rem] rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-[13px]" aria-label="Page à analyser" data-testid="heatmap-page-select">
            <option value="">Choisir une page…</option>
            {(data?.candidates || []).map((c) => (
              <option key={c.path} value={c.path}>
                {c.title ? `${c.title} — ` : ''}
                {c.path} ({c.pageViews} vues)
              </option>
            ))}
          </select>
          {path && data?.openreplayUrl && (
            <>
              <OpenReplayButton base={data.openreplayUrl} label="Carte de clics dans OpenReplay" hint="Heatmaps → filtre « URL contains » avec l’adresse copiée" />
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(path).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                })}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#276A3C]" /> : null} {copied ? 'URL copiée' : 'Copier l’URL pour le filtre'}
              </button>
            </>
          )}
        </div>
        {path && !data?.openreplayUrl && (
          <p className="mt-2 text-xs text-[#8A5A00]">OpenReplay n’est pas encore relié : renseignez son adresse dans Paramètres › Analytics & Behavior pour ouvrir la carte de clics visuelle.</p>
        )}
      </section>
      {error ? (
        <ErrorBox message={error} />
      ) : loading && !data ? (
        <Loading />
      ) : !path ? (
        (data?.candidates || []).length === 0 ? <Empty title="Aucune page avec du trafic suivi">{NO_DATA_HINT}</Empty> : null
      ) : data?.scroll ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <section className={`${CARD} p-5`}>
            <ScrollBars scroll={data.scroll} />
            <p className="mt-3 text-[11px] text-[#60655C]">Lecture : part des vues ayant atteint chaque palier. Une chute brutale signale une section qui décroche les lecteurs.</p>
          </section>
          <section className={`${CARD} p-5`}>
            <p className="mb-2 text-xs font-semibold text-[#171916]">Clics par élément</p>
            {(data.clickTargets || []).length === 0 ? (
              <p className="text-[13px] text-[#60655C]">Aucun clic suivi sur cette page : les CTA sont peut-être ignorés.</p>
            ) : (
              <ul className="space-y-2">
                {data.clickTargets!.map((c) => (
                  <li key={`${c.event}-${c.label}`} className="grid grid-cols-[minmax(0,1fr)_6rem_4.5rem] items-center gap-3 text-[13px]">
                    <span className="min-w-0 truncate" title={c.label}>
                      <span className="text-[#9A9E96]">{EVENT_LABEL[c.event] || c.event} · </span>
                      {c.label}
                    </span>
                    <Bar value={c.clicks} max={data.clickTargets![0].clicks} />
                    <span className="text-right tabular-nums" title="Clics pour 100 vues">
                      {c.perHundredViews} / 100
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className={`${CARD} p-5 xl:col-span-2`}>
            <p className="mb-2 text-xs font-semibold text-[#171916]">Sections vues (≥ 50 % visibles)</p>
            {(data.sectionsSeen || []).length === 0 ? (
              <p className="text-[13px] text-[#60655C]">Aucune section identifiée (attribut id ou data-track-section) n’a été vue.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {data.sectionsSeen!.map((s) => (
                  <li key={s.section} className="grid grid-cols-[minmax(0,1fr)_6rem_4rem] items-center gap-3 text-[13px]">
                    <span className="truncate font-mono text-[12px]">#{s.section}</span>
                    <Bar value={s.rate} max={100} />
                    <span className="text-right tabular-nums">{pct(s.rate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
};

// ============================================================ Funnels

interface FunnelStepDef {
  type: 'page' | 'event';
  value: string;
  match?: 'exact' | 'prefix';
  label?: string;
}
interface Funnel {
  id: string;
  name: string;
  steps: FunnelStepDef[];
  filters: { source?: string; pageType?: string } | null;
}

const FunnelsView: React.FC<{ filters: Filters; selected: string | null; onSelect: (id: string | null) => void }> = ({ filters, selected, onSelect }) => {
  const list = useData<{ funnels: Funnel[]; templates: Array<Omit<Funnel, 'id'>> }>('funnels', '/funnels');
  const [editing, setEditing] = useState<Omit<Funnel, 'id'> & { id?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const funnels = list.data?.funnels || [];
  const current = selected || funnels[0]?.id || null;
  const qs = query(filters);
  const evaluation = useData<{ steps: Array<FunnelStepDef & { sessions: number; fromPrevious: number; dropOff: number; fromStart: number }>; sessions: number; overallRate: number }>(
    current ? `${current}|${qs}` : null,
    `/funnels/${current}/evaluate?${qs}`
  );

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setFormError(null);
    try {
      const body = JSON.stringify({ name: editing.name, steps: editing.steps.map((s) => ({ ...s, match: s.type === 'page' ? s.match || 'exact' : undefined })), filters: editing.filters || {} });
      const saved = editing.id
        ? await api<Funnel>(`/funnels/${editing.id}`, { method: 'PUT', body })
        : await api<Funnel>('/funnels', { method: 'POST', body });
      setEditing(null);
      await list.reload();
      onSelect(saved.id);
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    await api(`/funnels/${id}`, { method: 'DELETE' }).catch(() => undefined);
    onSelect(null);
    list.reload();
  };

  const eventOptions = Object.keys(EVENT_LABEL);
  return (
    <div className="grid gap-4 xl:grid-cols-[18rem_minmax(0,1fr)]" data-testid="behavior-funnels">
      <aside className={`${CARD} p-3`}>
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-xs font-semibold text-[#171916]">Funnels</p>
          <button type="button" onClick={() => setEditing({ name: '', steps: [{ type: 'event', value: 'page_view' }, { type: 'event', value: 'contact_form_success' }], filters: {} })} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#276A3C] hover:bg-[#EEF5E8]" data-testid="funnel-new">
            <Plus className="h-3.5 w-3.5" /> Nouveau
          </button>
        </div>
        <ul className="space-y-1">
          {funnels.map((f) => (
            <li key={f.id}>
              <button type="button" onClick={() => onSelect(f.id)} className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] ${current === f.id ? 'bg-[#EBF6E4] font-semibold text-[#276A3C]' : 'text-[#2A2D29] hover:bg-[#FAFAF8]'}`}>
                <span className="truncate">{f.name}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
        {(list.data?.templates || []).length > 0 && (
          <div className="mt-3 border-t border-[#EEF0EB] pt-3">
            <p className="px-1 text-[11px] font-medium text-[#60655C]">Partir d’un modèle</p>
            {list.data!.templates.map((t) => (
              <button key={t.name} type="button" onClick={() => setEditing({ ...t })} className="mt-1 block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs text-[#525650] hover:bg-[#FAFAF8] hover:text-[#171916]">
                + {t.name}
              </button>
            ))}
          </div>
        )}
      </aside>

      <section className="space-y-4">
        {editing ? (
          <div className={`${CARD} space-y-3 p-5`} data-testid="funnel-editor">
            <SectionTitle title={editing.id ? 'Modifier le funnel' : 'Nouveau funnel'} hint="Les étapes doivent se produire dans cet ordre au cours d’une même session." />
            <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Nom du funnel" className="h-10 w-full rounded-lg border border-[#E8EAE5] px-3 text-sm" data-testid="funnel-name" />
            <ol className="space-y-2">
              {editing.steps.map((s, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl bg-[#FAFAF8] p-2">
                  <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#60655C]">{i + 1}</span>
                  <select value={s.type} onChange={(e) => setEditing({ ...editing, steps: editing.steps.map((x, j) => (j === i ? { ...x, type: e.target.value as 'page' | 'event', value: e.target.value === 'page' ? '/' : 'page_view' } : x)) })} className="h-9 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" aria-label="Type d’étape">
                    <option value="event">Événement</option>
                    <option value="page">Page vue</option>
                  </select>
                  {s.type === 'event' ? (
                    <select value={s.value} onChange={(e) => setEditing({ ...editing, steps: editing.steps.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} className="h-9 min-w-[12rem] flex-1 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" aria-label="Événement">
                      {eventOptions.map((o) => (
                        <option key={o} value={o}>
                          {EVENT_LABEL[o]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <>
                      <select value={s.match || 'exact'} onChange={(e) => setEditing({ ...editing, steps: editing.steps.map((x, j) => (j === i ? { ...x, match: e.target.value as 'exact' | 'prefix' } : x)) })} className="h-9 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" aria-label="Correspondance">
                        <option value="exact">URL exacte</option>
                        <option value="prefix">Commence par</option>
                      </select>
                      <input value={s.value} onChange={(e) => setEditing({ ...editing, steps: editing.steps.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} className="h-9 min-w-[10rem] flex-1 rounded-lg border border-[#E8EAE5] bg-white px-2 font-mono text-[12px]" aria-label="URL" />
                    </>
                  )}
                  <input value={s.label || ''} onChange={(e) => setEditing({ ...editing, steps: editing.steps.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} placeholder="Libellé (optionnel)" className="h-9 w-40 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" />
                  {editing.steps.length > 2 && (
                    <button type="button" aria-label="Retirer l’étape" onClick={() => setEditing({ ...editing, steps: editing.steps.filter((_, j) => j !== i) })} className="rounded-md p-1.5 text-[#60655C] hover:bg-white">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              {editing.steps.length < 8 && (
                <button type="button" onClick={() => setEditing({ ...editing, steps: [...editing.steps, { type: 'event', value: 'contact_form_success' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#276A3C] hover:bg-[#EEF5E8]">
                  <Plus className="h-3.5 w-3.5" /> Étape
                </button>
              )}
              <select value={editing.filters?.source || ''} onChange={(e) => setEditing({ ...editing, filters: { ...(editing.filters || {}), source: e.target.value || undefined } })} className="h-9 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" aria-label="Source du funnel">
                <option value="">Toutes les sources</option>
                {Object.entries(SOURCE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <select value={editing.filters?.pageType || ''} onChange={(e) => setEditing({ ...editing, filters: { ...(editing.filters || {}), pageType: e.target.value || undefined } })} className="h-9 rounded-lg border border-[#E8EAE5] bg-white px-2 text-[13px]" aria-label="Type de page d’entrée du funnel">
                <option value="">Toutes les pages d’entrée</option>
                {Object.entries(PAGE_TYPE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              {formError && <span className="text-xs text-[#B42318]">{formError}</span>}
              <span className="ml-auto flex gap-2">
                <button type="button" onClick={() => setEditing(null)} className="h-9 rounded-lg px-3 text-[13px] text-[#525650] hover:bg-[#F1F2EE]">
                  Annuler
                </button>
                <button type="button" onClick={save} disabled={saving || editing.name.trim().length < 2} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#92CC64] px-3.5 text-[13px] font-semibold text-[#171916] hover:bg-[#7DB950] disabled:opacity-50" data-testid="funnel-save">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
                </button>
              </span>
            </div>
          </div>
        ) : !current ? (
          <Empty title="Aucun funnel défini">Créez un funnel ou partez d’un modèle (visite organique → CTA → page rendez-vous → formulaire → demande reçue).</Empty>
        ) : evaluation.error ? (
          <ErrorBox message={evaluation.error} />
        ) : !evaluation.data ? (
          <Loading />
        ) : (
          <div className={`${CARD} p-5`} data-testid="funnel-result">
            <SectionTitle
              title={funnels.find((f) => f.id === current)?.name || ''}
              hint={`${fmtNumber(evaluation.data.sessions)} session(s) analysée(s) · conversion globale ${pct(evaluation.data.overallRate)}`}
              actions={
                <span className="flex gap-1">
                  <button type="button" onClick={() => { const f = funnels.find((x) => x.id === current)!; setEditing({ id: f.id, name: f.name, steps: f.steps, filters: f.filters || {} }); }} className="h-8 rounded-lg px-2.5 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE]">
                    Modifier
                  </button>
                  <button type="button" onClick={() => remove(current)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#B42318] hover:bg-[#FEF3F2]">
                    <Trash2 className="h-3.5 w-3.5" /> Supprimer
                  </button>
                </span>
              }
            />
            <ol className="mt-4 space-y-3">
              {evaluation.data.steps.map((s, i) => (
                <li key={i}>
                  {i > 0 && (
                    <p className="mb-1.5 flex items-center gap-2 pl-1 text-[11px] text-[#60655C]">
                      <ArrowRight className="h-3 w-3 rotate-90" aria-hidden="true" />
                      <span className="tabular-nums">{pct(s.fromPrevious)} continuent</span>
                      {s.dropOff > 0 && <span className="tabular-nums text-[#B42318]">· {s.dropOff} abandon(s)</span>}
                    </p>
                  )}
                  <div className="rounded-xl border border-[#EEF0EB] p-3">
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="min-w-0 truncate">
                        <span className="mr-2 text-xs font-semibold tabular-nums text-[#9A9E96]">{i + 1}</span>
                        {s.label || (s.type === 'event' ? EVENT_LABEL[s.value] || s.value : `Page ${s.match === 'prefix' ? 'commençant par ' : ''}${s.value}`)}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {fmtNumber(s.sessions)} <span className="font-normal text-[#9A9E96]">· {pct(s.fromStart)}</span>
                      </span>
                    </div>
                    <div className="mt-2">
                      <Bar value={s.sessions} max={evaluation.data!.steps[0].sessions || 1} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </div>
  );
};

// ============================================================ Journeys

const JourneysView: React.FC<{ filters: Filters; openSession: (id: string) => void }> = ({ filters, openSession }) => {
  const qs = query(filters);
  const { data, error, loading } = useData<{
    sessions: number;
    paths: Array<{ pages: string[]; sessions: number; converted: number; conversionRate: number }>;
    transitions: Array<{ from: string; to: string; count: number }>;
    entries: Array<{ key: string; count: number; converted: number }>;
    exits: Array<{ key: string; count: number }>;
    converting: SessionRow[];
  }>(qs, `/journeys?${qs}`);
  if (error) return <ErrorBox message={error} />;
  if (!data || loading) return <Loading />;
  if (!data.sessions) return <Empty title="Aucun parcours sur cette période">{NO_DATA_HINT}</Empty>;
  return (
    <div className="space-y-4" data-testid="behavior-journeys">
      <section className={`${CARD} p-5`}>
        <SectionTitle title="Parcours les plus fréquents" hint="Les 4 premières pages de chaque session, regroupées" />
        <ul className="mt-3 divide-y divide-[#F1F2EE]">
          {data.paths.map((p) => (
            <li key={p.pages.join('>')} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1 font-mono text-[12px]">
                {p.pages.map((pg, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <ArrowRight className="h-3 w-3 text-[#9A9E96]" aria-hidden="true" />}
                    <span className="rounded bg-[#F4F5F1] px-1.5 py-0.5">{pg}</span>
                  </React.Fragment>
                ))}
              </span>
              <span className="text-[13px] tabular-nums">
                {p.sessions} session(s)
                {p.converted > 0 && <span className="ml-2 rounded bg-[#EEF5E8] px-1.5 py-0.5 text-[11px] font-semibold text-[#276A3C]">{pct(p.conversionRate)} conv.</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${CARD} p-5`}>
          <MiniList title="Pages d’entrée" items={data.entries.map((e) => ({ label: `${e.key}${e.converted ? ` (${e.converted} conv.)` : ''}`, count: e.count }))} />
        </section>
        <section className={`${CARD} p-5`}>
          <MiniList title="Passages de page à page" items={data.transitions.slice(0, 10).map((t) => ({ label: `${t.from} → ${t.to}`, count: t.count }))} empty="Aucun visiteur n’a vu deux pages." />
        </section>
        <section className={`${CARD} p-5`}>
          <MiniList title="Pages de sortie" items={data.exits.map((e) => ({ label: e.key, count: e.count }))} />
        </section>
      </div>
      <section className="space-y-2">
        <SectionTitle title="Sessions qui ont converti" hint="Ouvrez-en une pour voir le parcours complet et son replay" />
        <SessionTable sessions={data.converting} openSession={openSession} />
      </section>
    </div>
  );
};

// ============================================================ Events

const EventsView: React.FC<{ filters: Filters }> = ({ filters }) => {
  const [name, setName] = useState('');
  const [pathFilter, setPathFilter] = useState('');
  const qs = query(filters, { name: name || undefined, path: pathFilter.trim() || undefined });
  const { data, error, loading } = useData<{
    events: Array<{ name: string; category: string; kind: string; count: number; visitors: number; sessions: number; topPages: Array<{ path: string; count: number }>; topValues: Array<{ value: string; count: number }>; conversionContribution: number }>;
  }>(qs, `/events?${qs}`);
  const KIND: Record<string, [string, string]> = {
    conversion: ['Conversion', 'bg-[#EEF5E8] text-[#276A3C]'],
    intent: ['Intention', 'bg-[#FFF6E5] text-[#8A5A00]'],
    interaction: ['Interaction', 'bg-[#F4F5F1] text-[#525650]'],
    view: ['Vue', 'bg-[#F4F5F1] text-[#525650]']
  };
  return (
    <div className="space-y-3" data-testid="behavior-events">
      <div className="flex flex-wrap items-center gap-2">
        <select value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-[13px]" aria-label="Événement">
          <option value="">Tous les événements</option>
          {Object.entries(EVENT_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <input value={pathFilter} onChange={(e) => setPathFilter(e.target.value)} placeholder="URL exacte, ex. /seo/audit-seo/" className="h-9 w-64 rounded-lg border border-[#E8EAE5] bg-white px-2.5 font-mono text-[12px]" aria-label="Filtrer par page" />
      </div>
      {error ? (
        <ErrorBox message={error} />
      ) : !data || loading ? (
        <Loading />
      ) : data.events.length === 0 ? (
        <Empty title="Aucun événement">{NO_DATA_HINT}</Empty>
      ) : (
        <div className={`${CARD} overflow-x-auto`}>
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-[#EEF0EB] bg-[#FAFAF8]">
              <tr>
                <th className={TH}>Événement</th>
                <th className={TH}>Type</th>
                <th className={`${TH} text-right`}>Nombre</th>
                <th className={`${TH} text-right`}>Visiteurs</th>
                <th className={TH}>Page principale</th>
                <th className={TH}>Valeurs fréquentes</th>
                <th className={`${TH} text-right`} title="Part des sessions avec cet événement qui ont converti">Contribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2EE]">
              {data.events.map((e) => (
                <tr key={e.name}>
                  <td className={TD}>
                    <span className="font-medium">{EVENT_LABEL[e.name] || e.name}</span>
                    <span className="block font-mono text-[11px] text-[#9A9E96]">{e.name}</span>
                  </td>
                  <td className={TD}>
                    <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${(KIND[e.kind] || KIND.view)[1]}`}>{(KIND[e.kind] || KIND.view)[0]}</span>
                  </td>
                  <td className={`${TD} text-right tabular-nums`}>{fmtNumber(e.count)}</td>
                  <td className={`${TD} text-right tabular-nums`}>{e.visitors}</td>
                  <td className={TD}>
                    <span className="block max-w-[14rem] truncate font-mono text-[12px]">{e.topPages[0]?.path || '—'}</span>
                  </td>
                  <td className={TD}>
                    <span className="block max-w-[16rem] truncate text-[12px] text-[#525650]" title={e.topValues.map((v) => `${v.value} (${v.count})`).join(', ')}>
                      {e.topValues.map((v) => v.value).join(' · ') || '—'}
                    </span>
                  </td>
                  <td className={`${TD} text-right tabular-nums`}>{pct(e.conversionContribution)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ============================================================ Conversions

const ConversionsView: React.FC<{ filters: Filters; openSession: (id: string) => void }> = ({ filters, openSession }) => {
  const qs = query(filters);
  const { data, error, loading } = useData<{
    byName: Array<{ name: string; count: number; kind: string }>;
    starts: number;
    attempts: number;
    successes: number;
    sessions: number;
    conversionRate: number;
    byLandingPage: Array<{ key: string; count: number }>;
    bySource: Array<{ key: string; count: number }>;
    leads: Array<{ id: string; createdAt: string; serviceInterest: string; landingPage: string | null; utmSource: string | null; referrer: string | null; status: string; analyticsSessionId: string | null; tracked: boolean }>;
    auditRequests: number;
  }>(qs, `/conversions?${qs}`);
  if (error) return <ErrorBox message={error} />;
  if (!data || loading) return <Loading />;
  const intents = data.byName.filter((x) => x.kind === 'intent');
  return (
    <div className="space-y-4" data-testid="behavior-conversions">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Formulaires commencés" value={fmtNumber(data.starts)} definition="Premier champ rempli ou première étape franchie (sessions consenties)." />
        <Kpi label="Envois tentés" value={fmtNumber(data.attempts)} definition="Clic sur Envoyer, avant la réponse du serveur." />
        <Kpi label="Demandes confirmées" value={fmtNumber(data.successes)} definition="Enregistrées par le serveur : seule mesure comptée comme conversion." testId="kpi-successes" />
        <Kpi label="Taux de conversion" value={pct(data.conversionRate)} definition="Sessions avec demande confirmée ÷ sessions suivies." />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${CARD} p-5`}>
          <MiniList title="Intentions de contact (clics)" items={intents.map((x) => ({ label: EVENT_LABEL[x.name] || x.name, count: x.count }))} empty="Aucun clic WhatsApp, e-mail ou téléphone." />
        </section>
        <section className={`${CARD} p-5`}>
          <MiniList title="Pages d’entrée des conversions" items={data.byLandingPage.map((x) => ({ label: x.key, count: x.count }))} empty="Aucune conversion suivie." />
        </section>
        <section className={`${CARD} p-5`}>
          <MiniList title="Sources des conversions" items={data.bySource.map((x) => ({ label: SOURCE_LABEL[x.key] || x.key, count: x.count }))} empty="Aucune conversion suivie." />
        </section>
      </div>
      <section className={`${CARD} overflow-x-auto`}>
        <div className="p-5 pb-3">
          <SectionTitle title="Leads enregistrés" hint={`${data.leads.length} demande(s) de rendez-vous · ${data.auditRequests} audit(s) express. Les leads sans consentement analytique n’ont pas de parcours.`} />
        </div>
        {data.leads.length === 0 ? (
          <p className="px-5 pb-5 text-[13px] text-[#60655C]">Aucun lead sur la période.</p>
        ) : (
          <table className="w-full min-w-[760px]">
            <thead className="border-y border-[#EEF0EB] bg-[#FAFAF8]">
              <tr>
                <th className={TH}>Date</th>
                <th className={TH}>Service</th>
                <th className={TH}>Page d’entrée</th>
                <th className={TH}>Source</th>
                <th className={TH}>Statut</th>
                <th className={TH}>Parcours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F2EE]">
              {data.leads.map((l) => (
                <tr key={l.id}>
                  <td className={`${TD} tabular-nums text-[#525650]`}>{fmtDate(l.createdAt)}</td>
                  <td className={TD}>{l.serviceInterest}</td>
                  <td className={TD}>
                    <span className="block max-w-[14rem] truncate font-mono text-[12px]">{l.landingPage || '—'}</span>
                  </td>
                  <td className={TD}>{l.utmSource || l.referrer || '—'}</td>
                  <td className={TD}>
                    <span className="text-[12px] text-[#525650]">{l.status}</span>
                  </td>
                  <td className={TD}>
                    {l.tracked ? (
                      <button type="button" onClick={() => openSession(l.analyticsSessionId!)} className="text-xs font-semibold text-[#276A3C] hover:underline">
                        Voir le parcours
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#9A9E96]" title="Le visiteur n’avait pas accepté les cookies analytiques">
                        Non suivi
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

// ============================================================ Settings

interface SettingsData {
  retentionDays: number;
  engagedSeconds: number;
  openreplayUrl: string | null;
  trackerConfigured: boolean;
  oldestEvent: string | null;
  trackedEvents: number;
  consentLogs: number;
}

/**
 * Analytics & Behavior settings, embedded in the admin "Paramètres" page (single home for every setting).
 * Rows: label + help on the left, control on the right; one save action for the section.
 */
export const AnalyticsSettingsPanel: React.FC = () => {
  const { data, error, reload } = useData<SettingsData>('settings', '/settings');
  const [form, setForm] = useState<{ retentionDays: string; engagedSeconds: string; openreplayUrl: string } | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (data) setForm({ retentionDays: String(data.retentionDays), engagedSeconds: String(data.engagedSeconds), openreplayUrl: data.openreplayUrl || '' });
  }, [data]);
  if (error) return <ErrorBox message={error} />;
  if (!data || !form) return <Loading />;
  const dirty =
    form.retentionDays !== String(data.retentionDays) || form.engagedSeconds !== String(data.engagedSeconds) || form.openreplayUrl.trim() !== (data.openreplayUrl || '');
  const save = async () => {
    setSaving(true);
    setStatus(null);
    try {
      await api<SettingsData>('/settings', {
        method: 'PUT',
        body: JSON.stringify({ retentionDays: Number(form.retentionDays), engagedSeconds: Number(form.engagedSeconds), openreplayUrl: form.openreplayUrl.trim() })
      });
      setStatus({ ok: true, text: 'Réglages enregistrés.' });
      reload();
    } catch (e: any) {
      setStatus({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  };
  const FIELD = 'h-10 w-full rounded-xl border border-[#E8EAE5] bg-white px-3 text-sm text-[#171916] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30';
  const ROW = 'grid gap-3 py-5 first:pt-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8';
  const Status: React.FC<{ ok: boolean; children: React.ReactNode }> = ({ ok, children }) => (
    <li className="flex items-start gap-2 text-[13px] text-[#2A2D29]">
      {ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#276A3C]" aria-label="OK" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" aria-label="À configurer" />}
      <span>{children}</span>
    </li>
  );
  return (
    <div data-testid="behavior-settings">
      <div className="divide-y divide-[#EEF0EB]">
        <div className={ROW}>
          <div>
            <p className="text-sm font-semibold text-[#171916]">OpenReplay</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">Replays de sessions et cartes de clics, auto-hébergés.</p>
          </div>
          <div className="max-w-xl space-y-3">
            <ul className="space-y-1.5">
              <Status ok={data.trackerConfigured}>
                Clé de projet côté serveur {data.trackerConfigured ? 'renseignée' : <>absente (<code className="font-mono text-[12px]">OPENREPLAY_PROJECT_KEY</code>)</>}
              </Status>
              <Status ok={Boolean(data.openreplayUrl)}>Adresse du tableau de bord {data.openreplayUrl ? 'renseignée' : 'absente'}</Status>
            </ul>
            <label className="block">
              <span className="text-xs font-medium text-[#525650]">Adresse du tableau de bord</span>
              <input value={form.openreplayUrl} onChange={(e) => setForm({ ...form, openreplayUrl: e.target.value })} placeholder="https://replay.yassinechouraichi.com" inputMode="url" className={`${FIELD} mt-1 font-mono text-[13px]`} data-testid="settings-openreplay-url" />
            </label>
            <p className="text-xs leading-relaxed text-[#60655C]">
              Le traceur du site s’active au build avec <code className="rounded bg-[#F4F5F1] px-1 font-mono">VITE_OPENREPLAY_PROJECT_KEY</code> et{' '}
              <code className="rounded bg-[#F4F5F1] px-1 font-mono">VITE_OPENREPLAY_INGEST_POINT</code>. Procédure complète : <code className="rounded bg-[#F4F5F1] px-1 font-mono">deploy/openreplay/README.md</code>.
            </p>
          </div>
        </div>

        <div className={ROW}>
          <div>
            <p className="text-sm font-semibold text-[#171916]">Mesure</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">Durée minimale pour qu’une session compte comme engagée.</p>
          </div>
          <label className="block max-w-[12rem]">
            <span className="text-xs font-medium text-[#525650]">Session engagée à partir de</span>
            <span className="relative mt-1 block">
              <input type="number" min={5} max={120} value={form.engagedSeconds} onChange={(e) => setForm({ ...form, engagedSeconds: e.target.value })} className={`${FIELD} pr-10 tabular-nums`} />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#9A9E96]">s</span>
            </span>
          </label>
        </div>

        <div className={ROW}>
          <div>
            <p className="text-sm font-semibold text-[#171916]">Données et confidentialité</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">Les événements plus anciens sont supprimés chaque nuit.</p>
          </div>
          <div className="max-w-xl space-y-3">
            <label className="block max-w-[12rem]">
              <span className="text-xs font-medium text-[#525650]">Conservation des événements</span>
              <span className="relative mt-1 block">
                <input type="number" min={30} max={1095} value={form.retentionDays} onChange={(e) => setForm({ ...form, retentionDays: e.target.value })} className={`${FIELD} pr-12 tabular-nums`} />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#9A9E96]">jours</span>
              </span>
            </label>
            <ul className="space-y-1.5 text-[13px] leading-relaxed text-[#525650]">
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-hidden="true" /><span>Aucun suivi ni enregistrement avant acceptation des cookies analytiques ; tout s’arrête au retrait du consentement.</span></li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-hidden="true" /><span>Champs de formulaire jamais enregistrés dans les replays ; e-mails et nombres masqués ; Do Not Track respecté.</span></li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-hidden="true" /><span>Adresses IP jamais stockées (empreinte HMAC).</span></li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-hidden="true" /><span>Replays OpenReplay supprimés après 180 jours (politique par défaut d’OpenReplay).</span></li>
            </ul>
            <p className="text-xs tabular-nums text-[#60655C]">
              {fmtNumber(data.trackedEvents)} événement(s) suivis · {fmtNumber(data.consentLogs)} consentement(s) journalisé(s)
              {data.oldestEvent ? ` · plus ancien : ${new Date(data.oldestEvent).toLocaleDateString('fr-FR')}` : ''}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#EEF0EB] pt-4">
        {status && (
          <span role="status" className={`text-[13px] ${status.ok ? 'text-[#276A3C]' : 'text-[#B42318]'}`}>
            {status.text}
          </span>
        )}
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#92CC64] px-4 text-sm font-semibold text-[#171916] hover:bg-[#7DB950] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 cursor-pointer"
          data-testid="settings-save"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Enregistrer
        </button>
      </div>
    </div>
  );
};

// ============================================================ Drawer + section shell

const Drawer: React.FC<{ title: string; subtitle?: string; onClose: () => void; children: React.ReactNode; testId: string }> = ({ title, subtitle, onClose, children, testId }) => (
  <RadixDialog.Root open onOpenChange={(o) => !o && onClose()}>
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[70] bg-[#171916]/30" />
      <RadixDialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-2xl flex-col bg-white shadow-[-24px_0_64px_-24px_rgba(23,25,22,0.35)] focus:outline-none" data-testid={testId}>
        <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] px-5 py-4">
          <div className="min-w-0">
            <RadixDialog.Title className="truncate font-display text-base font-semibold text-[#171916]">{title}</RadixDialog.Title>
            {subtitle && <p className="mt-0.5 truncate font-mono text-xs text-[#60655C]">{subtitle}</p>}
          </div>
          <RadixDialog.Close aria-label="Fermer" className="rounded-md p-1.5 text-[#60655C] hover:bg-[#F1F2EE]">
            <X className="h-4 w-4" />
          </RadixDialog.Close>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
);

export const BehaviorSection: React.FC<{ view: BehaviorView }> = ({ view }) => {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [pagePath, setPagePath] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [openreplayUrl, setOpenreplayUrl] = useState<string | null>(null);
  const [selectedHeatmapPath, setSelectedHeatmapPath] = useState<string>('');
  const [selectedFunnelId, setSelectedFunnelId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  useEffect(() => {
    api<SettingsData>('/settings')
      .then((s) => setOpenreplayUrl(s.openreplayUrl))
      .catch(() => undefined);
  }, []);
  const current = BEHAVIOR_VIEWS.find((v) => v.id === view);
  return (
    <div className="space-y-4" data-testid="behavior-section">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#171916]">{current?.label}</h2>
          <p className="mt-0.5 text-sm text-[#60655C]">Analytics & Behavior · données propriétaires collectées avec consentement, replays et cartes de clics dans OpenReplay</p>
        </div>
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          data-testid="behavior-export-open"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#9DE06A] via-[#92CC64] to-[#80BD52] px-4 text-[13px] font-semibold text-[#171916] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-transform hover:brightness-[0.98] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 sm:min-h-[40px]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Exporter le rapport (.zip)
        </button>
      </div>
      <FilterBar filters={filters} onChange={setFilters} showCompare={view === 'overview'} />
      {view === 'overview' && <OverviewView filters={filters} openPage={setPagePath} />}
      {view === 'pages' && <PagesView filters={filters} openPage={setPagePath} />}
      {view === 'sessions' && <SessionsView filters={filters} openSession={setSessionId} openreplayUrl={openreplayUrl} />}
      {view === 'heatmaps' && <HeatmapsView filters={filters} path={selectedHeatmapPath} onPathChange={setSelectedHeatmapPath} />}
      {view === 'funnels' && <FunnelsView filters={filters} selected={selectedFunnelId} onSelect={setSelectedFunnelId} />}
      {view === 'journeys' && <JourneysView filters={filters} openSession={setSessionId} />}
      {view === 'events' && <EventsView filters={filters} />}
      {view === 'conversions' && <ConversionsView filters={filters} openSession={setSessionId} />}
      {pagePath && <PageDetail filters={filters} path={pagePath} onClose={() => setPagePath(null)} openSession={(id) => { setPagePath(null); setSessionId(id); }} />}
      {sessionId && <SessionDetail id={sessionId} onClose={() => setSessionId(null)} />}
      <BehaviorExportModal
        open={exportOpen}
        onOpenChange={setExportOpen}
        filters={filters}
        currentView={view}
        currentViewLabel={current?.label || view}
        selectedHeatmapPath={selectedHeatmapPath || undefined}
        selectedFunnelId={selectedFunnelId}
      />
    </div>
  );
};
