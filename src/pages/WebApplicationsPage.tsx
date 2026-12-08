/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface WebApplicationsPageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const WebApplicationsPage: React.FC<WebApplicationsPageProps> = ({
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
      current: isEn ? 'Web Applications' : 'Développement React Marrakech',
    },
    h1: isEn
      ? {
          prefix: 'Engineering high-performance',
          targetWord: 'React web application development',
          suffix: 'for modern SaaS platforms',
        }
      : {
          prefix: '',
          targetWord: 'Développement React à Marrakech & au Maroc',
          suffix: ': Applications Web & SaaS de Production',
        },
    heroDescription: isEn
      ? 'Custom web application engineering using React, Next.js, and TypeScript. We build secure B2B client portals, high-volume SaaS dashboards, and real-time operational platforms.'
      : 'Ingénieur React, Next.js et TypeScript à Marrakech et au Maroc : conception d’applications web SaaS, portails clients B2B, APIs Node.js/PostgreSQL sécurisées et hébergement souverain conforme CNDP.',
    heroCta: {
      primaryText: isEn ? 'Discuss Your Web Application' : 'Cadrer votre Application Web',
      secondaryText: isEn ? 'View Pricing & Sprints' : 'Consulter les Tarifs',
    },
    heroIndicators: isEn
      ? [
          { title: 'React 19 & Next.js', subtitle: 'Modern component core' },
          { title: 'Secure RBAC Auth', subtitle: 'Strict role-based access' },
          { title: 'Sub-300ms Data Sync', subtitle: 'Real-time WebSocket & Redis' },
          { title: '100% Code Ownership', subtitle: 'Zero vendor lock-in' },
        ]
      : [
          { title: 'React 19 & Next.js', subtitle: 'Composants ultra-rapides' },
          { title: 'Authentification RBAC', subtitle: 'Gestion fine des droits d’accès' },
          { title: 'Synchronisation < 300ms', subtitle: 'Temps réel WebSocket & Redis' },
          { title: '100% Code Propriétaire', subtitle: 'Aucun abonnement logiciel captif' },
        ],
    stats: isEn
      ? [
          { value: '< 250ms', label: 'Dashboard Mutation Time', sublabel: 'Optimized with React Query & cache' },
          { value: '99.95%', label: 'Production Uptime SLA', sublabel: 'Containerized Docker deployments' },
          { value: '100%', label: 'Strict TypeScript Safety', sublabel: 'Zero unhandled runtime exceptions' },
        ]
      : [
          { value: '< 250ms', label: 'Temps de Mutation Écran', sublabel: 'Optimisé via React Query & Redis' },
          { value: '99,95%', label: 'Disponibilité SLA', sublabel: 'Déploiements conteneurisés Docker' },
          { value: '100%', label: 'Typage Strict TypeScript', sublabel: 'Zéro régression ou bug silencieux' },
        ],
    differentiation: {
      tag: isEn ? 'WHY CUSTOM WEB APPS' : 'INGÉNIERIE PRODUCTION VS NO-CODE / SAAS',
      h2: isEn
        ? 'Custom React Web Applications vs Off-the-Shelf SaaS'
        : 'Développement React & Next.js à Marrakech : Du Code de Production, Pas des Maquettes',
      subtitle: isEn
        ? 'Why companies switch from rigid third-party software subscriptions to bespoke React platforms.'
        : 'Pourquoi les entreprises à Marrakech et au Maroc choisissent une architecture React / TypeScript / PostgreSQL plutôt que des prototypes no-code fragiles ou des licences SaaS captives.',
      colStandard: isEn ? 'Off-the-Shelf SaaS' : 'Prototypes No-Code & SaaS Génériques',
      colBespoke: isEn ? 'Our Custom Web Applications' : 'Ingénierie React & Next.js de Production',
      rows: isEn
        ? [
            { aspect: 'Recurring License Cost', standard: '$50 to $200 per user every month indefinitely', bespoke: '0 MAD monthly user fees. 100% capital asset owned by you' },
            { aspect: 'Data Sovereignty & CNDP', standard: 'Data stored on foreign multi-tenant public clouds', bespoke: 'Full institutional compliance with local Moroccan hosting options' },
            { aspect: 'Workflow Alignment', standard: 'Forced to adapt company processes to software limits', bespoke: 'Tailored 100% to your internal team operations and workflows' },
            { aspect: 'Client Experience', standard: 'Generic look-and-feel with third-party vendor branding', bespoke: 'White-label, premium custom interface tailored to your brand' },
            { aspect: 'Integration Flexibility', standard: 'Strict API rate limits and siloed data exports', bespoke: 'Custom webhook pipelines and unlimited bi-directional sync' },
          ]
        : [
            { aspect: 'Coût des Licences', standard: '500 à 2 000 MAD par utilisateur chaque mois sans fin', bespoke: '0 MAD par utilisateur. Un actif technologique durable et valorisable' },
            { aspect: 'Souveraineté des Données', standard: 'Données stockées à l’étranger sans garantie CNDP', bespoke: 'Conformité stricte Loi 09-08 avec hébergement souverain au Maroc' },
            { aspect: 'Adéquation des Processus', standard: 'Vos équipes doivent s’adapter aux contraintes du logiciel', bespoke: 'L’outil s’adapte rigoureusement à vos processus métier uniques' },
            { aspect: 'Expérience Client / B2B', standard: 'Interface standardisée aux couleurs de l’éditeur tiers', bespoke: 'Espace client premium 100% marque blanche à vos couleurs' },
            { aspect: 'Interconnexion des Données', standard: 'APIs limitées et extraction de données contraignante', bespoke: 'Connecteurs API sur-mesure et synchronisation en temps réel' },
          ],
    },
    pillars: {
      tag: isEn ? 'SYSTEM ARCHITECTURE' : 'ARCHITECTURE SYSTÈME',
      h2: isEn ? 'Web Application Engineering Pillars' : 'Piliers d’Architecture Applicative',
      subtitle: isEn
        ? 'Designed for complex business workflows, multi-tenant isolation, and sub-second data execution.'
        : 'Conçu pour automatiser des flux de travail complexes avec une réactivité instantanée.',
      items: isEn
        ? [
            {
              title: 'Multi-Role Security & RBAC',
              desc: 'Granular permissions, two-factor authentication (2FA), and secure session cookies protected from XSS and CSRF attacks.',
              metric: '100%',
              metricLabel: 'Access Isolation',
              specs: ['Role-based access control matrix', 'Automated audit trails for compliance', 'HttpOnly secure JWT cookies'],
            },
            {
              title: 'Real-Time State & Background Jobs',
              desc: 'Instant user notifications, background report processing, and WebSocket pipelines powered by Fastify and Redis pub/sub.',
              metric: '< 100ms',
              metricLabel: 'Event Broadcast',
              specs: ['Redis queue workers for heavy tasks', 'Live real-time collaborative state', 'Zero-latency WebSocket events'],
            },
            {
              title: 'High-Volume Relational Modeling',
              desc: 'PostgreSQL database structures with normalized relations, foreign key constraints, and transactional consistency.',
              metric: 'ACID',
              metricLabel: 'Integrity Guarantee',
              specs: ['Zero data corruption during concurrent writes', 'Automated schema migrations with Prisma', 'Optimized composite index queries'],
            },
            {
              title: 'Responsive Cross-Device UX',
              desc: 'Interactive Figma design systems converted into responsive React views that work flawlessly across mobile, tablet, and desktop.',
              metric: '0px',
              metricLabel: 'Horizontal Overflow',
              specs: ['WCAG 2.2 AA accessibility standards', 'Touch-friendly mobile data tables', 'Clean dark/light theme support'],
            },
          ]
        : [
            {
              title: 'Sécurité Multi-Rôles & RBAC Stricte',
              desc: 'Droits d’accès granulaires par profil utilisateur, double authentification (2FA) et sessions sécurisées contre les attaques.',
              metric: '100%',
              metricLabel: 'Isolation des Données',
              specs: ['Matrice de permissions par rôle', 'Historique d’audit des actions', 'Cookies HttpOnly chiffrés'],
            },
            {
              title: 'Temps Réel & Traitements Asynchrones',
              desc: 'Notifications instantanées, génération de rapports lourds en tâche de fond et synchronisation en direct via WebSocket et Redis.',
              metric: '< 100ms',
              metricLabel: 'Diffusion Événements',
              specs: ['File d’attente Redis pour tâches lourdes', 'Collaboration interactive en direct', 'Flux WebSocket bidirectionnel'],
            },
            {
              title: 'Modélisation Relationnelle PostgreSQL',
              desc: 'Base de données relationnelle robuste avec contraintes d’intégrité, transactions sécurisées et indexation haute performance.',
              metric: 'ACID',
              metricLabel: 'Garantie de Cohérence',
              specs: ['Zéro perte de données en accès concurrent', 'Migrations de schémas automatisées', 'Requêtes SQL hautement optimisées'],
            },
            {
              title: 'Interface UX Mobile & Desktop Fluide',
              desc: 'Design System Figma traduit en composants React ultra-réactifs, utilisables aussi bien sur smartphone que sur écran géant.',
              metric: '0px',
              metricLabel: 'Débordement Mobile',
              specs: ['Accessibilité conforme WCAG 2.2 AA', 'Tableaux de données tactiles adaptés', 'Ergonomie pensée pour la productivité'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'APPLICATION STACK' : 'STACK TECHNIQUE APPLICATIVE',
      h2: isEn ? 'Modern Full-Stack Engineering' : 'Technologies Full-Stack Industrielles',
      subtitle: isEn
        ? 'A production-tested stack trusted by top global SaaS founders and technology companies.'
        : 'Une stack technique éprouvée, choisie par les scale-ups et éditeurs de logiciels internationaux.',
      items: [
        {
          name: 'React 19 & Vite / Next.js',
          badge: 'UI Framework',
          title: isEn ? 'Modular UI Engineering' : 'Interfaces Modulaires Réactives',
          desc: isEn
            ? 'Optimized client-side rendering with instant sub-second view switches and predictable state trees.'
            : 'Navigation instantanée entre écrans sans rechargement de page et gestion prévisible des états.',
        },
        {
          name: 'Fastify Micro-Services',
          badge: 'API Engine',
          title: isEn ? 'Ultra-Fast Backend Layer' : 'Moteur d’API Ultra-Rapide',
          desc: isEn
            ? 'Low-footprint Node.js server handling up to 30,000 requests per second with schema-based JSON validation.'
            : 'Traitement de milliers de requêtes par seconde avec validation stricte JSON Schema des entrées/sorties.',
        },
        {
          name: 'PostgreSQL & Prisma',
          badge: 'Database',
          title: isEn ? 'Enterprise Relational Core' : 'Cœur Relationnel Robuste',
          desc: isEn
            ? 'Strict data integrity with automated database migrations, foreign key cascading, and advanced query planning.'
            : 'Intégrité absolue des données professionnelles avec migrations de schémas reproductibles.',
        },
        {
          name: 'Redis In-Memory Layer',
          badge: 'Cache & Queue',
          title: isEn ? 'Sub-Millisecond Speed' : 'Gestion des Files & Cache',
          desc: isEn
            ? 'In-memory data store managing user session tokens, rate limits, and real-time pub/sub event broadcasting.'
            : 'Stockage en RAM pour sessions utilisateurs, limitation du débit et diffusion d’événements en direct.',
        },
        {
          name: 'Tailwind CSS',
          badge: 'Design System',
          title: isEn ? 'Atomic Design Tokens' : 'Design System Modulaire',
          desc: isEn
            ? 'Consistent, high-performance styling without CSS runtime overhead, maintaining zero pixel layout shift.'
            : 'Styles légers sans surcoût au chargement, garantissant une cohérence visuelle parfaite sur chaque écran.',
        },
        {
          name: 'Docker Containers',
          badge: 'Deployment',
          title: isEn ? 'Self-Contained Deployment' : 'Déploiement Conteneurisé',
          desc: isEn
            ? 'Reproducible production containers isolated from server environment variances, ready for scalable cloud clustering.'
            : 'Conteneurs isolés et reproductibles facilitant le déploiement sur n’importe quel serveur ou cloud souverain.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'DEPLOYED APPLICATIONS' : 'APPLICATIONS EN PRODUCTION',
      h2: isEn ? 'Real Business Impact in Production' : 'Impact Métier Mesuré en Production',
      subtitle: isEn
        ? 'Real benchmarks from enterprises that built custom web applications with our engineering team.'
        : 'Exemples concrets de gains d’efficacité et de réduction de coûts après mise en production.',
      items: isEn
        ? [
            {
              sector: 'Healthcare & Clinical Management',
              city: 'Casablanca',
              title: 'Multi-Clinic Patient Portal & Medical Records System',
              problem: 'Off-the-shelf medical software lacking Moroccan CNDP authorization and causing slow daily appointment bookings.',
              solution: 'Engineered a secure React web app with encrypted patient files, role-based practitioner portals, and automated SMS reminders.',
              metrics: [
                { value: '180ms', label: 'Patient Record Load' },
                { value: '100%', label: 'CNDP Compliance' },
                { value: '+85%', label: 'Online Bookings' },
              ],
            },
            {
              sector: 'Fleet Logistics & Freight',
              city: 'Tanger & Agadir',
              title: 'Real-Time Dispatch & Telematics Portal',
              problem: 'Dispatchers juggling fragmented Excel sheets and telephone calls to track 200+ freight trucks daily.',
              solution: 'Built a real-time web application with interactive fleet maps, automated driver dispatching, and digital proof-of-delivery.',
              metrics: [
                { value: '-45%', label: 'Dispatch Latency' },
                { value: '24/7', label: 'Uptime Monitoring' },
                { value: 'x3.1', label: 'Internal ROI in Year 1' },
              ],
            },
          ]
        : [
            {
              sector: 'Santé & Gestion Clinique',
              city: 'Casablanca',
              title: 'Portail Patient & Dossiers Médicaux Sécurisés',
              problem: 'Logiciel médical standardisé non conforme CNDP et incapable de gérer les spécificités locales de prise de rendez-vous.',
              solution: 'Développement d’une application web React avec dossiers patients chiffrés, espaces praticiens dédiés et alertes SMS.',
              metrics: [
                { value: '180ms', label: 'Affichage Dossier Patient' },
                { value: '100%', label: 'Conformité CNDP' },
                { value: '+85%', label: 'Rendez-vous en Ligne' },
              ],
            },
            {
              sector: 'Transport & Logistique de Fret',
              city: 'Tanger & Agadir',
              title: 'Portail de Dispatching & Suivi de Flotte en Direct',
              problem: 'Gestion manuelle par tableurs Excel et appels téléphoniques pour coordonner plus de 200 camions au quotidien.',
              solution: 'Application web temps réel avec cartographie interactive, affectation automatique des chauffeurs et émargement digital.',
              metrics: [
                { value: '-45%', label: 'Temps de Traitement Fret' },
                { value: '24/7', label: 'Disponibilité Système' },
                { value: 'x3,1', label: 'Rentabilité dès l’An 1' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'SPRINT PROTOCOL' : 'MÉTHODOLOGIE AGILE',
      h2: isEn ? 'Agile Full-Stack Delivery Protocol' : 'Protocole de Développement en 5 Phases',
      subtitle: isEn
        ? 'Iterative two-week sprints with verifiable working demos and continuous feedback loops.'
        : 'Des sprints itératifs avec démonstrations concrètes et validation continue à chaque étape.',
      phases: isEn
        ? [
            { step: '01', title: 'Functional Scoping & Specs', duration: 'Week 1', desc: 'Detailed user stories, permission matrix, database ERD schema, and data privacy architecture.' },
            { step: '02', title: 'Figma Interactive UX Prototype', duration: 'Weeks 2-3', desc: 'Clickable wireframes, responsive UI component libraries, and end-user workflow validation.' },
            { step: '03', title: 'Full-Stack Core Engineering', duration: 'Weeks 4-6', desc: 'API endpoints, React state pipelines, database models, and background queue workers.' },
            { step: '04', title: 'Security, Pen-Test & QA', duration: 'Week 7', desc: 'Penetration tests, automated end-to-end Playwright tests, and stress-testing under peak traffic.' },
            { step: '05', title: 'Staging, Production & Training', duration: 'Week 8', desc: 'Docker production cutover, administrative user guides, and dedicated staff training sessions.' },
          ]
        : [
            { step: '01', title: 'Cadrage Fonctionnel & Spécifications', duration: 'Semaine 1', desc: 'Rédaction des user stories, matrice des rôles, modélisation de base de données et cadrage CNDP.' },
            { step: '02', title: 'Prototypage UX/UI Interactif', duration: 'Semaines 2-3', desc: 'Maquettes Figma cliquables, composants responsives et validation des parcours opérationnels.' },
            { step: '03', title: 'Développement Full-Stack', duration: 'Semaines 4-6', desc: 'Implémentation des APIs, logique React, migrations PostgreSQL et files de traitement Redis.' },
            { step: '04', title: 'Audit Sécurité & Tests E2E', duration: 'Semaine 7', desc: 'Tests d’intrusion, scénarios automatisés Playwright et simulation de charge en environnement de test.' },
            { step: '05', title: 'Mise en Production & Formation', duration: 'Semaine 8', desc: 'Déploiement conteneurisé Docker, transfert des codes et session de formation pour vos équipes.' },
          ],
    },
    siblings: {
      tag: isEn ? 'PRODUCT ECOSYSTEM' : 'ÉCOSYSTÈME PRODUIT & SCALABILITÉ',
      h2: isEn
        ? 'Complementary Services to Scale Your Web Application'
        : 'Prestations Complémentaires pour Accompagner votre Application',
      subtitle: isEn
        ? 'A modern web application often extends into mobile interfaces, requires dedicated design systems, and demands continuous SLA maintenance.'
        : 'Une application web d’entreprise s’étend fréquemment sur mobile, exige un design system rigoureux et nécessite un contrat SLA de maintenance.',
      items: isEn
        ? [
            {
              title: 'Mobile App Development',
              desc: 'Extend your web app to iOS & Android with shared React Native business logic and real-time sync.',
              url: '/en/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'UX/UI Product Design',
              desc: 'High-density SaaS dashboards, user role flows, and atomic design systems tailored in Figma.',
              url: '/en/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Decoupled API engines, microservices, and dedicated database architecture for custom enterprise logic.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Maintenance & 24/7 SLA',
              desc: 'Mission-critical database backups, vulnerability monitoring, and sub-30 minute incident response.',
              url: '/en/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
          ]
        : [
            {
              title: 'Applications Mobiles iOS & Android',
              desc: 'Déclinaison de votre application en version native fluide avec synchronisation temps réel.',
              url: '/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'Conception UX/UI Design',
              desc: 'Design systems Figma modulaires et ergonomie de dashboards métier à haute densité d’information.',
              url: '/web-development/ux-ui-design/',
              iconType: 'ux',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Conception de socles backend robustes, micro-services et architectures de données propriétaires.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Maintenance & Contrat SLA 24/7',
              desc: 'Sauvegardes chiffrées continues, mises à jour critiques et astreinte technique prioritaire.',
              url: '/web-development/maintenance-performance/',
              iconType: 'maintenance',
            },
          ],
    },
    faq: {
      tag: isEn ? 'APPLICATION FAQ' : 'QUESTIONS FRÉQUENTES',
      h2: isEn ? 'Web Application Development FAQ' : 'Questions sur les Applications Web',
      subtitle: isEn
        ? 'Key answers regarding technology choices, data protection, and enterprise maintenance agreements.'
        : 'Réponses sur les choix technologiques, la sécurité des données et les contrats de maintenance.',
      items: isEn
        ? [
            {
              q: 'What technology stack do you deploy for SaaS web applications?',
              a: 'We engineer with React, Next.js, TypeScript, Tailwind CSS on the frontend, paired with Fastify/Node.js, PostgreSQL, and Redis caching layers for sub-second speeds.',
            },
            {
              q: 'Do you provide end-to-end authentication and RBAC?',
              a: 'Yes. All applications feature secure role-based access control (RBAC), HttpOnly cookie session handling, two-factor authentication, and encrypted API contracts.',
            },
            {
              q: 'Can our internal team host and deploy the application on our own servers?',
              a: 'Yes. Every project is fully containerized using Docker and Docker Compose. You can run it on your own cloud (AWS, Hetzner, DigitalOcean) or on local Moroccan servers.',
            },
            {
              q: 'Do you offer ongoing SLA maintenance contracts for business-critical apps?',
              a: 'We provide comprehensive 24/7 SLA maintenance retainers that include proactive server monitoring, automated database backups, security patches, and emergency response.',
            },
          ]
        : [
            {
              q: 'Quelle stack technologique utilisez-vous pour les applications web ?',
              a: 'Nous développons avec React, Next.js, TypeScript, Tailwind CSS pour le front-end, et Fastify ou Node.js avec PostgreSQL et Redis pour les backends haute performance.',
            },
            {
              q: 'Pouvez-vous migrer une application legacy vers React ?',
              a: "Oui, nous réalisons des migrations progressives ou complètes avec maintien de l'intégrité des données et continuité de service.",
            },
            {
              q: 'Pouvons-nous héberger l’application sur nos propres serveurs d’entreprise ?',
              a: 'Absolument. Nos architectures sont 100% conteneurisées avec Docker, ce qui vous permet de déployer sur vos propres serveurs dédiés, dans le cloud de votre choix ou au Maroc.',
            },
            {
              q: 'Proposez-vous un contrat de maintenance avec engagement de niveau de service (SLA) ?',
              a: 'Oui. Nous proposons des contrats SLA avec surveillance 24/7, sauvegardes quotidiennes automatisées, mises à jour de sécurité et intervention garantie sous 2h en cas d’anomalie critique.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Application Engineering Sprints' : 'Tarifs & Forfaits par Sprints Applicatifs',
      desc: isEn
        ? 'Custom web applications are delivered through fixed-price two-week sprints. Zero unexpected cost overruns or ongoing licensing fees.'
        : 'Nos applications web React sont développées par sprints forfaitaires de deux semaines avec des livrables fonctionnels validés en pré-production.',
      buttonText: isEn ? 'View Web App Sprints & Pricing' : 'Consulter les Tarifs Applicatifs',
    },
    ...(isEn
      ? {}
      : {
          diagnosticSignals: {
            tag: 'SOUVERAINETÉ & CONFORMITÉ CNDP / RGPD',
            h2: 'Architecture Sécurisée, Hébergement Souverain & Conformité CNDP / RGPD',
            subtitle:
              'La réglementation sur l’hébergement souverain des données impose une maîtrise totale de l’infrastructure, du chiffrement et des journaux d’accès pour les plateformes B2B et SaaS opérant au Maroc.',
            items: [
              {
                title: 'Hébergement Souverain Maroc / UE & Conteneurisation Docker',
                desc: 'Déploiement réversible par Docker Compose sur datacenters souverains au Maroc ou clouds européens conformes RGPD, sans verrouillage propriétaire ni dépendance à un fournisseur tiers.',
              },
              {
                title: 'Isolation Multi-Tenant & Chiffrement PostgreSQL',
                desc: 'Séparation stricte des données clients au niveau schéma ou ligne (Row-Level Security), chiffrement TLS 1.3 en transit et sauvegardes chiffrées quotidiennes avec plan de reprise d’activité (PRA).',
              },
              {
                title: 'Authentification JWT / RBAC & Piste d’Audit Complète',
                desc: 'Contrôle d’accès granulaire par rôle (RBAC), cookies HttpOnly protégés contre XSS/CSRF, rotation des jetons et journalisation immuable des actions sensibles pour vos audits de sécurité.',
              },
              {
                title: 'Conformité Loi 09-08 (CNDP) & Minimisation des Données',
                desc: 'Conception Privacy-by-Design respectant la Loi 09-08 encadrée par la CNDP : gestion du consentement, droit à l’oubli automatisé, anonymisation des logs et documentation technique prête pour déclaration.',
              },
            ],
          },
          scenarioMatrix: {
            tag: 'DÉLAIS & BUDGETS MARRAKECH / MAROC',
            h2: 'Délais, Budgets & Typologies d’Applications React à Marrakech',
            subtitle:
              'Des fourchettes réalistes en MAD et EUR pour planifier votre développement React, Next.js et Node.js sans dépassement budgétaire.',
            columns: ['Typologie de Projet', 'Architecture & Enjeu Clé', 'Délai Moyen', 'Budget Indicatif'],
            rows: [
              {
                scenario: 'MVP SaaS React 19 / Next.js',
                seoRisk: 'Auth RBAC, tableau de bord temps réel, API Fastify & PostgreSQL',
                timeline: '4 à 6 semaines',
                budget: '35 000 – 65 000 MAD',
              },
              {
                scenario: 'Portail Client B2B / Extranet Métier',
                seoRisk: 'Workflows sur-mesure, connecteurs ERP/CRM, hébergement souverain',
                timeline: '6 à 10 semaines',
                budget: '65 000 – 120 000 MAD',
              },
              {
                scenario: 'Migration Legacy (PHP / jQuery) vers React',
                seoRisk: 'Refonte progressive sans coupure de service ni perte de données',
                timeline: '5 à 8 semaines',
                budget: '45 000 – 90 000 MAD',
              },
              {
                scenario: 'Plateforme Multi-Tenant & SLA Entreprise',
                seoRisk: 'Isolation CNDP, files Redis, CI/CD automatisée et monitoring 24/7',
                timeline: '10 à 16 semaines',
                budget: 'Sur devis (120k+ MAD)',
              },
            ],
          },
          contextualGuides: {
            tag: 'SYNERGIE PRODUIT, MOBILE & SEO',
            h2: 'Délais, Budgets & Synergie SEO / Mobile à Marrakech',
            subtitle:
              'Connectez votre application web React à une architecture mobile native, un socle web sur-mesure et un référencement technique conçu pour convertir.',
            links: [
              {
                title: 'Développement Mobile iOS & Android à Marrakech',
                desc: 'Déclinez votre plateforme React en application mobile React Native / Flutter partageant la même API sécurisée.',
                url: '/web-development/mobile-apps/',
                anchor: 'Voir le développement mobile →',
              },
              {
                title: 'Création de Site Web & Ingénierie au Maroc',
                desc: 'Découvrez l’ensemble de notre pôle d’ingénierie web, architectures sur-mesure et refontes haute performance.',
                url: '/web-development/',
                anchor: 'Explorer le pôle Web Dev →',
              },
              {
                title: 'Tarifs & Forfaits Sprints Applicatifs',
                desc: 'Consultez nos grilles tarifaires transparentes en MAD et EUR pour vos sprints React, SaaS et maintenance SLA.',
                url: '/pricing/',
                anchor: 'Consulter les tarifs →',
              },
              {
                title: 'SEO Technique & Core Web Vitals (SSR / Next.js)',
                desc: 'Assurez l’indexabilité complète de vos pages publiques React/Next.js grâce au pré-rendu et aux données structurées.',
                url: '/seo/referencement-technique/',
                anchor: 'Optimiser le SEO technique →',
              },
            ],
          },
        }),
    finalCta: {
      h2: isEn ? 'Ready to Build Your Custom Web Application?' : 'Prêt à Développer votre Application Web Sur-Mesure ?',
      desc: isEn
        ? 'Schedule a direct engineering consultation or request a detailed written proposal within 24 hours. Zero sales fluff, just actionable system architecture.'
        : 'Échangez directement avec un ingénieur d’application senior ou demandez une proposition technique sous 24h. Zéro discours commercial, uniquement des solutions éprouvées.',
      primaryButton: isEn ? 'Schedule Architecture Consultation' : 'Planifier un Cadrage Technique',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Sub-250ms dashboard interactions', '100% proprietary code ownership', 'Local Moroccan CNDP compliant', 'Fixed-price sprint roadmap']
        : ['Interactions écran sous 250ms', 'Propriété 100% du code source', 'Conformité CNDP Loi 09-08', 'Feuille de route au forfait'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
