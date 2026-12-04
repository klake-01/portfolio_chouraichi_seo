import type { KeywordTargetType, SearchIntent } from '../types';

export type InsightSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type InsightCategory = 'CANNIBALIZATION' | 'TARGETING' | 'LINKING' | 'DATA' | 'INVENTORY';

export type InsightFix =
  | { kind: 'SET_ROLE'; label: string; articleId: string; keywordId: string; targetType: KeywordTargetType; primary?: boolean }
  | { kind: 'CREATE_PRIMARY'; label: string; articleId: string; keywordText: string; language: string; primary?: boolean }
  | { kind: 'OPEN_EDITOR'; label: string; articleId: string; primary?: boolean }
  | { kind: 'OPEN_URL'; label: string; url: string; primary?: boolean }
  | { kind: 'EDIT_KEYWORD'; label: string; keywordId: string; primary?: boolean }
  | { kind: 'ASSIGN_KEYWORD'; label: string; keywordId?: string; articleId?: string; primary?: boolean }
  | { kind: 'TRACK_PAGE_KEYWORDS'; label: string; pageIds: string[]; primary?: boolean }
  | { kind: 'IMPORT_CSV'; label: string; primary?: boolean }
  | { kind: 'SYNC_INVENTORY'; label: string; primary?: boolean }
  | { kind: 'OPEN_TAB'; label: string; tab: string; primary?: boolean };

export interface InsightIssue {
  id: string;
  severity: InsightSeverity;
  category: InsightCategory;
  title: string;
  analysis: string;
  evidence: Array<{ label: string; value: string; tone?: 'bad' | 'good' | 'neutral' }>;
  fixes: InsightFix[];
  articleIds: string[];
  keywordIds: string[];
  pageIds: string[];
  legacyCode?: string;
}

export interface GscMetrics {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number | null;
}

export interface ClusterMember {
  keywordId: string;
  keywordText: string;
  targetType: KeywordTargetType;
  searchVolume: number;
  keywordDifficulty: number;
  searchIntent: SearchIntent;
  country: string;
  language: string;
  gsc: GscMetrics | null;
}

export interface KeywordCluster {
  articleId: string;
  title: string;
  language: 'fr' | 'en';
  status: string;
  searchIntent: SearchIntent;
  url: string;
  categoryName: string | null;
  wordCount: number;
  updatedAt: string;
  sitePageId: string | null;
  primaryKeywordId: string | null;
  members: ClusterMember[];
  totals: { keywords: number; volume: number; avgKd: number | null; withData: number };
  parentPage: {
    id: string;
    urlPath: string;
    title: string;
    pageType: string;
    topicCluster: string | null;
    primaryKeyword: string | null;
    reason: string;
    linked: boolean;
    anchorText: string | null;
  } | null;
  topic: string;
  outgoingLinks: number;
  incomingLinks: number;
  gsc: GscMetrics | null;
  issueCount: number;
}

export interface InventoryPage {
  id: string;
  urlPath: string;
  canonicalUrl: string;
  language: string;
  pageType: string;
  title: string;
  h1: string | null;
  topicCluster: string | null;
  siloPath: string | null;
  primaryKeyword: string | null;
  trackedKeyword: { id: string; searchVolume: number; keywordDifficulty: number } | null;
  articleId: string | null;
  articleStatus: string | null;
  httpStatus: number;
  isIndexable: boolean;
  origin: string;
  lastCrawledAt: string | null;
  updatedAt: string;
  incoming: Array<{ fromPath: string; anchorText: string }>;
  outgoing: Array<{ toPath: string; anchorText: string }>;
  keywords: Array<{ keywordId: string; keywordText: string; targetType: KeywordTargetType }>;
  gsc: GscMetrics | null;
}

export interface KeywordInsights {
  clusters: KeywordCluster[];
  inventory: InventoryPage[];
  issues: InsightIssue[];
  summary: { clusters: number; articles: number; pages: number; indexablePages: number; critical: number; warning: number; info: number };
  gsc: {
    connected: boolean;
    propertyUri: string | null;
    lastSyncedAt: string | null;
    windowDays: number;
    rows: number;
    byPage?: Record<string, GscMetrics>;
    byQuery: Record<string, GscMetrics>;
    byPageTopQueries?: Record<
      string,
      Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>
    >;
    byQueryPages?: Record<
      string,
      Array<{ sitePageId: string | null; canonicalUrl: string; clicks: number; impressions: number; position: number }>
    >;
  };
}

export const PAGE_TYPE_LABEL: Record<string, string> = {
  HOME: 'Accueil',
  MOTHER_HUB: 'Hub',
  CHILD_SILO: 'Page de service',
  BLOG_ARTICLE: 'Article',
  CONVERSION: 'Conversion',
  LEGAL: 'Légal'
};

export const CATEGORY_LABEL: Record<InsightCategory, string> = {
  CANNIBALIZATION: 'Cannibalisation',
  TARGETING: 'Ciblage',
  LINKING: 'Maillage',
  DATA: 'Données',
  INVENTORY: 'Inventaire'
};

export const SEVERITY_LABEL: Record<InsightSeverity, string> = {
  CRITICAL: 'Critique',
  WARNING: 'À corriger',
  INFO: 'Opportunité'
};

export const SEVERITY_DOT: Record<InsightSeverity, string> = {
  CRITICAL: 'bg-red-600',
  WARNING: 'bg-amber-500',
  INFO: 'bg-[#9CA39B]'
};

export const ROLE_LABEL: Record<KeywordTargetType, string> = {
  PRIMARY: 'Principal',
  SECONDARY: 'Secondaire',
  SEMANTIC: 'Sémantique',
  SUPPORTING_QUESTION: 'Question FAQ'
};

export const fmtInt = (n: number) => n.toLocaleString('fr-FR');

/** Search Console cell: real values once synced, an explicit dash otherwise. */
export const gscText = (m: GscMetrics | null | undefined) =>
  m && m.impressions > 0
    ? { clicks: fmtInt(m.clicks), impressions: fmtInt(m.impressions), position: m.position != null ? m.position.toFixed(1) : '—' }
    : null;
