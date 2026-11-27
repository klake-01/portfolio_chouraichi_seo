import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BlogArticlePage } from '../../src/pages/BlogArticlePage';
import { ArticleCta } from '../../src/components/article/ArticleCta';
import { ArticleFaq } from '../../src/components/article/ArticleFaq';
import { runCtaChecks, CTA_STARTERS } from '../../src/pages/admin/cms/ctaStarterTemplates';

const body =
  '<h2>Intro</h2><p>Texte.</p>' +
  '<aside data-cms-block="cta" data-cta-type="BOOK_CALL" data-cta-style="OBSIDIAN_EXECUTIVE" data-cta-id="cta-call"><h3>Parlons de votre projet</h3><p>Un échange direct.</p><a href="/book-a-call/">Réserver un appel</a></aside>' +
  '<h2>Questions fréquentes</h2>' +
  '<section data-cms-block="faq"><details><summary>Combien de temps ?</summary><p>Quelques semaines.</p></details><details><summary>Quel budget ?</summary><p>Selon le périmètre.</p></details></section>';

describe('Article CTA and FAQ blocks', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          json: () =>
            Promise.resolve({
              success: true,
              data: { id: 'a', title: 'Article', slug: 'a', contentHtml: body, readingTimeMinutes: 3, publishedAt: '2026-11-20T00:00:00.000Z', ctas: [] }
            })
        })
      )
    );
  });

  it('upgrades CMS CTA and FAQ markup in the article body to interactive components', async () => {
    const onNavigate = vi.fn();
    render(<BlogArticlePage slug="a" lang="fr" onNavigate={onNavigate} />);
    await waitFor(() => expect(screen.getByText('Parlons de votre projet')).toBeInTheDocument());

    const card = document.querySelector('aside.cta-card[data-cta-id="cta-call"]');
    expect(card).not.toBeNull();
    expect(card!.getAttribute('data-cta-style')).toBe('OBSIDIAN_EXECUTIVE');
    expect(card!.querySelector('.cta-note')).toHaveTextContent('Échange de 30 min');

    // Internal CTA destinations use SPA navigation.
    fireEvent.click(screen.getByRole('link', { name: /Réserver un appel/ }));
    expect(onNavigate).toHaveBeenCalledWith('/book-a-call/');

    // FAQ: accordion buttons, closed by default, answers kept in the DOM.
    const trigger = screen.getByRole('button', { name: 'Combien de temps ?' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Quelques semaines.')).toBeInTheDocument();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    // Headings inside blocks never leak into the table of contents.
    expect(document.querySelector('nav a[href="#parlons-de-votre-projet"]')).toBeNull();
  });

  it('expands and collapses every question at once', () => {
    render(<ArticleFaq items={[{ question: 'Q1 ?', answer: 'R1' }, { question: 'Q2 ?', answer: 'R2' }]} lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByRole('button', { name: 'Q1 ?' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Q2 ?' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.getByRole('button', { name: 'Q1 ?' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders previews without a link and marks external destinations', () => {
    const { rerender } = render(<ArticleCta cta={{ title: 'T', buttonText: 'Go', destinationUrl: '/pricing/' }} preview />);
    expect(screen.queryByRole('link')).toBeNull();
    rerender(<ArticleCta cta={{ title: 'T', buttonText: 'Go', destinationUrl: 'https://example.com/' }} lang="en" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveTextContent('(opens in a new tab)');
  });

  it('starter templates pass their own conversion checks', () => {
    for (const s of CTA_STARTERS) {
      for (const language of ['fr', 'en'] as const) {
        const failed = runCtaChecks({ ...s[language], language }, []).filter((c) => !c.ok);
        expect(failed.map((c) => `${s.id}/${language}: ${c.id}`)).toEqual([]);
      }
    }
  });
});
