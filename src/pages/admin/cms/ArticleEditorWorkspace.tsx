import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  Save,
  Languages,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  Clock,
  RotateCcw,
  Plus,
  UploadCloud,
  History,
  Image as ImageIcon,
  Settings2,
  KeyRound,
  Sparkles,
  ShieldCheck,
  Check,
  X,
  Code,
  Copy,
  PanelLeftClose,
  PanelLeft,
  PanelRightClose,
  PanelRight,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  ListTree,
  Send,
  Loader2,
  RefreshCw,
  FileJson,
  ChevronDown,
  ExternalLink,
  Link2,
  Undo2
} from 'lucide-react';
import {
  CmsArticle,
  CmsCategory,
  CmsArticleVersion,
  CmsMediaAsset,
  CmsCtaTemplate,
  TiptapDoc,
  TiptapNode,
  SearchIntent,
  AiSuggestionItem,
  ArticleStatus
} from './types';
import { ArticleJsonModal } from './components/ArticleJsonModal';
import { MasterArticleTemplateJson } from '../../../utils/articleJsonTemplateEngine';
import { evaluateArticleSeo, ArticleSeoEvaluationInput } from '../../../utils/seoScoringEngine';
import {
  normalizeTiptapDoc,
  serializeTiptapDocToHtml,
  extractNodePlainText,
  extractHeadingOutline,
  validateHeadingHierarchy,
  computeDocWordStats,
  createHeadingBlock,
  createParagraphBlock,
  createListBlock,
  createBlockquote,
  createTableBlock,
  createImageFigureBlock,
  createCtaBlock,
  createFaqBlock,
  createCalloutBlock,
  createKeyTakeawaysBlock,
  createCodeBlock,
  createDividerBlock
} from '../../../utils/tiptapDocumentEngine';
import {
  IndexedDbDraftRecord,
  saveDraftToIndexedDb,
  getDraftFromIndexedDb,
  markDraftSyncedInIndexedDb,
  removeDraftFromIndexedDb,
  hasUnsyncedNewerDraft
} from '../../../utils/cmsIndexedDbRecovery';
import { slugifyArticleTitle, buildCanonicalArticleUrl } from '../../../utils/articleUtils';
import { generateArticleJsonLd } from '../../../utils/schemaGenerator';
import { InlineLinkTool, LinkTarget, PAGE_TYPE_LABEL, collectDocLinks, normalizeSitePath } from './components/InlineLinkTool';
import { DragPayload, getDragPayload, isEditorDrag, moveRange, sectionRange, setDragPayload, startDrag } from './components/editorDnd';
import { ArticleEditorOutline, InsertableBlockType } from './components/ArticleEditorOutline';
import { EditorBlock, BLOCK_LABEL } from './components/EditorBlock';
import { AutoTextarea } from './components/AutoTextarea';
import { DockMediaPanel } from './components/DockMediaPanel';
import { ImageUploadDialog } from './components/ImageUploadDialog';
import { MediaLibraryPicker } from './components/MediaLibraryPicker';
import { uploadMedia, type MediaSeoFields } from './mediaUpload';
import { ArticleBannerField } from './components/ArticleBannerField';
import { RowActionsMenu } from './components/RowActionsMenu';
import { SeoAuditFixPanel } from './components/SeoAuditFixPanel';
import { BTN_PRIMARY, BTN_SECONDARY, BTN_GHOST } from './components/ArticleCreationDialog';
import { AuditFixPlan, PreparedFix, applyAuditFixes, buildAuditFindings, buildDocDigest, docHasFaq, docHeadings, validateAuditFixes, normalizePath as normalizeFixPath } from '../../../utils/seoAuditFixEngine';

const AI_FIELD_LABEL: Record<string, string> = {
  metaDescription: 'Meta description',
  metaTitle: 'Balise title',
  seoTitle: 'Balise title',
  title: 'Titre H1',
  excerpt: 'Chapô',
  contentHtml: 'Contenu'
};

/** Picks the line of an AI answer that best fits a 120-155 char meta description. */
const pickBestMetaLine = (raw: string): string => {
  const candidates = raw
    .split(/\n+/)
    .map((l) => l.replace(/^[\s\-*\d.)]+/, '').replace(/^(meta[\s-]*description|description)\s*:\s*/i, '').replace(/^["«\s]+|["»\s]+$/g, '').trim())
    .filter((l) => l.length >= 40);
  if (!candidates.length) return raw.trim();
  const score = (l: string) => (l.length >= 120 && l.length <= 155 ? 0 : Math.min(Math.abs(l.length - 120), Math.abs(l.length - 155)));
  return [...candidates].sort((a, b) => score(a) - score(b))[0];
};

export interface ArticleEditorWorkspaceProps {
  articleId: string;
  categories: CmsCategory[];
  onClose: () => void;
  onSwitchArticle: (targetArticleId: string) => void;
}

type DockTab = 'seo' | 'keywords' | 'media' | 'revisions' | 'ai';
type SaveState = 'idle' | 'dirty' | 'idb_saved' | 'saving' | 'saved' | 'offline' | 'conflict';

