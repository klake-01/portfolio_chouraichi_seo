/**
 * Event taxonomy: the single list of event names the site may send.
 * The backend validates incoming names against the same list (backend/src/utils/behaviorMetrics.ts mirrors it,
 * and tests/unit/analytics.test.ts checks both stay identical).
 *
 * Kinds:
 *  - conversion: a completed business action (counted in conversion rate). Recorded only after success.
 *  - intent: a contact click (WhatsApp, email, phone): strong signal, but not a confirmed lead.
 *  - interaction / view: behaviour.
 *
 * Deliberately NOT separate events (they would duplicate page_view):
 *  - service_view, blog_article_view, resource_view → `page_view` filtered by page type.
 *  - consultation_request → `contact_form_success` with form = "book_call".
 */

export type EventCategory = 'navigation' | 'landing' | 'conversion' | 'content' | 'portfolio';
export type EventKind = 'view' | 'interaction' | 'intent' | 'conversion';

export interface EventDefinition {
  category: EventCategory;
  kind: EventKind;
  label: string;
  description: string;
}

export const EVENTS = {
  page_view: { category: 'navigation', kind: 'view', label: 'Page vue', description: 'Une page affichée (une seule fois par URL et par affichage).' },
  navigation_click: { category: 'navigation', kind: 'interaction', label: 'Clic menu', description: 'Clic dans l’en-tête, le menu ou le pied de page.' },
  internal_link_click: { category: 'navigation', kind: 'interaction', label: 'Lien interne', description: 'Clic sur un lien vers une autre page du site, hors menus.' },
  outbound_link_click: { category: 'navigation', kind: 'interaction', label: 'Lien externe', description: 'Clic vers un autre site.' },

  hero_cta_click: { category: 'landing', kind: 'interaction', label: 'CTA principal (hero)', description: 'Clic sur un bouton du premier écran de la page.' },
  cta_click: { category: 'landing', kind: 'interaction', label: 'Clic CTA', description: 'Clic sur un bloc d’appel à l’action (articles, pages).' },
  section_view: { category: 'landing', kind: 'view', label: 'Section vue', description: 'Section identifiée vue à 50 % au moins.' },
  scroll_depth: { category: 'landing', kind: 'view', label: 'Profondeur de défilement', description: 'Paliers 25, 50, 75 et 90 % de la page.' },

  contact_form_start: { category: 'conversion', kind: 'interaction', label: 'Formulaire commencé', description: 'Premier champ rempli dans un formulaire de contact.' },
  contact_form_submit: { category: 'conversion', kind: 'interaction', label: 'Formulaire envoyé', description: 'Tentative d’envoi (avant la réponse du serveur).' },
  contact_form_success: { category: 'conversion', kind: 'conversion', label: 'Demande reçue', description: 'Le serveur a enregistré la demande (rendez-vous, devis).' },
  audit_request_success: { category: 'conversion', kind: 'conversion', label: 'Audit demandé', description: 'Demande d’audit express enregistrée par le serveur.' },
  whatsapp_click: { category: 'conversion', kind: 'intent', label: 'Clic WhatsApp', description: 'Ouverture d’une conversation WhatsApp.' },
  email_click: { category: 'conversion', kind: 'intent', label: 'Clic e-mail', description: 'Clic sur une adresse e-mail.' },
  phone_click: { category: 'conversion', kind: 'intent', label: 'Clic téléphone', description: 'Clic sur un numéro de téléphone.' },

  blog_article_read: { category: 'content', kind: 'view', label: 'Article lu', description: 'Article lu à 75 % ou affiché 60 secondes.' },
  download_click: { category: 'content', kind: 'interaction', label: 'Téléchargement', description: 'Clic sur un fichier (PDF, ZIP…).' },

  portfolio_project_view: { category: 'portfolio', kind: 'view', label: 'Projet vu', description: 'Réservé : aucune page projet n’existe encore.' },
  portfolio_project_click: { category: 'portfolio', kind: 'interaction', label: 'Clic projet', description: 'Réservé : aucune page projet n’existe encore.' },
  case_study_view: { category: 'portfolio', kind: 'view', label: 'Étude de cas vue', description: 'Réservé : aucune étude de cas publiée.' },
  case_study_open: { category: 'portfolio', kind: 'interaction', label: 'Étude de cas ouverte', description: 'Réservé : aucune étude de cas publiée.' }
} as const satisfies Record<string, EventDefinition>;

export type AnalyticsEventName = keyof typeof EVENTS;
export const EVENT_NAMES = Object.keys(EVENTS) as AnalyticsEventName[];
export const isConversion = (name: AnalyticsEventName) => EVENTS[name].kind === 'conversion';

/** Page types used for filtering (derived from the router, never sent by forms). */
export type PageType = 'home' | 'hub' | 'service' | 'pricing' | 'blog_hub' | 'blog_article' | 'conversion' | 'legal' | 'other';
