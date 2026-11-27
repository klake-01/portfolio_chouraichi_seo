import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  FilePlus2,
  FileJson,
  UploadCloud,
  Download,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { CmsCategory, SearchIntent, ArticleStatus, CmsMediaAsset } from '../types';
import { ArticleBannerField } from './ArticleBannerField';
import {
  MasterArticleTemplateJson,
  generateBlankMasterTemplate,
  validateMasterTemplate,
  convertTemplateBlocksToTiptapDoc,
  downloadJsonFile
} from '../../../../utils/articleJsonTemplateEngine';
import { serializeTiptapDocToHtml } from '../../../../utils/tiptapDocumentEngine';
import { slugifyArticleTitle } from '../../../../utils/articleUtils';

/* ---------------------------------------------------------------------------
 * Shared minimalist control vocabulary (one shape, three weights).
 * ------------------------------------------------------------------------- */
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 focus-visible:ring-offset-white';
export const BTN_PRIMARY = `inline-flex whitespace-nowrap items-center justify-center gap-2 h-11 sm:h-10 px-4 rounded-xl bg-[#92CC64] text-[#171916] text-sm font-semibold transition-colors duration-150 hover:bg-[#7DB950] active:bg-[#6BA33F] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${FOCUS}`;
export const BTN_SECONDARY = `inline-flex whitespace-nowrap items-center justify-center gap-2 h-11 sm:h-10 px-3.5 rounded-xl border border-[#E8EAE5] bg-white text-[#171916] text-sm font-medium transition-colors duration-150 hover:bg-[#F7F8F5] hover:border-[#D5D8D0] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${FOCUS}`;
export const BTN_GHOST = `inline-flex whitespace-nowrap items-center justify-center gap-2 h-11 sm:h-10 px-3 rounded-xl text-[#525650] text-sm font-medium transition-colors duration-150 hover:bg-[#F1F2EE] hover:text-[#171916] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${FOCUS}`;
export const BTN_ICON = `inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-xl text-[#525650] transition-colors duration-150 hover:bg-[#F1F2EE] hover:text-[#171916] cursor-pointer ${FOCUS}`;

const FIELD =
  'w-full h-11 sm:h-10 px-3 bg-white border border-[#E8EAE5] rounded-xl text-sm text-[#171916] placeholder:text-[#9CA39B] transition-colors hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30';
const LABEL = 'block text-[13px] font-medium text-[#171916] mb-1.5';
const HINT = 'mt-1.5 text-xs text-[#72776E]';

const INTENT_LABELS: Record<SearchIntent, string> = {
  INFORMATIONAL: 'Informationnelle',
  COMMERCIAL: 'Commerciale',
  TRANSACTIONAL: 'Transactionnelle',
  NAVIGATIONAL: 'Navigationnelle'
};

export type CreationSource = 'blank' | 'json';

export interface ArticleCreationDialogProps {
  isOpen: boolean;
  initialSource?: CreationSource;
  categories: CmsCategory[];
  onClose: () => void;
  /** Called once the article exists (and imported content / keywords are synced). */
  onCreated: (result: { articleId: string; title: string; warnings: string[] }) => void;
}

type LengthTone = 'empty' | 'short' | 'ok' | 'long';
function lengthTone(len: number, min: number, max: number): LengthTone {
  if (len === 0) return 'empty';
  if (len < min) return 'short';
  if (len > max) return 'long';
  return 'ok';
}
const TONE_CLASS: Record<LengthTone, string> = {
  empty: 'text-[#72776E]',
  short: 'text-amber-700',
  ok: 'text-[#276A3C]',
  long: 'text-amber-700'
};

