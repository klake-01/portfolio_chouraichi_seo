export type CmsTabId =
  | 'cms-overview'
  | 'cms-articles'
  | 'cms-keywords'
  | 'cms-gsc'
  | 'cms-seo-audits'
  | 'cms-internal-links'
  | 'cms-media'
  | 'cms-templates';

export type ArticleStatus =
  | 'IDEA'
  | 'DRAFT'
  | 'AI_REVIEW'
  | 'EDITORIAL_REVIEW'
  | 'APPROVED'
  | 'SCHEDULED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export type SearchIntent = 'INFORMATIONAL' | 'COMMERCIAL' | 'TRANSACTIONAL' | 'NAVIGATIONAL';

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  language: 'fr' | 'en';
  description?: string | null;
  siloPath?: string | null;
  _count?: { articles: number };
}

export interface TranslationSiblingSummary {
  id: string;
  language: 'fr' | 'en';
  slug: string;
  title: string;
  status: ArticleStatus;
}

export interface CmsArticle {
  id: string;
  translationGroupId: string;
  language: 'fr' | 'en';
  title: string;
  slug: string;
  excerpt?: string | null;
  contentJson: unknown;
  contentHtml: string;
  wordCount: number;
  readingTimeMinutes: number;
  categoryId?: string | null;
  category?: CmsCategory | null;
  authorId: string;
  author?: { id: string; fullName: string; email: string } | null;
  searchIntent: SearchIntent;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsDirective: string;
  featuredImageId?: string | null;
  /** Banner asset (featured image), resolved by the admin article endpoints. */
  featuredImage?: CmsMediaAsset | null;
  technicalSeoScore: number;
  editorialQualityScore: number;
  status: ArticleStatus;
  versionNumber: number;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  translationGroup?: {
    id: string;
    groupKey?: string | null;
    articles: TranslationSiblingSummary[];
  };
  keywords?: Array<{
    targetType: KeywordTargetType;
    priority?: number;
    keyword: {
      id: string;
      keywordText: string;
      normalizedKeyword: string;
      language: string;
      country: string;
      searchVolume?: number;
      keywordDifficulty?: number;
    };
  }>;
  versions?: CmsArticleVersion[];
  media?: CmsArticleMediaLink[];
}

export type KeywordTargetType = 'PRIMARY' | 'SECONDARY' | 'SEMANTIC' | 'SUPPORTING_QUESTION';

export interface CmsKeywordMetric {
  id: string;
  keywordId: string;
  searchVolume: number;
  keywordDifficulty: number;
  cpcUsd?: number | null;
  source: string;
  recordedAt: string;
}

export interface CmsKeywordArticleAssignment {
  id: string;
  articleId: string;
  keywordId: string;
  targetType: KeywordTargetType;
  priority: number;
  usageStatus: string;
  article: {
    id: string;
    title: string;
    slug: string;
    language: string;
    status: ArticleStatus;
    searchIntent: SearchIntent;
    deletedAt?: string | null;
  };
}

export interface CannibalizationAlert {
  tier: 'TIER_1_ARTICLE' | 'TIER_1_OVERLAP' | 'TIER_2_COMMERCIAL_SILO';
  severity: 'CRITICAL' | 'WARNING' | 'ADVISORY';
  code:
    | 'TIER1_PRIMARY_ARTICLE_CONFLICT'
    | 'TIER1_INTENT_OVERLAP'
    | 'TIER2_COMMERCIAL_SILO_CONFLICT';
  keywordId: string;
  keywordText: string;
  language: string;
  message: string;
  recommendation: string;
  conflictingArticles?: Array<{ id: string; title: string; slug: string; status: string }>;
  conflictingSitePage?: { urlPath: string; title: string; pageType: string; primaryKeyword: string };
}

export interface CmsKeyword {
  id: string;
  keywordText: string;
  normalizedKeyword: string;
  language: 'fr' | 'en';
  country: string;
  searchIntent: SearchIntent;
  searchVolume: number;
  keywordDifficulty: number;
  cpcUsd?: number | null;
  source: string;
  notes?: string | null;
  metrics: CmsKeywordMetric[];
  articles: CmsKeywordArticleAssignment[];
  cannibalizationAlerts: CannibalizationAlert[];
  updatedAt?: string;
}

