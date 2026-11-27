import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronRight, ArrowLeft, Share2, Check, Globe, ArrowRight, Link2 } from 'lucide-react';
import type { Language } from '../router/routeParser';
import { parseMarkdownToHtml } from '../utils/markdownParser';
import { ArticleCta, type ArticleCtaData } from '../components/article/ArticleCta';
import { ArticleFaq, type FaqItem } from '../components/article/ArticleFaq';
import { MagneticLink } from '../components/article/MagneticLink';

interface BlogArticlePageProps {
  slug: string;
  lang: Language;
  onNavigate: (path: string) => void;
}

interface TocItem {
  id: string;
  text: string;
  level: number;
}

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2';

const linkHandler = (href: string, onNavigate: (p: string) => void) => (e: React.MouseEvent) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  onNavigate(href);
};

const slugifyHeading = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'section';

type Segment =
  | { kind: 'html'; html: string }
  | { kind: 'cta'; cta: ArticleCtaData }
  | { kind: 'faq'; items: FaqItem[] };

/** Splits the article HTML so CTA and FAQ blocks render as interactive components. */
function segmentContent(root: HTMLElement): Segment[] {
  const segments: Segment[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer.trim()) segments.push({ kind: 'html', html: buffer });
    buffer = '';
  };
  root.childNodes.forEach((node) => {
    const el = node.nodeType === 1 ? (node as HTMLElement) : null;
    if (el?.matches('aside[data-cms-block="cta"]')) {
      const link = el.querySelector('a');
      flush();
      segments.push({
        kind: 'cta',
        cta: {
          ctaType: el.getAttribute('data-cta-type') || 'CUSTOM',
          visualStyle: el.getAttribute('data-cta-style') || 'MINT_HIGHLIGHT',
          ctaTrackingId: el.getAttribute('data-cta-id') || undefined,
          title: el.querySelector('h3')?.textContent?.trim() || '',
          description: el.querySelector('p')?.textContent?.trim() || '',
          buttonText: link?.textContent?.trim() || '',
          destinationUrl: link?.getAttribute('href') || '/book-a-call/'
        }
      });
    } else if (el?.matches('section[data-cms-block="faq"]')) {
      const items = [...el.querySelectorAll('details')].map((d) => ({
        question: d.querySelector('summary')?.textContent?.trim() || '',
        answer: [...d.children]
          .filter((c) => c.tagName !== 'SUMMARY')
          .map((c) => c.textContent?.trim() || '')
          .filter(Boolean)
          .join('\n\n')
      }));
      flush();
      if (items.length) segments.push({ kind: 'faq', items });
    } else {
      buffer += el ? el.outerHTML : node.nodeType === 3 ? (node.textContent || '').replace(/&/g, '&amp;').replace(/</g, '&lt;') : '';
    }
  });
  flush();
  return segments;
}

/** Parses the article once: gives every h2/h3 a stable id and returns the matching outline. */
function prepareContent(raw: string): { html: string; toc: TocItem[]; segments: Segment[] } {
  const parsed = parseMarkdownToHtml(raw || '') || '<p></p>';
  const fallback = { html: parsed, toc: [], segments: [{ kind: 'html' as const, html: parsed }] };
  if (typeof DOMParser === 'undefined') return fallback;
  const doc = new DOMParser().parseFromString(`<div id="__root">${parsed}</div>`, 'text/html');
  const root = doc.getElementById('__root');
  if (!root) return fallback;
  const used = new Set<string>();
  const toc: TocItem[] = [];
  root.querySelectorAll('h2, h3').forEach((h) => {
    const text = h.textContent?.trim() || '';
    // Headings inside CMS blocks (CTA, callouts) are not sections of the article.
    if (!text || h.closest('aside')) return;
    let id = h.id || slugifyHeading(text);
    for (let n = 2; used.has(id); n++) id = `${slugifyHeading(text)}-${n}`;
    used.add(id);
    h.id = id;
    toc.push({ id, text, level: h.tagName === 'H2' ? 2 : 3 });
  });
  return { html: root.innerHTML, toc, segments: segmentContent(root) };
}

