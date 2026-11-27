const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

function inferPageType(rawType, urlPath) {
  const lower = String(rawType || '').toLowerCase();
  if (lower.includes('home')) return 'HOME';
  if (lower.includes('mother')) return 'MOTHER_HUB';
  if (lower.includes('child') || lower.includes('silo')) return 'CHILD_SILO';
  if (lower.includes('legal') || lower.includes('compliance')) return 'LEGAL';
  if (urlPath.includes('/pricing') || urlPath.includes('/book-a-call')) return 'CONVERSION';
  if (urlPath.includes('/blog')) return 'BLOG_INDEX';
  return 'CHILD_SILO';
}

function inferSiloPath(urlPath, language) {
  if (urlPath.includes('/seo/')) return language === 'en' ? '/en/seo/' : '/seo/';
  if (urlPath.includes('/web-development/')) {
    return language === 'en' ? '/en/web-development/' : '/web-development/';
  }
  return language === 'en' ? '/en/' : '/';
}

async function main() {
  console.log('==> Seeding CMS categories, SEO rules, CTAs, AI slots & 62 site_pages...');

  // 1. Bilingual Categories
  const categories = [
    { name: 'SEO Technique & Core Web Vitals', slug: 'seo-technique', language: 'fr', siloPath: '/seo/referencement-technique/', description: 'Crawl, indexation, architecture, Core Web Vitals et données structurées.' },
    { name: 'Stratégie SEO & Croissance', slug: 'strategie-seo', language: 'fr', siloPath: '/seo/', description: 'Acquisition organique, maillage sémantique et stratégie éditoriale.' },
    { name: 'Développement Web & Architecture', slug: 'developpement-web', language: 'fr', siloPath: '/web-development/', description: 'React, TypeScript, Next.js, performance web et intégration CMI.' },
    { name: 'E-Commerce & Conversion', slug: 'ecommerce-conversion', language: 'fr', siloPath: '/seo/seo-ecommerce/', description: 'Fiches produits, paiement CMI et optimisation du tunnel de vente.' },
    { name: 'Technical SEO & Web Performance', slug: 'technical-seo', language: 'en', siloPath: '/en/seo/technical-seo/', description: 'Crawlability, indexation, Core Web Vitals and structured data engineering.' },
    { name: 'Organic Growth & Search Strategy', slug: 'seo-strategy', language: 'en', siloPath: '/en/seo/', description: 'Topical authority, keyword research and editorial SEO strategy.' },
    { name: 'Custom Web Engineering', slug: 'web-engineering', language: 'en', siloPath: '/en/web-development/', description: 'React, TypeScript, SaaS portals and sub-second frontend architectures.' },
    { name: 'Ecommerce SEO & Conversion', slug: 'ecommerce-seo', language: 'en', siloPath: '/en/seo/ecommerce-seo/', description: 'Product catalog SEO architecture and high-converting checkout flows.' }
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug_language: { slug: cat.slug, language: cat.language } },
      update: { name: cat.name, siloPath: cat.siloPath, description: cat.description },
      create: cat
    });
  }

  // 2. Deterministic 10-Category SEO Rules (Total 100 pts, zero keyword density rules)
  const seoRules = [
    { id: 'CNT_DEPTH', name: 'Profondeur Éditoriale Suffisante', category: 'CONTENT_QUALITY', severity: 'WARNING', weight: 5, isAdvisory: true, description: 'Évalue la richesse du contenu (>= 800 mots pour un guide complet).', recommendationTemplate: 'Enrichissez l\'article avec des exemples concrets et détails techniques.' },
    { id: 'CNT_SCANNABILITY', name: 'Paragraphes Lisibles sur Mobile', category: 'CONTENT_QUALITY', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Évite les blocs de texte dépassant 140 mots sans sous-titre ni liste.', recommendationTemplate: 'Découpez les longs paragraphes avec des listes à puces ou des tableaux.' },
    { id: 'CNT_NO_CLICHE', name: 'Absence de Clichés IA Génériques', category: 'CONTENT_QUALITY', severity: 'WARNING', weight: 3, isAdvisory: false, description: 'Vérifie l\'absence de formules creuses répétitives.', recommendationTemplate: 'Remplacez les introductions génériques par un diagnostic direct.' },

    { id: 'KW_PRIMARY_ASSIGNED', name: 'Mot-Clé Principal Assigné', category: 'KEYWORD_PLACEMENT', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Un mot-clé principal unique est lié à l\'article.', recommendationTemplate: 'Associez exactement un mot-clé principal depuis le panneau Mots-clés.' },
    { id: 'KW_IN_H1', name: 'Sujet Principal dans le H1', category: 'KEYWORD_PLACEMENT', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Le titre principal H1 intègre naturellement le sujet principal.', recommendationTemplate: 'Incluez les termes essentiels du mot-clé principal dans le H1.' },
    { id: 'KW_IN_OPENING', name: 'Introduction Directe du Sujet', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 3, isAdvisory: true, description: 'Le mot-clé principal apparaît naturellement dans les 150 premiers mots.', recommendationTemplate: 'Mentionnez clairement la problématique cible dès l\'introduction.' },
    { id: 'KW_SUBHEADING_COV', name: 'Couverture Sémantique dans H2/H3', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 3, isAdvisory: true, description: 'Au moins deux sous-titres H2/H3 intègrent les mots-clés secondaires ou questions.', recommendationTemplate: 'Structurez vos sections H2/H3 autour des sous-sujets identifiés.' },
    { id: 'KW_NO_PARA_SPAM', name: 'Absence de Suroptimisation par Paragraphe', category: 'KEYWORD_PLACEMENT', severity: 'WARNING', weight: 2, isAdvisory: false, description: 'Aucun paragraphe ne répète artificiellement la requête exacte >= 4 fois.', recommendationTemplate: 'Privilégiez un vocabulaire naturel et des synonymes contextuels.' },

    { id: 'META_TITLE_PRESENT', name: 'Balise SEO Title Configurée', category: 'METADATA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Un titre SEO distinct et pertinent est défini.', recommendationTemplate: 'Rédigez un titre SEO clair orienté clic et intention de recherche.' },
    { id: 'META_TITLE_DISPLAY', name: 'Fenêtre d\'Affichage SERP Title (50–60 car.)', category: 'METADATA', severity: 'NOTICE', weight: 2, isAdvisory: true, description: 'Recommandation visuelle Google SERP pour éviter la troncature.', recommendationTemplate: 'Ajustez la longueur recommandée entre 50 et 60 caractères si possible.' },
    { id: 'META_DESC_PRESENT', name: 'Méta Description Configurée', category: 'METADATA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Une méta description unique décrit la valeur de l\'article.', recommendationTemplate: 'Rédigez une méta description engageante.' },
    { id: 'META_DESC_DISPLAY', name: 'Fenêtre d\'Affichage SERP Description (120–155 car.)', category: 'METADATA', severity: 'NOTICE', weight: 2, isAdvisory: true, description: 'Recommandation visuelle SERP pour maximiser l\'espace d\'aperçu.', recommendationTemplate: 'Visez 120 à 155 caractères pour limiter la troncature visuelle.' },

    { id: 'URL_CLEAN_SLUG', name: 'Format d\'URL Propre (Kebab-Case)', category: 'URL_SLUG', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Slug en minuscules avec tirets, sans accents ni caractères spéciaux.', recommendationTemplate: 'Utilisez uniquement des lettres a-z, chiffres 0-9 et tirets.' },
    { id: 'URL_NO_CANNIBAL', name: 'Zéro Cannibalisation Mot-Clé Principal', category: 'URL_SLUG', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'Aucun autre article actif ou page commerciale ne cible ce même mot-clé principal.', recommendationTemplate: 'Différenciez l\'angle ou convertissez le doublon en lien interne.' },

    { id: 'HDG_SINGLE_H1', name: 'Unicité de la Balise H1', category: 'HEADINGS', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Le corps de l\'article ne contient aucune balise H1 supplémentaire.', recommendationTemplate: 'Utilisez uniquement H2, H3 et H4 à l\'intérieur du corps d\'article.' },
    { id: 'HDG_SEQUENTIAL', name: 'Hiérarchie Séquentielle H2 -> H3', category: 'HEADINGS', severity: 'WARNING', weight: 5, isAdvisory: false, description: 'Aucun saut de niveau hiérarchique (ex: H2 vers H4).', recommendationTemplate: 'Respectez l\'imbrication logique H2 puis H3.' },

    { id: 'LNK_CONTEXTUAL_OUT', name: 'Liens Internes Contextuels Sortants (>= 2)', category: 'INTERNAL_LINKING', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Au moins 2 liens internes pointent vers des pages valides de site_pages.', recommendationTemplate: 'Ajoutez des liens contextuels vers vos guides ou services associés.' },
    { id: 'LNK_SILO_HUB', name: 'Maillage vers le Silo Commercial Parent', category: 'INTERNAL_LINKING', severity: 'WARNING', weight: 4, isAdvisory: true, description: 'Relie l\'article éditorial à sa page mère commerciale ou silo dédié.', recommendationTemplate: 'Insérez un lien naturel vers votre page service pilier.' },
    { id: 'LNK_DESCRIPTIVE_ANCHOR', name: 'Ancres Descriptives Qualitatives', category: 'INTERNAL_LINKING', severity: 'WARNING', weight: 3, isAdvisory: false, description: 'Aucune ancre générique de type "cliquez ici" ou "en savoir plus".', recommendationTemplate: 'Formulez des ancres explicites décrivant la page cible.' },

    { id: 'EXT_VALID_LINKS', name: 'Liens Sortants de Référence Valides', category: 'EXTERNAL_LINKING', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Les sources externes citées utilisent des URLs HTTPS valides.', recommendationTemplate: 'Citez des sources techniques officielles lorsque pertinent.' },

    { id: 'IMG_FEATURED', name: 'Image Principale & OpenGraph Configurée', category: 'IMAGE_SEO', severity: 'WARNING', weight: 3, isAdvisory: false, description: 'L\'article possède une image mise en avant valide.', recommendationTemplate: 'Sélectionnez ou importez une image principale depuis la Médiathèque.' },
    { id: 'IMG_ALT_100', name: 'Couverture Texte Alternatif (Alt) 100%', category: 'IMAGE_SEO', severity: 'CRITICAL', weight: 3, isAdvisory: false, description: 'Chaque image dispose d\'un attribut alt descriptif.', recommendationTemplate: 'Renseignez un texte alternatif accessible pour toutes vos images.' },
    { id: 'IMG_WEBP_DERIVATIVE', name: 'Formats WebP/AVIF & Nom de Fichier SEO', category: 'IMAGE_SEO', severity: 'NOTICE', weight: 2, isAdvisory: true, description: 'Les médias utilisent des dérivés optimisés WebP/AVIF.', recommendationTemplate: 'Importez vos visuels via la Médiathèque pour conversion WebP automatique.' },

    { id: 'TECH_CANONICAL_VALID', name: 'URL Canonique HTTPS Auto-Référencée', category: 'TECHNICAL_SEO', severity: 'CRITICAL', weight: 4, isAdvisory: false, description: 'L\'URL canonique est valide avec slash final conforme.', recommendationTemplate: 'Vérifiez l\'URL canonique dans l\'onglet Métadonnées.' },
    { id: 'TECH_HREFLANG_READY', name: 'Cohérence Robots & Couplage Hreflang FR/EN', category: 'TECHNICAL_SEO', severity: 'NOTICE', weight: 4, isAdvisory: true, description: 'Directives robots valides et préparation du groupe de traduction bilingue.', recommendationTemplate: 'Créez la version traduite liée si votre article cible une audience bilingue.' },

    { id: 'SCH_BLOGPOSTING', name: 'Données Structurées BlogPosting & Breadcrumb', category: 'SCHEMA', severity: 'CRITICAL', weight: 5, isAdvisory: false, description: 'Le JSON-LD généré inclut BlogPosting, Person et BreadcrumbList valides.', recommendationTemplate: 'Vérifiez la prévisualisation Schema.org dans l\'onglet dédié.' },
    { id: 'SCH_FAQ_CONDITIONAL', name: 'Synchronisation FAQPage Schema', category: 'SCHEMA', severity: 'NOTICE', weight: 3, isAdvisory: true, description: 'Si des blocs FAQ sont présents, le schéma FAQPage est généré.', recommendationTemplate: 'Ajoutez un bloc FAQ pour enrichir vos extraits Google.' }
  ];

  for (const rule of seoRules) {
    await prisma.seoRule.upsert({
      where: { id: rule.id },
      update: rule,
      create: rule
    });
  }

  // 3. Default Conversion CTA Templates
  const ctas = [
    {
      trackingId: 'cta-seo-audit-fr',
      name: 'Audit SEO Technique 5 Points (FR)',
      ctaType: 'SEO_AUDIT',
      title: 'Votre site exploite-t-il son plein potentiel sur Google ?',
      description: 'Obtenez une analyse technique ciblée de vos freins d\'indexation, Core Web Vitals et opportunités de trafic.',
      buttonText: 'Demander un Audit SEO',
      destinationUrl: '/book-a-call/',
      language: 'fr',
      visualStyle: 'MINT_HIGHLIGHT'
    },
    {
      trackingId: 'cta-book-call-fr',
      name: 'Consultation Stratégique 30 min (FR)',
      ctaType: 'BOOK_CALL',
      title: 'Discutons de votre feuille de route SEO & Web',
      description: 'Un échange direct de 30 minutes avec Yassine Chouraichi pour prioriser vos leviers de croissance organique.',
      buttonText: 'Réserver un Appel Stratégique',
      destinationUrl: '/book-a-call/',
      language: 'fr',
      visualStyle: 'OBSIDIAN_EXECUTIVE'
    },
    {
      trackingId: 'cta-web-quote-fr',
      name: 'Estimation Projet Web Sur-Mesure (FR)',
      ctaType: 'QUOTATION',
      title: 'Besoin d\'un site ultra-rapide pensé pour le SEO ?',
      description: 'Estimez le budget de votre plateforme React, E-Commerce CMI ou application web en moins d\'une minute.',
      buttonText: 'Simuler mon Budget Web',
      destinationUrl: '/pricing/?service=web',
      language: 'fr',
      visualStyle: 'MINIMAL_BORDER'
    },
    {
      trackingId: 'cta-whatsapp-fr',
      name: 'Contact Direct WhatsApp (FR)',
      ctaType: 'WHATSAPP',
      title: 'Une question urgente sur votre visibilité Google ?',
      description: 'Échangez directement sur votre contexte métier au Maroc ou à l\'international.',
      buttonText: 'Contacter sur WhatsApp',
      destinationUrl: '/book-a-call/',
      language: 'fr',
      visualStyle: 'MINT_HIGHLIGHT'
    },
    {
      trackingId: 'cta-seo-audit-en',
      name: 'Technical SEO Growth Audit (EN)',
      ctaType: 'SEO_AUDIT',
      title: 'Is technical debt holding back your organic rankings?',
      description: 'Book a focused 30-minute engineering review covering Core Web Vitals, crawl architecture, and high-intent content.',
      buttonText: 'Book Your Strategy Call',
      destinationUrl: '/en/book-a-call/',
      language: 'en',
      visualStyle: 'MINT_HIGHLIGHT'
    },
    {
      trackingId: 'cta-explore-services-en',
      name: 'Explore Specialized SEO Silos (EN)',
      ctaType: 'SILO_SERVICE',
      title: 'Explore Tailored SEO & Custom Web Engineering',
      description: 'Discover transparent pricing packages built for high-growth B2B and e-commerce operators.',
      buttonText: 'View Pricing & Services',
      destinationUrl: '/en/pricing/',
      language: 'en',
      visualStyle: 'OBSIDIAN_EXECUTIVE'
    }
  ];

  // Create-only: templates edited or archived in the admin must survive restarts.
  for (const cta of ctas) {
    await prisma.ctaTemplate.upsert({
      where: { trackingId: cta.trackingId },
      update: {},
      create: cta
    });
  }

  // 4. AI Provider Slots (Strictly disconnected defaults)
  for (const providerType of ['OPENROUTER', 'GEMINI']) {
    await prisma.aiProvider.upsert({
      where: { provider: providerType },
      update: {},
      create: {
        provider: providerType,
        isConnected: false,
        isDefaultProvider: providerType === 'OPENROUTER'
      }
    });
  }

  // 5. Seed Dedicated Website Inventory (`site_pages`) from extracted inventory-pages.json
  const inventoryPath = path.join(__dirname, 'inventory-pages.json');
  // First install only: afterwards the inventory is managed in the admin (Maillage interne).
  const staticPages = await prisma.sitePage.count({ where: { articleId: null } });
  if (staticPages === 0 && fs.existsSync(inventoryPath)) {
    const pages = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
    for (const p of pages) {
      let urlPath = '/';
      try {
        urlPath = new URL(p.url).pathname;
      } catch {
        urlPath = p.url.startsWith('/') ? p.url : `/${p.url}`;
      }
      if (!urlPath.endsWith('/') && !urlPath.includes('.')) {
        urlPath = `${urlPath}/`;
      }
      const language = urlPath.startsWith('/en/') || urlPath === '/en' ? 'en' : 'fr';
      const canonicalUrl = p.canonical || `https://www.yassinechouraichi.com${urlPath}`;

      await prisma.sitePage.upsert({
        where: { urlPath },
        update: {
          canonicalUrl,
          language,
          pageType: inferPageType(p.page_type, urlPath),
          title: (p.title || p.silo || urlPath).substring(0, 255),
          h1: p.h1 ? p.h1.substring(0, 255) : null,
          topicCluster: p.silo ? p.silo.substring(0, 100) : null,
          siloPath: inferSiloPath(urlPath, language),
          primaryKeyword: p.primary_keyword ? p.primary_keyword.substring(0, 200) : null,
          isIndexable: Boolean(p.indexable)
        },
        create: {
          urlPath,
          canonicalUrl,
          language,
          pageType: inferPageType(p.page_type, urlPath),
          title: (p.title || p.silo || urlPath).substring(0, 255),
          h1: p.h1 ? p.h1.substring(0, 255) : null,
          topicCluster: p.silo ? p.silo.substring(0, 100) : null,
          siloPath: inferSiloPath(urlPath, language),
          primaryKeyword: p.primary_keyword ? p.primary_keyword.substring(0, 200) : null,
          isIndexable: Boolean(p.indexable),
          httpStatus: 200
        }
      });
    }
    console.log(`✓ Synced ${pages.length} inventory URLs into site_pages.`);
  }

  console.log('✓ CMS foundation seeding completed cleanly.');
}

main()
  .catch((e) => {
    console.error('CMS Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
