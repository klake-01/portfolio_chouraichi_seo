import React from 'react';
import { ArticleCta } from '../../../../components/article/ArticleCta';

export const CTA_STYLES: Array<{ id: string; label: string; hint: string; swatch: string }> = [
  { id: 'MINT_HIGHLIGHT', label: 'Menthe', hint: 'Le plus visible sur fond clair : CTA principal.', swatch: 'bg-[#F4FAF0] border-[#C8E5B4]' },
  { id: 'OBSIDIAN_EXECUTIVE', label: 'Obsidienne', hint: 'Rupture forte : offre premium, fin d’article.', swatch: 'bg-[#171B19] border-[#171B19]' },
  { id: 'MINIMAL_BORDER', label: 'Minimal', hint: 'Discret : ressource, lien secondaire en cours de lecture.', swatch: 'bg-white border-[#D5D8D0]' }
];

export const CTA_TYPE_LABEL: Record<string, string> = {
  SEO_AUDIT: 'Audit SEO',
  BOOK_CALL: 'Prise de rendez-vous',
  QUOTATION: 'Devis / estimation',
  WHATSAPP: 'WhatsApp',
  SILO_SERVICE: 'Page service',
  NEWSLETTER: 'Newsletter',
  DOWNLOAD: 'Ressource à télécharger',
  CUSTOM: 'Personnalisé'
};

export interface CtaContent {
  ctaType?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  destinationUrl?: string;
  visualStyle?: string;
  ctaTrackingId?: string;
  language?: string;
}

/**
 * The public article CTA component in preview mode: same markup, CSS and motion as readers get,
 * but it never navigates and is skipped by keyboard and screen readers.
 */
export const CtaPreview: React.FC<{ cta: CtaContent; className?: string; compact?: boolean; replayKey?: number }> = ({ cta, className = '', compact, replayKey }) => (
  <div aria-hidden="true" className={`blog-article-prose select-none [&_.cta-card]:!my-0 ${compact ? 'pointer-events-none' : ''} ${className}`}>
    <ArticleCta cta={cta} lang={cta.language === 'en' ? 'en' : 'fr'} preview size={compact ? 'compact' : 'default'} replayKey={replayKey} />
  </div>
);