export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  text?: string;
  marks?: TiptapMark[];
}

export interface TiptapDoc {
  type: 'doc';
  content: TiptapNode[];
}

export interface HeadingOutlineItem {
  blockIndex: number;
  level: 2 | 3 | 4;
  id: string;
  text: string;
}

export interface HierarchyValidationIssue {
  blockIndex: number;
  level: number;
  message: string;
}

export interface CmsArticleVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  contentJson: TiptapDoc;
  contentHtml: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  changeSummary?: string | null;
  createdById: string;
  createdBy?: { id: string; fullName: string } | null;
  createdAt: string;
}

export interface CmsMediaAsset {
  id: string;
  filename: string;
  seoFilename: string;
  storageKey: string;
  publicUrl: string;
  webpUrl?: string | null;
  avifUrl?: string | null;
  mimeType: string;
  fileSizeBytes: number;
  width?: number | null;
  height?: number | null;
  altText: string;
  caption?: string | null;
  title?: string | null;
  description?: string | null;
  keywords?: string[];
  creator?: string | null;
  creditLine?: string | null;
  copyrightNotice?: string | null;
  licenseUrl?: string | null;
  variants?: Array<{ width: number; height: number; webpUrl: string; avifUrl: string }> | null;
  blurDataUrl?: string | null;
  masterKey?: string | null;
  metadataWrittenAt?: string | null;
  createdAt: string;
  _count?: {
    articleMedia: number;
    featuredInArticles: number;
    socialInArticles: number;
  };
  articleMedia?: Array<{
    articleId: string;
    usageRole: string;
    article?: { id: string; title: string; slug: string; language: string };
  }>;
}

export interface CmsArticleMediaLink {
  id: string;
  articleId: string;
  mediaId: string;
  usageRole: string;
  altTextOverride?: string | null;
  media: CmsMediaAsset;
}

export interface CmsCtaTemplate {
  id: string;
  name: string;
  ctaType: string;
  title: string;
  description: string;
  buttonText: string;
  destinationUrl: string;
  language: string;
  visualStyle: string;
  trackingId: string;
}

export interface CmsOverviewPayload {
  metrics: {
    totalArticles: number;
    publishedCount: number;
    draftCount: number;
    awaitingReviewCount: number;
    needsOptimizationCount: number;
    averageSeoScore: number;
    recentlyUpdatedCount: number;
    scheduledCount: number;
    trashedCount: number;
    sitePagesCount: number;
    keywordsCount: number;
    pendingSuggestionsCount: number;
    categoriesCount: number;
    totalTranslationGroups: number;
    fullyPairedBilingualGroups: number;
  };
  seoHealthBands: {
    excellent: number;
    good: number;
    needsWork: number;
    critical: number;
  };
  gscSummary?: {
    connected: boolean;
    propertyUri: string | null;
    googleAccountEmail: string | null;
    lastSyncedAt: string | null;
    clicks: number;
    impressions: number;
    avgCtr: number;
    avgPosition: number | null;
    matchedPagesCount: number;
  };
  upcomingScheduled: Array<{
    id: string;
    title: string;
    slug: string;
    language: 'fr' | 'en';
    scheduledAt: string;
  }>;
  recentArticles: Array<{
    id: string;
    title: string;
    slug: string;
    language: 'fr' | 'en';
    status: ArticleStatus;
    technicalSeoScore: number;
    wordCount: number;
    updatedAt: string;
    category?: { id: string; name: string; slug: string } | null;
    siblings: TranslationSiblingSummary[];
  }>;
}

export type AiProviderType = 'OPENROUTER' | 'GEMINI';

export interface AiProviderInfo {
  id: string;
  provider: AiProviderType;
  isConnected: boolean;
  keyMask?: string | null;
  defaultModelId?: string | null;
  fallbackFreeModelId?: string | null;
  cachedFreeModels?: any;
  catalogFetchedAt?: string | null;
  isDefaultProvider: boolean;
  lastTestedAt?: string | null;
  updatedAt: string;
}

