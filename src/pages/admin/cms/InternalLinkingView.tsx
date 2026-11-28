import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, CornerDownRight, Link2, Loader2, PenLine, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from './components/ArticleCreationDialog';
import { PAGE_TYPE_LABEL } from './components/InlineLinkTool';

export interface LinkingOpenOptions {
  dock?: 'ai' | 'seo';
  linkTarget?: string;
}

interface InternalLinkingViewProps {
  onOpenArticleEditor?: (articleId: string, options?: LinkingOpenOptions) => void;
}

interface GraphPage {
  id: string;
  urlPath: string;
  title: string;
  pageType: string;
  language: string;
  siloPath: string | null;
  primaryKeyword: string | null;
  articleId: string | null;
  isIndexable: boolean;
  incoming: number;
  incomingCta: number;
  outgoing: number;
}

interface GraphLink {
  id: string;
  sourceArticleId: string | null;
  sourceTitle: string;
  sourcePath: string;
  targetPageId: string;
  targetTitle: string;
  targetPath: string;
  targetType: string;
  anchorText: string;
  anchorType: string;
  contextSnippet: string | null;
  isContextual: boolean;
}

interface BrokenLink {
  articleId: string;
  articleTitle: string;
  href: string;
  anchorText: string;
  kind: 'REDIRECT' | 'NOT_FOUND';
  redirectTo?: string | null;
}

interface GraphData {
  generatedAt: string;
  pages: GraphPage[];
  links: GraphLink[];
  brokenLinks: BrokenLink[];
  anchorAlerts: Array<{ targetPageId: string; targetTitle: string; targetPath: string; anchor: string; count: number; total: number }>;
  articleScores: Array<{
    articleId: string;
    pageId: string;
    title: string;
    urlPath: string;
    language: string;
    linkedPages: number;
    businessPages: number;
    incoming: number;
    toFix: number;
    genericAnchors: number;
    score: number;
  }>;
  stats: {
    pages: number;
    liveArticles: number;
    contextualLinks: number;
    ctaLinks: number;
    articlesWithoutIncoming: number;
    articlesUnderLinked: number;
    moneyPagesWithoutLinks: number;
    brokenLinks: number;
    redirectedLinks: number;
    avgOutgoingPerArticle: number;
    linkScore: number;
  };
}

type Tab = 'todo' | 'articles' | 'pages' | 'links' | 'silos';
type Lang = 'all' | 'fr' | 'en';

const MONEY = new Set(['CHILD_SILO', 'MOTHER_HUB', 'CONVERSION']);

const ANCHOR_LABEL: Record<string, string> = {
  EXACT: 'Exacte',
  PARTIAL: 'Partielle',
  NATURAL: 'Naturelle',
  GENERIC: 'Générique',
  CTA: 'Bouton CTA'
};

const FIELD =
  'h-11 sm:h-10 rounded-xl border border-[#E8EAE5] bg-white text-sm text-[#171916] placeholder:text-[#9A9E96] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40';

