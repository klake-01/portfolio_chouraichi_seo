/** Admin API client and shared types for Analytics & Behavior. */

export interface Filters {
  from: string; // YYYY-MM-DD
  to: string;
  compare: boolean;
  source: string;
  device: string;
  pageType: string;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
export const presetRange = (days: number): Pick<Filters, 'from' | 'to'> => {
  const to = new Date();
  return { from: iso(new Date(to.getTime() - (days - 1) * 86400000)), to: iso(to) };
};
export const defaultFilters = (): Filters => ({ ...presetRange(28), compare: true, source: '', device: '', pageType: '' });

export function query(f: Filters, extra: Record<string, string | undefined> = {}) {
  const p = new URLSearchParams({ from: f.from, to: f.to, compare: f.compare ? '1' : '0' });
  if (f.source) p.set('source', f.source);
  if (f.device) p.set('device', f.device);
  if (f.pageType) p.set('pageType', f.pageType);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  return p.toString();
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1/admin/behavior${path}`, { credentials: 'include', ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) throw new Error(json?.error?.message || `Erreur ${res.status}`);
  return json.data as T;
}

export interface SessionRow {
  id: string;
  start: string;
  durationSec: number;
  entryPage: string;
  exitPage: string;
  pageViews: number;
  pages: string[];
  events: number;
  source: string;
  sourceDetail: string | null;
  device: string;
  browser: string;
  converted: boolean;
  intents: number;
  engaged: boolean;
  replayUrl: string | null;
}

export const SOURCE_LABEL: Record<string, string> = {
  organic: 'Recherche organique',
  direct: 'Direct',
  referral: 'Sites référents',
  social: 'Réseaux sociaux',
  campaign: 'Campagnes',
  email: 'E-mail',
  ai: 'Assistants IA'
};
export const DEVICE_LABEL: Record<string, string> = { desktop: 'Ordinateur', mobile: 'Mobile', tablet: 'Tablette' };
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

export const fmtDuration = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`);
export const fmtNumber = (n: number) => n.toLocaleString('fr-FR');
export const fmtDate = (d: string) => new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export type ExportScope = 'full' | 'current_view';
export type ExportSection = 'overview' | 'pages' | 'sessions' | 'heatmaps' | 'funnels' | 'journeys' | 'events' | 'conversions';

export interface ExportOptions {
  scope: ExportScope;
  currentView: ExportSection;
  sections?: ExportSection[];
  compare: boolean;
  selectedHeatmapPath?: string;
  selectedFunnelId?: string;
}

export interface ExportResult {
  filename: string;
  sizeBytes: number;
}

export const fmtFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} Mo`;
};

function parseFilenameFromDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const utf8 = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1].replace(/["']/g, '').trim());
    } catch {
      /* ignore malformed encoding */
    }
  }
  const plain = header.match(/filename="?([^";]+)"?/i);
  return plain?.[1]?.trim() || fallback;
}

export async function downloadBehaviorExport(
  filters: Filters,
  options: ExportOptions,
  signal?: AbortSignal
): Promise<ExportResult> {
  const res = await fetch('/api/v1/admin/behavior/export', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      from: filters.from,
      to: filters.to,
      source: filters.source || undefined,
      device: filters.device || undefined,
      pageType: filters.pageType || undefined,
      compare: options.compare,
      scope: options.scope,
      currentView: options.currentView,
      sections: options.scope === 'full' ? options.sections : undefined,
      selectedHeatmapPath: options.selectedHeatmapPath || undefined,
      selectedFunnelId: options.selectedFunnelId || undefined
    })
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json?.error?.message || `Erreur lors de l’export (${res.status})`);
  }

  const fallbackName = `yassinechouraichi-analytics-behavior_${options.scope === 'current_view' ? options.currentView : 'complet'}_${filters.from}_to_${filters.to}.zip`;
  const filename = parseFilenameFromDisposition(res.headers.get('content-disposition'), fallbackName);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return { filename, sizeBytes: blob.size };
}
