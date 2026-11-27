import React from 'react';
import { ArrowUp, ArrowDown, Copy, Trash2, Plus, X, UploadCloud, Loader2, GripVertical, Images } from 'lucide-react';
import { TiptapNode, CmsCtaTemplate } from '../types';
import { AutoTextarea } from './AutoTextarea';
import { CtaBlockEditor } from './CtaBlockEditor';
import { createCtaBlock } from '../../../../utils/tiptapDocumentEngine';
import { slugifyArticleTitle } from '../../../../utils/articleUtils';

type FaqItem = { question: string; answer: string };

export interface EditorBlockProps {
  node: TiptapNode;
  index: number;
  total: number;
  isActive: boolean;
  ctaTemplates: CmsCtaTemplate[];
  isUploadingImage: boolean;
  onFocus: (index: number) => void;
  onUpdate: (index: number, updater: (node: TiptapNode) => TiptapNode) => void;
  onMove: (index: number, delta: -1 | 1) => void;
  onDuplicate: (index: number) => void;
  onRemove: (index: number) => void;
  articleLanguage?: string;
  siteTargets?: Array<{ urlPath: string; title: string }>;
  /** Drag & drop (handled by the workspace). */
  dropEdge?: 'before' | 'after' | null;
  onDragStartBlock?: (index: number, e: React.DragEvent) => void;
  onDragOverBlock?: (index: number, edge: 'before' | 'after', e: React.DragEvent) => void;
  onDropOnBlock?: (e: React.DragEvent) => void;
  onDragEndBlock?: () => void;
  onUploadImage: (file: File, index: number) => void;
  /** Opens the media library to fill an empty image block. */
  onPickImageFromLibrary?: (index: number) => void;
}

export const BLOCK_LABEL = (node: TiptapNode): string => {
  switch (node.type) {
    case 'heading':
      return `Titre H${node.attrs?.level || 2}`;
    case 'paragraph':
      return 'Paragraphe';
    case 'bulletList':
      return 'Liste à puces';
    case 'orderedList':
      return 'Liste numérotée';
    case 'blockquote':
      return 'Citation';
    case 'callout':
      return 'Encadré';
    case 'keyTakeaways':
      return 'Points clés';
    case 'codeBlock':
      return 'Code';
    case 'table':
      return 'Tableau';
    case 'imageFigure':
      return 'Image';
    case 'ctaBlock':
      return 'Appel à l’action';
    case 'faqAccordionBlock':
      return 'FAQ';
    case 'horizontalRule':
      return 'Séparateur';
    default:
      return 'Bloc';
  }
};

const INPUT_GHOST =
  'w-full bg-transparent rounded-md px-0 py-0 text-[#171916] placeholder:text-[#B5B9B0] focus:outline-none';
const FIELD =
  'w-full h-9 px-2.5 bg-white border border-[#E8EAE5] rounded-lg text-sm text-[#171916] placeholder:text-[#9CA39B] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25';
const TOOL_BTN =
  'inline-flex items-center justify-center w-7 h-7 rounded-md text-[#72776E] hover:text-[#171916] hover:bg-[#EEF0EB] disabled:opacity-30 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]';
const SUB_BTN =
  'inline-flex items-center gap-1 h-8 px-2 rounded-md text-xs font-medium text-[#276A3C] hover:bg-[#EBF6E4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]';

const listItemNode = (text: string): TiptapNode => ({
  type: 'listItem',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
});
const listItemText = (li: TiptapNode) => li.content?.[0]?.content?.[0]?.text || '';

