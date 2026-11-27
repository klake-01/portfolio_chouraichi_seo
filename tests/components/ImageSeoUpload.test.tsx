import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ImageUploadDialog } from '../../src/pages/admin/cms/components/ImageUploadDialog';
import { MediaLibraryPicker } from '../../src/pages/admin/cms/components/MediaLibraryPicker';
import { EditorBlock } from '../../src/pages/admin/cms/components/EditorBlock';
import { isGenericFilename, slugifyFilename, suggestFilename, uploadMedia } from '../../src/pages/admin/cms/mediaUpload';

const DEFAULTS = {
  creator: 'Yassine Chouraichi',
  creditLine: 'Yassine Chouraichi, www.yassinechouraichi.com',
  copyrightNotice: '© 2026 Yassine Chouraichi',
  licenseUrl: 'https://www.yassinechouraichi.com/legal-notice/'
};

const ASSETS = [
  { id: 'a1', filename: 'audit.png', seoFilename: 'audit-seo-1234.png', publicUrl: '/uploads/a1.png', webpUrl: '/uploads/a1.webp', mimeType: 'image/png', fileSizeBytes: 200000, width: 1600, height: 900, altText: 'Rapport audit', keywords: ['audit seo'], createdAt: '' },
  { id: 'a2', filename: 'maroc.png', seoFilename: 'seo-maroc-5678.png', publicUrl: '/uploads/a2.png', webpUrl: null, mimeType: 'image/png', fileSizeBytes: 90000, width: 800, height: 600, altText: '', keywords: [], createdAt: '' }
];

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(url.includes('/defaults') ? { success: true, data: DEFAULTS } : { success: true, data: ASSETS })
      })
    )
  );
  (URL as any).createObjectURL = vi.fn(() => 'blob:preview');
  (URL as any).revokeObjectURL = vi.fn();
});

describe('SEO file names', () => {
  it('slugifies, folds accents and caps the length', () => {
    expect(slugifyFilename('Délais SEO au Maroc : guide 2026 !')).toBe('delais-seo-au-maroc-guide-2026');
    expect(slugifyFilename('a b c d e f g h i j').split('-')).toHaveLength(8);
  });

  it('replaces camera and screenshot names with the focus keyword', () => {
    expect(isGenericFilename('IMG_2041.jpg')).toBe(true);
    expect(isGenericFilename('Capture d’écran 2026-11-26.png')).toBe(true);
    expect(isGenericFilename('rapport-core-web-vitals.png')).toBe(false);
    expect(suggestFilename('IMG_2041.jpg', { focusKeyword: 'audit SEO Casablanca' })).toBe('audit-seo-casablanca');
    expect(suggestFilename('rapport Core Web Vitals.png', { focusKeyword: 'x' })).toBe('rapport-core-web-vitals');
  });
});

describe('uploadMedia', () => {
  it('sends every field before the file (multipart only parses preceding fields)', async () => {
    const fetchMock = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: { id: 'x' } }) }));
    vi.stubGlobal('fetch', fetchMock);
    await uploadMedia(new File(['x'], 'a.png', { type: 'image/png' }), {
      articleId: 'art-1',
      usageRole: 'FEATURED',
      altText: 'Alt',
      keywords: ['seo', 'maroc'],
      creator: 'Y'
    });
    const body = (fetchMock.mock.calls[0] as any)[1].body as FormData;
    const keys = [...body.keys()];
    expect(keys[keys.length - 1]).toBe('file');
    expect(body.get('articleId')).toBe('art-1');
    expect(body.get('usageRole')).toBe('FEATURED');
    expect(body.get('keywords')).toBe('seo,maroc');
  });
});

