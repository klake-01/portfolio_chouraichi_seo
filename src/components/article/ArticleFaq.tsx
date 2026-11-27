import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { gsap } from 'gsap';
import { prefersReducedMotion, useIsoLayoutEffect } from './useGsapMotion';

export interface FaqItem {
  question: string;
  answer: string;
}

interface ArticleFaqProps {
  items: FaqItem[];
  lang?: 'fr' | 'en' | string;
  /** Prefix for item ids, so deep links (#faq-…) stay unique if a page ever has two FAQs. */
  idPrefix?: string;
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56) || 'question';

/**
 * Article FAQ. Radix Accordion gives the semantics (h3 > button, aria-expanded, arrow-key
 * navigation between questions); GSAP gives the height and answer motion.
 *
 * Answers stay in the DOM: a closed answer is `hidden="until-found"`, so browser find-in-page
 * still reaches it and opens the question (beforematch).
 */
export const ArticleFaq: React.FC<ArticleFaqProps> = ({ items, lang = 'fr', idPrefix = 'faq' }) => {
  const isEn = lang === 'en';
  const listRef = useRef<HTMLDivElement>(null);
  const previous = useRef<Set<string>>(new Set());
  const mounted = useRef(false);

  const entries = useMemo(() => {
    const used = new Set<string>();
    return items
      .filter((i) => i.question?.trim())
      .map((item) => {
        let id = `${idPrefix}-${slug(item.question)}`;
        for (let n = 2; used.has(id); n++) id = `${idPrefix}-${slug(item.question)}-${n}`;
        used.add(id);
        return { ...item, id };
      });
  }, [items, idPrefix]);

  const [open, setOpen] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    const hash = decodeURIComponent(window.location.hash.slice(1));
    return entries.some((e) => e.id === hash) ? [hash] : [];
  });

  // Open / close motion. Runs on every change of the open set and animates only what changed.
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const now = new Set(open);
    const reduce = prefersReducedMotion() || !mounted.current;

    list.querySelectorAll<HTMLElement>('.faq-content').forEach((panel) => {
      const id = panel.dataset.faqId || '';
      const isOpen = now.has(id);
      const wasOpen = previous.current.has(id);
      const answer = panel.firstElementChild;
      if (mounted.current && isOpen === wasOpen) return;

      gsap.killTweensOf([panel, answer]);
      if (isOpen) {
        panel.removeAttribute('hidden');
        if (reduce) {
          gsap.set(panel, { height: 'auto' });
          gsap.set(answer, { clearProps: 'all' });
          return;
        }
        gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: 0.55, ease: 'expo.out' });
        gsap.fromTo(answer, { y: -6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out', delay: 0.06 });
      } else {
        const close = () => panel.setAttribute('hidden', 'until-found');
        if (reduce) {
          gsap.set(panel, { height: 0 });
          close();
          return;
        }
        gsap.to(answer, { autoAlpha: 0, duration: 0.18, ease: 'power1.out' });
        gsap.to(panel, { height: 0, duration: 0.36, ease: 'power3.inOut', onComplete: close });
      }
    });

    previous.current = now;
    mounted.current = true;
  }, [open]);

  // Find-in-page hit inside a closed answer: open that question.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const onMatch = (e: Event) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('.faq-content')?.dataset.faqId;
      if (id) setOpen((prev) => (prev.includes(id) ? prev : [...prev, id]));
    };
    list.addEventListener('beforematch', onMatch);
    return () => list.removeEventListener('beforematch', onMatch);
  }, []);

  // Deep link arrives after mount (TOC, shared URL): open and bring it into view.
  useEffect(() => {
    const onHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (entries.some((e) => e.id === hash)) setOpen((prev) => (prev.includes(hash) ? prev : [...prev, hash]));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [entries]);

  if (!entries.length) return null;
  const allOpen = open.length === entries.length;

  return (
    <section data-cms-block="faq" className="faq" aria-label={isEn ? 'Frequently asked questions' : 'Questions fréquentes'}>
      <div className="faq-toolbar">
        <p className="faq-count">
          {entries.length} question{entries.length > 1 ? 's' : ''}
        </p>
        <button type="button" className="faq-toggle-all" onClick={() => setOpen(allOpen ? [] : entries.map((e) => e.id))} aria-pressed={allOpen}>
          {allOpen ? (isEn ? 'Collapse all' : 'Tout replier') : isEn ? 'Expand all' : 'Tout déplier'}
        </button>
      </div>
      <Accordion.Root type="multiple" value={open} onValueChange={setOpen} className="faq-list" ref={listRef}>
        {entries.map((entry) => (
          <Accordion.Item key={entry.id} value={entry.id} className="faq-item" id={entry.id}>
            <Accordion.Header className="faq-heading">
              <Accordion.Trigger className="faq-trigger">
                <span className="faq-question">{entry.question}</span>
                <span className="faq-icon" aria-hidden="true">
                  <span />
                  <span />
                </span>
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content forceMount className="faq-content" data-faq-id={entry.id}>
              <div className="faq-answer">
                {entry.answer
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
};
