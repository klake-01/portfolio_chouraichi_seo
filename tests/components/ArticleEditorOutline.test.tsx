import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ArticleEditorOutline } from '../../src/pages/admin/cms/components/ArticleEditorOutline';

describe('ArticleEditorOutline (Phase 2 Component Gate)', () => {
  it('renders clean heading tree without warnings when Hn hierarchy is valid', () => {
    const onSelectHeading = vi.fn();
    const onInsertBlock = vi.fn();

    render(
      <ArticleEditorOutline
        articleTitle="Guide Audit SEO Maroc"
        outline={[
          { blockIndex: 0, level: 2, id: 'tech', text: 'Audit Technique' },
          { blockIndex: 2, level: 3, id: 'cwv', text: 'Core Web Vitals' }
        ]}
        hierarchyIssues={[]}
        wordCount={840}
        readingTimeMinutes={4}
        onSelectHeading={onSelectHeading}
        onInsertBlock={onInsertBlock}
      />
    );

    expect(screen.getByTestId('article-editor-outline')).toBeInTheDocument();
    expect(screen.getByText('840 mots · ~4 min')).toBeInTheDocument();
    expect(screen.queryByTestId('outline-hierarchy-warning')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Audit Technique'));
    expect(onSelectHeading).toHaveBeenCalledWith(0);

    fireEvent.click(screen.getByTestId('insert-h2-btn'));
    fireEvent.click(screen.getByTestId('insert-cta-btn'));
    fireEvent.click(screen.getByTestId('insert-faq-btn'));
    fireEvent.click(screen.getByTestId('insert-image-btn'));

    expect(onInsertBlock).toHaveBeenCalledWith('h2');
    expect(onInsertBlock).toHaveBeenCalledWith('ctaBlock');
    expect(onInsertBlock).toHaveBeenCalledWith('faqAccordionBlock');
    expect(onInsertBlock).toHaveBeenCalledWith('imageFigure');
  });

  it('displays hierarchy alert banner when skipped Hn levels are passed', () => {
    render(
      <ArticleEditorOutline
        articleTitle="Article Test Hiérarchie"
        outline={[
          { blockIndex: 0, level: 2, id: 'sec-1', text: 'Section 1' },
          { blockIndex: 1, level: 4, id: 'sec-2', text: 'Saut vers H4' }
        ]}
        hierarchyIssues={[
          {
            blockIndex: 1,
            level: 4,
            message: 'Saut de niveau hiérarchique détecté : H2 suivi d’un H4 (utilisez H3).'
          }
        ]}
        wordCount={120}
        readingTimeMinutes={1}
        onSelectHeading={vi.fn()}
        onInsertBlock={vi.fn()}
      />
    );

    expect(screen.getByTestId('outline-hierarchy-warning')).toBeInTheDocument();
    expect(screen.getByText(/Hiérarchie Hn à corriger \(1\)/)).toBeInTheDocument();
  });
});
