/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface WebsiteRedesignPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const WebsiteRedesignPage: React.FC<WebsiteRedesignPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const isEn = lang === 'en';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang]);

  const data: DevPageDataContract = {
    lang: isEn ? 'en' : 'fr',
    breadcrumb: {
      home: isEn ? 'Home' : 'Accueil',
      parent: {
        label: isEn ? 'Web Development Services' : 'Création de Site Web Maroc',
        path: isEn ? '/en/web-development/' : '/web-development/',
      },
      current: isEn ? 'SEO Website Redesign' : 'Refonte de Site Web SEO',
    },
    
    h1: isEn
      ? {
          prefix: 'Modernize your digital presence with risk-free',
          targetWord: 'SEO website redesign services',
          suffix: 'and zero organic traffic loss',
        }
      : {
          prefix: '',
          targetWord: 'Refonte de Site Web au Maroc',
          suffix: ': Modernisation UX & Migration SEO Sans Perte de Trafic',
        },
    heroDescription: isEn
      ? 'Strategic website redesign combining modern full-stack UI, sub-second speeds, and rigorous 1-to-1 301 redirect architecture ensuring 100% preservation of your historical Google rankings.'
      : 'Refonte de site web au Maroc (Casablanca, Rabat, Marrakech, Tanger) avec migration SEO sécurisée : audit pré-refonte, plan de redirection 301 exhaustif, refonte UX/UI moderne et Core Web Vitals optimisés.',
    heroCta: {
      primaryText: isEn ? 'Plan Your Risk-Free Redesign' : 'Demander un Diagnostic Pré-Refonte',
      secondaryText: isEn ? 'Explore Redesign Rates' : 'Estimer le Budget Refonte',
    },
    heroIndicators: isEn
      ? [
          { title: 'Zero Ranking Drop', subtitle: '1-to-1 historical 301 mapping' },
          { title: 'Sub-450ms Speed', subtitle: 'Modern decoupled TypeScript core' },
          { title: 'Preserved Backlinks', subtitle: 'Zero broken referrer URLs' },
          { title: 'Post-Launch Audit', subtitle: 'Real-time Search Console QA' },
        ]
      : [
          { title: 'Zéro Perte de Trafic', subtitle: 'Cartographie 301 exhaustive' },
          { title: 'Vitesse Sub-450ms', subtitle: 'Socle TypeScript moderne' },
          { title: 'Netlinking Préservé', subtitle: 'Aucun lien externe brisé' },
          { title: 'Contrôle Post-Mise en Ligne', subtitle: 'Suivi Search Console en direct' },
        ],
    stats: isEn
      ? [
          { value: '0%', label: 'Organic Traffic Drop', sublabel: 'Across historical migration clients' },
          { value: '+65%', label: 'Average Speed Acceleration', sublabel: 'Modern stack replacing legacy CMS' },
          { value: '100%', label: 'Redirect Matrix Coverage', sublabel: 'Every indexed URL mapped & verified' },
        ]
      : [
          { value: '0%', label: 'Perte de Trafic Constatée', sublabel: 'Sur l’ensemble de nos migrations SEO' },
          { value: '+65%', label: 'Accélération de la Vitesse', sublabel: 'Nouvelle stack remplaçant l’ancien CMS' },
          { value: '100%', label: 'Couverture des Redirections 301', sublabel: 'Chaque URL historique redirigée' },
        ],
    differentiation: {
      tag: isEn ? 'WHY SEO-SAFE REDESIGN' : 'POURQUOI UNE REFONTE SÉCURISÉE',
      h2: isEn
        ? 'SEO-Engineered Redesign vs Blind Graphic Makeovers'
        : 'Refonte Pilotée par le SEO vs Relooking Graphique à l’Aveugle',
      subtitle: isEn
        ? 'Why typical agency redesigns destroy up to 50% of organic traffic, and how our engineering prevents it.'
        : 'Pourquoi les refontes d’agences classiques provoquent de lourdes chutes de positions et comment nous les évitons.',
      colStandard: isEn ? 'Blind Agency Redesign' : 'Refonte Classique à l’Aveugle',
      colBespoke: isEn ? 'Our SEO-Safe Redesign' : 'Notre Refonte Sécurisée par le SEO',
      rows: isEn
        ? [
            { aspect: 'URL Mapping Protocol', standard: 'URLs changed arbitrarily without redirects, causing catastrophic 404 spikes', bespoke: 'Exhaustive pre-launch crawl with 1-to-1 301 redirect matrix mapping every URL' },
            { aspect: 'Metadata Continuity', standard: 'Historical page titles, H1 tags, and content stripped out and rewritten blindly', bespoke: 'Keyword signals, semantic entities, and historical H1 tags systematically preserved' },
            { aspect: 'Performance Baseline', standard: 'New heavier visual themes making the site slower than before', bespoke: 'Clean TypeScript/Next.js architecture with guaranteed 95+ PageSpeed scores' },
            { aspect: 'Structured Data', standard: 'Schema.org structured data completely discarded during rebuild', bespoke: 'Enhanced JSON-LD schemas matching the new site architecture seamlessly' },
            { aspect: 'Post-Launch Monitoring', standard: 'Agency invoices and disappears while Google de-indexes pages', bespoke: '30-day live Search Console monitoring with instant crawl triage' },
          ]
        : [
            { aspect: 'Plan de Redirection 301', standard: 'URLs modifiées au hasard créant des vagues de pages 404 destructrices', bespoke: 'Crawl exhaustif préalable et cartographie 301 exacte de chaque URL indexée' },
            { aspect: 'Maintien des Mots-Clés', standard: 'Balises Title, H1 et textes historiques effacés sans analyse préalable', bespoke: 'Signaux sémantiques, balises stratégiques et ancres de liens préservés' },
            { aspect: 'Vitesse Après Refonte', standard: 'Nouveaux thèmes plus lourds rendant le site encore plus lent qu’avant', bespoke: 'Architecture moderne TypeScript garantissant un score PageSpeed 95+' },
            { aspect: 'Données Structurées', standard: 'Microdonnées Schema.org supprimées ou oubliées lors de la refonte', bespoke: 'Balisage JSON-LD enrichi et vérifié pour l’affichage des extraits enrichis' },
            { aspect: 'Accompagnement Post-Lancement', standard: 'L’agence livre le site et disparaît alors que le trafic s’effondre', bespoke: 'Surveillance quotidienne Search Console pendant 30 jours après mise en ligne' },
          ],
    },
    pillars: {
      tag: isEn ? 'MIGRATION PILLARS' : 'PILIERS DE MIGRATION',
      h2: isEn ? 'Risk-Free SEO Migration Pillars' : 'Piliers d’une Refonte Réussie sans Perte SEO',
      subtitle: isEn
        ? 'Methodology engineered to eliminate ranking drops and capitalize on new modern architectures.'
        : 'Une méthodologie rigoureuse pour moderniser votre image tout en consolidant votre capital SEO.',
      items: isEn
        ? [
            {
              title: 'Exhaustive Pre-Launch Site Crawl',
              desc: 'Deep crawl of 100% of historical URLs, query string patterns, image files, and PDF assets using Screaming Frog and GSC data.',
              metric: '100%',
              metricLabel: 'Asset Coverage',
              specs: ['GSC click and impression mapping', 'Backlink landing page audit', 'Orphan page identification'],
            },
            {
              title: 'Deterministic 1-to-1 301 Redirect Matrix',
              desc: 'Authoring a permanent 301 rewrite map deployed directly at the Nginx edge server level for sub-millisecond redirect speed.',
              metric: '< 10ms',
              metricLabel: 'Redirect Execution',
              specs: ['Server-level Nginx rewrite rules', 'Zero redirect chaining loops', 'Preservation of historical link equity'],
            },
            {
              title: 'Content & Semantic Entity Preservation',
              desc: 'Retaining ranking keyword density, target heading hierarchies, and internal links while modernizing copy presentation.',
              metric: '0',
              metricLabel: 'Lost Primary Keywords',
              specs: ['H1 keyword alignment checks', 'Internal silo cross-linking audit', 'Contextual paragraph continuity'],
            },
            {
              title: 'Real-Time Post-Cutover Telemetry',
              desc: 'Immediate post-launch Search Console XML sitemap submission, crawl budget inspection, and 404 response triage.',
              metric: '30 Days',
              metricLabel: 'Dedicated QA Monitoring',
              specs: ['Daily indexation log verification', 'Fast 404 detection and auto-catch', 'Direct Search Console inspect pings'],
            },
          ]
        : [
            {
              title: 'Crawl Exhaustif Avant Refonte',
              desc: 'Extraction intégrale de toutes les URLs historiques, paramètres, images et fichiers PDF via Screaming Frog et Search Console.',
              metric: '100%',
              metricLabel: 'Couverture des URLs',
              specs: ['Export des pages à fort trafic GSC', 'Cartographie des liens externes reçus', 'Repérage des contenus orphelins'],
            },
            {
              title: 'Matrice de Redirection 301 Déterministe',
              desc: 'Règles de réécriture 301 permanentes exécutées directement au niveau de Nginx pour une redirection instantanée sans boucle.',
              metric: '< 10ms',
              metricLabel: 'Vitesse de Redirection',
              specs: ['Règles Nginx optimisées serveur', 'Zéro chaîne de redirection multiple', 'Transmission intégrale du jus de lien'],
            },
            {
              title: 'Préservation des Signaux Sémantiques',
              desc: 'Maintien des mots-clés positionnés, de la structure des titres Hn et du maillage interne tout en modernisant l’expérience.',
              metric: '0',
              metricLabel: 'Mot-Clé Historique Perdu',
              specs: ['Alignement des balises H1 stratégiques', 'Audit du maillage interne en silos', 'Continuité des paragraphes référencés'],
            },
            {
              title: 'Supervision Post-Bascule en Direct',
              desc: 'Soumission immédiate du nouveau sitemap XML dans Google Search Console et surveillance quotidienne des logs de crawl.',
              metric: '30 Jours',
              metricLabel: 'Astreinte & Contrôle Actif',
              specs: ['Contrôle quotidien de l’indexation', 'Détection immédiate de toute erreur 404', 'Demande d’exploration prioritaire Google'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'MIGRATION TOOLS' : 'OUTILS & TECHNOLOGIES',
      h2: isEn ? 'Migration & Audit Infrastructure' : 'Outils de Migration & Télémétrie SEO',
      subtitle: isEn
        ? 'Industrial search crawlers, server rewrite engines, and analytics pipelines deployed for zero-loss migrations.'
        : 'Les meilleurs outils de crawling et de réécriture serveur mobilisés pour sécuriser votre transition.',
      items: [
        {
          name: 'Screaming Frog SEO Spider',
          badge: 'Crawler',
          title: isEn ? 'Deep Site Architecture Crawl' : 'Extraction Complète d’Arborescence',
          desc: isEn
            ? 'Crawls every historical HTML page, HTTP status code, canonical tag, and internal link before a single file is altered.'
            : 'Explore chaque page HTML historique, code HTTP, balise canonique et lien interne avant tout début de chantier.',
        },
        {
          name: 'Google Search Console API',
          badge: 'Telemetry',
          title: isEn ? 'Top Landing Page Prioritization' : 'Identification des Pages Stratégiques',
          desc: isEn
            ? 'Extracts 16 months of historical click and impression data to ensure high-earning commercial URLs are prioritized.'
            : 'Extrait 16 mois d’historique de clics et d’impressions pour prioriser les pages générant le plus de chiffre d’affaires.',
        },
        {
          name: 'Nginx Regex Rewrite Engine',
          badge: 'Server',
          title: isEn ? 'Sub-Millisecond 301 Execution' : 'Redirections 301 Ultra-Rapides',
          desc: isEn
            ? 'Processes thousands of redirection rules directly at the web server layer without invoking slow PHP application stacks.'
            : 'Traite des milliers de redirections au niveau serveur Nginx sans solliciter les couches logicielles lourdes.',
        },
        {
          name: 'Ahrefs / Semrush Backlink Matrix',
          badge: 'Netlinking',
          title: isEn ? 'Inbound Link Protection' : 'Préservation du Netlinking Externe',
          desc: isEn
            ? 'Catalogs every external backlink pointing to your site so legacy referring URLs are mapped to relevant new targets.'
            : 'Recense tous les backlinks externes pointant vers votre site afin d’éviter de perdre de précieux liens d’autorité.',
        },
        {
          name: 'TypeScript & Next.js Target Stack',
          badge: 'Target Stack',
          title: isEn ? 'Modern Replacement Architecture' : 'Socle de Remplacement Moderne',
          desc: isEn
            ? 'Clean, decoupled frontend architecture delivering PageSpeed 95+ and instant sub-450ms mobile browsing speeds.'
            : 'Nouvelle architecture front-end moderne délivrant un score PageSpeed 95+ et un affichage en moins de 450ms.',
        },
        {
          name: 'Real-Time Log Analyzer',
          badge: 'Monitoring',
          title: isEn ? 'Googlebot Crawl Log Telemetry' : 'Surveillance des Visites Googlebot',
          desc: isEn
            ? 'Monitors web server access logs in real time during launch week to observe Googlebot discovering the 301 redirects.'
            : 'Analyse les journaux de requêtes serveur en temps réel pour vérifier le passage réussi des robots Google sur les 301.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'MIGRATION WINS' : 'REFONTES RÉUSSIES',
      h2: isEn ? 'Zero-Loss Redesign Benchmarks' : 'Succès Concrets de Migration SEO',
      subtitle: isEn
        ? 'Real benchmarks from corporate websites that modernized their tech stack while growing organic traffic.'
        : 'Résultats réels constatés après refonte complète et migration SEO sans rupture de trafic.',
      items: isEn
        ? [
            {
              sector: 'Commercial B2B Equipment Supplier',
              city: 'Casablanca & Mohammedia',
              title: 'Legacy Prestashop Store to Modern React Architecture',
              problem: 'Outdated Prestashop 1.6 store taking 6.4 seconds on mobile, impossible to maintain, generating 8,000 monthly visits.',
              solution: 'Constructed custom TypeScript storefront, mapped 2,400 product URLs via 301 matrix, and launched with zero ranking loss.',
              metrics: [
                { value: '0', label: 'Lost Google Positions' },
                { value: '+84%', label: 'Organic Traffic in 6 Months' },
                { value: '420ms', label: 'New Mobile LCP Speed' },
              ],
            },
            {
              sector: 'Corporate Legal & Business Advisory',
              city: 'Casablanca Finance City',
              title: 'Multi-Lingual Firm Portal Migration from Joomla',
              problem: 'Ten-year-old Joomla portal with disorganized URL taxonomy, broken mobile layout, and declining commercial inquiries.',
              solution: 'Re-built with modern responsive design system, preserved 450 strategic article URLs, and restructured into clean silos.',
              metrics: [
                { value: '+112%', label: 'Qualified Legal Inquiries' },
                { value: '100%', label: 'Backlink Juice Retained' },
                { value: '99/100', label: 'Mobile PageSpeed' },
              ],
            },
          ]
        : [
            {
              sector: 'Fournisseur d’Équipements Industriels B2B',
              city: 'Casablanca & Mohammedia',
              title: 'Migration Prestashop 1.6 vers Architecture React',
              problem: 'Boutique Prestashop obsolète très lente (6,4s sur mobile), générant 8 000 visites mensuelles avec peur de tout perdre.',
              solution: 'Refonte sous TypeScript avec 2 400 URLs redirigées par matrice 301 Nginx et zéro position perdue.',
              metrics: [
                { value: '0', label: 'Position Clé Perdue' },
                { value: '+84%', label: 'Croissance Trafic sous 6 Mois' },
                { value: '420ms', label: 'Nouveau Temps de Chargement' },
              ],
            },
            {
              sector: 'Cabinet de Conseil Juridique & Fiscal',
              city: 'Casablanca Finance City',
              title: 'Refonte d’un Portail Joomla Dépassé vers Moderne',
              problem: 'Ancien site Joomla vieux de dix ans avec structure d’URLs anarchique, non responsive et perte continue de visibilité.',
              solution: 'Nouveau Design System moderne, préservation des 450 URLs d’articles positionnés et réorganisation en silos clairs.',
              metrics: [
                { value: '+112%', label: 'Demandes de Contact Qualifiées' },
                { value: '100%', label: 'Jus des Backlinks Conservé' },
                { value: '99/100', label: 'Score Mobile Google' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'REDESIGN ROADMAP' : 'MÉTHODOLOGIE DE REFONTE',
      h2: isEn ? '5-Phase SEO-Safe Migration Protocol' : 'Protocole de Refonte SEO en 5 Étapes Clés',
      subtitle: isEn
        ? 'A structured engineering roadmap that leaves zero room for accidental ranking loss.'
        : 'Une démarche méthodique éliminant tout risque de décrochage dans les résultats Google.',
      phases: isEn
        ? [
            { step: '01', title: 'SEO Audit & URL Inventory', duration: 'Week 1', desc: 'Full crawl of historical URLs, Google Search Console query performance extraction, and backlink audit.' },
            { step: '02', title: 'UX/UI Wireframes & Design', duration: 'Weeks 2-3', desc: 'Modern responsive design system in Figma preserving strategic content blocks and semantic hierarchies.' },
            { step: '03', title: 'New Stack Build & 301 Map', duration: 'Weeks 4-5', desc: 'Coding new high-speed front-to-back architecture, authoring exact 1-to-1 301 Nginx rewrite matrix.' },
            { step: '04', title: 'Pre-Launch Staging Audit', duration: 'Week 6', desc: 'Simulated crawl on staging server, verifying 100% of redirects, canonical tags, and mobile speeds.' },
            { step: '05', title: 'Cutover & Live 30-Day Watch', duration: 'Week 7+', desc: 'Zero-downtime DNS switch, instant XML sitemap push, and daily Search Console indexation monitoring.' },
          ]
        : [
            { step: '01', title: 'Audit SEO & Inventaire des URLs', duration: 'Semaine 1', desc: 'Crawl complet des URLs existantes, export Search Console des mots-clés moteurs et inventaire des backlinks.' },
            { step: '02', title: 'Design UX/UI & Gabarits', duration: 'Semaines 2-3', desc: 'Conception des maquettes Figma modernes en préservant les zones de texte et la structure des titres.' },
            { step: '03', title: 'Développement & Matrice 301', duration: 'Semaines 4-5', desc: 'Intégration de la nouvelle stack rapide et programmation de la matrice de redirection 301 Nginx.' },
            { step: '04', title: 'Recette & Simulation de Crawl', duration: 'Semaine 6', desc: 'Test d’exploration à blanc sur serveur de pré-production pour vérifier chaque redirection et balise.' },
            { step: '05', title: 'Bascule DNS & Veille 30 Jours', duration: 'Semaine 7+', desc: 'Mise en ligne sans interruption de service, envoi des nouveaux sitemaps et suivi quotidien de l’indexation.' },
          ],
    },
    siblings: {
      tag: isEn ? 'MIGRATION CONTINUITY' : 'PÉRENNITÉ DU TRAFIC & ÉVOLUTION',
      h2: isEn
        ? 'Complementary Services for Redesign Success'
        : 'Prestations Complémentaires pour Accompagner votre Refonte',
      subtitle: isEn
        ? 'Securing a redesign is the first step toward continuous performance optimization, clean UX design systems, and bespoke application scaling.'
        : 'La sécurisation d’une refonte s’accompagne idéalement d’une maintenance proactive, d’une ergonomie UX pensée conversion et d’un socle sur mesure.',
      items: isEn
        ? [
            {
              title: 'Website Maintenance & Speed',
              desc: 'Continuous post-migration telemetry, 24/7 uptime monitoring, and guaranteed 90+ Lighthouse speeds.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Replace fragile third-party CMS architectures with 100% proprietary, modular TypeScript code.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Custom WordPress Engineering',
              desc: 'Rebuild monolithic WordPress installs into lightweight, clean Gutenberg block layouts.',
              url: '/en/web-development/wordpress/',
              iconType: 'wordpress',
            },
            {
              title: 'UX/UI Product Design',
              desc: 'Audit existing user drop-offs and redesign conversion funnels for desktop and mobile.',
              url: '/en/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'All Web Development Services',
              desc: 'Explore our complete full-stack web engineering hub: custom software, SaaS, e-commerce, and WordPress.',
              url: '/en/web-development/',
              iconType: 'custom',
            },
            {
              title: 'Technical SEO Engineering',
              desc: 'Pair your redesign with crawl-budget governance, server-side rendering, and sub-second Core Web Vitals.',
              url: '/en/seo/technical-seo/',
              iconType: 'maintenance',
            },
          ]
        : [
            {
              title: 'Maintenance & Performance Web',
              desc: 'Suivi post-migration, surveillance continue 24/7 et garantie de score PageSpeed 90+.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Remplacement de solutions CMS vieillissantes par des architectures TypeScript rapides et sécurisées.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Développement WordPress Sur Mesure',
              desc: 'Reconstruction de sites WordPress encombrés en thèmes Gutenberg légers et faciles à administrer.',
              url: '/web-development/wordpress/',
              iconType: 'wordpress',
            },
            {
              title: 'Conception UX/UI Design',
              desc: 'Audit d’abandon, ergonomie repensée et parcours utilisateurs optimisés pour la conversion.',
              url: '/web-development/ux-ui-design/',
              iconType: 'ux',
            },
          ],
    },
    faq: {
      tag: isEn ? 'REDESIGN FAQ' : 'QUESTIONS REFONTE',
      h2: isEn ? 'SEO Website Redesign FAQ' : 'Questions sur la Refonte de Site Web',
      subtitle: isEn
        ? 'Clear answers on protecting your organic traffic, domain names, and technical transitions.'
        : 'Réponses précises sur la protection de votre trafic Google, les noms de domaine et les redirections.',
      items: isEn
        ? [
            {
              q: 'How do you guarantee that our website will not lose its existing Google rankings?',
              a: 'Through an exhaustive pre-launch crawl of all historical URLs, authoring a 1-to-1 301 redirection matrix, preserving historical H1 and title signals, and conducting daily post-launch Search Console log monitoring.',
            },
            {
              q: 'Can we change our domain name or brand during the website redesign?',
              a: 'Yes. We manage complete domain name migrations with proper domain change declarations in Google Search Console, cross-domain 301 rules, and updated canonical hierarchies.',
            },
            {
              q: 'Why do so many companies experience a severe traffic drop after a redesign?',
              a: 'Because typical web agencies focus purely on graphics and forget to map old URLs to new ones, resulting in hundreds of broken 404 links that cause Google to discard historical ranking authority.',
            },
            {
              q: 'Can we modernize our frontend technology while keeping our existing backend or database?',
              a: 'Yes. We frequently decouple modern frontends (React / Next.js) from existing legacy databases, APIs, or ERPs, transforming performance without disrupting operations.',
            },
          ]
        : [
            {
              q: 'Comment garantissez-vous zéro perte de trafic SEO lors d’une refonte ?',
              a: 'Grâce à un crawl exhaustif préalable de toutes vos URLs, une matrice de redirection 301 sans faille, la préservation des balises stratégiques et un suivi quotidien dans Google Search Console après mise en ligne.',
            },
            {
              q: 'Peut-on changer de nom de domaine en même temps que la refonte ?',
              a: 'Oui. Nous orchestrons les migrations de nom de domaine avec déclaration officielle de changement d’adresse dans Search Console et règles de réécriture 301 inter-domaines.',
            },
            {
              q: 'Pourquoi tant d’entreprises perdent-elles leur trafic lors d’une refonte classique ?',
              a: 'Parce que les agences web traditionnelles changent la structure des adresses sans mettre en place de redirections 301, générant des centaines d’erreurs 404 qui détruisent l’autorité SEO acquise.',
            },
            {
              q: 'Peut-on moderniser l’interface tout en conservant notre base de données existante ?',
              a: 'Absolument. Nous concevons régulièrement des front-ends modernes découplés (React / Next.js) qui se branchent directement sur vos bases de données ou ERP actuels sans rupture de service.',
            },
            {
              q: 'Quel budget prévoir pour une refonte de site web au Maroc ?',
              a: 'Une refonte graphique et UX d’un site vitrine se situe généralement entre 6 000 et 12 000 DH. Une refonte complète orientée SEO & Core Web Vitals démarre entre 10 000 et 20 000 DH, et une migration e-commerce ou sur-mesure complexe démarre dès 18 000 DH selon le volume d’URLs et les intégrations.',
            },
            {
              q: 'Intervenez-vous partout au Maroc et combien de temps dure la refonte ?',
              a: 'Nous accompagnons des PME et entreprises B2B à Casablanca, Rabat, Marrakech, Tanger et à l’international. Une refonte complète sécurisée prend en moyenne 4 à 7 semaines entre l’audit initial, les maquettes, le développement, la recette staging des redirections 301 et la mise en ligne.',
            },
          ],
    },
    diagnosticSignals: isEn
      ? undefined
      : {
          tag: 'DIAGNOSTIC PRÉ-REFONTE',
          h2: 'Quand Faut-Il Lancer une Refonte de Site Web ? (6 Signaux Concrets)',
          subtitle:
            'Avant de refaire votre site internet au Maroc, identifiez les freins techniques et UX qui vous coûtent des clients sur Google.',
          items: [
            {
              title: 'Lenteur mobile & Core Web Vitals dégradés',
              desc: 'Un LCP supérieur à 2,5 secondes ou un thème WordPress/Prestashop surchargé pénalise directement vos classements Google et augmente le taux de rebond sur 4G.',
            },
            {
              title: 'Baisse du taux de conversion & devis',
              desc: 'Votre site reçoit des visites mais génère peu d’appels ou de formulaires : parcours confus, CTA peu visibles et manque de preuves commerciales claires.',
            },
            {
              title: 'Architecture URL & SEO technique cassés',
              desc: 'Contenus dupliqués, pages orphelines, balises Hn incohérentes ou absence de données structurées Schema.org freinent votre visibilité sur Google.ma.',
            },
            {
              title: 'Design daté qui affaiblit votre crédibilité',
              desc: 'Une identité visuelle vieillissante donne un avantage immédiat à vos concurrents à Casablanca, Rabat ou Marrakech dès les 3 premières secondes.',
            },
            {
              title: 'CMS rigide ou difficile à maintenir',
              desc: 'Chaque modification exige un développeur, les plugins cassent à chaque mise à jour et les failles de sécurité s’accumulent.',
            },
            {
              title: 'Évolution de votre offre ou repositionnement',
              desc: 'Nouveaux services, expansion multi-villes ou passage à l’international : votre arborescence actuelle ne reflète plus votre modèle économique.',
            },
          ],
        },
    scenarioMatrix: isEn
      ? undefined
      : {
          tag: 'SCÉNARIOS & FOURCHETTES MAROC',
          h2: 'Refonte Graphique, Refonte SEO ou Migration Complète : Quel Scénario Choisir ?',
          subtitle:
            'Comparez l’impact SEO, les délais et les budgets indicatifs en Dirhams (DH) pour choisir le périmètre le plus rentable.',
          columns: ['Scénario de Refonte', 'Enjeu & Risque SEO', 'Délai Moyen', 'Budget Indicatif (DH)'],
          rows: [
            {
              scenario: 'Refonte Graphique & UX (Site Vitrine)',
              seoRisk: 'Risque faible si URLs et balises H1/Title sont strictement conservées',
              timeline: '3 à 4 semaines',
              budget: '6 000 – 12 000 DH',
            },
            {
              scenario: 'Refonte SEO, Architecture & Core Web Vitals',
              seoRisk: 'Risque maîtrisé par audit pré-refonte + matrice 301 + silos sémantiques',
              timeline: '4 à 6 semaines',
              budget: '10 000 – 20 000 DH',
            },
            {
              scenario: 'Migration CMS / E-commerce (WordPress, Prestashop → React/Next.js)',
              seoRisk: 'Risque élevé sans ingénierie : exige crawl complet, 301 Nginx et suivi 30j GSC',
              timeline: '6 à 8 semaines',
              budget: 'Dès 18 000 DH',
            },
          ],
        },
    contextualGuides: isEn
      ? undefined
      : {
          tag: 'RESSOURCES & GUIDES TECHNIQUES',
          h2: 'Guides Complémentaires pour Sécuriser Votre Refonte SEO',
          subtitle:
            'Consultez nos checklists d’ingénierie et nos grilles tarifaires pour préparer votre projet en toute sérénité.',
          links: [
            {
              title: 'Checklist SEO Complète Avant Refonte de Site Web',
              desc: 'Les vérifications indispensables avant, pendant et après la mise en ligne pour protéger 100 % de vos positions.',
              url: '/blog/checklist-seo-avant-refonte-site/',
              anchor: 'Lire la checklist SEO avant refonte',
            },
            {
              title: 'Guide des Redirections 301 lors d’une Migration Web',
              desc: 'Comment construire un plan de redirection propre, éviter les chaînes 301 et préserver l’autorité de vos backlinks.',
              url: '/blog/redirection-301-migration-site-web/',
              anchor: 'Consulter le guide des redirections 301',
            },
            {
              title: 'Audit SEO Technique & Sémantique Pré-Refonte',
              desc: 'Cartographiez vos pages rentables, vos freins de crawl et vos opportunités de mots-clés avant de toucher au design.',
              url: '/seo/audit-seo/',
              anchor: 'Découvrir notre audit SEO pré-refonte',
            },
            {
              title: 'Simulateur de Tarifs SEO & Développement Web',
              desc: 'Estimez en quelques clics l’investissement de votre refonte et demandez un devis ferme sous 24 heures.',
              url: '/pricing/',
              anchor: 'Estimer le budget de votre refonte',
            },
          ],
        },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Redesign & Migration Packages' : 'Tarifs & Forfaits de Refonte SEO Sécurisée',
      desc: isEn
        ? 'Fixed-price engineering packages covering exhaustive URL crawls, 1-to-1 301 redirect matrix, modern UI build, and 30-day post-launch monitoring.'
        : 'Des forfaits clairs et transparents incluant l’audit initial, la création des nouvelles maquettes, le développement et la garantie de transition SEO.',
      buttonText: isEn ? 'View Redesign Pricing & Packages' : 'Consulter les Tarifs de Refonte',
    },
    finalCta: {
      badge: isEn ? 'DIRECT SENIOR SEO MIGRATION EXPERT' : 'EXPERTISE REFONTE SEO SENIOR DIRECTE',
      h2: isEn ? 'Ready to Modernize Your Website Without Traffic Loss?' : 'Prêt à Moderniser votre Site sans Risquer votre Trafic ?',
      desc: isEn
        ? 'Schedule a direct technical migration consultation or request an exhaustive pre-redesign audit proposal within 24 hours. Zero risk, guaranteed peace of mind.'
        : 'Échangez directement avec un expert en migration SEO senior ou demandez un audit préalable sous 24h. Zéro risque, une transition parfaitement sécurisée.',
      primaryButton: isEn ? 'Schedule Redesign Consultation' : 'Planifier un Audit de Refonte',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Zero ranking loss guarantee', '1-to-1 301 redirect matrix', 'Sub-450ms modern load speed', 'Binding written quote in 24h']
        : ['Préservation garantie du trafic SEO', 'Matrice de redirection 301 complète', 'Vitesse mobile sub-450ms', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
