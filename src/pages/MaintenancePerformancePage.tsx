/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { Language } from '../data/portfolioData';
import { DevMotherPageTemplate, DevPageDataContract } from '../templates/DevMotherPageTemplate';

interface MaintenancePerformancePageProps {
  lang: Language;
  onNavigate: (route: string) => void;
  onOpenContact?: () => void;
}

export const MaintenancePerformancePage: React.FC<MaintenancePerformancePageProps> = ({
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
      current: isEn ? 'Maintenance & Optimization' : 'Maintenance & Performance',
    },
    h1: isEn
      ? {
          prefix: 'Mission-critical',
          targetWord: 'website maintenance and optimization',
          suffix: 'with guaranteed SLA uptime response',
        }
      : {
          prefix: 'Contrats de',
          targetWord: 'maintenance site web et performance',
          suffix: 'Core Web Vitals continue au Maroc',
        },
    heroDescription: isEn
      ? 'Proactive web infrastructure governance: automated daily cloud backups, zero-day vulnerability patching, 24/7 real-time monitoring, and continuous Core Web Vitals tuning.'
      : 'Infogérance et maintenance proactive pour sites critiques au Maroc : sauvegardes quotidiennes automatisées, correctifs de sécurité prioritaires, monitoring 24/7 et maintien d’un score PageSpeed 95+.',
    heroCta: {
      primaryText: isEn ? 'Explore Maintenance SLAs' : 'Découvrir nos Contrats SLA',
      secondaryText: isEn ? 'View Retainer Pricing' : 'Consulter les Tarifs Maintenance',
    },
    heroIndicators: isEn
      ? [
          { title: '24/7 Uptime Radar', subtitle: 'Automated 60-second health pings' },
          { title: 'Under 2h Critical SLA', subtitle: 'Guaranteed emergency response' },
          { title: 'Daily Cloud Backups', subtitle: 'Offsite encrypted snapshots' },
          { title: 'Continuous Speed QA', subtitle: 'Sub-500ms Core Web Vitals' },
        ]
      : [
          { title: 'Monitoring 24/7', subtitle: 'Sondes de disponibilité actives' },
          { title: 'SLA Garanti < 2h', subtitle: 'Intervention prioritaire d’urgence' },
          { title: 'Sauvegardes Quotidiennes', subtitle: 'Snapshots cloud chiffrés hors site' },
          { title: 'Vitesse Sous Contrôle', subtitle: 'Score PageSpeed 95+ maintenu' },
        ],
    stats: isEn
      ? [
          { value: '99.98%', label: 'Monitored Production Uptime', sublabel: 'Across mission-critical client systems' },
          { value: '< 2h', label: 'Critical Incident SLA', sublabel: 'Dedicated senior engineering response' },
          { value: '100%', label: 'Disaster Recovery Readiness', sublabel: 'Tested automated database rollbacks' },
        ]
      : [
          { value: '99,98%', label: 'Disponibilité Constatée', sublabel: 'Sur l’ensemble des plateformes sous contrat' },
          { value: '< 2h', label: 'Délai d’Intervention Garanti', sublabel: 'Prise en charge prioritaire par un ingénieur' },
          { value: '100%', label: 'Plan de Reprise Validé', sublabel: 'Tests de restauration de données réussis' },
        ],
    differentiation: {
      tag: isEn ? 'WHY PROACTIVE MAINTENANCE' : 'POURQUOI LA MAINTENANCE PROACTIVE',
      h2: isEn
        ? 'Proactive Engineering Governance vs Reactive Emergency Fixes'
        : 'Maintenance Proactive vs Dépannage en Urgence au Coup par Coup',
      subtitle: isEn
        ? 'Why forward-thinking enterprises invest in continuous SLA governance instead of scrambling after website crashes.'
        : 'Pourquoi les entreprises prévoyantes choisissent un contrat mensuel plutôt que de subir des pannes coûteuses en chiffre d’affaires.',
      colStandard: isEn ? 'Reactive Freelance Repair' : 'Dépannage d’Urgence Réactif',
      colBespoke: isEn ? 'Our Proactive SLA Governance' : 'Notre Maintenance Proactive avec SLA',
      rows: isEn
        ? [
            { aspect: 'Response Guarantee', standard: 'No contractual timeline: days of silence during peak outages', bespoke: 'Guaranteed contract SLA response time under 2 hours for critical incidents' },
            { aspect: 'Disaster Recovery Plan', standard: 'Fragile manual backups often failing when restore is attempted', bespoke: 'Daily automated encrypted cloud snapshots with verified recovery drills' },
            { aspect: 'Security Patching', standard: 'Plugins updated months late after automated bot malware infection', bespoke: 'Proactive vulnerability monitoring and weekly staged testing before release' },
            { aspect: 'Speed Degradation', standard: 'Sites gradually slow down as database bloat and revisions accumulate', bespoke: 'Continuous query optimization, cache warming, and Core Web Vitals checks' },
            { aspect: 'Legal Compliance', standard: 'CNDP and privacy policy links broken or unmonitored over time', bespoke: 'Continuous verification of SSL certificates, security headers, and CNDP forms' },
          ]
        : [
            { aspect: 'Garantie de Délai', standard: 'Aucun engagement contractuel : jours d’attente lors d’une panne critique', bespoke: 'Délai d’intervention contractuel garanti sous 2 heures pour incident bloquant' },
            { aspect: 'Plan de Reprise d’Activité', standard: 'Sauvegardes manuelles rares et souvent corrompues lors de la restauration', bespoke: 'Snapshots quotidiens chiffrés sur serveur distant avec tests de reprise' },
            { aspect: 'Sécurité & Correctifs', standard: 'Mises à jour différées appliquées après piratage ou injection de malwares', bespoke: 'Veille sur les failles de sécurité et déploiement testé en pré-production' },
            { aspect: 'Maintien de la Vitesse', standard: 'Ralentissement progressif avec l’accumulation de données et de logs', bespoke: 'Nettoyage régulier de la base, optimisation du cache et suivi PageSpeed' },
            { aspect: 'Conformité Réglementaire', standard: 'Certificats SSL expirés et formulaires CNDP oubliés au fil des mois', bespoke: 'Surveillance proactive des certificats SSL, en-têtes et conformité légale' },
          ],
    },
    pillars: {
      tag: isEn ? 'SLA PILLARS' : 'PILIERS D’INFOGÉRANCE',
      h2: isEn ? 'Proactive SLA Maintenance Pillars' : 'Piliers d’un Contrat de Maintenance Fiable',
      subtitle: isEn
        ? 'Engineered to protect business continuity, user trust, and compound search rankings.'
        : 'Conçu pour garantir la disponibilité absolue de vos services numériques et préserver vos revenus.',
      items: isEn
        ? [
            {
              title: '24/7 Automated Availability Monitoring',
              desc: 'Continuous synthetic uptime checks pinging your server every 60 seconds from distributed nodes worldwide.',
              metric: '60s',
              metricLabel: 'Check Frequency',
              specs: ['Instant SMS & email incident alerts', 'SSL certificate expiration watch', 'Server response time tracking'],
            },
            {
              title: 'Encrypted Disaster Recovery Snapshots',
              desc: 'Automated daily database and asset backups stored in isolated sovereign cloud vaults with 1-click restore workflows.',
              metric: '30 Days',
              metricLabel: 'Snapshot Retention',
              specs: ['Automated offsite encryption', 'Quarterly restoration fire drills', 'Point-in-time recovery capabilities'],
            },
            {
              title: 'Continuous Core Web Vitals Optimization',
              desc: 'Weekly speed telemetry monitoring LCP, INP, and CLS performance to prevent slow degradations that harm Google rankings.',
              metric: '< 500ms',
              metricLabel: 'Maintained LCP',
              specs: ['Database query index tuning', 'Redis cache hit-ratio monitoring', 'Automated image asset compression'],
            },
            {
              title: 'Institutional CNDP & Security Audits',
              desc: 'Continuous compliance checks ensuring data collection forms, consent banners, and server TLS policies meet legal mandates.',
              metric: '100%',
              metricLabel: 'Audit Compliance',
              specs: ['Security headers (CSP, HSTS) check', 'Spam & injection mitigation', 'Monthly written operational report'],
            },
          ]
        : [
            {
              title: 'Surveillance de Disponibilité 24/7',
              desc: 'Sondes automatiques interrogeant vos serveurs toutes les 60 secondes depuis plusieurs centres de données dans le monde.',
              metric: '60s',
              metricLabel: 'Fréquence de Contrôle',
              specs: ['Alertes immédiates par SMS et email', 'Surveillance d’expiration des certificats SSL', 'Mesure continue des temps de réponse'],
            },
            {
              title: 'Sauvegardes Cloud Quotidiennes Chiffrées',
              desc: 'Snapshots journaliers complets des bases de données et fichiers hébergés dans un coffre-fort distant avec restauration express.',
              metric: '30 Jours',
              metricLabel: 'Historique Conservé',
              specs: ['Chiffrement systématique des archives', 'Exercices trimestriels de reprise d’activité', 'Restauration à la minute près si besoin'],
            },
            {
              title: 'Maintien Continu des Core Web Vitals',
              desc: 'Contrôles hebdomadaires de vitesse évitant les régressions lentes de performance qui pénalisent vos positions Google.',
              metric: '< 500ms',
              metricLabel: 'LCP Maintenu',
              specs: ['Optimisation des requêtes de base', 'Surveillance du taux de succès cache Redis', 'Compression continue des nouveaux médias'],
            },
            {
              title: 'Sécurité Proactive & Conformité CNDP',
              desc: 'Veille permanente garantissant que vos formulaires, bannières cookies et certificats SSL restent conformes à la loi 09-08.',
              metric: '100%',
              metricLabel: 'Conformité Réglementaire',
              specs: ['Audit des en-têtes HTTP de sécurité', 'Blocage des tentatives d’intrusion', 'Rapport d’activité technique mensuel'],
            },
          ],
    },
    techStack: {
      tag: isEn ? 'MONITORING INFRASTRUCTURE' : 'INFRASTRUCTURE & OUTILS',
      h2: isEn ? 'Reliability & Monitoring Toolkit' : 'Technologies de Supervision & Sécurité',
      subtitle: isEn
        ? 'Enterprise-grade telemetry platforms ensuring real-time visibility into server health and application stability.'
        : 'Des outils de télémétrie industriels assurant une visibilité totale sur la santé de vos applications.',
      items: [
        {
          name: 'Better Uptime / Uptime Kuma',
          badge: 'Supervision',
          title: isEn ? 'Global synthetic heartbeats' : 'Sondes Mondiales de Disponibilité',
          desc: isEn
            ? 'Monitors HTTP response codes and SSL expiration every minute from multiple international points of presence.'
            : 'Vérification chaque minute des codes de réponse HTTP et de la validité SSL depuis plusieurs pays.',
        },
        {
          name: 'Docker Swarm & Systemd',
          badge: 'Orchestration',
          title: isEn ? 'Automated Process Healing' : 'Redémarrage Automatique des Process',
          desc: isEn
            ? 'Automatic container restarting and healthcheck evaluation to recover instantly from unexpected software crashes.'
            : 'Évaluation des conteneurs et redémarrage automatique en cas d’anomalie applicative inattendue.',
        },
        {
          name: 'Automated Offsite S3 Storage',
          badge: 'Backups',
          title: isEn ? 'Geographically Isolated Snapshots' : 'Stockage Distant Chiffré',
          desc: isEn
            ? 'Encrypted AES-256 database dumps stored in geographically separated European or local cloud vaults.'
            : 'Sauvegardes de bases de données chiffrées en AES-256 stockées sur des serveurs distants sécurisés.',
        },
        {
          name: 'Redis Cache Telemetry',
          badge: 'Speed',
          title: isEn ? 'In-Memory Cache Monitoring' : 'Surveillance du Cache Mémoire',
          desc: isEn
            ? 'Tracking cache eviction rates, memory pressure, and hit rates to guarantee sub-second catalog page delivery.'
            : 'Contrôle du taux de succès du cache et de l’occupation mémoire pour maintenir une réactivité instantanée.',
        },
        {
          name: 'Fail2ban & ModSecurity WAF',
          badge: 'Firewall',
          title: isEn ? 'Automated Brute-Force Defense' : 'Pare-Feu & Blocage des Attaques',
          desc: isEn
            ? 'Dynamically bans suspicious IP addresses attempting brute-force logins or malicious SQL injection scans.'
            : 'Bannissement automatique des adresses IP suspectes tentant des attaques par force brute ou injections.',
        },
        {
          name: 'Sentry Telemetry',
          badge: 'Crash Reporting',
          title: isEn ? 'Real-Time Error Tracing' : 'Traçabilité des Erreurs en Direct',
          desc: isEn
            ? 'Instant stack trace notifications capturing frontend JavaScript regressions before users report them.'
            : 'Remontée immédiate des erreurs JavaScript côté client permettant de corriger les anomalies avant tout impact.',
        },
      ],
    },
    caseStudies: {
      tag: isEn ? 'MISSION-CRITICAL OPERATIONS' : 'CAS CLIENTS SOUS CONTRAT',
      h2: isEn ? 'Zero-Downtime Reliability in Practice' : 'Disponibilité Maximale en Pratique',
      subtitle: isEn
        ? 'Real benchmarks from enterprise platforms operating under our monthly maintenance retainers.'
        : 'Résultats réels constatés sur les plateformes supervisées par nos contrats de maintenance mensuels.',
      items: isEn
        ? [
            {
              sector: 'High-Volume D2C E-Commerce',
              city: 'Casablanca',
              title: 'Holiday Flash Sale Traffic Surge Management',
              problem: 'Store previously crashed during Black Friday promotions due to unmonitored database query deadlocks.',
              solution: 'Pre-sale load testing, Redis cache pre-warming, query indexing, and real-time engineer standby during peak sale hours.',
              metrics: [
                { value: '100%', label: 'Uptime Throughout Promotion' },
                { value: '380ms', label: 'Average Checkout Latency' },
                { value: '+42%', label: 'Record Sales Completed' },
              ],
            },
            {
              sector: 'Corporate Financial Advisory',
              city: 'Rabat',
              title: 'Malware Cleanup & Long-Term Security Hardening',
              problem: 'Corporate site infected by backdoor malware through outdated plugins with Google blacklisting warning.',
              solution: 'Executed complete forensic cleanup within 4 hours, migrated to isolated Docker container, and instituted weekly SLA patching.',
              metrics: [
                { value: '< 4h', label: 'Complete Malware Cleanup' },
                { value: '0', label: 'Security Incidents Since' },
                { value: '99/100', label: 'Google Safety Trust Score' },
              ],
            },
          ]
        : [
            {
              sector: 'E-Commerce Grand Public & Ventes Flash',
              city: 'Casablanca',
              title: 'Gestion des Pics de Trafic des Soldes & Ramadan',
              problem: 'Site e-commerce qui plantait systématiquement lors des promotions à cause de requêtes SQL non indexées.',
              solution: 'Tests de charge préalables, préchargement du cache Redis et astreinte technique en direct pendant les soldes.',
              metrics: [
                { value: '100%', label: 'Disponibilité Pendant les Soldes' },
                { value: '380ms', label: 'Temps de Commande Moyen' },
                { value: '+42%', label: 'Chiffre d’Affaires Record' },
              ],
            },
            {
              sector: 'Cabinet de Conseil Financier & M&A',
              city: 'Rabat',
              title: 'Décontamination en Urgence & Sécurisation Pérenne',
              problem: 'Site piraté par injection de code malveillant via une extension non mise à jour avec avertissement Google rouge.',
              solution: 'Désinfection complète en moins de 4 heures, conteneurisation sous Docker et contrat de maintenance préventive hebdomadaire.',
              metrics: [
                { value: '< 4h', label: 'Délai de Remise en Ligne' },
                { value: '0', label: 'Incident Déploré Depuis 3 Ans' },
                { value: '99/100', label: 'Indice de Confiance Google' },
              ],
            },
          ],
    },
    methodology: {
      tag: isEn ? 'OPERATIONAL PROTOCOL' : 'MÉTHODOLOGIE D’INFOGÉRANCE',
      h2: isEn ? 'Continuous 5-Step Maintenance Cycle' : 'Protocole d’Infogérance en 5 Étapes Clés',
      subtitle: isEn
        ? 'A structured monthly workflow keeping your web platform fast, secure, and compliant.'
        : 'Un protocole mensuel rigoureux garantissant la sérénité absolue de votre équipe technique.',
      phases: isEn
        ? [
            { step: '01', title: 'Onboarding & System Audit', duration: 'Day 1', desc: 'Infrastructure audit, security credentials handover, backup setup, and automated monitoring installation.' },
            { step: '02', title: 'Real-Time Health Monitoring', duration: '24/7', desc: 'Continuous automated availability checks, server load tracking, and instant alerts for anomalies.' },
            { step: '03', title: 'Weekly Tested Security Updates', duration: 'Weekly', desc: 'Vulnerability patching tested in staging environments before safe deployment to production.' },
            { step: '04', title: 'Performance & Database Tuning', duration: 'Monthly', desc: 'Query optimization, transient log cleanup, cache optimization, and Core Web Vitals audit.' },
            { step: '05', title: 'Executive Operations Report', duration: 'Monthly', desc: 'Comprehensive monthly report with uptime percentages, speed metrics, security logs, and recommendations.' },
          ]
        : [
            { step: '01', title: 'Audit Initial & Prise en Main', duration: 'Jour 1', desc: 'Audit de sécurité complet, mise en place des sondes de monitoring 24/7 et premier snapshot de secours.' },
            { step: '02', title: 'Supervision & Monitoring 24/7', duration: 'Continu', desc: 'Contrôle permanent de la disponibilité, surveillance de la mémoire vive et alertes automatiques en direct.' },
            { step: '03', title: 'Mises à Jour Hebdomadaires Sécurisées', duration: 'Hebdo', desc: 'Application des correctifs de sécurité préalablement validés sur environnement de test avant production.' },
            { step: '04', title: 'Optimisation Base & Vitesse', duration: 'Mensuel', desc: 'Nettoyage des données temporaires, réindexation SQL, purge de cache et maintien des Core Web Vitals.' },
            { step: '05', title: 'Rapport d’Exploitation Mensuel', duration: 'Mensuel', desc: 'Bilan transparent récapitulant la disponibilité constatée, les actions de sécurité menées et nos conseils.' },
          ],
    },
    siblings: {
      tag: isEn ? 'OPERATIONAL RESILIENCE' : 'ÉCOSYSTÈME & RÉSILIENCE OPÉRATIONNELLE',
      h2: isEn
        ? 'Complementary Services to Modernize and Scale'
        : 'Prestations Complémentaires pour Évoluer en Toute Sécurité',
      subtitle: isEn
        ? 'Continuous website maintenance keeps systems stable, paving the way for structured redesigns and advanced application engineering.'
        : 'La maintenance préventive sécurise votre socle technique et prépare efficacement vos futures évolutions logicielles et refontes.',
      items: isEn
        ? [
            {
              title: 'SEO Website Redesign',
              desc: 'Modernize legacy codebases and improve conversion without losing existing search engine rankings.',
              url: '/en/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'Bespoke Web Software Development',
              desc: 'Refactor monolithic codebases into modular, sub-second APIs and proprietary microservices.',
              url: '/en/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Custom WordPress Engineering',
              desc: 'Hardened Gutenberg themes and plugin sanitization to eliminate CMS security vulnerabilities.',
              url: '/en/web-development/wordpress/',
              iconType: 'wordpress',
            },
            {
              title: 'React Web Applications',
              desc: 'Custom SaaS dashboards and secure client portals with dedicated production SLA monitoring.',
              url: '/en/web-development/web-applications/',
              iconType: 'webapps',
            },
            {
              title: 'Custom Mobile App Development',
              desc: 'Cross-platform iOS & Android applications built with React Native & Flutter on reliable backend APIs.',
              url: '/en/web-development/mobile-apps/',
              iconType: 'mobile',
            },
            {
              title: 'All Web Development Services',
              desc: 'Explore our full-stack web engineering hub from custom software and WordPress to SEO-safe redesigns.',
              url: '/en/web-development/',
              iconType: 'custom',
            },
          ]
        : [
            {
              title: 'Refonte de Site Web Sécurisée',
              desc: 'Modernisation technique et refonte graphique de sites vieillissants avec conservation 100% SEO.',
              url: '/web-development/website-redesign/',
              iconType: 'redesign',
            },
            {
              title: 'Développement Web Sur Mesure',
              desc: 'Développement d’architectures logicielles modernes, APIs robustes et zéro dette technique.',
              url: '/web-development/custom-development/',
              iconType: 'custom',
            },
            {
              title: 'Développement WordPress Sur Mesure',
              desc: 'Thèmes Gutenberg artisanaux ultra-sécurisés, zéro constructeur lourd et vitesse garantie.',
              url: '/web-development/wordpress/',
              iconType: 'wordpress',
            },
            {
              title: 'Applications Web React',
              desc: 'Développement de portails clients et plateformes SaaS bénéficiant d’un support technique 24/7.',
              url: '/web-development/web-applications/',
              iconType: 'webapps',
            },
          ],
    },
    faq: {
      tag: isEn ? 'MAINTENANCE FAQ' : 'QUESTIONS MAINTENANCE',
      h2: isEn ? 'Maintenance & SLA FAQ' : 'Questions sur les Contrats de Maintenance',
      subtitle: isEn
        ? 'Clear answers regarding contractual response times, disaster recovery, and included hours.'
        : 'Réponses détaillées sur les garanties de temps d’intervention, les sauvegardes et le support.',
      items: isEn
        ? [
            {
              q: 'What is guaranteed under your emergency SLA response time?',
              a: 'Our SLA guarantees that a senior engineer will acknowledge, triage, and begin resolving any critical server outage or blocking bug within 2 hours of notification, 24/7.',
            },
            {
              q: 'How frequently are website backups performed, and where are they stored?',
              a: 'Backups run automatically every 24 hours. They include complete databases, uploads, and server configuration files, encrypted with AES-256 and stored offsite in secure cloud vaults.',
            },
            {
              q: 'Are minor updates, content tweaks, and feature improvements included in monthly retainers?',
              a: 'Yes. Every maintenance plan includes a dedicated monthly allocation of engineering hours for content updates, layout adjustments, and continuous technical enhancements.',
            },
            {
              q: 'How do you prevent security update crashes on live production websites?',
              a: 'We never update directly on live production servers. All security patches and module updates are tested in an isolated staging environment before deployment during low-traffic windows.',
            },
          ]
        : [
            {
              q: 'Que comprend exactement la garantie de temps d’intervention (SLA < 2h) ?',
              a: 'Elle garantit qu’un ingénieur senior prend en charge le diagnostic et commence la résolution de toute panne bloquante ou interruption de service dans les 2 heures suivant l’alerte.',
            },
            {
              q: 'À quelle fréquence les sauvegardes sont-elles effectuées et où vont-elles ?',
              a: 'Les sauvegardes sont exécutées automatiquement toutes les 24 heures. Elles intègrent base de données, fichiers et configurations, chiffrées en AES-256 et stockées sur un serveur distant sécurisé.',
            },
            {
              q: 'Des heures de modifications ou d’évolutions mineures sont-elles incluses ?',
              a: 'Oui. Chaque forfait de maintenance comprend un crédit d’heures d’ingénierie mensuel pour réaliser vos modifications de contenus, ajustements graphiques et améliorations régulières.',
            },
            {
              q: 'Comment évitez-vous qu’une mise à jour ne casse le site en direct ?',
              a: 'Nous n’appliquons jamais de mise à jour à l’aveugle en production. Chaque correctif est testé en pré-production sur une réplique exacte avant déploiement lors des heures de faible trafic.',
            },
          ],
    },
    pricingAnchor: {
      tag: isEn ? 'TRANSPARENT INVESTMENT' : 'INVESTISSEMENT TRANSPARENT',
      h2: isEn ? 'Predictable Monthly Maintenance Retainers' : 'Tarifs Clairs & Forfaits de Maintenance Mensuels',
      desc: isEn
        ? 'Fixed-price monthly retainers with guaranteed SLA response times, daily backups, and included engineering hours. Zero unexpected surprise fees.'
        : 'Des forfaits mensuels transparents incluant la surveillance 24/7, les sauvegardes quotidiennes et des heures d’ingénierie dédiées.',
      buttonText: isEn ? 'View Maintenance SLA Retainers' : 'Consulter les Tarifs de Maintenance',
    },
    finalCta: {
      h2: isEn ? 'Ready to Secure Your Website Business Continuity?' : 'Prêt à Sécuriser la Continuité de votre Site Web ?',
      desc: isEn
        ? 'Schedule a direct technical infrastructure review or request an SLA maintenance proposal within 24 hours. Zero risk, just rock-solid reliability.'
        : 'Échangez directement avec un ingénieur senior ou recevez une proposition de contrat de maintenance sous 24h. Zéro risque, une sérénité opérationnelle absolue.',
      primaryButton: isEn ? 'Schedule Infrastructure Review' : 'Planifier un Audit d’Infogérance',
      secondaryButton: isEn ? 'Review Rates & Deliverables' : 'Consulter nos Tarifs',
      guarantees: isEn
        ? ['Under 2-hour critical emergency SLA', '24/7 automated uptime monitoring', 'Encrypted daily offsite snapshots', 'Binding written quote in 24h']
        : ['Délai d’urgence garanti sous 2h', 'Monitoring automatisé 24/7', 'Sauvegardes quotidiennes chiffrées', 'Devis écrit sous 24 heures'],
    },
  };

  return (
    <DevMotherPageTemplate
      data={data}
      onNavigate={onNavigate}
    />
  );
};