describe('ImageUploadDialog', () => {
  const file = new File(['x'], 'IMG_2041.jpg', { type: 'image/jpeg' });

  it('requires alt text, builds keyword chips and sends defaults for credit and rights', async () => {
    const onConfirm = vi.fn((_fields: unknown) => Promise.resolve());
    render(
      <ImageUploadDialog
        file={file}
        context={{ title: 'Délais SEO', focusKeyword: 'délais seo', keywords: ['délais seo', 'seo maroc'], language: 'fr' }}
        onCancel={() => undefined}
        onConfirm={onConfirm}
      />
    );
    expect(screen.getByTestId('image-upload-filename')).toHaveValue('delais-seo');
    const confirm = screen.getByTestId('image-upload-confirm');
    expect(confirm).toBeDisabled();

    fireEvent.change(screen.getByTestId('image-upload-alt'), { target: { value: 'Calendrier des étapes SEO sur six mois' } });
    expect(confirm).toBeEnabled();

    // focus keyword prefilled; suggestion chip adds the rest of the cluster; typed keyword with comma
    expect(screen.getByText('délais seo')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /seo maroc/ }));
    fireEvent.change(screen.getByTestId('image-upload-keyword-input'), { target: { value: 'calendrier,' } });

    await waitFor(() => expect(screen.getByText(/Yassine Chouraichi · © 2026/)).toBeInTheDocument());
    fireEvent.click(confirm);
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());
    expect(onConfirm.mock.calls[0][0]).toMatchObject({
      seoFilename: 'delais-seo',
      altText: 'Calendrier des étapes SEO sur six mois',
      keywords: ['délais seo', 'seo maroc', 'calendrier'],
      creator: 'Yassine Chouraichi',
      copyrightNotice: '© 2026 Yassine Chouraichi',
      licenseUrl: 'https://www.yassinechouraichi.com/legal-notice/',
      language: 'fr'
    });
  });

  it('shows the upload error and stays open', async () => {
    render(<ImageUploadDialog file={file} onCancel={() => undefined} onConfirm={() => Promise.reject(new Error('Format refusé'))} />);
    fireEvent.change(screen.getByTestId('image-upload-alt'), { target: { value: 'Une description suffisante' } });
    fireEvent.click(screen.getByTestId('image-upload-confirm'));
    expect(await screen.findByTestId('image-upload-error')).toHaveTextContent('Format refusé');
    expect(screen.getByTestId('image-upload-dialog')).toBeInTheDocument();
  });
});

describe('MediaLibraryPicker', () => {
  it('searches by name, alt or keyword and returns the picked asset', async () => {
    const onPick = vi.fn();
    render(<MediaLibraryPicker open onClose={() => undefined} onPick={onPick} />);
    await screen.findByTestId('media-library-pick-a1');
    fireEvent.change(screen.getByTestId('media-library-search'), { target: { value: 'audit seo' } });
    expect(screen.queryByTestId('media-library-pick-a2')).toBeNull();
    fireEvent.click(screen.getByTestId('media-library-pick-a1'));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: 'a1' }));
  });
});

describe('Empty image block', () => {
  it('offers upload and library choices', () => {
    const onPick = vi.fn();
    render(
      <EditorBlock
        node={{ type: 'imageFigure', attrs: {} }}
        index={3}
        total={5}
        isActive={false}
        ctaTemplates={[]}
        isUploadingImage={false}
        onFocus={() => undefined}
        onUpdate={() => undefined}
        onMove={() => undefined}
        onDuplicate={() => undefined}
        onRemove={() => undefined}
        onUploadImage={() => undefined}
        onPickImageFromLibrary={onPick}
      />
    );
    expect(screen.getByTestId('image-block-upload-3')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('image-block-library-3'));
    expect(onPick).toHaveBeenCalledWith(3);
  });
});

describe('Serializer', () => {
  it('skips image blocks left empty instead of publishing <img src="">', async () => {
    const { serializeTiptapDocToHtml } = await import('../../src/utils/tiptapDocumentEngine');
    const html = serializeTiptapDocToHtml({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'Avant' }] },
        { type: 'imageFigure', attrs: { mediaId: '', src: '', alt: '' } },
        { type: 'imageFigure', attrs: { mediaId: 'm1', src: '/uploads/a.png', webpUrl: '/uploads/a.webp', alt: 'A' } }
      ]
    } as any);
    expect(html).not.toContain('src=""');
    expect(html.match(/<figure/g)).toHaveLength(1);
  });
});
