import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Images, Loader2, RefreshCw, Trash2, X, Check, UploadCloud } from 'lucide-react';
import { CmsMediaAsset } from '../types';
import { ImageUploadDialog, type ImageSeoContext } from './ImageUploadDialog';
import { uploadMedia } from '../mediaUpload';

/** Recommended banner geometry: matches the public article hero and Open Graph cards. */
export const BANNER_RECOMMENDED = { width: 1600, height: 840 };
const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif';

export const bannerSrc = (asset?: Pick<CmsMediaAsset, 'webpUrl' | 'publicUrl'> | null) =>
  asset ? asset.webpUrl || asset.publicUrl : '';

interface ArticleBannerFieldProps {
  asset: CmsMediaAsset | null;
  /** When set, uploads and library picks are linked to the article as FEATURED media. */
  articleId?: string;
  onChange: (asset: CmsMediaAsset | null) => void;
  onError?: (message: string) => void;
  /** `canvas` sits above the title in the editor; `compact` fits a form. */
  variant?: 'canvas' | 'compact';
  /** Article context for the upload dialog's suggestions (file name, keywords, language). */
  seoContext?: ImageSeoContext;
}

export const ArticleBannerField: React.FC<ArticleBannerFieldProps> = ({ asset, articleId, onChange, onError, variant = 'canvas', seoContext }) => {
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [alt, setAlt] = useState(asset?.altText || '');
  const [altState, setAltState] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    setAlt(asset?.altText || '');
    setAltState('idle');
  }, [asset?.id]);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) {
      onError?.('Format non pris en charge : utilisez JPG, PNG, WebP ou AVIF.');
      return;
    }
    // Alt, title, keywords and rights are chosen in the SEO dialog before processing.
    setPendingFile(file);
  };

  const pickFromLibrary = async (picked: CmsMediaAsset) => {
    setPickerOpen(false);
    if (articleId) {
      await fetch(`/api/v1/admin/media/${picked.id}/link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ articleId, usageRole: 'FEATURED' })
      }).catch(() => undefined);
    }
    onChange(picked);
  };

  const saveAlt = async () => {
    if (!asset) return;
    const next = alt.trim();
    if (!next || next === asset.altText) return;
    setAltState('saving');
    const res = await fetch(`/api/v1/admin/media/${asset.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ altText: next })
    }).catch(() => null);
    if (res?.ok) {
      setAltState('saved');
      onChange({ ...asset, altText: next });
    } else {
      setAltState('idle');
      onError?.('Texte alternatif non enregistré.');
    }
  };

  const uploadDialog = (
    <ImageUploadDialog
      file={pendingFile}
      purpose="banner"
      context={seoContext}
      onCancel={() => !busy && setPendingFile(null)}
      onConfirm={async (fields) => {
        setBusy(true);
        try {
          onChange(await uploadMedia(pendingFile!, { ...fields, articleId, usageRole: 'FEATURED' }));
          setPendingFile(null);
        } finally {
          setBusy(false);
        }
      }}
    />
  );

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT}
      className="sr-only"
      tabIndex={-1}
      data-testid="banner-upload-input"
      onChange={(e) => {
        handleFile(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );
  const fileControls = (
    <>
      {fileInput}
      {uploadDialog}
    </>
  );

  const dropProps = {
    onDragOver: (e: React.DragEvent) => {
      if (!Array.from(e.dataTransfer.types).includes('Files')) return;
      e.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e: React.DragEvent) => {
      if (!e.dataTransfer.files?.length) return;
      e.preventDefault();
      setDragOver(false);
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const actionBtn =
    'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] disabled:opacity-50';

  const picker = pickerOpen && (
    <MediaLibraryPicker selectedId={asset?.id} onClose={() => setPickerOpen(false)} onPick={pickFromLibrary} />
  );

  if (!asset) {
    return (
      <div data-testid="article-banner-field" {...dropProps}>
        {fileControls}
        <div
          className={`flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-dashed px-4 ${variant === 'canvas' ? 'py-4' : 'py-3.5'} transition-colors ${
            dragOver ? 'border-[#92CC64] bg-[#F4FAF0]' : 'border-[#D5D8D0] bg-white hover:border-[#BFC4B9]'
          }`}
        >
          <span className="flex items-center gap-3 min-w-0 flex-1">
            <span className="grid place-items-center w-9 h-9 shrink-0 rounded-lg bg-[#F1F2EE] text-[#525650]">
              {busy ? <Loader2 className="w-4 h-4 animate-spin text-[#276A3C]" /> : <ImagePlus className="w-4 h-4" />}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-[#171916]">{busy ? 'Optimisation WebP / AVIF…' : 'Bannière de l’article'}</span>
              <span className="block text-xs text-[#72776E]">
                Glissez une image ou importez-la · {BANNER_RECOMMENDED.width}×{BANNER_RECOMMENDED.height} px conseillé
              </span>
            </span>
          </span>
          <span className="flex gap-1.5 shrink-0">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              data-testid="banner-upload-btn"
              className={`${actionBtn} bg-[#171916] text-white hover:bg-[#2A2E28]`}
            >
              <UploadCloud className="w-3.5 h-3.5" /> Importer
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPickerOpen(true)}
              data-testid="banner-library-btn"
              className={`${actionBtn} border border-[#E8EAE5] bg-white text-[#171916] hover:bg-[#F7F8F5]`}
            >
              <Images className="w-3.5 h-3.5" /> Médiathèque
            </button>
          </span>
        </div>
        {picker}
      </div>
    );
  }

  const tooSmall = (asset.width || 0) > 0 && (asset.width || 0) < 1200;

  return (
    <div data-testid="article-banner-field" className="space-y-2" {...dropProps}>
      {fileControls}
      <figure className={`group relative overflow-hidden rounded-xl border border-[#E8EAE5] bg-[#F1F2EE] ${variant === 'canvas' ? 'aspect-[40/21]' : 'aspect-[40/21] max-h-48'}`}>
        <img src={bannerSrc(asset)} alt={asset.altText} className="absolute inset-0 w-full h-full object-cover" data-testid="article-banner-preview" />
        {(busy || dragOver) && (
          <div className="absolute inset-0 grid place-items-center bg-[#171916]/55 text-white text-sm font-medium">
            {busy ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Optimisation…
              </span>
            ) : (
              'Déposer pour remplacer'
            )}
          </div>
        )}
        <div className="absolute right-2 top-2 flex gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
          <button type="button" data-testid="banner-replace-btn" onClick={() => inputRef.current?.click()} disabled={busy} className={`${actionBtn} bg-white/95 text-[#171916] shadow-[0_2px_8px_rgba(23,25,22,0.16)] hover:bg-white`}>
            <RefreshCw className="w-3.5 h-3.5" /> Remplacer
          </button>
          <button type="button" data-testid="banner-library-btn" onClick={() => setPickerOpen(true)} disabled={busy} className={`${actionBtn} bg-white/95 text-[#171916] shadow-[0_2px_8px_rgba(23,25,22,0.16)] hover:bg-white`}>
            <Images className="w-3.5 h-3.5" /> Médiathèque
          </button>
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={busy}
            aria-label="Retirer la bannière"
            title="Retirer la bannière"
            data-testid="banner-remove-btn"
            className={`${actionBtn} w-8 justify-center px-0 bg-white/95 text-red-700 shadow-[0_2px_8px_rgba(23,25,22,0.16)] hover:bg-white`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </figure>
      <div className="flex items-center gap-2">
        <label htmlFor={`banner-alt-${asset.id}`} className="shrink-0 text-xs font-medium text-[#525650]">
          Texte alternatif
        </label>
        <input
          id={`banner-alt-${asset.id}`}
          value={alt}
          maxLength={255}
          onChange={(e) => {
            setAlt(e.target.value);
            setAltState('idle');
          }}
          onBlur={saveAlt}
          onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
          placeholder="Décrivez l’image pour les lecteurs d’écran et Google Images"
          data-testid="banner-alt-input"
          className="min-w-0 flex-1 h-8 px-2.5 bg-white border border-[#E8EAE5] rounded-lg text-xs text-[#171916] placeholder:text-[#9CA39B] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
        />
        <span className="w-14 shrink-0 text-[11px] text-[#72776E]" aria-live="polite">
          {altState === 'saving' ? 'Envoi…' : altState === 'saved' ? 'Enregistré' : ''}
        </span>
      </div>
      {tooSmall && (
        <p className="text-[11px] text-amber-800">
          Image de {asset.width} px de large : visez {BANNER_RECOMMENDED.width} px pour un rendu net sur écran Retina.
        </p>
      )}
      {picker}
    </div>
  );
};

/** Grid of uploaded raster images; picking one returns the asset. */
const MediaLibraryPicker: React.FC<{ selectedId?: string; onClose: () => void; onPick: (asset: CmsMediaAsset) => void }> = ({
  selectedId,
  onClose,
  onPick
}) => {
  const [assets, setAssets] = useState<CmsMediaAsset[] | null>(null);
  const [query, setQuery] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/v1/admin/media', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => !cancelled && setAssets((d.data || []).filter((a: CmsMediaAsset) => a.mimeType.startsWith('image/') && a.mimeType !== 'image/svg+xml')))
      .catch(() => !cancelled && setAssets([]));
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    dialogRef.current?.focus();
    return () => {
      cancelled = true;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const visible = (assets || []).filter((a) => !q || `${a.seoFilename} ${a.altText}`.toLowerCase().includes(q));

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-[#171916]/40 p-0 sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Choisir une bannière"
        data-testid="banner-library-dialog"
        className="w-full sm:max-w-3xl max-h-[85vh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl shadow-[0_24px_64px_-16px_rgba(23,25,22,0.35)] focus:outline-none"
      >
        <div className="flex items-center gap-3 px-5 h-14 border-b border-[#E8EAE5] shrink-0">
          <h2 className="text-sm font-semibold text-[#171916]">Choisir une bannière</h2>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom ou alt"
            className="ml-auto w-48 sm:w-64 h-8 px-2.5 bg-[#FAFAF8] border border-[#E8EAE5] rounded-lg text-xs focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
          />
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid place-items-center w-8 h-8 rounded-lg text-[#525650] hover:bg-[#F1F2EE] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {assets === null ? (
            <p className="py-10 text-center text-sm text-[#72776E]">
              <Loader2 className="inline w-4 h-4 mr-2 animate-spin" />
              Chargement de la médiathèque…
            </p>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#72776E]">{assets.length ? 'Aucune image ne correspond.' : 'La médiathèque est vide : importez une image.'}</p>
          ) : (
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {visible.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => onPick(a)}
                    className={`group w-full text-left rounded-xl border p-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                      a.id === selectedId ? 'border-[#276A3C] bg-[#F4FAF0]' : 'border-[#E8EAE5] hover:border-[#BFC4B9]'
                    }`}
                  >
                    <span className="relative block aspect-[40/21] overflow-hidden rounded-lg bg-[#F1F2EE]">
                      <img src={bannerSrc(a)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      {a.id === selectedId && (
                        <span className="absolute right-1.5 top-1.5 grid place-items-center w-6 h-6 rounded-full bg-[#276A3C] text-white">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </span>
                    <span className="block mt-1.5 px-0.5 text-xs text-[#171916] truncate">{a.seoFilename}</span>
                    <span className="block px-0.5 text-[11px] text-[#72776E] tabular-nums">
                      {a.width && a.height ? `${a.width}×${a.height}` : 'Dimensions inconnues'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
