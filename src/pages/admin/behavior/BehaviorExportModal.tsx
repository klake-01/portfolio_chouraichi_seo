import React, { useEffect, useRef, useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { Archive, CheckCircle2, Download, FileSpreadsheet, FileText, Loader2, X } from 'lucide-react';
import {
  DEVICE_LABEL,
  downloadBehaviorExport,
  fmtFileSize,
  PAGE_TYPE_LABEL,
  SOURCE_LABEL,
  type ExportResult,
  type ExportScope,
  type ExportSection,
  type Filters
} from './api';

const SECTION_OPTIONS: Array<{ id: ExportSection; label: string; desc: string }> = [
  { id: 'overview', label: 'Vue d’ensemble', desc: 'KPIs, tendance et sources' },
  { id: 'pages', label: 'Pages', desc: 'Trafic, SEO et conversions' },
  { id: 'sessions', label: 'Sessions', desc: 'Détail des visites et appareils' },
  { id: 'heatmaps', label: 'Heatmaps', desc: 'Défilement, clics et sections' },
  { id: 'funnels', label: 'Funnels', desc: 'Étapes et taux d’abandon' },
  { id: 'journeys', label: 'Parcours', desc: 'Chemins et transitions' },
  { id: 'events', label: 'Événements', desc: 'Interactions et contribution' },
  { id: 'conversions', label: 'Conversions', desc: 'Intentions et leads CRM' }
];

const ALL_SECTIONS: ExportSection[] = SECTION_OPTIONS.map((s) => s.id);

interface BehaviorExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: Filters;
  currentView: ExportSection;
  currentViewLabel: string;
  selectedHeatmapPath?: string;
  selectedFunnelId?: string | null;
}

