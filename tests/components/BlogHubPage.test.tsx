import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BlogHubPage, type PublicArticleItem } from '../../src/pages/BlogHubPage';

const MIXED_ARTICLES: PublicArticleItem[] = [
  {
    id: 'art-fr-1',
    title: 'Balise canonical : erreurs fréquentes et comment les vérifier',
    slug: 'balise-canonical-erreurs',
    urlPath: '/blog/balise-canonical-erreurs/',
    canonicalUrl: 'https://www.yassinechouraichi.com/blog/balise-canonical-erreurs/',
    excerpt: 'Apprenez à configurer une balise canonical et vérifier l’URL préférée par Google.',
    featuredImage: null,
    featuredImageAlt: null,
    language: 'fr',
    readingTimeMinutes: 9,
    publishedAt: '2026-11-28T10:00:00Z',
    updatedAt: '2026-11-28T10:00:00Z',
    category: { id: 'cat-fr', name: 'SEO Technique', slug: 'seo-technique-fr' },
    author: { name: 'Yassine Chouraichi' },
    tags: [],
  },
  {
    id: 'art-en-1',
    title: 'Technical SEO Architecture for Scale in 2026',
    slug: 'technical-seo-architecture-scale',
    urlPath: '/en/blog/technical-seo-architecture-scale/',
    canonicalUrl: 'https://www.yassinechouraichi.com/en/blog/technical-seo-architecture-scale/',
    excerpt: 'Deep dive into SSR prerendering, crawl budget governance, and hreflang parity.',
    featuredImage: null,
    featuredImageAlt: null,
    language: 'en',
    readingTimeMinutes: 7,
    publishedAt: '2026-11-29T10:00:00Z',
    updatedAt: '2026-11-29T10:00:00Z',
    category: { id: 'cat-en', name: 'Technical SEO', slug: 'technical-seo-en' },
    author: { name: 'Yassine Chouraichi' },
    tags: [],
  },
];

describe('BlogHubPage Unified Bilingual Hub', () => {
  beforeEach(() => {
    delete (window as any).__ycBlogHubData;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        expect(url).toContain('/api/v1/public/articles?lang=all');
        return {
          ok: true,
          json: async () => ({ success: true, data: { articles: MIXED_ARTICLES } }),
        } as Response;
      })
    );
  });

  it('displays both FR and EN articles together on the FR hub with distinct FR/EN tags and canonical URLs', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText(/Technical SEO Architecture for Scale/i)).toBeInTheDocument();
      expect(screen.getByText(/Balise canonical : erreurs fréquentes/i)).toBeInTheDocument();
    });

    // Both language tags visible
    expect(screen.getByTestId('article-lang-badge-en')).toHaveTextContent('EN');
    expect(screen.getByTestId('article-lang-badge-fr')).toHaveTextContent('FR');

    // Links point strictly to each article's canonical URL
    const enCard = screen.getByTestId('blog-card-technical-seo-architecture-scale');
    const frCard = screen.getByTestId('blog-card-balise-canonical-erreurs');
    expect(enCard).toHaveAttribute('href', '/en/blog/technical-seo-architecture-scale/');
    expect(frCard).toHaveAttribute('href', '/blog/balise-canonical-erreurs/');
  });

  it('displays both FR and EN articles on the EN hub and filters cleanly via segmented language bar', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="en" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText(/Technical SEO Architecture for Scale/i)).toBeInTheDocument();
      expect(screen.getByText(/Balise canonical : erreurs fréquentes/i)).toBeInTheDocument();
    });

    const filterBar = screen.getByTestId('blog-language-filter');
    const frBtn = filterBar.querySelector('button:nth-child(2)') as HTMLButtonElement;
    const enBtn = filterBar.querySelector('button:nth-child(3)') as HTMLButtonElement;
    const allBtn = filterBar.querySelector('button:nth-child(1)') as HTMLButtonElement;

    // Filter FR only
    fireEvent.click(frBtn);
    expect(screen.getByText(/Balise canonical : erreurs fréquentes/i)).toBeInTheDocument();
    expect(screen.queryByText(/Technical SEO Architecture for Scale/i)).not.toBeInTheDocument();

    // Filter EN only
    fireEvent.click(enBtn);
    expect(screen.getByText(/Technical SEO Architecture for Scale/i)).toBeInTheDocument();
    expect(screen.queryByText(/Balise canonical : erreurs fréquentes/i)).not.toBeInTheDocument();

    // Reset to All
    fireEvent.click(allBtn);
    expect(screen.getByText(/Technical SEO Architecture for Scale/i)).toBeInTheDocument();
    expect(screen.getByText(/Balise canonical : erreurs fréquentes/i)).toBeInTheDocument();
  });
});
