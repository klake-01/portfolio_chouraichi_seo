/**
 * Drag & drop payloads shared by the canvas blocks, the outline and the block palette.
 * HTML5 dataTransfer content is not readable during dragover, so the payload lives here.
 */
import type { TiptapNode } from '../types';
import type { InsertableBlockType } from './ArticleEditorOutline';

export type DragPayload =
  | { kind: 'range'; from: number; to: number; label: string } // move doc.content[from, to)
  | { kind: 'new'; blockType: InsertableBlockType; label: string }; // insert a new block

export const DND_MIME = 'application/x-cms-editor-block';

let current: DragPayload | null = null;

export const setDragPayload = (p: DragPayload | null) => {
  current = p;
};
export const getDragPayload = () => current;

export function startDrag(e: React.DragEvent, payload: DragPayload, preview?: HTMLElement | null) {
  setDragPayload(payload);
  e.dataTransfer.effectAllowed = payload.kind === 'new' ? 'copy' : 'move';
  // Firefox needs data to start a drag.
  e.dataTransfer.setData(DND_MIME, payload.label);
  e.dataTransfer.setData('text/plain', payload.label);
  if (preview) e.dataTransfer.setDragImage(preview, 24, 16);
}

export const isEditorDrag = (e: React.DragEvent) => Boolean(current) || Array.from(e.dataTransfer.types).includes(DND_MIME);

/** A heading's section: the heading and every block until the next heading of the same or a higher level. */
export function sectionRange(content: TiptapNode[], headingIndex: number): { from: number; to: number } {
  const node = content[headingIndex];
  if (!node || node.type !== 'heading') return { from: headingIndex, to: headingIndex + 1 };
  const level = Number(node.attrs?.level || 2);
  let to = headingIndex + 1;
  while (to < content.length) {
    const n = content[to];
    if (n.type === 'heading' && Number(n.attrs?.level || 2) <= level) break;
    to++;
  }
  return { from: headingIndex, to };
}

/**
 * Moves content[from, to) so that it lands before the block currently at `insertBefore`.
 * Returns null when the drop does not change anything (inside or at the edges of the range).
 */
export function moveRange<T>(content: T[], from: number, to: number, insertBefore: number): { next: T[]; newStart: number } | null {
  if (insertBefore >= from && insertBefore <= to) return null;
  const items = content.slice(from, to);
  const rest = [...content.slice(0, from), ...content.slice(to)];
  const target = insertBefore > to ? insertBefore - (to - from) : insertBefore;
  return { next: [...rest.slice(0, target), ...items, ...rest.slice(target)], newStart: target };
}
