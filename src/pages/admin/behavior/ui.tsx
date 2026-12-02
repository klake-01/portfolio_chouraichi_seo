import React from 'react';
import { ArrowDownRight, ArrowUpRight, CircleHelp, ExternalLink, Loader2, PlayCircle } from 'lucide-react';
import { DEVICE_LABEL, PAGE_TYPE_LABEL, SOURCE_LABEL, presetRange, type Filters } from './api';

export const CARD = 'rounded-2xl border border-[#E8EAE5] bg-white';
export const TH = 'px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-[#60655C] whitespace-nowrap';
export const TD = 'px-3 py-2.5 text-[13px] text-[#2A2D29] whitespace-nowrap';
const SELECT =
  'h-9 rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-[13px] text-[#171916] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30';

export const FilterBar: React.FC<{ filters: Filters; onChange: (f: Filters) => void; showPageType?: boolean; showCompare?: boolean }> = ({
  filters,
  onChange,
  showPageType = true,
  showCompare = true
}) => {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const preset = [7, 28, 90].find((d) => {
    const r = presetRange(d);
    return r.from === filters.from && r.to === filters.to;
  });
  return (
    <div className={`${CARD} flex flex-wrap items-center gap-2 p-3`} data-testid="behavior-filters">
      <div className="inline-flex gap-1 rounded-lg bg-[#F4F5F1] p-1" role="group" aria-label="Période">
        {[7, 28, 90].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => set(presetRange(d))}
            aria-pressed={preset === d}
            className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
              preset === d ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
            }`}
          >
            {d} j
          </button>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-xs text-[#60655C]">
        Du
        <input type="date" value={filters.from} max={filters.to} onChange={(e) => e.target.value && set({ from: e.target.value })} className={SELECT} aria-label="Date de début" />
      </label>
      <label className="flex items-center gap-1.5 text-xs text-[#60655C]">
        au
        <input type="date" value={filters.to} min={filters.from} onChange={(e) => e.target.value && set({ to: e.target.value })} className={SELECT} aria-label="Date de fin" />
      </label>
      <select value={filters.source} onChange={(e) => set({ source: e.target.value })} className={SELECT} aria-label="Source">
        <option value="">Toutes les sources</option>
        {Object.entries(SOURCE_LABEL).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <select value={filters.device} onChange={(e) => set({ device: e.target.value })} className={SELECT} aria-label="Appareil">
        <option value="">Tous les appareils</option>
        {Object.entries(DEVICE_LABEL).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      {showPageType && (
        <select value={filters.pageType} onChange={(e) => set({ pageType: e.target.value })} className={SELECT} aria-label="Type de page d’entrée">
          <option value="">Toutes les pages d’entrée</option>
          {Object.entries(PAGE_TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      )}
      {showCompare && (
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-[#525650]">
          <input type="checkbox" checked={filters.compare} onChange={(e) => set({ compare: e.target.checked })} className="h-4 w-4 accent-[#276A3C]" />
          Comparer à la période précédente
        </label>
      )}
    </div>
  );
};

export const Delta: React.FC<{ value: number | null | undefined; invert?: boolean }> = ({ value, invert }) => {
  if (value === null || value === undefined) return <span className="text-[11px] text-[#9A9E96]">pas de comparaison</span>;
  if (value === 0) return <span className="text-[11px] text-[#60655C]">stable</span>;
  const good = invert ? value < 0 : value > 0;
  const Icon = value > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${good ? 'text-[#276A3C]' : 'text-[#B42318]'}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {value > 0 ? '+' : ''}
      {value} %
    </span>
  );
};

/** KPI tile: value, comparison and the definition of the metric (always visible on hover / focus). */
export const Kpi: React.FC<{ label: string; value: React.ReactNode; definition: string; delta?: number | null; invert?: boolean; compare?: boolean; testId?: string }> = ({
  label,
  value,
  definition,
  delta,
  invert,
  compare,
  testId
}) => (
  <div className={`${CARD} p-4`} data-testid={testId}>
    <p className="flex items-center gap-1 text-xs font-medium text-[#60655C]">
      {label}
      <span title={definition} aria-label={definition} tabIndex={0} className="cursor-help rounded text-[#9A9E96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]">
        <CircleHelp className="h-3.5 w-3.5" />
      </span>
    </p>
    <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums tracking-tight text-[#171916]">{value}</p>
    {compare && <div className="mt-1">{<Delta value={delta} invert={invert} />}</div>}
  </div>
);

/** Minimal SVG area chart: one series emphasised, a second one as a thin line. */
export const TrendChart: React.FC<{ data: Array<{ date: string; primary: number; secondary?: number }>; primaryLabel: string; secondaryLabel?: string }> = ({
  data,
  primaryLabel,
  secondaryLabel
}) => {
  const W = 720;
  const H = 180;
  const P = 8;
  const max = Math.max(1, ...data.map((d) => Math.max(d.primary, d.secondary || 0)));
  const x = (i: number) => P + (data.length > 1 ? (i / (data.length - 1)) * (W - 2 * P) : (W - 2 * P) / 2);
  const y = (v: number) => H - P - (v / max) * (H - 2 * P);
  const line = (key: 'primary' | 'secondary') => data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key] || 0).toFixed(1)}`).join(' ');
  const area = `${line('primary')} L${x(data.length - 1).toFixed(1)},${H - P} L${x(0).toFixed(1)},${H - P} Z`;
  const total = data.reduce((a, d) => a + d.primary, 0);
  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-44 w-full" role="img" aria-label={`${primaryLabel} par jour, total ${total}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={P} x2={W - P} y1={P + f * (H - 2 * P)} y2={P + f * (H - 2 * P)} stroke="#EEF0EB" strokeWidth="1" />
        ))}
        <path d={area} fill="#92CC64" opacity="0.18" />
        <path d={line('primary')} fill="none" stroke="#276A3C" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {secondaryLabel && <path d={line('secondary')} fill="none" stroke="#92CC64" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#60655C]">
        <span className="tabular-nums">{data[0]?.date}</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#276A3C]" aria-hidden="true" /> {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="flex items-center gap-1.5">
              <span className="h-0 w-4 border-t border-dashed border-[#92CC64]" aria-hidden="true" /> {secondaryLabel}
            </span>
          )}
        </span>
        <span className="tabular-nums">{data[data.length - 1]?.date}</span>
      </figcaption>
    </figure>
  );
};

