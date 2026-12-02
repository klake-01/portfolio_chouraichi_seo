import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Trash2,
  RotateCcw,
  Copy,
  Languages,
  Edit3,
  FolderPlus,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  PenTool,
  PenLine,
  Settings2,
  FileJson
} from 'lucide-react';
import { RowActionsMenu } from './components/RowActionsMenu';
import { BulkActionToolbar } from '../components/BulkActionToolbar';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { CmsArticle, CmsCategory, ArticleStatus, SearchIntent } from './types';
import { ArticleEditorWorkspace } from './ArticleEditorWorkspace';
import {
  ArticleCreationDialog,
  CreationSource,
  BTN_PRIMARY,
  BTN_SECONDARY
} from './components/ArticleCreationDialog';
import {
  slugifyArticleTitle,
  formatArticleStatusLabel
} from '../../../utils/articleUtils';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-1';
const CONTROL =
  'w-full h-11 sm:h-10 px-3 bg-white border border-[#E8EAE5] rounded-xl text-sm text-[#171916] placeholder:text-[#6E736B] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30 transition-colors';
const CHECKBOX = 'w-4 h-4 rounded border-[#C9CDC4] accent-[#276A3C] cursor-pointer';
const ROW_BTN = `inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${FOCUS_RING}`;
const ROW_ICON_BTN = `inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${FOCUS_RING}`;

const INTENT_LABEL: Record<string, string> = {
  INFORMATIONAL: 'Informationnelle',
  COMMERCIAL: 'Commerciale',
  TRANSACTIONAL: 'Transactionnelle',
  NAVIGATIONAL: 'Navigationnelle'
};

const scoreTone = (score: number): string => {
  if (score >= 85) return 'text-[#276A3C]';
  if (score >= 70) return 'text-[#4F7F2E]';
  if (score >= 40) return 'text-amber-700';
  return 'text-red-700';
};

const formatUpdated = (iso?: string): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  const diffDays = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diffDays <= 0) return `Aujourd'hui ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} j`;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

export interface ArticlesLibraryViewProps {
  initialOpenCreateModal?: boolean;
  /** Which starting point the creation dialog opens on (blank form or JSON import). */
  initialCreateSource?: CreationSource;
  onClearOpenCreateModal?: () => void;
  onArticlesCountChange?: (activeCount: number) => void;
  onEditorStateChange?: (isEditing: boolean) => void;
}

