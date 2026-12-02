import React, { useEffect, useMemo, useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { Loader2, Search, X } from 'lucide-react';
import type { CmsMediaAsset } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (asset: CmsMediaAsset) => void;
  title?: string;
}

const formatBytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

/** Library picker used by image blocks: searchable grid of every uploaded image, shown whole. */
export const MediaLibraryPicker: React.FC<Props> = ({ open, onClose, onPick, title = 'Choisir dans la bibliothèque' }) => {
  const [assets, setAssets] = useState<CmsMediaAsset[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setError(null);
    fetch('/api/v1/admin/media', { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => {
        if (!j?.success) throw new Error(j?.error?.message || 'Chargement impossible');
        setAssets(j.data || []);
      })
      .catch((e) => {
        setError(e.message || 'Chargement impossible');
        setAssets((a) => a || []);
      });
  }, [open]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (assets || []).filter((a) => !q || [a.filename, a.seoFilename, a.altText, a.title, a.caption, ...(a.keywords || [])].some((v) => v?.toLowerCase().includes(q)));
  }, [assets, query]);

  return (
    <RadixDialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-[#171916]/35 p-2 sm:items-center sm:p-6">
          <RadixDialog.Content
            aria-describedby={undefined}
            className="dialog-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_64px_-24px_rgba(23,25,22,0.45)] focus:outline-none"
            data-testid="media-library-picker"
          >
            <div className="flex items-center gap-3 border-b border-[#E8EAE5] px-5 py-3.5">
              <RadixDialog.Title className="font-display text-base font-semibold text-[#171916]">{title}</RadixDialog.Title>
              <div className="relative ml-auto w-full max-w-xs">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nom, alt, mot-clé…"
                  aria-label="Rechercher une image"
                  autoFocus
                  className="h-9 w-full rounded-lg border border-[#E8EAE5] bg-white pl-8 pr-2.5 text-sm placeholder:text-[#9A9E96] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30"
                  data-testid="media-library-search"
                />
              </div>
              <RadixDialog.Close aria-label="Fermer" className="rounded-md p-1.5 text-[#60655C] hover:bg-[#F1F2EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]">
                <X className="h-4 w-4" />
              </RadixDialog.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {!assets ? (
                <p className="flex items-center justify-center gap-2 py-16 text-sm text-[#60655C]">
                  <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
                </p>
              ) : error && !assets.length ? (
                <p className="py-16 text-center text-sm text-[#B42318]">{error}</p>
              ) : visible.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#60655C]">{query ? 'Aucune image ne correspond.' : 'La bibliothèque est vide.'}</p>
              ) : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {visible.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => onPick(a)}
                        className="group block w-full overflow-hidden rounded-xl border border-[#E8EAE5] bg-white text-left transition-[border-color,box-shadow] hover:border-[#C8E5B4] hover:shadow-[0_8px_22px_-14px_rgba(39,106,60,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                        data-testid={`media-library-pick-${a.id}`}
                      >
                        <span className="block aspect-[16/10] bg-[conic-gradient(#F1F2EE_25%,#FAFAF8_0_50%,#F1F2EE_0_75%,#FAFAF8_0)] bg-[length:12px_12px]">
                          <img src={a.webpUrl || a.publicUrl} alt={a.altText || ''} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                        </span>
                        <span className="block border-t border-[#EEF0EB] px-2.5 py-2">
                          <span className="block truncate text-xs font-medium text-[#171916]">{a.title || a.altText || a.seoFilename}</span>
                          <span className="block truncate text-[11px] tabular-nums text-[#60655C]">
                            {a.width && a.height ? `${a.width}×${a.height}` : a.mimeType.replace('image/', '').toUpperCase()} · {formatBytes(a.fileSizeBytes)}
                            {!a.altText?.trim() && <span className="text-[#8A5A00]"> · alt manquant</span>}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
};
