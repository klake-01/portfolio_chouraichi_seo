import React from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import { WhatsAppIcon } from './WhatsAppIcon';
import type { WhatsAppTriggerProps } from './whatsapp.types';

/**
 * Compact, refined floating contact pill anchored bottom-right.
 * - Desktop: 172x54px white pill with soft #F1F9E9 icon container and #9AD76B online dot.
 * - Mobile: Compact 54px circular FAB respecting safe-area bottom insets.
 */
export const WhatsAppTrigger = React.forwardRef<HTMLButtonElement, WhatsAppTriggerProps>(
  ({ lang, isExpanded, onToggle }, forwardedRef) => {
    const mainText = WHATSAPP_CONFIG.triggerMainText[lang];
    const secondaryText = WHATSAPP_CONFIG.triggerSecondaryText[lang];
    const tooltipText = WHATSAPP_CONFIG.triggerTooltip[lang];
    const ariaLabel = WHATSAPP_CONFIG.triggerAriaLabel[lang];

    return (
      <div className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:right-6 sm:bottom-6 z-40 pointer-events-auto">
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button
              ref={forwardedRef}
              type="button"
              data-wa-trigger
              onClick={onToggle}
              aria-expanded={isExpanded}
              aria-controls="whatsapp-contact-panel"
              aria-label={ariaLabel}
              className="group relative flex items-center justify-center sm:justify-start w-[54px] h-[54px] sm:w-[172px] sm:h-[54px] sm:px-3 sm:gap-2.5 rounded-full bg-[#FFFFFF] border border-[#E8ECE5] text-[#202820] shadow-[0_6px_20px_rgba(30,50,20,0.08)] hover:shadow-[0_10px_28px_rgba(30,50,20,0.13)] hover:-translate-y-[2px] active:scale-[0.98] transition-all duration-200 ease-out cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9AD76B] focus-visible:ring-offset-2"
            >
              {/* Soft Brand-Tinted Icon Circle */}
              <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F9E9] border border-[#DCEFCB]/60 shrink-0">
                <WhatsAppIcon className="w-[20px] h-[20px] text-[#4E8A28]" />
                {/* Mobile small corner online dot */}
                <span
                  aria-hidden="true"
                  className="sm:hidden absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#9AD76B] border-2 border-[#FFFFFF]"
                />
              </span>

              {/* Desktop Text Hierarchy */}
              <span className="hidden sm:flex flex-col items-start text-left min-w-0">
                <span className="text-[13px] font-semibold text-[#202820] leading-tight truncate">
                  {/* Trailing space = word boundary in the visible text ("Me contacter WhatsApp"),
                      which the aria-label must contain (WCAG 2.5.3 Label in Name). */}
                  {mainText}{' '}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-normal text-[#5A6358] leading-none">
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-2 rounded-full bg-[#9AD76B]"
                  />
                  <span>{secondaryText}</span>
                </span>
              </span>
            </button>
          </Tooltip.Trigger>

          <Tooltip.Portal>
            <Tooltip.Content
              side="left"
              sideOffset={10}
              className="hidden sm:block z-[60] rounded-lg bg-[#202820] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-sm select-none"
            >
              {tooltipText}
              <Tooltip.Arrow className="fill-[#202820]" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    );
  }
);

WhatsAppTrigger.displayName = 'WhatsAppTrigger';