export const ArticlesLibraryView: React.FC<ArticlesLibraryViewProps> = ({
  initialOpenCreateModal = false,
  initialCreateSource = 'blank',
  onClearOpenCreateModal,
  onArticlesCountChange,
  onEditorStateChange
}) => {
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters & Trash mode
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [langFilter, setLangFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'ACTIVE' | 'TRASH'>('ACTIVE');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // New-article creation flow (blank or JSON import)
  const [creationSource, setCreationSource] = useState<CreationSource | null>(null);

  // Edit Article Properties Modal
  const [isArticleModalOpen, setIsArticleModalOpen] = useState<boolean>(false);
  const [editingArticle, setEditingArticle] = useState<CmsArticle | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formSlug, setFormSlug] = useState<string>('');
  const [slugLocked, setSlugLocked] = useState<boolean>(false);
  const [formLanguage, setFormLanguage] = useState<'fr' | 'en'>('fr');
  const [formCategoryId, setFormCategoryId] = useState<string>('');
  const [formIntent, setFormIntent] = useState<SearchIntent>('INFORMATIONAL');
  const [formStatus, setFormStatus] = useState<ArticleStatus>('DRAFT');
  const [formSeoTitle, setFormSeoTitle] = useState<string>('');
  const [formMetaDesc, setFormMetaDesc] = useState<string>('');
  const [formExcerpt, setFormExcerpt] = useState<string>('');

  // Translation Creation Modal
  const [translationSource, setTranslationSource] = useState<CmsArticle | null>(null);
  const [translationTitle, setTranslationTitle] = useState<string>('');
  const [translationSlug, setTranslationSlug] = useState<string>('');

  // Categories Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatLang, setNewCatLang] = useState<'fr' | 'en'>('fr');
  const [newCatSilo, setNewCatSilo] = useState<string>('/seo/');

  // Permanent Purge Confirmation Modal
  const [purgeConfirm, setPurgeConfirm] = useState<{
    isOpen: boolean;
    ids: string[];
    targetName?: string;
  } | null>(null);

  // 3-Pane Editor Workspace active article ID (persisted cleanly in ?editorId= for crash recovery)
  const [editorArticleId, setEditorArticleId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('editorId');
  });

  const openEditorWorkspace = (targetId: string) => {
    setEditorArticleId(targetId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('cmsTab', 'cms-articles');
      url.searchParams.set('editorId', targetId);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const closeEditorWorkspace = () => {
    setEditorArticleId(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('editorId');
      window.history.replaceState({}, '', url.toString());
    }
    loadData();
  };

  useEffect(() => {
    onEditorStateChange?.(Boolean(editorArticleId));
  }, [editorArticleId, onEditorStateChange]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [artRes, catRes] = await Promise.all([
        fetch('/api/v1/admin/articles', { credentials: 'include' }),
        fetch('/api/v1/admin/categories', { credentials: 'include' })
      ]);

      if (artRes.ok) {
        const artJson = await artRes.json();
        if (artJson.success) {
          const list: CmsArticle[] = artJson.data || [];
          setArticles(list);
          onArticlesCountChange?.(list.filter((a) => !a.deletedAt).length);
        }
      }
      if (catRes.ok) {
        const catJson = await catRes.json();
        if (catJson.success) setCategories(catJson.data || []);
      }
    } catch {
      setBannerMsg({ type: 'error', text: 'Impossible de charger la bibliothèque d\'articles.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (initialOpenCreateModal) {
      setCreationSource(initialCreateSource);
      onClearOpenCreateModal?.();
    }
  }, [initialOpenCreateModal, initialCreateSource]);

  const activeArticles = useMemo(() => articles.filter((a) => !a.deletedAt), [articles]);
  const trashedArticles = useMemo(() => articles.filter((a) => Boolean(a.deletedAt)), [articles]);

  const filteredArticles = useMemo(() => {
    const pool = viewMode === 'TRASH' ? trashedArticles : activeArticles;
    return pool.filter((a) => {
      const matchesSearch =
        !searchQuery ||
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.slug.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
      const matchesLang = langFilter === 'ALL' || a.language === langFilter;
      const matchesCat = categoryFilter === 'ALL' || a.categoryId === categoryFilter;
      return matchesSearch && matchesStatus && matchesLang && matchesCat;
    });
  }, [activeArticles, trashedArticles, viewMode, searchQuery, statusFilter, langFilter, categoryFilter]);

  const openCreateModal = (source: CreationSource = 'blank') => {
    setCreationSource(source);
  };

  const handleArticleCreated = async ({
    articleId,
    title,
    warnings
  }: {
    articleId: string;
    title: string;
    warnings: string[];
  }) => {
    setCreationSource(null);
    setBannerMsg(
      warnings.length > 0
        ? { type: 'error', text: `« ${title} » créé, avec réserves : ${warnings.join(' ')}` }
        : { type: 'success', text: `« ${title} » créé. Rédaction en cours dans l'éditeur.` }
    );
    await loadData();
    openEditorWorkspace(articleId);
  };

  const openEditModal = (article: CmsArticle) => {
    setEditingArticle(article);
    setFormTitle(article.title);
    setFormSlug(article.slug);
    setSlugLocked(true);
    setFormLanguage(article.language);
    setFormCategoryId(article.categoryId || '');
    setFormIntent(article.searchIntent);
    setFormStatus(article.status);
    setFormSeoTitle(article.seoTitle || '');
    setFormMetaDesc(article.metaDescription || '');
    setFormExcerpt(article.excerpt || '');
    setIsArticleModalOpen(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMutating(true);
    setBannerMsg(null);

    try {
      const payload = {
        title: formTitle.trim(),
        slug: formSlug.trim() || slugifyArticleTitle(formTitle),
        language: formLanguage,
        categoryId: formCategoryId || null,
        searchIntent: formIntent,
        status: formStatus,
        seoTitle: formSeoTitle.trim() || null,
        metaDescription: formMetaDesc.trim() || null,
        excerpt: formExcerpt.trim() || null
      };

      const res = editingArticle
        ? await fetch(`/api/v1/admin/articles/${editingArticle.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, changeSummary: 'Édition métadonnées bibliothèque' }),
            credentials: 'include'
          })
        : await fetch('/api/v1/admin/articles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            credentials: 'include'
          });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerMsg({ type: 'error', text: data?.error?.message || 'Erreur lors de la sauvegarde de l\'article.' });
        return;
      }

      setIsArticleModalOpen(false);
      setBannerMsg({
        type: 'success',
        text: editingArticle ? 'Article mis à jour avec succès.' : 'Nouvel article créé avec groupe de traduction.'
      });
      await loadData();
    } finally {
      setIsMutating(false);
    }
  };

  const handleCreateTranslationSibling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!translationSource) return;
    setIsMutating(true);
    setBannerMsg(null);

    const targetLanguage = translationSource.language === 'fr' ? 'en' : 'fr';
    try {
      const res = await fetch(`/api/v1/admin/articles/${translationSource.id}/create-translation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage,
          title: translationTitle.trim(),
          slug: translationSlug.trim() || slugifyArticleTitle(translationTitle)
        }),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerMsg({ type: 'error', text: data?.error?.message || 'Impossible de créer la traduction liée.' });
        return;
      }

      setTranslationSource(null);
      setBannerMsg({
        type: 'success',
        text: `Traduction ${targetLanguage.toUpperCase()} créée et couplée (hreflang prêt).`
      });
      await loadData();
    } finally {
      setIsMutating(false);
    }
  };

  const handleDuplicate = async (articleId: string) => {
    setIsMutating(true);
    try {
      const res = await fetch(`/api/v1/admin/articles/${articleId}/duplicate`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        setBannerMsg({ type: 'success', text: 'Article dupliqué en brouillon.' });
        await loadData();
      }
    } finally {
      setIsMutating(false);
    }
  };

  const executeArticleMutation = async (
    action: 'SOFT_DELETE' | 'RESTORE' | 'PERMANENT_PURGE',
    ids: string[]
  ) => {
    if (ids.length === 0) return;
    setIsMutating(true);
    try {
      let res: Response;
      if (action === 'SOFT_DELETE') {
        res =
          ids.length === 1
            ? await fetch(`/api/v1/admin/articles/${ids[0]}`, { method: 'DELETE', credentials: 'include' })
            : await fetch('/api/v1/admin/articles/bulk-trash', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
                credentials: 'include'
              });
      } else if (action === 'RESTORE') {
        res = await fetch('/api/v1/admin/articles/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
          credentials: 'include'
        });
      } else {
        res =
          ids.length === 1
            ? await fetch(`/api/v1/admin/articles/${ids[0]}/purge`, {
                method: 'DELETE',
                credentials: 'include'
              })
            : await fetch('/api/v1/admin/articles/bulk-purge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
                credentials: 'include'
              });
      }

      if (res.ok) {
        setSelectedIds([]);
        await loadData();
        setBannerMsg({
          type: 'success',
          text:
            action === 'SOFT_DELETE'
              ? `${ids.length} article(s) déplacé(s) vers la corbeille.`
              : action === 'RESTORE'
              ? `${ids.length} article(s) restauré(s).`
              : `${ids.length} article(s) supprimé(s) définitivement.`
        });
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setIsMutating(true);
    try {
      const res = await fetch('/api/v1/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCatName.trim(),
          language: newCatLang,
          siloPath: newCatSilo.trim() || null
        }),
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewCatName('');
        await loadData();
      } else {
        setBannerMsg({ type: 'error', text: data?.error?.message || 'Erreur création catégorie.' });
      }
    } finally {
      setIsMutating(false);
    }
  };

  if (editorArticleId) {
    return (
      <ArticleEditorWorkspace
        articleId={editorArticleId}
        categories={categories}
        onClose={closeEditorWorkspace}
        onSwitchArticle={(nextId) => openEditorWorkspace(nextId)}
      />
    );
  }

  /* ---------------------------- Row rendering helpers ---------------------------- */
  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const articlePath = (article: CmsArticle) =>
    article.language === 'en' ? `/en/blog/${article.slug}/` : `/blog/${article.slug}/`;

  const openTranslationFor = (article: CmsArticle) => {
    setTranslationSource(article);
    setTranslationTitle('');
    setTranslationSlug('');
  };

  /** Quiet inline marker of the FR/EN pairing (replaces the former dedicated column). */
  const renderTranslationMark = (article: CmsArticle) => {
    const oppositeLang = article.language === 'fr' ? 'en' : 'fr';
    const sibling = article.translationGroup?.articles.find((s) => s.language === oppositeLang);
    if (!sibling) return null;
    return (
      <span
        className="shrink-0 inline-flex items-center gap-1 text-[#276A3C]"
        title={`Version ${oppositeLang.toUpperCase()} liée : ${sibling.title}`}
      >
        <Languages className="w-3 h-3" />
        {oppositeLang.toUpperCase()} lié
      </span>
    );
  };

  const renderRowActions = (article: CmsArticle) => {
    if (viewMode === 'TRASH') {
      return (
        <>
          <button
            type="button"
            onClick={() => executeArticleMutation('RESTORE', [article.id])}
            disabled={isMutating}
            data-testid="article-restore-btn"
            className={`${ROW_BTN} text-[#276A3C] hover:bg-[#EBF6E4]`}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden lg:inline">Restaurer</span>
          </button>
          <button
            type="button"
            onClick={() => setPurgeConfirm({ isOpen: true, ids: [article.id], targetName: article.title })}
            disabled={isMutating}
            aria-label={`Supprimer définitivement ${article.title}`}
            title="Supprimer définitivement"
            data-testid="article-purge-btn"
            className={`${ROW_ICON_BTN} text-red-700 hover:bg-red-50`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </>
      );
    }

    const oppositeLang = article.language === 'fr' ? 'en' : 'fr';
    const hasSibling = Boolean(article.translationGroup?.articles.some((s) => s.language === oppositeLang));

    return (
      <>
        <button
          type="button"
          onClick={() => openEditorWorkspace(article.id)}
          data-testid="article-open-editor-btn"
          className={`${ROW_BTN} text-[#171916] hover:bg-[#F1F2EE]`}
        >
          <PenLine className="w-4 h-4 text-[#525650]" />
          <span>Éditer</span>
        </button>
        <button
          type="button"
          onClick={() => executeArticleMutation('SOFT_DELETE', [article.id])}
          disabled={isMutating}
          aria-label={`Mettre « ${article.title} » à la corbeille`}
          title="Mettre à la corbeille"
          data-testid="article-delete-btn"
          className={`${ROW_ICON_BTN} text-[#60655C] hover:text-red-700 hover:bg-red-50`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <RowActionsMenu
          label={`Plus d'actions pour « ${article.title} »`}
          triggerTestId="article-row-menu-btn"
          items={[
            {
              label: 'Propriétés',
              icon: Settings2,
              testId: 'article-edit-btn',
              onSelect: () => openEditModal(article)
            },
            {
              label: 'Dupliquer',
              icon: Copy,
              testId: 'article-duplicate-btn',
              disabled: isMutating,
              onSelect: () => handleDuplicate(article.id)
            },
            ...(hasSibling
              ? []
              : [
                  {
                    label: `Créer la version ${oppositeLang.toUpperCase()}`,
                    icon: Languages,
                    testId: 'create-translation-btn',
                    onSelect: () => openTranslationFor(article)
                  }
                ])
          ]}
        />
      </>
    );
  };

  const hasActiveFilters =
    Boolean(searchQuery) || langFilter !== 'ALL' || statusFilter !== 'ALL' || categoryFilter !== 'ALL';

  const emptyState =
    viewMode === 'TRASH' ? (
      <p className="text-sm text-[#525650]">La corbeille est vide.</p>
    ) : hasActiveFilters ? (
      <div className="space-y-3">
        <p className="text-sm text-[#525650]">Aucun article ne correspond à ces filtres.</p>
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setLangFilter('ALL');
            setStatusFilter('ALL');
            setCategoryFilter('ALL');
          }}
          className={BTN_SECONDARY}
        >
          Réinitialiser les filtres
        </button>
      </div>
    ) : (
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#171916]">Aucun article pour l'instant</p>
        <p className="text-sm text-[#525650]">Créez un premier article, ou importez un modèle JSON déjà rédigé.</p>
      </div>
    );

  return (
    <div className="space-y-5" data-testid="cms-articles-library-root">
      {bannerMsg && (
        <div
          role="status"
          className={`p-3.5 rounded-2xl text-xs flex items-center justify-between border ${
            bannerMsg.type === 'success'
              ? 'bg-[#EBF6E4] text-[#276A3C] border-[#C8E5B4]'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-medium">{bannerMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="p-1 hover:opacity-70 cursor-pointer"
            aria-label="Fermer le message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <BulkActionToolbar
        selectedCount={selectedIds.length}
        isTrashView={viewMode === 'TRASH'}
        isProcessing={isMutating}
        onClearSelection={() => setSelectedIds([])}
        onBulkTrash={() => executeArticleMutation('SOFT_DELETE', selectedIds)}
        onBulkRestore={() => executeArticleMutation('RESTORE', selectedIds)}
        onBulkPurge={() => setPurgeConfirm({ isOpen: true, ids: selectedIds })}
      />

      {/* Page header — sits on the canvas, no wrapping frame */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-[#171916] font-display">Articles</h2>
          <p className="text-sm text-[#525650] mt-1">
            {activeArticles.length} {activeArticles.length > 1 ? 'articles actifs' : 'article actif'}
            {' · '}
            {activeArticles.filter((a) => a.status === 'PUBLISHED').length} publiés
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="import-json-template-btn"
            onClick={() => openCreateModal('json')}
            className={BTN_SECONDARY}
            title="Créer un article à partir d'un modèle JSON"
          >
            <FileJson className="w-4 h-4 text-[#525650]" />
            <span>Importer JSON</span>
          </button>
          <button
            type="button"
            data-testid="new-article-btn"
            onClick={() => openCreateModal('blank')}
            className={BTN_PRIMARY}
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel article</span>
          </button>
        </div>
      </div>

      {/* Toolbar: view switch, search, filters, categories */}
      <div className="flex flex-col 2xl:flex-row 2xl:items-center gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        <div className="flex items-center gap-1 p-1 h-11 sm:h-10 rounded-xl bg-[#F1F2EE] shrink-0 self-start" role="tablist" aria-label="Vue">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'ACTIVE'}
            data-testid="articles-view-active"
            onClick={() => {
              setViewMode('ACTIVE');
              setSelectedIds([]);
            }}
            className={`h-full px-3 rounded-lg text-sm transition-colors cursor-pointer ${FOCUS_RING} ${
              viewMode === 'ACTIVE'
                ? 'bg-white text-[#171916] font-semibold shadow-[0_1px_2px_rgba(23,25,22,0.08)]'
                : 'text-[#525650] font-medium hover:text-[#171916]'
            }`}
          >
            Actifs <span className="tabular-nums text-[#60655C] font-normal">{activeArticles.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'TRASH'}
            data-testid="articles-view-trash"
            onClick={() => {
              setViewMode('TRASH');
              setSelectedIds([]);
            }}
            className={`h-full px-3 rounded-lg text-sm transition-colors cursor-pointer inline-flex items-center gap-1.5 ${FOCUS_RING} ${
              viewMode === 'TRASH'
                ? 'bg-white text-[#171916] font-semibold shadow-[0_1px_2px_rgba(23,25,22,0.08)]'
                : 'text-[#525650] font-medium hover:text-[#171916]'
            }`}
          >
            Corbeille <span className="tabular-nums text-[#60655C] font-normal">{trashedArticles.length}</span>
          </button>
        </div>

        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#60655C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            data-testid="articles-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un titre ou un slug"
            aria-label="Rechercher un article"
            className={`${CONTROL} pl-9`}
          />
        </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 2xl:flex gap-2 shrink-0">
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} aria-label="Langue" className={`${CONTROL} 2xl:w-28`}>
            <option value="ALL">FR + EN</option>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Statut" className={`${CONTROL} 2xl:w-36`}>
            <option value="ALL">Tous statuts</option>
            <option value="IDEA">Idée</option>
            <option value="DRAFT">Brouillon</option>
            <option value="AI_REVIEW">Revue IA</option>
            <option value="EDITORIAL_REVIEW">Revue éditoriale</option>
            <option value="APPROVED">Approuvé</option>
            <option value="SCHEDULED">Planifié</option>
            <option value="PUBLISHED">Publié</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Catégorie" className={`${CONTROL} 2xl:w-48`}>
            <option value="ALL">Toutes catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.language.toUpperCase()})
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="manage-categories-btn"
            onClick={() => setIsCategoryModalOpen(true)}
            className={BTN_SECONDARY}
            title="Gérer les catégories"
          >
            <FolderPlus className="w-4 h-4 text-[#525650]" />
            <span>Catégories</span>
          </button>
        </div>
      </div>

      {/* Table surface */}
      <div className="bg-white rounded-2xl border border-[#E8EAE5]">
        {/* Desktop / tablet table — fixed layout, always fits the viewport */}
        <table className="hidden md:table w-full table-fixed text-sm">
          <thead>
            <tr className="border-b border-[#E8EAE5] text-left text-xs font-medium text-[#60655C]">
              <th scope="col" className="w-12 py-3 pl-4 pr-2">
                <input
                  type="checkbox"
                  aria-label="Sélectionner tous les articles affichés"
                  data-testid="articles-select-all"
                  checked={filteredArticles.length > 0 && filteredArticles.every((a) => selectedIds.includes(a.id))}
                  onChange={(e) => setSelectedIds(e.target.checked ? filteredArticles.map((a) => a.id) : [])}
                  className={CHECKBOX}
                />
              </th>
              <th scope="col" className="py-3 px-3 font-medium">Article</th>
              <th scope="col" className="hidden lg:table-cell w-[16%] py-3 px-3 font-medium">Catégorie</th>
              <th scope="col" className="w-16 py-3 px-3 font-medium text-right">SEO</th>
              <th scope="col" className="w-32 py-3 px-3 font-medium">Statut</th>
              <th scope="col" className="hidden 2xl:table-cell w-28 py-3 px-3 font-medium">Modifié</th>
              <th scope="col" className="w-[168px] py-3 pl-3 pr-4">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF0EB]">
            {isLoading && articles.length === 0 ? (
              [0, 1, 2, 3].map((i) => (
                <tr key={`sk-${i}`}>
                  <td colSpan={7} className="px-4 py-4">
                    <div className="h-5 w-2/3 rounded bg-[#F1F2EE] animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filteredArticles.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-14 text-center">{emptyState}</td>
              </tr>
            ) : (
              filteredArticles.map((article) => {
                const isSelected = selectedIds.includes(article.id);
                const statusInfo = formatArticleStatusLabel(article.status);
                return (
                  <tr
                    key={article.id}
                    data-testid={`article-row-${article.id}`}
                    className={`group transition-colors ${isSelected ? 'bg-[#F4FAF0]' : 'hover:bg-[#FAFAF8]'}`}
                  >
                    <td className="py-3 pl-4 pr-2 align-middle">
                      <input
                        type="checkbox"
                        aria-label={`Sélectionner ${article.title}`}
                        data-testid="article-row-checkbox"
                        checked={isSelected}
                        onChange={(e) => toggleSelected(article.id, e.target.checked)}
                        className={CHECKBOX}
                      />
                    </td>
                    <td className="py-3 px-3 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="shrink-0 w-7 text-[11px] font-semibold uppercase text-[#525650]">{article.language}</span>
                        {viewMode === 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => openEditorWorkspace(article.id)}
                            className={`min-w-0 text-left rounded cursor-pointer ${FOCUS_RING}`}
                            title={article.title}
                          >
                            <span className="font-bold block truncate text-[#171916] group-hover:text-[#276A3C] transition-colors">
                              {article.title}
                            </span>
                          </button>
                        ) : (
                          <span className="font-bold block truncate text-[#171916]" title={article.title}>
                            {article.title}
                          </span>
                        )}
                      </div>
                      <div className="pl-9 mt-0.5 flex items-center gap-2 min-w-0 text-xs text-[#60655C]">
                        <span className="font-mono truncate">{articlePath(article)}</span>
                        {renderTranslationMark(article)}
                      </div>
                    </td>
                    <td className="hidden lg:table-cell py-3 px-3 min-w-0">
                      <span className="block truncate text-[#171916]">
                        {article.category?.name || <span className="text-[#6E736B]">Sans catégorie</span>}
                      </span>
                      <span className="block truncate text-xs text-[#60655C] mt-0.5">
                        {INTENT_LABEL[article.searchIntent] || article.searchIntent}
                      </span>
                    </td>
                    <td className={`py-3 px-3 text-right font-semibold tabular-nums ${scoreTone(article.technicalSeoScore)}`}>
                      {article.technicalSeoScore}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full whitespace-nowrap ${statusInfo.badgeClass}`}>
                        {statusInfo.label}
                      </span>
                    </td>
                    <td className="hidden 2xl:table-cell py-3 px-3 text-xs text-[#60655C] whitespace-nowrap">
                      {formatUpdated(article.updatedAt)}
                    </td>
                    <td className="py-3 pl-3 pr-4">
                      <div className="flex items-center justify-end gap-1">{renderRowActions(article)}</div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Mobile list (< 768px) */}
        <ul className="md:hidden divide-y divide-[#EEF0EB]">
          {isLoading && articles.length === 0 ? (
            <li className="p-4">
              <div className="h-5 w-2/3 rounded bg-[#F1F2EE] animate-pulse" />
            </li>
          ) : filteredArticles.length === 0 ? (
            <li className="px-4 py-12 text-center">{emptyState}</li>
          ) : (
            filteredArticles.map((article) => {
              const isSelected = selectedIds.includes(article.id);
              const statusInfo = formatArticleStatusLabel(article.status);
              return (
                <li
                  key={`mobile-${article.id}`}
                  data-testid={`article-mobile-card-${article.id}`}
                  className={`flex gap-3 p-4 ${isSelected ? 'bg-[#F4FAF0]' : ''}`}
                >
                  <input
                    type="checkbox"
                    aria-label={`Sélectionner ${article.title}`}
                    checked={isSelected}
                    onChange={(e) => toggleSelected(article.id, e.target.checked)}
                    className={`${CHECKBOX} mt-1`}
                  />
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => viewMode === 'ACTIVE' && openEditorWorkspace(article.id)}
                      className={`block w-full text-left text-sm font-semibold text-[#171916] line-clamp-2 cursor-pointer ${FOCUS_RING}`}
                    >
                      {article.title}
                    </button>
                    <p className="mt-1 text-xs text-[#60655C] truncate">
                      <span className="font-semibold uppercase text-[#525650]">{article.language}</span>
                      {' · '}
                      {article.category?.name || 'Sans catégorie'}
                      {' · SEO '}
                      <span className={`font-semibold tabular-nums ${scoreTone(article.technicalSeoScore)}`}>
                        {article.technicalSeoScore}
                      </span>
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${statusInfo.badgeClass}`}>
                        {statusInfo.label}
                      </span>
                      <div className="flex items-center gap-1">{renderRowActions(article)}</div>
                    </div>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>


      {/* Create / Edit Article Modal */}
      {isArticleModalOpen && editingArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          data-testid="article-form-modal"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-[#E8EAE5] shadow-2xl">
            <div className="p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8] flex items-center justify-between">
              <h3 className="font-bold text-base sm:text-lg text-[#171916] font-display">
                {editingArticle ? "Propriétés de l'article" : 'Créer un nouvel article SEO'}
              </h3>
              <button
                type="button"
                onClick={() => setIsArticleModalOpen(false)}
                className="p-1.5 rounded-lg text-[#60655C] hover:text-[#171916] hover:bg-[#F1F2EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#171916] mb-1">Titre H1 *</label>
                  <input
                    type="text"
                    required
                    data-testid="article-title-input"
                    value={formTitle}
                    onChange={(e) => {
                      setFormTitle(e.target.value);
                      if (!slugLocked) {
                        setFormSlug(slugifyArticleTitle(e.target.value));
                      }
                    }}
                    placeholder="Guide complet du SEO technique au Maroc"
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#171916] mb-1">Langue</label>
                  <select
                    disabled={Boolean(editingArticle)}
                    data-testid="article-language-select"
                    value={formLanguage}
                    onChange={(e) => setFormLanguage(e.target.value as 'fr' | 'en')}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl font-semibold disabled:opacity-60"
                  >
                    <option value="fr">Français (FR)</option>
                    <option value="en">Anglais (EN)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#171916] mb-1">
                  Slug URL ({formLanguage === 'en' ? '/en/blog/...' : '/blog/...'})
                </label>
                <input
                  type="text"
                  required
                  data-testid="article-slug-input"
                  value={formSlug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setFormSlug(slugifyArticleTitle(e.target.value));
                  }}
                  placeholder="guide-seo-technique-maroc"
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl font-mono focus:border-[#171916] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#171916] mb-1">Catégorie</label>
                  <select
                    data-testid="article-category-select"
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl"
                  >
                    <option value="">Aucune</option>
                    {categories
                      .filter((c) => c.language === formLanguage)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#171916] mb-1">Intention</label>
                  <select
                    value={formIntent}
                    onChange={(e) => setFormIntent(e.target.value as SearchIntent)}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl"
                  >
                    <option value="INFORMATIONAL">INFORMATIONAL</option>
                    <option value="COMMERCIAL">COMMERCIAL</option>
                    <option value="TRANSACTIONAL">TRANSACTIONAL</option>
                    <option value="NAVIGATIONAL">NAVIGATIONAL</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#171916] mb-1">Statut</label>
                  <select
                    data-testid="article-status-select"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ArticleStatus)}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl"
                  >
                    <option value="IDEA">Idée</option>
                    <option value="DRAFT">Brouillon</option>
                    <option value="AI_REVIEW">Revue IA</option>
                    <option value="EDITORIAL_REVIEW">Revue Éditoriale</option>
                    <option value="APPROVED">Approuvé</option>
                    <option value="PUBLISHED">Publié</option>
                    <option value="ARCHIVED">Archivé</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#171916] mb-1">
                  SEO Title ({formSeoTitle.length} car. · reco SERP 50–60)
                </label>
                <input
                  type="text"
                  value={formSeoTitle}
                  onChange={(e) => setFormSeoTitle(e.target.value)}
                  placeholder="Laisser vide pour utiliser le Titre H1 par défaut"
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#171916] mb-1">
                  Meta Description ({formMetaDesc.length} car. · reco SERP 120–155)
                </label>
                <textarea
                  rows={2}
                  value={formMetaDesc}
                  onChange={(e) => setFormMetaDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#E8EAE5] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(false)}
                  className="px-4 py-2 font-semibold text-[#525650] bg-white border border-[#E8EAE5] rounded-xl hover:bg-[#F1F2EE] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  data-testid="article-submit-btn"
                  className="px-4 py-2 font-bold bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isMutating ? 'Enregistrement...' : editingArticle ? 'Mettre à jour' : 'Créer l\'article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Linked Bilingual Translation Modal */}
      {translationSource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          data-testid="translation-modal"
        >
          <div className="bg-white rounded-3xl max-w-md w-full border border-[#E8EAE5] shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E8EAE5] bg-[#FAFAF8] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#171916] font-display">
                Créer la version {translationSource.language === 'fr' ? 'Anglaise (EN)' : 'Française (FR)'}
              </h3>
              <button
                type="button"
                onClick={() => setTranslationSource(null)}
                className="p-1.5 rounded-lg text-[#60655C] hover:text-[#171916] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTranslationSibling} className="p-5 space-y-4 text-xs">
              <p className="text-[#525650]">
                Cet article sera relié à <strong className="text-[#171916]">{translationSource.title}</strong> dans le même{' '}
                <code className="font-mono bg-[#F1F2EE] px-1.5 py-0.5 rounded">TranslationGroup</code> pour générer automatiquement les balises <code className="font-mono">hreflang</code> réciproques.
              </p>

              <div>
                <label className="block font-semibold text-[#171916] mb-1">Titre dans la langue cible *</label>
                <input
                  type="text"
                  required
                  data-testid="translation-title-input"
                  value={translationTitle}
                  onChange={(e) => {
                    setTranslationTitle(e.target.value);
                    setTranslationSlug(slugifyArticleTitle(e.target.value));
                  }}
                  placeholder={translationSource.language === 'fr' ? 'Technical SEO Guide 2026' : 'Guide SEO Technique 2026'}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#171916] mb-1">Slug URL dédié</label>
                <input
                  type="text"
                  required
                  data-testid="translation-slug-input"
                  value={translationSlug}
                  onChange={(e) => setTranslationSlug(slugifyArticleTitle(e.target.value))}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTranslationSource(null)}
                  className="px-4 py-2 font-semibold text-[#525650] bg-white border border-[#E8EAE5] rounded-xl cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  data-testid="translation-submit-btn"
                  className="px-4 py-2 font-bold bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] rounded-xl cursor-pointer"
                >
                  Créer et coupler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Modal */}
      {isCategoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          data-testid="categories-modal"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col border border-[#E8EAE5] shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E8EAE5] bg-[#FAFAF8] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#171916] font-display">
                Catégories Éditoriales ({categories.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 rounded-lg text-[#60655C] hover:text-[#171916] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <form onSubmit={handleCreateCategory} className="p-3.5 bg-[#FAFAF8] rounded-2xl border border-[#E8EAE5] space-y-3">
                <span className="font-bold text-[#171916] block">Nouvelle catégorie</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Nom catégorie"
                    className="sm:col-span-2 px-3 py-1.5 bg-white border border-[#E8EAE5] rounded-xl"
                  />
                  <select
                    value={newCatLang}
                    onChange={(e) => setNewCatLang(e.target.value as 'fr' | 'en')}
                    className="px-2 py-1.5 bg-white border border-[#E8EAE5] rounded-xl font-semibold"
                  >
                    <option value="fr">FR</option>
                    <option value="en">EN</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCatSilo}
                    onChange={(e) => setNewCatSilo(e.target.value)}
                    placeholder="Silo cible (ex: /seo/)"
                    className="flex-1 px-3 py-1.5 bg-white border border-[#E8EAE5] rounded-xl font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="px-3.5 py-1.5 font-bold bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] rounded-xl cursor-pointer"
                  >
                    Ajouter
                  </button>
                </div>
              </form>

              <div className="divide-y divide-[#E8EAE5] border border-[#E8EAE5] rounded-2xl">
                {categories.map((cat) => (
                  <div key={cat.id} className="p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-[#F1F2EE] font-mono text-[10px] font-bold uppercase">
                          {cat.language}
                        </span>
                        <span className="font-bold text-[#171916]">{cat.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#60655C]">
                        slug: {cat.slug} {cat.siloPath ? `· silo: ${cat.siloPath}` : ''}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#276A3C] font-semibold">
                      {cat._count?.articles || 0} art.
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ArticleCreationDialog
        isOpen={creationSource !== null}
        initialSource={creationSource ?? 'blank'}
        categories={categories}
        onClose={() => setCreationSource(null)}
        onCreated={handleArticleCreated}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(purgeConfirm?.isOpen)}
        mode="PERMANENT_PURGE"
        entityLabel="article(s) (les mots-clés et médias partagés seront préservés)"
        itemCount={purgeConfirm?.ids.length || 0}
        targetName={purgeConfirm?.targetName}
        isProcessing={isMutating}
        onCancel={() => setPurgeConfirm(null)}
        onConfirm={async () => {
          if (!purgeConfirm) return;
          await executeArticleMutation('PERMANENT_PURGE', purgeConfirm.ids);
          setPurgeConfirm(null);
        }}
      />
    </div>
  );
};
