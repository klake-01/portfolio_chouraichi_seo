import React from 'react';
import {
  AlertTriangle,
  Heading2,
  Heading3,
  Heading4,
  AlignLeft,
  List,
  ListOrdered,
  Quote,
  Table2,
  Image as ImageIcon,
  Megaphone,
  HelpCircle,
  Info,
  ListChecks,
  Code2,
  Minus,
  GripVertical
} from 'lucide-react';
import { HeadingOutlineItem, HierarchyValidationIssue } from '../types';

export type InsertableBlockType =
  | 'h2'
  | 'h3'
  | 'h4'
  | 'paragraph'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'callout'
  | 'keyTakeaways'
  | 'codeBlock'
  | 'table'
  | 'imageFigure'
  | 'ctaBlock'
  | 'faqAccordionBlock'
  | 'divider';

export interface ArticleEditorOutlineProps {
  articleTitle: string;
  outline: HeadingOutlineItem[];
  hierarchyIssues: HierarchyValidationIssue[];
  wordCount: number;
  readingTimeMinutes: number;
  onSelectHeading: (blockIndex: number) => void;
  onInsertBlock: (blockType: InsertableBlockType) => void;
  /** Label of the block new content will be inserted after (null = end of article). */
  insertionHint?: string | null;
  /** Drag & drop: sections from the plan, new blocks from the palette. */
  onDragStartSection?: (blockIndex: number, e: React.DragEvent) => void;
  onDragStartNew?: (blockType: InsertableBlockType, label: string, e: React.DragEvent) => void;
  onDragOverHeading?: (blockIndex: number, edge: 'before' | 'after', e: React.DragEvent) => void;
  onDropOnOutline?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  outlineDrop?: { blockIndex: number; edge: 'before' | 'after' } | null;
}

const PALETTE: Array<{
  group: string;
  items: Array<{ type: InsertableBlockType; label: string; icon: React.ComponentType<{ className?: string }>; testId: string; hint: string }>;
}> = [
  {
    group: 'Structure',
    items: [
      { type: 'h2', label: 'Section H2', icon: Heading2, testId: 'insert-h2-btn', hint: 'Nouvelle partie principale' },
      { type: 'h3', label: 'Sous-titre H3', icon: Heading3, testId: 'insert-h3-btn', hint: 'Sous-partie d’une section' },
      { type: 'h4', label: 'Intertitre H4', icon: Heading4, testId: 'insert-h4-btn', hint: 'Détail dans une sous-partie' }
    ]
  },
  {
    group: 'Texte',
    items: [
      { type: 'paragraph', label: 'Paragraphe', icon: AlignLeft, testId: 'insert-paragraph-btn', hint: 'Texte courant, markdown inline' },
      { type: 'bulletList', label: 'Liste à puces', icon: List, testId: 'insert-list-btn', hint: 'Éléments sans ordre' },
      { type: 'orderedList', label: 'Liste numérotée', icon: ListOrdered, testId: 'insert-ordered-list-btn', hint: 'Étapes ordonnées' },
      { type: 'blockquote', label: 'Citation', icon: Quote, testId: 'insert-quote-btn', hint: 'Citation ou phrase forte' },
      { type: 'callout', label: 'Encadré', icon: Info, testId: 'insert-callout-btn', hint: 'Note, conseil ou avertissement' },
      { type: 'keyTakeaways', label: 'Points clés', icon: ListChecks, testId: 'insert-takeaways-btn', hint: 'Résumé à retenir' },
      { type: 'codeBlock', label: 'Code', icon: Code2, testId: 'insert-code-btn', hint: 'Extrait technique' }
    ]
  },
  {
    group: 'Médias et conversion',
    items: [
      { type: 'imageFigure', label: 'Image', icon: ImageIcon, testId: 'insert-image-btn', hint: 'Figure WebP/AVIF avec alt' },
      { type: 'table', label: 'Tableau', icon: Table2, testId: 'insert-table-btn', hint: 'Comparatif en colonnes' },
      { type: 'faqAccordionBlock', label: 'FAQ', icon: HelpCircle, testId: 'insert-faq-btn', hint: 'Questions + schéma FAQPage' },
      { type: 'ctaBlock', label: 'Appel à l’action', icon: Megaphone, testId: 'insert-cta-btn', hint: 'Bloc de conversion' },
      { type: 'divider', label: 'Séparateur', icon: Minus, testId: 'insert-divider-btn', hint: 'Pause visuelle' }
    ]
  }
];