export const ArticleEditorWorkspace: React.FC<ArticleEditorWorkspaceProps> = ({
  articleId,
  categories,
  onClose,
  onSwitchArticle
}) => {
  const [article, setArticle] = useState<CmsArticle | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [ctaTemplates, setCtaTemplates] = useState<CmsCtaTemplate[]>([]);

  // Editable Document Fields
  const [title, setTitle] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [excerpt, setExcerpt] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [searchIntent, setSearchIntent] = useState<SearchIntent>('INFORMATIONAL');
  const [seoTitle, setSeoTitle] = useState<string>('');
  const [featuredImageId, setFeaturedImageId] = useState<string | null>(null);
  // Banner asset kept locally so the canvas preview updates before the next server round-trip.
  const [featuredAsset, setFeaturedAsset] = useState<CmsMediaAsset | null>(null);
  const [robotsDirective, setRobotsDirective] = useState<string>('index,follow');
  // Server-only facts (duplicates, cannibalization, link table, translations) for the live audit.
  const [seoContext, setSeoContext] = useState<any>(null);
  const [metaDescription, setMetaDescription] = useState<string>('');
  const [doc, setDoc] = useState<TiptapDoc>({ type: 'doc', content: [] });
  const [versions, setVersions] = useState<CmsArticleVersion[]>([]);
  const [versionNumber, setVersionNumber] = useState<number>(1);
  const [status, setStatus] = useState<ArticleStatus>('DRAFT');
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  // Dock & UI State
  // Deep link from Audits SEO: ?editorDock=ai&auditFocus=RULE_A,RULE_B
  const [entryParams] = useState(() => {
    if (typeof window === 'undefined') return { dock: null as string | null, focus: [] as string[], linkTarget: null as string | null };
    const p = new URLSearchParams(window.location.search);
    return { dock: p.get('editorDock'), focus: (p.get('auditFocus') || '').split(',').filter(Boolean), linkTarget: p.get('linkTarget') };
  });
  const [dockTab, setDockTab] = useState<DockTab>(entryParams.dock === 'ai' ? 'ai' : 'seo');
  const [auditFocus, setAuditFocus] = useState<string[]>(entryParams.focus);
  // Inline links: live site pages this article can link to, and an optional target preset from Maillage interne.
  const [canvasEl, setCanvasEl] = useState<HTMLElement | null>(null);
  const [linkTargets, setLinkTargets] = useState<LinkTarget[] | null>(null);
  const [presetTargetId, setPresetTargetId] = useState<string | null>(entryParams.linkTarget);
  useEffect(() => {
    if (!entryParams.dock && !entryParams.focus.length && !entryParams.linkTarget) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('editorDock');
    url.searchParams.delete('auditFocus');
    url.searchParams.delete('linkTarget');
    window.history.replaceState({}, '', url.toString());
  }, [entryParams]);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [mediaRefreshKey, setMediaRefreshKey] = useState(0);
  // Pre-upload SEO dialog (file chosen, metadata not yet confirmed) and library picker target block.
  const [pendingUpload, setPendingUpload] = useState<{ file: File; targetBlockIndex?: number } | null>(null);
  const [libraryTarget, setLibraryTarget] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Responsive & Focus Mode Panels State
  const [isLeftPaneOpen, setIsLeftPaneOpen] = useState<boolean>(true);
  const [isRightDockOpen, setIsRightDockOpen] = useState<boolean>(true);
  const [isZenMode, setIsZenMode] = useState<boolean>(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState<boolean>(false);
  const [isMobileOutlineOpen, setIsMobileOutlineOpen] = useState<boolean>(false);
  const [isMobileDockOpen, setIsMobileDockOpen] = useState<boolean>(Boolean(entryParams.dock));
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);
  // Pane layout follows the width actually available to the workspace
  // (viewport minus the admin sidebar), not the viewport breakpoint.
  const [workspaceEl, setWorkspaceEl] = useState<HTMLDivElement | null>(null);
  const [workspaceWidth, setWorkspaceWidth] = useState<number>(() => {
    if (typeof window === 'undefined') return 1440;
    return window.innerWidth - (window.innerWidth >= 1024 ? 288 : 0);
  });
  useEffect(() => {
    if (!workspaceEl) return;
    const measure = () => {
      const w = Math.round(workspaceEl.getBoundingClientRect().width);
      setWorkspaceWidth((prev) => (Math.abs(prev - w) >= 8 ? w : prev));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(() => window.requestAnimationFrame(measure));
    ro.observe(workspaceEl);
    return () => ro.disconnect();
  }, [workspaceEl]);
  const isWideWorkspace = workspaceWidth >= 1500;
  // Keep the writing column >= ~560px: dock (320) needs 900px, dock + plan (256) needs 1120px.
  const dockInline = workspaceWidth >= 900;
  const outlineInline = workspaceWidth >= 1120;
  useEffect(() => {
    if (outlineInline) setIsMobileOutlineOpen(false);
    if (dockInline) setIsMobileDockOpen(false);
  }, [outlineInline, dockInline]);

  // Auto-height textareas re-measure when the canvas width changes.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => window.dispatchEvent(new Event('editor-layout-change')));
    return () => window.cancelAnimationFrame(id);
  }, [isLeftPaneOpen, isRightDockOpen, isZenMode]);

  // Recovery & Concurrency Conflict State
  const [recoveryCandidate, setRecoveryCandidate] = useState<IndexedDbDraftRecord | null>(null);
  const [conflictData, setConflictData] = useState<{ serverVersion: number; serverArticle: CmsArticle } | null>(null);

  // Phase 4: AI Content Studio & Suggestions State
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestionItem[]>([]);
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiModel, setAiModel] = useState<string>('meta-llama/llama-3.3-70b-instruct:free');
  // Connected providers come from Paramètres > Intelligence artificielle.
  const aiModelTouchedRef = useRef(false);
  const [aiModelGroups, setAiModelGroups] = useState<{ provider: string; label: string; models: { id: string; name: string }[] }[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadAiProviders = async () => {
      try {
        const res = await fetch('/api/v1/admin/ai/providers', { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        const connected = (data.providers || [])
          .filter((p: any) => p.isConnected && p.keyMask)
          .sort((a: any, b: any) => Number(b.isDefaultProvider) - Number(a.isDefaultProvider));
        if (cancelled) return;
        const groups = connected.map((p: any) => ({
          provider: p.provider,
          label: p.provider === 'OPENROUTER' ? 'OpenRouter' : 'Gemini',
          models: (Array.isArray(p.cachedFreeModels) ? p.cachedFreeModels : []).map((m: any) => ({
            id: m.id,
            name: String(m.name || m.id).replace(/\s*\((Free|Free Tier)\)$/i, ''),
          })),
        }));
        setAiModelGroups(groups);
        setAiModel((current) => {
          const all = groups.flatMap((g: any) => g.models.map((m: any) => m.id));
          if (aiModelTouchedRef.current && all.includes(current)) return current;
          return connected[0]?.defaultModelId || all[0] || current;
        });
      } catch {
        /* the dock falls back to the notice */
      }
    };
    loadAiProviders();
    window.addEventListener('focus', loadAiProviders);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', loadAiProviders);
    };
  }, []);

  // Phase 5: Deterministic SEO Scorer & Schema State
  const [editorAudit, setEditorAudit] = useState<any>(null);
  const [isAuditingSeo, setIsAuditingSeo] = useState<boolean>(false);
  const [showSchemaPreview, setShowSchemaPreview] = useState<boolean>(false);
  const [copiedSchema, setCopiedSchema] = useState<boolean>(false);

  // Mutable Refs for Debounced Timers & Autosave Mutex
  const idbTimerRef = useRef<number | null>(null);
  const pgTimerRef = useRef<number | null>(null);
  const serverVersionRef = useRef<number>(1);
  const dirtySeqRef = useRef<number>(0);
  const isSavingRef = useRef<boolean>(false);
  const latestPayloadRef = useRef<{
    title: string;
    slug: string;
    excerpt: string;
    categoryId: string;
    searchIntent: SearchIntent;
    seoTitle: string;
    metaDescription: string;
    featuredImageId: string | null;
    robotsDirective: string;
    doc: TiptapDoc;
  } | null>(null);

  const clearTimers = () => {
    if (idbTimerRef.current) window.clearTimeout(idbTimerRef.current);
    if (pgTimerRef.current) window.clearTimeout(pgTimerRef.current);
  };

  useEffect(() => {
    latestPayloadRef.current = {
      title,
      slug,
      excerpt,
      categoryId,
      searchIntent,
      seoTitle,
      metaDescription,
      featuredImageId,
      robotsDirective,
      doc
    };
  }, [title, slug, excerpt, categoryId, searchIntent, seoTitle, metaDescription, featuredImageId, robotsDirective, doc]);

  const hydrateFromArticle = (loaded: CmsArticle) => {
    const normalizedDoc = normalizeTiptapDoc(loaded.contentJson);
    setArticle(loaded);
    setTitle(loaded.title);
    setSlug(loaded.slug);
    setExcerpt(loaded.excerpt || '');
    setCategoryId(loaded.categoryId || '');
    setSearchIntent(loaded.searchIntent);
    setSeoTitle(loaded.seoTitle || '');
    setMetaDescription(loaded.metaDescription || '');
    setFeaturedImageId(loaded.featuredImageId || null);
    setFeaturedAsset(
      loaded.featuredImage || (loaded.media || []).find((m) => m.media?.id === loaded.featuredImageId)?.media || null
    );
    setRobotsDirective(loaded.robotsDirective || 'index,follow');
    setDoc(normalizedDoc);
    setVersionNumber(loaded.versionNumber);
    setStatus(loaded.status || 'DRAFT');
    serverVersionRef.current = loaded.versionNumber;
    setVersions(loaded.versions || []);
  };

  useEffect(() => {
    let cancelled = false;
    clearTimers();
    dirtySeqRef.current = 0;
    setActiveBlockIndex(null);

    const loadAll = async () => {
      setIsLoading(true);
      setLoadError('');
      setConflictData(null);
      setRecoveryCandidate(null);
      try {
        const [artRes, ctaRes] = await Promise.all([
          fetch(`/api/v1/admin/articles/${articleId}`, { credentials: 'include' }),
          fetch('/api/v1/admin/cta-templates', { credentials: 'include' })
        ]);
        const artJson = await artRes.json();
        const ctaJson = ctaRes.ok ? await ctaRes.json() : { success: false };

        if (cancelled) return;
        if (!artRes.ok || !artJson.success) {
          setLoadError(artJson?.error?.message || "Impossible de charger l'article.");
          return;
        }

        const loaded: CmsArticle = artJson.data;
        hydrateFromArticle(loaded);
        setSaveState('saved');

        if (ctaJson.success && Array.isArray(ctaJson.data)) {
          setCtaTemplates(ctaJson.data);
        }

        // Check IndexedDB for crash-recovered unsynced edits
        const localDraft = await getDraftFromIndexedDb(articleId);
        if (!cancelled && hasUnsyncedNewerDraft(localDraft, loaded.versionNumber, loaded.updatedAt)) {
          setRecoveryCandidate(localDraft);
        }
      } catch {
        if (!cancelled) setLoadError('Erreur réseau lors du chargement de l’éditeur.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadAll();
    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [articleId]);

  const outline = useMemo(() => extractHeadingOutline(doc), [doc]);
  const hierarchyIssues = useMemo(() => validateHeadingHierarchy(outline), [outline]);
  const wordStats = useMemo(() => computeDocWordStats(doc), [doc]);
  // Media placed in the body (image blocks), for the media dock's "in this article" view.
  const mediaIdsInDoc = useMemo(() => {
    const ids = new Set<string>();
    const walk = (nodes?: TiptapNode[]) =>
      nodes?.forEach((n) => {
        if (n.type === 'imageFigure' && n.attrs?.mediaId) ids.add(String(n.attrs.mediaId));
        walk(n.content);
      });
    walk(doc.content);
    return ids;
  }, [doc]);

  // Instant Deterministic SEO Scoring (0ms Client-Side Calculation on every keystroke)
  const keywordSignature = (article?.keywords || []).map((k) => `${k.keyword?.id}:${k.targetType}`).join('|');
  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    fetch(`/api/v1/admin/articles/${articleId}/seo-context`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.success) setSeoContext(json.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [articleId, keywordSignature]);

  const liveSeoAudit = useMemo(() => {
    const rawHtml = serializeTiptapDocToHtml(doc);
    const norm = (v?: string | null) => (v || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const myTitle = norm(seoTitle || title);
    const myDesc = norm(metaDescription);
    const siblings: Array<{ title: string; seoTitle: string | null; metaDescription: string | null; slug: string }> = seoContext?.siblings || [];
    const featured = featuredAsset?.id === featuredImageId ? featuredAsset : (article?.media || []).find((m) => m.media?.id === featuredImageId)?.media;
    const input: ArticleSeoEvaluationInput = {
      id: articleId,
      title: title || '',
      slug: slug || '',
      excerpt: excerpt || null,
      contentHtml: rawHtml,
      contentJson: doc,
      wordCount: wordStats.wordCount,
      seoTitle: seoTitle || null,
      metaDescription: metaDescription || null,
      canonicalUrl: article?.canonicalUrl || null,
      robotsDirective,
      language: article?.language || 'fr',
      category: categories.find((c) => c.id === categoryId) || seoContext?.category || null,
      keywords: article?.keywords || [],
      media: article?.media || [],
      internalLinks: seoContext?.internalLinks || [],
      translationGroupId: article?.translationGroupId || null,
      hasTranslationSibling: Boolean(seoContext?.hasTranslationSibling),
      otherArticlesWithSameKeyword: seoContext?.otherArticlesWithSameKeyword || [],
      conflictingCommercialPages: seoContext?.conflictingCommercialPages || [],
      featuredImageId,
      featuredImageAlt: featured ? featured.altText || '' : featuredImageId ? '' : null,
      selfCanonicalUrl: seoContext?.selfCanonicalUrl || null,
      duplicateTitleWith: myTitle ? siblings.filter((o) => norm(o.seoTitle || o.title) === myTitle) : [],
      duplicateDescriptionWith: myDesc ? siblings.filter((o) => norm(o.metaDescription) === myDesc) : []
    };
    return evaluateArticleSeo(input);
  }, [articleId, title, slug, excerpt, seoTitle, metaDescription, doc, robotsDirective, featuredImageId, categoryId, categories, seoContext, wordStats.wordCount, article?.language, article?.keywords, article?.media, featuredAsset, article?.canonicalUrl, article?.translationGroupId]);

  const handleTogglePublish = async (nextStatus: ArticleStatus) => {
    setIsPublishing(true);
    try {
      // First save active document changes
      await executeServerAutosave({ createCheckpoint: true });

      const res = await fetch(`/api/v1/admin/articles/${articleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus(nextStatus);
        setArticle(data.data);
        setToastMsg({
          type: 'success',
          text:
            nextStatus === 'PUBLISHED'
              ? 'Article publié avec succès ! En ligne sur le blog.'
              : 'Article repassé en brouillon.'
        });
      } else {
        setToastMsg({
          type: 'error',
          text: data.error?.message || 'Erreur lors du changement de statut.'
        });
      }
    } catch (err: any) {
      setToastMsg({ type: 'error', text: err.message || 'Erreur de connexion.' });
    } finally {
      setIsPublishing(false);
    }
  };

  const buildDraftSnapshot = (synced = false): IndexedDbDraftRecord => {
    const snap = latestPayloadRef.current!;
    return {
      articleId,
      baseVersion: serverVersionRef.current,
      title: snap.title,
      slug: snap.slug,
      excerpt: snap.excerpt || null,
      seoTitle: snap.seoTitle || null,
      metaDescription: snap.metaDescription || null,
      categoryId: snap.categoryId || null,
      searchIntent: snap.searchIntent,
      contentJson: snap.doc,
      contentHtml: serializeTiptapDocToHtml(snap.doc),
      updatedAt: new Date().toISOString(),
      synced
    };
  };

  const executeServerAutosave = async (options?: { createCheckpoint?: boolean; forcedVersion?: number }) => {
    if (!latestPayloadRef.current || isSavingRef.current) return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      await saveDraftToIndexedDb(buildDraftSnapshot(false));
      setSaveState('offline');
      return;
    }

    isSavingRef.current = true;
    const seqAtStart = dirtySeqRef.current;
    setSaveState('saving');

    try {
      const snap = latestPayloadRef.current;
      const docPlainText = extractNodePlainText(snap.doc).trim();
      const contentHtml =
        docPlainText.length > 0
          ? serializeTiptapDocToHtml(snap.doc)
          : (article?.contentHtml && article.contentHtml !== '<p></p>' ? article.contentHtml : serializeTiptapDocToHtml(snap.doc));
      const res = await fetch(`/api/v1/admin/articles/${articleId}/autosave`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseVersion: options?.forcedVersion ?? serverVersionRef.current,
          title: snap.title.trim() || 'Sans titre',
          slug: snap.slug.trim() || undefined,
          excerpt: snap.excerpt.trim() || null,
          categoryId: snap.categoryId || null,
          searchIntent: snap.searchIntent,
          seoTitle: snap.seoTitle.trim() || null,
          metaDescription: snap.metaDescription.trim() || null,
          featuredImageId: snap.featuredImageId,
          robotsDirective: snap.robotsDirective,
          contentJson: snap.doc,
          contentHtml,
          createCheckpoint: options?.createCheckpoint ?? false
        }),
        credentials: 'include'
      });

      const body = await res.json();

      if (res.status === 409 && body?.error?.code === 'VERSION_CONFLICT') {
        setConflictData({
          serverVersion: body.error.serverVersion,
          serverArticle: body.error.serverArticle
        });
        setSaveState('conflict');
        return;
      }

      if (!res.ok || !body.success) {
        await saveDraftToIndexedDb(buildDraftSnapshot(false));
        setSaveState('offline');
        return;
      }

      const nextVer: number = body.data.versionNumber;
      serverVersionRef.current = nextVer;
      setVersionNumber(nextVer);
      if (body.data.article) {
        setArticle(body.data.article);
        setVersions(body.data.article.versions || []);
      }

      // Only mark IndexedDB synced if user hasn't typed more characters while network request flew
      if (dirtySeqRef.current === seqAtStart) {
        await markDraftSyncedInIndexedDb(articleId, nextVer, body.data.updatedAt);
        setSaveState('saved');
      } else {
        await saveDraftToIndexedDb(buildDraftSnapshot(false));
        setSaveState('idb_saved');
      }
    } catch {
      await saveDraftToIndexedDb(buildDraftSnapshot(false));
      setSaveState('offline');
    } finally {
      isSavingRef.current = false;
    }
  };

  const scheduleTwoTierAutosave = () => {
    dirtySeqRef.current += 1;
    setSaveState('dirty');

    if (idbTimerRef.current) window.clearTimeout(idbTimerRef.current);
    if (pgTimerRef.current) window.clearTimeout(pgTimerRef.current);

    // Tier 1: Fast asynchronous IndexedDB snapshot (400ms idle)
    idbTimerRef.current = window.setTimeout(async () => {
      await saveDraftToIndexedDb(buildDraftSnapshot(false));
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setSaveState('offline');
      } else {
        setSaveState((prev) => (prev === 'dirty' ? 'idb_saved' : prev));
      }
    }, 400);

    // Tier 2: Debounced PostgreSQL synchronization (2000ms idle)
    pgTimerRef.current = window.setTimeout(() => {
      executeServerAutosave({ createCheckpoint: false });
    }, 2000);
  };

  const applyDocChange = (nextContent: TiptapNode[]) => {
    setDoc({ type: 'doc', content: nextContent });
    scheduleTwoTierAutosave();
  };

  const buildBlock = (blockType: InsertableBlockType): TiptapNode => {
    const isEn = article?.language === 'en';
    switch (blockType) {
      case 'h2':
        return createHeadingBlock(2, '');
      case 'h3':
        return createHeadingBlock(3, '');
      case 'h4':
        return createHeadingBlock(4, '');
      case 'bulletList':
        return createListBlock(false, ['', '']);
      case 'orderedList':
        return createListBlock(true, ['', '']);
      case 'blockquote':
        return createBlockquote('');
      case 'callout':
        return createCalloutBlock('tip', '', '');
      case 'keyTakeaways':
        return createKeyTakeawaysBlock(isEn ? 'Key takeaways' : 'À retenir', ['', '']);
      case 'codeBlock':
        return createCodeBlock('', '');
      case 'divider':
        return createDividerBlock();
      case 'table':
        return createTableBlock();
      case 'ctaBlock':
        return createCtaBlock(ctaTemplates.find((t) => t.language === (article?.language || 'fr')) || ctaTemplates[0]);
      case 'faqAccordionBlock':
        return createFaqBlock();
      case 'imageFigure':
        return {
          type: 'imageFigure',
          attrs: { mediaId: '', src: '', webpUrl: null, avifUrl: null, alt: '', caption: '' }
        };
      case 'paragraph':
      default:
        return createParagraphBlock('');
    }
  };

  /** Inserts a block right after the active block (or at the end) and focuses it. */
  const insertNodesAt = (nodes: TiptapNode[], options?: { atEnd?: boolean }) => {
    const content = doc.content;
    const isLonePlaceholder =
      content.length === 1 && content[0].type === 'paragraph' && !extractNodePlainText(content[0]).trim();
    let next: TiptapNode[];
    let firstIndex: number;
    if (isLonePlaceholder && !options?.atEnd) {
      next = [...nodes];
      firstIndex = 0;
    } else if (!options?.atEnd && activeBlockIndex !== null && activeBlockIndex < content.length) {
      firstIndex = activeBlockIndex + 1;
      next = [...content.slice(0, firstIndex), ...nodes, ...content.slice(firstIndex)];
    } else {
      firstIndex = content.length;
      next = [...content, ...nodes];
    }
    applyDocChange(next);
    const lastIndex = firstIndex + nodes.length - 1;
    setActiveBlockIndex(lastIndex);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`editor-block-${lastIndex}`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const field = el.querySelector<HTMLElement>('textarea, input:not([type=file]), select');
      field?.focus({ preventScroll: true });
    });
  };

  const handleInsertBlock = (blockType: InsertableBlockType, options?: { atEnd?: boolean }) => {
    if (blockType === 'faqAccordionBlock' && docHasFaq(doc)) {
      const faqIdx = doc.content.findIndex((n) => n.type === 'faqAccordionBlock');
      setActiveBlockIndex(faqIdx);
      document.getElementById(`editor-block-${faqIdx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setToastMsg({ type: 'error', text: 'L’article contient déjà une FAQ : ajoutez vos questions dans ce bloc.' });
      return;
    }
    insertNodesAt([buildBlock(blockType)], options);
  };

  const handleUpdateBlock = (idx: number, updater: (node: TiptapNode) => TiptapNode) => {
    const copy = [...doc.content];
    copy[idx] = updater(copy[idx]);
    applyDocChange(copy);
  };

  const handleMoveBlock = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= doc.content.length) return;
    const copy = [...doc.content];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    applyDocChange(copy);
    setActiveBlockIndex(target);
  };

  const handleDuplicateBlock = (idx: number) => {
    const source = doc.content[idx];
    if (!source) return;
    if (source.type === 'faqAccordionBlock') {
      setToastMsg({ type: 'error', text: 'Une seule FAQ par article : le schéma FAQPage ne doit pas être dupliqué.' });
      return;
    }
    const clone: TiptapNode = JSON.parse(JSON.stringify(source));
    const copy = [...doc.content];
    copy.splice(idx + 1, 0, clone);
    applyDocChange(copy);
    setActiveBlockIndex(idx + 1);
  };

  const handleRemoveBlock = (idx: number) => {
    const copy = doc.content.filter((_, i) => i !== idx);
    applyDocChange(copy.length > 0 ? copy : [createParagraphBlock('')]);
    setActiveBlockIndex((prev) => (prev === null ? null : prev === idx ? (idx > 0 ? idx - 1 : null) : prev > idx ? prev - 1 : prev));
  };

  // ---------------- Drag & drop (blocks, sections from the plan, new blocks from the palette)
  const [canvasDrop, setCanvasDrop] = useState<{ index: number; edge: 'before' | 'after' } | null>(null);
  const [outlineDrop, setOutlineDrop] = useState<{ blockIndex: number; edge: 'before' | 'after' } | null>(null);
  const [dragLabel, setDragLabel] = useState<string | null>(null);

  const clearDrag = () => {
    setCanvasDrop(null);
    setOutlineDrop(null);
    setDragLabel(null);
    setDragPayload(null);
  };

  useEffect(() => {
    const end = () => window.setTimeout(clearDrag, 0);
    window.addEventListener('dragend', end);
    return () => window.removeEventListener('dragend', end);
  }, []);

  const describeRange = (from: number, to: number) => {
    const first = doc.content[from];
    const name = first ? extractNodePlainText(first).trim().slice(0, 48) : '';
    if (first?.type === 'heading' && to - from > 1) return `Section « ${name || 'sans titre'} » (${to - from} blocs)`;
    return first ? `${BLOCK_LABEL(first)}${name ? ` « ${name} »` : ''}` : 'Bloc';
  };

  const beginDrag = (e: React.DragEvent, payload: DragPayload, preview?: HTMLElement | null) => {
    startDrag(e, payload, preview);
    setDragLabel(payload.label);
  };

  const handleDragStartBlock = (idx: number, e: React.DragEvent) => {
    const node = doc.content[idx];
    const range = node?.type === 'heading' ? sectionRange(doc.content, idx) : { from: idx, to: idx + 1 };
    beginDrag(e, { kind: 'range', ...range, label: describeRange(range.from, range.to) }, document.getElementById(`editor-block-${idx}`));
  };

  const handleDragStartSection = (idx: number, e: React.DragEvent) => {
    const range = sectionRange(doc.content, idx);
    beginDrag(e, { kind: 'range', ...range, label: describeRange(range.from, range.to) });
  };

  const handleDragStartNew = (blockType: InsertableBlockType, label: string, e: React.DragEvent) => {
    beginDrag(e, { kind: 'new', blockType, label: `Nouveau bloc : ${label}` });
  };

  const acceptDrag = (e: React.DragEvent) => {
    if (!isEditorDrag(e)) return false;
    e.preventDefault();
    e.dataTransfer.dropEffect = getDragPayload()?.kind === 'new' ? 'copy' : 'move';
    return true;
  };

  const handleDragOverBlock = (index: number, edge: 'before' | 'after', e: React.DragEvent) => {
    if (!acceptDrag(e)) return;
    setOutlineDrop(null);
    setCanvasDrop((prev) => (prev && prev.index === index && prev.edge === edge ? prev : { index, edge }));
  };

  const handleDragOverHeading = (blockIndex: number, edge: 'before' | 'after', e: React.DragEvent) => {
    if (!acceptDrag(e)) return;
    setCanvasDrop(null);
    setOutlineDrop((prev) => (prev && prev.blockIndex === blockIndex && prev.edge === edge ? prev : { blockIndex, edge }));
  };

  /** Applies the current drag payload so it lands before doc.content[insertBefore]. */
  const performDrop = (insertBefore: number) => {
    const payload = getDragPayload();
    clearDrag();
    if (!payload) return;
    const content = doc.content;
    if (payload.kind === 'new') {
      if (payload.blockType === 'faqAccordionBlock' && docHasFaq(doc)) {
        setToastMsg({ type: 'error', text: 'L’article contient déjà une FAQ : ajoutez vos questions dans ce bloc.' });
        return;
      }
      const isLonePlaceholder = content.length === 1 && content[0].type === 'paragraph' && !extractNodePlainText(content[0]).trim();
      const node = buildBlock(payload.blockType);
      const next = isLonePlaceholder ? [node] : [...content.slice(0, insertBefore), node, ...content.slice(insertBefore)];
      const at = isLonePlaceholder ? 0 : insertBefore;
      applyDocChange(next);
      setActiveBlockIndex(at);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`editor-block-${at}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.querySelector<HTMLElement>('textarea, input:not([type=file])')?.focus({ preventScroll: true });
      });
      return;
    }
    const moved = moveRange(content, payload.from, payload.to, insertBefore);
    if (!moved) return;
    applyDocChange(moved.next);
    setActiveBlockIndex(moved.newStart);
    setToastMsg({ type: 'success', text: `${payload.label} déplacé(e).` });
    window.requestAnimationFrame(() =>
      document.getElementById(`editor-block-${moved.newStart}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    );
  };

  const handleDropOnCanvas = (e: React.DragEvent) => {
    if (!isEditorDrag(e)) return;
    e.preventDefault();
    if (!canvasDrop) return clearDrag();
    performDrop(canvasDrop.edge === 'before' ? canvasDrop.index : canvasDrop.index + 1);
  };

  const handleDropOnOutline = (e: React.DragEvent) => {
    if (!isEditorDrag(e)) return;
    e.preventDefault();
    if (!outlineDrop) return clearDrag();
    // "After" a heading in the plan means after its whole section.
    performDrop(outlineDrop.edge === 'before' ? outlineDrop.blockIndex : sectionRange(doc.content, outlineDrop.blockIndex).to);
  };

  /** Every editor upload first goes through the SEO dialog (alt, title, keywords, credit, rights). */
  const handleEditorImageUpload = (file: File, targetBlockIndex?: number) => {
    setToastMsg(null);
    setPendingUpload({ file, targetBlockIndex });
  };

  const performEditorImageUpload = async (fields: MediaSeoFields) => {
    if (!pendingUpload) return;
    const { file, targetBlockIndex } = pendingUpload;
    setIsUploadingImage(true);
    try {
      const uploadedAsset = await uploadMedia(file, { ...fields, articleId, usageRole: 'INLINE' });
      setMediaRefreshKey((k) => k + 1);
      const newFigure = createImageFigureBlock(uploadedAsset);
      if (typeof targetBlockIndex === 'number' && doc.content[targetBlockIndex]) {
        handleUpdateBlock(targetBlockIndex, () => newFigure);
      } else {
        insertNodesAt([newFigure]);
      }
      setPendingUpload(null);
      setToastMsg({ type: 'success', text: `Image « ${uploadedAsset.seoFilename} » optimisée (AVIF/WebP, ${(uploadedAsset.variants || []).length + 1} tailles) avec ses métadonnées.` });
    } finally {
      setIsUploadingImage(false);
    }
  };

  /** Inserts an existing library image after the active block and links it to this article. */
  const handleInsertLibraryMedia = async (asset: CmsMediaAsset) => {
    insertNodesAt([createImageFigureBlock(asset)]);
    setToastMsg({ type: 'success', text: `Image "${asset.title || asset.seoFilename}" insérée.` });
    try {
      await fetch(`/api/v1/admin/media/${asset.id}/link`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId, usageRole: 'INLINE' })
      });
      setMediaRefreshKey((k) => k + 1);
    } catch {
      /* The block is already in the article; the usage link is bookkeeping only. */
    }
  };

  const handlePickIntoBlock = async (asset: CmsMediaAsset) => {
    const target = libraryTarget;
    setLibraryTarget(null);
    if (target === null || !doc.content[target]) return;
    handleUpdateBlock(target, () => createImageFigureBlock(asset));
    setToastMsg({ type: 'success', text: `Image « ${asset.title || asset.seoFilename} » insérée depuis la bibliothèque.` });
    try {
      await fetch(`/api/v1/admin/media/${asset.id}/link`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId, usageRole: 'INLINE' })
      });
      setMediaRefreshKey((k) => k + 1);
    } catch {
      /* usage link is bookkeeping only */
    }
  };

  const handleRestoreIndexedDbDraft = async () => {
    if (!recoveryCandidate) return;
    setTitle(recoveryCandidate.title);
    setSlug(recoveryCandidate.slug);
    setExcerpt(recoveryCandidate.excerpt || '');
    setCategoryId(recoveryCandidate.categoryId || '');
    setSearchIntent((recoveryCandidate.searchIntent as SearchIntent) || 'INFORMATIONAL');
    setSeoTitle(recoveryCandidate.seoTitle || '');
    setMetaDescription(recoveryCandidate.metaDescription || '');
    setDoc(normalizeTiptapDoc(recoveryCandidate.contentJson));
    setRecoveryCandidate(null);
    setToastMsg({
      type: 'success',
      text: 'Brouillon local restauré depuis IndexedDB.'
    });
    window.setTimeout(() => {
      executeServerAutosave({ createCheckpoint: true });
    }, 50);
  };

  const handleDiscardIndexedDbDraft = async () => {
    setRecoveryCandidate(null);
    await removeDraftFromIndexedDb(articleId);
  };

  const handleRestoreRevision = async (targetVersionNumber: number) => {
    setToastMsg(null);
    const res = await fetch(
      `/api/v1/admin/articles/${articleId}/versions/${targetVersionNumber}/restore`,
      { method: 'POST', credentials: 'include' }
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      setToastMsg({
        type: 'error',
        text: data?.error?.message || 'Impossible de restaurer cette révision.'
      });
      return;
    }

    hydrateFromArticle(data.data.article);
    await markDraftSyncedInIndexedDb(articleId, data.data.article.versionNumber);
    setSaveState('saved');
    setToastMsg({
      type: 'success',
      text: `Version v${targetVersionNumber} restaurée (sauvegarde automatique v${data.data.backupVersionNumber} créée).`
    });
  };

  const fetchAiSuggestions = async () => {
    try {
      const res = await fetch(`/api/v1/admin/articles/${articleId}/ai-suggestions`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setAiSuggestions(data.suggestions || []);
      }
    } catch (err) {
      console.error('Failed to load AI suggestions', err);
    }
  };

  const fetchEditorSeoAudit = async () => {
    try {
      const res = await fetch(`/api/v1/admin/articles/${articleId}/seo-audit`, { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setEditorAudit(json.data);
        }
      }
    } catch {
      // non-blocking
    }
  };

  /** Saves the latest edits (waiting for a save already in flight) so the server audits what is on screen. */
  const flushServerSave = async () => {
    for (let i = 0; i < 50 && isSavingRef.current; i++) await new Promise((r) => setTimeout(r, 100));
    if (pgTimerRef.current) window.clearTimeout(pgTimerRef.current);
    await executeServerAutosave();
    for (let i = 0; i < 50 && isSavingRef.current; i++) await new Promise((r) => setTimeout(r, 100));
  };

  const runEditorSeoAudit = async () => {
    setIsAuditingSeo(true);
    try {
      await flushServerSave();
      const res = await fetch(`/api/v1/admin/articles/${articleId}/seo-audit`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setEditorAudit(json.data);
          setArticle((prev) =>
            prev
              ? {
                  ...prev,
                  technicalSeoScore: json.data.technicalScore,
                  editorialQualityScore: json.data.editorialScore || prev.editorialQualityScore
                }
              : prev
          );
          setToastMsg({
            type: 'success',
            text: `Audit enregistré : technique ${json.data.technicalScore}/100, éditorial ${json.data.editorialScore ?? '–'}/100.`
          });
        }
      }
    } catch (err: any) {
      setToastMsg({ type: 'error', text: err.message || "Erreur lors de l'audit SEO." });
    } finally {
      setIsAuditingSeo(false);
    }
  };

  useEffect(() => {
    if (articleId) {
      fetchAiSuggestions();
      fetchEditorSeoAudit();
    }
  }, [articleId]);

  const handleRunAiOperation = async (operationType: string, targetField: string) => {
    setIsGeneratingAi(true);
    setToastMsg(null);
    try {
      const primaryKw = article?.keywords?.find((k) => k.targetType === 'PRIMARY')?.keyword?.keywordText || '';
      const res = await fetch('/api/v1/admin/ai/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          articleId,
          modelId: aiModel,
          operationType,
          targetField,
          context: {
            title,
            targetKeyword: primaryKw,
            language: article?.language || 'fr',
            category: categories.find((c) => c.id === categoryId)?.name,
            seoTitle,
            metaDescription,
            excerpt,
            headings: docHeadings(doc),
            wordCount: wordStats.wordCount,
            hasFaq: docHasFaq(doc),
            currentContent: serializeTiptapDocToHtml(doc),
          },
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Échec de la génération IA');
      }

      await fetchAiSuggestions();
      setToastMsg({ type: 'success', text: 'Suggestion IA générée et prête pour votre relecture.' });
    } catch (err: any) {
      setToastMsg({ type: 'error', text: err.message || 'Erreur lors de l\'appel IA.' });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleApplyAiSuggestion = async (sug: AiSuggestionItem) => {
    try {
      // The editor owns the article state: the server only records the approval,
      // the change reaches the database through the regular versioned autosave.
      const res = await fetch(`/api/v1/admin/ai-suggestions/${sug.id}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ applyToArticle: false })
      });
      if (!res.ok) {
        setToastMsg({ type: 'error', text: 'Impossible d’appliquer la suggestion.' });
        return;
      }
      const value = sug.proposedValue.trim();
      if (sug.targetField === 'metaDescription') {
        setMetaDescription(pickBestMetaLine(value));
        scheduleTwoTierAutosave();
      } else if (sug.targetField === 'metaTitle' || sug.targetField === 'seoTitle') {
        setSeoTitle(value.split('\n')[0]);
        scheduleTwoTierAutosave();
      } else if (sug.targetField === 'title') {
        setTitle(value.split('\n')[0]);
        scheduleTwoTierAutosave();
      } else if (sug.targetField === 'excerpt') {
        setExcerpt(value);
        scheduleTwoTierAutosave();
      } else if (sug.targetField === 'contentHtml') {
        const paragraphs = value
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => {
            const h = p.match(/^(#{2,4})\s+(.+)$/);
            return h ? createHeadingBlock(h[1].length as 2 | 3 | 4, h[2]) : createParagraphBlock(p);
          });
        insertNodesAt(paragraphs.length ? paragraphs : [createParagraphBlock(value)]);
      }
      setAiSuggestions((prev) => prev.map((s) => (s.id === sug.id ? { ...s, status: 'ACCEPTED' as const } : s)));
      setToastMsg({ type: 'success', text: `Suggestion appliquée : ${AI_FIELD_LABEL[sug.targetField] || sug.targetField}.` });
    } catch {
      setToastMsg({ type: 'error', text: 'Impossible d’appliquer la suggestion.' });
    }
  };

  const buildAuditFixTaskBody = () => {
    const primaryKw = article?.keywords?.find((k) => k.targetType === 'PRIMARY')?.keyword?.keywordText || '';
    return {
      articleId,
      context: {
        title,
        targetKeyword: primaryKw,
        language: article?.language || 'fr',
        category: categories.find((c) => c.id === categoryId)?.name,
        slug,
        seoTitle,
        metaDescription,
        excerpt,
        headings: docHeadings(doc),
        wordCount: wordStats.wordCount,
        hasFaq: docHasFaq(doc),
        auditFindings: buildAuditFindings(aiAuditResults),
        // Numbered article digest: the model must reference real blocks and real passages.
        blocks: buildDocDigest(doc),
        existingLinks: docLinks.map((l) => l.url),
        // Pages the article may link to (live, same language, ranked), minus those already linked.
        linkTargets: (linkTargets || [])
          .filter((t) => t.pageType !== 'LEGAL' && !linkedPaths.has(normalizeSitePath(t.urlPath) || ''))
          .slice(0, 25)
          .map((t) => ({ url: t.urlPath, title: t.title, type: t.pageType, keyword: t.primaryKeyword || undefined }))
      }
    };
  };

  const validateAuditPlan = (plan: AuditFixPlan) =>
    validateAuditFixes({ title, excerpt, seoTitle, metaDescription, doc }, plan, {
      targetPaths: new Set((linkTargets || []).map((t) => normalizeFixPath(t.urlPath) || t.urlPath)),
      primaryKeyword: article?.keywords?.find((k) => k.targetType === 'PRIMARY')?.keyword?.keywordText
    });

  const auditUndoRef = useRef<{ title: string; excerpt: string; seoTitle: string; metaDescription: string; doc: TiptapDoc } | null>(null);
  const auditAppliedDocRef = useRef<TiptapDoc | null>(null);
  const [auditUndoAvailable, setAuditUndoAvailable] = useState(false);
  const handleUndoAuditFixes = () => {
    const snap = auditUndoRef.current;
    if (!snap) return;
    // Only undo while the article is exactly as the fixes left it: never discard later edits.
    if (auditAppliedDocRef.current !== doc) {
      setToastMsg({ type: 'error', text: 'L’article a été modifié depuis : annulez via l’onglet Versions.' });
      setAuditUndoAvailable(false);
      return;
    }
    setTitle(snap.title);
    setExcerpt(snap.excerpt);
    setSeoTitle(snap.seoTitle);
    setMetaDescription(snap.metaDescription);
    setDoc(snap.doc);
    auditUndoRef.current = null;
    auditAppliedDocRef.current = null;
    setAuditUndoAvailable(false);
    setToastMsg({ type: 'success', text: 'Corrections annulées : l’article est revenu à son état précédent.' });
    scheduleTwoTierAutosave();
  };

  const handleApplyAuditFixes = (fixes: PreparedFix[]) => {
    auditUndoRef.current = { title, excerpt, seoTitle, metaDescription, doc };
    const next = applyAuditFixes({ title, excerpt, seoTitle, metaDescription, doc }, fixes);
    auditAppliedDocRef.current = next.doc;
    setAuditUndoAvailable(true);
    setTitle(next.title);
    setExcerpt(next.excerpt);
    setSeoTitle(next.seoTitle);
    setMetaDescription(next.metaDescription);
    setDoc(next.doc);
    // latestPayloadRef is refreshed by effect before the debounced save fires.
    scheduleTwoTierAutosave();
  };

  const handleRejectAiSuggestion = async (sugId: string) => {
    try {
      const res = await fetch(`/api/v1/admin/ai-suggestions/${sugId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({})
      });
      if (res.ok) {
        setAiSuggestions((prev) => prev.map((s) => (s.id === sugId ? { ...s, status: 'REJECTED' as const } : s)));
        setToastMsg({ type: 'success', text: 'Suggestion rejetée.' });
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: 'Erreur lors du rejet.' });
    }
  };

  const handleApplyJsonTemplate = ({
    template,
    tiptapDoc
  }: {
    template: MasterArticleTemplateJson;
    tiptapDoc: TiptapDoc;
  }) => {
    setTitle(template.meta.title);
    setSlug(template.meta.slug);
    setExcerpt(template.meta.excerpt || template.content.chapo || '');
    setSearchIntent(template.meta.searchIntent || 'INFORMATIONAL');
    setSeoTitle(template.seo.seoTitle || template.meta.title);
    setMetaDescription(template.seo.metaDescription || template.meta.excerpt || '');
    setDoc(tiptapDoc);
    setActiveBlockIndex(null);
    setSaveState('dirty');
    setToastMsg({
      type: 'success',
      text: `Modèle JSON « ${template.meta.title} » appliqué avec succès (${tiptapDoc.content.length} blocs éditoriaux).`
    });
    scheduleTwoTierAutosave();
  };


  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#FAFAF8] text-sm text-[#525650]">
        Chargement de l’éditeur…
      </div>
    );
  }

  if (loadError || !article) {
    return (
      <div className="m-6 bg-white border border-[#E8EAE5] rounded-2xl p-8 space-y-4">
        <p className="text-sm font-semibold text-red-700">{loadError || 'Article introuvable.'}</p>
        <button type="button" onClick={onClose} className={BTN_SECONDARY}>
          Retour aux articles
        </button>
      </div>
    );
  }

  const oppositeSibling = article.translationGroup?.articles.find((s) => s.id !== article.id);
  // Prefills for the image upload dialog: focus keyword first, then the rest of the cluster.
  const articleKeywords = [...(article.keywords || [])]
    .sort((a, b) => Number(b.targetType === 'PRIMARY') - Number(a.targetType === 'PRIMARY') || (a.priority ?? 99) - (b.priority ?? 99))
    .map((k) => k.keyword?.keywordText)
    .filter(Boolean) as string[];
  const imageSeoContext = {
    title,
    focusKeyword: article.keywords?.find((k) => k.targetType === 'PRIMARY')?.keyword?.keywordText || null,
    keywords: articleKeywords,
    language: (article.language === 'en' ? 'en' : 'fr') as 'fr' | 'en'
  };
  const canonicalPreview = buildCanonicalArticleUrl(slug || article.slug, article.language);
  const serptitleLen = (seoTitle || title || '').trim().length;
  const metaDescLen = (metaDescription || '').trim().length;
  const publicPath = article.language === 'en' ? `/en/blog/${slug || article.slug}/` : `/blog/${slug || article.slug}/`;
  const failingRules = (liveSeoAudit?.results || []).filter((r) => !r.passed);
  const docLinks = collectDocLinks((doc.content || []).map((n) => extractNodePlainText(n)));
  const linkedPaths = new Set(docLinks.map((l) => l.path).filter(Boolean) as string[]);
  const targetByPath = new Map((linkTargets || []).map((t) => [normalizeSitePath(t.urlPath) || t.urlPath, t]));
  const presetTarget = presetTargetId ? (linkTargets || []).find((t) => t.id === presetTargetId) || null : null;
  const internalLinkedPages = new Set(docLinks.filter((l) => l.path && targetByPath.has(l.path)).map((l) => l.path)).size;
  // When opened from Audits SEO with a selection, the AI only works on those rules (if still failing).
  const focusedFailing = auditFocus.length ? failingRules.filter((r) => auditFocus.includes(r.ruleId)) : [];
  const aiFailingRules = focusedFailing.length ? focusedFailing : failingRules;
  const aiAuditResults = focusedFailing.length
    ? (liveSeoAudit?.results || []).filter((r) => r.passed || auditFocus.includes(r.ruleId))
    : liveSeoAudit?.results || [];
  const scoreA = liveSeoAudit?.technicalScore ?? editorAudit?.technicalScore ?? article.technicalSeoScore ?? 0;
  const scoreB = liveSeoAudit?.editorialScore ?? editorAudit?.editorialScore ?? article.editorialQualityScore ?? 0;
  const liveOverall = Math.round(scoreA * 0.7 + scoreB * 0.3);
  const activeBlock = activeBlockIndex !== null ? doc.content[activeBlockIndex] : null;
  const insertionHint = activeBlock ? `${BLOCK_LABEL(activeBlock)} ${activeBlockIndex! + 1}` : null;
  const showLeft = outlineInline && isLeftPaneOpen && !isZenMode;
  const showDock = dockInline && isRightDockOpen && !isZenMode;
  const schemaBundle = generateArticleJsonLd({
    title,
    seoTitle,
    slug,
    metaDescription,
    canonicalUrl: canonicalPreview,
    language: article.language,
    wordCount: wordStats.wordCount,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    category: categories.find((c) => c.id === categoryId)
  });
  const historySuggestions = aiSuggestions.filter((s) => s.task?.operationType !== 'SEO_AUDIT_FIX');

  const saveStatus = (() => {
    switch (saveState) {
      case 'offline':
        return { icon: WifiOff, text: 'Mode hors-ligne (Protégé dans IndexedDB)', tone: 'text-amber-800' };
      case 'conflict':
        return { icon: AlertTriangle, text: 'Conflit de version (409)', tone: 'text-red-700' };
      case 'saving':
        return { icon: Loader2, text: 'Synchronisation…', tone: 'text-[#525650]', spin: true };
      case 'idb_saved':
        return { icon: CheckCircle2, text: 'Protégé en local (IndexedDB)', tone: 'text-[#525650]' };
      case 'dirty':
        return { icon: Clock, text: 'Modifications en cours…', tone: 'text-[#525650]' };
      default:
        return { icon: CheckCircle2, text: `Enregistré (v${versionNumber})`, tone: 'text-[#276A3C]' };
    }
  })();
  const SaveIcon = saveStatus.icon;

  const outlinePanel = (onAfter?: () => void) => (
    <ArticleEditorOutline
      articleTitle={title}
      outline={outline}
      hierarchyIssues={hierarchyIssues}
      wordCount={wordStats.wordCount}
      readingTimeMinutes={wordStats.readingTimeMinutes}
      insertionHint={insertionHint}
      onSelectHeading={(blockIdx) => {
        onAfter?.();
        setActiveBlockIndex(blockIdx);
        document.getElementById(`editor-block-${blockIdx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}
      onInsertBlock={(type) => {
        handleInsertBlock(type);
        onAfter?.();
      }}
      onDragStartSection={handleDragStartSection}
      onDragStartNew={handleDragStartNew}
      onDragOverHeading={handleDragOverHeading}
      onDropOnOutline={handleDropOnOutline}
      onDragEnd={clearDrag}
      outlineDrop={outlineDrop}
    />
  );

  const dockTabs: Array<{ id: DockTab; label: string; icon: React.ComponentType<{ className?: string }>; testId: string }> = [
    { id: 'seo', label: 'SEO', icon: Settings2, testId: 'dock-tab-seo' },
    { id: 'keywords', label: 'Mots-clés', icon: KeyRound, testId: 'dock-tab-keywords' },
    { id: 'media', label: 'Médias', icon: ImageIcon, testId: 'dock-tab-media' },
    { id: 'revisions', label: `Versions`, icon: History, testId: 'dock-tab-revisions' },
    { id: 'ai', label: 'IA', icon: Sparkles, testId: 'dock-tab-ai' }
  ];

  const FIELD = 'w-full h-9 px-3 bg-white border border-[#E8EAE5] rounded-lg text-sm text-[#171916] placeholder:text-[#9CA39B] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25';
  const LABEL = 'block text-xs font-medium text-[#525650] mb-1.5';
  const lengthTone = (len: number, min: number, max: number) =>
    len === 0 ? 'text-[#9CA39B]' : len >= min && len <= max ? 'text-[#276A3C]' : 'text-amber-700';

  const dockPanel = (
    <div className="flex flex-col h-full min-h-0">
      <div role="tablist" aria-label="Panneau latéral" className="@container flex items-center px-2 pt-1 border-b border-[#E8EAE5] shrink-0 min-w-0">
        {dockTabs.map((t) => {
          const Icon = t.icon;
          const active = dockTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={t.testId}
              onClick={() => setDockTab(t.id)}
              className={`relative flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 h-10 px-1.5 text-[13px] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] rounded-t-md ${
                active ? 'text-[#171916] font-semibold' : 'text-[#72776E] font-medium hover:text-[#171916]'
              }`}
            >
              {/* Icons only when the dock itself is wide enough (not the viewport). */}
              <Icon className="w-3.5 h-3.5 shrink-0 hidden @[24rem]:block" />
              <span className="truncate">{t.label}</span>
              {t.id === 'revisions' && <span className="text-[11px] text-[#9CA39B] tabular-nums">{versions.length}</span>}
              {active && <span className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-[#276A3C]" />}
            </button>
          );
        })}
      </div>

      <div className="relative flex-1 min-h-0 overflow-y-auto p-4 text-sm">
        {/* SEO */}
        {dockTab === 'seo' && (
          <div className="space-y-5" data-testid="dock-panel-seo">
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#171916]">Scores SEO Déterministes</h4>
                <button
                  type="button"
                  onClick={runEditorSeoAudit}
                  disabled={isAuditingSeo}
                  data-testid="editor-run-seo-audit-btn"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F7F8F5] disabled:opacity-50 cursor-pointer"
                >
                  {isAuditingSeo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 text-[#276A3C]" />}
                  {isAuditingSeo ? 'Audit…' : 'Lancer l’audit'}
                </button>
              </div>
              <p className="-mt-1 flex flex-wrap items-center justify-between gap-x-2 text-[11px] text-[#72776E]" data-testid="editor-audit-status">
                <span>
                  Scores en direct.{' '}
                  {editorAudit?.createdAt
                    ? `Dernier audit enregistré : ${new Date(editorAudit.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} (${editorAudit.technicalScore}/${editorAudit.editorialScore ?? '–'}).`
                    : 'Aucun audit enregistré.'}
                </span>
                <a
                  href={`/my-admin-portfolio-dashboard?cmsTab=cms-seo-audits&auditArticle=${articleId}`}
                  onClick={async (e) => {
                    e.preventDefault();
                    await flushServerSave();
                    window.location.assign(`/my-admin-portfolio-dashboard?cmsTab=cms-seo-audits&auditArticle=${articleId}`);
                  }}
                  className="font-medium text-[#276A3C] underline-offset-2 hover:underline"
                  data-testid="editor-open-audits-link"
                >
                  Voir dans Audits SEO
                </a>
              </p>
              <div className="grid grid-cols-2 gap-px rounded-lg overflow-hidden border border-[#E8EAE5] bg-[#E8EAE5]">
                <div className="bg-white px-3 py-2.5">
                  <p className="text-[11px] text-[#72776E]">Technique</p>
                  <p className="text-xl font-semibold tabular-nums text-[#171916]" data-testid="live-seo-score-a">
                    {scoreA}
                    <span className="text-xs font-normal text-[#9CA39B]"> / 100</span>
                  </p>
                </div>
                <div className="bg-white px-3 py-2.5">
                  <p className="text-[11px] text-[#72776E]">Éditorial</p>
                  <p className="text-xl font-semibold tabular-nums text-[#171916]" data-testid="live-seo-score-b">
                    {scoreB}
                    <span className="text-xs font-normal text-[#9CA39B]"> / 100</span>
                  </p>
                </div>
              </div>

              <div data-testid="live-seo-rules-list">
                <div className="flex items-center justify-between text-xs text-[#525650] mb-1.5">
                  <span>
                    <strong className="text-[#276A3C] tabular-nums">{liveSeoAudit?.passedRulesCount || 0}</strong> validées
                  </span>
                  <span>
                    <strong className="text-amber-700 tabular-nums">{liveSeoAudit?.failedRulesCount || 0}</strong> à corriger
                  </span>
                </div>
                <ul className="max-h-60 overflow-y-auto -mx-1 px-1 space-y-0.5">
                  {[...(liveSeoAudit?.results || [])]
                    .sort((x, y) => Number(x.passed) - Number(y.passed))
                    .map((res) => (
                      <li key={res.ruleId} className="flex items-start gap-2 py-1.5 text-xs">
                        {res.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 mt-px shrink-0 text-[#276A3C]" />
                        ) : (
                          <AlertTriangle className={`w-3.5 h-3.5 mt-px shrink-0 ${res.isAdvisory ? 'text-[#9CA39B]' : 'text-amber-600'}`} />
                        )}
                        <span className="min-w-0">
                          <span className={res.passed ? 'text-[#525650]' : 'text-[#171916]'}>{res.findingDetails}</span>
                          {!res.passed && res.recommendation && <span className="block text-[11px] text-[#72776E] mt-0.5">{res.recommendation}</span>}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
              {failingRules.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDockTab('ai')}
                  data-testid="seo-open-ai-fix-btn"
                  className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-lg border border-[#E8EAE5] bg-white text-[13px] font-medium text-[#171916] hover:bg-[#F7F8F5] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C]" />
                  Corriger avec l’IA
                </button>
              )}
            </section>

            <section className="space-y-2" data-testid="article-links-panel">
              <div className="flex items-baseline justify-between">
                <h4 className="text-sm font-semibold text-[#171916]">Liens de l’article</h4>
                <span className={`text-[11px] tabular-nums ${internalLinkedPages >= 2 ? 'text-[#276A3C]' : 'text-amber-700'}`}>
                  {internalLinkedPages} page(s) interne(s) · min. 2
                </span>
              </div>
              {docLinks.length === 0 ? (
                <p className="rounded-lg bg-[#F4F5F1] px-3 py-2.5 text-xs text-[#525650]">
                  Sélectionnez un passage dans un paragraphe, une liste ou un encadré, puis « Lier » (Ctrl K) pour pointer vers une page du site.
                </p>
              ) : (
                <ul className="divide-y divide-[#EEF0EB] rounded-lg border border-[#E8EAE5]">
                  {docLinks.map((l, i) => {
                    const target = l.path ? targetByPath.get(l.path) : undefined;
                    return (
                      <li key={`${l.url}-${i}`} className="px-3 py-2 text-xs" data-testid="article-link-row">
                        <p className="truncate font-medium text-[#171916]">« {l.label} »</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[#72776E]">
                          <span className="truncate font-mono">{l.url}</span>
                          {!l.path ? (
                            <span className="shrink-0 rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[10px]">Externe</span>
                          ) : target ? (
                            <span className="shrink-0 rounded bg-[#EEF5E8] px-1.5 py-0.5 text-[10px] text-[#276A3C]">{PAGE_TYPE_LABEL[target.pageType] || 'Page'}</span>
                          ) : linkTargets ? (
                            <span className="shrink-0 rounded bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] text-[#B42318]" title="Aucune page publiée à cette adresse (redirection ou page absente)">
                              Hors pages publiées
                            </span>
                          ) : null}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="space-y-1 rounded-lg border border-[#E8EAE5] px-3 py-2.5">
              <p className="text-[11px] text-[#72776E]">Aperçu Google</p>
              <p className="text-[15px] leading-snug text-[#1a0dab] line-clamp-2">{seoTitle.trim() || title || 'Titre SEO'}</p>
              <p className="text-xs text-[#276A3C] truncate">{canonicalPreview}</p>
              <p className="text-xs text-[#525650] line-clamp-2">{metaDescription.trim() || excerpt || 'Meta description…'}</p>
            </section>

            <section className="space-y-3">
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label htmlFor="ed-seo-title" className="text-xs font-medium text-[#525650]">Balise title</label>
                  <span className={`text-[11px] tabular-nums ${lengthTone(serptitleLen, 50, 60)}`}>{serptitleLen} / 50–60</span>
                </div>
                <input
                  id="ed-seo-title"
                  type="text"
                  data-testid="editor-seo-title-input"
                  value={seoTitle}
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    scheduleTwoTierAutosave();
                  }}
                  placeholder={title}
                  className={FIELD}
                />
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <label htmlFor="ed-meta" className="text-xs font-medium text-[#525650]">Meta description</label>
                  <span className={`text-[11px] tabular-nums ${lengthTone(metaDescLen, 120, 155)}`}>{metaDescLen} / 120–155</span>
                </div>
                <AutoTextarea
                  id="ed-meta"
                  minRows={3}
                  data-testid="editor-meta-desc-input"
                  value={metaDescription}
                  onChange={(e) => {
                    setMetaDescription(e.target.value);
                    scheduleTwoTierAutosave();
                  }}
                  placeholder="Ce que le lecteur obtient, avec le mot-clé principal."
                  className="w-full px-3 py-2 !bg-white border border-[#E8EAE5] rounded-lg text-sm leading-relaxed focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
                />
              </div>
              <div>
                <label htmlFor="ed-slug" className={LABEL}>Slug</label>
                <input
                  id="ed-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlug(slugifyArticleTitle(e.target.value));
                    scheduleTwoTierAutosave();
                  }}
                  className={`${FIELD} font-mono text-[13px]`}
                />
                {status === 'PUBLISHED' && <p className="mt-1 text-[11px] text-[#72776E]">Article publié : un changement de slug crée une redirection 301.</p>}
              </div>
              <div>
                <label htmlFor="ed-robots" className={LABEL}>Indexation</label>
                <select
                  id="ed-robots"
                  value={robotsDirective}
                  onChange={(e) => {
                    setRobotsDirective(e.target.value);
                    scheduleTwoTierAutosave();
                  }}
                  className={FIELD}
                  data-testid="editor-robots-select"
                >
                  <option value="index,follow">Indexable (index, follow)</option>
                  <option value="noindex,follow">Exclu de Google (noindex, follow)</option>
                  <option value="noindex,nofollow">Exclu, liens ignorés (noindex, nofollow)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="ed-category" className={LABEL}>Catégorie</label>
                  <select
                    id="ed-category"
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(e.target.value);
                      scheduleTwoTierAutosave();
                    }}
                    className={FIELD}
                  >
                    <option value="">Sans catégorie</option>
                    {categories
                      .filter((c) => c.language === article.language)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ed-intent" className={LABEL}>Intention</label>
                  <select
                    id="ed-intent"
                    value={searchIntent}
                    onChange={(e) => {
                      setSearchIntent(e.target.value as SearchIntent);
                      scheduleTwoTierAutosave();
                    }}
                    className={FIELD}
                  >
                    <option value="INFORMATIONAL">Informationnelle</option>
                    <option value="COMMERCIAL">Commerciale</option>
                    <option value="TRANSACTIONAL">Transactionnelle</option>
                    <option value="NAVIGATIONAL">Navigationnelle</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="pt-4 border-t border-[#E8EAE5]">
              <button
                type="button"
                onClick={() => setShowSchemaPreview(!showSchemaPreview)}
                data-testid="preview-schema-btn"
                className="w-full flex items-center justify-between text-[13px] font-medium text-[#171916] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-[#525650]" /> Données structurées
                </span>
                <span className="text-xs text-[#72776E]">{showSchemaPreview ? 'Masquer' : 'Afficher'}</span>
              </button>
              {showSchemaPreview && (
                <div className="mt-2 rounded-lg bg-[#171916] p-3">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-[11px]">
                    <span className="text-[#92CC64] font-medium">JSON-LD (BlogPosting &amp; BreadcrumbList)</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(schemaBundle.jsonLd, null, 2));
                        setCopiedSchema(true);
                        setTimeout(() => setCopiedSchema(false), 2000);
                      }}
                      className="flex items-center gap-1 text-white/70 hover:text-white cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedSchema ? 'Copié' : 'Copier'}
                    </button>
                  </div>
                  <pre className="max-h-56 overflow-auto text-[10px] leading-snug text-[#C8E5B4] font-mono">
                    {JSON.stringify(schemaBundle.jsonLd, null, 2)}
                  </pre>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Keywords */}
        {dockTab === 'keywords' && (
          <div className="space-y-3" data-testid="dock-panel-keywords">
            <p className="text-xs text-[#525650]">
              {article.keywords?.length || 0} mot(s)-clé(s) ciblé(s). Le coffre complet et les conflits se gèrent dans Mots-clés &amp; Clusters.
            </p>
            {!article.keywords || article.keywords.length === 0 ? (
              <p className="rounded-lg bg-[#F4F5F1] px-3 py-4 text-center text-xs text-[#72776E]">Aucun mot-clé assigné.</p>
            ) : (
              <ul className="divide-y divide-[#EEF0EB]">
                {article.keywords.map((ak) => (
                  <li key={ak.keyword.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-[#171916] truncate">{ak.keyword.keywordText}</span>
                      <span className="block text-[11px] text-[#72776E]">
                        {ak.keyword.language.toUpperCase()} · {ak.keyword.country}
                        {typeof ak.keyword.searchVolume === 'number' ? ` · ${ak.keyword.searchVolume} rech./mois` : ''}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        ak.targetType === 'PRIMARY' ? 'bg-[#EBF6E4] text-[#276A3C]' : 'bg-[#F1F2EE] text-[#525650]'
                      }`}
                    >
                      {ak.targetType === 'PRIMARY' ? 'Principal' : ak.targetType === 'SECONDARY' ? 'Secondaire' : ak.targetType}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Media */}
        {dockTab === 'media' && (
          <DockMediaPanel
            articleId={articleId}
            usedInContent={mediaIdsInDoc}
            featuredImageId={featuredImageId}
            isUploading={isUploadingImage}
            refreshKey={mediaRefreshKey}
            onUpload={(file) => handleEditorImageUpload(file)}
            onInsert={handleInsertLibraryMedia}
            onSetFeatured={(asset) => {
              setFeaturedImageId(asset ? asset.id : null);
              setFeaturedAsset(asset);
              scheduleTwoTierAutosave();
            }}
          />
        )}

        {/* Revisions */}
        {dockTab === 'revisions' && (
          <div className="space-y-2" data-testid="dock-panel-revisions">
            <p className="text-xs text-[#525650]">
              Les 5 dernières versions sont conservées. Restaurer crée d’abord une sauvegarde de l’état actuel.
            </p>
            {versions.length === 0 ? (
              <p className="rounded-lg bg-[#F4F5F1] px-3 py-4 text-center text-xs text-[#72776E]">Aucune version enregistrée.</p>
            ) : (
              <ul className="divide-y divide-[#EEF0EB]">
                {versions.map((v) => {
                  const isCurrent = v.versionNumber === versionNumber;
                  return (
                    <li key={v.id} data-testid={`revision-row-${v.versionNumber}`} className="py-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#171916] tabular-nums">
                          v{v.versionNumber}
                          {isCurrent && <span className="ml-1.5 text-[11px] font-normal text-[#276A3C]">actuelle</span>}
                        </span>
                        <span className="text-[11px] text-[#72776E] tabular-nums">
                          {new Date(v.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-[#525650] truncate">{v.changeSummary || v.title}</p>
                      {!isCurrent && (
                        <button
                          type="button"
                          data-testid={`restore-version-btn-${v.versionNumber}`}
                          onClick={() => handleRestoreRevision(v.versionNumber)}
                          className="inline-flex items-center gap-1 h-7 px-2 -ml-2 rounded-md text-xs font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Restaurer v{v.versionNumber}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* AI */}
        {dockTab === 'ai' && (
          <div className="space-y-5" data-testid="dock-panel-ai">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F4FAF0] px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#276A3C]">
                <ShieldCheck className="w-3.5 h-3.5" /> 0.00 $ Modèle Gratuit Vérifié
              </span>
              {aiModelGroups && aiModelGroups.length === 0 ? (
                <a
                  href="/my-admin-portfolio-dashboard?cmsTab=settings"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-medium text-[#276A3C] underline underline-offset-2"
                  data-testid="dock-ai-configure-link"
                >
                  Ajouter une clé
                </a>
              ) : (
                <select
                  value={aiModel}
                  onChange={(e) => {
                    aiModelTouchedRef.current = true;
                    setAiModel(e.target.value);
                  }}
                  aria-label="Modèle IA gratuit"
                  data-testid="dock-ai-model-select"
                  className="max-w-[150px] bg-transparent text-[11px] text-[#276A3C] font-medium focus:outline-none cursor-pointer"
                >
                  {(aiModelGroups || []).map((g) => (
                    <optgroup key={g.provider} label={g.label}>
                      {g.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  {!aiModelGroups && <option value={aiModel}>{aiModel}</option>}
                </select>
              )}
            </div>

            <SeoAuditFixPanel
              modelId={aiModel}
              failingRules={aiFailingRules}
              focusCount={focusedFailing.length}
              onClearFocus={() => setAuditFocus([])}
              technicalScore={scoreA}
              editorialScore={scoreB}
              buildTaskBody={buildAuditFixTaskBody}
              onApplyFixes={handleApplyAuditFixes}
              validatePlan={validateAuditPlan}
              onUndo={handleUndoAuditFixes}
              canUndo={auditUndoAvailable}
              onToast={setToastMsg}
            />

            <section className="pt-4 border-t border-[#E8EAE5] space-y-2">
              <h4 className="text-sm font-semibold text-[#171916]">Générer un élément</h4>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'ai-action-meta', label: 'Title & Meta', op: 'METADATA_GEN', field: 'metaDescription' },
                  { id: 'ai-action-outline', label: 'Plan H2/H3', op: 'OUTLINE_GEN', field: 'contentHtml' },
                  { id: 'ai-action-faq', label: 'FAQ', op: 'FAQ_GEN', field: 'contentHtml' },
                  { id: 'ai-action-review', label: 'Chapô', op: 'EDITORIAL_12PT_REVIEW', field: 'excerpt' }
                ].map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    data-testid={a.id}
                    disabled={isGeneratingAi}
                    onClick={() => handleRunAiOperation(a.op, a.field)}
                    className="h-9 px-2.5 rounded-lg border border-[#E8EAE5] bg-white text-[13px] text-[#171916] text-left hover:bg-[#F7F8F5] disabled:opacity-50 cursor-pointer"
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              {isGeneratingAi && <p className="text-xs text-[#276A3C]">Génération en cours…</p>}
            </section>

            <section className="pt-4 border-t border-[#E8EAE5] space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#171916]">Suggestions ({historySuggestions.length})</h4>
                <button type="button" onClick={fetchAiSuggestions} className="text-xs text-[#276A3C] hover:underline cursor-pointer">
                  Actualiser
                </button>
              </div>
              {historySuggestions.length === 0 ? (
                <p className="text-xs text-[#72776E]">Aucune suggestion pour le moment.</p>
              ) : (
                historySuggestions.map((sug) => (
                  <div key={sug.id} data-testid="ai-suggestion-card" className="rounded-lg border border-[#E8EAE5] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#171916]">{sug.task?.operationType || 'SUGGESTION'}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          sug.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-800'
                            : sug.status === 'ACCEPTED'
                            ? 'bg-[#EBF6E4] text-[#276A3C]'
                            : 'bg-[#F1F2EE] text-[#72776E]'
                        }`}
                      >
                        {sug.status === 'PENDING' ? 'En attente' : sug.status === 'ACCEPTED' ? 'Approuvé' : 'Rejeté'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#72776E]">Champ : {AI_FIELD_LABEL[sug.targetField] || sug.targetField}</p>
                    <div className="max-h-36 overflow-y-auto rounded-md bg-[#FAFAF8] p-2 text-xs text-[#383D36] whitespace-pre-wrap">{sug.proposedValue}</div>
                    {sug.status === 'PENDING' && (
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          data-testid="ai-reject-suggestion-btn"
                          onClick={() => handleRejectAiSuggestion(sug.id)}
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium text-[#525650] hover:bg-[#F1F2EE] cursor-pointer"
                        >
                          <X className="w-3 h-3" /> Rejeter
                        </button>
                        <button
                          type="button"
                          data-testid="ai-apply-suggestion-btn"
                          onClick={() => handleApplyAiSuggestion(sug)}
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#92CC64] text-[#171916] text-xs font-semibold hover:bg-[#7DB950] cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Appliquer
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );

  const ICON_BASE =
    'items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-xl text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]';
  const ICON_BTN = `inline-flex ${ICON_BASE}`;
  const HDR_FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]';
  const HDR_ICON = `inline-flex shrink-0 items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-xl text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] transition-colors cursor-pointer ${HDR_FOCUS}`;
  const HDR_GHOST = `inline-flex shrink-0 items-center gap-1.5 h-10 sm:h-9 px-2.5 rounded-xl text-sm font-medium text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] transition-colors cursor-pointer ${HDR_FOCUS}`;
  const HDR_SEG = `inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-[10px] text-[#525650] hover:bg-white hover:text-[#171916] transition-colors cursor-pointer ${HDR_FOCUS}`;
  const HDR_SEG_ON = '!bg-white !text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.12)]';

  return (
    <div ref={setWorkspaceEl} className="relative bg-[#FAFAF8] w-full h-full flex flex-col overflow-hidden" data-testid="article-editor-workspace">
      {/* Top bar: navigate · document state · view · quality · commit */}
      <header className="shrink-0 h-14 bg-white border-b border-[#E8EAE5] px-2 sm:px-3 flex items-center gap-1 sm:gap-2" data-testid="editor-topbar">
        <button type="button" data-testid="editor-back-btn" onClick={onClose} className={HDR_GHOST} aria-label="Retour aux articles">
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden lg:inline">Articles</span>
        </button>
        {outlineInline ? (
          <button
            type="button"
            data-testid="toggle-left-outline"
            onClick={() => setIsLeftPaneOpen((p) => !p)}
            aria-pressed={isLeftPaneOpen}
            aria-label={isLeftPaneOpen ? 'Masquer le plan' : 'Afficher le plan'}
            title={isLeftPaneOpen ? 'Masquer le plan' : 'Afficher le plan'}
            className={HDR_ICON}
          >
            {isLeftPaneOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
          </button>
        ) : (
          <button type="button" data-testid="toggle-mobile-outline" onClick={() => setIsMobileOutlineOpen(true)} aria-label="Plan et blocs" title="Plan et blocs" className={HDR_ICON}>
            <ListTree className="w-4 h-4" />
          </button>
        )}
        <span aria-hidden="true" className="hidden sm:block w-px h-5 bg-[#E8EAE5] mx-1" />

        {/* Document identity + save state */}
        <div className="@container min-w-0 flex-1 overflow-hidden">
         <div className="flex items-center gap-2.5 min-w-0">
          <span className="min-w-0 flex items-center gap-1.5">
            <span className="shrink-0 hidden @[2.5rem]:inline-flex items-center h-6 px-1.5 rounded-md border border-[#E8EAE5] text-[11px] font-semibold tracking-wide text-[#525650]">
              {(article.language || 'fr').toUpperCase()}
            </span>
            {oppositeSibling && (
              <button
                type="button"
                data-testid="editor-switch-translation-btn"
                onClick={() => onSwitchArticle(oppositeSibling.id)}
                title={`Ouvrir la version ${(oppositeSibling.language || 'en').toUpperCase()}`}
                aria-label={`Ouvrir la version ${(oppositeSibling.language || 'en').toUpperCase()}`}
                className="hidden @[6rem]:inline-flex shrink-0 items-center gap-1 h-6 px-1.5 rounded-md text-[11px] font-semibold tracking-wide text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
              >
                <Languages className="w-3 h-3" />
                {oppositeSibling.language.toUpperCase()}
              </button>
            )}
            <span className="hidden @[26rem]:block min-w-0 truncate text-[13px] text-[#72776E] font-mono" title={publicPath}>
              {publicPath}
            </span>
          </span>
          <span
            data-testid="editor-autosave-status"
            aria-live="polite"
            title={saveStatus.text}
            className={`hidden @[8rem]:inline-flex min-w-0 shrink items-center gap-1.5 text-xs ${saveStatus.tone}`}
          >
            <SaveIcon className={`w-3.5 h-3.5 shrink-0 ${saveStatus.spin ? 'animate-spin' : ''}`} />
            <span className="hidden @[16rem]:inline truncate">{saveStatus.text}</span>
          </span>
          <span data-testid="editor-version-badge" className="sr-only">
            v{versionNumber}
          </span>
         </div>
        </div>

        {/* Workspace view controls, grouped */}
        <div role="group" aria-label="Affichage" className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-xl bg-[#F4F5F1]">
          <button
            type="button"
            data-testid="btn-open-json-template-modal"
            onClick={() => setIsJsonModalOpen(true)}
            aria-label="Modèle JSON"
            title="Modèle JSON : exporter ou importer"
            className={HDR_SEG}
          >
            <FileJson className="w-4 h-4" />
          </button>
          <button
            type="button"
            data-testid="toggle-zen-mode"
            onClick={() => setIsZenMode((p) => !p)}
            aria-pressed={isZenMode}
            aria-label={isZenMode ? 'Quitter le mode concentration' : 'Mode concentration'}
            title={isZenMode ? 'Quitter le mode concentration' : 'Mode concentration'}
            className={`${HDR_SEG} hidden md:inline-flex ${isZenMode ? HDR_SEG_ON : ''}`}
          >
            {isZenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {dockInline && (
            <button
              type="button"
              data-testid="toggle-right-dock"
              onClick={() => setIsRightDockOpen((p) => !p)}
              aria-pressed={isRightDockOpen}
              aria-label={isRightDockOpen ? 'Masquer le panneau' : 'Afficher le panneau'}
              title={isRightDockOpen ? 'Masquer le panneau SEO / IA' : 'Afficher le panneau SEO / IA'}
              className={`${HDR_SEG} ${isRightDockOpen && !isZenMode ? HDR_SEG_ON : ''}`}
            >
              {isRightDockOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
            </button>
          )}
        </div>
        {!dockInline && (
          <button type="button" data-testid="toggle-mobile-dock" onClick={() => setIsMobileDockOpen(true)} aria-label="Panneau SEO / IA" title="Panneau SEO / IA" className={HDR_ICON}>
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        )}

        {/* Quality */}
        <button
          type="button"
          data-testid="editor-seo-score-btn"
          onClick={() => {
            setDockTab('seo');
            if (dockInline) {
              setIsRightDockOpen(true);
              setIsZenMode(false);
            } else setIsMobileDockOpen(true);
          }}
          title={`Score SEO ${liveOverall}/100${failingRules.length ? ` · ${failingRules.length} règle(s) à corriger` : ''}`}
          aria-label={`Score SEO ${liveOverall} sur 100${failingRules.length ? `, ${failingRules.length} à corriger` : ''}`}
          className={`inline-flex shrink-0 h-10 sm:h-9 items-center gap-1.5 rounded-xl border border-[#E8EAE5] bg-white px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F7F8F5] hover:border-[#D5D8D0] transition-colors cursor-pointer ${HDR_FOCUS}`}
        >
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${liveOverall >= 85 ? 'bg-[#4E9A3A]' : liveOverall >= 65 ? 'bg-[#D99A1E]' : 'bg-[#D9483B]'}`} />
          <span className="hidden sm:inline text-[#525650]">SEO</span>
          <span className="tabular-nums font-semibold">{liveOverall}</span>
          {failingRules.length > 0 && (
            <span className="hidden lg:inline-flex items-center h-5 px-1.5 rounded-md bg-amber-50 text-[11px] font-semibold text-amber-800 tabular-nums">{failingRules.length}</span>
          )}
        </button>

        <span aria-hidden="true" className="hidden sm:block w-px h-5 bg-[#E8EAE5] mx-1" />

        {/* Commit */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="editor-save-now-btn"
            onClick={() => executeServerAutosave({ createCheckpoint: true })}
            title="Créer une version maintenant"
            aria-label="Enregistrer une version"
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 h-10 sm:h-9 min-w-10 sm:min-w-9 px-2 lg:px-3 rounded-xl border border-[#E8EAE5] bg-white text-sm font-medium text-[#171916] hover:bg-[#F7F8F5] hover:border-[#D5D8D0] transition-colors cursor-pointer ${HDR_FOCUS}`}
          >
            <Save className="w-4 h-4 text-[#525650]" />
            <span className="hidden lg:inline">Enregistrer</span>
          </button>
          {status !== 'PUBLISHED' ? (
            <button
              type="button"
              data-testid="editor-publish-btn"
              onClick={() => handleTogglePublish('PUBLISHED')}
              disabled={isPublishing}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 h-10 sm:h-9 px-3 sm:px-3.5 rounded-xl bg-[#92CC64] text-sm font-semibold text-[#171916] hover:bg-[#7DB950] active:bg-[#6BA33F] disabled:opacity-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2"
            >
              {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isPublishing ? 'Publication…' : 'Publier'}</span>
            </button>
          ) : (
            <>
              <RowActionsMenu
                label="Statut de publication"
                triggerTestId="editor-published-pill"
                menuWidth={248}
                triggerClassName={`inline-flex shrink-0 items-center gap-1.5 h-10 sm:h-9 pl-2.5 pr-2 rounded-xl bg-[#EBF6E4] text-sm font-semibold text-[#276A3C] hover:bg-[#E0F0D5] transition-colors cursor-pointer ${HDR_FOCUS}`}
                triggerContent={
                  <>
                    <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#276A3C] ring-[3px] ring-[#276A3C]/15" />
                    {isPublishing ? 'Mise à jour…' : 'En ligne'}
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </>
                }
                items={[
                  { label: 'Voir l’article en ligne', icon: ExternalLink, testId: 'editor-menu-view-live', onSelect: () => window.open(publicPath, '_blank', 'noopener') },
                  {
                    label: 'Copier l’URL publique',
                    icon: Link2,
                    onSelect: () => {
                      navigator.clipboard
                        ?.writeText(`${window.location.origin}${publicPath}`)
                        .then(() => setToastMsg({ type: 'success', text: 'URL publique copiée.' }))
                        .catch(() => setToastMsg({ type: 'error', text: 'Copie impossible : sélectionnez l’URL manuellement.' }));
                    }
                  },
                  { label: 'Repasser en brouillon', icon: Undo2, tone: 'danger', testId: 'editor-unpublish-btn', disabled: isPublishing, onSelect: () => handleTogglePublish('DRAFT') }
                ]}
              />
              <a
                href={publicPath}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="editor-view-live-article"
                aria-label="Voir l’article en ligne (nouvel onglet)"
                title="Voir l’article en ligne"
                className={`${HDR_ICON} hidden sm:inline-flex`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </>
          )}
        </div>
      </header>

      {/* Banners */}
      {(recoveryCandidate || conflictData || toastMsg) && (
        <div className="shrink-0 px-3 sm:px-4 pt-3 space-y-2">
          {recoveryCandidate && (
            <div data-testid="indexeddb-recovery-banner" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
                <span>
                  Brouillon local non synchronisé « {recoveryCandidate.title} » ({new Date(recoveryCandidate.updatedAt).toLocaleTimeString('fr-FR')}).
                </span>
              </span>
              <span className="flex gap-2">
                <button type="button" data-testid="indexeddb-discard-btn" onClick={handleDiscardIndexedDbDraft} className={`${BTN_GHOST}`}>
                  Ignorer
                </button>
                <button type="button" data-testid="indexeddb-restore-btn" onClick={handleRestoreIndexedDbDraft} className={`${BTN_SECONDARY}`}>
                  Restaurer le brouillon local
                </button>
              </span>
            </div>
          )}
          {conflictData && (
            <div data-testid="version-conflict-banner" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              <span>Le serveur est déjà en v{conflictData.serverVersion}. Chargez-la ou écrasez-la avec votre version.</span>
              <span className="flex gap-2">
                <button
                  type="button"
                  data-testid="conflict-load-server-btn"
                  onClick={() => {
                    hydrateFromArticle(conflictData.serverArticle);
                    setConflictData(null);
                    setSaveState('saved');
                  }}
                  className={`${BTN_SECONDARY}`}
                >
                  Charger la version serveur
                </button>
                <button
                  type="button"
                  data-testid="conflict-keep-local-btn"
                  onClick={() => {
                    const targetVer = conflictData.serverVersion;
                    serverVersionRef.current = targetVer;
                    setConflictData(null);
                    executeServerAutosave({ createCheckpoint: true, forcedVersion: targetVer });
                  }}
                  className="inline-flex items-center h-9 px-3 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 cursor-pointer"
                >
                  Écraser avec ma version
                </button>
              </span>
            </div>
          )}
          {toastMsg && (
            <div
              role="status"
              data-testid="editor-toast"
              className={`flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm ${
                toastMsg.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-[#F4FAF0] text-[#276A3C]'
              }`}
            >
              <span>{toastMsg.text}</span>
              <button type="button" onClick={() => setToastMsg(null)} aria-label="Fermer" className="shrink-0 p-1 rounded hover:bg-black/5 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 min-h-0 flex overflow-clip">
        {showLeft && (
          <aside data-testid="editor-desktop-outline-pane" className={`${isWideWorkspace ? 'w-72' : 'w-64'} shrink-0 border-r border-[#E8EAE5] bg-white overflow-y-auto overflow-x-hidden`}>
            {outlinePanel()}
          </aside>
        )}

        <main ref={setCanvasEl} className="@container relative flex-1 min-w-0 overflow-y-auto" onClick={(e) => {
          if (e.target === e.currentTarget) setActiveBlockIndex(null);
        }}>
          <InlineLinkTool
            articleId={articleId}
            container={canvasEl}
            linkedPaths={linkedPaths}
            presetTarget={presetTarget}
            onPresetUsed={() => setPresetTargetId(null)}
            onTargetsLoaded={setLinkTargets}
            onToast={setToastMsg}
          />
          {presetTarget && (
            <div className="sticky top-0 z-20 border-b border-[#CFE6BF] bg-[#F3F9EE] px-4 py-2.5 text-sm text-[#276A3C]" data-testid="link-preset-banner">
              <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
                <span className="min-w-0">
                  Sélectionnez le passage à lier vers <strong className="font-semibold">« {presetTarget.title} »</strong>{' '}
                  <span className="font-mono text-xs">{presetTarget.urlPath}</span>
                </span>
                <button type="button" onClick={() => setPresetTargetId(null)} className="text-xs font-medium underline underline-offset-2 hover:text-[#171916]">
                  Annuler
                </button>
              </div>
            </div>
          )}
          <div
            data-testid="tiptap-editor-canvas"
            className={`mx-auto w-full ${isZenMode ? 'max-w-2xl' : 'max-w-3xl'} bg-white @3xl:my-6 @3xl:rounded-2xl @3xl:border border-[#E8EAE5] px-5 @lg:px-10 @3xl:px-12 py-8 @3xl:py-12`}
          >
            <div className="mb-8">
              <ArticleBannerField
                articleId={articleId}
                asset={featuredImageId ? featuredAsset : null}
                onChange={(asset) => {
                  setFeaturedAsset(asset);
                  setFeaturedImageId(asset?.id || null);
                  scheduleTwoTierAutosave();
                }}
                onError={(text) => setToastMsg({ type: 'error', text })}
                seoContext={imageSeoContext}
              />
            </div>
            <ImageUploadDialog
              file={pendingUpload?.file || null}
              context={imageSeoContext}
              onCancel={() => !isUploadingImage && setPendingUpload(null)}
              onConfirm={performEditorImageUpload}
            />
            <MediaLibraryPicker open={libraryTarget !== null} onClose={() => setLibraryTarget(null)} onPick={handlePickIntoBlock} />
            <AutoTextarea
              data-testid="editor-title-input"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value.replace(/\n/g, ' '));
                scheduleTwoTierAutosave();
              }}
              placeholder="Titre de l’article (H1)"
              aria-label="Titre de l’article (H1)"
              className="text-[1.75rem] @lg:text-[2rem] @3xl:text-[2.5rem] break-words font-semibold font-display tracking-tight leading-tight text-[#171916] placeholder:text-[#C6CAC2] focus:outline-none"
            />
            <AutoTextarea
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value);
                scheduleTwoTierAutosave();
              }}
              placeholder="Chapô : deux phrases qui posent le sujet et la promesse de l’article."
              aria-label="Chapô"
              className="mt-4 text-lg leading-relaxed text-[#525650] placeholder:text-[#C6CAC2] focus:outline-none"
            />
            <div className="mt-8 mb-6 h-px bg-[#EEF0EB]" />

            <div className="space-y-3">
              {doc.content.map((node, idx) => (
                <EditorBlock
                  key={`block-${idx}`}
                  node={node}
                  index={idx}
                  total={doc.content.length}
                  isActive={activeBlockIndex === idx}
                  ctaTemplates={ctaTemplates}
                  isUploadingImage={isUploadingImage}
                  onFocus={setActiveBlockIndex}
                  onUpdate={handleUpdateBlock}
                  onMove={handleMoveBlock}
                  onDuplicate={handleDuplicateBlock}
                  onRemove={handleRemoveBlock}
                  onUploadImage={(file, i) => handleEditorImageUpload(file, i)}
                  onPickImageFromLibrary={(i) => setLibraryTarget(i)}
                  articleLanguage={article.language}
                  siteTargets={linkTargets || undefined}
                  dropEdge={canvasDrop?.index === idx ? canvasDrop.edge : null}
                  onDragStartBlock={handleDragStartBlock}
                  onDragOverBlock={handleDragOverBlock}
                  onDropOnBlock={handleDropOnCanvas}
                  onDragEndBlock={clearDrag}
                />
              ))}
              {dragLabel && (
                <div
                  onDragOver={(e) => handleDragOverBlock(doc.content.length - 1, 'after', e)}
                  onDrop={handleDropOnCanvas}
                  data-testid="editor-drop-end"
                  className="flex h-14 items-center justify-center rounded-xl border border-dashed border-[#C8E5B4] bg-[#F6FAF2] text-xs text-[#4E7A3A]"
                >
                  Déposer à la fin de l’article
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-1 text-[13px] text-[#72776E]">
              <span className="mr-1">Ajouter :</span>
              {(
                [
                  ['paragraph', 'Paragraphe'],
                  ['h2', 'Section H2'],
                  ['bulletList', 'Liste']
                ] as const
              ).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  data-testid={`canvas-add-${type}`}
                  onClick={() => {
                    setActiveBlockIndex(null);
                    handleInsertBlock(type, { atEnd: true });
                  }}
                  className="inline-flex items-center gap-1 h-10 px-2.5 rounded-lg text-[#525650] hover:bg-[#F4F5F1] hover:text-[#171916] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
              <label
                data-testid="canvas-add-image"
                onMouseDown={() => setActiveBlockIndex(null)}
                className={`relative inline-flex items-center gap-1 h-10 px-2.5 rounded-lg text-[#525650] hover:bg-[#F4F5F1] hover:text-[#171916] focus-within:ring-2 focus-within:ring-[#92CC64] cursor-pointer ${isUploadingImage ? 'opacity-60 pointer-events-none' : ''}`}
              >
                {isUploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                {isUploadingImage ? 'Optimisation…' : 'Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                  data-testid="editor-image-upload-input"
                  disabled={isUploadingImage}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleEditorImageUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </main>

        {showDock && (
          <aside data-testid="editor-desktop-dock-pane" className={`${isWideWorkspace ? 'w-96' : 'w-80'} shrink-0 border-l border-[#E8EAE5] bg-white flex flex-col min-h-0`}>
            {dockPanel}
          </aside>
        )}
      </div>

      {/* Mobile / tablet outline drawer */}
      {isMobileOutlineOpen && !outlineInline && (
        <div role="dialog" aria-modal="true" aria-label="Plan et blocs" className="fixed inset-0 z-50 flex bg-[#171916]/40" onClick={() => setIsMobileOutlineOpen(false)}>
          <div className="w-80 max-w-[85vw] h-full bg-white flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between h-14 px-4 border-b border-[#E8EAE5] shrink-0">
              <span className="text-sm font-semibold text-[#171916]">Sommaire & Blocs</span>
              <button type="button" data-testid="close-mobile-outline-drawer" aria-label="Fermer" onClick={() => setIsMobileOutlineOpen(false)} className={ICON_BTN}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{outlinePanel(() => setIsMobileOutlineOpen(false))}</div>
          </div>
        </div>
      )}

      {/* Mobile / tablet SEO-AI drawer */}
      {isMobileDockOpen && !dockInline && (
        <div role="dialog" aria-modal="true" aria-label="Panneau SEO et IA" className="fixed inset-0 z-50 flex justify-end bg-[#171916]/40" onClick={() => setIsMobileDockOpen(false)}>
          <div className="w-[min(26rem,92vw)] h-full bg-white flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between h-14 px-4 border-b border-[#E8EAE5] shrink-0">
              <span className="text-sm font-semibold text-[#171916]">SEO, médias et IA</span>
              <button type="button" data-testid="close-mobile-dock-drawer" aria-label="Fermer" onClick={() => setIsMobileDockOpen(false)} className={ICON_BTN}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{dockPanel}</div>
          </div>
        </div>
      )}

      <ArticleJsonModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        activeArticle={article}
        activeDoc={doc}
        onApplyTemplate={handleApplyJsonTemplate}
      />
    </div>
  );
};
