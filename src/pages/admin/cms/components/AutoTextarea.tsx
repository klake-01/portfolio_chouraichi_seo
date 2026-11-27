import React, { useLayoutEffect, useRef } from 'react';

export type AutoTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  minRows?: number;
};

const LINK_RE = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
const isInternal = (url: string) => url.startsWith('/') || /^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(url);

/**
 * Renders the same text as the textarea with links coloured. Only colour/background/decoration
 * change (never width), so the backdrop stays aligned glyph for glyph with the textarea above it.
 */
function renderHighlighted(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const internal = isInternal(m[2]);
    out.push(
      <span key={m.index} data-link-kind={internal ? 'internal' : 'external'}>
        <span className="text-[#B5B9B0]">[</span>
        <span
          className={`rounded-[3px] underline decoration-2 underline-offset-[3px] ${
            internal ? 'bg-[#E7F3DD] text-[#1F5A31] decoration-[#92CC64]' : 'bg-[#E8F0FE] text-[#1D4ED8] decoration-[#93B4F5]'
          }`}
        >
          {m[1]}
        </span>
        <span className="text-[#B5B9B0]">](</span>
        <span className={internal ? 'text-[#4E9A3A]' : 'text-[#5B7FD6]'}>{m[2]}</span>
        <span className="text-[#B5B9B0]">)</span>
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  // A trailing newline needs a glyph to keep the same height as the textarea.
  out.push('​');
  return out;
}

/**
 * Textarea that grows with its content (no inner scrollbar, no clipped text).
 * With `data-inline-links`, markdown links `[ancre](/url/)` are shown coloured in place.
 */
export const AutoTextarea = React.forwardRef<HTMLTextAreaElement, AutoTextareaProps>(
  ({ minRows = 1, value, className = '', onInput, style, ...rest }, forwardedRef) => {
    const innerRef = useRef<HTMLTextAreaElement | null>(null);
    const highlight = Boolean((rest as Record<string, unknown>)['data-inline-links']);

    const resize = () => {
      const el = innerRef.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };

    useLayoutEffect(resize, [value]);

    // Re-measure when the available width changes (panels toggled, window resized).
    useLayoutEffect(() => {
      const onResize = () => window.requestAnimationFrame(resize);
      window.addEventListener('resize', onResize);
      window.addEventListener('editor-layout-change', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('editor-layout-change', onResize);
      };
    }, []);

    const textarea = (
      <textarea
        {...rest}
        ref={(node) => {
          innerRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        rows={minRows}
        value={value}
        onInput={(e) => {
          resize();
          onInput?.(e);
        }}
        style={highlight ? { ...style, color: 'transparent', WebkitTextFillColor: 'transparent', caretColor: '#171916' } : style}
        className={`block w-full resize-none overflow-hidden bg-transparent ${highlight ? 'relative link-overlay-input' : ''} ${className}`}
      />
    );

    if (!highlight) return textarea;

    const text = String(value ?? '');
    return (
      // w-full + min-w-0 + flex-1: in a flex row (list items) the wrapper must fill the line, not shrink to its content.
      <div className="relative w-full min-w-0 flex-1">
        <div
          aria-hidden="true"
          data-testid="link-highlight-backdrop"
          className={`pointer-events-none absolute inset-0 block w-full whitespace-pre-wrap break-words ${className}`}
        >
          {renderHighlighted(text)}
        </div>
        {textarea}
      </div>
    );
  }
);
AutoTextarea.displayName = 'AutoTextarea';
