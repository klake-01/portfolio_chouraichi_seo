/**
 * 4-Layer Server-Side Zero-Cost Guard & Free AI Provider Adapters
 * Strict 0.00 USD token enforcement. Zero paid fallbacks permitted.
 */

export interface OpenRouterPricing {
  prompt?: string | number;
  completion?: string | number;
  request?: string | number;
  image?: string | number;
}

export interface OpenRouterModelItem {
  id: string;
  name: string;
  description?: string;
  context_length?: number;
  pricing?: OpenRouterPricing;
}

export interface FreeModelSummary {
  id: string;
  name: string;
  provider: 'OPENROUTER' | 'GEMINI';
  contextLength?: number;
  isFree: boolean;
  cooldownUntil?: number | null;
}

// Explicit server-side allowlist of Gemini free-tier model families
export const GEMINI_FREE_ALLOWLIST = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemma-3-27b-it',
  'gemma-2-9b-it',
];

/**
 * Layer 1: Strict Pricing Dimension Inspection
 */
export function isOpenRouterModelStrictlyFree(model: OpenRouterModelItem): boolean {
  if (!model) return false;
  
  // Must end in :free or explicitly have all zero pricing
  const isFreeSuffix = model.id.endsWith(':free');

  if (!model.pricing) {
    return isFreeSuffix;
  }

  const promptCost = Number(model.pricing.prompt ?? (isFreeSuffix ? 0 : 1));
  const completionCost = Number(model.pricing.completion ?? (isFreeSuffix ? 0 : 1));
  const requestCost = Number(model.pricing.request ?? 0);
  const imageCost = Number(model.pricing.image ?? 0);

  return (
    promptCost === 0 &&
    completionCost === 0 &&
    requestCost === 0 &&
    imageCost === 0
  );
}

