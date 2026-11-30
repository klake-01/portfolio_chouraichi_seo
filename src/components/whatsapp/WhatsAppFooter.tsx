import React from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import { WhatsAppIcon } from './WhatsAppIcon';
import type { WhatsAppFooterProps } from './whatsapp.types';

/**
 * Restrained response time indicator and brand-aligned #9AD76B primary CTA button.
 */
export const WhatsAppFooter: React.FC<WhatsAppFooterProps> = ({
  lang,
  whatsappUrl,
  onCtaClick,
}) => {
  return (
    <footer
      data-wa-footer
      className="mx-4 mt-3.5 mb-4 pt-3 border-t border-[#E8ECE5] bg-[#FFFFFF]"
    >
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-normal text-[#727B70]">
        <Zap className="w-3.5 h-3.5 text-[#6FAE42] shrink-0" aria-hidden="true" />
        <span>
          {lang === 'fr' ? (
            <>
              Réponse rapide : <span className="font-medium text-[#5C9632]">moins de 15 min</span>
            </>
          ) : (
            WHATSAPP_CONFIG.responseTime[lang]
          )}
        </span>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onCtaClick}
        className="group mt-3 flex items-center justify-between gap-2 w-full h-[46px] px-4 rounded-[11px] bg-[#9AD76B] hover:bg-[#8BCB5E] text-[#202820] text-[13px] font-semibold hover:-translate-y-[1px] active:scale-[0.99] transition-all duration-[180ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AD76B] focus-visible:ring-offset-2"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <WhatsAppIcon className="w-[19px] h-[19px] text-[#202820] shrink-0" />
          <span className="truncate">{WHATSAPP_CONFIG.ctaLabel[lang]}</span>
        </span>
        <ArrowRight
          className="w-4 h-4 text-[#202820] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </a>
    </footer>
  );
};