/** Horizontal share bar (tables, funnels). */
export const Bar: React.FC<{ value: number; max: number; tone?: 'green' | 'muted' }> = ({ value, max, tone = 'green' }) => (
  <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#F1F2EE]" aria-hidden="true">
    <span className={`block h-full rounded-full ${tone === 'green' ? 'bg-[#92CC64]' : 'bg-[#D5D8D0]'}`} style={{ width: `${max ? Math.max(2, (value / max) * 100) : 0}%` }} />
  </span>
);

export const Loading: React.FC = () => (
  <p className="flex items-center gap-2 py-16 text-sm text-[#60655C]">
    <Loader2 className="h-4 w-4 animate-spin" /> Chargement des données…
  </p>
);

export const ErrorBox: React.FC<{ message: string }> = ({ message }) => (
  <p role="alert" className="rounded-xl border border-[#FDE2DF] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
    {message}
  </p>
);

/** Empty state that explains WHY there is no data (consent, setup), not just that there is none. */
export const Empty: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-2xl border border-dashed border-[#D5D8D0] bg-white px-6 py-10 text-center">
    <p className="text-sm font-semibold text-[#171916]">{title}</p>
    {children && <div className="mx-auto mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#60655C]">{children}</div>}
  </div>
);

export const ReplayLink: React.FC<{ url: string | null; compact?: boolean }> = ({ url, compact }) =>
  url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-semibold text-[#276A3C] hover:bg-[#EEF5E8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
      data-testid="replay-link"
    >
      <PlayCircle className="h-3.5 w-3.5" /> {compact ? 'Replay' : 'Voir le replay'}
    </a>
  ) : (
    <span className="text-[11px] text-[#9A9E96]" title="Aucun enregistrement : OpenReplay non configuré ou non joignable pour cette session.">
      {compact ? '—' : 'Pas de replay (OpenReplay non relié pour cette session)'}
    </span>
  );

export const OpenReplayButton: React.FC<{ base: string | null; label: string; hint?: string }> = ({ base, label, hint }) =>
  base ? (
    <a
      href={base}
      target="_blank"
      rel="noopener noreferrer"
      title={hint}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8EAE5] bg-white px-3 text-[13px] font-medium text-[#171916] hover:border-[#C8E5B4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
    >
      <ExternalLink className="h-4 w-4" /> {label}
    </a>
  ) : null;

export const SectionTitle: React.FC<{ title: string; hint?: string; actions?: React.ReactNode }> = ({ title, hint, actions }) => (
  <div className="flex flex-wrap items-end justify-between gap-2">
    <div>
      <h3 className="font-display text-[15px] font-semibold text-[#171916]">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-[#60655C]">{hint}</p>}
    </div>
    {actions}
  </div>
);
