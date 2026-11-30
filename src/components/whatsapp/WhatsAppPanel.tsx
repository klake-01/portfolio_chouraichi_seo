import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { WHATSAPP_CONFIG } from './whatsapp.config';
import { WhatsAppHeader } from './WhatsAppHeader';
import { WhatsAppMessage } from './WhatsAppMessage';
import { WhatsAppQuickActions } from './WhatsAppQuickActions';
import { WhatsAppFooter } from './WhatsAppFooter';
import type { WhatsAppPanelProps } from './whatsapp.types';

/**
 * Floating white card panel (360px wide on desktop, calc(100vw - 24px) max 400px on mobile)
 * anchored cleanly above the trigger with subtle downward speech pointer on desktop.
 */
export const WhatsAppPanel: React.FC<WhatsAppPanelProps> = ({
  lang,
  isMounted,
  selectedService,
  whatsappUrl,
  triggerRef,
  panelRef,
  onSelectService,
  onRequestClose,
  onCtaClick,
}) => {
  const isTriggerClick = (target: EventTarget | null): boolean => {
    return Boolean(
      triggerRef.current && target instanceof Node && triggerRef.current.contains(target)
    );
  };

  return (
    <Dialog.Root open={isMounted} modal={false}>
      <Dialog.Portal>
        <Dialog.Content
          ref={panelRef}
          id="whatsapp-contact-panel"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            panelRef.current?.focus();
          }}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            onRequestClose();
          }}
          onPointerDownOutside={(event) => {
            if (isTriggerClick(event.target)) {
              event.preventDefault();
              return;
            }
            onRequestClose();
          }}
          onInteractOutside={(event) => {
            if (isTriggerClick(event.target)) {
              event.preventDefault();
              return;
            }
            onRequestClose();
          }}
          className="fixed z-50 left-3 right-3 mx-auto w-[calc(100vw-24px)] max-w-[400px] bottom-[calc(82px+env(safe-area-inset-bottom,0px))] sm:left-auto sm:mx-0 sm:right-6 sm:bottom-[92px] sm:w-[360px] rounded-[18px] bg-[#FFFFFF] border border-[#E8ECE5] shadow-[0_12px_40px_rgba(30,50,20,0.09)] focus:outline-none"
        >
          <VisuallyHidden.Root>
            <Dialog.Title>{WHATSAPP_CONFIG.dialogTitle[lang]}</Dialog.Title>
            <Dialog.Description>{WHATSAPP_CONFIG.dialogDescription[lang]}</Dialog.Description>
          </VisuallyHidden.Root>

          <div className="flex flex-col overflow-y-auto max-h-[min(490px,calc(100dvh-100px))] rounded-[17px] bg-[#FFFFFF]">
            <WhatsAppHeader lang={lang} onClose={onRequestClose} />
            <WhatsAppMessage lang={lang} />
            <WhatsAppQuickActions
              lang={lang}
              selectedService={selectedService}
              onSelect={onSelectService}
            />
            <WhatsAppFooter
              lang={lang}
              whatsappUrl={whatsappUrl}
              onCtaClick={onCtaClick}
            />
          </div>

          {/* Subtle desktop speech pointer visually connecting panel to trigger pill */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute right-[76px] -bottom-[6px] w-3 h-3 bg-[#FFFFFF] border-r border-b border-[#E8ECE5] rotate-45"
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
