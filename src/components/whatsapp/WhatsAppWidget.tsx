import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { WHATSAPP_CONFIG, buildWhatsAppUrl, getPrefillMessage } from './whatsapp.config';
import { WhatsAppTrigger } from './WhatsAppTrigger';
import { WhatsAppPanel } from './WhatsAppPanel';
import type {
  ServiceShortcutId,
  WhatsAppWidgetProps,
  WidgetState,
} from './whatsapp.types';

if (typeof window !== 'undefined' && typeof gsap?.registerPlugin === 'function') {
  gsap.registerPlugin(useGSAP);
}

/**
 * Brand-Compliant WhatsApp Contact Widget Orchestrator
 *
 * - Supports 3 controlled/uncontrolled states: 'collapsed' | 'expanded' | 'dismissed'
 * - Minimal GSAP transitions via @gsap/react useGSAP (0.3s open, 0.18s close, subtle entrance fade)
 *   with strict prefers-reduced-motion compliance and zero continuous bounce/pulse noise.
 * - Radix Tooltip + non-modal Dialog with keyboard navigation and focus restoration.
 */
export const WhatsAppWidget: React.FC<WhatsAppWidgetProps> = ({
  lang,
  state: controlledState,
  initialState = 'collapsed',
  onStateChange,
  className = '',
}) => {
  const [internalState, setInternalState] = useState<WidgetState>(initialState);
  const widgetState = controlledState ?? internalState;

  const isExpanded = widgetState === 'expanded';
  const isDismissed = widgetState === 'dismissed';

  const [isMounted, setIsMounted] = useState<boolean>(isExpanded);
  const [selectedService, setSelectedService] = useState<ServiceShortcutId | null>(null);

  const containerRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openTweenRef = useRef<gsap.core.Tween | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);

  const setWidgetState = useCallback(
    (nextState: WidgetState) => {
      if (controlledState === undefined) {
        setInternalState(nextState);
      }
      onStateChange?.(nextState);
    },
    [controlledState, onStateChange]
  );

  useEffect(() => {
    if (isExpanded && !isMounted) {
      setIsMounted(true);
    }
  }, [isExpanded, isMounted]);

  const prefersReducedMotion = useCallback(() => {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  // Subtle trigger entrance fade (no permanent bouncing or pulsing)
  useGSAP(
    () => {
      if (isDismissed || !triggerRef.current || prefersReducedMotion()) return;

      gsap.from(triggerRef.current, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'opacity',
      });
    },
    { scope: containerRef, dependencies: [isDismissed] }
  );

  // Restrained panel opening: Opacity 0->1, Y 10px->0, Scale 0.98->1, Duration 0.3s, power2.out
  useGSAP(
    () => {
      if (!isExpanded || !isMounted || !panelRef.current || prefersReducedMotion()) {
        return;
      }

      closeTweenRef.current?.kill();
      openTweenRef.current?.kill();

      openTweenRef.current = gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 10, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: panelRef, dependencies: [isExpanded, isMounted] }
  );

  // Restrained panel closing: Opacity 1->0, Y 5px, Duration 0.18s
  const handleClosePanel = useCallback(() => {
    setWidgetState('collapsed');

    if (!panelRef.current || prefersReducedMotion()) {
      setIsMounted(false);
      triggerRef.current?.focus();
      return;
    }

    openTweenRef.current?.kill();
    closeTweenRef.current?.kill();

    closeTweenRef.current = gsap.to(panelRef.current, {
      opacity: 0,
      y: 5,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setIsMounted(false);
        triggerRef.current?.focus();
      },
    });
  }, [prefersReducedMotion, setWidgetState]);

  const handleOpenPanel = useCallback(() => {
    closeTweenRef.current?.kill();
    setIsMounted(true);
    setWidgetState('expanded');
  }, [setWidgetState]);

  const handleToggle = useCallback(() => {
    if (isExpanded) {
      handleClosePanel();
    } else {
      handleOpenPanel();
    }
  }, [isExpanded, handleClosePanel, handleOpenPanel]);

  const handleSelectService = useCallback((serviceId: ServiceShortcutId) => {
    setSelectedService((prev) => (prev === serviceId ? null : serviceId));
  }, []);

  const whatsappUrl = useMemo(() => {
    const message = getPrefillMessage(lang, selectedService);
    return buildWhatsAppUrl(WHATSAPP_CONFIG.phoneNumber, message);
  }, [lang, selectedService]);

  if (isDismissed) {
    return null;
  }

  return (
    <Tooltip.Provider delayDuration={250}>
      <aside
        ref={containerRef}
        aria-label={WHATSAPP_CONFIG.triggerAriaLabel[lang]}
        className={className}
      >
        <WhatsAppTrigger
          ref={triggerRef}
          lang={lang}
          isExpanded={isExpanded}
          onToggle={handleToggle}
        />

        <WhatsAppPanel
          lang={lang}
          isMounted={isMounted}
          selectedService={selectedService}
          whatsappUrl={whatsappUrl}
          triggerRef={triggerRef}
          panelRef={panelRef}
          onSelectService={handleSelectService}
          onRequestClose={handleClosePanel}
        />
      </aside>
    </Tooltip.Provider>
  );
};

export default WhatsAppWidget;
