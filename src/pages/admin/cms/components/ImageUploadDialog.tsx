import React, { useEffect, useMemo, useState } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { CheckCircle2, ChevronDown, CircleAlert, Info, Loader2, Plus, X } from 'lucide-react';
import { FALLBACK_MEDIA_DEFAULTS, type MediaSeoFields, isGenericFilename, loadMediaDefaults, slugifyFilename, suggestFilename } from '../mediaUpload';

export interface ImageSeoContext {
  title?: string | null;
  focusKeyword?: string | null;
  /** Article keyword cluster, offered as one-click keyword chips. */
  keywords?: string[];
  language?: 'fr' | 'en';
}

interface Props {
  file: File | null;
  purpose?: 'inline' | 'banner';
  context?: ImageSeoContext;
  onCancel: () => void;
  /** Resolves when the upload succeeded; rejects with a message to show in the dialog. */
  onConfirm: (fields: MediaSeoFields) => Promise<void>;
}

const FIELD =
  'mt-1 w-full rounded-lg border border-[#E8EAE5] bg-white px-3 text-sm text-[#171916] placeholder:text-[#9A9E96] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/35';
const LABEL = 'block text-xs font-medium text-[#525650]';
const ALT_MAX = 125;

const formatBytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

/**
 * Pre-upload dialog: everything that makes an image findable and properly credited is decided
 * before the file is processed, because it is written into the file names and embedded metadata.
 */
