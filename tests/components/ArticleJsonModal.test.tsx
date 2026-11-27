import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ArticleJsonModal } from '../../src/pages/admin/cms/components/ArticleJsonModal';
import { CmsArticle, TiptapDoc } from '../../src/pages/admin/cms/types';
import { generateBlankMasterTemplate } from '../../src/utils/articleJsonTemplateEngine';

describe('ArticleJsonModal (Component Tests)', () => {
  const dummyArticle: CmsArticle = {
    id: 'art-json-1',
    translationGroupId: 'tg-1',
    language: 'fr',
    title: 'Mon Super Article SEO',
    slug: 'mon-super-article-seo',
    excerpt: 'Chapo test',
    contentJson: { type: 'doc', content: [] },
    contentHtml: '<p>Test</p>',
    wordCount: 150,
    readingTimeMinutes: 1,
    authorId: 'auth-1',
    searchIntent: 'INFORMATIONAL',
    robotsDirective: 'index, follow',
    technicalSeoScore: 85,
    editorialQualityScore: 90,
    status: 'DRAFT',
    versionNumber: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const dummyDoc: TiptapDoc = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Section 1' }]
      }
    ]
  };

  it('renders modal when open and switches between export and import tabs', () => {
    render(
      <ArticleJsonModal
        isOpen={true}
        onClose={vi.fn()}
        activeArticle={dummyArticle}
        activeDoc={dummyDoc}
        onApplyTemplate={vi.fn()}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Modèle & Transfert JSON Maître SEO')).toBeInTheDocument();
    expect(screen.getByTestId('btn-download-blank-json')).toBeInTheDocument();
    expect(screen.getByTestId('btn-export-active-json')).toBeInTheDocument();

    // Switch to import tab
    fireEvent.click(screen.getByText('Importer un Template JSON'));
    expect(screen.getByText('Glissez-déposez votre fichier template .json ici')).toBeInTheDocument();
  });

  it('triggers onApplyTemplate when valid template JSON is imported', async () => {
    const onApply = vi.fn();
    render(
      <ArticleJsonModal
        isOpen={true}
        onClose={vi.fn()}
        activeArticle={dummyArticle}
        activeDoc={dummyDoc}
        onApplyTemplate={onApply}
      />
    );

    // Switch to import tab
    fireEvent.click(screen.getByText('Importer un Template JSON'));

    const blankTemplate = generateBlankMasterTemplate('fr');
    const jsonStr = JSON.stringify(blankTemplate);
    const file = new File([jsonStr], 'template.json', { type: 'application/json' });

    // Mock file input change
    const fileInput = screen.getByTestId('input-file-json-template');
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Validated template should display preview
    const applyBtn = await waitFor(() => screen.getByTestId('btn-apply-json-template'));
    expect(applyBtn).toBeInTheDocument();

    fireEvent.click(applyBtn);
    expect(onApply).toHaveBeenCalledTimes(1);
    const callArgs = onApply.mock.calls[0][0];
    expect(callArgs.template.meta.title).toBe(blankTemplate.meta.title);
    expect(callArgs.tiptapDoc.type).toBe('doc');
  });

  it('does not render when isOpen is false', () => {
    render(
      <ArticleJsonModal
        isOpen={false}
        onClose={vi.fn()}
        activeArticle={dummyArticle}
        activeDoc={dummyDoc}
        onApplyTemplate={vi.fn()}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