export function isGeminiModelFree(modelId: string): boolean {
  if (!modelId) return false;
  const cleanId = modelId.replace(/^models\//, '').toLowerCase();
  return GEMINI_FREE_ALLOWLIST.some(allowed => cleanId.includes(allowed.toLowerCase()));
}

/**
 * Layer 2: Unified Zero-Cost Validator for any provider model
 */
export function validateZeroCostModel(provider: 'OPENROUTER' | 'GEMINI', modelId: string, modelData?: any): boolean {
  if (provider === 'OPENROUTER') {
    if (modelData) {
      return isOpenRouterModelStrictlyFree(modelData);
    }
    // If checking modelId string alone
    return modelId.endsWith(':free');
  }
  if (provider === 'GEMINI') {
    return isGeminiModelFree(modelId);
  }
  return false;
}

/**
 * Prompt generation with 12-point Anti-Slop rubric and Moroccan/MENA context
 */
export interface AuditFindingInput {
  ruleId: string;
  category?: string;
  finding: string;
  recommendation?: string;
}

export interface EditorialPromptContext {
  title?: string;
  targetKeyword?: string;
  language?: 'fr' | 'en';
  category?: string;
  currentContent?: string;
  instructions?: string;
  /** SEO_AUDIT_FIX inputs */
  auditFindings?: AuditFindingInput[];
  seoTitle?: string;
  metaDescription?: string;
  excerpt?: string;
  headings?: string[];
  wordCount?: number;
  hasFaq?: boolean;
  slug?: string;
  /** Numbered article digest (editor blocks) and link targets for SEO_AUDIT_FIX. */
  blocks?: DigestBlock[];
  existingLinks?: string[];
  linkTargets?: Array<{ url: string; title: string; type: string; keyword?: string }>;
}

export interface DigestBlock {
  i: number;
  type: string;
  level?: number;
  text?: string;
  items?: string[];
  alt?: string;
  caption?: string;
}

/** Shared SEO rulebook injected into audit-driven prompts (mirrors seoScoringEngine rules). */
export const SEO_RULEBOOK_FR = `Référentiel SEO (identique au moteur d'audit déterministe) :
- Balise title : 50 à 60 caractères, mot-clé principal au début, marque " | Yassine Chouraichi" seulement si la longueur le permet.
- Meta description : 120 à 155 caractères, verbe d'action, mot-clé principal, bénéfice concret.
- Un seul H1 (le titre de l'article) contenant le sujet principal ; aucun H1 dans le corps.
- Hiérarchie Hn séquentielle : H2 puis H3 (jamais de saut H2 -> H4).
- Le mot-clé principal apparaît naturellement dans les 150 premiers mots.
- Au moins deux sous-titres H2/H3 couvrent le mot-clé principal, les secondaires ou des questions utilisateur.
- Profondeur : 800 mots ou plus pour un guide ; paragraphes de moins de 140 mots, listes et tableaux pour la lisibilité mobile.
- Aucune densité de mot-clé imposée ; jamais plus de 3 répétitions exactes dans un même paragraphe.
- Maillage : au moins 2 pages internes distinctes liées dans le texte (les boutons CTA ne comptent pas), ancres descriptives (jamais "cliquez ici").
- Balise title et meta description uniques : jamais identiques à celles d'un autre article.
- Images : texte alternatif descriptif sur chaque image.
- FAQ : questions réelles des internautes, réponses de 40 à 60 mots (données structurées FAQPage).
- Zéro cliché d'IA, zéro statistique inventée : si un chiffre manque, écrire [DONNÉE À VÉRIFIER].`;

export const SEO_RULEBOOK_EN = `SEO rulebook (identical to the deterministic audit engine):
- Title tag: 50-60 characters, primary keyword first, brand " | Yassine Chouraichi" only if length allows.
- Meta description: 120-155 characters, action verb, primary keyword, concrete benefit.
- Exactly one H1 (the article title) containing the main topic; no H1 inside the body.
- Sequential heading hierarchy: H2 then H3 (never H2 -> H4).
- Primary keyword appears naturally within the first 150 words.
- At least two H2/H3 subheadings cover the primary keyword, secondary keywords or user questions.
- Depth: 800+ words for a guide; paragraphs under 140 words, lists and tables for mobile reading.
- No fixed keyword density; never more than 3 exact repetitions in one paragraph.
- Linking: at least 2 distinct internal pages linked in the body (CTA buttons do not count), descriptive anchors (never "click here").
- Title tag and meta description must be unique: never identical to another article.
- Images: descriptive alt text on every image.
- FAQ: real user questions, 40-60 word answers (FAQPage structured data).
- No AI clichés, no invented statistics: if a figure is missing write [VERIFY DATA].`;

function formatDigest(blocks: DigestBlock[] = []): string {
  return blocks
    .map((b) => {
      if (b.type === 'heading') return `[${b.i}] H${b.level || 2}: ${b.text || ''}`;
      if (b.type === 'paragraph') return `[${b.i}] P: ${b.text || ''}`;
      if (b.type === 'blockquote') return `[${b.i}] QUOTE: ${b.text || ''}`;
      if (b.type === 'callout') return `[${b.i}] CALLOUT: ${b.text || ''}`;
      if (b.type === 'bulletList' || b.type === 'orderedList' || b.type === 'keyTakeaways')
        return `[${b.i}] LIST:\n${(b.items || []).map((it, k) => `    (${k}) ${it}`).join('\n')}`;
      if (b.type === 'image') return `[${b.i}] IMAGE alt="${b.alt || ''}" caption="${b.caption || ''}"`;
      if (b.type === 'faq') return `[${b.i}] FAQ: ${(b.items || []).join(' | ')}`;
      return `[${b.i}] ${b.type.toUpperCase()}`;
    })
    .join('\n');
}

function buildAuditFixPrompt(context: EditorialPromptContext): string {
  const isFr = (context.language || 'fr') === 'fr';
  const findings = (context.auditFindings || [])
    .map((f, i) => `${i + 1}. [${f.ruleId}] ${f.finding}${f.recommendation ? ` -> ${f.recommendation}` : ''}`)
    .join('\n');
  const targets = (context.linkTargets || [])
    .map((t) => `- ${t.url} — ${t.title} (${t.type})${t.keyword ? ` [${t.keyword}]` : ''}`)
    .join('\n');
  const digest = formatDigest(context.blocks);
  const L = (fr: string, en: string) => (isFr ? fr : en);

  return `${isFr ? SEO_RULEBOOK_FR : SEO_RULEBOOK_EN}

${L('ARTICLE', 'ARTICLE')}
- ${L('Langue', 'Language')}: ${isFr ? 'français' : 'English'}
- H1: ${context.title || ''}
- Slug: ${context.slug || ''}
- ${L('Mot-clé principal', 'Primary keyword')}: ${context.targetKeyword || L('(non assigné)', '(not assigned)')}
- ${L('Balise title', 'Title tag')} (${(context.seoTitle || '').length} car.): ${context.seoTitle || L('(vide, le H1 est utilisé)', '(empty, H1 is used)')}
- Meta description (${(context.metaDescription || '').length} car.): ${context.metaDescription || L('(vide)', '(empty)')}
- ${L('Chapô', 'Excerpt')}: ${context.excerpt || L('(vide)', '(empty)')}
- ${L('Mots', 'Words')}: ${context.wordCount ?? 0}

${L('CONTENU — blocs numérotés (le texte des blocs utilise le markdown inline, les liens sont [ancre](url))', 'CONTENT — numbered blocks (inline markdown, links are [anchor](url))')}
${digest || L('(article vide)', '(empty article)')}

${L('LIENS DÉJÀ PRÉSENTS', 'EXISTING LINKS')}: ${(context.existingLinks || []).join(', ') || L('aucun', 'none')}

${L('PAGES DU SITE QUE L’ARTICLE PEUT LIER (seules URLs autorisées pour addLink)', 'SITE PAGES THE ARTICLE MAY LINK TO (the only URLs allowed in addLink)')}
${targets || L('(aucune)', '(none)')}

${L('RÈGLES EN ÉCHEC À CORRIGER', 'FAILING RULES TO FIX')}
${findings || L('(aucune)', '(none)')}

${L('MÉTHODE', 'METHOD')}
${L(
  `1. Corrige UNIQUEMENT les règles listées, avec la plus petite modification possible. Ne réécris jamais l’article.
2. Choisis l’opération la plus précise :
   - setField : "field" vaut "seoTitle" pour la balise title (50–60 car., mot-clé au début, marque possible en fin), "metaDescription" (120–155 car., verbe d’action, bénéfice), "title" pour le H1 visible (contient le sujet, JAMAIS de marque ni de « | »), "excerpt" pour le chapô.
   - replaceText : reformule un passage existant. "find" = copie EXACTE (caractère près) d’un extrait du bloc indiqué ; "replace" = le nouveau texte. Pour une liste, indique "item".
   - addLink : maillage interne. "phrase" = 2 à 8 mots copiés EXACTEMENT dans le bloc indiqué, qui décrivent naturellement la page cible ; "url" = une URL de la liste ci-dessus, jamais une autre. 2 à 4 liens au total, une seule fois par page cible, jamais dans un titre ni dans un passage déjà lié.
   - insertBlocks : seulement pour CNT_DEPTH, KW_SUBHEADING_COV ou une FAQ absente. "after" = numéro du bloc après lequel insérer (le plus pertinent pour le sujet, pas la fin par défaut ; -1 = tout début). Le contenu doit prolonger ce qui précède, être spécifique au sujet de cet article, ne pas répéter un passage existant, ne contenir aucun chiffre, client ou étude inventé. Si une information manque, n’ajoute pas le passage.
   - setImageAlt : texte alternatif descriptif (5–125 car.) pour un bloc IMAGE sans alt.
   - manual : ce qui exige une action humaine (image à la une, mot-clé à assigner, canonique, slug, page cible absente).
3. Écris dans la langue de l’article, avec le ton et le vocabulaire de l’article.
4. Chaque correction indique "ruleId" et une "rationale" courte et concrète.`,
  `1. Fix ONLY the listed rules, with the smallest possible change. Never rewrite the article.
2. Pick the most precise operation:
   - setField: "field" is "seoTitle" for the title tag (50-60 chars, keyword first, brand allowed at the end), "metaDescription" (120-155 chars, action verb, benefit), "title" for the visible H1 (contains the topic, NEVER a brand or "|"), "excerpt" for the intro.
   - replaceText: rephrase an existing passage. "find" = EXACT copy of a passage of the given block; "replace" = new text. For a list, give "item".
   - addLink: internal linking. "phrase" = 2-8 words copied EXACTLY from the given block that naturally describe the target page; "url" = one URL from the list above, never another. 2-4 links in total, once per target page, never inside a heading or an already linked passage.
   - insertBlocks: only for CNT_DEPTH, KW_SUBHEADING_COV or a missing FAQ. "after" = number of the block to insert after (the most relevant one, not the end by default; -1 = very start). Content must continue what precedes it, be specific to this article's topic, not repeat existing text, contain no invented figure, client or study. If information is missing, do not add the passage.
   - setImageAlt: descriptive alt text (5-125 chars) for an IMAGE block without alt.
   - manual: anything needing a human action (featured image, keyword assignment, canonical, slug, missing target page).
3. Write in the article's language, tone and vocabulary.
4. Every fix has a "ruleId" and a short, concrete "rationale".`
)}

${L('Réponds UNIQUEMENT par un objet JSON valide, sans texte autour ni bloc markdown', 'Reply ONLY with a valid JSON object, no surrounding text, no markdown fence')}:
{
  "summary": "string",
  "fixes": [
    { "ruleId": "META_TITLE_DISPLAY", "op": "setField", "field": "seoTitle", "value": "string", "rationale": "string" },
    { "ruleId": "META_DESC_DISPLAY", "op": "setField", "field": "metaDescription", "value": "string", "rationale": "string" },
    { "ruleId": "KW_IN_OPENING", "op": "replaceText", "block": 0, "find": "exact passage", "replace": "string", "rationale": "string" },
    { "ruleId": "LNK_CONTEXTUAL_OUT", "op": "addLink", "block": 4, "phrase": "exact words", "url": "/one/of/the/listed/urls/", "rationale": "string" },
    { "ruleId": "KW_SUBHEADING_COV", "op": "insertBlocks", "after": 7, "blocks": [ { "type": "heading", "level": 2, "text": "string" }, { "type": "paragraph", "text": "string" }, { "type": "bulletList", "items": ["string"] } ], "rationale": "string" },
    { "ruleId": "IMG_ALT_100", "op": "setImageAlt", "block": 9, "alt": "string", "rationale": "string" },
    { "ruleId": "IMG_FEATURED", "op": "manual", "rationale": "string" }
  ]
}`;
}

export function buildEditorialPrompt(
  operationType: string,
  targetField: string,
  context: EditorialPromptContext
): { system: string; user: string } {
  const lang = context.language || 'fr';
  const isFr = lang === 'fr';

  const antiSlopGuidelines = isFr
    ? `Règles éditoriales strictes :
- INTERDICTION FORMELLE des clichés et platitudes d'IA ("Dans un monde numérique en constante évolution", "Il est indéniable que", "De nos jours", "En conclusion", "En somme").
- Style percutant, technique, concret, orienté autorité SEO et expérience terrain.
- Spécificités marché pertinentes : intégrer la réalité du marché marocain et MENA (paiement CMI, régulation CNDP Loi 09-08, écosystème e-commerce et B2B Casablanca/Rabat) lorsque pertinent.
- Ne pas inventer de faux chiffres ou fausses études. Si une donnée empirique manque, indiquer clairement "[DONNÉE À VÉRIFIER : précision nécessaire]".
- Pas d'emojis superflus. Rédiger en markdown sémantique (H2, H3, listes à puces concises).`
    : `Strict editorial standards:
- STRICTLY FORBIDDEN: AI clichés and hollow filler ("In today's fast-paced digital world", "Needless to say", "In conclusion", "To sum up").
- High technical depth, decisive tone, concrete practical examples.
- Do not invent fake statistics or unverified client data. If empirical data is needed, explicitly insert "[VERIFY DATA: empirical metric needed]".
- Zero decorative emojis. Use semantic markdown.`;

  const system = `Tu es le rédacteur en chef et consultant SEO senior pour Yassine CHOURAICHI (yassinechouraichi.com / chouraichi-seo.com).
Tu génères du contenu éditorial de niveau expert, hautement informatif et sans blabla.
${antiSlopGuidelines}`;

  if ((operationType || '').toUpperCase() === 'SEO_AUDIT_FIX') {
    return { system, user: buildAuditFixPrompt(context) };
  }

  let user = `Opération demandée : ${operationType} (Champ cible : ${targetField})\n`;
  if (context.title) user += `Titre de l'article : ${context.title}\n`;
  if (context.targetKeyword) user += `Mot-clé principal : ${context.targetKeyword}\n`;
  if (context.category) user += `Catégorie : ${context.category}\n`;
  if (context.instructions) user += `Instructions spécifiques : ${context.instructions}\n`;
  if (context.currentContent) user += `Contenu existant / Extrait de travail :\n"""\n${context.currentContent.slice(0, 3000)}\n"""\n`;

  // Specialized operational prompt templates for superior SEO & editorial precision
  const op = (operationType || '').toUpperCase();
  const field = (targetField || '').toLowerCase();

  if (op.includes('OUTLINE') || field === 'outline') {
    user += isFr
      ? `\nConsigne de structure : Génère un plan éditorial complet, logique et percutant.
Structure :
- 3 à 5 sections H2 majeures abordant les facettes indispensables de la thématique.
- 2 à 3 sous-sections H3 par H2 pour apporter de la profondeur technique et répondre aux intentions de recherche (Search Intent).
- Indique pour chaque H2 l'intention utilisateur ciblée (Informatif, Commercial, Transactionnel).
Format attendu : Markdown strict avec ## pour les H2 et ### pour les H3.`
      : `\nOutline Guidelines: Generate a comprehensive, intent-driven content outline.
Structure:
- 3 to 5 major H2 sections covering all essential topic facets.
- 2 to 3 H3 subheadings per H2 for technical depth and search intent coverage.
Expected format: Semantic markdown with ## for H2 and ### for H3.`;
  } else if (op.includes('TITLE') || field === 'seotitle' || field === 'title') {
    user += isFr
      ? `\nConsigne de titre SEO : Génère exactement 5 propositions de titres alternatifs numérotés de 1 à 5.
Règles strictes :
- Longueur impérative : entre 50 et 60 caractères (espaces compris).
- Inclure impérativement le mot-clé principal au début ou au milieu.
- Accrocheur, professionnel, orienté CTR sans formulation putaclic ou racoleuse.
- Terminer chaque proposition par " | Yassine Chouraichi" si le nombre de caractères le permet.`
      : `\nSEO Title Guidelines: Generate exactly 5 numbered alternative titles.
Strict rules:
- Length: strictly 50 to 60 characters.
- Must include the target keyword naturally.
- High CTR, authoritative, zero clickbait.`;
  } else if (op.includes('META') || field === 'metadescription') {
    user += isFr
      ? `\nConsigne de méta-description : Génère exactement 3 propositions de méta-descriptions numérotées de 1 à 3.
Règles strictes :
- Longueur impérative : entre 120 et 155 caractères (espaces compris).
- Commencer par un verbe d'action incitatif (Découvrez, Optimisez, Identifiez, etc.).
- Intégrer le mot-clé principal et une proposition de valeur concrète.`
      : `\nMeta Description Guidelines: Generate exactly 3 numbered proposals.
Strict rules:
- Length: strictly 120 to 155 characters.
- Start with an action verb, include target keyword and value proposition.`;
  } else if (op.includes('FAQ') || field.includes('faq')) {
    user += isFr
      ? `\nConsigne FAQ Schema : Rédige 4 paires Questions / Réponses hautement qualifiées.
Règles :
- Les questions doivent correspondre aux "Autres questions posées" (PAA) courantes sur Google.
- Chaque réponse doit faire 2 à 3 phrases concises et affirmatives (40 à 60 mots), parfaites pour l'extraction en Position Zéro et le schéma FAQPage.
Format : Q: [Question] suivi de R: [Réponse].`
      : `\nFAQ Guidelines: Write 4 high-intent Question/Answer pairs.
Rules:
- Concise, direct answers (40-60 words each), optimized for Google FAQPage rich snippets.`;
  } else if (op.includes('POLISH') || op.includes('DIFF') || op.includes('SLOP')) {
    user += isFr
      ? `\nConsigne d'amélioration & Anti-Slop :
- Supprime toute formule creuse ou répétitive.
- Raccourcis les phrases inutilement longues.
- Renforce la précision technique et le dynamisme du propos.
- Conserve fidèlement les faits et les mots-clés.`
      : `\nPolish & Anti-Slop Guidelines:
- Remove passive voice, fluff, and generic buzzwords.
- Tighten sentences for crisp reading rhythm and technical accuracy.`;
  } else {
    user += isFr
      ? `\nConsigne de rédaction de section : Rédige le contenu en markdown sémantique (paragraphes, listes ou tableaux si pertinent).
- Réponds directement au sujet dès la première ligne.
- Apporte des arguments chiffrés, des exemples concrets et des bonnes pratiques applicables immédiatement.`
      : `\nSection Guidelines: Write authoritative content in semantic markdown with concrete examples and practical takeaways.`;
  }

  user += `\nFournis uniquement le texte proposé pour le champ "${targetField}", optimisé et prêt à la relecture humaine.`;

  return { system, user };
}

/**
 * Execute completion via OpenRouter with allow_fallbacks: false (Layer 3)
 */
export async function executeOpenRouterCompletion(options: {
  apiKey: string;
  modelId: string;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
  temperature?: number;
  /** Upper bound on generated tokens (keeps reasoning models from rambling). */
  maxTokens?: number;
}): Promise<{ text: string; promptTokens: number; completionTokens: number; latencyMs: number }> {
  const { apiKey, modelId, systemPrompt, userPrompt, timeoutMs = 45000, temperature = 0.7, maxTokens } = options;

  // Layer 2 live verification
  if (!validateZeroCostModel('OPENROUTER', modelId)) {
    throw new Error(`403 PAID_MODEL_FORBIDDEN: Model "${modelId}" is not a verified zero-cost model.`);
  }

  const startTime = Date.now();
  // A dropped socket (UND_ERR_SOCKET "other side closed") is transient: retry once while budget remains.
  for (let attempt = 0; ; attempt++) {
    try {
      return await streamOpenRouterOnce({ apiKey, modelId, systemPrompt, userPrompt, temperature, maxTokens, timeoutMs: timeoutMs - (Date.now() - startTime), startTime });
    } catch (err: any) {
      const transient = /fetch failed|other side closed|ECONNRESET|socket/i.test(`${err?.message} ${err?.cause?.code} ${err?.cause?.message}`);
      if (!transient || attempt >= 1 || timeoutMs - (Date.now() - startTime) < 20000) {
        const cause = err?.cause?.code ? ` (${err.cause.code})` : '';
        throw new Error(`${err?.message || err}${cause}`);
      }
    }
  }
}

/**
 * One streamed OpenRouter call. Streaming matters: on long prompts free models think for 40-90 s
 * before the first token, and a non-streamed request sits idle long enough for the connection to
 * be dropped. The SSE stream carries keep-alive comments, so the socket stays open.
 */
async function streamOpenRouterOnce(options: {
  apiKey: string;
  modelId: string;
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxTokens?: number;
  timeoutMs: number;
  startTime: number;
}): Promise<{ text: string; promptTokens: number; completionTokens: number; latencyMs: number }> {
  const { apiKey, modelId, systemPrompt, userPrompt, temperature, maxTokens, timeoutMs, startTime } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1000, timeoutMs));

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://chouraichi-seo.com',
        'X-Title': 'Y.CHOURAICHI SEO CMS',
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        stream: true,
        // Reasoning models: keep thinking short and out of the answer.
        reasoning: { effort: 'low', exclude: true },
        max_tokens: maxTokens || 2048,
        // Layer 3: STRICT PROHIBITION of provider-side paid fallbacks
        provider: {
          allow_fallbacks: false,
        },
      }),
      signal: controller.signal,
    });

    // timer stays armed until the body is read (slow models stream for minutes)

    if (res.status === 429) {
      throw new Error(`429 RATE_LIMITED: OpenRouter quota exhausted for free model ${modelId}`);
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter API error (${res.status}): ${errText}`);
    }

    if (!res.body) throw new Error('OpenRouter returned an empty stream');

    const decoder = new TextDecoder();
    let buffer = '';
    let text = '';
    let promptTokens = 0;
    let completionTokens = 0;
    for await (const chunk of res.body as any as AsyncIterable<Uint8Array>) {
      buffer += decoder.decode(chunk, { stream: true });
      let nl: number;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        // ": OPENROUTER PROCESSING" keep-alive comments and blank separators carry no data.
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') continue;
        let evt: any;
        try {
          evt = JSON.parse(payload);
        } catch {
          continue;
        }
        if (evt?.error) {
          const code = evt.error.code || 'stream';
          if (code === 429) throw new Error(`429 RATE_LIMITED: OpenRouter quota exhausted for free model ${modelId}`);
          throw new Error(`OpenRouter API error (${code}): ${evt.error.message || 'stream error'}`);
        }
        const delta = evt?.choices?.[0]?.delta?.content;
        if (typeof delta === 'string') text += delta;
        if (evt?.usage) {
          promptTokens = evt.usage.prompt_tokens || promptTokens;
          completionTokens = evt.usage.completion_tokens || completionTokens;
        }
      }
    }
    clearTimeout(timer);
    return { text, promptTokens, completionTokens, latencyMs: Date.now() - startTime };
  } catch (err: any) {
    clearTimeout(timer);
    throw err;
  }
}

/**
 * Execute completion via Google Gemini Free Tier
 */
export async function executeGeminiCompletion(options: {
  apiKey: string;
  modelId: string;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
  temperature?: number;
}): Promise<{ text: string; promptTokens: number; completionTokens: number; latencyMs: number }> {
  const { apiKey, modelId, systemPrompt, userPrompt, timeoutMs = 45000, temperature = 0.7 } = options;

  if (!validateZeroCostModel('GEMINI', modelId)) {
    throw new Error(`403 PAID_MODEL_FORBIDDEN: Model "${modelId}" is not in the Gemini free tier allowlist.`);
  }

  const startTime = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const cleanModel = modelId.replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          temperature,
        },
      }),
      signal: controller.signal,
    });

    // timer stays armed until the body is read (slow models stream for minutes)

    if (res.status === 429) {
      throw new Error(`429 RATE_LIMITED: Gemini quota exhausted for model ${modelId}`);
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    clearTimeout(timer);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const promptTokens = data?.usageMetadata?.promptTokenCount || 0;
    const completionTokens = data?.usageMetadata?.candidatesTokenCount || 0;
    const latencyMs = Date.now() - startTime;

    return { text, promptTokens, completionTokens, latencyMs };
  } catch (err: any) {
    clearTimeout(timer);
    throw err;
  }
}

/**
 * Mock completion generator for automated testing and offline environments
 */
export function generateMockAiCompletion(operationType: string, targetField: string, context: any) {
  const title = context?.title || 'Stratégie SEO B2B';
  const kw = context?.targetKeyword || 'audit seo maroc';

  if (operationType === 'SEO_AUDIT_FIX') {
    const text = JSON.stringify(buildMockAuditFix(context || {}), null, 2);
    return { text, promptTokens: 420, completionTokens: 380, latencyMs: 240 };
  }

  switch (operationType) {
    case 'METADATA_GEN':
      return {
        text: `Guide Stratégique : ${title} | Audit & ROI Mesurable\nDécouvrez comment structurer une stratégie d'acquisition organique éprouvée avec un focus sur le mot-clé ${kw}. Résultats mesurables et conformité CNDP.`,
        promptTokens: 120,
        completionTokens: 65,
        latencyMs: 150,
      };
    case 'OUTLINE_GEN':
      return {
        text: `## 1. Introduction technique à ${kw}\n## 2. Analyse concurrentielle sur le marché marocain\n## 3. Optimisations On-Page et maillage interne\n## 4. Mesure du ROI et conversion\n## 5. Foire aux Questions Spécialistes`,
        promptTokens: 200,
        completionTokens: 110,
        latencyMs: 210,
      };
    case 'FAQ_GEN':
      return {
        text: `### Quels sont les délais pour observer des résultats sur "${kw}" ?\nEn règle générale, les premiers gains de positions apparaissent entre 6 et 12 semaines après l'indexation des optimisations techniques.\n\n### Pourquoi prioriser le maillage interne ?\nLe maillage interne transmet le link equity vers les pages stratégiques tout en clarifiant l'arborescence pour Googlebot.`,
        promptTokens: 180,
        completionTokens: 140,
        latencyMs: 180,
      };
    default:
      return {
        text: `Section générée avec succès pour l'opération ${operationType}.\nOptimisation appliquée pour le mot-clé "${kw}" sans recours à des platitudes génériques. Conforme aux standards éditoriaux de Yassine CHOURAICHI.`,
        promptTokens: 150,
        completionTokens: 80,
        latencyMs: 160,
      };
  }
}


