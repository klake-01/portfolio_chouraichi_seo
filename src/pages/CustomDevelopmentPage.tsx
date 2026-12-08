/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface CustomDevelopmentPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const CustomDevelopmentPage: React.FC<CustomDevelopmentPageProps> = ({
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
      current: isEn ? 'Bespoke Software Development' : 'Développement Sur Mesure',
    },
    h1: isEn
      ? {
          prefix: 'Engineering mission-critical platforms with',
          targetWord: 'bespoke web software development',
          suffix: 'and zero tech debt',
        }
      : {
          prefix: 'Ingénierie &',
          targetWord: 'développement web sur mesure',
          suffix: 'pour entreprises ambitieuses au Maroc',
        },
    heroDescription: isEn
      ? 'Custom software architecture engineered for performance, strict code ownership, decoupled APIs, and long-term enterprise scalability without recurring SaaS tax.'
      : 'Architectures web propriétaires pensées pour la vitesse pure, 100% de propriété intellectuelle du code source, conformité CNDP Loi 09-08 et évolutivité sans abonnement CMS captif.',
    heroCta: {
      primaryText: isEn ? 'Schedule Architecture Review' : 'Échanger sur votre Architecture',
      secondaryText: isEn ? 'Explore Cost Estimates' : 'Consulter les Tarifs',
    },
    heroIndicators: isEn
      ? [
          { title: '100% Code Ownership', subtitle: 'Zero monthly vendor lock-in' },
          { title: 'Sub-400ms TTFB', subtitle: 'Ultra-fast API response times' },
          { title: 'Decoupled Core', subtitle: 'Independent frontend & backend' },
          { title: 'Full CNDP & GDPR', subtitle: 'Strict institutional compliance' },
        ]
      : [
          { title: '100% Code Propriétaire', subtitle: 'Zéro redevance logicielle mensuelle' },
          { title: 'TTFB Inférieur à 400ms', subtitle: 'Temps de réponse serveur instantané' },
          { title: 'Architecture Découplée', subtitle: 'Indépendance frontend et backend' },
          { title: 'Conformité CNDP 09-08', subtitle: 'Chiffrement et protection des données' },
        ],
    stats: isEn
      ? [
          { value: '< 350ms', label: 'API Response Time', sublabel: 'Benchmarked on edge networks' },
          { value: '100%', label: 'IP & Code Ownership', sublabel: 'Git repository handed over to you' },
          { value: '0 MAD', label: 'Recurring CMS Tax', sublabel: 'Zero recurring third-party licenses' },
        ]
      : [
          { value: '< 350ms', label: 'Temps de Réponse API', sublabel: 'Testé sur réseaux 4G/fibre Maroc' },
          { value: '100%', label: 'Propriété du Code', sublabel: 'Dépôt Git complet transféré' },
          { value: '0 MAD', label: 'Redevance CMS Mensuelle', sublabel: 'Zéro coût caché ou dépendance plugin' },
        ],
    differentiation: {
      tag: isEn ? 'WHY BESPOKE CODE' : 'POURQUOI LE SUR-MESURE',
      h2: isEn
        ? 'Bespoke Software Architecture vs Generic Templates'
        : 'Architecture Sur-Mesure vs Thèmes Préconçus',
      subtitle: isEn
        ? 'Why high-growth enterprises outgrow generic WordPress templates and closed SaaS platforms.'
        : 'Pourquoi les entreprises en forte croissance abandonnent les CMS génériques au profit d’architectures modulaires.',
      colStandard: isEn ? 'Generic CMS & Builders' : 'CMS Préconçus & No-Code',
      colBespoke: isEn ? 'Our Bespoke Engineering' : 'Notre Ingénierie Sur-Mesure',
      rows: isEn
        ? [
            { aspect: 'Intellectual Property', standard: 'Locked into proprietary SaaS platforms', bespoke: '100% proprietary code owned by your company' },
            { aspect: 'Performance Baseline', standard: 'Slow TTFB (> 2.5s) from 40+ third-party plugins', bespoke: 'Sub-400ms TTFB with clean TypeScript compile' },
            { aspect: 'Security Surface', standard: 'Frequent zero-day vulnerabilities in plugins', bespoke: 'Hardened architecture, strict RBAC, no plugin exploits' },
            { aspect: 'Data Sovereignty', standard: 'Data stored on foreign uncontrolled clouds', bespoke: 'Full CNDP compliance with sovereign cloud choices' },
            { aspect: 'API Scalability', standard: 'Clunky monolithic database mutations', bespoke: 'REST / GraphQL decoupled micro-services' },
          ]
        : [
            { aspect: 'Propriété Intellectuelle', standard: 'Captif d’abonnements SaaS ou de thèmes fermés', bespoke: '100% propriétaire de vos sources et bases de données' },
            { aspect: 'Vitesse de Chargement', standard: 'Lenteur (> 2,5s) due à l’empilement de 40+ plugins', bespoke: 'Temps de réponse sub-seconde (< 400ms) et PageSpeed 95+' },
            { aspect: 'Sécurité Applicative', standard: 'Vulnérabilités récurrentes sur les extensions', bespoke: 'Code audité, rôles RBAC stricts, zéro faille plugin' },
            { aspect: 'Souveraineté des Données', standard: 'Données hébergées hors Maroc sans contrôle', bespoke: 'Conformité CNDP Loi 09-08 et choix du serveur local' },
            { aspect: 'Évolutivité API', standard: 'Bases de données rigides et difficiles à interfacer', bespoke: 'APIs REST et GraphQL ultra-rapides et modulaires' },
          ],
    },
    pillars: {
      tag: isEn ? 'TECHNICAL ARCHITECTURE' : 'PILIERS TECHNIQUES',
      h2: isEn ? 'Core Engineering Pillars' : 'Nos Piliers d’Ingénierie',
      subtitle: isEn
        ? 'Engineered with production-grade reliability, strict static typing, and high test coverage.'
        : 'Conçu avec une rigueur industrielle : typage TypeScript strict, tests automatisés et zéro dette technique.',
      items: isEn
        ? [
            {
              title: 'Decoupled Front-to-Back Flow',
              desc: 'Modern React / Next.js clients communicating with isolated Fastify backends for independent deployment cycles.',
              metric: '99.9%',
              metricLabel: 'Uptime Availability',
              specs: ['Independent CI/CD pipelines', 'Zero-downtime rolling releases', 'Stateless JWT & cookie security'],
            },
            {
              title: 'Custom Database & Query Engine',
              desc: 'PostgreSQL architectures with Prisma ORM and Redis multi-layer caching for sub-millisecond retrieval.',
              metric: '< 15ms',
              metricLabel: 'Database Query Time',
              specs: ['Optimized indexing strategies', 'Connection pooling with PgBouncer', 'Automated automated daily backups'],
            },
            {
              title: 'Institutional CNDP & GDPR Security',
              desc: 'Engineered from line one to meet Moroccan data protection law 09-08 and international privacy mandates.',
              metric: '100%',
              metricLabel: 'Regulatory Compliance',
              specs: ['AES-256 encrypted fields', 'Granular audit log trails', 'Right-to-erasure workflows'],
            },
            {
              title: 'Native Technical SEO Prerendering',
              desc: 'Hybrid SSG and SSR engines ensuring search bots index 100% of HTML without client-side rendering penalties.',
              metric: '100/100',
              metricLabel: 'Lighthouse SEO Score',
              specs: ['Schema.org JSON-LD graph', 'Canonical URL enforcement', 'Automated XML sitemap sync'],
            },
          ]
        : [
            {
              title: 'Architecture Découplée Moderne',
              desc: 'Front-end React ultra-réactif communicant via API avec un backend Fastify indépendant et hautement sécurisé.',
              metric: '99,9%',
              metricLabel: 'Disponibilité Système',
              specs: ['Déploiements continus CI/CD', 'Mises à jour sans coupure', 'Sessions sécurisées HttpOnly'],
            },
            {
              title: 'Base de Données & Cache Haute Vitesse',
              desc: 'Modélisation PostgreSQL avec ORM Prisma et couche de cache Redis en mémoire vive pour des lectures instantanées.',
              metric: '< 15ms',
              metricLabel: 'Exécution des Requêtes',
              specs: ['Indexation sémantique ciblée', 'Pooling de connexions robuste', 'Sauvegardes chiffrées quotidiennes'],
            },
            {
              title: 'Sécurité CNDP Loi 09-08 & RGPD',
              desc: 'Conception conforme dès la première ligne de code avec gestion stricte du consentement et isolation des données.',
              metric: '100%',
              metricLabel: 'Conformité Réglementaire',
              specs: ['Chiffrement AES-256 au repos', 'Journaux d’audit infalsifiables', 'Workflow d’exercice des droits'],
            },
            {
              title: 'SEO Technique & Rendu Hybride Natif',
              desc: 'Prérendu statique SSG garantissant aux robots Google un accès immédiat au contenu textuel et balisage Schema.',
              metric: '100/100',
              metricLabel: 'Score SEO Lighthouse',
              specs: ['Microdonnées Schema.org complètes', 'Gestion canonique stricte', 'Sitemap XML synchronisé'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'OUR CORE STACK' : 'NOTRE STACK TECHNIQUE',
      h2: isEn ? 'Enterprise-Grade Technologies' : 'Technologies Industrielles Éprouvées',
      subtitle: isEn
        ? 'We only use modern, open-source technologies with proven global adoption and strong security roadmaps.'
        : 'Nous sélectionnons des technologies modernes et open-source garantissant indépendance et pérennité.',
      items: [
        {
          name: 'React 19 & Next.js',
          badge: 'Frontend',
          title: isEn ? 'Component Architecture' : 'Architecture Composants',
          desc: isEn
            ? 'Blazing-fast client interactions with React Server Components, zero hydration mismatches, and optimized Core Web Vitals.'
            : 'Interfaces interactives ultra-fluides, composants modulaires et scores Core Web Vitals parfaits sur mobile.',
        },
        {
          name: 'TypeScript',
          badge: 'Safety',
          title: isEn ? 'Strict Type Safety' : 'Typage Strict & Zéro Bug',
          desc: isEn
            ? 'End-to-end typed contracts between database, backend APIs, and frontend state, eliminating runtime exceptions.'
            : 'Contrats typés de bout en bout entre base de données, API et interface pour éliminer les erreurs d’exécution.',
        },
        {
          name: 'Fastify & Node.js',
          badge: 'Backend',
          title: isEn ? 'High-Throughput APIs' : 'APIs Haute Performance',
          desc: isEn
            ? 'Low-overhead HTTP framework serving tens of thousands of requests per second with microsecond latency overhead.'
            : 'Framework serveur ultra-léger capable de traiter des milliers de requêtes par seconde avec une latence minime.',
        },
        {
          name: 'PostgreSQL & Prisma',
          badge: 'Database',
          title: isEn ? 'Relational Integrity' : 'Intégrité & Robustesse',
          desc: isEn
            ? 'ACID-compliant relational storage with schema migrations, strict data contracts, and advanced JSON query support.'
            : 'Stockage relationnel conforme ACID, migrations de schémas automatisées et requêtes SQL optimisées.',
        },
        {
          name: 'Redis',
          badge: 'Cache',
          title: isEn ? 'Sub-Millisecond Cache' : 'Mise en Cache Mémoire',
          desc: isEn
            ? 'Distributed in-memory key-value store for session persistence, rate limiting, and frequent query acceleration.'
            : 'Cache en mémoire vive pour persistance des sessions, limitation du débit et accélération des données fréquentes.',
        },
        {
          name: 'Docker & Nginx',
          badge: 'DevOps',
          title: isEn ? 'Containerized Workflows' : 'Conteneurisation Isolée',
          desc: isEn
            ? 'Isolated production environments with automated SSL termination, Brotli compression, and immutable builds.'
            : 'Environnements de production isolés, certificats SSL automatiques et compression Brotli optimisée.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'PROVEN DELIVERABLES' : 'RÉSULTATS DE PRODUCTION',
      h2: isEn ? 'Custom Engineering in Production' : 'Projets Sur-Mesure en Production',
      subtitle: isEn
        ? 'Real performance benchmarks from enterprise clients who migrated from monolithic CMS to custom code.'
        : 'Mesures réelles constatées chez nos clients ayant migré d’un CMS lourd vers une solution sur-mesure.',
      items: isEn
        ? [
            {
              sector: 'FinTech & B2B Invoicing',
              city: 'Casablanca',
              title: 'Multi-Tenant Billing Platform Migration',
              problem: 'Legacy WordPress portal crashing during peak month-end invoicing with unacceptably high database lockups.',
              solution: 'Re-engineered backend with Fastify and PostgreSQL, accompanied by a reactive React dashboard and real-time PDF generation.',
              metrics: [
                { value: '380ms', label: 'Dashboard Load Time' },
                { value: '99.98%', label: 'Monthly Uptime' },
                { value: '0 MAD', label: 'Plugin Licenses' },
              ],
            },
            {
              sector: 'Industrial Equipment Logistics',
              city: 'Tanger Med',
              title: 'High-Volume Inventory Tracking Web Application',
              problem: 'Third-party SaaS charging prohibitive monthly seat licenses with zero local CNDP compliance assurance.',
              solution: 'Built a proprietary internal tracking platform with role-based access, barcode scanning integration, and localized Moroccan hosting.',
              metrics: [
                { value: '-65%', label: '5-Year Software Cost' },
                { value: '100%', label: 'CNDP Compliance' },
                { value: '4.9/5', label: 'Internal Staff CSAT' },
              ],
            },
          ]
        : [
            {
              sector: 'FinTech & Facturation B2B',
              city: 'Casablanca',
              title: 'Migration d’un Portail Multi-Entreprises',
              problem: 'Ancien portail sous WordPress saturé lors des clôtures comptables mensuelles avec blocages de base de données.',
              solution: 'Reconception complète en Fastify et PostgreSQL avec tableau de bord React et génération de factures en temps réel.',
              metrics: [
                { value: '380ms', label: 'Affichage Tableau de Bord' },
                { value: '99,98%', label: 'Disponibilité Mensuelle' },
                { value: '0 MAD', label: 'Licences Extensions' },
              ],
            },
            {
              sector: 'Logistique Industrielle',
              city: 'Tanger Med',
              title: 'Application Web de Suivi des Stocks en Temps Réel',
              problem: 'SaaS tiers facturant des abonnements excessifs par utilisateur sans conformité avec la réglementation marocaine.',
              solution: 'Développement d’une plateforme propriétaire avec gestion fine des rôles, scan code-barres et hébergement sécurisé.',
              metrics: [
                { value: '-65%', label: 'Coût Total sur 5 Ans' },
                { value: '100%', label: 'Conformité CNDP' },
                { value: '4,9/5', label: 'Satisfaction Utilisateurs' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'DELIVERY TIMELINE' : 'MÉTHODOLOGIE AGILE',
      h2: isEn ? 'Predictable 5-Phase Protocol' : 'Protocole en 5 Étapes Prévisibles',
      subtitle: isEn
        ? 'From requirements specification to production release, every milestone has binding deliverables.'
        : 'Du cadrage fonctionnel à la mise en ligne, chaque étape est validée par des livrables concrets.',
      phases: isEn
        ? [
            { step: '01', title: 'Architecture Scoping', duration: 'Week 1', desc: 'Data modeling, API contract definitions, user journey mapping, and CNDP compliance review.' },
            { step: '02', title: 'Design & Prototype', duration: 'Week 2', desc: 'Interactive Figma design systems, desktop and mobile responsive wireframes, component tokens.' },
            { step: '03', title: 'Clean Full-Stack Build', duration: 'Weeks 3-4', desc: 'TypeScript implementation, PostgreSQL database migrations, automated tests, and edge cache tuning.' },
            { step: '04', title: 'Security & QA Audit', duration: 'Week 5', desc: 'Penetration testing, cross-browser responsiveness, Core Web Vitals stress tests, and user testing.' },
            { step: '05', title: 'Deployment & Handover', duration: 'Week 6', desc: 'Zero-downtime production deployment, Git source code transfer, and administrator training sessions.' },
          ]
        : [
            { step: '01', title: 'Cadrage & Architecture', duration: 'Semaine 1', desc: 'Modélisation des données, contrats d’API, cartographie des flux et cadrage réglementaire CNDP.' },
            { step: '02', title: 'Design & Prototypage', duration: 'Semaine 2', desc: 'Maquettes interactives Figma, Design System complet et validation des parcours sur mobile.' },
            { step: '03', title: 'Développement Full-Stack', duration: 'Semaines 3-4', desc: 'Intégration TypeScript, migrations PostgreSQL, tests automatisés et mise en cache Redis.' },
            { step: '04', title: 'Sécurité & Recette', duration: 'Semaine 5', desc: 'Audit de sécurité, vérification cross-browser, optimisation Core Web Vitals et tests utilisateurs.' },
            { step: '05', title: 'Déploiement & Transfert', duration: 'Semaine 6', desc: 'Mise en production sans coupure, transfert complet des dépôts Git et formation de vos équipes.' },
          ],
    },
    siblings: {
      tag: isEn ? 'INTERCONNECTED TECHNICAL ECOSYSTEM' : 'ÉCOSYSTÈME TECHNIQUE INTERCONNECTÉ',
      h2: isEn
        ? 'Complementary Services to Bespoke Web Software'
        : 'Prestations Complémentaires au Développement Sur Mesure',
      subtitle: isEn
        ? 'Bespoke engineering synergizes with scalable SaaS applications, high-converting UX/UI workflows, and proactive performance retainers.'
        : 'Une architecture sur mesure s’articule avec des applications métiers, une expérience UX pensée pour la conversion et une maintenance proactive.',
      items: isEn
        ? [
            {
              title: 'React Web Applications',
              desc: 'Scalable SaaS portals and data dashboards engineered with React and Next.js.',
              url: '/en/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Website Maintenance & Speed',
              desc: 'Continuous uptime monitoring, guaranteed 90+ Lighthouse scores, and proactive security.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'High-Velocity Ecommerce',
              desc: 'Headless digital storefronts with integrated Moroccan CMI and international payment gateways.',
              url: '/en/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
            {
              title: 'UX/UI Product Design',
              desc: 'Figma design systems and user journey optimization engineered to maximize conversion rates.',
              url: '/en/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Custom Mobile App Development',
              desc: 'Cross-platform iOS & Android apps engineered with React Native & Flutter sharing your custom API.',
              url: '/en/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'All Web Development Services',
              desc: 'Explore our full-stack web engineering hub: custom software, SaaS, WordPress, and redesigns.',
              url: '/en/web-development/',
              iconType: 'custom',
            },
          ]
        : [
            {
              title: 'Applications Web React',
              desc: 'Développement de portails SaaS et tableaux de bord complexes avec React et Next.js.',
              url: '/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Maintenance & Performance Web',
              desc: 'Maintien en conditions opérationnelles, garantie de score Lighthouse 90+ et sécurité continue.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
            {
              title: 'Boutiques E-Commerce Haute Vitesse',
              desc: 'Boutiques headless et solutions de commerce en ligne intégrant le paiement CMI et Stripe.',
              url: '/web-development/ecommerce/',
              iconType: 'ecommerce',
            },
            {
              title: 'Conception UX/UI Design',
              desc: 'Design systems Figma et parcours utilisateurs orientés maximisation du taux de conversion.',
              url: '/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Applications Mobiles iOS & Android',
              desc: 'Développement d’applications mobiles React Native & Flutter connectées à votre API sur mesure.',
              url: '/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'Pôle Création de Site Web Maroc',
              desc: 'Explorez l’ensemble de notre offre d’ingénierie web, architectures sur mesure et refontes SEO.',
              url: '/web-development/',
              iconType: 'custom',
            },
          ],
    },
    faq: {
      tag: isEn ? 'FREQUENT QUESTIONS' : 'QUESTIONS FRÉQUENTES',
      h2: isEn ? 'Bespoke Development FAQ' : 'Questions sur le Développement Sur-Mesure',
      subtitle: isEn
        ? 'Clear answers regarding intellectual property, engineering timelines, and ongoing operations.'
        : 'Réponses précises sur la propriété intellectuelle, les délais et la maintenance applicative.',
      items: isEn
        ? [
            {
              q: 'What are the main advantages of bespoke development over a pre-made WordPress site?',
              a: 'A bespoke TypeScript build eliminates unnecessary plugin overhead, delivers sub-500ms load speeds, provides 100% source code ownership, and eliminates recurring SaaS licenses or security vulnerabilities common in generic templates.',
            },
            {
              q: 'How do you guarantee Moroccan CNDP Law 09-08 compliance?',
              a: 'All our custom architectures implement end-to-end encryption, strict user consent tracking, and localized secure database storage adhering to Moroccan CNDP regulations and GDPR standards.',
            },
            {
              q: 'Do you transfer 100% of the Git repository and intellectual property?',
              a: 'Yes. Upon project completion and final milestone approval, 100% of source code, build scripts, database schemas, and assets are permanently transferred to your company repository.',
            },
            {
              q: 'Can our internal engineering team maintain the application after handover?',
              a: 'Absolutely. We build with standard, clean TypeScript, provide comprehensive API documentation, and run guided technical handover sessions for your engineering staff.',
            },
          ]
        : [
            {
              q: "Quels sont les avantages d'un développement sur-mesure par rapport à un CMS ?",
              a: "Un site sur-mesure élimine tout code superflu, offre un temps de chargement sous 500 ms, garantit 100% de propriété intellectuelle du code source et ne dépend d'aucun abonnement mensuel propriétaire.",
            },
            {
              q: 'Comment assurez-vous la conformité CNDP Loi 09-08 ?',
              a: 'Toutes nos architectures intègrent le chiffrement des données de bout en bout, le consentement granulaire aux traceurs et le stockage sécurisé respectant la réglementation marocaine CNDP.',
            },
            {
              q: 'Suis-je propriétaire de l’intégralité du code source livré ?',
              a: 'Oui. À la livraison finale, l’intégralité du code source, des dépôts Git, des scripts de déploiement et des droits d’exploitation vous est cédée sans redevance future.',
            },
            {
              q: 'Nos développeurs internes pourront-ils maintenir et faire évoluer le projet ?',
              a: 'Parfaitement. Le code est rédigé en TypeScript standard avec typage strict, architecture modulaire et documentation claire, facilitant la reprise en main par vos équipes.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Clear Fixed-Price Engineering Sprints' : 'Grille Tarifaire Claire & Forfaits au Sprint',
      desc: isEn
        ? 'Custom web engineering engagements are priced transparently based on functional scope and architecture complexity. No recurring license fees.'
        : 'Nos projets de développement sur-mesure sont chiffrés au forfait avec des jalons précis. Aucun frais de licence récurrent.',
      buttonText: isEn ? 'View Development Pricing & Calculator' : 'Consulter les Tarifs Détaillés',
    },
    finalCta: {
      h2: isEn ? 'Ready to Build a High-Performance Digital Flagship?' : 'Prêt à Développer une Plateforme Web Sur-Mesure ?',
      desc: isEn
        ? 'Schedule a direct engineering consultation or request a detailed written quote within 24 hours. Zero sales pitch, just actionable technical architecture.'
        : 'Échangez directement avec un ingénieur senior ou recevez un devis détaillé sous 24h. Zéro discours commercial, uniquement des solutions d’architecture viables.',
      primaryButton: isEn ? 'Schedule Architecture Consultation' : 'Planifier un Échange Technique',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Sub-second response times', '100% Git code ownership', 'CNDP Law 09-08 compliant', 'Binding written quote in 24h']
        : ['Vitesse de chargement sub-seconde', 'Propriété 100% du code source', 'Conformité CNDP Loi 09-08', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
