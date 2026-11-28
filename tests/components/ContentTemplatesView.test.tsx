import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContentTemplatesView } from '../../src/pages/admin/cms/ContentTemplatesView';

const mockTemplates = [
  {
    id: 'tpl-1',
    name: 'Booking Banner Standard',
    ctaType: 'BOOKING_BANNER',
    title: 'Audit Technique Personnalisé',
    description: 'Diagnostiquez vos anomalies SEO avec Yassine Chouraichi.',
    buttonText: 'Réserver un Appel',
    destinationUrl: '/book-a-call/',
    language: 'fr',
    visualStyle: 'MINT_HIGHLIGHT',
    trackingId: 'cta_audit_banner',
    isActive: true
  }
];

const mockRedirects = [
  {
    id: 'red-1',
    sourcePath: '/blog/ancien-slug-2025/',
    targetPath: '/blog/nouveau-slug-2026/',
    statusCode: 301,
    hitCount: 42,
    lastHitAt: '2026-11-18T16:00:00.000Z',
    createdAt: '2026-11-10T10:00:00.000Z',
    article: {
      id: 'art-1',
      title: 'Article Test Redirection',
      slug: 'nouveau-slug-2026',
      language: 'fr'
    }
  }
];

describe('Phase 6 Component RTL: ContentTemplatesView', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('/api/v1/admin/cta-templates')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: mockTemplates })
          });
        }
        if (url.includes('/api/v1/admin/redirects')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: mockRedirects })
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: {} })
        });
      })
    );
  });

  it('renders CTA templates tab with template cards by default', async () => {
    render(<ContentTemplatesView />);

    await waitFor(() => {
      expect(screen.getByText('Booking Banner Standard')).toBeInTheDocument();
    });

    expect(screen.getByText('Audit Technique Personnalisé')).toBeInTheDocument();
    expect(screen.getByText('Réserver un Appel')).toBeInTheDocument();
  });

  it('switches to 301 Redirects subtab and displays the redirects table', async () => {
    render(<ContentTemplatesView />);

    const redirectsTab = screen.getByTestId('templates-tab-redirects');
    fireEvent.click(redirectsTab);

    await waitFor(() => {
      expect(screen.getByTestId('redirects-table')).toBeInTheDocument();
    });

    expect(screen.getByText('/blog/ancien-slug-2025/')).toBeInTheDocument();
    expect(screen.getByText('/blog/nouveau-slug-2026/')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('switches to Sitemap XML subtab and displays dynamic sitemap status', async () => {
    render(<ContentTemplatesView />);

    const sitemapTab = screen.getByTestId('templates-tab-sitemap');
    fireEvent.click(sitemapTab);

    await waitFor(() => {
      expect(screen.getByTestId('sitemap-checks')).toBeInTheDocument();
    });

    expect(screen.getByTestId('copy-sitemap-btn')).toBeInTheDocument();
  });
});