/**
 * Deterministic, rule-driven fix plan used offline and in tests. Mirrors the JSON contract
 * requested from real providers so the editor applies both the same way.
 */
/**
 * Test-key mode for SEO_AUDIT_FIX. Never writes prose: every fix is derived from the article's own
 * content (existing sentences, captions, headings) or from the real link targets, so a test key can
 * never inject fabricated text into a real article.
 */
const MOCK_STOPWORDS = new Set([
  'de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'en', 'au', 'aux', 'pour', 'par', 'sur', 'avec', 'dans', 'votre', 'vos',
  'the', 'of', 'and', 'for', 'to', 'in', 'on', 'with', 'a', 'an', 'your', 'our', 'how', 'what', 'chouraichi', 'yassine', 'y'
]);
const MOCK_CLICHES = [
  'En conclusion, ', 'En somme, ', 'Il convient de noter que ', 'Il est important de souligner que ', 'Force est de constater que ',
  'In conclusion, ', 'Needless to say, ', 'In summary, ', 'It is important to note that '
];
const stripMd = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
const foldAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function trimToSentence(text: string, min: number, max: number): string | null {
  const clean = stripMd(text);
  if (clean.length <= max) return clean.length >= min ? clean : null;
  const cut = clean.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (lastStop + 1 >= min) return cut.slice(0, lastStop + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  const t = `${cut.slice(0, lastSpace).replace(/[,;:\-–]+$/, '').trim()}…`;
  return t.length >= min && t.length <= max ? t : null;
}

/** Finds `words` inside a text, case/accent-insensitive, outside existing links; returns the exact casing. */
function findPhrase(text: string, phrase: string): string | null {
  const linkRanges: Array<[number, number]> = [];
  const re = /\[[^\]]+\]\([^)]+\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) linkRanges.push([m.index, m.index + m[0].length]);
  const hay = foldAccents(text);
  const needle = foldAccents(phrase);
  let at = hay.indexOf(needle);
  while (at !== -1) {
    const before = at === 0 ? ' ' : hay[at - 1];
    const after = at + needle.length >= hay.length ? ' ' : hay[at + needle.length];
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after) && !linkRanges.some(([s, e]) => at >= s && at < e)) {
      return text.slice(at, at + phrase.length);
    }
    at = hay.indexOf(needle, at + 1);
  }
  return null;
}

