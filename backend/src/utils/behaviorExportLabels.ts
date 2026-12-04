/**
 * French labels, formatters, and cell sanitizers shared by the Analytics & Behavior
 * PDF, Excel, and ZIP export services. Mirrors src/pages/admin/behavior/api.ts.
 */

export const VIEW_LABEL: Record<string, string> = {
  overview: 'Vue d’ensemble',
  pages: 'Pages',
  sessions: 'Sessions',
  heatmaps: 'Heatmaps',
  funnels: 'Funnels',
  journeys: 'Parcours',
  events: 'Événements',
  conversions: 'Conversions'
};

export const SOURCE_LABEL: Record<string, string> = {
  organic: 'Recherche organique',
  direct: 'Direct',
  referral: 'Sites référents',
  social: 'Réseaux sociaux',
  campaign: 'Campagnes',
  email: 'E-mail',
  ai: 'Assistants IA'
};

export const DEVICE_LABEL: Record<string, string> = {
  desktop: 'Ordinateur',
  mobile: 'Mobile',
  tablet: 'Tablette'
};

export const PAGE_TYPE_LABEL: Record<string, string> = {
  home: 'Accueil',
  hub: 'Hub',
  service: 'Service',
  pricing: 'Tarifs',
  blog_hub: 'Blog (hub)',
  blog_article: 'Article',
  conversion: 'Conversion',
  legal: 'Légal',
  other: 'Autre'
};

export const EVENT_LABEL: Record<string, string> = {
  page_view: 'Page vue',
  navigation_click: 'Clic menu',
  internal_link_click: 'Lien interne',
  outbound_link_click: 'Lien externe',
  hero_cta_click: 'CTA principal',
  cta_click: 'Clic CTA',
  section_view: 'Section vue',
  scroll_depth: 'Défilement',
  contact_form_start: 'Formulaire commencé',
  contact_form_submit: 'Formulaire envoyé',
  contact_form_success: 'Demande reçue',
  audit_request_success: 'Audit demandé',
  whatsapp_click: 'Clic WhatsApp',
  email_click: 'Clic e-mail',
  phone_click: 'Clic téléphone',
  blog_article_read: 'Article lu',
  download_click: 'Téléchargement',
  portfolio_project_view: 'Projet vu',
  portfolio_project_click: 'Clic projet',
  case_study_view: 'Étude de cas vue',
  case_study_open: 'Étude de cas ouverte'
};

export const EVENT_KIND_LABEL: Record<string, string> = {
  conversion: 'Conversion',
  intent: 'Intention',
  interaction: 'Interaction',
  view: 'Vue',
  other: 'Autre'
};

export const fmtNumberFr = (n: number): string =>
  Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

export const fmtDecimalFr = (n: number, digits = 1): string =>
  n
    .toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    .replace(/\u202f|\u00a0/g, ' ');

export const fmtPctFr = (v: number): string => `${fmtDecimalFr(v, 1)} %`;

export const fmtDurationFr = (sec: number): string => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`;
};

export const fmtDateFr = (d: Date | string): string => {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return dt
    .toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    })
    .replace(/\u202f|\u00a0/g, ' ');
};

export const fmtDateShortFr = (d: Date | string): string => {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return dt
    .toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .replace(/\u202f|\u00a0/g, ' ');
};

export const slugifyFilenamePart = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'rapport';

/**
 * Neutralizes spreadsheet formula injection (OWASP CSV/Excel Injection):
 * any string beginning with =, +, -, @, tab, or CR is prefixed with a single quote
 * so Excel treats it strictly as literal text.
 */
export function sanitizeExcelCell(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}