/** Editable list body shared by bullet / ordered lists and key takeaways. */
const ListEditor: React.FC<{
  node: TiptapNode;
  ordered: boolean;
  index: number;
  onUpdate: EditorBlockProps['onUpdate'];
}> = ({ node, ordered, index, onUpdate }) => {
  const items = node.content || [];
  const setItems = (next: TiptapNode[]) => onUpdate(index, (prev) => ({ ...prev, content: next }));

  return (
    <div className="space-y-1">
      {items.map((li, liIdx) => (
        <div key={liIdx} className="group/item flex items-start gap-2.5">
          <span className="w-5 shrink-0 pt-[3px] text-right text-sm text-[#72776E] tabular-nums select-none">
            {ordered ? `${liIdx + 1}.` : '•'}
          </span>
          <AutoTextarea
            data-testid={`editor-list-item-${index}-${liIdx}`}
            data-inline-links="true"
            value={listItemText(li)}
            onChange={(e) => {
              const next = [...items];
              next[liIdx] = listItemNode(e.target.value);
              setItems(next);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const next = [...items];
                next.splice(liIdx + 1, 0, listItemNode(''));
                setItems(next);
                window.setTimeout(() => {
                  (document.querySelector(`[data-testid="editor-list-item-${index}-${liIdx + 1}"]`) as HTMLTextAreaElement | null)?.focus();
                }, 0);
              } else if (e.key === 'Backspace' && !listItemText(li) && items.length > 1) {
                e.preventDefault();
                setItems(items.filter((_, i) => i !== liIdx));
                window.setTimeout(() => {
                  (document.querySelector(`[data-testid="editor-list-item-${index}-${Math.max(0, liIdx - 1)}"]`) as HTMLTextAreaElement | null)?.focus();
                }, 0);
              }
            }}
            placeholder="Élément de liste"
            className={`${INPUT_GHOST} text-base leading-relaxed`}
          />
          {items.length > 1 && (
            <button
              type="button"
              aria-label="Retirer l’élément"
              onClick={() => setItems(items.filter((_, i) => i !== liIdx))}
              className={`${TOOL_BTN} opacity-0 group-hover/item:opacity-100 focus:opacity-100`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ))}
      <button type="button" onClick={() => setItems([...items, listItemNode('')])} className={`${SUB_BTN} ml-7`}>
        <Plus className="w-3.5 h-3.5" /> Ajouter un élément
      </button>
    </div>
  );
};

export const EditorBlock: React.FC<EditorBlockProps> = ({
  node,
  index,
  total,
  isActive,
  ctaTemplates,
  isUploadingImage,
  onFocus,
  onUpdate,
  onMove,
  onDuplicate,
  onRemove,
  onUploadImage,
  onPickImageFromLibrary,
  articleLanguage,
  siteTargets,
  dropEdge = null,
  onDragStartBlock,
  onDragOverBlock,
  onDropOnBlock,
  onDragEndBlock
}) => {
  const text = node.content?.[0]?.text || '';
  const setText = (val: string) => onUpdate(index, (prev) => ({ ...prev, content: [{ type: 'text', text: val }] }));
  const setAttr = (key: string, val: unknown) =>
    onUpdate(index, (prev) => ({ ...prev, attrs: { ...(prev.attrs || {}), [key]: val } }));

  const renderBody = () => {
    switch (node.type) {
      case 'heading': {
        const level = Number(node.attrs?.level || 2);
        const size = level === 2 ? 'text-2xl font-semibold' : level === 3 ? 'text-xl font-semibold' : 'text-lg font-semibold';
        return (
          <AutoTextarea
            data-testid={`editor-heading-input-${index}`}
            value={text}
            onChange={(e) => {
              const val = e.target.value.replace(/\n/g, ' ');
              onUpdate(index, (prev) => ({
                ...prev,
                attrs: { ...prev.attrs, id: slugifyArticleTitle(val || `section-${index + 1}`) },
                content: [{ type: 'text', text: val }]
              }));
            }}
            placeholder={`Titre H${level}`}
            className={`${INPUT_GHOST} ${size} font-display tracking-tight leading-snug`}
          />
        );
      }
      case 'paragraph':
        return (
          <AutoTextarea
            data-testid={`editor-paragraph-input-${index}`}
            data-inline-links="true"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Écrivez… Sélectionnez un passage pour le lier (Ctrl K)"
            className={`${INPUT_GHOST} text-base leading-relaxed text-[#2E332D]`}
          />
        );
      case 'blockquote':
        return (
          <div className="border-l border-[#92CC64] pl-4">
            <AutoTextarea
              data-testid={`editor-paragraph-input-${index}`}
              data-inline-links="true"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Citation"
              className={`${INPUT_GHOST} text-lg italic leading-relaxed text-[#383D36]`}
            />
          </div>
        );
      case 'callout': {
        const tone = (node.attrs?.tone as string) || 'info';
        const toneClass =
          tone === 'warning' ? 'bg-amber-50 border-amber-200' : tone === 'tip' ? 'bg-[#F4FAF0] border-[#C8E5B4]' : 'bg-[#F4F5F1] border-[#E8EAE5]';
        return (
          <div className={`rounded-xl border p-4 space-y-2 ${toneClass}`}>
            <div className="flex flex-wrap items-center gap-1">
              {[
                ['info', 'Note'],
                ['tip', 'Conseil'],
                ['warning', 'Attention']
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAttr('tone', value)}
                  aria-pressed={tone === value}
                  className={`h-7 px-2.5 rounded-md text-xs font-medium cursor-pointer ${
                    tone === value ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)]' : 'text-[#525650] hover:text-[#171916]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={String(node.attrs?.title || '')}
              onChange={(e) => setAttr('title', e.target.value)}
              placeholder="Titre de l’encadré (optionnel)"
              className={`${INPUT_GHOST} text-sm font-semibold`}
            />
            <AutoTextarea
              data-inline-links="true"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Contenu de l’encadré"
              className={`${INPUT_GHOST} text-[15px] leading-relaxed`}
            />
          </div>
        );
      }
      case 'keyTakeaways':
        return (
          <div className="rounded-xl border border-[#C8E5B4] bg-[#F4FAF0] p-4 space-y-2">
            <input
              type="text"
              value={String(node.attrs?.title || '')}
              onChange={(e) => setAttr('title', e.target.value)}
              placeholder="Points clés à retenir"
              className={`${INPUT_GHOST} text-sm font-semibold`}
            />
            <ListEditor node={node} ordered={false} index={index} onUpdate={onUpdate} />
          </div>
        );
      case 'bulletList':
      case 'orderedList':
        return (
          <div className="space-y-2">
            <ListEditor node={node} ordered={node.type === 'orderedList'} index={index} onUpdate={onUpdate} />
            <button
              type="button"
              onClick={() => onUpdate(index, (prev) => ({ ...prev, type: prev.type === 'orderedList' ? 'bulletList' : 'orderedList' }))}
              className={`${SUB_BTN} ml-7 text-[#525650] hover:text-[#171916] hover:bg-[#F1F2EE]`}
            >
              {node.type === 'orderedList' ? 'Passer en liste à puces' : 'Passer en liste numérotée'}
            </button>
          </div>
        );
      case 'codeBlock':
        return (
          <div className="rounded-xl bg-[#171916] p-4 space-y-2">
            <input
              type="text"
              value={String(node.attrs?.language || '')}
              onChange={(e) => setAttr('language', e.target.value.replace(/[^a-z0-9+#-]/gi, '').toLowerCase())}
              placeholder="langage (html, js, json…)"
              className="w-40 bg-transparent text-xs text-[#9CA39B] placeholder:text-[#525650] focus:outline-none font-mono"
            />
            <AutoTextarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="// votre code"
              spellCheck={false}
              className="w-full bg-transparent text-[13px] leading-relaxed text-[#E8EAE5] placeholder:text-[#525650] focus:outline-none font-mono"
            />
          </div>
        );
      case 'horizontalRule':
        return <hr className="my-3 border-0 h-px bg-[#E8EAE5]" />;
      case 'table': {
        const headers = (node.attrs?.headers as string[]) || [];
        const rows = (node.attrs?.rows as string[][]) || [];
        const setTable = (h: string[], r: string[][]) =>
          onUpdate(index, (p) => ({ ...p, attrs: { ...p.attrs, headers: h, rows: r } }));
        return (
          <div className="space-y-2">
            <div className="overflow-x-auto rounded-xl border border-[#E8EAE5]">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F5F1]">
                  <tr>
                    {headers.map((h, hIdx) => (
                      <th key={hIdx} className="p-0 border-b border-[#E8EAE5] min-w-[120px]">
                        <input
                          type="text"
                          value={h}
                          onChange={(e) => {
                            const next = [...headers];
                            next[hIdx] = e.target.value;
                            setTable(next, rows);
                          }}
                          aria-label={`En-tête ${hIdx + 1}`}
                          className="w-full px-3 py-2 bg-transparent font-semibold text-left focus:outline-none focus:bg-white"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className="group/row border-t border-[#EEF0EB]">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-0">
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => {
                              const next = rows.map((r) => [...r]);
                              next[rIdx][cIdx] = e.target.value;
                              setTable(headers, next);
                            }}
                            aria-label={`Ligne ${rIdx + 1}, colonne ${cIdx + 1}`}
                            className="w-full px-3 py-2 bg-transparent focus:outline-none focus:bg-[#FAFAF8]"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-1">
              <button type="button" className={SUB_BTN} onClick={() => setTable(headers, [...rows, headers.map(() => '')])}>
                <Plus className="w-3.5 h-3.5" /> Ligne
              </button>
              <button
                type="button"
                className={SUB_BTN}
                onClick={() => setTable([...headers, `Colonne ${headers.length + 1}`], rows.map((r) => [...r, '']))}
              >
                <Plus className="w-3.5 h-3.5" /> Colonne
              </button>
              {rows.length > 1 && (
                <button type="button" className={`${SUB_BTN} text-[#525650] hover:bg-[#F1F2EE]`} onClick={() => setTable(headers, rows.slice(0, -1))}>
                  Retirer la dernière ligne
                </button>
              )}
              {headers.length > 1 && (
                <button
                  type="button"
                  className={`${SUB_BTN} text-[#525650] hover:bg-[#F1F2EE]`}
                  onClick={() => setTable(headers.slice(0, -1), rows.map((r) => r.slice(0, -1)))}
                >
                  Retirer la dernière colonne
                </button>
              )}
            </div>
          </div>
        );
      }
      case 'imageFigure':
        return node.attrs?.src ? (
          <figure className="space-y-2">
            <div className="rounded-xl overflow-hidden border border-[#E8EAE5] bg-[#FAFAF8] flex justify-center">
              <img
                src={String(node.attrs.webpUrl || node.attrs.src)}
                alt={String(node.attrs.alt || '')}
                className="max-h-80 w-auto object-contain"
              />
            </div>
            <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2">
              <input
                type="text"
                value={String(node.attrs.alt || '')}
                onChange={(e) => setAttr('alt', e.target.value)}
                placeholder="Texte alternatif (obligatoire pour le SEO)"
                aria-label="Texte alternatif"
                className={`${FIELD} ${!node.attrs.alt ? 'border-amber-300' : ''}`}
              />
              <input
                type="text"
                value={String(node.attrs.caption || '')}
                onChange={(e) => setAttr('caption', e.target.value)}
                placeholder="Légende (optionnelle)"
                aria-label="Légende"
                className={FIELD}
              />
            </div>
          </figure>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2" data-testid={`image-block-empty-${index}`}>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) onUploadImage(f, index);
              }}
              className="flex flex-col items-center justify-center gap-1.5 py-8 px-4 rounded-xl border border-dashed border-[#D5D8D0] bg-[#FAFAF8] text-center text-sm text-[#525650] cursor-pointer hover:border-[#92CC64] hover:bg-[#F4FAF0] transition-colors focus-within:ring-2 focus-within:ring-[#92CC64]"
            >
              {isUploadingImage ? <Loader2 className="w-5 h-5 animate-spin text-[#276A3C]" /> : <UploadCloud className="w-5 h-5 text-[#276A3C]" />}
              <span className="font-medium text-[#171916]">{isUploadingImage ? 'Optimisation WebP/AVIF…' : 'Importer une image'}</span>
              <span className="text-xs text-[#72776E]">Glisser-déposer ou cliquer · PNG, JPEG, WebP, AVIF, SVG · 10 Mo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
                className="sr-only"
                data-testid={`image-block-upload-${index}`}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadImage(f, index);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => onPickImageFromLibrary?.(index)}
              disabled={!onPickImageFromLibrary}
              className="flex flex-col items-center justify-center gap-1.5 py-8 px-4 rounded-xl border border-dashed border-[#D5D8D0] bg-[#FAFAF8] text-center text-sm text-[#525650] cursor-pointer hover:border-[#92CC64] hover:bg-[#F4FAF0] transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
              data-testid={`image-block-library-${index}`}
            >
              <Images className="w-5 h-5 text-[#276A3C]" aria-hidden="true" />
              <span className="font-medium text-[#171916]">Choisir dans la bibliothèque</span>
              <span className="text-xs text-[#72776E]">Images déjà importées, avec recherche</span>
            </button>
          </div>
        );
      case 'ctaBlock':
        return (
          <CtaBlockEditor
            node={node}
            index={index}
            onUpdate={onUpdate}
            ctaTemplates={ctaTemplates}
            articleLanguage={articleLanguage}
            siteTargets={siteTargets}
          />
        );
      case 'faqAccordionBlock': {
        const items = (node.attrs?.items as FaqItem[]) || [];
        const setItems = (next: FaqItem[]) => setAttr('items', next);
        return (
          <div className="rounded-xl border border-[#E8EAE5] divide-y divide-[#EEF0EB]">
            {items.map((item, qIdx) => (
              <div key={qIdx} className="group/faq p-4 space-y-1.5">
                <div className="flex items-start gap-2">
                  <AutoTextarea
                    value={item.question}
                    onChange={(e) => {
                      const next = [...items];
                      next[qIdx] = { ...next[qIdx], question: e.target.value.replace(/\n/g, ' ') };
                      setItems(next);
                    }}
                    placeholder="Question posée par les internautes"
                    className={`${INPUT_GHOST} text-[15px] font-semibold`}
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      aria-label="Retirer la question"
                      onClick={() => setItems(items.filter((_, i) => i !== qIdx))}
                      className={`${TOOL_BTN} opacity-0 group-hover/faq:opacity-100 focus:opacity-100`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <AutoTextarea
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...items];
                    next[qIdx] = { ...next[qIdx], answer: e.target.value };
                    setItems(next);
                  }}
                  placeholder="Réponse directe de 40 à 60 mots"
                  className={`${INPUT_GHOST} text-[15px] leading-relaxed text-[#525650]`}
                />
              </div>
            ))}
            <div className="px-3 py-2">
              <button type="button" className={SUB_BTN} onClick={() => setItems([...items, { question: '', answer: '' }])}>
                <Plus className="w-3.5 h-3.5" /> Ajouter une question
              </button>
            </div>
          </div>
        );
      }
      default:
        return <p className="text-sm text-[#72776E]">Bloc non pris en charge ({node.type}).</p>;
    }
  };

  return (
    <div
      id={`editor-block-${index}`}
      data-testid={`editor-block-${index}`}
      data-block-type={node.type}
      onFocusCapture={() => onFocus(index)}
      onDragOver={(e) => {
        if (!onDragOverBlock) return;
        const r = e.currentTarget.getBoundingClientRect();
        onDragOverBlock(index, e.clientY < r.top + r.height / 2 ? 'before' : 'after', e);
      }}
      onDrop={(e) => onDropOnBlock?.(e)}
      className={`group relative -mx-3 px-3 py-2 rounded-xl transition-colors ${
        isActive ? 'bg-[#FAFAF8]' : 'hover:bg-[#FCFCFB]'
      }`}
    >
      {dropEdge && (
        <div
          aria-hidden="true"
          data-testid={`drop-indicator-${index}-${dropEdge}`}
          className={`pointer-events-none absolute inset-x-1 z-20 h-0.5 rounded-full bg-[#4E9A3A] ${dropEdge === 'before' ? '-top-[7px]' : '-bottom-[7px]'}`}
        >
          <span className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full bg-[#4E9A3A]" />
        </div>
      )}
      {/* Block toolbar: visible on hover / focus */}
      <div
        className={`absolute -top-3.5 right-2 z-10 flex items-center gap-0.5 pl-2 pr-1 h-8 rounded-lg bg-white border border-[#E8EAE5] shadow-[0_4px_12px_-4px_rgba(23,25,22,0.12)] transition-opacity ${
          isActive ? 'opacity-100' : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto'
        }`}
      >
        {onDragStartBlock && (
          <span
            role="button"
            tabIndex={-1}
            draggable
            onDragStart={(e) => onDragStartBlock(index, e)}
            onDragEnd={() => onDragEndBlock?.()}
            aria-label={node.type === 'heading' ? 'Glisser pour déplacer la section' : 'Glisser pour déplacer le bloc'}
            title={node.type === 'heading' ? 'Glisser pour déplacer toute la section' : 'Glisser pour déplacer'}
            data-testid={`editor-block-drag-${index}`}
            className="-ml-1 flex h-6 w-5 cursor-grab items-center justify-center rounded text-[#9A9E96] hover:bg-[#F1F2EE] hover:text-[#171916] active:cursor-grabbing"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
        )}
        <span className="text-[11px] font-medium text-[#72776E] pr-1.5">{BLOCK_LABEL(node)}</span>
        {node.type === 'heading' && (
          <div className="flex items-center mr-1 border-l border-[#E8EAE5] pl-1">
            {[2, 3, 4].map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-label={`Passer en H${lvl}`}
                aria-pressed={Number(node.attrs?.level || 2) === lvl}
                onClick={() => setAttr('level', lvl)}
                className={`h-6 px-1.5 rounded text-[11px] font-semibold cursor-pointer ${
                  Number(node.attrs?.level || 2) === lvl ? 'bg-[#EBF6E4] text-[#276A3C]' : 'text-[#72776E] hover:text-[#171916]'
                }`}
              >
                H{lvl}
              </button>
            ))}
          </div>
        )}
        <button type="button" aria-label="Monter le bloc" title="Monter" disabled={index === 0} onClick={() => onMove(index, -1)} className={TOOL_BTN}>
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button type="button" aria-label="Descendre le bloc" title="Descendre" disabled={index === total - 1} onClick={() => onMove(index, 1)} className={TOOL_BTN}>
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button type="button" aria-label="Dupliquer le bloc" title="Dupliquer" onClick={() => onDuplicate(index)} className={TOOL_BTN}>
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          aria-label="Supprimer le bloc"
          title="Supprimer"
          data-testid={`editor-block-delete-${index}`}
          onClick={() => onRemove(index)}
          className={`${TOOL_BTN} hover:text-red-700 hover:bg-red-50`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {renderBody()}
    </div>
  );
};
