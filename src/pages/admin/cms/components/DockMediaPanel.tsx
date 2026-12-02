import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, ImagePlus, Loader2, Search, Star, UploadCloud, X } from 'lucide-react';
import type { CmsMediaAsset } from '../types';

interface Props {
  articleId: string;
  /** Media ids currently placed in the article body. */
  usedInContent: Set<string>;
  featuredImageId: string | null;
  isUploading: boolean;
  /** Bump to reload the library (after an upload elsewhere in the editor). */
  refreshKey: number;
  onUpload: (file: File) => void;
  onInsert: (asset: CmsMediaAsset) => void;
  onSetFeatured: (asset: CmsMediaAsset | null) => void;
}

type Scope = 'article' | 'library';

const formatBytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);
const thumb = (a: CmsMediaAsset) => a.webpUrl || a.publicUrl;
const ALT_IDEAL = 125;

/**
 * Editor media dock: this article's images and the whole library, searchable, shown at their real
 * proportions, with alt text editing and one-click insertion.
 */
export const DockMediaPanel: React.FC<Props> = ({ articleId, usedInContent, featuredImageId, isUploading, refreshKey, onUpload, onInsert, onSetFeatured }) => {
  const [assets, setAssets] = useState<CmsMediaAsset[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [scope, setScope] = useState<Scope>('article');
  const [query, setQuery] = useState('');
  const [missingAltOnly, setMissingAltOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch('/api/v1/admin/media', { credentials: 'include' });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      setAssets(json.data || []);
    } catch (err: any) {
      setLoadError(err.message || 'Chargement impossible');
      setAssets((prev) => prev || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const inArticle = useCallback(
    (a: CmsMediaAsset) => usedInContent.has(a.id) || featuredImageId === a.id || Boolean(a.articleMedia?.some((m) => m.articleId === articleId)),
    [usedInContent, featuredImageId, articleId]
  );

  const counts = useMemo(() => ({ article: (assets || []).filter(inArticle).length, library: (assets || []).length }), [assets, inArticle]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (assets || []).filter(
      (a) =>
        (scope === 'library' || inArticle(a)) &&
        (!missingAltOnly || !a.altText?.trim()) &&
        (!q || [a.filename, a.seoFilename, a.altText, a.title, a.caption].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [assets, scope, query, missingAltOnly, inArticle]);

  const selected = assets?.find((a) => a.id === selectedId) || null;

  const pickFile = (file?: File | null) => {
    if (file) onUpload(file);
  };

  if (selected) {
    return (
      <MediaDetail
        asset={selected}
        inContent={usedInContent.has(selected.id)}
        isFeatured={featuredImageId === selected.id}
        onBack={() => setSelectedId(null)}
        onSaved={(next) => setAssets((prev) => (prev || []).map((a) => (a.id === next.id ? { ...a, ...next } : a)))}
        onInsert={() => {
          onInsert(selected);
          setSelectedId(null);
        }}
        onSetFeatured={onSetFeatured}
      />
    );
  }

  return (
    <div className="space-y-3" data-testid="dock-panel-media">
      {/* Upload */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pickFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex items-center gap-3 rounded-xl border border-dashed px-3.5 py-3 text-left transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-[#92CC64] ${
          dragOver ? 'border-[#92CC64] bg-[#F4FAF0]' : 'border-[#D5D8D0] bg-[#FAFAF8] hover:border-[#92CC64]'
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#276A3C] shadow-[0_1px_2px_rgba(23,25,22,0.08)]">
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
        </span>
        <span className="min-w-0 text-xs text-[#525650]">
          <span className="block text-[13px] font-semibold text-[#171916]">{isUploading ? 'Optimisation WebP/AVIF…' : 'Importer une image'}</span>
          Glisser-déposer ou cliquer · insérée après le bloc actif
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
          data-testid="dock-media-upload-input"
          disabled={isUploading}
          className="sr-only"
          onChange={(e) => {
            pickFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>

      {/* Scope */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F4F5F1] p-1" role="tablist" aria-label="Médias affichés">
        {(
          [
            ['article', 'Cet article', counts.article],
            ['library', 'Bibliothèque', counts.library]
          ] as const
        ).map(([key, label, n]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={scope === key}
            onClick={() => setScope(key)}
            className={`flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
              scope === key ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
            }`}
            data-testid={`dock-media-scope-${key}`}
          >
            {label} <span className="tabular-nums text-[#9A9E96]">{assets ? n : '…'}</span>
          </button>
        ))}
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nom, alt, légende…"
            aria-label="Rechercher un média"
            className="h-9 w-full rounded-lg border border-[#E8EAE5] bg-white pl-8 pr-2.5 text-[13px] text-[#171916] placeholder:text-[#9A9E96] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30"
            data-testid="dock-media-search"
          />
        </div>
        <button
          type="button"
          onClick={() => setMissingAltOnly((v) => !v)}
          aria-pressed={missingAltOnly}
          className={`h-9 shrink-0 rounded-lg border px-2.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
            missingAltOnly ? 'border-[#F3DEB4] bg-[#FFF8EB] text-[#8A5A00]' : 'border-[#E8EAE5] bg-white text-[#525650] hover:border-[#D5D8D0]'
          }`}
          data-testid="dock-media-missing-alt"
        >
          Sans alt
        </button>
      </div>

      {/* Grid */}
      {!assets ? (
        <div className="grid grid-cols-2 gap-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-[#EEF0EB]" />
          ))}
        </div>
      ) : loadError && assets.length === 0 ? (
        <p className="rounded-lg bg-[#FEF3F2] px-3 py-3 text-xs text-[#B42318]">
          {loadError}.{' '}
          <button type="button" onClick={load} className="font-semibold underline">
            Réessayer
          </button>
        </p>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-[#EEF0EB] px-3 py-6 text-center">
          <p className="text-[13px] font-medium text-[#171916]">
            {query || missingAltOnly ? 'Aucun média ne correspond.' : scope === 'article' ? 'Aucune image dans cet article.' : 'La bibliothèque est vide.'}
          </p>
          {scope === 'article' && !query && !missingAltOnly && counts.library > 0 && (
            <button type="button" onClick={() => setScope('library')} className="mt-1.5 text-xs font-semibold text-[#276A3C] hover:underline">
              Choisir dans la bibliothèque ({counts.library})
            </button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-2" data-testid="dock-media-grid">
          {visible.map((a) => {
            const used = usedInContent.has(a.id);
            const featured = featuredImageId === a.id;
            const noAlt = !a.altText?.trim();
            return (
              <li key={a.id} data-testid={`dock-media-item-${a.id}`}>
                <div className="group relative overflow-hidden rounded-lg border border-[#E8EAE5] bg-[#F4F5F1] transition-[border-color,box-shadow] hover:border-[#C8E5B4] hover:shadow-[0_6px_18px_-12px_rgba(39,106,60,0.5)] focus-within:border-[#92CC64]">
                  <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className="block w-full text-left focus:outline-none"
                    aria-label={`Détails de ${a.seoFilename}`}
                    data-testid={`dock-media-open-${a.id}`}
                  >
                    {/* Whole image, never cropped: contain inside a fixed 16:10 frame on a transparency checker. */}
                    <span className="block aspect-[16/10] bg-[conic-gradient(#F1F2EE_25%,#FAFAF8_0_50%,#F1F2EE_0_75%,#FAFAF8_0)] bg-[length:12px_12px]">
                      <img src={thumb(a)} alt={a.altText || ''} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                    </span>
                    <span className="block border-t border-[#EEF0EB] bg-white px-2 py-1.5">
                      <span className="block truncate text-[11px] font-medium text-[#171916]">{a.title || a.seoFilename}</span>
                      <span className="block truncate text-[10px] tabular-nums text-[#60655C]">
                        {a.width && a.height ? `${a.width}×${a.height}` : a.mimeType.replace('image/', '').toUpperCase()} · {formatBytes(a.fileSizeBytes)}
                      </span>
                    </span>
                  </button>
                  <span className="pointer-events-none absolute left-1.5 top-1.5 flex flex-wrap gap-1">
                    {featured && <span className="rounded bg-[#171916]/85 px-1.5 py-0.5 text-[10px] font-medium text-white">Bannière</span>}
                    {used && <span className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-[#276A3C]">Dans le texte</span>}
                    {noAlt && <span className="rounded bg-[#FFF8EB]/95 px-1.5 py-0.5 text-[10px] font-medium text-[#8A5A00]">Alt manquant</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInsert(a)}
                    className="absolute right-1.5 top-1.5 inline-flex h-7 items-center gap-1 rounded-md bg-white/95 px-2 text-[11px] font-semibold text-[#171916] opacity-0 shadow-[0_1px_3px_rgba(23,25,22,0.18)] transition-opacity hover:bg-white focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] group-hover:opacity-100 [@media(pointer:coarse)]:opacity-100"
                    data-testid={`dock-media-insert-${a.id}`}
                  >
                    <ImagePlus className="h-3.5 w-3.5" /> Insérer
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ detail

/** Asset detail + metadata editor. Editor-only actions (insert, banner) are hidden when not provided (Médiathèque). */
export const MediaDetail: React.FC<{
  asset: CmsMediaAsset;
  inContent?: boolean;
  isFeatured?: boolean;
  onBack?: () => void;
  onSaved: (asset: CmsMediaAsset) => void;
  onInsert?: () => void;
  onSetFeatured?: (asset: CmsMediaAsset | null) => void;
}> = ({ asset, inContent = false, isFeatured = false, onBack, onSaved, onInsert, onSetFeatured }) => {
  const [altText, setAltText] = useState(asset.altText || '');
  const [title, setTitle] = useState(asset.title || '');
  const [caption, setCaption] = useState(asset.caption || '');
  const [keywords, setKeywords] = useState((asset.keywords || []).join(', '));
  const [creator, setCreator] = useState(asset.creator || '');
  const [creditLine, setCreditLine] = useState(asset.creditLine || '');
  const [copyrightNotice, setCopyrightNotice] = useState(asset.copyrightNotice || '');
  const [licenseUrl, setLicenseUrl] = useState(asset.licenseUrl || '');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [embedded, setEmbedded] = useState<EmbeddedReport | null>(null);
  const [checking, setChecking] = useState(false);

  const keywordList = keywords
    .split(/[,;\n]/)
    .map((k) => k.trim())
    .filter(Boolean);
  const dirty =
    altText !== (asset.altText || '') ||
    title !== (asset.title || '') ||
    caption !== (asset.caption || '') ||
    keywordList.join('|') !== (asset.keywords || []).join('|') ||
    creator !== (asset.creator || '') ||
    creditLine !== (asset.creditLine || '') ||
    copyrightNotice !== (asset.copyrightNotice || '') ||
    licenseUrl !== (asset.licenseUrl || '');
  const isRaster = asset.mimeType !== 'image/svg+xml';

  const checkEmbedded = async () => {
    setChecking(true);
    try {
      const res = await fetch(`/api/v1/admin/media/${asset.id}/metadata`, { credentials: 'include' });
      const json = await res.json();
      setEmbedded(json?.data || null);
    } catch {
      setEmbedded(null);
    } finally {
      setChecking(false);
    }
  };
  const usage = asset.articleMedia || [];
  const formats = ['WebP', 'AVIF'].filter((_, i) => (i ? asset.avifUrl : asset.webpUrl));

  const save = async () => {
    if (!altText.trim()) {
      setStatus({ ok: false, text: 'Le texte alternatif est requis.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/v1/admin/media/${asset.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          altText: altText.trim(),
          title: title.trim() || null,
          caption: caption.trim() || null,
          keywords: keywordList,
          creator: creator.trim() || null,
          creditLine: creditLine.trim() || null,
          copyrightNotice: copyrightNotice.trim() || null,
          licenseUrl: licenseUrl.trim()
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      onSaved(json.data);
      setEmbedded(null);
      setStatus({
        ok: true,
        text: json.meta?.metadataRewritten
          ? 'Enregistré et réécrit dans tous les fichiers. Les blocs déjà insérés gardent leur propre texte alternatif.'
          : 'Enregistré.'
      });
    } catch (err: any) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const FIELD =
    'mt-1 w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-[13px] text-[#171916] placeholder:text-[#9A9E96] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30';

  return (
    <div className="space-y-3" data-testid="dock-media-detail">
      {onBack && (
        <button type="button" onClick={onBack} className="inline-flex h-8 items-center gap-1.5 rounded-md px-1.5 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]">
          <ArrowLeft className="h-3.5 w-3.5" /> Médias
        </button>
      )}

      <figure className="overflow-hidden rounded-xl border border-[#E8EAE5] bg-[conic-gradient(#F1F2EE_25%,#FAFAF8_0_50%,#F1F2EE_0_75%,#FAFAF8_0)] bg-[length:14px_14px]">
        <img src={asset.webpUrl || asset.publicUrl} alt={asset.altText || ''} className="mx-auto max-h-64 w-auto max-w-full object-contain" />
      </figure>

      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-[#E8EAE5] bg-[#E8EAE5] text-[11px] [&>div]:bg-[#FAFAF8] [&>div]:px-2.5 [&>div]:py-1.5">
        <div>
          <dt className="text-[#60655C]">Dimensions</dt>
          <dd className="font-medium tabular-nums text-[#171916]">{asset.width && asset.height ? `${asset.width}×${asset.height}` : '—'}</dd>
        </div>
        <div>
          <dt className="text-[#60655C]">Poids</dt>
          <dd className="font-medium tabular-nums text-[#171916]">{formatBytes(asset.fileSizeBytes)}</dd>
        </div>
        <div>
          <dt className="text-[#60655C]">Formats</dt>
          <dd className="font-medium text-[#171916]">{formats.length ? formats.join(' + ') : asset.mimeType.replace('image/', '').toUpperCase()}</dd>
        </div>
      </dl>
      <p className="truncate font-mono text-[11px] text-[#60655C]" title={asset.seoFilename}>
        {asset.seoFilename}
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
        {onInsert && (
        <button type="button" onClick={onInsert} className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#92CC64] px-3 text-[13px] font-semibold text-[#171916] hover:bg-[#7DB950] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-1" data-testid="dock-media-detail-insert">
          <ImagePlus className="h-4 w-4" /> {inContent ? 'Insérer à nouveau' : 'Insérer dans l’article'}
        </button>
        )}
        {onSetFeatured ? (
        <button
          type="button"
          onClick={() => onSetFeatured(isFeatured ? null : asset)}
          aria-pressed={isFeatured}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
            isFeatured ? 'border-[#C8E5B4] bg-[#EEF5E8] text-[#276A3C]' : 'border-[#E8EAE5] bg-white text-[#525650] hover:border-[#D5D8D0] hover:text-[#171916]'
          }`}
          data-testid="dock-media-detail-featured"
        >
          <Star className="h-4 w-4" /> {isFeatured ? 'Bannière de l’article' : 'Utiliser en bannière'}
        </button>
        ) : (
          <span className="truncate self-center font-mono text-[11px] text-[#60655C]">{asset.webpUrl || asset.publicUrl}</span>
        )}
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.origin + (asset.webpUrl || asset.publicUrl)).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            });
          }}
          aria-label="Copier l’URL"
          title="Copier l’URL"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8EAE5] bg-white text-[#525650] hover:border-[#D5D8D0] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
        >
          {copied ? <Check className="h-4 w-4 text-[#276A3C]" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      <div className="space-y-2.5 rounded-xl border border-[#E8EAE5] bg-white p-3">
        <label className="block text-[11px] font-medium text-[#525650]">
          <span className="flex justify-between">
            Texte alternatif <span className={altText.length > ALT_IDEAL ? 'text-[#8A5A00]' : 'text-[#9A9E96]'}>{altText.length}/{ALT_IDEAL}</span>
          </span>
          <textarea
            value={altText}
            onChange={(e) => setAltText(e.target.value.slice(0, 255))}
            rows={2}
            placeholder="Décrivez ce que montre l’image, pas le mot-clé"
            className={`${FIELD} resize-none py-2 leading-snug`}
            data-testid="dock-media-alt"
          />
        </label>
        <label className="block text-[11px] font-medium text-[#525650]">
          Titre
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 150))} className={`${FIELD} h-9`} />
        </label>
        <label className="block text-[11px] font-medium text-[#525650]">
          Légende
          <input value={caption} onChange={(e) => setCaption(e.target.value.slice(0, 300))} className={`${FIELD} h-9`} />
        </label>
        <label className="block text-[11px] font-medium text-[#525650]">
          Mots-clés <span className="font-normal text-[#9A9E96]">(séparés par des virgules)</span>
          <input value={keywords} onChange={(e) => setKeywords(e.target.value)} className={`${FIELD} h-9`} data-testid="dock-media-keywords" />
        </label>
        {isRaster && (
          <details className="group rounded-lg border border-[#EEF0EB]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-2.5 py-2 text-[11px] font-medium text-[#525650] [&::-webkit-details-marker]:hidden">
              Crédit et droits
              <span className="truncate font-normal text-[#9A9E96]">{creator || 'valeurs du site'}</span>
            </summary>
            <div className="space-y-2 border-t border-[#EEF0EB] p-2.5">
              {(
                [
                  ['Créateur', creator, setCreator, 120],
                  ['Ligne de crédit', creditLine, setCreditLine, 160],
                  ['Copyright', copyrightNotice, setCopyrightNotice, 200],
                  ['Page de licence', licenseUrl, setLicenseUrl, 500]
                ] as const
              ).map(([label, value, set, max]) => (
                <label key={label} className="block text-[11px] font-medium text-[#525650]">
                  {label}
                  <input value={value} onChange={(e) => set(e.target.value.slice(0, max))} placeholder="Valeur par défaut du site" className={`${FIELD} h-8`} />
                </label>
              ))}
            </div>
          </details>
        )}
        <div className="flex items-center justify-end gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => {
                setAltText(asset.altText || '');
                setTitle(asset.title || '');
                setCaption(asset.caption || '');
                setKeywords((asset.keywords || []).join(', '));
                setCreator(asset.creator || '');
                setCreditLine(asset.creditLine || '');
                setCopyrightNotice(asset.copyrightNotice || '');
                setLicenseUrl(asset.licenseUrl || '');
                setStatus(null);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE]"
            >
              <X className="h-3.5 w-3.5" /> Annuler
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#171916] px-3 text-xs font-semibold text-white hover:bg-[#2A2E28] disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
            data-testid="dock-media-save"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Enregistrer
          </button>
        </div>
        {status && (
          <p role="status" className={`text-[11px] ${status.ok ? 'text-[#276A3C]' : 'text-[#B42318]'}`}>
            {status.text}
          </p>
        )}
      </div>

      {isRaster && (
        <div className="rounded-xl border border-[#E8EAE5] bg-white p-3" data-testid="dock-media-embedded">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-[#525650]">Métadonnées intégrées aux fichiers</p>
            <button
              type="button"
              onClick={checkEmbedded}
              disabled={checking}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-[#276A3C] hover:bg-[#EEF5E8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
              data-testid="dock-media-check-embedded"
            >
              {checking && <Loader2 className="h-3 w-3 animate-spin" />} {embedded ? 'Relire' : 'Vérifier'}
            </button>
          </div>
          {!asset.masterKey && !embedded && <p className="mt-1 text-[11px] text-[#8A5A00]">Image antérieure au pipeline SEO : enregistrez une fois ou lancez la reprise.</p>}
          {embedded && <EmbeddedSummary report={embedded} />}
        </div>
      )}

      {usage.length > 0 && (
        <div>
          <p className="text-[11px] font-medium text-[#60655C]">Utilisée dans {usage.length} article(s)</p>
          <ul className="mt-1 space-y-0.5">
            {usage.slice(0, 5).map((u, i) => (
              <li key={`${u.articleId}-${u.usageRole}-${i}`} className="truncate text-xs text-[#525650]">
                {u.article?.title || u.articleId} <span className="text-[#9A9E96]">· {u.usageRole.toLowerCase()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ embedded metadata read-back

interface EmbeddedFile {
  file: string;
  missing?: boolean;
  format?: string | null;
  bytes?: number;
  width?: number | null;
  hasGps?: boolean;
  cameraMake?: boolean;
  exifArtist?: string | null;
  exifCopyright?: string | null;
  hasXmp?: boolean;
  xmp?: { title: string | null; altText: string | null; keywords: string[]; creator: string | null; rights: string | null; credit: string | null; webStatement: string | null };
}
interface EmbeddedReport {
  files: EmbeddedFile[];
  masterKey?: string | null;
  metadataWrittenAt?: string | null;
}

/** What is really inside the files, read back by the server: proves the pipeline did its job. */
const EmbeddedSummary: React.FC<{ report: EmbeddedReport }> = ({ report }) => {
  const files = report.files.filter((f) => !f.missing);
  const ref = files[0];
  if (!ref) return <p className="mt-1.5 text-[11px] text-[#B42318]">Aucun fichier lisible.</p>;
  const all = (pred: (f: EmbeddedFile) => boolean) => files.every(pred);
  const rows: Array<[string, boolean, string]> = [
    ['Sans GPS ni appareil photo', all((f) => !f.hasGps && !f.cameraMake), files.some((f) => f.hasGps) ? 'Position GPS présente' : 'Données appareil présentes'],
    ['XMP / IPTC dans chaque fichier', all((f) => Boolean(f.hasXmp)), `${files.filter((f) => f.hasXmp).length}/${files.length} fichiers`],
    ['EXIF auteur et copyright', all((f) => Boolean(f.exifArtist && f.exifCopyright)), 'Manquant sur certains fichiers']
  ];
  return (
    <div className="mt-2 space-y-2 text-[11px]">
      <ul className="space-y-1">
        {rows.map(([label, ok, bad]) => (
          <li key={label} className="flex items-start gap-1.5">
            {ok ? <Check className="mt-px h-3.5 w-3.5 shrink-0 text-[#276A3C]" /> : <X className="mt-px h-3.5 w-3.5 shrink-0 text-[#B42318]" />}
            <span className={ok ? 'text-[#525650]' : 'font-medium text-[#B42318]'}>{ok ? label : `${label} : ${bad}`}</span>
          </li>
        ))}
      </ul>
      {ref.xmp && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-0.5 rounded-md bg-[#FAFAF8] px-2 py-1.5 text-[#525650]">
          {(
            [
              ['Titre', ref.xmp.title],
              ['Alt (IPTC)', ref.xmp.altText],
              ['Mots-clés', ref.xmp.keywords.join(', ')],
              ['Créateur', ref.xmp.creator],
              ['Crédit', ref.xmp.credit],
              ['Copyright', ref.xmp.rights],
              ['Licence', ref.xmp.webStatement]
            ] as const
          ).map(([k, v]) => (
            <React.Fragment key={k}>
              <dt className="text-[#9A9E96]">{k}</dt>
              <dd className="truncate" title={v || ''}>
                {v || '—'}
              </dd>
            </React.Fragment>
          ))}
        </dl>
      )}
      <p className="text-[#9A9E96]">
        {files.length} fichier(s) lus ({[...new Set(files.map((f) => f.format))].join(', ')})
        {report.metadataWrittenAt ? ` · écrits le ${new Date(report.metadataWrittenAt).toLocaleDateString('fr-FR')}` : ''}
      </p>
    </div>
  );
};