export const BehaviorExportModal: React.FC<BehaviorExportModalProps> = ({
  open,
  onOpenChange,
  filters,
  currentView,
  currentViewLabel,
  selectedHeatmapPath,
  selectedFunnelId
}) => {
  const [scope, setScope] = useState<ExportScope>('full');
  const [sections, setSections] = useState<ExportSection[]>(ALL_SECTIONS);
  const [includeCompare, setIncludeCompare] = useState<boolean>(filters.compare);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setIncludeCompare(filters.compare);
      setError(null);
      setResult(null);
    } else {
      abortRef.current?.abort();
      abortRef.current = null;
    }
  }, [open, filters.compare]);

  const toggleSection = (id: ExportSection) => {
    setSections((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelected = sections.length === ALL_SECTIONS.length;
  const noneSelected = scope === 'full' && sections.length === 0;

  const activeFilterChips: string[] = [
    `Du ${filters.from} au ${filters.to}`,
    filters.source ? `Source : ${SOURCE_LABEL[filters.source] || filters.source}` : 'Toutes sources',
    filters.device ? `Appareil : ${DEVICE_LABEL[filters.device] || filters.device}` : 'Tous appareils',
    filters.pageType ? `Entrée : ${PAGE_TYPE_LABEL[filters.pageType] || filters.pageType}` : 'Toutes pages d’entrée'
  ];

  const handleConfirm = async () => {
    if (noneSelected || downloading) return;
    setDownloading(true);
    setError(null);
    setResult(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await downloadBehaviorExport(
        filters,
        {
          scope,
          currentView,
          sections: scope === 'full' ? sections : undefined,
          compare: includeCompare,
          selectedHeatmapPath: selectedHeatmapPath || undefined,
          selectedFunnelId: selectedFunnelId || undefined
        },
        controller.signal
      );
      setResult(res);
    } catch (e: any) {
      if (e?.name !== 'AbortError') {
        setError(e?.message || 'Erreur lors de la génération de l’archive.');
      }
    } finally {
      abortRef.current = null;
      setDownloading(false);
    }
  };

  const handleCancelOrClose = () => {
    if (downloading) {
      abortRef.current?.abort();
      setDownloading(false);
    }
    onOpenChange(false);
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={(o) => (!o ? handleCancelOrClose() : onOpenChange(o))}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[70] bg-[#171916]/40 backdrop-blur-[2px]" />
        <RadixDialog.Content
          data-testid="behavior-export-modal"
          className="fixed left-1/2 top-1/2 z-[71] flex max-h-[90vh] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white shadow-[0_24px_64px_-24px_rgba(23,25,22,0.35)] focus:outline-none"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] bg-[#FAFAF8] px-5 py-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EBF6E4] text-[#276A3C]">
                  <Archive className="h-4 w-4" aria-hidden="true" />
                </span>
                <RadixDialog.Title className="font-display text-base font-semibold text-[#171916]">
                  Exporter Analytics &amp; Behavior (.zip)
                </RadixDialog.Title>
              </div>
              <RadixDialog.Description id="behavior-export-desc" className="mt-1 text-xs text-[#525650]">
                Génère une archive ZIP contenant le rapport PDF éditorial et le classeur Excel détaillé.
              </RadixDialog.Description>
            </div>
            <button
              type="button"
              onClick={handleCancelOrClose}
              aria-label="Fermer la fenêtre d’export"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#525650] hover:bg-[#F1F2EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            {/* Active filters summary */}
            <div className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#525650]">Filtres actifs appliqués</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeFilterChips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center rounded-full border border-[#E8EAE5] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#171916]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Scope selector */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-[#171916]">Portée de l’export</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                <label
                  data-testid="export-scope-full"
                  className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                    scope === 'full' ? 'border-[#276A3C] bg-[#F4FAF0]' : 'border-[#E8EAE5] bg-white hover:border-[#C8E5B4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="export-scope"
                    value="full"
                    checked={scope === 'full'}
                    onChange={() => setScope('full')}
                    className="mt-0.5 h-4 w-4 accent-[#276A3C]"
                  />
                  <span>
                    <span className="block text-[13px] font-semibold text-[#171916]">Rapport complet</span>
                    <span className="block text-[11px] text-[#525650]">Toutes les vues · PDF complet + Excel 9 onglets</span>
                  </span>
                </label>

                <label
                  data-testid="export-scope-current"
                  className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                    scope === 'current_view' ? 'border-[#276A3C] bg-[#F4FAF0]' : 'border-[#E8EAE5] bg-white hover:border-[#C8E5B4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="export-scope"
                    value="current_view"
                    checked={scope === 'current_view'}
                    onChange={() => setScope('current_view')}
                    className="mt-0.5 h-4 w-4 accent-[#276A3C]"
                  />
                  <span>
                    <span className="block text-[13px] font-semibold text-[#171916]">Vue actuelle : {currentViewLabel}</span>
                    <span className="block text-[11px] text-[#525650]">Synthèse + données ciblées de l’onglet ouvert</span>
                  </span>
                </label>
              </div>
            </fieldset>

            {/* Section toggles when full scope is selected */}
            {scope === 'full' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171916]">Sections incluses ({sections.length}/8)</span>
                  <button
                    type="button"
                    onClick={() => setSections(allSelected ? [] : ALL_SECTIONS)}
                    className="min-h-[36px] rounded-md px-2 text-xs font-medium text-[#276A3C] hover:bg-[#EBF6E4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C]"
                  >
                    {allSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {SECTION_OPTIONS.map((sec) => {
                    const checked = sections.includes(sec.id);
                    return (
                      <label
                        key={sec.id}
                        className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                          checked ? 'border-[#C8E5B4] bg-[#FAFAF8]' : 'border-[#E8EAE5] bg-white opacity-75'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSection(sec.id)}
                          data-testid={`export-section-${sec.id}`}
                          className="h-4 w-4 shrink-0 accent-[#276A3C]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-[12.5px] font-medium text-[#171916]">{sec.label}</span>
                          <span className="block truncate text-[11px] text-[#60655C]">{sec.desc}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {noneSelected && (
                  <p role="alert" className="text-xs font-medium text-[#B42318]">
                    Sélectionnez au moins une section pour générer le rapport.
                  </p>
                )}
              </div>
            )}

            {/* Comparison toggle */}
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#E8EAE5] bg-white px-3 py-2 text-xs text-[#171916]">
              <input
                type="checkbox"
                checked={includeCompare}
                onChange={(e) => setIncludeCompare(e.target.checked)}
                className="h-4 w-4 accent-[#276A3C]"
              />
              <span>Inclure les variations par rapport à la période précédente</span>
            </label>

            {/* Bundle preview */}
            <div className="rounded-xl border border-[#C8E5B4] bg-[#F4FAF0] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#276A3C]">Contenu de l’archive ZIP</p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#171916]">
                <li className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-[#276A3C]" aria-hidden="true" />
                  <span>
                    <strong>Rapport PDF éditorial (.pdf)</strong> — Mise en page Y.CHOURAICHI, graphiques vectoriels et synthèse
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#276A3C]" aria-hidden="true" />
                  <span>
                    <strong>Classeur Excel structuré (.xlsx)</strong> — Tableaux complets, filtres automatiques et formats natifs
                  </span>
                </li>
              </ul>
            </div>

            {error && (
              <p role="alert" data-testid="behavior-export-error" className="rounded-xl border border-[#FDE2DF] bg-[#FEF3F2] px-3.5 py-2.5 text-xs font-medium text-[#B42318]">
                {error}
              </p>
            )}

            {result && (
              <div
                role="status"
                data-testid="behavior-export-success"
                className="flex items-start gap-2.5 rounded-xl border border-[#C8E5B4] bg-[#EEF5E8] px-3.5 py-2.5 text-xs text-[#276A3C]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold">Archive téléchargée avec succès</p>
                  <p className="mt-0.5 truncate font-mono text-[11px]" title={result.filename}>
                    {result.filename} ({fmtFileSize(result.sizeBytes)})
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8EAE5] bg-[#FAFAF8] px-5 py-3.5">
            <button
              type="button"
              onClick={handleCancelOrClose}
              data-testid="behavior-export-cancel"
              className="min-h-[44px] rounded-xl border border-[#E8EAE5] bg-white px-4 text-[13px] font-medium text-[#525650] hover:bg-[#F1F2EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] sm:min-h-[40px]"
            >
              {downloading ? 'Annuler' : 'Fermer'}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={downloading || noneSelected}
              aria-busy={downloading}
              data-testid="behavior-export-confirm"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#9DE06A] via-[#92CC64] to-[#80BD52] px-5 text-[13px] font-semibold text-[#171916] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 sm:min-h-[40px]"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Génération du PDF et de l’Excel…
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Télécharger l’archive (.zip)
                </>
              )}
            </button>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
};
