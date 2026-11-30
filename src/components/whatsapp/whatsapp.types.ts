import type { Language } from '../../data/portfolioData';

export type WidgetState = 'collapsed' | 'expanded' | 'dismissed';

export type ServiceShortcutId = 'website' | 'seo' | 'app';

export interface ServiceShortcutConfig {
  id: ServiceShortcutId;
  icon: 'monitor' | 'chart' | 'code';
  label: Record<Language, string>;
  prefillMessage: Record<Language, string>;
}

export interface WhatsAppConfig {
  phoneNumber: string;
  displayPhone: string;
  profileImage: string;
  name: string;
  role: Record<Language, string>;
  onlineLabel: Record<Language, string>;
  verifiedLabel: Record<Language, string>;
  responseTime: Record<Language, string>;
  triggerMainText: Record<Language, string>;
  triggerSecondaryText: Record<Language, string>;
  triggerTooltip: Record<Language, string>;
  triggerAriaLabel: Record<Language, string>;
  closeTooltip: Record<Language, string>;
  welcomeTimestamp: Record<Language, string>;
  shortcutsHeading: Record<Language, string>;
  ctaLabel: Record<Language, string>;
  dialogTitle: Record<Language, string>;
  dialogDescription: Record<Language, string>;
  defaultMessage: Record<Language, string>;
  shortcuts: ServiceShortcutConfig[];
}

export interface WhatsAppWidgetProps {
  lang: Language;
  state?: WidgetState;
  initialState?: WidgetState;
  onStateChange?: (nextState: WidgetState) => void;
  className?: string;
}

export interface WhatsAppTriggerProps {
  lang: Language;
  isExpanded: boolean;
  onToggle: () => void;
  onDismiss?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

export interface WhatsAppHeaderProps {
  lang: Language;
  onClose: () => void;
}

export interface WhatsAppMessageProps {
  lang: Language;
}

export interface WhatsAppQuickActionsProps {
  lang: Language;
  selectedService: ServiceShortcutId | null;
  onSelect: (serviceId: ServiceShortcutId) => void;
}

export interface WhatsAppFooterProps {
  lang: Language;
  whatsappUrl: string;
  onCtaClick?: () => void;
}

export interface WhatsAppPanelProps {
  lang: Language;
  isMounted: boolean;
  selectedService: ServiceShortcutId | null;
  whatsappUrl: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  panelRef: React.RefObject<HTMLDivElement | null>;
  onSelectService: (serviceId: ServiceShortcutId) => void;
  onRequestClose: () => void;
  onCtaClick?: () => void;
}