export function buildMockAuditFix(context: EditorialPromptContext) {
  const isFr = (context.language || 'fr') === 'fr';
  const L = (fr: string, en: string) => (isFr ? fr : en);
  const failing = new Set((context.auditFindings || []).map((f) => f.ruleId));
  const blocks = context.blocks || [];
  const fixes: any[] = [];
  const kw = (context.targetKeyword || '').trim();

  // Title tag: shorten or complete the existing title, never invent a new angle.
  if (failing.has('META_TITLE_DISPLAY') || failing.has('META_TITLE_PRESENT')) {
    const base = stripMd(context.seoTitle || context.title || '');
    let candidate: string | null = null;
    if (base.length > 60) {
      const sep = Math.max(base.lastIndexOf(' | ', 60), base.lastIndexOf(' : ', 60), base.lastIndexOf(': ', 60), base.lastIndexOf(' – ', 60));
      candidate = sep >= 40 ? base.slice(0, sep).trim() : base.slice(0, base.lastIndexOf(' ', 60)).trim();
    } else if (base.length < 50) {
      const withBrand = `${base} | Yassine Chouraichi`;
      if (withBrand.length <= 60) candidate = withBrand;
    }
    if (candidate && candidate !== (context.seoTitle || '') && candidate.length >= 50 && candidate.length <= 60) {
      fixes.push({ ruleId: failing.has('META_TITLE_PRESENT') ? 'META_TITLE_PRESENT' : 'META_TITLE_DISPLAY', op: 'setField', field: 'seoTitle', value: candidate, rationale: L('Titre existant ramené dans la zone 50–60 caractères.', 'Existing title brought into the 50-60 character window.') });
    }
  }

  // Meta description: built from the excerpt or the opening paragraphs, trimmed to 120–155 characters.
  if (failing.has('META_DESC_DISPLAY') || failing.has('META_DESC_PRESENT')) {
    const sources = [context.excerpt || '', ...blocks.filter((b) => b.type === 'paragraph').slice(0, 3).map((b) => b.text || '')];
    let meta: string | null = null;
    for (const src of sources) {
      meta = trimToSentence(src, 120, 155);
      if (meta) break;
    }
    if (!meta) meta = trimToSentence(sources.filter(Boolean).join(' '), 120, 155);
    if (meta && meta !== (context.metaDescription || '')) {
      fixes.push({ ruleId: failing.has('META_DESC_PRESENT') ? 'META_DESC_PRESENT' : 'META_DESC_DISPLAY', op: 'setField', field: 'metaDescription', value: meta, rationale: L('Reprise du chapô / de l’introduction, ajustée à 120–155 caractères.', 'Taken from the excerpt / introduction, fitted to 120-155 characters.') });
    }
  }

  // Internal links: phrases already present in the text that describe a real target page.
  if (failing.has('LNK_CONTEXTUAL_OUT') || failing.has('LNK_SILO_HUB')) {
    const existing = new Set((context.existingLinks || []).map((u) => u.toLowerCase()));
    const textBlocks: Array<{ block: number; item?: number; text: string }> = [];
    for (const b of blocks) {
      if (b.type === 'paragraph' || b.type === 'blockquote' || b.type === 'callout') textBlocks.push({ block: b.i, text: b.text || '' });
      if (b.type === 'bulletList' || b.type === 'orderedList' || b.type === 'keyTakeaways') (b.items || []).forEach((t, k) => textBlocks.push({ block: b.i, item: k, text: t }));
    }
    let added = 0;
    for (const target of context.linkTargets || []) {
      if (added >= 3) break;
      if (existing.has(target.url.toLowerCase())) continue;
      const titleWords = stripMd(target.title.split(/\s[|·–-]\s/)[0]).split(/\s+/).filter(Boolean);
      const candidates: string[] = [];
      if (target.keyword) candidates.push(target.keyword);
      for (let n = Math.min(4, titleWords.length); n >= 2; n--) {
        for (let s = 0; s + n <= titleWords.length; s++) {
          const words = titleWords.slice(s, s + n);
          const meaningful = words.filter((w) => !MOCK_STOPWORDS.has(foldAccents(w)) && w.length > 2);
          if (meaningful.length >= 2 && !MOCK_STOPWORDS.has(foldAccents(words[0])) && !MOCK_STOPWORDS.has(foldAccents(words[words.length - 1]))) {
            candidates.push(words.join(' ').replace(/[,:;.!?]+$/, ''));
          }
        }
      }
      let done = false;
      for (const c of candidates) {
        for (const tb of textBlocks) {
          const exact = findPhrase(tb.text, c);
          if (exact) {
            fixes.push({ ruleId: 'LNK_CONTEXTUAL_OUT', op: 'addLink', block: tb.block, ...(tb.item !== undefined ? { item: tb.item } : {}), phrase: exact, url: target.url, rationale: L(`« ${exact} » décrit la page ${target.url}.`, `"${exact}" describes ${target.url}.`) });
            added++;
            done = true;
            break;
          }
        }
        if (done) break;
      }
    }
    if (added < 2) {
      fixes.push({ ruleId: 'LNK_CONTEXTUAL_OUT', op: 'manual', rationale: L('Aucun autre passage ne décrit une page du site : sélectionnez une phrase dans l’éditeur puis « Lier » (Ctrl K).', 'No other passage describes a site page: select a phrase in the editor, then "Link" (Ctrl K).') });
    }
  }

  // Missing alt text: caption, else the section heading the image belongs to.
  if (failing.has('IMG_ALT_100')) {
    let heading = '';
    for (const b of blocks) {
      if (b.type === 'heading') heading = b.text || '';
      if (b.type === 'image' && !(b.alt || '').trim()) {
        const alt = stripMd(b.caption || heading || context.title || '').slice(0, 120);
        if (alt.length >= 5) fixes.push({ ruleId: 'IMG_ALT_100', op: 'setImageAlt', block: b.i, alt, rationale: L('Repris de la légende ou du sous-titre de la section.', 'Taken from the caption or the section heading.') });
      }
    }
  }

  // Clichés opening a sentence: removed, the sentence keeps its meaning.
  if (failing.has('CNT_NO_CLICHE')) {
    for (const b of blocks) {
      const text = b.text || '';
      for (const c of MOCK_CLICHES) {
        const at = text.indexOf(c);
        if (at !== -1 && text.length > at + c.length) {
          const next = text[at + c.length];
          fixes.push({ ruleId: 'CNT_NO_CLICHE', op: 'replaceText', block: b.i, find: `${c}${next}`, replace: next.toUpperCase(), rationale: L(`Suppression de « ${c.trim()} ».`, `Removed "${c.trim()}".`) });
        }
      }
    }
  }

  const manual: Record<string, [string, string]> = {
    KW_PRIMARY_ASSIGNED: ['Assignez un mot-clé principal dans l’onglet Mots-clés.', 'Assign a primary keyword in the Keywords tab.'],
    KW_IN_H1: [`Intégrez « ${kw || 'le mot-clé principal'} » au titre H1.`, `Work "${kw || 'the primary keyword'}" into the H1.`],
    KW_IN_OPENING: [`Mentionnez « ${kw || 'le sujet'} » dans les premières phrases.`, `Mention "${kw || 'the topic'}" in the opening sentences.`],
    KW_SUBHEADING_COV: ['Reformulez 2 sous-titres autour des questions de vos lecteurs.', 'Rephrase 2 subheadings around your readers’ questions.'],
    CNT_DEPTH: ['Approfondissez les sections existantes avec vos exemples réels.', 'Deepen existing sections with your real examples.'],
    IMG_FEATURED: ['Choisissez une image à la une dans l’onglet Médias.', 'Pick a featured image in the Media tab.'],
    HDG_SINGLE_H1: ['Passez les H1 du corps en H2.', 'Turn body H1s into H2s.'],
    HDG_SEQUENTIAL: ['Corrigez les sauts de niveau (H2 puis H3).', 'Fix skipped heading levels (H2 then H3).'],
    CNT_SCANNABILITY: ['Découpez les paragraphes de plus de 140 mots.', 'Split paragraphs longer than 140 words.'],
    LNK_DESCRIPTIVE_ANCHOR: ['Remplacez les ancres génériques par des ancres descriptives.', 'Replace generic anchors with descriptive ones.'],
    TECH_CANONICAL_VALID: ['Laissez la canonique vide (automatique) sauf duplication volontaire.', 'Leave the canonical empty (automatic) unless intentionally duplicated.'],
    TECH_HREFLANG_READY: ['Repassez l’indexation sur « index, follow ».', 'Set indexing back to "index, follow".'],
    URL_NO_CANNIBAL: ['Différenciez le mot-clé principal de l’autre page.', 'Differentiate the primary keyword from the other page.']
  };
  for (const id of Object.keys(manual)) {
    if (failing.has(id) && !fixes.some((f) => f.ruleId === id)) fixes.push({ ruleId: id, op: 'manual', rationale: manual[id][isFr ? 0 : 1] });
  }

  const auto = fixes.filter((f) => f.op !== 'manual').length;
  return {
    simulated: true,
    summary: L(
      `${auto} correction(s) tirée(s) du contenu existant et ${fixes.length - auto} action(s) manuelle(s). Branchez une vraie clé IA dans Paramètres pour des réécritures.`,
      `${auto} fix(es) taken from existing content and ${fixes.length - auto} manual action(s). Connect a real AI key in Settings for rewrites.`
    ),
    fixes
  };
}