export const ArticleCreationDialog: React.FC<ArticleCreationDialogProps> = ({
  isOpen,
  initialSource = 'blank',
  categories,
  onClose,
  onCreated
}) => {
  const [source, setSource] = useState<CreationSource>(initialSource);

  // Form state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [categoryId, setCategoryId] = useState('');
  const [intent, setIntent] = useState<SearchIntent>('INFORMATIONAL');
  const [status, setStatus] = useState<ArticleStatus>('DRAFT');
  const [primaryKeyword, setPrimaryKeyword] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [banner, setBanner] = useState<CmsMediaAsset | null>(null);

  // JSON import state
  const [template, setTemplate] = useState<MasterArticleTemplateJson | null>(null);
  const [templateFilename, setTemplateFilename] = useState('');
  const [templateErrors, setTemplateErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission state
  const [progress, setProgress] = useState<string>('');
  const [submitError, setSubmitError] = useState<string>('');
  const [showValidation, setShowValidation] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const isSubmitting = Boolean(progress);

  const resetForm = (nextSource: CreationSource) => {
    setSource(nextSource);
    setTitle('');
    setSlug('');
    setSlugTouched(false);
    setLanguage('fr');
    setCategoryId('');
    setIntent('INFORMATIONAL');
    setStatus('DRAFT');
    setPrimaryKeyword('');
    setSeoTitle('');
    setMetaDescription('');
    setExcerpt('');
    setTemplate(null);
    setTemplateFilename('');
    setTemplateErrors([]);
    setProgress('');
    setSubmitError('');
    setShowValidation(false);
  };

  // Fresh state each time the dialog opens
  useEffect(() => {
    if (isOpen) {
      resetForm(initialSource);
      if (initialSource === 'blank') {
        window.setTimeout(() => titleInputRef.current?.focus(), 30);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSource]);

  // Escape to close + scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, isSubmitting, onClose]);

  const languageCategories = useMemo(
    () => categories.filter((c) => c.language === language),
    [categories, language]
  );

  // Drop a category that no longer matches the selected language
  useEffect(() => {
    if (categoryId && !languageCategories.some((c) => c.id === categoryId)) {
      setCategoryId('');
    }
  }, [languageCategories, categoryId]);

  const effectiveSlug = slug || (title.trim() ? slugifyArticleTitle(title) : '');
  const urlPreview = `www.yassinechouraichi.com${language === 'en' ? '/en' : ''}/blog/${effectiveSlug || '…'}/`;
  const titleError = title.trim().length < 3 ? 'Le titre doit contenir au moins 3 caractères.' : '';
  const slugError = effectiveSlug.length < 2 ? 'Le slug doit contenir au moins 2 caractères.' : '';
  const seoTitleLen = (seoTitle || title).trim().length;
  const metaLen = metaDescription.trim().length;
  const importedSections = template?.content.sections.length ?? 0;

  /* ----------------------------- JSON import ----------------------------- */
  const applyTemplateToForm = (tpl: MasterArticleTemplateJson) => {
    const lang = tpl.meta.language;
    setLanguage(lang);
    setTitle(tpl.meta.title);
    setSlug(slugifyArticleTitle(tpl.meta.slug || tpl.meta.title));
    setSlugTouched(true);
    setIntent(tpl.meta.searchIntent || 'INFORMATIONAL');
    setStatus(tpl.meta.status === 'IDEA' ? 'IDEA' : 'DRAFT');
    const matched = categories.find((c) => c.slug === tpl.meta.categorySlug && c.language === lang);
    setCategoryId(matched?.id || '');
    setPrimaryKeyword(tpl.keywords?.primary?.keywordText || '');
    setSeoTitle(tpl.seo.seoTitle || '');
    setMetaDescription(tpl.seo.metaDescription || '');
    setExcerpt(tpl.meta.excerpt || tpl.content.chapo || '');
  };

  const processFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.json')) {
      setTemplate(null);
      setTemplateFilename(file.name);
      setTemplateErrors(['Seuls les fichiers .json sont acceptés.']);
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setTemplateFilename(file.name);
      try {
        const parsed = JSON.parse(String(event.target?.result || ''));
        const result = validateMasterTemplate(parsed);
        if (result.success) {
          setTemplate(result.data);
          setTemplateErrors([]);
          applyTemplateToForm(result.data);
        } else {
          setTemplate(null);
          setTemplateErrors(result.errors);
        }
      } catch {
        setTemplate(null);
        setTemplateErrors(['Ce fichier ne contient pas un JSON valide.']);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadBlank = (lang: 'fr' | 'en') => {
    downloadJsonFile(generateBlankMasterTemplate(lang), `modele-article-${lang}.json`);
  };

  /** Exports what is currently in the form as a reusable JSON brief. */
  const handleExportBrief = () => {
    const base = template ?? generateBlankMasterTemplate(language);
    const category = categories.find((c) => c.id === categoryId);
    const brief: MasterArticleTemplateJson = {
      ...base,
      exportedAt: new Date().toISOString(),
      meta: {
        ...base.meta,
        language,
        title: title.trim() || base.meta.title,
        slug: effectiveSlug || base.meta.slug,
        excerpt: excerpt.trim(),
        categorySlug: category?.slug,
        searchIntent: intent,
        status
      },
      seo: {
        ...base.seo,
        seoTitle: seoTitle.trim(),
        metaDescription: metaDescription.trim()
      },
      keywords: {
        ...base.keywords,
        primary: { ...base.keywords.primary, keywordText: primaryKeyword.trim() }
      },
      content: { ...base.content, chapo: excerpt.trim() }
    };
    downloadJsonFile(brief, `brief-${effectiveSlug || 'article'}-${language}.json`);
  };

  /* ------------------------------ Creation ------------------------------- */
  const assignKeyword = async (
    articleId: string,
    keywordText: string,
    country: string,
    targetType: 'PRIMARY' | 'SECONDARY'
  ): Promise<boolean> => {
    const kwRes = await fetch('/api/v1/admin/keywords', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ keywordText, language, country, source: 'Création article' })
    });
    const kwJson = await kwRes.json().catch(() => null);
    const keywordId: string | undefined = kwJson?.data?.keyword?.id;
    if (!kwRes.ok || !keywordId) return false;

    const assignRes = await fetch(`/api/v1/admin/articles/${articleId}/keywords`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ keywordId, targetType })
    });
    return assignRes.ok;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowValidation(true);
    setSubmitError('');
    if (titleError || slugError) return;

    const warnings: string[] = [];
    try {
      setProgress("Création de l'article…");
      const createRes = await fetch('/api/v1/admin/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          slug: effectiveSlug,
          language,
          categoryId: categoryId || null,
          searchIntent: intent,
          status,
          seoTitle: seoTitle.trim() || null,
          metaDescription: metaDescription.trim() || null,
          excerpt: excerpt.trim() || null,
          featuredImageId: banner?.id || null
        })
      });
      const createJson = await createRes.json().catch(() => null);
      const created = createJson?.data;
      if (!createRes.ok || !createJson?.success || !created?.id) {
        setSubmitError(createJson?.error?.message || "La création de l'article a échoué. Vérifiez les champs puis réessayez.");
        setProgress('');
        return;
      }

      // Banner uploaded before the article existed: attach it so it shows in the article's media.
      if (banner) {
        await fetch(`/api/v1/admin/media/${banner.id}/link`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ articleId: created.id, usageRole: 'FEATURED' })
        }).catch(() => undefined);
      }

      // Imported template content -> persisted through the versioned autosave endpoint
      if (template && template.content.sections.length > 0) {
        setProgress('Import du contenu…');
        const doc = convertTemplateBlocksToTiptapDoc(template.content.sections);
        const contentRes = await fetch(`/api/v1/admin/articles/${created.id}/autosave`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            baseVersion: created.versionNumber ?? 1,
            contentJson: doc,
            contentHtml: serializeTiptapDocToHtml(doc),
            createCheckpoint: true,
            changeSummary: `Import modèle JSON (${template.content.sections.length} blocs)`
          })
        });
        if (!contentRes.ok) {
          warnings.push("Le contenu du modèle n'a pas pu être importé ; l'article a été créé vide.");
        }
      }

      // Keywords (primary from the form, secondary from the template)
      const country = template?.keywords?.primary?.country || 'GLOBAL';
      if (primaryKeyword.trim().length >= 2) {
        setProgress('Association des mots-clés…');
        const ok = await assignKeyword(created.id, primaryKeyword.trim(), country, 'PRIMARY');
        if (!ok) warnings.push(`Le mot-clé principal « ${primaryKeyword.trim()} » n'a pas pu être associé.`);
      }
      const secondary = (template?.keywords?.secondary || []).filter((k) => k.keywordText.trim().length >= 2);
      for (const kw of secondary) {
        const ok = await assignKeyword(created.id, kw.keywordText.trim(), kw.country || country, 'SECONDARY');
        if (!ok) warnings.push(`Mot-clé secondaire « ${kw.keywordText} » non associé.`);
      }

      setProgress('');
      onCreated({ articleId: created.id, title: created.title || title.trim(), warnings });
    } catch {
      setProgress('');
      setSubmitError('Erreur réseau : impossible de joindre le serveur.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-[#171916]/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-creation-title"
        data-testid="article-form-modal"
        className="bg-white w-full sm:max-w-2xl max-h-[94vh] sm:max-h-[88vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-[#E8EAE5] shadow-[0_24px_60px_-12px_rgba(23,25,22,0.25)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[#E8EAE5]">
          <div className="min-w-0">
            <h3 id="article-creation-title" className="text-lg font-semibold text-[#171916] font-display">
              Nouvel article
            </h3>
            <p className="text-sm text-[#525650] mt-0.5">
              Définissez l'essentiel ici ; la rédaction continue dans l'éditeur.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fermer"
            className={`${BTN_ICON} -mr-2 -mt-1 shrink-0`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
            {/* Starting point */}
            <div
              role="radiogroup"
              aria-label="Point de départ"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F2EE]"
            >
              {(
                [
                  { id: 'blank', label: 'Partir de zéro', icon: FilePlus2, testId: 'creation-source-blank' },
                  { id: 'json', label: 'Importer un JSON', icon: FileJson, testId: 'creation-source-json' }
                ] as const
              ).map((opt) => {
                const active = source === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={opt.testId}
                    onClick={() => {
                      if (opt.id === 'blank' && template) {
                        resetForm('blank');
                      } else {
                        setSource(opt.id);
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-2 h-10 px-3 rounded-lg text-sm transition-colors duration-150 cursor-pointer ${FOCUS} ${
                      active
                        ? 'bg-white text-[#171916] font-semibold shadow-[0_1px_2px_rgba(23,25,22,0.08)]'
                        : 'text-[#525650] font-medium hover:text-[#171916]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* JSON import zone */}
            {source === 'json' && (
              <section aria-label="Import JSON" className="space-y-3">
                {!template ? (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) processFile(file);
                    }}
                    className={`flex flex-col items-center justify-center text-center gap-2 px-4 py-8 rounded-xl border border-dashed cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-[#276A3C] bg-[#F4FAF0]'
                        : 'border-[#D5D8D0] bg-[#FAFAF8] hover:border-[#92CC64] hover:bg-[#F4FAF0]'
                    }`}
                  >
                    <UploadCloud className="w-5 h-5 text-[#276A3C]" />
                    <span className="text-sm font-medium text-[#171916]">
                      Déposez votre fichier .json ou <span className="text-[#276A3C] underline underline-offset-2">parcourez</span>
                    </span>
                    <span className="text-xs text-[#72776E]">
                      Le titre, le SEO, les mots-clés et le contenu seront pré-remplis.
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      data-testid="creation-json-file-input"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) processFile(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                ) : (
                  <div
                    data-testid="creation-json-summary"
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#C8E5B4] bg-[#F4FAF0]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#276A3C] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#171916] truncate">{templateFilename}</p>
                        <p className="text-xs text-[#525650]">
                          {importedSections} bloc{importedSections > 1 ? 's' : ''} de contenu · {template.meta.language.toUpperCase()}
                          {template.keywords.secondary.length > 0 &&
                            ` · ${template.keywords.secondary.length} mot${template.keywords.secondary.length > 1 ? 's' : ''}-clé${template.keywords.secondary.length > 1 ? 's' : ''} secondaire${template.keywords.secondary.length > 1 ? 's' : ''}`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTemplate(null);
                        setTemplateFilename('');
                        window.setTimeout(() => fileInputRef.current?.click(), 0);
                      }}
                      className={`${BTN_GHOST} h-9 sm:h-9 shrink-0`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Remplacer
                    </button>
                  </div>
                )}

                {templateErrors.length > 0 && (
                  <div role="alert" className="px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">
                    <p className="font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {templateFilename ? `« ${templateFilename} » n'est pas un modèle valide` : 'Fichier invalide'}
                    </p>
                    <ul className="mt-1.5 ml-6 list-disc space-y-0.5 text-xs text-red-700">
                      {templateErrors.slice(0, 5).map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                      {templateErrors.length > 5 && <li>… et {templateErrors.length - 5} autre(s) erreur(s)</li>}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-xs text-[#525650]">
                  <span className="mr-1">Pas encore de fichier ? Modèle vierge :</span>
                  <button
                    type="button"
                    data-testid="creation-download-template-fr"
                    onClick={() => handleDownloadBlank('fr')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Français
                  </button>
                  <button
                    type="button"
                    data-testid="creation-download-template-en"
                    onClick={() => handleDownloadBlank('en')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer ${FOCUS}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    English
                  </button>
                </div>
              </section>
            )}

            {/* Identity */}
            <fieldset className="space-y-4" disabled={isSubmitting}>
              <legend className="text-sm font-semibold text-[#171916] mb-3">Identité de l'article</legend>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4">
                <div>
                  <label htmlFor="ac-title" className={LABEL}>
                    Titre (H1)
                  </label>
                  <input
                    id="ac-title"
                    ref={titleInputRef}
                    type="text"
                    data-testid="article-title-input"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!slugTouched) setSlug(slugifyArticleTitle(e.target.value));
                    }}
                    aria-invalid={showValidation && Boolean(titleError)}
                    aria-describedby={showValidation && titleError ? 'ac-title-error' : undefined}
                    placeholder="Guide complet du SEO technique au Maroc"
                    className={`${FIELD} ${showValidation && titleError ? 'border-red-400' : ''}`}
                  />
                  {showValidation && titleError && (
                    <p id="ac-title-error" className="mt-1.5 text-xs text-red-700">
                      {titleError}
                    </p>
                  )}
                </div>

                <div>
                  <span className={LABEL} id="ac-lang-label">
                    Langue
                  </span>
                  <div role="radiogroup" aria-labelledby="ac-lang-label" className="flex gap-1 p-1 h-11 sm:h-10 rounded-xl bg-[#F1F2EE]">
                    {(['fr', 'en'] as const).map((lng) => (
                      <button
                        key={lng}
                        type="button"
                        role="radio"
                        aria-checked={language === lng}
                        onClick={() => setLanguage(lng)}
                        className={`min-w-12 px-3 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${FOCUS} ${
                          language === lng ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
                        }`}
                      >
                        {lng}
                      </button>
                    ))}
                  </div>
                  {/* Hidden native select keeps keyboard/automation parity */}
                  <select
                    aria-hidden="true"
                    tabIndex={-1}
                    data-testid="article-language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as 'fr' | 'en')}
                    className="sr-only"
                  >
                    <option value="fr">fr</option>
                    <option value="en">en</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ac-slug" className={LABEL}>
                  Slug de l'URL
                </label>
                <input
                  id="ac-slug"
                  type="text"
                  data-testid="article-slug-input"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugifyArticleTitle(e.target.value));
                  }}
                  placeholder="guide-seo-technique-maroc"
                  className={`${FIELD} font-mono text-[13px] ${showValidation && slugError ? 'border-red-400' : ''}`}
                />
                <p className={`${HINT} font-mono truncate`} title={urlPreview}>
                  {urlPreview}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="ac-category" className={LABEL}>
                    Catégorie
                  </label>
                  <select
                    id="ac-category"
                    data-testid="article-category-select"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={FIELD}
                  >
                    <option value="">Sans catégorie</option>
                    {languageCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {languageCategories.length === 0 && (
                    <p className={HINT}>Aucune catégorie {language.toUpperCase()} pour l'instant.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ac-intent" className={LABEL}>
                    Intention de recherche
                  </label>
                  <select
                    id="ac-intent"
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as SearchIntent)}
                    className={FIELD}
                  >
                    {(Object.keys(INTENT_LABELS) as SearchIntent[]).map((key) => (
                      <option key={key} value={key}>
                        {INTENT_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ac-status" className={LABEL}>
                    Étape de départ
                  </label>
                  <select
                    id="ac-status"
                    data-testid="article-status-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                    className={FIELD}
                  >
                    <option value="IDEA">Idée</option>
                    <option value="DRAFT">Brouillon</option>
                  </select>
                </div>
              </div>
            </fieldset>

            {/* SEO */}
            <fieldset className="space-y-4 pt-5 border-t border-[#E8EAE5]" disabled={isSubmitting}>
              <legend className="sr-only">Référencement</legend>
              <p className="text-sm font-semibold text-[#171916]" aria-hidden="true">
                Référencement
              </p>

              <div>
                <label htmlFor="ac-keyword" className={LABEL}>
                  Mot-clé principal <span className="font-normal text-[#72776E]">(optionnel)</span>
                </label>
                <input
                  id="ac-keyword"
                  type="text"
                  data-testid="article-primary-keyword-input"
                  value={primaryKeyword}
                  onChange={(e) => setPrimaryKeyword(e.target.value)}
                  placeholder={language === 'fr' ? 'audit seo technique maroc' : 'technical seo audit'}
                  className={FIELD}
                />
                <p className={HINT}>Ajouté au coffre de mots-clés et vérifié contre la cannibalisation.</p>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-3 mb-1.5">
                  <label htmlFor="ac-seo-title" className="text-[13px] font-medium text-[#171916]">
                    Balise title
                  </label>
                  <span className={`text-xs tabular-nums ${TONE_CLASS[lengthTone(seoTitleLen, 50, 60)]}`}>
                    {seoTitleLen} / 50–60
                  </span>
                </div>
                <input
                  id="ac-seo-title"
                  type="text"
                  data-testid="article-seo-title-input"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title.trim() || 'Reprend le titre H1 si vide'}
                  className={FIELD}
                />
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-3 mb-1.5">
                  <label htmlFor="ac-meta" className="text-[13px] font-medium text-[#171916]">
                    Meta description
                  </label>
                  <span className={`text-xs tabular-nums ${TONE_CLASS[lengthTone(metaLen, 120, 155)]}`}>
                    {metaLen} / 120–155
                  </span>
                </div>
                <textarea
                  id="ac-meta"
                  rows={2}
                  data-testid="article-meta-description-input"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Ce que le lecteur apprend, et pourquoi cliquer."
                  className={`${FIELD} h-auto py-2.5 resize-none leading-relaxed`}
                />
              </div>

              <div>
                <label htmlFor="ac-excerpt" className={LABEL}>
                  Chapô <span className="font-normal text-[#72776E]">(optionnel)</span>
                </label>
                <textarea
                  id="ac-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Deux phrases d'introduction affichées sous le titre."
                  className={`${FIELD} h-auto py-2.5 resize-none leading-relaxed`}
                />
              </div>

              <div>
                <span className={LABEL}>
                  Bannière <span className="font-normal text-[#72776E]">(optionnel, modifiable ensuite)</span>
                </span>
                <ArticleBannerField variant="compact" asset={banner} onChange={setBanner} onError={setSubmitError} />
              </div>
            </fieldset>

            {submitError && (
              <div role="alert" className="flex items-start gap-2 px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 px-5 sm:px-6 py-4 border-t border-[#E8EAE5] bg-[#FAFAF8]">
            <button
              type="button"
              data-testid="creation-export-brief-btn"
              onClick={handleExportBrief}
              disabled={isSubmitting}
              className={BTN_GHOST}
            >
              <Download className="w-4 h-4" />
              Exporter en JSON
            </button>
            <div className="flex flex-col-reverse sm:flex-row gap-2">
              <button type="button" onClick={onClose} disabled={isSubmitting} className={`${BTN_SECONDARY} hidden sm:inline-flex`}>
                Annuler
              </button>
              <button type="submit" data-testid="article-submit-btn" disabled={isSubmitting} className={BTN_PRIMARY}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span aria-live="polite">{progress}</span>
                  </>
                ) : (
                  "Créer et ouvrir l'éditeur"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
