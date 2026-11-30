import React from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { BadgeCheck, X } from 'lucide-react';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import type { WhatsAppHeaderProps } from './whatsapp.types';

/**
 * Compact light header with subtle brand tint (#F7FBF3),
 * 42px consultant portrait, verified badge, and #9AD76B online indicator.
 */
export const WhatsAppHeader: React.FC<WhatsAppHeaderProps> = ({ lang, onClose }) => {
  const onlineLabel = WHATSAPP_CONFIG.onlineLabel[lang];
  const closeTooltip = WHATSAPP_CONFIG.closeTooltip[lang];

  return (
    <header
      data-wa-header
      className="bg-[#F7FBF3] border-b border-[#E8ECE5] px-4 py-3.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <img
            src={WHATSAPP_CONFIG.profileImage}
            alt={WHATSAPP_CONFIG.name}
            width={42}
            height={42}
            loading="lazy"
            decoding="async"
            className="w-[42px] h-[42px] rounded-full object-cover ring-1 ring-[#DCEFCB] bg-[#FAFBF9]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#9AD76B] border-2 border-[#FFFFFF]"
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <p className="text-[14px] font-semibold text-[#202820] truncate leading-tight">
              {WHATSAPP_CONFIG.name}
            </p>
            <BadgeCheck
              className="w-4 h-4 fill-[#6FAE42] text-white shrink-0"
              aria-label={WHATSAPP_CONFIG.verifiedLabel[lang]}
            />
          </div>
          <p className="text-[11px] font-normal text-[#727B70] truncate leading-snug mt-0.5">
            {WHATSAPP_CONFIG.role[lang]}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-normal text-[#727B70]">
            <span
              aria-hidden="true"
              className="inline-block w-2 h-2 rounded-full bg-[#9AD76B]"
            />
            <span>{onlineLabel}</span>
          </div>
        </div>
      </div>

      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeTooltip}
            className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[#727B70] hover:text-[#202820] hover:bg-[#E8ECE5]/60 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AD76B]"
          >
            <X className="w-[17px] h-[17px]" aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="left"
            sideOffset={8}
            className="hidden sm:block z-[60] rounded-lg bg-[#202820] px-2.5 py-1 text-[11px] font-medium text-white shadow-sm select-none"
          >
            {closeTooltip}
            <Tooltip.Arrow className="fill-[#202820]" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </header>
  );
};
