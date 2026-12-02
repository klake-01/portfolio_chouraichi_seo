import React, { useMemo, useState } from 'react';
import { ChevronDown, CheckCircle2, ExternalLink, Loader2, PenLine, Wand2, Link2, UploadCloud, ListPlus, ArrowRight } from 'lucide-react';
import {
  InsightIssue,
  InsightFix,
  InsightCategory,
  CATEGORY_LABEL,
  SEVERITY_LABEL,
  SEVERITY_DOT
} from './insights';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-1';

const fixIcon = (f: InsightFix) => {
  switch (f.kind) {
    case 'SET_ROLE':
    case 'CREATE_PRIMARY':
      return <Wand2 className="w-3.5 h-3.5" />;
    case 'OPEN_EDITOR':
      return <PenLine className="w-3.5 h-3.5" />;
    case 'OPEN_URL':
      return <ExternalLink className="w-3.5 h-3.5" />;
    case 'ASSIGN_KEYWORD':
      return <Link2 className="w-3.5 h-3.5" />;
    case 'IMPORT_CSV':
      return <UploadCloud className="w-3.5 h-3.5" />;
    case 'TRACK_PAGE_KEYWORDS':
      return <ListPlus className="w-3.5 h-3.5" />;
    default:
      return <ArrowRight className="w-3.5 h-3.5" />;
  }
};

/** Fixes that change data run in place; the others navigate. */
export const isMutatingFix = (f: InsightFix) => f.kind === 'SET_ROLE' || f.kind === 'CREATE_PRIMARY' || f.kind === 'TRACK_PAGE_KEYWORDS' || f.kind === 'SYNC_INVENTORY';

export const fixKey = (issueId: string, f: InsightFix, i: number) => `${issueId}#${i}:${f.kind}`;

interface IssuesPanelProps {
  issues: InsightIssue[];
  busyKey: string | null;
  onFix: (fix: InsightFix, key: string) => void;
}

type CatFilter = 'ALL' | InsightCategory;

