import type { Language } from '../../data/portfolioData';
import type { ServiceShortcutId, WhatsAppConfig } from './whatsapp.types';

export const WHATSAPP_CONFIG: WhatsAppConfig = {
  phoneNumber: '212681345765',
  displayPhone: '+212 681 345 765',
  profileImage: '/own_image_profial-m.webp',
  name: 'Yassine Chouraichi',
  role: {
    fr: 'Consultant SEO & Développement',
    en: 'SEO Consultant & Web Developer',
  },
  onlineLabel: {
    fr: 'En ligne',
    en: 'Online',
  },
  verifiedLabel: {
    fr: 'Profil vérifié',
    en: 'Verified profile',
  },
  responseTime: {
    fr: 'Réponse rapide : moins de 15 min',
    en: 'Fast reply: under 15 min',
  },
  triggerMainText: {
    fr: 'Me contacter',
    en: 'Contact me',
  },
  triggerSecondaryText: {
    fr: 'WhatsApp',
    en: 'WhatsApp',
  },
  triggerTooltip: {
    fr: 'Discutons de votre projet',
    en: "Let's discuss your project",
  },
  triggerAriaLabel: {
    fr: 'Me contacter WhatsApp (ouvrir le widget de contact)',
    en: 'Contact me WhatsApp (open the contact widget)',
  },
  closeTooltip: {
    fr: 'Fermer',
    en: 'Close',
  },
  welcomeTimestamp: {
    fr: "À l'instant",
    en: 'Just now',
  },
  shortcutsHeading: {
    fr: 'Choisissez un sujet (optionnel)',
    en: 'Select a topic (optional)',
  },
  ctaLabel: {
    fr: 'Ouvrir la discussion WhatsApp',
    en: 'Start WhatsApp chat',
  },
  dialogTitle: {
    fr: 'Contacter Yassine Chouraichi sur WhatsApp',
    en: 'Contact Yassine Chouraichi on WhatsApp',
  },
  dialogDescription: {
    fr: 'Sélectionnez un sujet et démarrez une conversation directe sur WhatsApp.',
    en: 'Select a topic and start a direct conversation on WhatsApp.',
  },
  defaultMessage: {
    fr: 'Bonjour Yassine, je souhaite échanger sur un projet SEO ou développement web.',
    en: 'Hello Yassine, I would like to discuss an SEO or web development project.',
  },
  shortcuts: [
    {
      id: 'website',
      icon: 'monitor',
      label: {
        fr: 'Site web',
        en: 'Website',
      },
      prefillMessage: {
        fr: "Bonjour Yassine, je souhaite discuter de la création d'un site web.",
        en: 'Hello Yassine, I would like to discuss building a website.',
      },
    },
    {
      id: 'seo',
      icon: 'chart',
      label: {
        fr: 'SEO',
        en: 'SEO',
      },
      prefillMessage: {
        fr: "Bonjour Yassine, je souhaite discuter d'un projet SEO.",
        en: 'Hello Yassine, I would like to discuss an SEO project.',
      },
    },
    {
      id: 'app',
      icon: 'code',
      label: {
        fr: 'Application',
        en: 'Web App',
      },
      prefillMessage: {
        fr: "Bonjour Yassine, je souhaite discuter du développement d'une application.",
        en: 'Hello Yassine, I would like to discuss developing an application.',
      },
    },
  ],
};

export function getPrefillMessage(
  lang: Language,
  selectedService: ServiceShortcutId | null
): string {
  if (selectedService) {
    const shortcut = WHATSAPP_CONFIG.shortcuts.find((s) => s.id === selectedService);
    if (shortcut) {
      return shortcut.prefillMessage[lang];
    }
  }
  return WHATSAPP_CONFIG.defaultMessage[lang];
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}
