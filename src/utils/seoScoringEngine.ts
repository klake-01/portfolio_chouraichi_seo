/**
 * Deterministic SEO Scoring Engine
 * Zero fixed keyword density percentages (forbidden as rigid requirement).
 * Advisory notices for SERP title (50-60 chars) and meta description (120-155 chars).
 * Separates Score A (Technical SEO, 0-100) and Score B (Editorial Quality / Anti-Slop, 0-100).
 * Evaluates the 27 seeded deterministic SEO rules.
 */

export interface SeoRuleDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  severity: 'CRITICAL' | 'WARNING' | 'NOTICE' | 'ADVISORY';
  weight: number;
  isAdvisory: boolean;
  recommendationTemplate: string;
}

export interface RuleEvaluationResult {
  ruleId: string;
  category: string;
  passed: boolean;
  isAdvisory: boolean;
  scoreEarned: number;
  maxScore: number;
  findingDetails: string;
  recommendation: string;
}

export interface SeoEvaluationOutput {
  overallScore: number;
  technicalScore: number; // Score A
  editorialScore: number; // Score B
  passedRulesCount: number;
  failedRulesCount: number;
  advisoryCount: number;
  categoryScoresJson: Record<
    string,
    { earned: number; max: number; percentage: number; passedCount: number; totalCount: number }
  >;
  results: RuleEvaluationResult[];
}

export interface ArticleSeoEvaluationInput {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  contentHtml?: string | null;
  contentJson?: any;
  wordCount?: number;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsDirective?: string | null;
  language?: string;
  category?: {
    id: string;
    name: string;
    slug: string;
    siloPath?: string | null;
  } | null;
  keywords?: Array<{
    targetType: string;
    keyword: {
      id: string;
      keywordText: string;
      normalizedKeyword: string;
      language?: string;
    };
  }>;
  media?: Array<{
    usageRole: string;
    media: {
      id: string;
      altText?: string | null;
      webpUrl?: string | null;
      publicUrl?: string | null;
    };
  }>;
  internalLinks?: Array<{
    id?: string;
    targetPageId?: string;
    anchorText: string;
    targetPage?: {
      id: string;
      urlPath: string;
      title: string;
      siloPath?: string | null;
    } | null;
  }>;
  translationGroupId?: string | null;
  hasTranslationSibling?: boolean;
  otherArticlesWithSameKeyword?: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
  }>;
  conflictingCommercialPages?: Array<{
    urlPath: string;
    title: string;
  }>;
  /** Featured image (articles.featured_image_id) and its alt text. */
  featuredImageId?: string | null;
  featuredImageAlt?: string | null;
  /** Public URL the article is served at (used for canonical self-reference and self-link exclusion). */
  selfCanonicalUrl?: string | null;
  /** Other active articles in the same language sharing the exact title / meta description. */
  duplicateTitleWith?: Array<{ title: string; slug: string }>;
  duplicateDescriptionWith?: Array<{ title: string; slug: string }>;
}

