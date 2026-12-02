import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Clock, Download, MessageCircle } from 'lucide-react';
import { hasFinePointer, observeOnce, prefersReducedMotion, useIsoLayoutEffect } from './useGsapMotion';

export type CtaVisualStyle = 'MINT_HIGHLIGHT' | 'OBSIDIAN_EXECUTIVE' | 'MINIMAL_BORDER';

export interface ArticleCtaData {
  ctaType?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  destinationUrl?: string;
  visualStyle?: string;
  ctaTrackingId?: string;
}

interface ArticleCtaProps {
  cta: ArticleCtaData;
  lang?: 'fr' | 'en' | string;
  /** SPA navigation for internal destinations. Without it, links behave natively. */
  onNavigate?: (path: string) => void;
  /** Admin rendering: never navigates, not focusable, still animates. */
  preview?: boolean;
  size?: 'default' | 'compact';
  /** Bump to replay the entrance (admin preview). */
  replayKey?: number;
  testId?: string;
}

const STYLES: CtaVisualStyle[] = ['MINT_HIGHLIGHT', 'OBSIDIAN_EXECUTIVE', 'MINIMAL_BORDER'];

export const sanitizeCtaHref = (raw?: string) => {
  const url = String(raw || '/book-a-call/');
  return /^(https?:\/\/|\/|mailto:|tel:)/i.test(url) ? url : '#';
};

export const isExternalCtaHref = (url: string) =>
  /^(mailto:|tel:)/i.test(url) || (/^https?:\/\//i.test(url) && !/^https?:\/\/(www\.)?yassinechouraichi\.com/i.test(url));

const NOTE: Record<string, { fr: string; en: string }> = {
  BOOK_CALL: { fr: 'Échange de 30 min', en: '30-minute call' }
};

const ButtonIcon: React.FC<{ type: string }> = ({ type }) => {
  if (type === 'DOWNLOAD') return <Download className="cta-button-icon" aria-hidden="true" />;
  if (type === 'WHATSAPP') return <MessageCircle className="cta-button-icon" aria-hidden="true" />;
  return <ArrowRight className="cta-button-icon" aria-hidden="true" />;
};

/**
 * Conversion block shown inside articles. Same component in the public article, the CMS canvas
 * and the template manager, so the admin preview is the real thing, motion included.
 *
 * Motion: one authored moment. When the block first scrolls into view a mint light traces its
 * top edge, the copy settles, and the button arrow answers with a single nudge. On fine pointers
 * the button is magnetic and a soft light follows the cursor. Reduced motion: none of it.
 */
export const ArticleCta: React.FC<ArticleCtaProps> = ({ cta, lang = 'fr', onNavigate, preview, size = 'default', replayKey = 0, testId }) => {
  const rootRef = useRef<HTMLElement>(null);
  const isEn = lang === 'en';
  const type = String(cta.ctaType || 'CUSTOM');
  const style = STYLES.includes(cta.visualStyle as CtaVisualStyle) ? (cta.visualStyle as CtaVisualStyle) : 'MINT_HIGHLIGHT';
  const href = sanitizeCtaHref(cta.destinationUrl);
  const external = isExternalCtaHref(href);
  const note = NOTE[type]?.[isEn ? 'en' : 'fr'];
  const description = String(cta.description || '').trim();

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const trace = root.querySelector('.cta-trace');
      const copy = root.querySelectorAll('.cta-copy > *');
      const action = root.querySelector('.cta-action');
      const icon = root.querySelector('.cta-button-icon');

      const below = root.getBoundingClientRect().top > window.innerHeight * 0.92;
      const entrance = () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.fromTo(trace, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 1.1 }, 0)
          .to(trace, { opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.9)
          .fromTo(copy, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.07 }, 0.08)
          .fromTo(action, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.22)
          .fromTo(icon, { x: 0 }, { x: 5, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 }, 0.75);
      };

      if (below || preview) {
        // Hidden only once JS runs and only while off screen: without JS the block is plain and visible.
        if (below) gsap.set([...copy, action], { autoAlpha: 0, y: 14 });
        const stop = observeOnce(root, entrance);
        return () => stop();
      }
      return undefined;
    }, root);

    // Magnetic button + pointer light (fine pointers only).
    const cleanups: Array<() => void> = [];
    const button = root.querySelector<HTMLElement>('.cta-button');
    if (button && hasFinePointer()) {
      const xTo = gsap.quickTo(button, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(button, 'y', { duration: 0.5, ease: 'power3.out' });
      const onMove = (e: PointerEvent) => {
        const r = button.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(gsap.utils.clamp(-6, 6, dx * 0.18));
        yTo(gsap.utils.clamp(-4, 4, dy * 0.25));
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
      };
      const zone = root.querySelector<HTMLElement>('.cta-action') || button;
      zone.addEventListener('pointermove', onMove);
      zone.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        zone.removeEventListener('pointermove', onMove);
        zone.removeEventListener('pointerleave', onLeave);
      });

      let frame = 0;
      const onCardMove = (e: PointerEvent) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const r = root.getBoundingClientRect();
          root.style.setProperty('--cta-mx', `${e.clientX - r.left}px`);
          root.style.setProperty('--cta-my', `${e.clientY - r.top}px`);
        });
      };
      root.addEventListener('pointermove', onCardMove);
      cleanups.push(() => {
        root.removeEventListener('pointermove', onCardMove);
        if (frame) cancelAnimationFrame(frame);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [replayKey, preview, style]);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || external || !href.startsWith('/')) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <aside
      ref={rootRef}
      data-cms-block="cta"
      data-cta-type={type}
      data-cta-style={style}
      data-cta-id={cta.ctaTrackingId || undefined}
      data-size={size}
      data-testid={testId}
      className="cta-card"
    >
      <span className="cta-light" aria-hidden="true" />
      <span className="cta-trace" aria-hidden="true" />
      <div className="cta-inner">
        <div className="cta-copy">
          <h3 className="cta-title">{cta.title}</h3>
          {description && <p className="cta-description">{description}</p>}
        </div>
        <div className="cta-action">
          {preview ? (
            // Previews can sit inside a picker <button type="button">: no nested interactive element.
            <span className="cta-button">
              <span className="cta-button-label">{cta.buttonText}</span>
              <ButtonIcon type={type} />
            </span>
          ) : (
            <a href={href} onClick={onClick} className="cta-button" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <span className="cta-button-label">{cta.buttonText}</span>
              <ButtonIcon type={type} />
              {external && <span className="sr-only">{isEn ? '(opens in a new tab)' : '(nouvel onglet)'}</span>}
            </a>
          )}
          {note && (
            <span className="cta-note">
              <Clock aria-hidden="true" />
              {note}
            </span>
          )}
        </div>
      </div>
    </aside>
  );
};