export const ArticleEditorOutline: React.FC<ArticleEditorOutlineProps> = ({
  articleTitle,
  outline,
  hierarchyIssues,
  wordCount,
  readingTimeMinutes,
  onSelectHeading,
  onInsertBlock,
  insertionHint,
  onDragStartSection,
  onDragStartNew,
  onDragOverHeading,
  onDropOnOutline,
  onDragEnd,
  outlineDrop
}) => {
  return (
    <div data-testid="article-editor-outline" className="flex flex-col gap-6 p-4">
      {/* Plan */}
      <section aria-labelledby="outline-heading">
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <h3 id="outline-heading" className="text-sm font-semibold text-[#171916]">
            Plan
          </h3>
          <span className="text-xs text-[#72776E] tabular-nums">
            {wordCount} mots · ~{readingTimeMinutes} min
          </span>
        </div>

        <nav className="space-y-0.5 max-h-72 overflow-y-auto -mx-1 px-1" aria-label="Plan de l'article">
          <p className="px-2 py-1.5 text-[13px] font-medium text-[#171916] truncate" title={articleTitle}>
            {articleTitle || 'Titre de l’article'}
          </p>
          {outline.length === 0 ? (
            <p className="px-2 py-1.5 text-xs text-[#72776E]">Ajoutez une section H2 pour structurer l’article.</p>
          ) : (
            outline.map((item) => {
              const hasIssue = hierarchyIssues.some((issue) => issue.blockIndex === item.blockIndex);
              const indent = item.level === 2 ? 'pl-2' : item.level === 3 ? 'pl-5' : 'pl-8';
              const edge = outlineDrop?.blockIndex === item.blockIndex ? outlineDrop.edge : null;
              return (
                <div
                  key={`${item.blockIndex}-${item.id}`}
                  className="relative"
                  onDragOver={(e) => {
                    if (!onDragOverHeading) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    onDragOverHeading(item.blockIndex, e.clientY < r.top + r.height / 2 ? 'before' : 'after', e);
                  }}
                  onDrop={(e) => onDropOnOutline?.(e)}
                >
                  {edge && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-1 z-10 h-0.5 rounded-full bg-[#4E9A3A] ${edge === 'before' ? '-top-px' : '-bottom-px'}`}
                    />
                  )}
                  <button
                    type="button"
                    draggable={Boolean(onDragStartSection)}
                    onDragStart={(e) => onDragStartSection?.(item.blockIndex, e)}
                    onDragEnd={() => onDragEnd?.()}
                    onClick={() => onSelectHeading(item.blockIndex)}
                    title="Cliquer pour aller à la section · glisser pour la déplacer"
                    data-testid={`outline-item-${item.blockIndex}`}
                    className={`group/ol w-full flex items-center gap-2 ${indent} pr-2 py-1.5 rounded-md text-left text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                      hasIssue ? 'text-amber-800 bg-amber-50' : 'text-[#525650] hover:bg-[#F4F5F1] hover:text-[#171916]'
                    }`}
                  >
                    <span className="shrink-0 w-6 text-[10px] font-semibold text-[#9CA39B]">H{item.level}</span>
                    <span className="truncate flex-1">{item.text || '(sans titre)'}</span>
                    {onDragStartSection && <GripVertical aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#B5B9B0] opacity-0 group-hover/ol:opacity-100" />}
                  </button>
                </div>
              );
            })
          )}
        </nav>

        {hierarchyIssues.length > 0 && (
          <div
            data-testid="outline-hierarchy-warning"
            role="alert"
            className="mt-3 px-3 py-2.5 rounded-lg bg-amber-50 text-xs text-amber-900"
          >
            <p className="flex items-center gap-1.5 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Hiérarchie Hn à corriger ({hierarchyIssues.length})
            </p>
            <ul className="mt-1 space-y-0.5 text-amber-800">
              {hierarchyIssues.map((issue) => (
                <li key={`${issue.blockIndex}-${issue.level}`}>{issue.message}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Block palette */}
      <section aria-labelledby="palette-heading" className="pt-5 border-t border-[#E8EAE5]">
        <h3 id="palette-heading" className="text-sm font-semibold text-[#171916]">
          Ajouter un bloc
        </h3>
        <p className="text-xs text-[#72776E] mt-0.5 mb-3 truncate" data-testid="insertion-hint">
          {insertionHint ? `Clic : après ${insertionHint} · ou glissez dans l’article` : 'Clic : à la fin · ou glissez dans l’article'}
        </p>

        <div className="space-y-4">
          {PALETTE.map((group) => (
            <div key={group.group}>
              <p className="text-[11px] font-medium text-[#9CA39B] mb-1">{group.group}</p>
              <div className="grid grid-cols-2 gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      data-testid={item.testId}
                      title={item.hint}
                      onClick={() => onInsertBlock(item.type)}
                      draggable={Boolean(onDragStartNew)}
                      onDragStart={(e) => onDragStartNew?.(item.type, item.label, e)}
                      onDragEnd={() => onDragEnd?.()}
                      className="flex items-center gap-2 h-9 px-2 rounded-lg text-left text-[13px] text-[#171916] transition-colors cursor-pointer hover:bg-[#F4F5F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#525650]" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
