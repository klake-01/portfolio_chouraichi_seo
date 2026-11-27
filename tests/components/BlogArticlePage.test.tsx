import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BlogArticlePage } from '../../src/pages/BlogArticlePage';

const mockArticleDetail = {
  id: 'art-detail-1',
  title: 'Architecture SEO Prerender & Core Web Vitals au Maroc',
  seoTitle: 'Architecture SEO Prerender & CWV 2026',
  metaDescription: 'Guide complet pour concilier SPA React et indexation Googlebot avec rendu prerender.',
  slug: 'architecture-seo-prerender',
  urlPath: '/blog/architecture-seo-prerender/',
  canonicalUrl: 'https://www.yassinechouraichi.com/blog/architecture-seo-prerender/',
  language: 'fr',
  contentHtml: '<h2 id="section-1">1. Introduction à l’Hydratation React</h2><p>Contenu détaillé sur le crawl Googlebot.</p><h2 id="section-2">2. Analyse des Core Web Vitals</h2><p>Optimisation du LCP et CLS.</p>',
  excerpt: 'Découvrez comment éliminer les pénalités de rendu JS sur Google.',
  featuredImage: '/images/prerender-hero.webp',
  featuredImageAlt: 'Schéma architecture SEO prerender',
  readingTimeMinutes: 7,
  publishedAt: '2026-11-18T12:00:00.000Z',
  updatedAt: '2026-11-18T12:00:00.000Z',
  category: {
    id: 'cat-tech',
    name: 'SEO Technique',
    slug: 'seo-technique'
  },
  author: {
    name: 'Yassine Chouraichi',
    email: 'contact@yassinechouraichi.com',
    avatarUrl: '/logo-96.webp'
  },
  tags: [{ id: 't1', name: 'Prerender', slug: 'prerender' }],
  ctas: [
    {
      position: 'PRE_CONCLUSION',
      sortOrder: 0,
      template: {
        id: 'tpl-1',
        ctaType: 'BOOKING_BANNER',
        title: 'Audit Technique Personnalisé',
        description: 'Vérifions l’éligibilité de votre site au rendu sans JavaScript.',
        buttonText: 'Réserver un Diagnostic',
        destinationUrl: '/book-a-call/'
      }
    }
  ],
  siblingTranslation: {
    id: 'art-detail-en',
    title: 'SEO Prerender Architecture & Core Web Vitals',
    slug: 'seo-prerender-architecture',
    language: 'en',
    urlPath: '/en/blog/seo-prerender-architecture/',
    canonicalUrl: 'https://www.yassinechouraichi.com/en/blog/seo-prerender-architecture/'
  }
};

describe('Phase 6 Component RTL: BlogArticlePage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/public/articles/architecture-seo-prerender')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockArticleDetail
            })
          });
        }
        return Promise.resolve({
          ok: false,
          json: async () => ({ success: false, error: { message: 'Not found' } })
        });
      })
    );
  });

  it('renders article header, breadcrumbs, content, and author information', async () => {
    const onNavigate = vi.fn();
    render(<BlogArticlePage slug="architecture-seo-prerender" lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getAllByText('Architecture SEO Prerender & Core Web Vitals au Maroc').length).toBeGreaterThan(0);
    });

    expect(screen.getAllByText(/SEO Technique/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Yassine Chouraichi').length).toBeGreaterThan(0);
    expect(screen.getByText(/7 min de lecture/i)).toBeInTheDocument();
    expect(screen.getByTestId('public-article-content')).toBeInTheDocument();
  });

  it('generates dynamic Table of Contents from H2 and H3 tags', async () => {
    const onNavigate = vi.fn();
    render(<BlogArticlePage slug="architecture-seo-prerender" lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getAllByText('Sommaire de l’Article').length).toBeGreaterThan(0);
    });

    // Every TOC entry must point at a heading id that exists in the rendered article.
    const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'));
    expect(tocLinks.length).toBeGreaterThan(0);
    tocLinks.forEach((a) => expect(document.getElementById(a.getAttribute('href')!.slice(1))).not.toBeNull());

    expect(screen.getAllByText('1. Introduction à l’Hydratation React').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2. Analyse des Core Web Vitals').length).toBeGreaterThan(0);
  });

  it('renders sibling translation banner and navigates to english version', async () => {
    const onNavigate = vi.fn();
    render(<BlogArticlePage slug="architecture-seo-prerender" lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText('Read in English')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Read in English'));
    expect(onNavigate).toHaveBeenCalledWith('/en/blog/seo-prerender-architecture/');
  });

  it('renders injected conversion CTA block', async () => {
    const onNavigate = vi.fn();
    render(<BlogArticlePage slug="architecture-seo-prerender" lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByTestId('article-cta-block-0')).toBeInTheDocument();
    });

    expect(screen.getByText('Audit Technique Personnalisé')).toBeInTheDocument();
    expect(screen.getByText('Réserver un Diagnostic')).toBeInTheDocument();
  });
});
