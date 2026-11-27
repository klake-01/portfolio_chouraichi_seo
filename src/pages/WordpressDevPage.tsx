/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface WordpressDevPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const WordpressDevPage: React.FC<WordpressDevPageProps> = ({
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
      current: isEn ? 'Custom WordPress Development' : 'WordPress Sur Mesure',
    },
    h1: isEn
      ? {
          prefix: 'High-performance',
          targetWord: 'custom WordPress development',
          suffix: 'engineered for sub-second speed and enterprise publishing',
        }
      : {
          prefix: '',
          targetWord: 'Développement WordPress sur mesure',
          suffix: ': thèmes rapides & blocs Gutenberg au Maroc',
        },
    heroDescription: isEn
      ? 'Bespoke WordPress engineering stripped of plugin bloat. Custom Gutenberg block editors, hardened server security, sub-second TTFB, and PageSpeed 95+ guaranteed.'
      : 'Développement WordPress professionnel débarrassé de tout constructeur lourd : thèmes légers codés à la main, blocs Gutenberg sur-mesure avec ACF, sécurité blindée et PageSpeed 95+ garanti.',
    heroCta: {
      primaryText: isEn ? 'Build Your Custom WordPress' : 'Créer votre WordPress Sur-Mesure',
      secondaryText: isEn ? 'View WordPress Pricing' : 'Consulter les Tarifs WordPress',
    },
    heroIndicators: isEn
      ? [
          { title: 'Zero Visual Builders', subtitle: 'No Elementor or Divi bloat' },
          { title: 'Sub-450ms TTFB', subtitle: 'Server-level micro-caching' },
          { title: 'Custom Gutenberg', subtitle: 'Modular ACF React blocks' },
          { title: 'Hardened Security', subtitle: 'Protected XML-RPC & REST APIs' },
        ]
      : [
          { title: 'Zéro Constructeur Lourd', subtitle: 'Sans Elementor ni Divi lent' },
          { title: 'TTFB Inférieur à 450ms', subtitle: 'Mise en cache serveur Redis' },
          { title: 'Blocs Gutenberg Dédiés', subtitle: 'Édition modulaire avec ACF' },
          { title: 'Sécurité Serveur Blindée', subtitle: 'Verrouillage XML-RPC & failles' },
        ],
    stats: isEn
      ? [
          { value: '98/100', label: 'Average Mobile PageSpeed', sublabel: 'Clean semantic HTML output' },
          { value: '< 400ms', label: 'Time to First Byte (TTFB)', sublabel: 'Fast server-level caching' },
          { value: '0', label: 'Bloated Third-Party Builders', sublabel: '100% hand-crafted theme architecture' },
        ]
      : [
          { value: '98/100', label: 'Score Mobile PageSpeed', sublabel: 'Balisage HTML propre et léger' },
          { value: '< 400ms', label: 'Temps de Réponse Serveur', sublabel: 'Cache mémoire Redis et OPcache' },
          { value: '0', label: 'Constructeur Tiers Utilisé', sublabel: 'Thème exclusif développé à la main' },
        ],
    differentiation: {
      tag: isEn ? 'WHY CUSTOM WORDPRESS' : 'POURQUOI LE SUR-MESURE',
      h2: isEn
        ? 'Custom Gutenberg Engineering vs Off-the-Shelf Market Themes'
        : 'WordPress Sur-Mesure vs Thèmes Préconçus Envato',
      subtitle: isEn
        ? 'Why serious corporate brands replace slow commercial templates with lightweight bespoke WordPress themes.'
        : 'Pourquoi les entreprises exigeantes abandonnent les thèmes commerciaux empilant 40 extensions.',
      colStandard: isEn ? 'Commercial Marketplace Themes' : 'Thèmes Marchands / Elementor',
      colBespoke: isEn ? 'Our Custom Gutenberg Build' : 'Notre WordPress Sur-Mesure',
      rows: isEn
        ? [
            { aspect: 'Performance Budget', standard: 'Heavy page builders loading 3MB+ of unused CSS & JS', bespoke: 'Lean, semantic markup loading under 180kB total page weight' },
            { aspect: 'Editorial Autonomy', standard: 'Fragile visual grids that break on client content edits', bespoke: 'Custom Gutenberg blocks matching your design system precisely' },
            { aspect: 'Security Vulnerability', standard: '30+ plugins with constant exposed zero-day vulnerabilities', bespoke: 'Hardened architecture with fewer than 5 rigorously vetted plugins' },
            { aspect: 'Core Web Vitals', standard: 'Failing mobile LCP and severe Cumulative Layout Shifts', bespoke: 'Flawless green Core Web Vitals on real mobile 4G connections' },
            { aspect: 'Database Cleanliness', standard: 'Massive transient spam, post revisions, and orphaned metadata', bespoke: 'Clean, optimized relational queries and automated table indexing' },
          ]
        : [
            { aspect: 'Poids des Pages', standard: 'Constructeurs visuels chargeant 3 Mo+ de scripts inutiles', bespoke: 'Balisage ultra-léger pesant moins de 180 ko au chargement initial' },
            { aspect: 'Autonomie Éditoriale', standard: 'Grilles visuelles fragiles qui se décalent à la moindre saisie', bespoke: 'Blocs Gutenberg ergonomiques respectant votre charte graphique' },
            { aspect: 'Vulnérabilité Sécurité', standard: '30+ extensions créant autant de failles d’intrusion potentielles', bespoke: 'Socle durci fonctionnant avec moins de 5 plugins indispensables' },
            { aspect: 'Core Web Vitals', standard: 'Scores rouges sur mobile avec LCP > 4s et sauts d’écran (CLS)', bespoke: 'Scores 95+ vert garantis sur connexions mobiles 4G réelles' },
            { aspect: 'Propreté Base de Données', standard: 'Surcharge de métadonnées orphelines et révisions incontrôlées', bespoke: 'Tables MySQL nettoyées, indexées et requêtes SQL optimisées' },
          ],
    },
    pillars: {
      tag: isEn ? 'WORDPRESS ARCHITECTURE' : 'ARCHITECTURE TECHNIQUE',
      h2: isEn ? 'Lightweight WordPress Pillars' : 'Piliers d’un WordPress d’Entreprise',
      subtitle: isEn
        ? 'Engineered for high editorial productivity, sub-second speeds, and enterprise security.'
        : 'Conçu pour allier le confort d’édition de WordPress aux performances d’un site codé sur-mesure.',
      items: isEn
        ? [
            {
              title: 'Bespoke Gutenberg Block Library',
              desc: 'Custom drag-and-drop editorial blocks engineered with ACF Pro and React, matching your brand typography and design tokens.',
              metric: '100%',
              metricLabel: 'Design Consistency',
              specs: ['Zero HTML breakage by content editors', 'Reusable block patterns and templates', 'Granular field permissions'],
            },
            {
              title: 'Advanced Object & Page Caching',
              desc: 'Multi-layer server caching combining Redis object cache, FastCGI micro-caching, and Brotli compression for instant responses.',
              metric: '< 300ms',
              metricLabel: 'Cached Response Time',
              specs: ['Redis persistent object cache', 'Automated cache purge on post publish', 'Edge CDN HTML caching'],
            },
            {
              title: 'Hardened Security Protocol',
              desc: 'Proactive protection eliminating attack vectors: XML-RPC disabled, customized login routes, and automated file integrity checks.',
              metric: '0',
              metricLabel: 'Unrestricted Endpoints',
              specs: ['Disabled default user enumeration', 'Two-factor authentication (2FA)', 'Strict security headers and CSP'],
            },
            {
              title: 'Native SEO & Clean Schema Markup',
              desc: 'Built-in semantic breadcrumbs, Schema.org Article / WebPage JSON-LD, clean permalinks, and automated XML sitemaps.',
              metric: '100/100',
              metricLabel: 'Technical SEO Quality',
              specs: ['Automated Open Graph image rendering', 'Zero duplicated category archives', 'Optimized canonical management'],
            },
          ]
        : [
            {
              title: 'Bibliothèque de Blocs Gutenberg Sur-Mesure',
              desc: 'Composants éditoriaux modulaires développés avec ACF Pro et React, garantissant une mise en page parfaite sans coder.',
              metric: '100%',
              metricLabel: 'Respect de la Charte',
              specs: ['Impossible de déformer la mise en page', 'Modèles de sections réutilisables', 'Champs de saisie intuitifs'],
            },
            {
              title: 'Mise en Cache Redis & Vitesse Extrême',
              desc: 'Architecture serveur combinant cache d’objets Redis, FastCGI micro-cache Nginx et compression Brotli de pointe.',
              metric: '< 300ms',
              metricLabel: 'Affichage des Pages',
              specs: ['Cache d’objets Redis en RAM', 'Purge automatique à la publication', 'Délivrance instantanée via CDN'],
            },
            {
              title: 'Sécurité Serveur Durcie & Pare-Feu',
              desc: 'Verrouillage strict des points d’entrée : XML-RPC neutralisé, masquage de l’administration et contrôle d’intégrité.',
              metric: '0',
              metricLabel: 'Point d’Accès Non Protégé',
              specs: ['Énumération des comptes bloquée', 'Double authentification obligatoire', 'En-têtes HTTP de sécurité stricts'],
            },
            {
              title: 'SEO Technique & Données Structurées',
              desc: 'Architecture en cocons sémantiques, balisage Schema.org natif, gestion saine de la pagination et sitemaps XML automatisés.',
              metric: '100/100',
              metricLabel: 'Propreté SEO Googlebot',
              specs: ['Génération automatique Open Graph', 'Désindexation des archives inutiles', 'Canoniques strictement vérifiées'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'DEVELOPMENT STACK' : 'STACK TECHNIQUE WORDPRESS',
      h2: isEn ? 'Enterprise WordPress Engineering' : 'Technologies WordPress de Pointe',
      subtitle: isEn
        ? 'We build exclusively with modern PHP 8.3+, ACF Pro, modular SCSS/Tailwind, and Nginx edge infrastructure.'
        : 'Nous développons sur PHP 8.3+, ACF Pro, Tailwind CSS et serveurs Nginx pour des performances maximales.',
      items: [
        {
          name: 'WordPress Core (PHP 8.3+)',
          badge: 'Engine',
          title: isEn ? 'Latest Secure Runtime' : 'Moteur PHP 8.3+ Sécurisé',
          desc: isEn
            ? 'Optimized PHP 8.3 execution with JIT compiler, OPcache preloading, and minimal memory footprints per request.'
            : 'Exécution PHP 8.3 optimisée avec préchargement OPcache et consommation mémoire réduite au minimum.',
        },
        {
          name: 'Advanced Custom Fields Pro',
          badge: 'Editor',
          title: isEn ? 'Custom Gutenberg Blocks' : 'Blocs Gutenberg Modulaires',
          desc: isEn
            ? 'Robust, structured metadata modeling paired with custom native React Gutenberg editing components.'
            : 'Structuration rigoureuse des données et création de blocs natifs React simples à manipuler pour les rédacteurs.',
        },
        {
          name: 'Tailwind CSS / SCSS',
          badge: 'Styling',
          title: isEn ? 'Zero Runtime CSS Bloat' : 'Styles Épurés Zéro Déchet',
          desc: isEn
            ? 'Purged production stylesheets weighing less than 25kB, eliminating unused third-party plugin stylesheets.'
            : 'Feuilles de style compilées et purgées pesant moins de 25 ko, éliminant tout style superflu des extensions.',
        },
        {
          name: 'Redis Object Cache',
          badge: 'Memory',
          title: isEn ? 'In-Memory Query Cache' : 'Cache d’Objets en Mémoire',
          desc: isEn
            ? 'Caches complex WordPress database queries in RAM, reducing SQL server queries from 80+ down to under 5 per view.'
            : 'Stockage en RAM des requêtes SQL complexes, faisant chuter le nombre d’appels à la base de 80 à moins de 5 par page.',
        },
        {
          name: 'Nginx FastCGI Cache',
          badge: 'Server',
          title: isEn ? 'Edge Micro-Caching' : 'Micro-Mise en Cache Serveur',
          desc: isEn
            ? 'Serves static HTML snapshots directly from server memory without triggering PHP runtime for unauthenticated visitors.'
            : 'Délivrance directe des pages HTML depuis la mémoire serveur sans solliciter le moteur PHP pour les visiteurs.',
        },
        {
          name: 'Git & Automated Deployments',
          badge: 'DevOps',
          title: isEn ? 'Versioned CI/CD Pipeline' : 'Déploiements Versionnés Git',
          desc: isEn
            ? 'Theme code managed in private Git repositories with automated testing and zero-downtime deployment workflows.'
            : 'Code source versionné sous Git avec tests automatisés et mise en production sans aucune coupure de service.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'PRODUCTION RESULTS' : 'RÉSULTATS DE PRODUCTION',
      h2: isEn ? 'WordPress Speed & Conversion Transformations' : 'Transformations WordPress Concrètes',
      subtitle: isEn
        ? 'Real benchmarks from corporate brands that replaced bloated themes with our custom WordPress engineering.'
        : 'Mesures réelles constatées après refonte de thèmes WordPress lourds vers notre architecture Gutenberg.',
      items: isEn
        ? [
            {
              sector: 'Corporate Real Estate & Investments',
              city: 'Casablanca Finance City',
              title: 'Portfolio Showcase Rebuilt from Elementor to Gutenberg',
              problem: 'Original Elementor site taking 5.2s on mobile 4G with frequent plugin update crashes and 42 active plugins.',
              solution: 'Built custom WordPress theme with 12 bespoke Gutenberg blocks, Redis cache, and pruned plugin list to 4 essentials.',
              metrics: [
                { value: '340ms', label: 'Average Mobile LCP' },
                { value: '99/100', label: 'Mobile PageSpeed' },
                { value: '-90%', label: 'Active Plugins' },
              ],
            },
            {
              sector: 'B2B Industrial Consulting',
              city: 'Tanger & Paris',
              title: 'Multilingual Corporate Knowledge Hub Migration',
              problem: 'Slow WPML setup with database overhead and unoptimized media slowing down European and Moroccan visitors.',
              solution: 'Re-engineered clean bilingual architecture with sub-second page delivery and automated WebP image delivery.',
              metrics: [
                { value: '+75%', label: 'Organic Search Traffic' },
                { value: '< 400ms', label: 'Server Response (TTFB)' },
                { value: '0', label: 'Security Alerts in 2 Years' },
              ],
            },
          ]
        : [
            {
              sector: 'Immobilier d’Entreprise & Investissement',
              city: 'Casablanca Finance City',
              title: 'Refonte d’un Site Vitrine sous Elementor vers Gutenberg',
              problem: 'Site sous Elementor très lent (5,2s sur mobile 4G) saturé par 42 extensions actives et plantages récurrents.',
              solution: 'Développement d’un thème sur-mesure avec 12 blocs Gutenberg dédiés, cache Redis et réduction à 4 plugins.',
              metrics: [
                { value: '340ms', label: 'LCP Moyen sur Mobile' },
                { value: '99/100', label: 'Score Google PageSpeed' },
                { value: '-90%', label: 'Extensions Actives' },
              ],
            },
            {
              sector: 'Conseil Industriel & Ingénierie B2B',
              city: 'Tanger & Paris',
              title: 'Portail Bilingue International Haute Performance',
              problem: 'Lenteur excessive liée à un module multilingue lourd et absence totale de mise en cache serveur.',
              solution: 'Reconception bilingue propre avec temps de chargement sous la seconde et optimisation WebP automatique.',
              metrics: [
                { value: '+75%', label: 'Croissance Trafic Organique' },
                { value: '< 400ms', label: 'Temps de Réponse TTFB' },
                { value: '0', label: 'Alerte Sécurité sur 2 Ans' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'DELIVERY PROCESS' : 'MÉTHODOLOGIE DE DÉVELOPPEMENT',
      h2: isEn ? 'Predictable 5-Phase WordPress Protocol' : 'Protocole WordPress en 5 Étapes Claires',
      subtitle: isEn
        ? 'From design system to production launch, every milestone is backed by concrete deliverables.'
        : 'De la création des blocs à la mise en ligne, chaque étape garantit propreté et rapidité.',
      phases: isEn
        ? [
            { step: '01', title: 'Content Model & Block Scoping', duration: 'Week 1', desc: 'Inventory of custom post types, taxonomy structures, and editorial block specifications.' },
            { step: '02', title: 'Figma Design System to Blocks', duration: 'Week 2', desc: 'Translating brand guidelines into interactive Figma layouts and responsive block patterns.' },
            { step: '03', title: 'Clean Theme & Block Coding', duration: 'Weeks 3-4', desc: 'Hand-crafted PHP/React Gutenberg blocks, strict styling, and database performance tuning.' },
            { step: '04', title: 'Security Audit & Speed QA', duration: 'Week 5', desc: 'Penetration testing, XML-RPC disabling, Core Web Vitals audit, and content editor testing.' },
            { step: '05', title: 'Production Cutover & Training', duration: 'Week 6', desc: 'Zero-downtime deployment, server caching configuration, and guided editor video training.' },
          ]
        : [
            { step: '01', title: 'Modélisation & Cadrage des Blocs', duration: 'Semaine 1', desc: 'Inventaire des types de contenus, arborescence des catégories et spécifications des blocs sur-mesure.' },
            { step: '02', title: 'Design Figma & Prototypage', duration: 'Semaine 2', desc: 'Conception des maquettes responsives et validation des gabarits éditoriaux sur mobile et desktop.' },
            { step: '03', title: 'Développement du Thème & Blocs', duration: 'Semaines 3-4', desc: 'Programmation à la main des blocs Gutenberg, intégration Tailwind CSS et optimisation des requêtes.' },
            { step: '04', title: 'Audit Sécurité & PageSpeed', duration: 'Semaine 5', desc: 'Durcissement serveur, tests d’intrusion, optimisation Core Web Vitals et vérification cross-browser.' },
            { step: '05', title: 'Mise en Ligne & Formation', duration: 'Semaine 6', desc: 'Bascule sans coupure, configuration du cache Redis et session de formation pour vos équipes de rédaction.' },
          ],
    },
    siblings: {
      tag: isEn ? 'CMS EVOLUTION' : 'ÉCOSYSTÈME CMS & ÉVOLUTION',
      h2: isEn
        ? 'Complementary Services for WordPress Growth'
        : 'Prestations Complémentaires pour Accompagner votre Site WordPress',
      subtitle: isEn
        ? 'A modern WordPress installation delivers maximum impact when backed by migration safeguards, continuous retainers, and custom API integrations.'
        : 'Votre site WordPress déploie son plein potentiel lorsqu’il s’articule avec une refonte sécurisée, un suivi technique proactif et des architectures sur-mesure.',
      items: isEn
        ? [
            {
              title: 'SEO Website Redesign',
              desc: 'Migrate outdated WordPress or CMS platforms to clean architectures with 100% SEO traffic preservation.',
              url: '/en/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'WordPress Maintenance & Speed',
              desc: 'Core and plugin security updates, 24/7 uptime monitoring, and guaranteed 90+ Lighthouse speeds.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Headless WordPress integrations with React frontends, proprietary plugins, and custom external APIs.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Ecommerce Storefront Development',
              desc: 'High-speed WooCommerce engineering with Moroccan CMI payment gateways and optimized checkout.',
              url: '/en/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
          ]
        : [
            {
              title: 'Refonte de Site Web Sécurisée',
              desc: 'Modernisation de sites existants avec préservation rigoureuse de 100% de vos positions et backlinks SEO.',
              url: '/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'Maintenance & Performance WordPress',
              desc: 'Mises à jour sécurisées sans régression, surveillance 24/7 et garantie de score PageSpeed 90+.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Architecture WordPress Headless avec frontend React ou création d’extensions métier propriétaires.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Boutiques E-Commerce WooCommerce',
              desc: 'Boutiques WooCommerce rapides avec passerelle bancaire CMI marocaine et tunnel d’achat fluide.',
              url: '/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
          ],
    },
    faq: {
      tag: isEn ? 'WORDPRESS FAQ' : 'QUESTIONS WORDPRESS',
      h2: isEn ? 'Custom WordPress FAQ' : 'Questions sur le Développement WordPress',
      subtitle: isEn
        ? 'Clear answers regarding visual editors, plugin maintenance, and server requirements.'
        : 'Réponses concrètes sur l’autonomie éditoriale, les extensions et la maintenance.',
      items: isEn
        ? [
            {
              q: 'Why do you avoid visual page builders like Elementor or Divi?',
              a: 'Visual builders inject massive CSS and JavaScript bloat that damages Core Web Vitals and creates recurring maintenance fragility. Our custom Gutenberg blocks render native, lightweight markup with sub-second speeds.',
            },
            {
              q: 'How do you secure a custom WordPress website against hackers?',
              a: 'We implement server-level hardening: disabling XML-RPC, isolating database credentials, enforcing two-factor authentication, and restricting admin access by IP when required.',
            },
            {
              q: 'Can my non-technical marketing team edit all content easily?',
              a: 'Yes. Custom Gutenberg blocks provide intuitive, visual field editors where your team can modify text, swap images, and reorder sections without touching a single line of code.',
            },
            {
              q: 'Can WordPress be connected as a Headless CMS to React or Next.js?',
              a: 'Yes. We frequently build headless architectures where WordPress functions purely as a content backend via REST or GraphQL, powering a lightning-fast React frontend.',
            },
          ]
        : [
            {
              q: 'Pourquoi éviter les constructeurs de pages comme Elementor ?',
              a: "Les constructeurs visuels injectent des dizaines de scripts et feuilles de style inutiles qui dégradent le score PageSpeed et l'expérience mobile. Nos blocs Gutenberg sur-mesure chargent instantanément.",
            },
            {
              q: 'Comment sécurisez-vous un site WordPress en production ?',
              a: "Nous appliquons des règles de durcissement serveur strictes, désactivons l'exécution XML-RPC non sollicitée, isolons la base de données et configurons un pare-feu applicatif.",
            },
            {
              q: 'Mes équipes marketing pourront-elles modifier les contenus en toute autonomie ?',
              a: 'Parfaitement. Les blocs Gutenberg sur-mesure offrent une interface d’édition visuelle et intuitive permettant de modifier textes, images et agencements sans aucune compétence technique.',
            },
            {
              q: 'Peut-on utiliser WordPress en mode Headless avec React ?',
              a: 'Oui. Nous concevons des architectures découplées où WordPress sert d’outil d’administration éditorial via API GraphQL ou REST, alimentant une application front-end React ultra-rapide.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Custom WordPress Packages' : 'Tarifs & Forfaits WordPress Sur-Mesure',
      desc: isEn
        ? 'Fixed-price engineering packages including bespoke Gutenberg blocks, speed optimization, and server hardening. Zero recurring theme licenses.'
        : 'Des forfaits d’ingénierie WordPress clairs au forfait, incluant vos blocs sur-mesure et l’optimisation PageSpeed 95+ garantie.',
      buttonText: isEn ? 'View WordPress Pricing & Packages' : 'Consulter les Tarifs WordPress',
    },
    finalCta: {
      h2: isEn ? 'Ready for a Lightning-Fast WordPress Site?' : 'Prêt pour un Site WordPress Rapide et Sécurisé ?',
      desc: isEn
        ? 'Schedule a direct engineering consultation or request a detailed written quote within 24 hours. Zero sales pitch, just actionable technical recommendations.'
        : 'Échangez directement avec un expert WordPress senior ou recevez un devis clair sous 24h. Zéro discours commercial, uniquement des solutions techniques fiables.',
      primaryButton: isEn ? 'Schedule WordPress Consultation' : 'Planifier un Échange Technique',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['PageSpeed 95+ mobile score', 'Zero bloated visual builders', '100% theme source code ownership', 'Binding written quote in 24h']
        : ['Score PageSpeed 95+ sur mobile', 'Zéro constructeur lourd type Elementor', 'Propriété 100% du thème créé', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