export const IssuesPanel: React.FC<IssuesPanelProps> = ({ issues, busyKey, onFix }) => {
  const [cat, setCat] = useState<CatFilter>('ALL');
  const [showInfo, setShowInfo] = useState(true);
  const [open, setOpen] = useState<Set<string>>(() => new Set(issues.filter((i) => i.severity === 'CRITICAL').map((i) => i.id)));

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: issues.length };
    for (const i of issues) c[i.category] = (c[i.category] || 0) + 1;
    return c;
  }, [issues]);

  const visible = issues.filter((i) => (cat === 'ALL' || i.category === cat) && (showInfo || i.severity !== 'INFO'));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const cats = (['ALL', 'CANNIBALIZATION', 'TARGETING', 'LINKING', 'DATA', 'INVENTORY'] as CatFilter[]).filter((c) => c === 'ALL' || counts[c]);

  if (issues.length === 0) {
    return (
      <div data-testid="cannibalization-alerts-panel" className="rounded-2xl border border-[#E8EAE5] bg-white px-6 py-14 text-center">
        <CheckCircle2 className="w-6 h-6 mx-auto text-[#276A3C]" />
        <p className="mt-2 font-medium text-[#171916]">Aucun problème détecté</p>
        <p className="mt-1 text-sm text-[#60655C]">Ciblage, cannibalisation, maillage et inventaire sont cohérents.</p>
      </div>
    );
  }

  return (
    <section data-testid="cannibalization-alerts-panel" aria-label="Diagnostic" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Filtrer par type" className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-[13px] transition-colors cursor-pointer ${FOCUS} ${
                cat === c ? 'border-[#171916] bg-[#171916] text-white' : 'border-[#E8EAE5] bg-white text-[#383D36] hover:border-[#D5D8D0]'
              }`}
            >
              {c === 'ALL' ? 'Tout' : CATEGORY_LABEL[c]}
              <span className={`tabular-nums text-xs ${cat === c ? 'text-white/70' : 'text-[#6E736B]'}`}>{counts[c]}</span>
            </button>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-[13px] text-[#525650] cursor-pointer select-none">
          <input type="checkbox" checked={showInfo} onChange={(e) => setShowInfo(e.target.checked)} className="w-4 h-4 accent-[#276A3C] cursor-pointer" />
          Afficher les opportunités
        </label>
      </div>

      <ul className="rounded-2xl border border-[#E8EAE5] bg-white divide-y divide-[#EEF0EB]">
        {visible.map((issue) => {
          const isOpen = open.has(issue.id);
          const main = issue.fixes.find((f) => f.primary) || issue.fixes[0];
          const mainIdx = main ? issue.fixes.indexOf(main) : -1;
          return (
            <li
              key={issue.id}
              data-testid={issue.legacyCode ? `cannibalization-alert-${issue.legacyCode}` : `insight-issue-${issue.category.toLowerCase()}`}
              data-issue-id={issue.id}
            >
              <div className="flex items-start gap-3 px-4 sm:px-5 py-3.5">
                <span className={`mt-[7px] w-2 h-2 rounded-full shrink-0 ${SEVERITY_DOT[issue.severity]}`} aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => toggle(issue.id)}
                  aria-expanded={isOpen}
                  className={`min-w-0 flex-1 text-left rounded-md cursor-pointer ${FOCUS}`}
                >
                  <span className="block text-sm font-medium text-[#171916] [overflow-wrap:anywhere]">{issue.title}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#60655C]">
                    <span className={issue.severity === 'CRITICAL' ? 'text-red-700 font-medium' : issue.severity === 'WARNING' ? 'text-amber-800 font-medium' : ''}>
                      {SEVERITY_LABEL[issue.severity]}
                    </span>
                    <span aria-hidden="true">·</span>
                    {CATEGORY_LABEL[issue.category]}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </span>
                </button>
                {main && !isOpen && (
                  <button
                    type="button"
                    onClick={() => onFix(main, fixKey(issue.id, main, mainIdx))}
                    disabled={busyKey !== null}
                    className={`hidden md:inline-flex shrink-0 items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] font-medium text-[#276A3C] hover:bg-[#EBF6E4] disabled:opacity-50 cursor-pointer max-w-[280px] ${FOCUS}`}
                  >
                    {busyKey === fixKey(issue.id, main, mainIdx) ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : fixIcon(main)}
                    <span className="truncate">{main.label}</span>
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 sm:pl-10">
                  <p className="text-sm leading-relaxed text-[#383D36] max-w-[75ch]">{issue.analysis}</p>
                  {issue.evidence.length > 0 && (
                    <dl className="mt-3 grid grid-cols-1 sm:grid-cols-[minmax(0,200px)_1fr] gap-x-6 gap-y-1.5 rounded-xl bg-[#FAFAF8] border border-[#EEF0EB] px-4 py-3 text-[13px]">
                      {issue.evidence.map((e, i) => (
                        <React.Fragment key={i}>
                          <dt className="text-[#60655C] [overflow-wrap:anywhere]">{e.label}</dt>
                          <dd
                            className={`[overflow-wrap:anywhere] mb-1 sm:mb-0 ${
                              e.tone === 'bad' ? 'text-red-800' : e.tone === 'good' ? 'text-[#276A3C]' : 'text-[#171916]'
                            }`}
                          >
                            {e.value}
                          </dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  )}
                  {issue.fixes.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-medium text-[#525650] mb-2">Corriger</p>
                      <div className="flex flex-wrap gap-2">
                        {issue.fixes.map((f, i) => {
                          const key = fixKey(issue.id, f, i);
                          const strong = f === main;
                          return (
                            <button
                              key={key}
                              type="button"
                              data-testid={`insight-fix-${f.kind.toLowerCase()}`}
                              onClick={() => onFix(f, key)}
                              disabled={busyKey !== null}
                              className={`inline-flex items-center gap-1.5 min-h-10 px-3 py-2 rounded-xl text-[13px] font-medium text-left disabled:opacity-50 cursor-pointer transition-colors ${FOCUS} ${
                                strong
                                  ? 'bg-[#92CC64] text-[#171916] hover:bg-[#7DB950]'
                                  : 'border border-[#E8EAE5] bg-white text-[#171916] hover:bg-[#F7F8F5] hover:border-[#D5D8D0]'
                              }`}
                            >
                              {busyKey === key ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : <span className="shrink-0">{fixIcon(f)}</span>}
                              <span className="[overflow-wrap:anywhere]">{f.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
        {visible.length === 0 && <li className="px-5 py-10 text-center text-sm text-[#60655C]">Aucun problème dans ce filtre.</li>}
      </ul>
    </section>
  );
};
