import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Check,
  X,
  ExternalLink,
  Tags
} from 'lucide-react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { CmsMediaAsset } from './types';
import { ImageUploadDialog } from './components/ImageUploadDialog';
import { MediaDetail } from './components/DockMediaPanel';
import { uploadMedia, type MediaSeoFields } from './mediaUpload';

export interface MediaLibraryViewProps {
  onSelectAsset?: (asset: CmsMediaAsset) => void;
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({ onSelectAsset }) => {
  const [assets, setAssets] = useState<CmsMediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  // File waiting for its SEO metadata (alt, keywords, credit, rights) in the upload dialog.
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [metadataAsset, setMetadataAsset] = useState<CmsMediaAsset | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAssets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/admin/media', { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success) {
        setAssets(data.data || []);
      } else {
        setBanner({
          type: 'error',
          text: data?.error?.message || `Impossible de charger la médiathèque (HTTP ${res.status}).`
        });
      }
    } catch {
      setBanner({
        type: 'error',
        text: 'Erreur réseau lors du chargement de la médiathèque.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const uploadFile = async (fields: MediaSeoFields) => {
    if (!pendingFile) return;
    setIsUploading(true);
    setBanner(null);
    try {
      const asset = await uploadMedia(pendingFile, fields);
      setPendingFile(null);
      setBanner({
        type: 'success',
        text: `Média « ${asset.seoFilename} » importé : AVIF/WebP en ${(asset.variants || []).length + 1} tailles, métadonnées intégrées.`
      });
      await loadAssets();
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAsset = async (asset: CmsMediaAsset) => {
    setBanner(null);
    const res = await fetch(`/api/v1/admin/media/${asset.id}`, {
      method: 'DELETE',
      credentials: 'include'
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setBanner({
        type: 'error',
        text: data?.error?.message || 'Impossible de supprimer ce média.'
      });
      return;
    }

    setBanner({
      type: 'success',
      text: `Média "${asset.filename}" supprimé définitivement.`
    });
    await loadAssets();
  };

  const getUsageCount = (asset: CmsMediaAsset): number => {
    if (!asset._count) return 0;
    return (
      (asset._count.articleMedia || 0) +
      (asset._count.featuredInArticles || 0) +
      (asset._count.socialInArticles || 0)
    );
  };

  return (
    <div className="space-y-5" data-testid="cms-media-library-root">
      {/* Header & Dropzone Card */}
      <div className="bg-white border border-[#E8EAE5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#171916] font-display">
              Médiathèque SEO &amp; Optimisation WebP / AVIF
            </h2>
            <p className="text-xs text-[#525650]">
              Génération automatique des variantes WebP et AVIF via Sharp · Protection anti-suppression si lié à un article
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FAFAF8] border border-[#E8EAE5] text-xs font-mono font-bold text-[#525650]">
            {assets.length} média(s)
          </span>
        </div>

        {banner && (
          <div
            data-testid={banner.type === 'error' ? 'media-error-banner' : 'media-success-banner'}
            className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 border ${
              banner.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-[#EBF6E4] text-[#276A3C] border-[#C8E5B4]'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Drag & Drop + File Selector */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) setPendingFile(dropped);
          }}
          className={`rounded-2xl border-2 border-dashed p-5 transition-colors ${
            isDragOver
              ? 'border-[#276A3C] bg-[#EBF6E4]/40'
              : 'border-[#D5D9D0] bg-[#FAFAF8]'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E8EAE5] flex items-center justify-center text-[#276A3C] shrink-0">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#171916]">
                  Glissez-déposez une image ou sélectionnez un fichier (PNG, JPEG, WebP, AVIF, SVG)
                </p>
                <p className="text-[#60655C]">
                  Taille max : 10 Mo · Nom de fichier, alt, mots-clés et droits choisis avant l’import · AVIF/WebP responsives · GPS supprimé
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#92CC64] px-4 py-2 text-xs font-bold text-[#171916] hover:bg-[#82BD54] focus-within:ring-2 focus-within:ring-[#276A3C]">
                <UploadCloud className="h-4 w-4" /> {isUploading ? 'Optimisation…' : 'Choisir une image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                  data-testid="media-upload-input"
                  disabled={isUploading}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file) setPendingFile(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Media Asset Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-56 bg-white border border-[#E8EAE5] rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="bg-white border border-[#E8EAE5] rounded-2xl p-10 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-[#60655C] mx-auto" />
          <p className="text-sm font-bold text-[#171916]">Aucun média dans la bibliothèque</p>
          <p className="text-xs text-[#525650]">
            Importez une image ci-dessus pour générer automatiquement les versions WebP et AVIF.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => {
            const usageCount = getUsageCount(asset);
            const kb = Math.max(1, Math.round(asset.fileSizeBytes / 1024));

            return (
              <div
                key={asset.id}
                data-testid={`media-card-${asset.id}`}
                data-media-filename={asset.filename}
                className="bg-white border border-[#E8EAE5] rounded-2xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="aspect-video bg-[#FAFAF8] border-b border-[#E8EAE5] relative overflow-hidden flex items-center justify-center">
                  <picture className="w-full h-full block">
                    {asset.avifUrl && <source srcSet={asset.avifUrl} type="image/avif" />}
                    {asset.webpUrl && <source srcSet={asset.webpUrl} type="image/webp" />}
                    <img
                      src={asset.webpUrl || asset.publicUrl}
                      alt={asset.altText}
                      className="w-full h-full object-cover"
                    />
                  </picture>
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {asset.webpUrl && (
                      <span
                        data-testid="media-webp-badge"
                        className="px-2 py-0.5 rounded-md bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[10px] font-mono font-bold"
                      >
                        WebP
                      </span>
                    )}
                    {asset.metadataWrittenAt && (
                      <span data-testid="media-metadata-badge" title="XMP / IPTC / EXIF intégrés" className="px-2 py-0.5 rounded-md bg-white/95 border border-[#C8E5B4] text-[#276A3C] text-[10px] font-mono font-bold">
                        XMP · {(asset.variants || []).length + 1} tailles
                      </span>
                    )}
                    {asset.avifUrl && (
                      <span
                        data-testid="media-avif-badge"
                        className="px-2 py-0.5 rounded-md bg-[#171916] text-[#92CC64] text-[10px] font-mono font-bold"
                      >
                        AVIF
                      </span>
                    )}
                  </div>
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-white/95 border border-[#E8EAE5] text-[10px] font-mono font-semibold text-[#525650]">
                    {usageCount > 0 ? `Lié (${usageCount})` : 'Libre'}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#171916] truncate" title={asset.seoFilename}>
                        {asset.seoFilename}
                      </span>
                      <a
                        href={asset.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#60655C] hover:text-[#276A3C] shrink-0"
                        title="Ouvrir le fichier"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="text-[11px] font-mono text-[#60655C]">
                      {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ''}
                      {kb} Ko · {asset.mimeType}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#525650] bg-[#FAFAF8] px-2.5 py-1.5 rounded-lg border border-[#E8EAE5]">
                      <span className="truncate">
                        <strong className="text-[#171916]">Alt :</strong> {asset.altText || <em className="text-[#8A5A00]">manquant</em>}
                      </span>
                    </div>
                    {(asset.keywords || []).length > 0 && (
                      <p className="truncate text-[11px] text-[#60655C]" title={(asset.keywords || []).join(', ')}>
                        {(asset.keywords || []).join(' · ')}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setMetadataAsset(asset)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#276A3C] hover:underline cursor-pointer"
                      data-testid={`media-metadata-btn-${asset.id}`}
                    >
                      <Tags className="h-3.5 w-3.5" /> Métadonnées SEO
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8EAE5]">
                    {onSelectAsset ? (
                      <button
                        type="button"
                        onClick={() => onSelectAsset(asset)}
                        className="px-3 py-1.5 rounded-xl bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] font-bold text-[11px] cursor-pointer"
                      >
                        Insérer dans l&apos;article
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono text-[#60655C] truncate">
                        {asset.webpUrl || asset.publicUrl}
                      </span>
                    )}

                    <button
                      type="button"
                      data-testid={`media-delete-btn-${asset.id}`}
                      onClick={() => handleDeleteAsset(asset)}
                      title="Supprimer le média"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ImageUploadDialog file={pendingFile} onCancel={() => !isUploading && setPendingFile(null)} onConfirm={uploadFile} />

      <RadixDialog.Root open={Boolean(metadataAsset)} onOpenChange={(o) => !o && setMetadataAsset(null)}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-[#171916]/35 p-2 sm:items-center sm:p-6">
            <RadixDialog.Content aria-describedby={undefined} className="dialog-panel w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_64px_-24px_rgba(23,25,22,0.45)] focus:outline-none" data-testid="media-metadata-dialog">
              <div className="mb-3 flex items-center justify-between gap-3">
                <RadixDialog.Title className="font-display text-base font-semibold text-[#171916]">Métadonnées SEO</RadixDialog.Title>
                <RadixDialog.Close aria-label="Fermer" className="rounded-md p-1.5 text-[#60655C] hover:bg-[#F1F2EE]">
                  <X className="h-4 w-4" />
                </RadixDialog.Close>
              </div>
              {metadataAsset && (
                <MediaDetail
                  key={metadataAsset.id}
                  asset={metadataAsset}
                  onSaved={(next) => {
                    setMetadataAsset((a) => (a ? { ...a, ...next } : a));
                    setAssets((list) => list.map((x) => (x.id === next.id ? { ...x, ...next } : x)));
                  }}
                />
              )}
            </RadixDialog.Content>
          </RadixDialog.Overlay>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </div>
  );
};
