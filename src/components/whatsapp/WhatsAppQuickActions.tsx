import React from 'react';
import { ChartNoAxesCombined, Code, Monitor } from 'lucide-react';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import type { WhatsAppQuickActionsProps } from './whatsapp.types';

const SHORTCUT_ICONS: Record<'monitor' | 'chart' | 'code', React.FC<{ className?: string }>> = {
  monitor: Monitor,
  chart: ChartNoAxesCombined,
  code: Code,
};

/**
 * Minimal single-select service chips (34px height) updating the prefilled WhatsApp message.
 */
export const WhatsAppQuickActions: React.FC<WhatsAppQuickActionsProps> = ({
  lang,
  selectedService,
  onSelect,
}) => {
  return (
    <div className="px-4 pt-3.5 bg-[#FFFFFF]">
      <p className="text-[12px] font-normal text-[#727B70] mb-2">
        {WHATSAPP_CONFIG.shortcutsHeading[lang]}
      </p>
      <div
        role="group"
        aria-label={WHATSAPP_CONFIG.shortcutsHeading[lang]}
        className="flex flex-wrap gap-2"
      >
        {WHATSAPP_CONFIG.shortcuts.map((shortcut) => {
          const IconComponent = SHORTCUT_ICONS[shortcut.icon];
          const isSelected = selectedService === shortcut.id;

          return (
            <button
              key={shortcut.id}
              type="button"
              data-wa-shortcut
              aria-pressed={isSelected}
              onClick={() => onSelect(shortcut.id)}
              className={`inline-flex items-center gap-1.5 h-[34px] px-[11px] rounded-full text-[12px] transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AD76B] ${
                isSelected
                  ? 'bg-[#F1F9E9] border border-[#9AD76B] text-[#385A27] font-medium'
                  : 'bg-[#FFFFFF] border border-[#E8ECE5] text-[#202820] font-normal hover:bg-[#FAFBF9] hover:border-[#DCEFCB]'
              }`}
            >
              <IconComponent
                className={`w-3.5 h-3.5 shrink-0 ${
                  isSelected ? 'text-[#5C9632]' : 'text-[#6FAE42]'
                }`}
                aria-hidden="true"
              />
              <span>{shortcut.label[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
