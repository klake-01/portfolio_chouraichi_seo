import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BlogHubPage } from '../../src/pages/BlogHubPage';

const mockArticles = [
  {
    id: 'art-1',
    title: 'Audit SEO Technique à Casablanca : Le Guide Complet 2026',
    slug: 'audit-seo-technique-casablanca',
    urlPath: '/blog/audit-seo-technique-casablanca/',
    canonicalUrl: 'https://www.yassinechouraichi.com/blog/audit-seo-technique-casablanca/',
    excerpt: 'Méthodologie complète pour auditer un site web et optimiser le crawl Googlebot.',
    featuredImage: '/images/seo-audit.webp',
    featuredImageAlt: 'Audit SEO Technique Casablanca',
    language: 'fr',
    readingTimeMinutes: 8,
    publishedAt: '2026-11-15T10:00:00.000Z',
    updatedAt: '2026-11-15T10:00:00.000Z',
    category: {
      id: 'cat-1',
      name: 'SEO Technique',
      slug: 'seo-technique'
    },
    author: {
      name: 'Yassine Chouraichi',
      avatarUrl: '/logo-96.webp'
    },
    tags: [{ id: 'tag-1', name: 'Audit SEO', slug: 'audit-seo' }]
  },
  {
    id: 'art-2',
    title: 'Stratégie de Mots-Clés E-Commerce pour le Marché Marocain',
    slug: 'mots-cles-ecommerce-maroc',
    urlPath: '/blog/mots-cles-ecommerce-maroc/',
    canonicalUrl: 'https://www.yassinechouraichi.com/blog/mots-cles-ecommerce-maroc/',
    excerpt: 'Comment identifier les intentions d’achat et structurer ses silos de catégories.',
    featuredImage: null,
    featuredImageAlt: null,
    language: 'fr',
    readingTimeMinutes: 5,
    publishedAt: '2026-11-16T14:30:00.000Z',
    updatedAt: '2026-11-16T14:30:00.000Z',
    category: {
      id: 'cat-2',
      name: 'E-Commerce',
      slug: 'ecommerce'
    },
    author: {
      name: 'Yassine Chouraichi',
      avatarUrl: '/logo-96.webp'
    },
    tags: [{ id: 'tag-2', name: 'E-Commerce', slug: 'ecommerce' }]
  }
];

describe('Phase 6 Component RTL: BlogHubPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/public/articles')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: {
                articles: mockArticles,
                pagination: { total: 2, page: 1, limit: 50, totalPages: 1 }
              }
            })
          });
        }
        return Promise.reject(new Error(`Unhandled URL in test: ${url}`));
      })
    );
  });

  it('renders the blog hero, category pills and fetched articles', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText(/Analyses Techniques & Stratégies/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).toBeInTheDocument();
    expect(screen.getByText('Stratégie de Mots-Clés E-Commerce pour le Marché Marocain')).toBeInTheDocument();
    expect(screen.getAllByText(/SEO Technique/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/E-Commerce/i).length).toBeGreaterThan(0);
  });

  it('filters articles by category when category filter pill is clicked', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).toBeInTheDocument();
    });

    const categoryBtn = screen.getByRole('button', { name: 'E-Commerce' });
    fireEvent.click(categoryBtn);

    expect(screen.queryByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).not.toBeInTheDocument();
    expect(screen.getByText('Stratégie de Mots-Clés E-Commerce pour le Marché Marocain')).toBeInTheDocument();
  });

  it('filters articles by search input query', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Rechercher un guide/i);
    fireEvent.change(searchInput, { target: { value: 'Casablanca' } });

    expect(screen.getByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).toBeInTheDocument();
    expect(screen.queryByText('Stratégie de Mots-Clés E-Commerce pour le Marché Marocain')).not.toBeInTheDocument();
  });

  it('navigates to article URL when clicking on article card', async () => {
    const onNavigate = vi.fn();
    render(<BlogHubPage lang="fr" onNavigate={onNavigate} />);

    await waitFor(() => {
      expect(screen.getByText('Audit SEO Technique à Casablanca : Le Guide Complet 2026')).toBeInTheDocument();
    });

    const card = screen.getByTestId('blog-card-audit-seo-technique-casablanca');
    fireEvent.click(card);

    expect(onNavigate).toHaveBeenCalledWith('/blog/audit-seo-technique-casablanca/');
  });
});