// ---------------------------------------------------------------------------
// Live OpenRouter free catalogue. Free models are frequently withdrawn or turned paid, so a
// fixed list goes stale; the public /models endpoint (no key needed) gives the real pricing.
// ---------------------------------------------------------------------------
let openRouterCatalog: { at: number; models: FreeModelSummary[] } | null = null;

/** Strictly free (all prices 0, ":free" id), text-output models, best candidates first. Null when unreachable. */
export async function getOpenRouterFreeModels(): Promise<FreeModelSummary[] | null> {
  if (openRouterCatalog && Date.now() - openRouterCatalog.at < 60 * 60 * 1000) return openRouterCatalog.models;
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json: any = await res.json();
    // Plain instruction models answer a JSON contract faster than vision/reasoning/preview variants.
    const rank = (id: string, ctx: number) =>
      (/(gemma|instruct|-it\b|llama|qwen|mistral)/i.test(id) ? 6 : 0) +
      (/(ultra|super|deepseek)/i.test(id) ? 2 : 0) +
      (ctx >= 128000 ? 1 : 0) -
      (/(preview|omni|reasoning|-vl\b|vl:)/i.test(id) ? 4 : 0);
    const models: FreeModelSummary[] = (json?.data || [])
      .filter((m: any) => m?.id?.endsWith(':free') && isOpenRouterModelStrictlyFree(m))
      .filter((m: any) => (m.architecture?.output_modalities || ['text']).includes('text'))
      // Very small models cannot follow the JSON audit-fix contract reliably.
      .filter((m: any) => !/(\b0\.\d+b|\b1(\.\d)?b|\b2b|\b3b)\b/i.test(m.id))
      .sort((a: any, b: any) => rank(b.id, b.context_length || 0) - rank(a.id, a.context_length || 0) || (b.context_length || 0) - (a.context_length || 0))
      .map((m: any) => ({
        id: m.id,
        name: String(m.name || m.id).replace(/\s*\(free\)\s*$/i, ''),
        provider: 'OPENROUTER',
        contextLength: m.context_length || 0,
        isFree: true
      }));
    if (!models.length) throw new Error('empty catalogue');
    openRouterCatalog = { at: Date.now(), models };
    return models;
  } catch {
    return openRouterCatalog?.models || null;
  }
}