// 27 Deterministic Seed Rules Baseline
export const DEFAULT_SEO_RULES: SeoRuleDefinition[] = [
  { id: 'CNT_DEPTH', name: 'Profondeur Éditoriale Suffisante', category: 'CONTENT_QUALITY', severity: 'WARNING', weight: 5, isAdvisory: true, description: 'Évalue la richesse du contenu (>= 800 mots pour un guide complet).', recommendationTemplate: "Enrichissez l'article avec des exemples concrets et détails techniques." },
  { id: 'CNT_SCANNABILITY', name: 'Paragraphes Lisibles sur Mobile', category: 'CONTENT_QUALITY', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Évite les blocs de texte dépassant 140 mots sans sous-titre ni liste.', recommendationTemplate: 'Découpez les longs paragraphes avec des listes à puces ou des sous-titres.' },
  { id: 'CNT_NO_CLICHE', name: 'Absence de Clichés IA Génériques', category: 'CONTENT_QUALITY', severity: 'WARNING', weight: 3, isAdvisory: false, description: "Vérifie l'absence de formules creuses et clichés d'automatisation.", recommendationTemplate: 'Remplacez les introductions et transitions génériques par une analyse factuelle.' },

  { id: 'KW_PRIMARY_ASSIGNED', name: 'Mot-Clé Principal Assigné', category: 'KEYWORD_PLACEMENT', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: "Un mot-clé principal unique est lié à l'article.", recommendationTemplate: "Associez exactement un mot-clé principal depuis le panneau Mots-clés." },
  { id: 'KW_IN_H1', name: 'Sujet Principal dans le H1', category: 'KEYWORD_PLACEMENT', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Le titre principal H1 intègre naturellement le sujet principal.', recommendationTemplate: 'Incluez les termes essentiels du mot-clé principal dans le H1.' },
  { id: 'KW_IN_OPENING', name: 'Introduction Directe du Sujet', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 3, isAdvisory: true, description: 'Le mot-clé principal apparaît naturellement dans les 150 premiers mots.', recommendationTemplate: 'Mentionnez clairement la problématique cible dès les premières phrases.' },
  { id: 'KW_SUBHEADING_COV', name: 'Couverture Sémantique dans H2/H3', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 3, isAdvisory: true, description: 'Au moins deux sous-titres H2/H3 intègrent les mots-clés secondaires ou questions clés.', recommendationTemplate: 'Structurez vos sections H2/H3 autour des questions fréquentes et sous-sujets.' },
  { id: 'KW_NO_PARA_SPAM', name: 'Absence de Suroptimisation par Paragraphe', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 2, isAdvisory: false, description: 'Aucun paragraphe ne répète artificiellement la requête exacte >= 4 fois.', recommendationTemplate: 'Privilégiez un vocabulaire naturel et des synonymes contextuels.' },

  { id: 'META_TITLE_PRESENT', name: 'Balise SEO Title Configurée', category: 'METADATA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Une balise title non vide et unique parmi les articles de la même langue.', recommendationTemplate: 'Rédigez un titre SEO clair orienté clic et intention de recherche.' },
  { id: 'META_TITLE_DISPLAY', name: "Fenêtre d'Affichage SERP Title (50–60 car.)", category: 'METADATA', severity: 'NOTICE', weight: 2, isAdvisory: true, description: 'Recommandation visuelle Google SERP pour éviter la troncature.', recommendationTemplate: "Ajustez la longueur recommandée entre 50 et 60 caractères (zone d'affichage SERP)." },
  { id: 'META_DESC_PRESENT', name: 'Méta Description Configurée', category: 'METADATA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: "Une méta description définie et unique parmi les articles de la même langue.", recommendationTemplate: 'Rédigez une méta description engageante incitant au clic.' },
  { id: 'META_DESC_DISPLAY', name: "Fenêtre d'Affichage SERP Description (120–155 car.)", category: 'METADATA', severity: 'NOTICE', weight: 2, isAdvisory: true, description: "Recommandation visuelle SERP pour maximiser l'espace d'aperçu.", recommendationTemplate: "Visez 120 à 155 caractères pour limiter la troncature visuelle Google." },

  { id: 'URL_CLEAN_SLUG', name: "Format d'URL Propre (Kebab-Case)", category: 'URL_SLUG', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Slug en minuscules avec tirets, sans accents ni caractères spéciaux.', recommendationTemplate: 'Utilisez uniquement des lettres a-z, chiffres 0-9 et tirets.' },
  { id: 'URL_NO_CANNIBAL', name: 'Zéro Cannibalisation Mot-Clé Principal', category: 'URL_SLUG', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Aucun autre article actif ou page commerciale ne cible ce même mot-clé principal.', recommendationTemplate: "Différenciez l'angle éditorial ou convertissez le doublon en lien interne." },

  { id: 'HDG_SINGLE_H1', name: 'Unicité de la Balise H1', category: 'HEADINGS', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: "Le corps de l'article ne contient aucune balise H1 supplémentaire.", recommendationTemplate: "Utilisez uniquement H2, H3 et H4 à l'intérieur du corps d'article." },
  { id: 'HDG_SEQUENTIAL', name: 'Hiérarchie Séquentielle H2 -> H3', category: 'HEADINGS', severity: 'WARNING', weight: 5, isAdvisory: false, description: 'Aucun saut de niveau hiérarchique (ex: H2 vers H4 direct).', recommendationTemplate: "Respectez l'imbrication logique : H2 puis H3 sans sauter de niveau." },

  { id: 'LNK_CONTEXTUAL_OUT', name: 'Liens Internes Contextuels Sortants (>= 2)', category: 'INTERNAL_LINKING', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Au moins 2 pages internes distinctes liées depuis le contenu (boutons CTA exclus).', recommendationTemplate: 'Ajoutez des liens contextuels vers vos guides ou services associés.' },
  { id: 'LNK_SILO_HUB', name: 'Maillage vers le Silo Commercial Parent', category: 'INTERNAL_LINKING', severity: 'WARNING', weight: 4, isAdvisory: true, description: "Relie l'article éditorial à sa page mère commerciale ou silo dédié.", recommendationTemplate: 'Insérez un lien naturel vers votre page service pilier.' },
  { id: 'LNK_DESCRIPTIVE_ANCHOR', name: 'Ancres Descriptives Qualitatives', category: 'INTERNAL_LINKING', severity: 'WARNING', weight: 3, isAdvisory: false, description: 'Aucune ancre générique de type "cliquez ici" ou "en savoir plus".', recommendationTemplate: 'Formulez des ancres explicites décrivant le sujet de la page cible.' },

  { id: 'EXT_VALID_LINKS', name: 'Liens Sortants de Référence Valides', category: 'EXTERNAL_LINKING', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Les sources externes citées utilisent des URLs HTTPS sécurisées et valides.', recommendationTemplate: 'Citez des sources techniques ou études officielles lorsque pertinent.' },

  { id: 'IMG_FEATURED', name: 'Image Principale & OpenGraph Configurée', category: 'IMAGE_SEO', severity: 'WARNING', weight: 3, isAdvisory: false, description: "L'article possède une image mise en avant valide.", recommendationTemplate: "Sélectionnez ou importez une image principale depuis la Médiathèque." },
  { id: 'IMG_ALT_100', name: 'Couverture Texte Alternatif (Alt) 100%', category: 'IMAGE_SEO', severity: 'CRITICAL', weight: 3, isAdvisory: false, description: "Chaque image dispose d'un attribut alt descriptif.", recommendationTemplate: 'Renseignez un texte alternatif accessible pour toutes vos images.' },
  { id: 'IMG_WEBP_DERIVATIVE', name: 'Formats WebP/AVIF & Optimisation Média', category: 'IMAGE_SEO', severity: 'NOTICE', weight: 2, isAdvisory: true, description: 'Les médias utilisent des dérivés optimisés WebP/AVIF.', recommendationTemplate: 'Importez vos visuels via la Médiathèque pour compression WebP automatique.' },

  { id: 'TECH_CANONICAL_VALID', name: 'URL Canonique HTTPS Auto-Référencée', category: 'TECHNICAL_SEO', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: "La canonique pointe vers l'article lui-même (automatique si vide) en HTTPS absolu.", recommendationTemplate: "Vérifiez l'URL canonique dans l'onglet Métadonnées." },
  { id: 'TECH_HREFLANG_READY', name: 'Cohérence Robots & Couplage Hreflang FR/EN', category: 'TECHNICAL_SEO', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Directives robots indexables et groupe de traduction configuré.', recommendationTemplate: 'Créez la version traduite liée si votre article cible une audience bilingue.' },

  { id: 'SCH_BLOGPOSTING', name: 'Données Structurées BlogPosting & Breadcrumb', category: 'SCHEMA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Le JSON-LD généré inclut BlogPosting, Person et BreadcrumbList valides.', recommendationTemplate: "Vérifiez la prévisualisation Schema.org dans l'onglet dédié." },
  { id: 'SCH_FAQ_CONDITIONAL', name: 'Synchronisation FAQPage Schema', category: 'SCHEMA', severity: 'NOTICE', weight: 3, isAdvisory: true, description: 'Si des blocs FAQ sont présents, le schéma FAQPage est généré et synchronisé.', recommendationTemplate: 'Ajoutez des blocs FAQ pour enrichir vos extraits dans les résultats Google.' }
];

const AI_FLUFF_CLICHES = [
  'dans un monde de plus en plus',
  'en conclusion, nous avons vu',
  'en conclusion,',
  'au terme de cet article',
  'plongeons dans le vif du sujet',
  'il convient de noter que',
  'il est important de souligner que',
  'force est de constater',
  "a l'ere du numerique",
  'dans le paysage numerique',
  'dans cet article, nous allons',
  "n'hesitez pas a",
  'tapestry of',
  'delve into',
  'in summary, we can conclude',
  'in a fast-paced world',
  "in today's digital landscape",
  'game-changer',
  'a testament to'
];

const GENERIC_ANCHORS = [
  'cliquez ici',
  'en savoir plus',
  'lire la suite',
  'ici',
  'lien',
  'page',
  'cet article',
  'voir plus',
  'click here',
  'read more',
  'learn more',
  'here',
  'this article'
];

const STOPWORDS = new Set([
  'de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'en', 'au', 'aux', 'pour', 'par', 'sur', 'avec', 'dans',
  'the', 'of', 'and', 'for', 'to', 'in', 'on', 'with', 'a', 'an'
]);

const QUESTION_STARTS = [
  'comment', 'pourquoi', 'quel', 'quelle', 'quels', 'quelles', 'combien', 'quand', 'ou ', 'est ce', 'faut il', 'qu est',
  'how', 'why', 'what', 'which', 'when', 'where', 'can ', 'should', 'is ', 'are ', 'do ', 'does'
];

const SITE_HOST = /^https?:\/\/(www\.)?yassinechouraichi\.com/i;

/** Lowercase, strip accents and punctuation: "Référencement SEO, Maroc" -> "referencement seo maroc". */
export function normalizeForMatch(input: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Topic presence: "exact" when the normalized phrase is present, "tokens" when every significant
 * word is present (any order, plural/singular tolerant), null otherwise.
 */
export function matchTopic(text: string, keyword: string): 'exact' | 'tokens' | null {
  const k = normalizeForMatch(keyword);
  if (!k) return null;
  const t = ` ${normalizeForMatch(text)} `;
  if (t.includes(` ${k} `)) return 'exact';
  const tokens = k.split(' ').filter((w) => (w.length >= 3 || /\d/.test(w)) && !STOPWORDS.has(w));
  if (tokens.length === 0) return null;
  const words = t.trim().split(' ');
  const has = (w: string) =>
    words.some((x) => x === w || (w.length >= 4 && x.length >= 4 && (x.startsWith(w) || w.startsWith(x)) && Math.abs(x.length - w.length) <= 2));
  return tokens.every(has) ? 'tokens' : null;
}

function countExact(text: string, keyword: string): number {
  const k = normalizeForMatch(keyword);
  if (!k) return 0;
  const t = ` ${normalizeForMatch(text)} `;
  let count = 0;
  let idx = t.indexOf(` ${k} `);
  while (idx !== -1) {
    count++;
    idx = t.indexOf(` ${k} `, idx + k.length + 1);
  }
  return count;
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function jsonText(node: any): string {
  if (!node || typeof node !== 'object') return '';
  if (typeof node.text === 'string') return node.text;
  return Array.isArray(node.content) ? node.content.map(jsonText).join(node.type === 'listItem' ? ' ' : '') : '';
}

function extractHeadings(contentHtml?: string | null, contentJson?: any): Array<{ level: number; text: string }> {
  const headings: Array<{ level: number; text: string }> = [];
  if (contentJson && Array.isArray(contentJson.content)) {
    for (const node of contentJson.content) {
      if (node.type === 'heading' && node.attrs && node.attrs.level) {
        headings.push({ level: Number(node.attrs.level), text: jsonText(node).trim() });
      }
    }
  }
  if (headings.length === 0 && contentHtml) {
    // CTA/callout boxes carry their own <h3>: they are not part of the outline.
    const outlineHtml = contentHtml.replace(/<aside[\s\S]*?<\/aside>/gi, '');
    const regex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
    let match;
    while ((match = regex.exec(outlineHtml)) !== null) {
      headings.push({ level: parseInt(match[1], 10), text: stripTags(match[2]) });
    }
  }
  return headings;
}

function extractParagraphs(contentHtml?: string | null, contentJson?: any): string[] {
  const paragraphs: string[] = [];
  if (contentJson && Array.isArray(contentJson.content)) {
    for (const node of contentJson.content) {
      if (node.type === 'paragraph') {
        const text = jsonText(node).trim();
        if (text) paragraphs.push(text);
      }
    }
  }
  if (paragraphs.length === 0 && contentHtml) {
    const regex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let match;
    while ((match = regex.exec(contentHtml)) !== null) {
      const text = stripTags(match[1]);
      if (text) paragraphs.push(text);
    }
  }
  return paragraphs;
}

function extractFaqItems(contentHtml?: string | null, contentJson?: any): Array<{ question: string; answer: string }> | null {
  if (contentJson && Array.isArray(contentJson.content)) {
    const block = contentJson.content.find((n: any) => n?.type === 'faqAccordionBlock');
    if (block) {
      const items = Array.isArray(block.attrs?.items) ? block.attrs.items : [];
      return items.map((i: any) => ({ question: String(i?.question || '').trim(), answer: String(i?.answer || '').trim() }));
    }
    return null;
  }
  const section = (contentHtml || '').match(/<section[^>]*data-cms-block="faq"[^>]*>([\s\S]*?)<\/section>/i);
  if (!section) return null;
  const items: Array<{ question: string; answer: string }> = [];
  const re = /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m;
  while ((m = re.exec(section[1])) !== null) items.push({ question: stripTags(m[1]), answer: stripTags(m[2]) });
  return items;
}

interface ContentLink {
  href: string;
  anchor: string;
  internalPath: string | null;
}

function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0] || '/';
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

function extractContentLinks(contentHtml: string): ContentLink[] {
  // CTA buttons are conversion links, not contextual links.
  const html = contentHtml.replace(/<aside[^>]*data-cms-block="cta"[\s\S]*?<\/aside>/gi, '');
  const links: ContentLink[] = [];
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const href = m[1].trim();
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue;
    let internalPath: string | null = null;
    if (href.startsWith('/') && !href.startsWith('//')) internalPath = normalizePath(href);
    else if (SITE_HOST.test(href)) internalPath = normalizePath(href.replace(SITE_HOST, '') || '/');
    links.push({ href, anchor: stripTags(m[2]), internalPath });
  }
  return links;
}

function extractContentImages(contentHtml: string): Array<{ alt: string; optimized: boolean }> {
  const images: Array<{ alt: string; optimized: boolean }> = [];
  const pictureRanges: Array<[number, number, boolean]> = [];
  const pic = /<picture[^>]*>([\s\S]*?)<\/picture>/gi;
  let m;
  while ((m = pic.exec(contentHtml)) !== null) {
    pictureRanges.push([m.index, m.index + m[0].length, /image\/(webp|avif)|\.(webp|avif)/i.test(m[1])]);
  }
  const img = /<img\b[^>]*>/gi;
  while ((m = img.exec(contentHtml)) !== null) {
    const tag = m[0];
    const alt = (tag.match(/\balt=["']([^"']*)["']/i)?.[1] || '').trim();
    const src = tag.match(/\bsrc=["']([^"']*)["']/i)?.[1] || '';
    const inPicture = pictureRanges.find(([s, e]) => m!.index >= s && m!.index < e);
    images.push({ alt, optimized: Boolean(inPicture?.[2]) || /\.(webp|avif)(\?|$)/i.test(src) });
  }
  return images;
}

/**
 * Evaluates an article against the 27 deterministic SEO rules.
 */
export function evaluateArticleSeo(
  article: ArticleSeoEvaluationInput,
  rulesList: SeoRuleDefinition[] = DEFAULT_SEO_RULES
): SeoEvaluationOutput {
  const results: RuleEvaluationResult[] = [];

  const rawHtml = article.contentHtml || '';
  const textContent = stripTags(rawHtml) || (article.contentJson ? jsonText(article.contentJson).replace(/\s+/g, ' ').trim() : '');
  const wordCount = article.wordCount || (textContent ? textContent.split(/\s+/).length : 0);
  const headings = extractHeadings(article.contentHtml, article.contentJson);
  const paragraphs = extractParagraphs(article.contentHtml, article.contentJson);
  const contentLinks = extractContentLinks(rawHtml);
  const contentImages = extractContentImages(rawHtml);
  const faqItems = extractFaqItems(article.contentHtml, article.contentJson);

  const selfPath = article.selfCanonicalUrl ? normalizePath(article.selfCanonicalUrl.replace(SITE_HOST, '') || '/') : null;

  const primaryEntry = (article.keywords || []).find((k) => k.targetType === 'PRIMARY');
  const primaryKw = primaryEntry?.keyword?.keywordText?.trim() || '';
  const secondaryKeywords = (article.keywords || [])
    .filter((k) => k.targetType !== 'PRIMARY')
    .map((k) => k.keyword.keywordText.trim());

  const rulesMap = new Map<string, SeoRuleDefinition>();
  for (const r of rulesList) rulesMap.set(r.id, r);

  const getRule = (id: string): SeoRuleDefinition =>
    rulesMap.get(id) ||
    DEFAULT_SEO_RULES.find((r) => r.id === id) || {
      id,
      name: id,
      category: 'GENERAL',
      description: '',
      severity: 'WARNING',
      weight: 3,
      isAdvisory: false,
      recommendationTemplate: ''
    };

  const push = (id: string, passed: boolean, score: number, finding: string, recommendation?: string) => {
    const r = getRule(id);
    results.push({
      ruleId: r.id,
      category: r.category,
      passed,
      isAdvisory: r.isAdvisory,
      scoreEarned: Math.max(0, Math.min(r.weight, score)),
      maxScore: r.weight,
      findingDetails: finding,
      recommendation: recommendation || r.recommendationTemplate
    });
  };
  const w = (id: string) => getRule(id).weight;

  // 1. CNT_DEPTH
  if (wordCount >= 800) push('CNT_DEPTH', true, w('CNT_DEPTH'), `${wordCount} mots : profondeur suffisante pour un guide (800+).`);
  else if (wordCount >= 500)
    push('CNT_DEPTH', true, Math.round(w('CNT_DEPTH') * 0.7), `${wordCount} mots : correct, un guide de référence vise 800+ mots.`);
  else if (wordCount >= 300)
    push('CNT_DEPTH', false, Math.round(w('CNT_DEPTH') * 0.4), `${wordCount} mots : contenu court, risque de contenu mince.`);
  else push('CNT_DEPTH', false, 0, `${wordCount} mots : contenu insuffisant (moins de 300 mots).`);

  // 2. CNT_SCANNABILITY
  {
    const long = paragraphs.filter((p) => p.split(/\s+/).length > 140);
    const passed = long.length === 0;
    push(
      'CNT_SCANNABILITY',
      passed,
      passed ? w('CNT_SCANNABILITY') : w('CNT_SCANNABILITY') - long.length,
      passed
        ? 'Tous les paragraphes font 140 mots ou moins.'
        : `${long.length} paragraphe(s) de plus de 140 mots, dont : « ${long[0].slice(0, 70)}… ».`
    );
  }

  // 3. CNT_NO_CLICHE (accent-insensitive)
  {
    const lower = ` ${textContent.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’]/g, "'")} `;
    const found = AI_FLUFF_CLICHES.filter((c) => lower.includes(c));
    push(
      'CNT_NO_CLICHE',
      found.length === 0,
      found.length === 0 ? w('CNT_NO_CLICHE') : 0,
      found.length === 0 ? 'Aucune formule générique détectée.' : `Formule(s) générique(s) : ${found.slice(0, 3).map((c) => `« ${c} »`).join(', ')}.`
    );
  }

  // 4. KW_PRIMARY_ASSIGNED (+ language consistency)
  {
    const kwLang = primaryEntry?.keyword?.language;
    const langMismatch = Boolean(primaryKw && kwLang && article.language && kwLang !== article.language);
    const passed = Boolean(primaryKw) && !langMismatch;
    push(
      'KW_PRIMARY_ASSIGNED',
      passed,
      passed ? w('KW_PRIMARY_ASSIGNED') : 0,
      !primaryKw
        ? 'Aucun mot-clé principal assigné.'
        : langMismatch
          ? `Le mot-clé principal « ${primaryKw} » est en ${String(kwLang).toUpperCase()} alors que l’article est en ${String(article.language).toUpperCase()}.`
          : `Mot-clé principal : « ${primaryKw} ».`,
      langMismatch ? 'Assignez un mot-clé principal dans la langue de l’article.' : undefined
    );
  }

  // 5. KW_IN_H1
  {
    const match = primaryKw ? matchTopic(article.title || '', primaryKw) : null;
    push(
      'KW_IN_H1',
      Boolean(match),
      match ? w('KW_IN_H1') : 0,
      !primaryKw
        ? 'Pas de mot-clé principal : impossible de vérifier le H1.'
        : match === 'exact'
          ? `Le H1 contient « ${primaryKw} ».`
          : match === 'tokens'
            ? `Le H1 couvre « ${primaryKw} » sous une forme naturelle.`
            : `Le H1 « ${article.title} » ne mentionne pas « ${primaryKw} ».`
    );
  }

  // 6. KW_IN_OPENING
  {
    const opening = textContent.split(/\s+/).slice(0, 150).join(' ');
    const match = primaryKw ? matchTopic(opening, primaryKw) : null;
    push(
      'KW_IN_OPENING',
      Boolean(match),
      match ? w('KW_IN_OPENING') : primaryKw ? 1 : 0,
      !primaryKw
        ? 'Pas de mot-clé principal : introduction non vérifiable.'
        : match
          ? 'Le sujet principal apparaît dans les 150 premiers mots.'
          : `« ${primaryKw} » n’apparaît pas dans les 150 premiers mots.`
    );
  }

  // 7. KW_SUBHEADING_COV
  {
    const subs = headings.filter((h) => h.level === 2 || h.level === 3);
    const covered = subs.filter((h) => {
      const n = normalizeForMatch(h.text);
      return (
        (primaryKw && matchTopic(h.text, primaryKw)) ||
        secondaryKeywords.some((sk) => matchTopic(h.text, sk)) ||
        h.text.includes('?') ||
        QUESTION_STARTS.some((q) => `${n} `.startsWith(q))
      );
    }).length;
    push(
      'KW_SUBHEADING_COV',
      covered >= 2,
      covered >= 2 ? w('KW_SUBHEADING_COV') : covered === 1 ? 1 : 0,
      subs.length === 0
        ? 'Aucun sous-titre H2/H3.'
        : `${covered} sous-titre(s) sur ${subs.length} couvrent le sujet, un mot-clé secondaire ou une question (minimum 2).`
    );
  }

  // 8. KW_NO_PARA_SPAM (more than 3 exact repetitions in one paragraph)
  {
    const worst = primaryKw ? Math.max(0, ...paragraphs.map((p) => countExact(p, primaryKw))) : 0;
    const passed = worst < 4;
    push(
      'KW_NO_PARA_SPAM',
      passed,
      passed ? w('KW_NO_PARA_SPAM') : 0,
      passed ? 'Aucun paragraphe ne répète le mot-clé de façon excessive.' : `Un paragraphe répète « ${primaryKw} » ${worst} fois.`
    );
  }

  // 9. META_TITLE_PRESENT (present + unique across articles of the same language)
  {
    const titleVal = (article.seoTitle || article.title || '').trim();
    const dup = article.duplicateTitleWith?.[0];
    const passed = titleVal.length > 0 && !dup;
    push(
      'META_TITLE_PRESENT',
      passed,
      passed ? w('META_TITLE_PRESENT') : 0,
      !titleVal
        ? 'Balise title vide.'
        : dup
          ? `Titre identique à celui de « ${dup.title} » (/${dup.slug}).`
          : article.seoTitle?.trim()
            ? `Titre SEO : « ${titleVal} ».`
            : `Pas de titre SEO dédié : le H1 « ${titleVal} » est utilisé.`,
      dup ? 'Chaque page doit avoir une balise title unique : différenciez l’angle ou le sujet.' : undefined
    );
  }

  // 10. META_TITLE_DISPLAY
  {
    const len = (article.seoTitle || article.title || '').trim().length;
    if (len >= 50 && len <= 60) push('META_TITLE_DISPLAY', true, w('META_TITLE_DISPLAY'), `${len} caractères : dans la zone idéale (50–60).`);
    else if (len >= 40 && len <= 65)
      push('META_TITLE_DISPLAY', true, 1, `${len} caractères : acceptable, idéal 50–60 pour éviter la troncature.`);
    else push('META_TITLE_DISPLAY', false, 0, `${len} caractères : ${len < 40 ? 'trop court' : 'tronqué dans Google'} (idéal 50–60).`);
  }

  // 11. META_DESC_PRESENT (present + unique)
  {
    const desc = (article.metaDescription || '').trim();
    const dup = article.duplicateDescriptionWith?.[0];
    const passed = desc.length > 0 && !dup;
    push(
      'META_DESC_PRESENT',
      passed,
      passed ? w('META_DESC_PRESENT') : 0,
      !desc ? 'Méta description absente : Google en extraira une du texte.' : dup ? `Méta description identique à celle de « ${dup.title} ».` : 'Méta description définie et unique.',
      dup ? 'Rédigez une méta description propre à cet article.' : undefined
    );
  }

  // 12. META_DESC_DISPLAY
  {
    const len = (article.metaDescription || '').trim().length;
    if (len >= 120 && len <= 155) push('META_DESC_DISPLAY', true, w('META_DESC_DISPLAY'), `${len} caractères : dans la zone idéale (120–155).`);
    else if (len >= 100 && len <= 170)
      push('META_DESC_DISPLAY', true, 1, `${len} caractères : acceptable, idéal 120–155.`);
    else push('META_DESC_DISPLAY', false, 0, len === 0 ? 'Aucune méta description.' : `${len} caractères : ${len < 100 ? 'trop courte' : 'tronquée'} (idéal 120–155).`);
  }

  // 13. URL_CLEAN_SLUG
  {
    const slug = (article.slug || '').trim();
    const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
    const words = slug.split('-').filter(Boolean).length;
    const passed = kebab && slug.length <= 75;
    push(
      'URL_CLEAN_SLUG',
      passed,
      passed ? w('URL_CLEAN_SLUG') : kebab ? Math.round(w('URL_CLEAN_SLUG') / 2) : 0,
      !kebab
        ? `Slug « ${slug} » non conforme : minuscules, chiffres et tirets uniquement.`
        : !passed
          ? `Slug de ${slug.length} caractères (${words} mots) : raccourcissez-le (75 max).`
          : `Slug propre : /${slug}/`
    );
  }

  // 14. URL_NO_CANNIBAL
  {
    const otherArticle = (article.otherArticlesWithSameKeyword || []).find((a) => a.id !== article.id && a.status !== 'ARCHIVED');
    const commercial = (article.conflictingCommercialPages || [])[0];
    const passed = !otherArticle && !commercial;
    push(
      'URL_NO_CANNIBAL',
      passed,
      passed ? w('URL_NO_CANNIBAL') : 0,
      passed
        ? primaryKw
          ? 'Aucune autre page ne cible ce mot-clé principal.'
          : 'Pas de mot-clé principal : aucune cannibalisation possible.'
        : commercial
          ? `La page commerciale ${commercial.urlPath} cible déjà « ${primaryKw} ».`
          : `L’article « ${otherArticle!.title} » cible déjà « ${primaryKw} ».`
    );
  }

  // 15. HDG_SINGLE_H1
  {
    const h1 = headings.filter((h) => h.level === 1).length;
    push(
      'HDG_SINGLE_H1',
      h1 === 0,
      h1 === 0 ? w('HDG_SINGLE_H1') : 0,
      h1 === 0 ? 'Aucun H1 dans le corps : le titre est le seul H1.' : `${h1} H1 dans le corps : passez-les en H2.`
    );
  }

  // 16. HDG_SEQUENTIAL
  {
    let skip: { from: number; to: number; text: string } | null = null;
    let prev = 1;
    for (const h of headings) {
      if (h.level > prev + 1) {
        skip = { from: prev, to: h.level, text: h.text };
        break;
      }
      prev = h.level;
    }
    const passed = !skip && headings.length > 0;
    push(
      'HDG_SEQUENTIAL',
      passed,
      passed ? w('HDG_SEQUENTIAL') : headings.length === 0 ? 0 : 2,
      headings.length === 0
        ? 'Aucun sous-titre : structurez le contenu en sections H2.'
        : skip
          ? `Saut de H${skip.from} à H${skip.to} sur « ${skip.text.slice(0, 60)} ».`
          : `${headings.length} sous-titres, hiérarchie sans saut.`
    );
  }

  // Internal links = links table + links written in the body, deduplicated by path, self excluded.
  const internalPaths = new Map<string, string>();
  for (const l of article.internalLinks || []) {
    const p = l.targetPage?.urlPath ? normalizePath(l.targetPage.urlPath) : null;
    if (p && p !== selfPath) internalPaths.set(p, l.anchorText || '');
  }
  for (const l of contentLinks) {
    if (l.internalPath && l.internalPath !== selfPath && !internalPaths.has(l.internalPath)) internalPaths.set(l.internalPath, l.anchor);
  }

  // 17. LNK_CONTEXTUAL_OUT
  {
    const n = internalPaths.size;
    push(
      'LNK_CONTEXTUAL_OUT',
      n >= 2,
      n >= 2 ? w('LNK_CONTEXTUAL_OUT') : n === 1 ? 2 : 0,
      n >= 2 ? `${n} pages internes liées depuis le contenu.` : `${n} lien interne contextuel (minimum 2, boutons CTA exclus).`
    );
  }

  // 18. LNK_SILO_HUB
  {
    const silo = article.category?.siloPath ? normalizePath(article.category.siloPath) : '';
    const linked = silo ? [...internalPaths.keys()].some((p) => p === silo || p.startsWith(`${silo}/`)) : false;
    const passed = !silo || linked;
    push(
      'LNK_SILO_HUB',
      passed,
      passed ? w('LNK_SILO_HUB') : 1,
      !silo ? 'La catégorie n’a pas de page pilier définie.' : linked ? `Lien vers la page pilier ${silo} présent.` : `Aucun lien vers la page pilier ${silo}.`
    );
  }

  // 19. LNK_DESCRIPTIVE_ANCHOR (links table + body links)
  {
    const anchors = [
      ...(article.internalLinks || []).map((l) => l.anchorText || ''),
      ...contentLinks.map((l) => l.anchor)
    ].map((a) => a.trim().toLowerCase().replace(/[.!…:]+$/, ''));
    const bad = [...new Set(anchors.filter((a) => GENERIC_ANCHORS.includes(a) || (a.length > 0 && a.length < 3)))];
    push(
      'LNK_DESCRIPTIVE_ANCHOR',
      bad.length === 0,
      bad.length === 0 ? w('LNK_DESCRIPTIVE_ANCHOR') : 0,
      anchors.length === 0
        ? 'Aucun lien à évaluer.'
        : bad.length === 0
          ? `${anchors.length} ancre(s), toutes descriptives.`
          : `Ancre(s) génériques : ${bad.slice(0, 3).map((a) => `« ${a} »`).join(', ')}.`
    );
  }

  // 20. EXT_VALID_LINKS (external only)
  {
    const external = contentLinks.filter((l) => !l.internalPath && /^https?:\/\//i.test(l.href));
    const insecure = external.filter((l) => l.href.toLowerCase().startsWith('http://'));
    push(
      'EXT_VALID_LINKS',
      insecure.length === 0,
      insecure.length === 0 ? w('EXT_VALID_LINKS') : 1,
      insecure.length > 0
        ? `${insecure.length} lien(s) externe(s) en HTTP non sécurisé : ${insecure[0].href.slice(0, 60)}.`
        : external.length > 0
          ? `${external.length} source(s) externe(s) en HTTPS.`
          : 'Aucune source externe citée.'
    );
  }

  // 21. IMG_FEATURED (the real featured image, not any attached media)
  {
    const passed = Boolean(article.featuredImageId) || (article.media || []).some((m) => m.usageRole === 'FEATURED');
    push(
      'IMG_FEATURED',
      passed,
      passed ? w('IMG_FEATURED') : 0,
      passed ? 'Image à la une définie (partage social et Google Discover).' : 'Aucune image à la une.'
    );
  }

  // 22. IMG_ALT_100 (body images + featured image)
  {
    const featured = article.featuredImageAlt !== undefined && article.featuredImageId ? [{ alt: (article.featuredImageAlt || '').trim() }] : [];
    const all = [...contentImages, ...featured];
    const missing = all.filter((i) => !i.alt).length;
    const passed = missing === 0;
    push(
      'IMG_ALT_100',
      passed,
      passed ? w('IMG_ALT_100') : 0,
      all.length === 0 ? 'Aucune image à vérifier.' : passed ? `${all.length} image(s), toutes avec un texte alternatif.` : `${missing} image(s) sur ${all.length} sans texte alternatif.`
    );
  }

  // 23. IMG_WEBP_DERIVATIVE
  {
    const total = contentImages.length;
    const ok = contentImages.filter((i) => i.optimized).length;
    const passed = ok === total;
    push(
      'IMG_WEBP_DERIVATIVE',
      passed,
      passed ? w('IMG_WEBP_DERIVATIVE') : 1,
      total === 0 ? 'Aucune image dans le contenu.' : passed ? `${total} image(s) servies en WebP/AVIF.` : `${total - ok} image(s) sur ${total} sans version WebP/AVIF.`
    );
  }

  // 24. TECH_CANONICAL_VALID (empty = automatic self-reference)
  {
    const canonical = (article.canonicalUrl || '').trim();
    const https = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(canonical);
    const pointsElsewhere =
      https && article.selfCanonicalUrl && normalizePath(canonical.replace(SITE_HOST, '')) !== selfPath && SITE_HOST.test(canonical);
    const external = https && !SITE_HOST.test(canonical);
    const passed = !canonical || (https && !pointsElsewhere && !external);
    push(
      'TECH_CANONICAL_VALID',
      passed,
      passed ? w('TECH_CANONICAL_VALID') : 0,
      !canonical
        ? `Canonique automatique vers l’article : ${article.selfCanonicalUrl || 'URL de l’article'}.`
        : !https
          ? `Canonique « ${canonical} » invalide : URL absolue en HTTPS requise.`
          : pointsElsewhere || external
            ? `La canonique pointe vers ${canonical} : cet article ne sera pas indexé.`
            : 'Canonique HTTPS auto-référencée.',
      pointsElsewhere || external ? 'Laissez la canonique vide (automatique) sauf duplication volontaire.' : undefined
    );
  }

  // 25. TECH_HREFLANG_READY (robots tokens parsed: "noindex" is not "index")
  {
    const robots = (article.robotsDirective || 'index,follow').toLowerCase();
    const tokens = robots.split(/[\s,]+/).filter(Boolean);
    const noindex = tokens.includes('noindex') || tokens.includes('none');
    const nofollow = tokens.includes('nofollow') || tokens.includes('none');
    const passed = !noindex && !nofollow;
    const paired = Boolean(article.hasTranslationSibling);
    push(
      'TECH_HREFLANG_READY',
      passed,
      passed ? w('TECH_HREFLANG_READY') : 0,
      noindex
        ? `Directive « ${robots} » : l’article est exclu de Google.`
        : nofollow
          ? `Directive « ${robots} » : les liens de l’article ne transmettent rien.`
          : paired
            ? 'Indexable, version FR/EN liée (hreflang émis).'
            : 'Indexable. Pas encore de version traduite liée.',
      noindex || nofollow ? 'Repassez la directive robots sur « index, follow » avant publication.' : undefined
    );
  }

  // 26. SCH_BLOGPOSTING (canonical is automatic, description falls back to the excerpt)
  {
    const titleVal = (article.seoTitle || article.title || '').trim();
    const descVal = (article.metaDescription || article.excerpt || '').trim();
    const missing = [!titleVal && 'titre', !descVal && 'description ou extrait', !article.featuredImageId && 'image'].filter(Boolean) as string[];
    const passed = Boolean(titleVal && descVal);
    push(
      'SCH_BLOGPOSTING',
      passed,
      passed ? (article.featuredImageId ? w('SCH_BLOGPOSTING') : w('SCH_BLOGPOSTING') - 1) : 2,
      passed
        ? missing.length
          ? 'BlogPosting et BreadcrumbList valides ; ajoutez une image pour l’éligibilité aux résultats enrichis.'
          : 'BlogPosting et BreadcrumbList complets (titre, description, image, auteur, dates).'
        : `BlogPosting incomplet : ${missing.join(', ')} manquant(s).`
    );
  }

  // 27. SCH_FAQ_CONDITIONAL
  {
    if (!faqItems) {
      push('SCH_FAQ_CONDITIONAL', true, w('SCH_FAQ_CONDITIONAL'), 'Pas de bloc FAQ : aucun schéma FAQPage attendu.');
    } else {
      const valid = faqItems.filter((i) => i.question && i.answer);
      const incomplete = faqItems.length - valid.length;
      const passed = valid.length >= 2 && incomplete === 0;
      push(
        'SCH_FAQ_CONDITIONAL',
        passed,
        passed ? w('SCH_FAQ_CONDITIONAL') : valid.length > 0 ? 1 : 0,
        passed
          ? `${valid.length} questions-réponses complètes, publiées en FAQPage.`
          : incomplete > 0
            ? `${incomplete} question(s) sans réponse ou sans intitulé dans la FAQ.`
            : `FAQ avec ${valid.length} question : 2 minimum pour un schéma utile.`,
        'Complétez chaque question avec une réponse de 40 à 60 mots.'
      );
    }
  }

  // Aggregates
  const EDITORIAL_CATEGORIES = ['CONTENT_QUALITY', 'KEYWORD_PLACEMENT'];
  let totalEarned = 0;
  let totalMax = 0;
  let techEarned = 0;
  let techMax = 0;
  let editEarned = 0;
  let editMax = 0;
  let passedCount = 0;
  let failedCount = 0;
  let advisoryCount = 0;
  const categoryScores: Record<string, { earned: number; max: number; percentage: number; passedCount: number; totalCount: number }> = {};

  for (const res of results) {
    totalEarned += res.scoreEarned;
    totalMax += res.maxScore;
    if (EDITORIAL_CATEGORIES.includes(res.category)) {
      editEarned += res.scoreEarned;
      editMax += res.maxScore;
    } else {
      techEarned += res.scoreEarned;
      techMax += res.maxScore;
    }
    if (res.passed) passedCount++;
    else failedCount++;
    if (res.isAdvisory) advisoryCount++;
    if (!categoryScores[res.category]) categoryScores[res.category] = { earned: 0, max: 0, percentage: 0, passedCount: 0, totalCount: 0 };
    categoryScores[res.category].earned += res.scoreEarned;
    categoryScores[res.category].max += res.maxScore;
    categoryScores[res.category].totalCount += 1;
    if (res.passed) categoryScores[res.category].passedCount += 1;
  }
  for (const cat in categoryScores) {
    const c = categoryScores[cat];
    c.percentage = c.max > 0 ? Math.round((c.earned / c.max) * 100) : 100;
  }

  return {
    overallScore: totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 100,
    technicalScore: techMax > 0 ? Math.round((techEarned / techMax) * 100) : 100,
    editorialScore: editMax > 0 ? Math.round((editEarned / editMax) * 100) : 100,
    passedRulesCount: passedCount,
    failedRulesCount: failedCount,
    advisoryCount,
    categoryScoresJson: categoryScores,
    results
  };
}
