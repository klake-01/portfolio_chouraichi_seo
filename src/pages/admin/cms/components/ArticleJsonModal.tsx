import React, { useState, useRef } from 'react';
import {
  X,
  Download,
  UploadCloud,
  FileCode,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Languages,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  MasterArticleTemplateJson,
  generateBlankMasterTemplate,
  exportArticleToMasterTemplate,
  validateMasterTemplate,
  convertTemplateBlocksToTiptapDoc,
  downloadJsonFile
} from '../../../../utils/articleJsonTemplateEngine';
import { CmsArticle, TiptapDoc } from '../types';

export interface ArticleJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeArticle: CmsArticle | null;
  activeDoc: TiptapDoc;
  onApplyTemplate: (imported: {
    template: MasterArticleTemplateJson;
    tiptapDoc: TiptapDoc;
  }) => void;
}

export const ArticleJsonModal: React.FC<ArticleJsonModalProps> = ({
  isOpen,
  onClose,
  activeArticle,
  activeDoc,
  onApplyTemplate
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [exportLang, setExportLang] = useState<'fr' | 'en'>(
    activeArticle?.language === 'en' ? 'en' : 'fr'
  );

  // Import State
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [importedFilename, setImportedFilename] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validTemplate, setValidTemplate] = useState<MasterArticleTemplateJson | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDownloadBlank = () => {
    const blank = generateBlankMasterTemplate(exportLang);
    const filename = `modele-article-seo-master-${exportLang}.json`;
    downloadJsonFile(blank, filename);
  };

  const handleExportCurrent = () => {
    if (!activeArticle) return;
    const exported = exportArticleToMasterTemplate(activeArticle, activeDoc);
    const safeSlug = activeArticle.slug || 'article-courant';
    downloadJsonFile(exported, `${safeSlug}-export-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const processJsonContent = (text: string, filename: string) => {
    setIsProcessingFile(true);
    setValidationErrors([]);
    setValidTemplate(null);
    setImportedFilename(filename);

    try {
      const parsed = JSON.parse(text);
      const validation = validateMasterTemplate(parsed);
      if (validation.success) {
        setValidTemplate(validation.data);
      } else {
        setValidationErrors(validation.errors);
      }
    } catch {
      setValidationErrors(['Le fichier sélectionné ne contient pas un format JSON valide.']);
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processJsonContent(content, file.name);
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.json')) {
      setValidationErrors(['Seuls les fichiers avec l\'extension .json sont acceptés.']);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processJsonContent(content, file.name);
    };
    reader.readAsText(file);
  };

  const handleApply = () => {
    if (!validTemplate) return;
    const tiptapDoc = convertTemplateBlocksToTiptapDoc(validTemplate.content.sections);
    onApplyTemplate({
      template: validTemplate,
      tiptapDoc
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-json-template-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-stone-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200/60 shadow-xs">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="modal-json-template-title" className="text-base font-semibold text-stone-900">
                  Modèle & Transfert JSON Maître SEO
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                  Schema v1.0
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Génération, export et ingestion conforme aux normes de crawl et d'indexation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre modale"
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-100 bg-white px-6 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`pb-2.5 px-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'export'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Download className="w-4 h-4" />
            Télécharger & Exporter
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`pb-2.5 px-3 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'import'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            Importer un Template JSON
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {activeTab === 'export' && (
            <div className="space-y-4">
              {/* Card 1: Blank Master Template */}
              <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/40 hover:border-emerald-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-sm font-semibold text-stone-900">
                        Modèle SEO Idéal (Fichier Vierge Structuré)
                      </h4>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Téléchargez un fichier JSON pré-rempli avec l'arborescence complète recommandée (H1, chapo, H2/H3, listes à puces, tableau comparatif, FAQ schema, CTA et balises SERP). Parfait pour déléguer la rédaction à une IA ou un rédacteur externe.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 bg-white p-1 rounded-lg border border-stone-200">
                    <Languages className="w-3.5 h-3.5 text-stone-400 ml-1" />
                    <button
                      type="button"
                      onClick={() => setExportLang('fr')}
                      className={`px-2 py-0.5 text-xs font-medium rounded ${
                        exportLang === 'fr'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      FR
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportLang('en')}
                      className={`px-2 py-0.5 text-xs font-medium rounded ${
                        exportLang === 'en'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleDownloadBlank}
                    data-testid="btn-download-blank-json"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Télécharger le Modèle Vierge (.json)
                  </button>
                </div>
              </div>

              {/* Card 2: Export Active Article */}
              <div className="p-4 rounded-xl border border-stone-200 bg-white hover:border-emerald-300 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-stone-700" />
                    <h4 className="text-sm font-semibold text-stone-900">
                      Exporter l'Article Actuel
                    </h4>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Téléchargez l'état exact de l'article ouvert dans l'éditeur (titre, métadonnées, mots-clés associés, structure de blocs Tiptap et balisage Schema.org).
                  </p>
                </div>

                <div className="mt-3 p-2.5 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-between text-xs text-stone-600">
                  <span className="font-medium truncate max-w-[320px]">
                    {activeArticle?.title || 'Nouvel article'}
                  </span>
                  <span className="shrink-0 text-stone-400">
                    {activeDoc.content.length} blocs éditoriaux
                  </span>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleExportCurrent}
                    data-testid="btn-export-active-json"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors border border-stone-200"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exporter cet Article en JSON
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-4">
              {/* Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                  dragActive
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : 'border-stone-300 hover:border-stone-400 bg-stone-50/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileUpload}
                  data-testid="input-file-json-template"
                />
                <UploadCloud className="w-8 h-8 mx-auto text-stone-400 mb-2" />
                <p className="text-xs font-semibold text-stone-800">
                  Glissez-déposez votre fichier template .json ici
                </p>
                <p className="text-[11px] text-stone-500 mt-1">
                  ou cliquez pour explorer vos fichiers locaux
                </p>
              </div>

              {/* Validation Feedback */}
              {isProcessingFile && (
                <div className="p-3 text-xs text-stone-600 text-center animate-pulse">
                  Validation du schéma JSON en cours...
                </div>
              )}

              {validationErrors.length > 0 && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-xs">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Erreurs de validation du fichier JSON ({importedFilename}) :</span>
                  </div>
                  <ul className="text-[11px] list-disc list-inside space-y-1 text-rose-700 pl-1 max-h-40 overflow-y-auto">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {validTemplate && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3">
                  <div className="flex items-center gap-2 font-semibold text-xs text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Fichier JSON validé avec succès ({importedFilename})</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-white/70 p-3 rounded-lg border border-emerald-100">
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-semibold">Titre Principal</span>
                      <span className="font-medium text-stone-800 truncate block">
                        {validTemplate.meta.title}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-semibold">Slug URL</span>
                      <span className="font-mono text-[11px] text-stone-700 truncate block">
                        {validTemplate.meta.slug}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-semibold">Langue & Intention</span>
                      <span className="font-medium text-stone-800">
                        {validTemplate.meta.language.toUpperCase()} • {validTemplate.meta.searchIntent}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase font-semibold">Mot-clé Principal</span>
                      <span className="font-medium text-stone-800 truncate block">
                        {validTemplate.keywords.primary.keywordText || 'Non spécifié'}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-emerald-800">
                    Structure prête à injecter : <strong>{validTemplate.content.sections.length}</strong> sections éditoriales détectées.
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleApply}
                      data-testid="btn-apply-json-template"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs transition-colors"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      Appliquer le Template dans l'Éditeur
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-100 bg-stone-50/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