export interface FreeAiModel {
  id: string;
  name: string;
  provider: AiProviderType;
  contextLength?: number;
  isFree: boolean;
}

export type AiOperationType =
  | 'TOPIC_RESEARCH'
  | 'OUTLINE_GEN'
  | 'SECTION_GEN'
  | 'CONTENT_REWRITE'
  | 'CONTENT_EXPAND'
  | 'METADATA_GEN'
  | 'EXCERPT_GEN'
  | 'FAQ_GEN'
  | 'EDITORIAL_12PT_REVIEW';

export interface AiSuggestionItem {
  id: string;
  taskId: string;
  articleId: string;
  targetField: string;
  proposedValue: string;
  rationale?: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  reviewedById?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  task?: {
    id: string;
    operationType: string;
    modelId: string;
    verifiedZeroCost: boolean;
    createdAt: string;
  };
}

export type RuleSeverity = 'CRITICAL' | 'WARNING' | 'NOTICE' | 'ADVISORY';

export interface SeoRule {
  id: string;
  name: string;
  category: string;
  description: string;
  severity: RuleSeverity;
  weight: number;
  isAdvisory: boolean;
  recommendationTemplate: string;
  applicableTypes?: string;
  enabled?: boolean;
}

export interface SeoAuditResult {
  id: string;
  auditId: string;
  ruleId: string;
  passed: boolean;
  isAdvisory: boolean;
  scoreEarned: number;
  maxScore: number;
  findingDetails: string;
  recommendation: string;
  rule?: SeoRule;
}

export interface SeoAudit {
  id: string;
  articleId: string;
  technicalScore: number;
  editorialScore?: number | null;
  passedRulesCount: number;
  failedRulesCount: number;
  advisoryCount: number;
  categoryScoresJson: Record<
    string,
    { earned: number; max: number; percentage: number; passedCount: number; totalCount: number }
  >;
  createdAt: string;
  results?: SeoAuditResult[];
}

export interface SitePageNode {
  id: string;
  urlPath: string;
  canonicalUrl: string;
  language: string;
  pageType: string;
  title: string;
  h1?: string | null;
  topicCluster?: string | null;
  siloPath?: string | null;
  primaryKeyword?: string | null;
  incomingLinksCount: number;
  outgoingLinksCount: number;
  isIndexable: boolean;
}

export interface InternalLinkEdge {
  id: string;
  sourcePageId: string;
  targetPageId: string;
  sourceArticleId?: string | null;
  anchorText: string;
  anchorType: string;
  contextSnippet?: string | null;
  isContextual: boolean;
  httpStatus?: number;
  createdAt: string;
  sourcePage?: { id: string; urlPath: string; title: string };
  targetPage?: { id: string; urlPath: string; title: string };
}

export interface InternalLinkGraphData {
  nodes: SitePageNode[];
  edges: InternalLinkEdge[];
  stats: {
    totalPages: number;
    totalLinks: number;
    orphanPagesCount: number;
    orphanPages: SitePageNode[];
    avgInDegree: number;
    siloClusters: Array<{
      siloPath: string;
      totalPages: number;
      intraSiloLinks: number;
      crossSiloLinks: number;
      orphanPagesCount: number;
    }>;
    anchorConcentrationAlerts: Array<{
      targetPageId: string;
      targetUrl: string;
      anchorText: string;
      percentage: number;
      count: number;
    }>;
  };
}

export interface LinkRecommendationItem {
  targetPageId: string;
  targetUrl: string;
  targetTitle: string;
  siloPath?: string | null;
  suggestedAnchor: string;
  relevanceScore: number;
  rationale: string;
}

export interface ArticleSchemaData {
  id: string;
  articleId: string;
  schemaTypes: string[];
  generatedJsonLd: Record<string, unknown>;
  customOverrideJsonLd?: Record<string, unknown> | null;
  isValid: boolean;
  validationErrorsJson?: string[] | null;
  updatedAt: string;
}
