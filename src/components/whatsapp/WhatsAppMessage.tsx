import React from 'react';
import { CheckCheck } from 'lucide-react';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import type { WhatsAppMessageProps } from './whatsapp.types';

/**
 * Minimal light-surface message bubble with accessible green keyword highlights
 * (#5C9632) and discreet timestamp + double-check status.
 */
export const WhatsAppMessage: React.FC<WhatsAppMessageProps> = ({ lang }) => {
  return (
    <div data-wa-message className="px-4 pt-3.5 bg-[#FFFFFF]">
      <div className="bg-[#FFFFFF] border border-[#E8ECE5] rounded-[13px] p-[14px] sm:p-[15px]">
        {lang === 'fr' ? (
          <div className="space-y-2 text-[13px] leading-[1.65] font-normal text-[#202820]">
            <p>Bonjour ! 👋</p>
            <p>
              Vous avez un projet en{' '}
              <span className="font-semibold text-[#5C9632]">SEO</span>, en{' '}
              <span className="font-semibold text-[#5C9632]">création web</span> ou une idée
              d&apos;<span className="font-semibold text-[#5C9632]">application</span> ?
            </p>
            <p>Écrivez-moi directement sur WhatsApp, je vous réponds personnellement.</p>
          </div>
        ) : (
          <div className="space-y-2 text-[13px] leading-[1.65] font-normal text-[#202820]">
            <p>Hello! 👋</p>
            <p>
              Planning an <span className="font-semibold text-[#5C9632]">SEO</span> project, a{' '}
              <span className="font-semibold text-[#5C9632]">website</span> or a custom{' '}
              <span className="font-semibold text-[#5C9632]">web application</span>?
            </p>
            <p>Message me directly on WhatsApp and I will reply personally.</p>
          </div>
        )}

        <div className="mt-2 flex items-center justify-end gap-1 text-[11px] font-normal text-[#727B70]">
          <span>{WHATSAPP_CONFIG.welcomeTimestamp[lang]}</span>
          <CheckCheck className="w-3.5 h-3.5 text-[#6FAE42]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