export const ImageUploadDialog: React.FC<Props> = ({ file, purpose = 'inline', context = {}, onCancel, onConfirm }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [filename, setFilename] = useState('');
  const [altText, setAltText] = useState('');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordDraft, setKeywordDraft] = useState('');
  const [rights, setRights] = useState(FALLBACK_MEDIA_DEFAULTS);
  const [rightsOpen, setRightsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSvg = file?.type === 'image/svg+xml';
  const isBanner = purpose === 'banner';
  const isEn = context.language === 'en';

  // Reset for every new file.
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    setDims(null);
    setFilename(suggestFilename(file.name, context));
    setAltText('');
    setTitle('');
    setCaption('');
    setKeywords(context.focusKeyword ? [context.focusKeyword] : []);
    setKeywordDraft('');
    setError(null);
    setBusy(false);
    const img = new Image();
    img.onload = () => setDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = url;
    loadMediaDefaults().then(setRights);
    return () => URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const addKeyword = (raw: string) => {
    const parts = raw.split(/[,;\n]/).map((k) => k.trim().replace(/\s+/g, ' ')).filter(Boolean);
    if (!parts.length) return;
    setKeywords((prev) => {
      const next = [...prev];
      for (const p of parts) if (!next.some((k) => k.toLowerCase() === p.toLowerCase()) && next.length < 20) next.push(p.slice(0, 64));
      return next;
    });
    setKeywordDraft('');
  };

  const suggestions = useMemo(
    () => (context.keywords || []).filter((k) => k && !keywords.some((x) => x.toLowerCase() === k.toLowerCase())).slice(0, 8),
    [context.keywords, keywords]
  );

  const alt = altText.trim();
  const focus = (context.focusKeyword || '').trim().toLowerCase();
  const checks = [
    { ok: alt.length >= 5, label: 'Texte alternatif renseigné', tip: 'Décrivez ce que montre l’image, en une phrase.' },
    { ok: alt.length <= ALT_MAX, label: `Alt de ${ALT_MAX} caractères maximum`, tip: 'Les lecteurs d’écran coupent les alt trop longs.' },
    { ok: !focus || alt.toLowerCase() !== focus, label: 'L’alt décrit l’image, pas seulement le mot-clé', tip: 'Un alt réduit au mot-clé est du bourrage.' },
    { ok: filename.length >= 6 && !isGenericFilename(filename), label: 'Nom de fichier descriptif', tip: 'Ex. « audit-seo-rapport-core-web-vitals ».' },
    ...(isBanner && dims ? [{ ok: dims.w >= 1200, label: 'Bannière d’au moins 1200 px de large', tip: `${dims.w} px : Google Discover et les aperçus sociaux demandent 1200 px.` }] : []),
    ...(!isBanner && dims ? [{ ok: dims.w >= 480, label: 'Image d’au moins 480 px de large', tip: `${dims.w} px : elle paraîtra floue sur mobile.` }] : [])
  ];
  const blocking = alt.length < 5 || alt.length > 255;

  const submit = async () => {
    if (!file || blocking) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm({
        seoFilename: slugifyFilename(filename) || 'image',
        altText: alt,
        title: title.trim(),
        caption: caption.trim(),
        keywords: keywordDraft.trim() ? [...keywords, keywordDraft.trim()] : keywords,
        creator: rights.creator.trim(),
        creditLine: rights.creditLine.trim(),
        copyrightNotice: rights.copyrightNotice.trim(),
        licenseUrl: rights.licenseUrl.trim(),
        language: context.language
      });
    } catch (e: any) {
      setError(e?.message || 'Échec de l’envoi.');
      setBusy(false);
    }
  };

  return (
    <RadixDialog.Root open={Boolean(file)} onOpenChange={(open) => !open && !busy && onCancel()}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-[#171916]/35 p-2 sm:items-center sm:p-6">
          <RadixDialog.Content
            className="dialog-panel flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_64px_-24px_rgba(23,25,22,0.45)] focus:outline-none"
            data-testid="image-upload-dialog"
            onEscapeKeyDown={(e) => busy && e.preventDefault()}
            onPointerDownOutside={(e) => busy && e.preventDefault()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] px-5 py-4">
              <div className="min-w-0">
                <RadixDialog.Title className="font-display text-base font-semibold text-[#171916]">
                  {isBanner ? 'Importer la bannière' : 'Importer une image'}
                </RadixDialog.Title>
                <RadixDialog.Description className="mt-0.5 text-sm text-[#60655C]">
                  Ces informations sont écrites dans le nom des fichiers et dans leurs métadonnées (XMP, IPTC, EXIF).
                </RadixDialog.Description>
              </div>
              <RadixDialog.Close disabled={busy} aria-label="Fermer" className="rounded-md p-1.5 text-[#60655C] hover:bg-[#F1F2EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]">
                <X className="h-4 w-4" />
              </RadixDialog.Close>
            </div>

            <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              {/* Preview + checks */}
              <div className="space-y-3 border-b border-[#E8EAE5] bg-[#FAFAF8] p-5 md:border-b-0 md:border-r">
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-[#E8EAE5] bg-[conic-gradient(#F1F2EE_25%,#FAFAF8_0_50%,#F1F2EE_0_75%,#FAFAF8_0)] bg-[length:14px_14px]">
                  {preview && <img src={preview} alt="" className="max-h-full max-w-full object-contain" />}
                </div>
                {file && (
                  <p className="text-xs text-[#60655C]">
                    <span className="block truncate font-medium text-[#525650]" title={file.name}>
                      {file.name}
                    </span>
                    <span className="tabular-nums">
                      {dims ? `${dims.w}×${dims.h} px · ` : ''}
                      {formatBytes(file.size)}
                    </span>
                  </p>
                )}
                {!isSvg && (
                  <p className="flex gap-2 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-[#525650] ring-1 ring-[#E8EAE5]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-hidden="true" />
                    <span>
                      Les données de l’appareil photo et la position GPS sont supprimées. L’image est déclinée en AVIF et WebP aux largeurs 480, 768, 1200 et 1600 px.
                    </span>
                  </p>
                )}
                <ul className="space-y-1.5" data-testid="image-upload-checks">
                  {checks.map((c) => (
                    <li key={c.label} className="flex items-start gap-2 text-xs">
                      {c.ok ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276A3C]" aria-label="Validé" />
                      ) : (
                        <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B54708]" aria-label="À revoir" />
                      )}
                      <span>
                        <span className={c.ok ? 'text-[#525650]' : 'font-medium text-[#171916]'}>{c.label}</span>
                        {!c.ok && <span className="block text-[#60655C]">{c.tip}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Fields */}
              <div className="space-y-4 p-5">
                <label className={LABEL}>
                  Nom de fichier
                  <span className="mt-1 flex items-stretch overflow-hidden rounded-lg border border-[#E8EAE5] focus-within:border-[#276A3C] focus-within:ring-2 focus-within:ring-[#92CC64]/35">
                    <input
                      value={filename}
                      onChange={(e) => setFilename(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                      onBlur={() => setFilename((f) => slugifyFilename(f))}
                      className="h-10 min-w-0 flex-1 bg-white px-3 font-mono text-[13px] text-[#171916] focus:outline-none"
                      data-testid="image-upload-filename"
                    />
                    <span className="flex items-center border-l border-[#E8EAE5] bg-[#FAFAF8] px-2.5 font-mono text-[12px] text-[#60655C]">-xxxx.webp</span>
                  </span>
                </label>

                <label className={LABEL}>
                  <span className="flex justify-between">
                    <span>
                      Texte alternatif <span className="text-[#B42318]">*</span>
                    </span>
                    <span className={alt.length > ALT_MAX ? 'text-[#B54708]' : 'text-[#9A9E96]'}>
                      {alt.length}/{ALT_MAX}
                    </span>
                  </span>
                  <textarea
                    value={altText}
                    onChange={(e) => setAltText(e.target.value.slice(0, 255))}
                    rows={2}
                    autoFocus
                    placeholder={isEn ? 'Describe what the image shows' : 'Décrivez ce que montre l’image'}
                    className={`${FIELD} resize-none py-2 leading-snug`}
                    data-testid="image-upload-alt"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={LABEL}>
                    Titre
                    <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 150))} className={`${FIELD} h-10`} data-testid="image-upload-title" />
                  </label>
                  <label className={LABEL}>
                    Légende
                    <input value={caption} onChange={(e) => setCaption(e.target.value.slice(0, 300))} className={`${FIELD} h-10`} data-testid="image-upload-caption" />
                  </label>
                </div>

                <div>
                  <label className={LABEL} htmlFor="image-upload-keyword">
                    Mots-clés <span className="font-normal text-[#9A9E96]">(Entrée ou virgule pour ajouter)</span>
                  </label>
                  <div className="mt-1 flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-[#E8EAE5] bg-white px-2 py-1.5 focus-within:border-[#276A3C] focus-within:ring-2 focus-within:ring-[#92CC64]/35">
                    {keywords.map((k) => (
                      <span key={k} className="inline-flex items-center gap-1 rounded-md bg-[#EEF5E8] py-0.5 pl-2 pr-1 text-xs font-medium text-[#276A3C]">
                        {k}
                        <button type="button" aria-label={`Retirer ${k}`} onClick={() => setKeywords((p) => p.filter((x) => x !== k))} className="rounded p-0.5 hover:bg-[#DCEBD0]">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      id="image-upload-keyword"
                      value={keywordDraft}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/[,;]/.test(v)) addKeyword(v);
                        else setKeywordDraft(v);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addKeyword(keywordDraft);
                        } else if (e.key === 'Backspace' && !keywordDraft && keywords.length) {
                          setKeywords((p) => p.slice(0, -1));
                        }
                      }}
                      onBlur={() => addKeyword(keywordDraft)}
                      className="h-7 min-w-[8rem] flex-1 bg-transparent px-1 text-sm focus:outline-none"
                      data-testid="image-upload-keyword-input"
                    />
                  </div>
                  {suggestions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addKeyword(s)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-dashed border-[#D5D8D0] px-2 text-xs text-[#525650] hover:border-[#92CC64] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                        >
                          <Plus className="h-3 w-3" /> {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E8EAE5]">
                  <button
                    type="button"
                    onClick={() => setRightsOpen((v) => !v)}
                    aria-expanded={rightsOpen}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                    data-testid="image-upload-rights-toggle"
                  >
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-[#171916]">Crédit et droits</span>
                      <span className="block truncate text-xs text-[#60655C]">
                        {rights.creator} · {rights.copyrightNotice}
                      </span>
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-[#60655C] transition-transform duration-300 ${rightsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {rightsOpen && (
                    <div className="grid gap-3 border-t border-[#E8EAE5] p-3.5 sm:grid-cols-2">
                      <label className={LABEL}>
                        Créateur
                        <input value={rights.creator} onChange={(e) => setRights({ ...rights, creator: e.target.value.slice(0, 120) })} className={`${FIELD} h-9`} data-testid="image-upload-creator" />
                      </label>
                      <label className={LABEL}>
                        Ligne de crédit
                        <input value={rights.creditLine} onChange={(e) => setRights({ ...rights, creditLine: e.target.value.slice(0, 160) })} className={`${FIELD} h-9`} />
                      </label>
                      <label className={LABEL}>
                        Mention de copyright
                        <input value={rights.copyrightNotice} onChange={(e) => setRights({ ...rights, copyrightNotice: e.target.value.slice(0, 200) })} className={`${FIELD} h-9`} />
                      </label>
                      <label className={LABEL}>
                        Page de licence
                        <input value={rights.licenseUrl} onChange={(e) => setRights({ ...rights, licenseUrl: e.target.value.slice(0, 500) })} className={`${FIELD} h-9 font-mono text-[12px]`} />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8EAE5] px-5 py-3.5">
              {error && (
                <p role="alert" className="mr-auto text-sm text-[#B42318]" data-testid="image-upload-error">
                  {error}
                </p>
              )}
              <button type="button" onClick={onCancel} disabled={busy} className="inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-medium text-[#525650] hover:bg-[#F1F2EE] disabled:opacity-50">
                Annuler
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={busy || blocking}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#92CC64] px-4 text-sm font-semibold text-[#171916] hover:bg-[#7DB950] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-1"
                data-testid="image-upload-confirm"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Optimisation…' : isSvg ? 'Importer' : 'Optimiser et importer'}
              </button>
            </div>
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
};