const Segmented = <T extends string>({
  value,
  options,
  onChange,
  label,
  testIdPrefix
}: {
  value: T;
  options: Array<[T, React.ReactNode]>;
  onChange: (v: T) => void;
  label: string;
  testIdPrefix: string;
}) => (
  <div className="inline-flex gap-1 rounded-xl bg-[#F4F5F1] p-1" role="tablist" aria-label={label}>
    {options.map(([key, node]) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={value === key}
        onClick={() => onChange(key)}
        className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
          value === key ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
        }`}
        data-testid={`${testIdPrefix}-${key}`}
      >
        {node}
      </button>
    ))}
  </div>
);

export const InternalLinkingView: React.FC<InternalLinkingViewProps> = ({ onOpenArticleEditor }) => {
  const [lang, setLang] = useState<Lang>('all');
  const [data, setData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('todo');

  const [pageQuery, setPageQuery] = useState('');
  const [pageType, setPageType] = useState('ALL');
  const [onlyUnlinked, setOnlyUnlinked] = useState(false);
  const [linkQuery, setLinkQuery] = useState('');
  const [chooserFor, setChooserFor] = useState<GraphPage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addText, setAddText] = useState('');
  const [addLang, setAddLang] = useState<'fr' | 'en'>('fr');
  const [addType, setAddType] = useState('CHILD_SILO');
  const [addBusy, setAddBusy] = useState(false);
  const [addResults, setAddResults] = useState<Array<{ urlPath: string; ok: boolean; message?: string }> | null>(null);
  const [editPage, setEditPage] = useState<GraphPage | null>(null);
  const [editForm, setEditForm] = useState({ title: '', pageType: 'CHILD_SILO', siloPath: '', primaryKeyword: '' });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const copyLink = async (p: GraphPage) => {
    const text = `[${p.title.split(/\s[|·–]\s/)[0]}](${p.urlPath})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked: the markdown is still shown in the tooltip */
    }
    setCopiedId(p.id);
    window.setTimeout(() => setCopiedId((c) => (c === p.id ? null : c)), 1500);
  };

  // "/chemin/ ; Titre ; type" — one page per line; ; | or tab as separators.
  const TYPE_ALIASES: Record<string, string> = {
    service: 'CHILD_SILO', child_silo: 'CHILD_SILO', pilier: 'MOTHER_HUB', pillar: 'MOTHER_HUB', mother_hub: 'MOTHER_HUB',
    conversion: 'CONVERSION', accueil: 'HOME', home: 'HOME', legal: 'LEGAL', légal: 'LEGAL', autre: 'OTHER', other: 'OTHER'
  };
  const parsedAdd = useMemo(
    () =>
      addText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          const [rawPath = '', rawTitle = '', rawType = ''] = line.split(/\s*[;|\t]\s*/);
          let path = rawPath.replace(/^https?:\/\/(www\.)?yassinechouraichi\.com/i, '').trim().toLowerCase();
          if (path && !path.startsWith('/')) path = `/${path}`;
          if (path && !path.endsWith('/') && !/\.[a-z0-9]{2,5}$/.test(path)) path = `${path}/`;
          const type = TYPE_ALIASES[rawType.trim().toLowerCase()] || addType;
          const known = (data?.pages || []).some((p) => p.urlPath === path);
          const error = !/^\/[a-z0-9\-/._]*$/.test(path)
            ? 'Chemin invalide'
            : rawTitle.trim().length < 3
              ? 'Titre manquant'
              : known
                ? 'Déjà dans l’inventaire'
                : addLang === 'en' && !path.startsWith('/en/')
                  ? 'Une page EN commence par /en/'
                  : addLang === 'fr' && path.startsWith('/en/')
                    ? 'Chemin /en/ : choisissez EN'
                    : null;
          return { urlPath: path, title: rawTitle.trim(), pageType: type, error };
        }),
    [addText, addType, addLang, data]
  );

  const submitAdd = async () => {
    const valid = parsedAdd.filter((r) => !r.error);
    if (!valid.length) return;
    setAddBusy(true);
    try {
      const res = await fetch('/api/v1/admin/site-pages/import', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages: valid.map((r) => ({ urlPath: r.urlPath, title: r.title, pageType: r.pageType, language: addLang })) })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message || `Erreur ${res.status}`);
      setAddResults(json.data.results);
      if (json.data.created > 0) {
        setNotice({ type: 'success', text: `${json.data.created} page(s) ajoutée(s) à l’inventaire : elles sont proposées dans l’éditeur.` });
        await load();
      }
      if (json.data.results.every((r: any) => r.ok)) {
        setAddOpen(false);
        setAddText('');
        setAddResults(null);
      }
    } catch (err: any) {
      setAddResults([{ urlPath: '', ok: false, message: err.message }]);
    } finally {
      setAddBusy(false);
    }
  };

  const saveEdit = async () => {
    if (!editPage) return;
    const res = await fetch(`/api/v1/admin/site-pages/${editPage.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editForm.title,
        pageType: editForm.pageType,
        siloPath: editForm.siloPath || null,
        primaryKeyword: editForm.primaryKeyword || null
      })
    });
    if (res.ok) {
      setEditPage(null);
      setNotice({ type: 'success', text: 'Page mise à jour.' });
      await load();
    } else {
      setNotice({ type: 'error', text: 'Mise à jour impossible (titre de 3 caractères minimum).' });
    }
  };

  const removePage = async (p: GraphPage) => {
    if (confirmDelete !== p.id) {
      setConfirmDelete(p.id);
      return;
    }
    setConfirmDelete(null);
    const res = await fetch(`/api/v1/admin/site-pages/${p.id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setNotice({ type: 'success', text: `${p.urlPath} retirée de l’inventaire.${p.incoming ? ' Les liens qui y pointaient sont signalés « à corriger ».' : ''}` });
      await load();
    } else setNotice({ type: 'error', text: 'Suppression impossible.' });
  };

  const staticActions = (p: GraphPage, compact = false) => (
    <span className="inline-flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => copyLink(p)}
        aria-label={`Copier le lien markdown vers ${p.urlPath}`}
        title={`Copier [${p.title}](${p.urlPath})`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916]"
        data-testid={`copy-link-${compact ? 'm-' : ''}${p.id}`}
      >
        {copiedId === p.id ? <Check className="h-4 w-4 text-[#276A3C]" /> : <Copy className="h-4 w-4" />}
      </button>
      {!p.articleId && (
        <>
          <button
            type="button"
            onClick={() => {
              setEditPage(p);
              setEditForm({ title: p.title, pageType: p.pageType, siloPath: p.siloPath || '', primaryKeyword: p.primaryKeyword || '' });
            }}
            aria-label={`Modifier ${p.urlPath}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916]"
            data-testid={`edit-page-${compact ? 'm-' : ''}${p.id}`}
          >
            <PenLine className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => removePage(p)}
            onBlur={() => setConfirmDelete((c) => (c === p.id ? null : c))}
            aria-label={confirmDelete === p.id ? `Confirmer le retrait de ${p.urlPath}` : `Retirer ${p.urlPath} de l’inventaire`}
            className={`inline-flex h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs ${
              confirmDelete === p.id ? 'bg-[#FEF3F2] font-medium text-[#B42318]' : 'w-9 text-[#525650] hover:bg-[#F1F2EE] hover:text-[#B42318]'
            }`}
            data-testid={`delete-page-${compact ? 'm-' : ''}${p.id}`}
          >
            <Trash2 className="h-4 w-4" />
            {confirmDelete === p.id && 'Confirmer'}
          </button>
        </>
      )}
    </span>
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/internal-links/graph${lang === 'all' ? '' : `?language=${lang}`}`, { credentials: 'include' });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(`Erreur ${res.status}`);
      setData(json.data);
    } catch (err: any) {
      setError(`Impossible de calculer le maillage (${err.message}).`);
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = data?.pages || [];
  const links = data?.links || [];
  const articles = pages.filter((p) => p.articleId);
  const underLinked = articles.filter((a) => a.outgoing < 2).sort((a, b) => a.outgoing - b.outgoing);
  const noIncomingArticles = articles.filter((a) => a.incoming === 0);
  const moneyWithout = pages.filter((p) => MONEY.has(p.pageType) && p.incoming === 0);
  const toFix = data?.brokenLinks || [];
  const todoCount = toFix.length + underLinked.length + (data?.anchorAlerts?.length || 0);

  const open = (articleId: string, options?: LinkingOpenOptions) => onOpenArticleEditor?.(articleId, options);

  const filteredPages = useMemo(() => {
    const q = pageQuery.trim().toLowerCase();
    return pages.filter((p) => {
      if (pageType !== 'ALL' && p.pageType !== pageType) return false;
      if (onlyUnlinked && p.incoming > 0) return false;
      return !q || p.title.toLowerCase().includes(q) || p.urlPath.includes(q);
    });
  }, [pages, pageQuery, pageType, onlyUnlinked]);

  const filteredLinks = useMemo(() => {
    const q = linkQuery.trim().toLowerCase();
    return links.filter(
      (l) => !q || [l.sourceTitle, l.anchorText, l.targetPath, l.targetTitle].some((v) => (v || '').toLowerCase().includes(q))
    );
  }, [links, linkQuery]);

  const silos = useMemo(() => {
    const groups = new Map<string, GraphPage[]>();
    for (const p of pages.filter((x) => x.pageType !== 'LEGAL' && x.pageType !== 'HOME')) {
      const key = p.siloPath || (p.pageType === 'MOTHER_HUB' ? p.urlPath : '');
      groups.set(key, [...(groups.get(key) || []), p]);
    }
    return [...groups.entries()]
      .map(([silo, list]) => ({
        silo,
        pillar: pages.find((p) => p.urlPath === silo) || null,
        pages: list,
        articles: list.filter((p) => p.articleId).length,
        incoming: list.reduce((n, p) => n + p.incoming, 0),
        unlinked: list.filter((p) => !p.articleId && p.incoming === 0).length
      }))
      .sort((a, b) => (a.silo ? 0 : 1) - (b.silo ? 0 : 1) || b.pages.length - a.pages.length);
  }, [pages]);

  const pageTypes = useMemo(() => [...new Set(pages.map((p) => p.pageType))], [pages]);
  const s = data?.stats;

  // Articles that can link to the chosen page: live, same language, not the page itself.
  const chooserArticles = useMemo(() => {
    if (!chooserFor) return [];
    return articles
      .filter((a) => a.language === chooserFor.language && a.id !== chooserFor.id)
      .map((a) => ({
        ...a,
        alreadyLinks: links.some((l) => l.sourcePath === a.urlPath && l.targetPageId === chooserFor.id && l.isContextual),
        sameSilo: Boolean(chooserFor.siloPath && a.siloPath === chooserFor.siloPath)
      }))
      .sort((x, y) => Number(x.alreadyLinks) - Number(y.alreadyLinks) || Number(y.sameSilo) - Number(x.sameSilo) || x.outgoing - y.outgoing);
  }, [chooserFor, articles, links]);

  const linkFromArticleBtn = (p: GraphPage, variant = '') => (
    <button
      type="button"
      onClick={() => setChooserFor(p)}
      className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#276A3C] hover:bg-[#EEF5E8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
      data-testid={`link-from-article${variant}-${p.id}`}
    >
      <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Lier depuis un article
    </button>
  );

  const section = (title: string, count: number, hint: string, children: React.ReactNode, testId: string) => (
    <section className="border-b border-[#E8EAE5] last:border-b-0" data-testid={testId}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pb-2 pt-5 sm:px-6">
        <h3 className="text-sm font-semibold text-[#171916]">
          {title} <span className="ml-1 tabular-nums text-[#9A9E96]">{count}</span>
        </h3>
        <p className="text-xs text-[#72776E]">{hint}</p>
      </div>
      {children}
    </section>
  );

  const emptyRow = (text: string) => (
    <p className="flex items-center gap-2 px-4 pb-5 text-sm text-[#525650] sm:px-6">
      <CheckCircle2 className="h-4 w-4 text-[#4E9A3A]" aria-hidden="true" /> {text}
    </p>
  );

  return (
    <div className="space-y-6" data-testid="internal-linking-view">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#171916]">Maillage interne</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#525650]">
            Calculé à partir des liens écrits dans les articles publiés. Pour créer un lien, sélectionnez un passage dans l’éditeur et choisissez la page cible.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Segmented<Lang>
            value={lang}
            onChange={setLang}
            label="Langue"
            testIdPrefix="linking-lang"
            options={[
              ['all', 'Tous'],
              ['fr', 'FR'],
              ['en', 'EN']
            ]}
          />
          <button type="button" onClick={load} disabled={loading} className={BTN_SECONDARY} aria-label="Recalculer" data-testid="linking-refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#F5C2BC] bg-[#FEF3F2] px-4 py-3 text-sm text-[#912018]">
          {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#E8EAE5] bg-[#E8EAE5] lg:grid-cols-4 [&>*]:bg-white">
        <div className="p-4 sm:p-5" data-testid="total-links-card">
          <p className="text-xs font-medium text-[#72776E]">Score de maillage</p>
          <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${!s ? 'text-[#171916]' : s.linkScore >= 85 ? 'text-[#276A3C]' : s.linkScore >= 60 ? 'text-[#9A5B00]' : 'text-[#B42318]'}`} data-testid="link-score">
            {s ? s.linkScore : '–'}
            <span className="ml-1 text-sm font-normal text-[#9A9E96]">/100</span>
          </p>
          <p className="mt-1 text-xs text-[#72776E]">
            {s ? `${s.contextualLinks} lien(s) contextuel(s) · ${s.avgOutgoingPerArticle} par article` : '…'}
          </p>
        </div>
        <div className="p-4 sm:p-5" data-testid="total-pages-card">
          <p className="text-xs font-medium text-[#72776E]">Articles sous-maillés</p>
          <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${s && s.articlesUnderLinked > 0 ? 'text-[#9A5B00]' : 'text-[#171916]'}`}>
            {s?.articlesUnderLinked ?? '–'}
            <span className="ml-1 text-sm font-normal text-[#9A9E96]">/{s?.liveArticles ?? 0}</span>
          </p>
          <p className="mt-1 text-xs text-[#72776E]">Moins de 2 pages internes liées</p>
        </div>
        <div className="p-4 sm:p-5" data-testid="orphan-pages-card">
          <p className="text-xs font-medium text-[#72776E]">Pages business sans lien du blog</p>
          <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[#171916]" data-testid="orphan-count">
            {s?.moneyPagesWithoutLinks ?? '–'}
          </p>
          <p className="mt-1 text-xs text-[#72776E]">Services, piliers et conversion</p>
        </div>
        <div className="p-4 sm:p-5" data-testid="broken-links-card">
          <p className="text-xs font-medium text-[#72776E]">Liens à corriger</p>
          <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${s && s.brokenLinks > 0 ? 'text-[#B42318]' : 'text-[#171916]'}`}>
            {s ? s.brokenLinks + s.redirectedLinks : '–'}
          </p>
          <p className="mt-1 text-xs text-[#72776E]">{s ? `${s.brokenLinks} introuvable(s) · ${s.redirectedLinks} via redirection` : '…'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto">
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          label="Vues"
          testIdPrefix="tab-sub"
          options={[
            ['todo', <>À traiter <span className="tabular-nums text-[#9A9E96]">{todoCount}</span></>],
            ['articles', <>Articles <span className="tabular-nums text-[#9A9E96]">{articles.length}</span></>],
            ['pages', <>Pages <span className="tabular-nums text-[#9A9E96]">{pages.length}</span></>],
            ['links', <>Liens <span className="tabular-nums text-[#9A9E96]">{links.length}</span></>],
            ['silos', <>Silos <span className="tabular-nums text-[#9A9E96]">{silos.filter((x) => x.silo).length}</span></>]
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white">
        {loading && !data ? (
          <p className="flex items-center gap-2 p-10 text-sm text-[#72776E]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Calcul du maillage…
          </p>
        ) : !data ? null : tab === 'todo' ? (
          <div data-testid="linking-todo">
            {section(
              'Liens à corriger',
              toFix.length,
              'Un lien interne doit pointer directement vers une page publiée.',
              toFix.length === 0 ? (
                emptyRow('Tous les liens internes pointent vers une page publiée.')
              ) : (
                <ul className="divide-y divide-[#EEF0EB] border-t border-[#EEF0EB]">
                  {toFix.map((b, i) => (
                    <li key={`${b.articleId}-${b.href}-${i}`} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6" data-testid="broken-link-row">
                      <div className="min-w-0 text-sm">
                        <p className="truncate font-medium text-[#171916]">« {b.anchorText} »</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[#72776E]">
                          <span className="truncate">dans {b.articleTitle}</span>
                          <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="font-mono">{b.href}</span>
                          {b.kind === 'REDIRECT' ? (
                            <span className="rounded bg-[#FFF6E5] px-1.5 py-0.5 text-[10px] font-medium text-[#8A5A00]">Redirige vers {b.redirectTo || '?'}</span>
                          ) : (
                            <span className="rounded bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] font-medium text-[#B42318]">Introuvable</span>
                          )}
                        </p>
                      </div>
                      <button type="button" onClick={() => open(b.articleId, { dock: 'seo' })} className={`${BTN_GHOST} self-start sm:self-auto`}>
                        <PenLine className="h-4 w-4" aria-hidden="true" /> Corriger
                      </button>
                    </li>
                  ))}
                </ul>
              ),
              'todo-broken'
            )}
            {section(
              'Articles sous-maillés',
              underLinked.length,
              'Chaque article doit lier au moins 2 pages du site.',
              underLinked.length === 0 ? (
                emptyRow('Tous les articles publiés lient au moins 2 pages.')
              ) : (
                <ul className="divide-y divide-[#EEF0EB] border-t border-[#EEF0EB]">
                  {underLinked.map((a) => (
                    <li key={a.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6" data-testid="underlinked-row">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#171916]">{a.title}</p>
                        <p className="mt-0.5 text-xs text-[#72776E]">
                          <span className="font-mono">{a.urlPath}</span> · {a.outgoing} page(s) liée(s) · {a.incoming} lien(s) entrant(s)
                        </p>
                      </div>
                      <button type="button" onClick={() => open(a.articleId as string, { dock: 'seo' })} className={`${BTN_SECONDARY} self-start sm:self-auto`}>
                        <Link2 className="h-4 w-4" aria-hidden="true" /> Ajouter des liens
                      </button>
                    </li>
                  ))}
                </ul>
              ),
              'todo-underlinked'
            )}
            {section(
              'Pages business sans lien du blog',
              moneyWithout.length,
              'Les articles transmettent de l’autorité à vos pages services.',
              moneyWithout.length === 0 ? (
                emptyRow('Chaque page business reçoit au moins un lien d’article.')
              ) : (
                <ul className="divide-y divide-[#EEF0EB] border-t border-[#EEF0EB]">
                  {moneyWithout.slice(0, 12).map((p) => (
                    <li key={p.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6" data-testid="money-page-row">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#171916]">{p.title}</p>
                        <p className="mt-0.5 text-xs text-[#72776E]">
                          <span className="font-mono">{p.urlPath}</span> · {PAGE_TYPE_LABEL[p.pageType] || p.pageType}
                        </p>
                      </div>
                      {linkFromArticleBtn(p)}
                    </li>
                  ))}
                  {moneyWithout.length > 12 && (
                    <li className="px-4 py-3 sm:px-6">
                      <button
                        type="button"
                        onClick={() => {
                          setTab('pages');
                          setOnlyUnlinked(true);
                        }}
                        className="text-sm font-medium text-[#276A3C] hover:underline"
                      >
                        Voir les {moneyWithout.length} pages
                      </button>
                    </li>
                  )}
                </ul>
              ),
              'todo-money'
            )}
            {(data?.anchorAlerts?.length || 0) > 0 &&
              section(
                'Ancres sur-utilisées',
                data.anchorAlerts.length,
                'Variez les ancres vers une même page.',
                <ul className="divide-y divide-[#EEF0EB] border-t border-[#EEF0EB]">
                  {data.anchorAlerts.map((a) => (
                    <li key={`${a.targetPageId}-${a.anchor}`} className="px-4 py-3 text-sm sm:px-6">
                      « {a.anchor} » utilisée {a.count} fois sur {a.total} vers <span className="font-mono text-xs">{a.targetPath}</span>
                    </li>
                  ))}
                </ul>,
                'todo-anchors'
              )}
            {noIncomingArticles.length > 0 && (
              <p className="border-t border-[#E8EAE5] px-4 py-3 text-xs text-[#72776E] sm:px-6">
                {noIncomingArticles.length} article(s) ne reçoivent encore aucun lien d’un autre article (ils restent accessibles depuis le blog et le sitemap).
              </p>
            )}
          </div>
        ) : tab === 'articles' ? (
          <div data-testid="linking-articles">
            <p className="border-b border-[#E8EAE5] px-4 py-3 text-xs text-[#72776E] sm:px-6">
              Score sur 100 : 2 pages liées ou plus (40), une page business liée (25), au moins un lien entrant (20), aucun lien à corriger ni ancre générique (15).
            </p>
            {(data.articleScores || []).length === 0 ? (
              <p className="p-10 text-center text-sm text-[#72776E]">Aucun article publié.</p>
            ) : (
              <ul className="divide-y divide-[#EEF0EB]">
                {[...data.articleScores]
                  .sort((a, b) => a.score - b.score)
                  .map((a) => {
                    const tone = a.score >= 85 ? 'bg-[#4E9A3A]' : a.score >= 60 ? 'bg-[#D99A1E]' : 'bg-[#D9483B]';
                    return (
                      <li key={a.articleId} className="grid gap-3 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)_auto] lg:items-center" data-testid="linking-article-row">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#171916]">{a.title}</p>
                          <p className="truncate font-mono text-xs text-[#72776E]">{a.urlPath}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="h-1.5 w-28 overflow-hidden rounded-full bg-[#EDEEEA]">
                              <span className={`block h-full rounded-full ${tone}`} style={{ width: `${a.score}%` }} />
                            </span>
                            <span className="text-xs font-semibold tabular-nums text-[#171916]">{a.score}</span>
                          </div>
                        </div>
                        <dl className="grid grid-cols-4 gap-2 text-center text-[11px] text-[#72776E]">
                          <div>
                            <dd className={`text-base font-semibold tabular-nums ${a.linkedPages >= 2 ? 'text-[#171916]' : 'text-[#9A5B00]'}`}>{a.linkedPages}</dd>
                            <dt>pages liées</dt>
                          </div>
                          <div>
                            <dd className={`text-base font-semibold tabular-nums ${a.businessPages > 0 ? 'text-[#171916]' : 'text-[#9A5B00]'}`}>{a.businessPages}</dd>
                            <dt>business</dt>
                          </div>
                          <div>
                            <dd className="text-base font-semibold tabular-nums text-[#171916]">{a.incoming}</dd>
                            <dt>entrants</dt>
                          </div>
                          <div>
                            <dd className={`text-base font-semibold tabular-nums ${a.toFix + a.genericAnchors > 0 ? 'text-[#B42318]' : 'text-[#171916]'}`}>{a.toFix + a.genericAnchors}</dd>
                            <dt>à corriger</dt>
                          </div>
                        </dl>
                        <button type="button" onClick={() => open(a.articleId, { dock: 'seo' })} className={`${BTN_SECONDARY} justify-self-start lg:justify-self-end`}>
                          <Link2 className="h-4 w-4" aria-hidden="true" /> Ajouter des liens
                        </button>
                      </li>
                    );
                  })}
              </ul>
            )}
          </div>
        ) : tab === 'pages' ? (
          <div data-testid="linking-pages">
            <div className="flex flex-col gap-2 border-b border-[#E8EAE5] p-4 sm:flex-row sm:items-center sm:px-6">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
                <input
                  type="search"
                  value={pageQuery}
                  onChange={(e) => setPageQuery(e.target.value)}
                  placeholder="Rechercher une page ou une URL"
                  aria-label="Rechercher une page"
                  className={`${FIELD} w-full pl-9 pr-3`}
                  data-testid="linking-page-search"
                />
              </div>
              <select value={pageType} onChange={(e) => setPageType(e.target.value)} aria-label="Type de page" className={`${FIELD} cursor-pointer px-3 sm:w-44`}>
                <option value="ALL">Tous les types</option>
                {pageTypes.map((t) => (
                  <option key={t} value={t}>
                    {PAGE_TYPE_LABEL[t] || t}
                  </option>
                ))}
              </select>
              <label className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap px-1 text-sm text-[#525650] sm:h-10">
                <input type="checkbox" checked={onlyUnlinked} onChange={(e) => setOnlyUnlinked(e.target.checked)} className="h-4 w-4 accent-[#276A3C]" />
                Sans lien entrant
              </label>
              <button
                type="button"
                onClick={() => {
                  setAddOpen(true);
                  setAddResults(null);
                }}
                className={BTN_PRIMARY}
                data-testid="add-urls-btn"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter des URLs
              </button>
            </div>
            <div className="hidden md:block">
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-[#E8EAE5] text-left text-xs font-medium text-[#72776E]">
                    <th className="px-6 py-3 font-medium">Page</th>
                    <th className="w-28 py-3 font-medium">Type</th>
                    <th className="w-24 py-3 text-right font-medium">Entrants</th>
                    <th className="w-24 py-3 text-right font-medium">Sortants</th>
                    <th className="w-80 px-6 py-3 text-right font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0EB]">
                  {filteredPages.map((p) => (
                    <tr key={p.id} data-testid={`linking-page-row-${p.id}`}>
                      <td className="px-6 py-3">
                        <p className="truncate font-medium text-[#171916]">{p.title}</p>
                        <p className="truncate font-mono text-xs text-[#72776E]">{p.urlPath}</p>
                      </td>
                      <td className="py-3 text-xs text-[#525650]">{PAGE_TYPE_LABEL[p.pageType] || p.pageType}</td>
                      <td className="py-3 text-right tabular-nums">
                        <span className={p.incoming === 0 && p.pageType !== 'LEGAL' ? 'font-semibold text-[#B42318]' : 'text-[#171916]'}>{p.incoming}</span>
                        {p.incomingCta > 0 && <span className="block text-[11px] text-[#9A9E96]">+{p.incomingCta} CTA</span>}
                      </td>
                      <td className="py-3 text-right tabular-nums text-[#525650]">{p.articleId ? p.outgoing : '–'}</td>
                      <td className="px-6 py-3 text-right">
                        <span className="inline-flex items-center justify-end gap-1">
                          {p.articleId ? (
                            <button type="button" onClick={() => open(p.articleId as string, { dock: 'seo' })} className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F1F2EE]">
                              <PenLine className="h-3.5 w-3.5" aria-hidden="true" /> Éditer l’article
                            </button>
                          ) : p.pageType !== 'LEGAL' ? (
                            linkFromArticleBtn(p)
                          ) : null}
                          {staticActions(p)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-[#EEF0EB] md:hidden">
              {filteredPages.map((p) => (
                <li key={p.id} className="px-4 py-3">
                  <p className="text-sm font-medium text-[#171916]">{p.title}</p>
                  <p className="truncate font-mono text-xs text-[#72776E]">{p.urlPath}</p>
                  <p className="mt-1 text-xs text-[#525650]">
                    {PAGE_TYPE_LABEL[p.pageType] || p.pageType} · {p.incoming} entrant(s){p.articleId ? ` · ${p.outgoing} sortant(s)` : ''}
                  </p>
                  <div className="-ml-2.5 mt-1 flex flex-wrap items-center gap-1">
                    {!p.articleId && p.pageType !== 'LEGAL' && linkFromArticleBtn(p, '-m')}
                    {staticActions(p, true)}
                  </div>
                </li>
              ))}
            </ul>
            {filteredPages.length === 0 && <p className="p-10 text-center text-sm text-[#72776E]">Aucune page ne correspond.</p>}
          </div>
        ) : tab === 'links' ? (
          <div data-testid="linking-links">
            <div className="border-b border-[#E8EAE5] p-4 sm:px-6">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A9E96]" aria-hidden="true" />
                <input
                  type="search"
                  value={linkQuery}
                  onChange={(e) => setLinkQuery(e.target.value)}
                  placeholder="Rechercher un article, une ancre ou une URL"
                  aria-label="Rechercher un lien"
                  className={`${FIELD} w-full pl-9 pr-3`}
                />
              </div>
            </div>
            {filteredLinks.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-[#171916]">{links.length === 0 ? 'Aucun lien interne dans les articles publiés.' : 'Aucun lien ne correspond.'}</p>
                {links.length === 0 && (
                  <p className="mt-1 text-sm text-[#72776E]">Ouvrez un article, sélectionnez un passage puis « Lier » (Ctrl K) pour créer le premier.</p>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-[#EEF0EB]">
                {filteredLinks.map((l) => (
                  <li key={l.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:px-6" data-testid="linking-link-row">
                    <div className="min-w-0 text-sm">
                      <p className="truncate text-xs text-[#72776E]">{l.sourceTitle}</p>
                      <p className="mt-0.5 flex min-w-0 items-center gap-1.5">
                        <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-[#9A9E96]" aria-hidden="true" />
                        <span className="truncate font-medium text-[#171916]">« {l.anchorText} »</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9A9E96]" aria-hidden="true" />
                        <span className="truncate font-mono text-xs text-[#276A3C]">{l.targetPath}</span>
                      </p>
                      {l.contextSnippet && <p className="mt-1 line-clamp-1 text-xs text-[#9A9E96]">{l.contextSnippet}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-[11px] ${l.anchorType === 'GENERIC' ? 'bg-[#FEF3F2] text-[#B42318]' : 'bg-[#F4F5F1] text-[#525650]'}`}>
                        {ANCHOR_LABEL[l.anchorType] || l.anchorType}
                      </span>
                      {l.sourceArticleId && (
                        <button type="button" onClick={() => open(l.sourceArticleId as string, { dock: 'seo' })} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#171916] hover:bg-[#F1F2EE]">
                          <PenLine className="h-3.5 w-3.5" aria-hidden="true" /> Éditer
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div data-testid="linking-silos">
            <ul className="divide-y divide-[#EEF0EB]">
              {silos.map((g) => (
                <li key={g.silo || 'none'} className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171916]">{g.silo ? g.pillar?.title || g.silo : 'Hors silo'}</p>
                    <p className="mt-0.5 font-mono text-xs text-[#72776E]">{g.silo || 'Articles et pages sans silo défini'}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-right text-xs text-[#72776E] sm:w-[22rem]">
                    <span><span className="block text-base font-semibold tabular-nums text-[#171916]">{g.pages.length}</span>pages</span>
                    <span><span className="block text-base font-semibold tabular-nums text-[#171916]">{g.articles}</span>articles</span>
                    <span><span className="block text-base font-semibold tabular-nums text-[#171916]">{g.incoming}</span>liens reçus</span>
                    <span><span className={`block text-base font-semibold tabular-nums ${g.unlinked ? 'text-[#B42318]' : 'text-[#171916]'}`}>{g.unlinked}</span>sans lien</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {data && <p className="text-xs text-[#9A9E96]">Recalculé {new Date(data.generatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} à partir des articles publiés.</p>}

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-lg ${
            notice.type === 'error' ? 'bg-[#912018] text-white' : 'bg-[#171916] text-white'
          }`}
          data-testid="linking-notice"
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Fermer" className="rounded p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#171916]/30 p-2 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && setAddOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Ajouter des URLs" className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl" data-testid="add-urls-dialog">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] p-5">
              <div>
                <h2 className="font-display text-base font-semibold text-[#171916]">Ajouter des URLs à l’inventaire</h2>
                <p className="mt-1 text-sm text-[#72776E]">Pages statiques du site (services, piliers, conversion). Les articles s’ajoutent seuls à leur publication.</p>
              </div>
              <button type="button" onClick={() => setAddOpen(false)} aria-label="Fermer" className="rounded-md p-1.5 text-[#72776E] hover:bg-[#F1F2EE]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-[#525650]">
                  Langue
                  <select value={addLang} onChange={(e) => setAddLang(e.target.value as 'fr' | 'en')} className={`${FIELD} mt-1 w-full cursor-pointer px-3`} data-testid="add-urls-lang">
                    <option value="fr">Français</option>
                    <option value="en">English (/en/…)</option>
                  </select>
                </label>
                <label className="block text-xs font-medium text-[#525650]">
                  Type par défaut
                  <select value={addType} onChange={(e) => setAddType(e.target.value)} className={`${FIELD} mt-1 w-full cursor-pointer px-3`}>
                    <option value="CHILD_SILO">Service</option>
                    <option value="MOTHER_HUB">Page pilier</option>
                    <option value="CONVERSION">Conversion</option>
                    <option value="OTHER">Autre</option>
                    <option value="LEGAL">Légal</option>
                  </select>
                </label>
              </div>
              <label className="block text-xs font-medium text-[#525650]">
                Une page par ligne : <span className="font-mono">/chemin/ ; Titre ; type (optionnel)</span>
                <textarea
                  value={addText}
                  onChange={(e) => {
                    setAddText(e.target.value);
                    setAddResults(null);
                  }}
                  rows={5}
                  placeholder={'/seo/audit-ecommerce/ ; Audit SEO e-commerce ; service\n/web-development/landing-pages/ ; Landing pages'}
                  className="mt-1 w-full rounded-xl border border-[#E8EAE5] px-3 py-2 font-mono text-[13px] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40"
                  data-testid="add-urls-textarea"
                />
              </label>
              {parsedAdd.length > 0 && (
                <ul className="divide-y divide-[#EEF0EB] rounded-xl border border-[#E8EAE5]" data-testid="add-urls-preview">
                  {parsedAdd.map((r, i) => {
                    const server = addResults?.find((x) => x.urlPath === r.urlPath);
                    const error = r.error || (server && !server.ok ? server.message : null);
                    return (
                      <li key={`${r.urlPath}-${i}`} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                        <span className="min-w-0">
                          <span className="block truncate font-mono text-[#171916]">{r.urlPath || '(vide)'}</span>
                          <span className="block truncate text-[#72776E]">
                            {r.title || '—'} · {PAGE_TYPE_LABEL[r.pageType] || r.pageType}
                          </span>
                        </span>
                        {error ? (
                          <span className="shrink-0 rounded bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] font-medium text-[#B42318]">{error}</span>
                        ) : server?.ok ? (
                          <span className="shrink-0 rounded bg-[#EEF5E8] px-1.5 py-0.5 text-[10px] font-medium text-[#276A3C]">Ajoutée</span>
                        ) : (
                          <span className="shrink-0 rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[10px] text-[#525650]">Prête</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[#E8EAE5] p-4">
              <p className="text-xs text-[#72776E]">{parsedAdd.filter((r) => !r.error).length} prête(s) sur {parsedAdd.length}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setAddOpen(false)} className={BTN_GHOST}>
                  Annuler
                </button>
                <button type="button" onClick={submitAdd} disabled={addBusy || parsedAdd.filter((r) => !r.error).length === 0} className={BTN_PRIMARY} data-testid="add-urls-submit">
                  {addBusy && <Loader2 className="h-4 w-4 animate-spin" />} Ajouter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editPage && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#171916]/30 p-2 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && setEditPage(null)}>
          <div role="dialog" aria-modal="true" aria-label="Modifier la page" className="w-full max-w-md rounded-2xl bg-white shadow-xl" data-testid="edit-page-dialog">
            <div className="border-b border-[#E8EAE5] p-5">
              <h2 className="font-display text-base font-semibold text-[#171916]">Modifier la page</h2>
              <p className="mt-1 font-mono text-xs text-[#72776E]">{editPage.urlPath}</p>
            </div>
            <div className="space-y-3 p-5">
              <label className="block text-xs font-medium text-[#525650]">
                Titre
                <input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className={`${FIELD} mt-1 w-full px-3`} data-testid="edit-page-title" />
              </label>
              <label className="block text-xs font-medium text-[#525650]">
                Type
                <select value={editForm.pageType} onChange={(e) => setEditForm({ ...editForm, pageType: e.target.value })} className={`${FIELD} mt-1 w-full cursor-pointer px-3`}>
                  <option value="CHILD_SILO">Service</option>
                  <option value="MOTHER_HUB">Page pilier</option>
                  <option value="CONVERSION">Conversion</option>
                  <option value="HOME">Accueil</option>
                  <option value="OTHER">Autre</option>
                  <option value="LEGAL">Légal</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-[#525650]">
                Silo (page pilier parente)
                <input value={editForm.siloPath} onChange={(e) => setEditForm({ ...editForm, siloPath: e.target.value })} placeholder="/seo/" className={`${FIELD} mt-1 w-full px-3 font-mono`} />
              </label>
              <label className="block text-xs font-medium text-[#525650]">
                Mot-clé principal de la page
                <input value={editForm.primaryKeyword} onChange={(e) => setEditForm({ ...editForm, primaryKeyword: e.target.value })} className={`${FIELD} mt-1 w-full px-3`} />
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E8EAE5] p-4">
              <button type="button" onClick={() => setEditPage(null)} className={BTN_GHOST}>
                Annuler
              </button>
              <button type="button" onClick={saveEdit} className={BTN_PRIMARY} data-testid="edit-page-save">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Choose the article that will link to a page */}
      {chooserFor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#171916]/30 p-2 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && setChooserFor(null)}>
          <div role="dialog" aria-modal="true" aria-label="Choisir l’article source" className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl" data-testid="link-source-chooser">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8EAE5] p-5">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[#171916]">Lier depuis quel article ?</h2>
                <p className="mt-1 truncate text-sm text-[#72776E]">
                  Cible : {chooserFor.title} <span className="font-mono text-xs">{chooserFor.urlPath}</span>
                </p>
              </div>
              <button type="button" onClick={() => setChooserFor(null)} aria-label="Fermer" className="rounded-md p-1.5 text-[#72776E] hover:bg-[#F1F2EE]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="min-h-0 flex-1 divide-y divide-[#EEF0EB] overflow-y-auto">
              {chooserArticles.length === 0 ? (
                <li className="p-6 text-sm text-[#72776E]">Aucun article publié dans cette langue ({chooserFor.language.toUpperCase()}).</li>
              ) : (
                chooserArticles.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      disabled={a.alreadyLinks}
                      onClick={() => {
                        setChooserFor(null);
                        open(a.articleId as string, { linkTarget: chooserFor.id });
                      }}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-[#F6F7F4] disabled:cursor-default disabled:opacity-60 disabled:hover:bg-transparent"
                      data-testid={`link-source-option-${a.articleId}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-[#171916]">{a.title}</span>
                        <span className="block text-xs text-[#72776E]">
                          {a.alreadyLinks ? 'Lie déjà cette page' : `${a.outgoing} page(s) liée(s)${a.sameSilo ? ' · même silo' : ''}`}
                        </span>
                      </span>
                      {!a.alreadyLinks && <ArrowRight className="h-4 w-4 shrink-0 text-[#9A9E96]" aria-hidden="true" />}
                    </button>
                  </li>
                ))
              )}
            </ul>
            <p className="border-t border-[#E8EAE5] px-5 py-3 text-xs text-[#72776E]">
              L’éditeur s’ouvre : sélectionnez le passage qui servira d’ancre, puis « Lier vers… ».
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