export const BlogArticlePage: React.FC<BlogArticlePageProps> = ({ slug, lang, onNavigate }) => {
  const isEn = lang === 'en';
  const [article, setArticle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const { html: contentHtml, toc, segments } = useMemo(() => prepareContent(article?.contentHtml || ''), [article?.contentHtml]);

  // Reading progress: written straight to the bar's transform, no re-render per scroll frame.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      const ratio = total > 0 ? Math.min(1, Math.max(0, el.scrollTop / total)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [article]);

  // Active section in the table of contents.
  useEffect(() => {
    if (!toc.length || typeof IntersectionObserver === 'undefined') return;
    const headings = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -65% 0px' }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [toc, contentHtml]);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    fetch(`/api/v1/public/articles/${encodeURIComponent(slug)}?lang=${lang}`)
      .then((res) => res.json())
      .then((json) => {
        if (!isMounted) return;
        if (json.success && json.redirect) {
          onNavigate(json.redirect.targetPath);
          return;
        }
        if (json.success && json.data) {
          setArticle(json.data);
          if (json.data.seoTitle || json.data.title) {
            document.title = `${json.data.seoTitle || json.data.title} | Yassine Chouraichi`;
          }
          if (json.data.metaDescription) {
            let metaDesc = document.querySelector('meta[name="description"]');
            if (!metaDesc) {
              metaDesc = document.createElement('meta');
              metaDesc.setAttribute('name', 'description');
              document.head.appendChild(metaDesc);
            }
            metaDesc.setAttribute('content', json.data.metaDescription);
          }
        } else {
          setError(json.error?.message || 'Article introuvable');
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Erreur de chargement');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug, lang, onNavigate]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: article?.title, url });
        return;
      } catch {
        /* dismissed: fall back to copy */
      }
    }
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const jumpTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 104, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${id}`);
    setActiveId(id);
  };

  const blogHref = isEn ? '/en/blog/' : '/blog/';
  const callHref = isEn ? '/en/book-a-call/' : '/book-a-call/';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] px-4 pt-10 pb-16" aria-busy="true">
        <div className="max-w-3xl mx-auto space-y-5 animate-pulse">
          <div className="h-3 w-40 rounded bg-[#EEF0EB]" />
          <div className="h-11 w-full rounded bg-[#EEF0EB]" />
          <div className="h-11 w-3/4 rounded bg-[#EEF0EB]" />
          <div className="h-5 w-full rounded bg-[#EEF0EB]" />
        </div>
        <div className="max-w-5xl mx-auto mt-10 aspect-[40/21] rounded-2xl bg-[#EEF0EB] animate-pulse" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center">
          <h1 className="font-display text-2xl font-bold text-[#171916]">{isEn ? 'Article not found' : 'Article introuvable'}</h1>
          <p className="mt-2 text-sm text-[#525650]">
            {isEn ? 'The article you are looking for does not exist or has been moved.' : 'Cet article n’existe pas ou a été déplacé.'}
          </p>
          <a
            href={blogHref}
            onClick={linkHandler(blogHref, onNavigate)}
            className={`mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#171916] text-white text-sm font-semibold hover:bg-[#2A2E28] transition-colors ${FOCUS}`}
          >
            <ArrowLeft className="w-4 h-4" />
            {isEn ? 'Back to Blog' : 'Retourner au Blog'}
          </a>
        </div>
      </div>
    );
  }

  const locale = isEn ? 'en-US' : 'fr-FR';
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })
    : null;
  const updated = article.updatedAt && article.publishedAt && new Date(article.updatedAt).getTime() - new Date(article.publishedAt).getTime() > 86400000;
  const formattedUpdated = updated ? new Date(article.updatedAt).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' }) : null;
  const authorName = article.author?.name || 'Yassine Chouraichi';
  const authorAvatar = article.author?.avatarUrl || '/logo-96.webp';
  const related: any[] = article.relatedArticles || [];

  const tocList = (
    <ol className="space-y-0.5">
      {toc.map((item) => {
        const active = item.id === activeId;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={jumpTo(item.id)}
              aria-current={active ? 'location' : undefined}
              className={`relative block rounded-md py-1.5 pr-2 text-[13px] leading-snug transition-colors ${item.level === 3 ? 'pl-6' : 'pl-3'} ${
                active ? 'text-[#171916] font-semibold' : 'text-[#72776E] hover:text-[#171916]'
              } ${FOCUS}`}
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1.5 bottom-1.5 w-px transition-colors ${active ? 'bg-[#276A3C]' : 'bg-transparent'}`}
              />
              {item.text}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916]">
      {/* Reading progress */}
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px] pointer-events-none" aria-hidden="true">
        <div ref={progressRef} data-testid="reading-progress-bar" className="h-full w-full origin-left bg-[#276A3C]" style={{ transform: 'scaleX(0)' }} />
      </div>

      <article>
        {/* Header */}
        <header className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
          <nav aria-label={isEn ? 'Breadcrumb' : "Fil d'Ariane"} className="flex items-center gap-1.5 text-[13px] text-[#72776E] min-w-0">
            <a href={isEn ? '/en/' : '/'} onClick={linkHandler(isEn ? '/en/' : '/', onNavigate)} className={`shrink-0 rounded hover:text-[#276A3C] transition-colors ${FOCUS}`}>
              {isEn ? 'Home' : 'Accueil'}
            </a>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#A4A9A0]" aria-hidden="true" />
            <a href={blogHref} onClick={linkHandler(blogHref, onNavigate)} className={`shrink-0 rounded hover:text-[#276A3C] transition-colors ${FOCUS}`}>
              Blog
            </a>
            {article.category && (
              <>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#A4A9A0]" aria-hidden="true" />
                <span className="truncate text-[#171916]">{article.category.name}</span>
              </>
            )}
          </nav>

          {article.siblingTranslation && (
            <aside aria-label={isEn ? 'Other language' : 'Autre langue'} className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#525650]">
              <Globe className="w-3.5 h-3.5 text-[#276A3C]" aria-hidden="true" />
              <span>{isEn ? 'Cet article est également disponible en français.' : 'This article is also available in English.'}</span>
              <button
                type="button"
                lang={isEn ? 'fr' : 'en'}
                onClick={() => onNavigate(article.siblingTranslation.urlPath)}
                className={`font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#276A3C]/30 hover:decoration-[#276A3C] cursor-pointer rounded ${FOCUS}`}
              >
                {isEn ? 'Lire en Français' : 'Read in English'}
              </button>
            </aside>
          )}

          <h1 className="mt-6 sm:mt-8 font-display text-[2.125rem] leading-[1.1] sm:text-[2.75rem] lg:text-[3.25rem] font-extrabold tracking-[-0.035em] text-balance">
            {article.title}
          </h1>

          {article.excerpt && <p className="mt-5 text-lg sm:text-xl leading-relaxed text-[#525650] text-pretty">{article.excerpt}</p>}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EAE5] pt-5">
            <div className="flex items-center gap-3 min-w-0">
              <img src={authorAvatar} alt="" width={40} height={40} className="w-10 h-10 rounded-full border border-[#E8EAE5] bg-white object-cover" />
              <div className="min-w-0 text-[13px] leading-tight">
                <p className="font-semibold text-[#171916]">{authorName}</p>
                <p className="mt-1 text-[#72776E]">
                  {formattedDate && <time dateTime={article.publishedAt}>{formattedDate}</time>}
                  {formattedDate && ' · '}
                  {article.readingTimeMinutes} min {isEn ? 'read' : 'de lecture'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleShare}
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#E8EAE5] bg-white text-[13px] font-medium text-[#171916] hover:border-[#D5D8D0] transition-colors cursor-pointer ${FOCUS}`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#276A3C]" /> : <Share2 className="w-3.5 h-3.5 text-[#525650]" />}
              {copied ? (isEn ? 'Link copied' : 'Lien copié') : isEn ? 'Share' : 'Partager'}
            </button>
          </div>
        </header>

        {/* Banner */}
        {article.featuredImage && (
          <figure className="max-w-5xl mx-auto px-4 sm:px-6 mt-10 sm:mt-12">
            <picture>
              {article.featuredImageSources?.avifSrcSet && (
                <source type="image/avif" srcSet={article.featuredImageSources.avifSrcSet} sizes="(min-width: 1024px) 976px, 100vw" />
              )}
              {article.featuredImageSources?.webpSrcSet && (
                <source type="image/webp" srcSet={article.featuredImageSources.webpSrcSet} sizes="(min-width: 1024px) 976px, 100vw" />
              )}
            <img
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              width={article.featuredImageWidth || 1600}
              height={article.featuredImageHeight || 840}
              fetchPriority="high"
              data-testid="article-banner"
              decoding="async"
              className="w-full aspect-[40/21] object-cover rounded-2xl bg-[#EEF0EB]"
            />
            </picture>
          </figure>
        )}

        {/* Body */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10 sm:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16 xl:gap-20">
          <div className="min-w-0 max-w-[44rem] w-full mx-auto lg:mx-0 lg:justify-self-end">
            {toc.length > 0 && (
              <details className="lg:hidden mb-10 rounded-2xl border border-[#E8EAE5] bg-white group">
                <summary className={`flex items-center justify-between gap-3 px-5 h-12 cursor-pointer list-none text-sm font-semibold rounded-2xl ${FOCUS}`}>
                  {isEn ? 'In this article' : 'Sommaire de l’Article'}
                  <ChevronRight className="w-4 h-4 text-[#72776E] transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <nav aria-label={isEn ? 'Table of contents' : 'Sommaire'} className="px-3 pb-4">
                  {tocList}
                </nav>
              </details>
            )}

            <div
              ref={contentRef}
              data-testid="public-article-content"
              className="blog-article-prose"
              onClick={(e) => {
                // One delegated tracker for every CTA in the body (React blocks and any raw HTML left).
                const link = (e.target as HTMLElement).closest?.('aside[data-cms-block="cta"] a');
                const id = link?.closest('aside[data-cms-block="cta"]')?.getAttribute('data-cta-id');
                if (id && navigator.sendBeacon) {
                  navigator.sendBeacon('/api/v1/public/cta-click', new Blob([JSON.stringify({ trackingId: id })], { type: 'application/json' }));
                }
              }}
            >
              {segments.map((seg, i) =>
                seg.kind === 'html' ? (
                  <div key={i} className="prose-chunk" dangerouslySetInnerHTML={{ __html: seg.html }} />
                ) : seg.kind === 'cta' ? (
                  <ArticleCta key={i} cta={seg.cta} lang={lang} onNavigate={onNavigate} />
                ) : (
                  <ArticleFaq key={i} items={seg.items} lang={lang} idPrefix={i ? `faq-${i}` : 'faq'} />
                )
              )}
            </div>

            {/* CTAs attached in the CMS */}
            {article.ctas?.length > 0 && (
              <div className="blog-article-prose mt-12">
                {article.ctas.map((cta: any, idx: number) => {
                  const t = cta.template;
                  if (!t) return null;
                  return (
                    <ArticleCta
                      key={idx}
                      testId={`article-cta-block-${idx}`}
                      cta={{ ...t, title: cta.customTitleOverride || t.title, destinationUrl: cta.customUrlOverride || t.destinationUrl, ctaTrackingId: t.trackingId }}
                      lang={lang}
                      onNavigate={onNavigate}
                    />
                  );
                })}
              </div>
            )}

            {/* Updated + share footer */}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EAE5] pt-5 text-[13px] text-[#72776E]">
              <span>{formattedUpdated ? `${isEn ? 'Updated' : 'Mis à jour le'} ${formattedUpdated}` : formattedDate ? `${isEn ? 'Published' : 'Publié le'} ${formattedDate}` : ''}</span>
              <button type="button" onClick={handleShare} className={`inline-flex items-center gap-1.5 font-medium text-[#171916] hover:text-[#276A3C] rounded cursor-pointer ${FOCUS}`}>
                <Link2 className="w-3.5 h-3.5" />
                {copied ? (isEn ? 'Link copied' : 'Lien copié') : isEn ? 'Copy link' : 'Copier le lien'}
              </button>
            </div>

            {/* Author */}
            <section aria-label={isEn ? 'About the author' : 'À propos de l’auteur'} className="mt-8 flex items-start gap-4 sm:gap-5">
              <img src={authorAvatar} alt="" width={56} height={56} className="w-14 h-14 shrink-0 rounded-full border border-[#E8EAE5] bg-white object-cover" />
              <div className="min-w-0">
                <p className="text-[13px] text-[#72776E]">{isEn ? 'Written by' : 'Écrit par'}</p>
                <h3 className="font-display text-lg font-bold tracking-[-0.02em]">{authorName}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#525650]">
                  {isEn
                    ? 'Senior Technical SEO Consultant & Full-Stack Engineer based in Casablanca. Helping high-growth businesses scale organic revenue through data-backed search strategies.'
                    : 'Consultant SEO Technique & Ingénieur Web à Casablanca. J’accompagne les entreprises ambitieuses dans leur conquête des premières positions Google avec des méthodologies data-driven.'}
                </p>
              </div>
            </section>
          </div>

          {/* Rail */}
          <aside className="hidden lg:block" aria-label={isEn ? 'Article tools' : 'Outils de l’article'}>
            <div className="sticky top-28 space-y-8">
              {toc.length > 0 && (
                <nav aria-label={isEn ? 'Table of contents' : 'Sommaire'}>
                  <p className="mb-3 pl-3 text-[13px] font-semibold text-[#171916]">{isEn ? 'In this article' : 'Sommaire de l’Article'}</p>
                  <div className="max-h-[calc(100vh-22rem)] overflow-y-auto overscroll-contain -ml-px border-l border-[#E8EAE5]">{tocList}</div>
                </nav>
              )}
              <div className="relative overflow-hidden rounded-2xl bg-[#171B19] p-5 text-white [background-image:radial-gradient(320px_circle_at_100%_0%,rgba(146,204,100,0.16),transparent_60%)]">
                <p className="font-display text-[17px] font-bold leading-snug tracking-[-0.02em] text-pretty">
                  {isEn ? 'Audit your technical stack and rank for your commercial keywords.' : 'Analysez votre architecture SEO et débloquez votre potentiel d’acquisition.'}
                </p>
                <MagneticLink
                  href={callHref}
                  onClick={linkHandler(callHref, onNavigate)}
                  strength={4}
                  className="mt-4 flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold text-[#171916] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B19]"
                >
                  {isEn ? 'Book a Call' : 'Réserver un Appel'}
                  <ArrowRight className="magnetic-btn-icon w-4 h-4" aria-hidden="true" />
                </MagneticLink>
                <p className="mt-2.5 text-center text-xs text-[#A9AEA5]">{isEn ? '30-minute call' : 'Échange de 30 min'}</p>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {/* Related reading */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="max-w-6xl mx-auto px-4 sm:px-6 mt-20 sm:mt-24">
          <div className="flex items-end justify-between gap-4 border-b border-[#E8EAE5] pb-4">
            <h2 id="related-heading" className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em]">
              {isEn ? 'Keep reading' : 'À lire ensuite'}
            </h2>
            <a href={blogHref} onClick={linkHandler(blogHref, onNavigate)} className={`inline-flex items-center gap-1 text-[13px] font-semibold text-[#276A3C] hover:underline underline-offset-4 rounded ${FOCUS}`}>
              {isEn ? 'All articles' : 'Tous les articles'}
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {related.map((r) => {
              const href = r.urlPath || (isEn ? `/en/blog/${r.slug}/` : `/blog/${r.slug}/`);
              return (
                <a key={r.id} href={href} onClick={linkHandler(href, onNavigate)} className={`group flex flex-col rounded-2xl ${FOCUS}`} data-testid={`related-card-${r.slug}`}>
                  <div className="relative aspect-[40/21] overflow-hidden rounded-2xl bg-[#EEF2EA]">
                    {r.featuredImage ? (
                      <img
                        src={r.featuredImage}
                        alt={r.featuredImageAlt || r.title}
                        width={r.featuredImageWidth || 1600}
                        height={r.featuredImageHeight || 840}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span aria-hidden="true" className="absolute inset-0 flex items-end p-5 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.045em] text-[#276A3C]/[0.85]">
                        {r.category?.name || 'Y.CHOURAICHI'}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 text-xs text-[#72776E]">
                    {r.category?.name && <span className="font-semibold text-[#276A3C]">{r.category.name} · </span>}
                    {r.readingTimeMinutes} min {isEn ? 'read' : 'de lecture'}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg leading-snug font-bold tracking-[-0.02em] text-balance group-hover:text-[#276A3C] transition-colors">{r.title}</h3>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Conversion */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20 sm:mt-24 pb-20">
        <div className="rounded-3xl bg-[#171B19] text-white px-6 py-10 sm:px-12 sm:py-14 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[1.75rem] sm:text-4xl leading-[1.15] font-bold tracking-[-0.03em] text-balance">
              {isEn ? 'Ready to Scale Your Search Engine Acquisition?' : 'Besoin d’un Accompagnement SEO Sur-Mesure ?'}
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#C9CCC4] max-w-xl">
              {isEn
                ? 'Book an exploratory strategic call with Yassine Chouraichi to diagnose bottlenecks and unlock revenue-driving organic visibility.'
                : 'Réservez un échange stratégique direct pour auditer votre site, résoudre vos blocages techniques et structurer votre feuille de route de croissance.'}
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <MagneticLink
              href={callHref}
              onClick={linkHandler(callHref, onNavigate)}
              className="inline-flex items-center justify-center gap-2 min-h-[3.25rem] px-6 rounded-xl sm:whitespace-nowrap text-[15px] font-semibold text-[#171916] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B19]"
            >
              {isEn ? 'Book a Strategic Call' : 'Réserver un Échange Stratégique'}
              <ArrowRight className="magnetic-btn-icon w-4 h-4" aria-hidden="true" />
            </MagneticLink>
            <a
              href={isEn ? '/en/pricing/' : '/pricing/'}
              onClick={linkHandler(isEn ? '/en/pricing/' : '/pricing/', onNavigate)}
              className="group inline-flex items-center justify-center gap-2 min-h-[3.25rem] px-6 rounded-xl sm:whitespace-nowrap border border-white/15 text-[15px] font-medium text-white hover:border-white/30 hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
            >
              {isEn ? 'View Pricing & Packages' : 'Consulter les Tarifs'}
              <ArrowRight className="w-4 h-4 text-white/60 transition-[translate] duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
