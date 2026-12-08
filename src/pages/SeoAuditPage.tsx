/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Code2, 
  BarChart3, 
  ChevronDown,
  Layers,
  Compass,
  AlertCircle,
  FileText,
  Calculator,
  Sparkles,
  FileSearch,
  Check,
  Cpu,
  Terminal,
  Activity,
  Eye,
  Crosshair
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { SeoAuditHeroVisual } from '../components/SeoAuditHeroVisual';

interface SeoAuditPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const SeoAuditPage: React.FC<SeoAuditPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isEn = lang === 'en';

  // Scroll Reveal triggers for choreographed entrance motion
  const { ref: statsRef } = useScrollReveal<HTMLDivElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: bottlenecksRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: deliverablesRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: methodologyRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: pricingAnchorRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: siblingsRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: faqRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: ctaRef } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';
  const technicalSeoPath = isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/';
  const localSeoPath = isEn ? '/en/seo/local-seo/' : '/seo/referencement-local/';
  const parentSeoPath = isEn ? '/en/seo/' : '/seo/';

  const content = {
    h1: isEn 
      ? 'Forensic SEO Audit : Uncover Root Causes Behind Traffic Drops & Crawl Debt'
      : 'Audit & Analyse SEO au Maroc : Diagnostic Complet & Plan d’Action Priorisé',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior technical SEO consultant and web software engineer. I run manual forensic SEO audits combining server log analysis, crawl trap isolation, JavaScript rendering diagnostics, and Google Core Update forensics to deliver a ticket-ready P0/P1 recovery roadmap.'
      : 'Je suis Yassine CHOURAICHI, consultant SEO senior et ingénieur web au Maroc. Je réalise votre audit et analyse SEO manuel sur 40+ points de contrôle (crawl, logs, sémantique, concurrence) pour livrer un plan d’action priorisé par ROI et directement exploitable.',
    ctaPrimary: isEn ? 'Request a Forensic SEO Audit' : 'Demander un audit approfondi',
    stats: [
      {
        num: '52+',
        label: isEn ? 'Diagnostic Checkpoints Covered' : 'Points de Contrôle Analysés',
        desc: isEn ? 'Complete 360-degree inspection: technical crawl, logs, semantic coverage and backlinks' : 'Diagnostic à 360° : crawl technique, logs, sémantique, liens et concurrence',
        icon: <FileSearch className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '+184%',
        label: isEn ? 'Average Organic Traffic Growth' : 'Gain Moyen de Visibilité Commerciale',
        desc: isEn ? 'Measured across clients within 6 months of implementing prioritized audit actions' : 'Mesuré sur 6 mois après application des correctifs prioritaires',
        icon: <TrendingUp className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '48h',
        label: isEn ? 'Turnaround with Prioritized Matrix' : 'Restitution & Plan d’Action Précis',
        desc: isEn ? 'Actionable, developer-ready backlog ranked by commercial revenue impact' : 'Livrable opérationnel clé en main classé par impact sur le chiffre d’affaires',
        icon: <Zap className="w-4 h-4 text-[#276A3C]" />
      }
    ],
    ctaBoxTag: isEn ? 'CUSTOM STRATEGIC DIAGNOSTIC' : 'DIAGNOSTIC STRATÉGIQUE SUR MESURE',
    ctaBoxTitle: isEn
      ? 'Ready to Unlock the Full Revenue Potential of Your Platform?'
      : 'Prêt à Débloquer le Plein Potentiel Commercial de Votre Site Web ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic session with Yassine CHOURAICHI. We will inspect your current traffic barriers and map out concrete solutions.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI pour auditer votre situation et identifier vos leviers prioritaires.'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Services' : 'Services SEO', path: parentSeoPath },
    { label: isEn ? 'Forensic SEO Audit' : 'Audit SEO Approfondi', path: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/' },
  ];

  const bottlenecks = [
    {
      num: '01',
      title: isEn ? 'Invisible Crawl Bottlenecks & Budget Waste' : 'Blocages Invisibles de Crawl et Déperdition de Budget',
      desc: isEn
        ? 'Search engine crawlers burn bandwidth on duplicate URLs and faceted navigation while high-margin revenue pages remain completely undiscovered.'
        : 'Les robots Google consument leur budget d’exploration sur des pages secondaires ou des paramètres d’URL au détriment de vos pages commerciales prioritaires.',
      impact: isEn ? 'Delayed indexation and stagnant visibility' : 'Indexation ralentie et pertes d’opportunités commerciales'
    },
    {
      num: '02',
      title: isEn ? 'Semantic Cannibalization & Keyword Blind Spots' : 'Cannibalisation Sémantique et Angles Morts de Mots-Clés',
      desc: isEn
        ? 'Internal pages compete against each other for identical search queries, diluting authority and causing volatile search ranking drops.'
        : 'Plusieurs pages de votre site ciblent les mêmes intentions de recherche, semant la confusion dans l’algorithme et dispersant votre autorité.',
      impact: isEn ? 'Diluted ranking strength across core pages' : 'Chute de positionnement sur vos termes stratégiques'
    },
    {
      num: '03',
      title: isEn ? 'Generic 80-Page Automated Fluff Audits' : 'Rapports Automatisés en 80 Pages Totalement Inutilisables',
      desc: isEn
        ? 'Traditional agencies hand off uncurated tool exports without business context, leaving engineering teams overwhelmed with no clear roadmap.'
        : 'Les agences traditionnelles livrent souvent des exports PDF automatisés sans priorisation business, submergeant vos équipes sans plan clair.',
      impact: isEn ? 'Zero code implementation and wasted retainer costs' : 'Zéro correctif déployé et immobilisme technique'
    },
    {
      num: '04',
      title: isEn ? 'Misaligned Effort vs Commercial Revenue Impact' : 'Désalignement Entre Effort Technique et Retour sur Investissement',
      desc: isEn
        ? 'Teams spend weeks tweaking minor score metrics while critical technical debt and high-conversion landing page gaps are ignored.'
        : 'Vos ressources sont mobilisées sur des micro-optimisations secondaires pendant que les véritables leviers de chiffre d’affaires sont délaissés.',
      impact: isEn ? 'Costly developer hours with negligible pipeline impact' : 'Ressources techniques gaspillées sans retour mesurable'
    }
  ];

  const auditPillars = [
    {
      title: isEn ? 'Deep Technical Audit & Log File Analysis' : 'Audit Technique Approfondi & Analyse des Logs',
      desc: isEn
        ? 'Exhaustive exploration of server logs, HTTP response codes, Core Web Vitals, dynamic JavaScript rendering, and robots.txt governance.'
        : 'Exploration approfondie des logs serveur, codes de statut HTTP, rendu JavaScript, Core Web Vitals, temps de réponse et directives robots.',
      deliverables: isEn
        ? ['Full Screaming Frog crawl dataset', 'Log file frequency analysis', 'JavaScript rendering audit', 'Status code resolution plan']
        : ['Cartographie complète du crawl', 'Analyse des passages de logs Googlebot', 'Audit du rendu JavaScript client', 'Protocole de correction des codes HTTP']
    },
    {
      title: isEn ? 'Semantic Keyword Mapping & Intent Coverage' : 'Diagnostic Sémantique & Couverture d’Intention',
      desc: isEn
        ? 'Granular evaluation of your target queries, search intent alignment, heading structure, content gaps, and topical authority architecture.'
        : 'Évaluation minutieuse de vos requêtes prioritaires, adéquation avec l’intention d’achat, balisage Hn, lacunes sémantiques et maillage interne.',
      deliverables: isEn
        ? ['Target keyword gap matrix', 'Cannibalization cleanup sheet', 'Internal linking graph', 'Topical cocoon structural plan']
        : ['Matrice des opportunités de mots-clés', 'Tableau de détection de cannibalisation', 'Cartographie du maillage interne', 'Plan de cocons sémantiques prioritaires']
    },
    {
      title: isEn ? 'Competitive Landscape & Backlink Diagnostics' : 'Benchmark Concurrentiel & Diagnostic des Liens',
      desc: isEn
        ? 'In-depth benchmark against top search competitors, analyzing backlink profiles, brand authority signals, and off-page equity velocity.'
        : 'Analyse comparative face aux leaders de votre marché, profil d’ancres, autorité des domaines référents et détection des faiblesses concurrentes.',
      deliverables: isEn
        ? ['Competitor keyword overlap study', 'Toxic backlink assessment', 'Link velocity gap analysis', 'Digital PR & outreach targets']
        : ['Étude du croisement de mots-clés', 'Audit de toxicité des backlinks', 'Cartographie des écarts d’autorité', 'Pistes prioritaires d’acquisition de liens']
    },
    {
      title: isEn ? 'Prioritized Action Matrix: Impact vs Effort' : 'Matrice d’Action Priorisée Impact vs Effort',
      desc: isEn
        ? 'Every issue translated into a concrete engineering task, classified by business return and technical difficulty for immediate execution.'
        : 'Chaque point d’amélioration est traduit en ticket d’intervention opérationnel, ordonné selon son gain business et sa facilité de déploiement.',
      deliverables: isEn
        ? ['Prioritized Jira / GitHub tickets', 'Executive summary presentation', 'Developer handover documentation', '30-minute debrief consultation']
        : ['Cahier des charges prêt pour développeurs', 'Synthèse pour la direction générale', 'Documentation d’intégration technique', 'Session de restitution vidéo interactive']
    }
  ];

  const methodologySteps = [
    {
      phase: isEn ? 'Phase 01' : 'Phase 01',
      title: isEn ? 'Exhaustive Crawl & Multi-Source Data Collection' : 'Crawl Exhaustif & Collecte Multi-Sources',
      desc: isEn
        ? 'We initiate a full-scale deep crawl combining Screaming Frog, server access logs, Google Search Console datasets, and performance telemetry.'
        : 'Déploiement d’un crawl complet sans restriction de profondeur combinant Screaming Frog, logs serveur, Search Console et métriques d’affichage.',
      deliverable: isEn ? 'Raw unified diagnostic dataset' : 'Fichier de données brutes consolidé'
    },
    {
      phase: isEn ? 'Phase 02' : 'Phase 02',
      title: isEn ? 'Surgical Analysis & Bottleneck Isolation' : 'Analyse Chirurgicale & Détection des Freins',
      desc: isEn
        ? 'I personally inspect the findings line by line: uncovering JavaScript rendering flaws, crawl loops, duplicate tags, and semantic voids.'
        : 'Examen approfondi sans sous-traitance : détection des blocages d’indexation, boucles de redirection, lacunes sémantiques et dette technique.',
      deliverable: isEn ? 'Comprehensive diagnostic breakdown' : 'Diagnostic détaillé sans complaisance'
    },
    {
      phase: isEn ? 'Phase 03' : 'Phase 03',
      title: isEn ? 'Strategic Prioritization by Business Value' : 'Priorisation Stratégique par Valeur Business',
      desc: isEn
        ? 'We classify all recommended actions into a 4-tier matrix: Quick Wins, Core Fixes, Semantic Expansions, and Long-Term Architecture.'
        : 'Classement méthodique de chaque action selon une matrice à 4 niveaux : gains immédiats, socle technique, enrichissements et autorité.',
      deliverable: isEn ? 'Impact vs Effort operational backlog' : 'Feuille de route chiffrée et hiérarchisée'
    },
    {
      phase: isEn ? 'Phase 04' : 'Phase 04',
      title: isEn ? 'Executive Handover & Interactive Video Debrief' : 'Restitution Opérationnelle & Échange Interactif',
      desc: isEn
        ? 'A live, one-on-one session to walk through the findings with your team, answer technical questions, and guide immediate execution.'
        : 'Présentation complète en visioconférence pour détailler les conclusions, répondre à vos questions et accompagner vos développeurs.',
      deliverable: isEn ? 'Recording, backlog and action plan' : 'Enregistrement vidéo et feuille de route'
    }
  ];

  const faqs = [
    {
      q: isEn
        ? 'How long does a forensic SEO audit take and what deliverables do we receive?'
        : 'Combien de temps prend la réalisation d’un audit SEO complet ?',
      a: isEn
        ? 'A complete forensic SEO audit typically takes 5 to 10 business days depending on URL volume, CMS complexity, and frontend architecture. You receive an executive root-cause report, a prioritized P0/P1/P2 engineering backlog, raw Screaming Frog and server log evidence datasets, and a recorded 1-on-1 engineer debrief.'
        : 'La réalisation d’un audit SEO approfondi nécessite généralement entre 5 et 10 jours ouvrés selon la volumétrie du site et la complexité technique de votre CMS. Ce délai garantit une analyse chirurgicale des logs, du crawl et du positionnement sans recours à des automatisations superficielles.'
    },
    {
      q: isEn
        ? 'What makes a forensic SEO audit different from an automated Semrush or Ahrefs report?'
        : 'Quelle est la différence entre votre audit et un rapport automatisé d’agence ?',
      a: isEn
        ? 'Automated scanners output generic warnings with zero business context. A manual forensic SEO audit is executed directly by a senior technical SEO consultant and software engineer—correlating Google Search Console queries, server access logs, JavaScript rendering, canonical signals, and Core Update timelines to deliver prioritized Jira/GitHub tickets ranked by revenue impact.'
        : 'Les outils gratuits et rapports d’agences juniors génèrent des exports PDF de 80 pages remplis d’alertes automatisées sans contexte commercial. Mon audit est réalisé directement par un consultant et ingénieur senior : chaque recommandation est contextualisée selon vos marges, hiérarchisée par impact business et directement actionnable dans votre code source.'
    },
    {
      q: isEn
        ? 'Can a forensic SEO audit diagnose a sudden Google Core Update or post-migration traffic drop?'
        : 'Fournissez-vous les correctifs techniques ou uniquement des recommandations ?',
      a: isEn
        ? 'Yes. We overlay your traffic decline against Google Core Update rollouts, crawl logs, 301 redirect chains, index bloat, and keyword cannibalization to isolate whether the drop stems from technical regressions, E-E-A-T/intent mismatches, or lost internal link equity—then map a step-by-step recovery sprint.'
        : 'L’audit fournit un cahier des charges rigoureux prêt pour vos équipes (extraits de code, balisages Schema.org, directives de redirection). Si vous ne disposez pas de développeurs en interne, je peux intervenir directement dans votre code source dans le cadre d’un forfait d’implémentation technique clé en main.'
    },
    {
      q: isEn
        ? 'Does the forensic audit check visibility in Google AI Overviews and AI search engines?'
        : 'Quels accès devez-vous avoir pour démarrer l’audit SEO ?',
      a: isEn
        ? 'Yes. Every forensic audit includes an AI Search & GEO readiness check evaluating structured data (@graph JSON-LD), entity clarity, server-side HTML extractability, and whether your commercial pages are cited in Google AI Overviews, ChatGPT, and Perplexity.'
        : 'Pour une précision optimale, un accès en lecture seule à Google Search Console et Google Analytics est recommandé, ainsi qu’un échantillon de logs serveur si disponible. Si vous ne pouvez pas partager ces accès, un audit externe approfondi peut être réalisé avec une excellente fidélité.'
    },
    {
      q: isEn
        ? 'Can you audit headless platforms, custom React apps, or standard CMSs like Shopify?'
        : 'Mon site est sous Shopify, WordPress ou React, est-ce adapté ?',
      a: isEn
        ? 'Yes. Because I combine SEO consulting with web software engineering, I specialize in complex architectures: custom React/Next.js single-page applications, headless setups, WordPress, WooCommerce, and Shopify stores. Each platform has unique crawling behaviors that we inspect and optimize.'
        : 'Absolument. Grâce à ma double expertise en référencement et en ingénierie logicielle, j’interviens aussi bien sur des CMS répandus (WordPress, Shopify, Prestashop) que sur des architectures modernes complexes (React, Next.js, architectures headless et applications monopages).'
    },
    {
      q: isEn
        ? 'How do we measure the return on investment (ROI) of this audit?'
        : 'Comment mesurer la rentabilité et le ROI d’un audit SEO ?',
      a: isEn
        ? 'The audit is designed to pay for itself through rapid organic revenue gains. By identifying indexation bottlenecks and high-intent commercial keywords that you currently miss, deploying the prioritized recommendations typically unlocks compound traffic and sales growth within 3 to 6 months.'
        : 'L’audit est conçu pour être un investissement hautement rentable. En supprimant les freins d’indexation et en vous positionnant sur les requêtes à forte intention d’achat de votre secteur, les correctifs prioritaires débloquent une progression mesurable du trafic qualifié et des conversions sous 3 à 6 mois.'
    }
  ];

  // Head Metadata & Schema Injection
  useEffect(() => {
    document.title = isEn
      ? 'Forensic SEO Audit Services : Traffic Drop & Technical QA'
      : 'Audit & Analyse SEO Maroc : Diagnostic Complet & Plan 2026';

    const metaDesc = document.querySelector('meta[name="description"]');
    const descContent = isEn
      ? 'Senior forensic SEO audit for traffic drops, Core Update recovery, crawl traps, and JS rendering issues. Manual engineering diagnostics & P0/P1 roadmap.'
      : 'Audit et analyse SEO complet au Maroc : diagnostic technique, sémantique et concurrentiel sur 40+ points, livrable priorisé et tarifs clairs en DH.';
    if (metaDesc) {
      metaDesc.setAttribute('content', descContent);
    }

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute(
      'href',
      isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/' : 'https://www.yassinechouraichi.com/seo/audit-seo/'
    );

    // Dynamic Favicon Injection for SEO Audit
    let faviconLink = document.querySelector("link[rel='icon']") as HTMLLinkElement;
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }
    faviconLink.href = '/favicons/pages/favicon-seo-audit.webp';
    faviconLink.type = 'image/webp';

    // JSON-LD Structured Data
    const schemaScriptId = 'seo-audit-schema-jsonld';
    let schemaScript = document.getElementById(schemaScriptId) as HTMLScriptElement;
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = schemaScriptId;
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }

    const schemaData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ProfessionalService',
          '@id': 'https://www.yassinechouraichi.com/#organization',
          name: 'Yassine Chouraichi · Consultant SEO & Software Engineer',
          url: 'https://www.yassinechouraichi.com',
          logo: 'https://www.yassinechouraichi.com/logo-256.webp',
          priceRange: '1500 DH - 15000 DH',
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'MA'
          }
        },
        {
          '@type': 'Service',
          '@id': isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/#service' : 'https://www.yassinechouraichi.com/seo/audit-seo/#service',
          name: isEn ? 'Forensic SEO Audit Services' : 'Audit SEO Approfondi & Diagnostic Complet',
          url: isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/' : 'https://www.yassinechouraichi.com/seo/audit-seo/',
          provider: {
            '@id': 'https://www.yassinechouraichi.com/#organization'
          },
          description: descContent,
          areaServed: ['MA', 'FR', 'GB', 'US', 'AE'],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: isEn ? 'SEO Audit Tiers' : 'Offres d’Audit SEO',
            itemListElement: [
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: isEn ? 'Express Health Check Audit' : 'Audit Flash & Diagnostic Préalable'
                },
                price: '1500',
                priceCurrency: 'MAD'
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: isEn ? 'Comprehensive Deep Crawl & Strategic Audit' : 'Audit Approfondi 360 & Feuille de Route'
                },
                price: '3800',
                priceCurrency: 'MAD'
              }
            ]
          }
        },
        {
          '@type': 'BreadcrumbList',
          '@id': isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/#breadcrumb' : 'https://www.yassinechouraichi.com/seo/audit-seo/#breadcrumb',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: isEn ? 'Home' : 'Accueil',
              item: isEn ? 'https://www.yassinechouraichi.com/en/' : 'https://www.yassinechouraichi.com/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: isEn ? 'SEO Services' : 'Services SEO',
              item: isEn ? 'https://www.yassinechouraichi.com/en/seo/' : 'https://www.yassinechouraichi.com/seo/'
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: isEn ? 'SEO Audit Services' : 'Audit SEO Approfondi',
              item: isEn ? 'https://www.yassinechouraichi.com/en/seo/seo-audit/' : 'https://www.yassinechouraichi.com/seo/audit-seo/'
            }
          ]
        }
      ]
    };

    schemaScript.text = JSON.stringify(schemaData);

    return () => {
      const el = document.getElementById(schemaScriptId);
      if (el) el.remove();
    };
  }, [isEn]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916]">
      {/* 1. Breadcrumbs Navigation with Tight Clean Header Spacing */}
      <nav 
        aria-label="Breadcrumb" 
        className="max-w-6xl mx-auto px-6 sm:px-8 pt-2 sm:pt-3 pb-1 text-xs text-[#525650]"
      >
        <ol className="flex items-center gap-2 flex-wrap">
          {breadcrumbs.map((crumb, idx) => (
            <li key={crumb.path} className="flex items-center gap-2">
              {idx > 0 && <span className="text-[#5F635B]">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-[#171916]" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <a
                  href={crumb.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(crumb.path);
                  }}
                  className="hover:text-[#171916] transition-colors cursor-pointer"
                >
                  {crumb.label}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* 2. Hero Section: SEO Audit with Dual Layer 3D Visualizer */}
      <section className="relative pt-2 sm:pt-3 md:pt-4 pb-16 md:pb-24 overflow-hidden">
        {/* Subtle Ambient Radial Glow */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Heading, Value Proposition & Dual Action Buttons */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              {/* Hero category badge permanently eradicated */}

              {/* H1 Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#171916] tracking-tight leading-[1.12] mb-5">
                {isEn ? (
                  <>
                    Forensic SEO Audit : Uncover Root Causes Behind{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Traffic Drops
                    </span>{' '}
                    &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Crawl Debt.</span>
                      <svg
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#92CC64] pointer-events-none overflow-visible"
                        viewBox="0 0 260 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 9.5 C 55 3.5, 145 2.5, 255 7.5 C 190 10.5, 95 11.5, 35 11"
                          stroke="#92CC64"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Audit &amp; Analyse SEO
                    </span>{' '}
                    au Maroc : Diagnostic Complet &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Plan d’Action.</span>
                      <svg
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#92CC64] pointer-events-none overflow-visible"
                        viewBox="0 0 260 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 9.5 C 55 3.5, 145 2.5, 255 7.5 C 190 10.5, 95 11.5, 35 11"
                          stroke="#92CC64"
                          strokeWidth="3.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-8 max-w-xl">
                {content.heroSubtitle}
              </p>

              {/* Dual Action Buttons (Section 34.4 Compliant with Safe Wrapping) */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-10 w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  withGlow={true}
                  href={bookingPath}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                  iconPosition="right"
                  iconAnimation="horizontal"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(bookingPath);
                  }}
                  className="w-full sm:w-auto shrink-0 shadow-sm hover:shadow"
                >
                  {content.ctaPrimary}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  href={pricingPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pricingPath);
                  }}
                  icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                  className="w-full sm:w-auto shrink-0 border-[#D5D8D0] hover:border-[#171916] text-[#171916]"
                >
                  {isEn ? 'Explore Audit Pricing' : 'Consulter les tarifs d’audit'}
                </Button>
              </div>

              {/* 3 Executive Trust Pillars */}
              <div className="pt-6 border-t border-[#E8EAE5] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'Deep Crawl Audit' : 'Crawl Sans Concession'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Screaming Frog & logs' : 'Screaming Frog & logs'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'ROI Priority Matrix' : 'Matrice de Rentabilité'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Ranked by revenue impact' : 'Classée par impact business'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-bold text-[#171916]">
                    {isEn ? 'Direct Restitution' : 'Restitution 1:1 Directe'}
                  </span>
                  <span className="text-[11px] text-[#525650]">
                    {isEn ? 'Video call with senior engineer' : 'Visioconférence avec l’expert'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Diagnostic Visualizer with Ambient Blobs & GPU Tilt */}
            <div className="lg:col-span-6 flex items-center justify-center lg:justify-end w-full">
              <SeoAuditHeroVisual lang={lang} />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Proof Stats Section (Section 34.1 Compliant Proportional Typography) */}
      <div ref={statsRef} className="py-12 border-y border-[#E8EAE5] bg-white">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {content.stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center">
                    {stat.icon}
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#276A3C] uppercase tracking-wider">
                    {isEn ? 'Diagnostic Metric' : 'Métrique Vérifiée'}
                  </span>
                </div>
                <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#171916] tracking-tight mb-1.5">
                  {stat.num}
                </span>
                <span className="font-bold text-sm sm:text-base text-[#171916] mb-1">
                  {stat.label}
                </span>
                <p className="text-xs text-[#525650] leading-relaxed pt-2 border-t border-[#E8EAE5] mt-1">
                  {stat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. The Real Barriers: Diagnostic Pain Points (01-04) */}
      <section ref={bottlenecksRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{isEn ? 'REAL BARRIERS EXPOSED' : 'DIAGNOSTIC DES FREINS RÉELS'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
            {isEn
              ? 'Why Most Websites Underperform and Bleed Search Traffic'
              : 'Les Facteurs Cachés qui Neutralisent Votre Croissance sur Google'}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {isEn
              ? 'Without an exhaustive technical and semantic diagnostic, companies invest heavily in content and design without ever resolving foundational search bottlenecks.'
              : 'Sans un diagnostic rigoureux du crawl et de la concurrence, les entreprises continuent d’injecter des ressources sur un socle freiné par des anomalies structurelles invisibles.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bottlenecks.map((item) => (
            <div
              key={item.num}
              className="p-7 sm:p-8 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 shadow-2xs hover:shadow-md flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] px-2.5 py-1 rounded-lg border border-[#C8E5B4]">
                    {item.num}
                  </span>
                  <AlertCircle className="w-4 h-4 text-[#5F635B] group-hover:text-[#276A3C] transition-colors" />
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-2.5 group-hover:text-[#276A3C] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                  {item.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E8EAE5] flex items-center justify-between text-xs text-[#276A3C] font-semibold">
                <span>{isEn ? 'Direct Business Consequence:' : 'Conséquence Directe :'}</span>
                <span className="text-[#171916] font-medium">{item.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Concrete Audit Pillars & Deliverables */}
      <section ref={deliverablesRef} className="py-16 md:py-24 bg-[#F5F6F2] border-y border-[#E8EAE5]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{isEn ? 'CORE AUDIT PILLARS' : 'PÉRIMÈTRE & LIVRABLES CONCRETS'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
              {isEn
                ? 'An Exhaustive 4-Pillar Diagnostic Framework'
                : 'Une Méthodologie d’Audit en 4 Domaines d’Intervention'}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {isEn
                ? 'Every audit produces concrete, actionable engineering documents and prioritized backlogs designed for immediate execution.'
                : 'Chaque audit débouche sur des livrables opérationnels directement compréhensibles par votre direction et immédiatement applicables par vos développeurs.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {auditPillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-7 sm:p-9 rounded-3xl bg-white border border-[#E8EAE5] shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center mb-5">
                    {idx === 0 && <Cpu className="w-5 h-5" />}
                    {idx === 1 && <Search className="w-5 h-5" />}
                    {idx === 2 && <TrendingUp className="w-5 h-5" />}
                    {idx === 3 && <Crosshair className="w-5 h-5" />}
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-3">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                    {pillar.desc}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#E8EAE5]">
                  <span className="text-[11px] font-mono font-bold text-[#525650] uppercase tracking-wider block mb-3">
                    {isEn ? 'Tangible Deliverables Included:' : 'Livrables Clés Inclus :'}
                  </span>
                  <ul className="space-y-2">
                    {pillar.deliverables.map((del, dIdx) => (
                      <li key={dIdx} className="flex items-center gap-2 text-xs text-[#171916] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Four-Phase Obsidian Methodology (Section 32.7 Compliant, No Cut Lines) */}
      <section id="methodologie" ref={methodologyRef} className="py-20 md:py-28 bg-[#171B19] text-white relative overflow-hidden">
        {/* Ambient Subtle Emerald Glow */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-2xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{isEn ? 'STRUCTURED METHODOLOGY' : 'MÉTHODOLOGIE D’INTERVENTION'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight mb-4">
              {isEn
                ? 'A Four-Phase Process Engineered for Direct Execution'
                : 'Un Déroulement Méthodique en Quatre Étapes Opérationnelles'}
            </h2>
            <p className="text-sm sm:text-base text-[#C5C9C0] leading-relaxed">
              {isEn
                ? 'From initial data extraction to the final video debrief, each phase focuses strictly on identifying high-ROI search opportunities.'
                : 'De la collecte brute jusqu’à la restitution en visioconférence, chaque phase est orientée vers un objectif unique : accélérer vos retombées commerciales.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {methodologySteps.map((step, idx) => (
              <div
                key={idx}
                className="p-6 sm:p-7 rounded-2xl bg-[#1C201D] border border-white/10 hover:border-[#92CC64]/50 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-bold text-[#92CC64] uppercase tracking-wider">
                      {step.phase}
                    </span>
                    <span className="text-xs font-mono text-white/65">
                      0{idx + 1}/04
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-white mb-2.5 group-hover:text-[#92CC64] transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#C5C9C0] leading-relaxed mb-6">
                    {step.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-xs font-semibold text-[#92CC64]">
                  <Check className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                  <span className="truncate">{step.deliverable}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6B. EN Forensic SERP Depth: Automated vs Forensic, 5 Red Flags & Deliverable Spec */}
      {isEn && (
        <section className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
          {/* Block 1: Standard Automated Tool Audit vs. Manual Forensic SEO Audit */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>DIAGNOSTIC BENCHMARK</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                Standard Automated Tool Audit vs. Manual Forensic SEO Audit
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Most agencies export an automated Semrush or Ahrefs PDF filled with surface-level warnings like missing alt tags or slow images—while completely missing the architectural, server-log, and algorithmic triggers actually suppressing your organic pipeline.
              </p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#F6F8F4] border-b border-[#E8EAE5]">
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Diagnostic Dimension</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Automated Tool Export</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/60">Manual Forensic SEO Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm">
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Root-Cause Depth</td>
                    <td className="py-4 px-5 text-[#525650]">Generic 0–100 health score with hundreds of unranked warnings</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Manual correlation of GSC queries, traffic-drop dates, and code-level defects</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Server Logs &amp; Crawl Traps</td>
                    <td className="py-4 px-5 text-[#525650]">Simulated bot crawl only; blind to real Googlebot hit waste</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Full log-file inspection isolating index bloat, faceted traps, and orphaned URLs</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Core Updates &amp; Cannibalization</td>
                    <td className="py-4 px-5 text-[#525650]">Cannot diagnose Google Core Update demotions or URL intent overlap</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Query-to-URL mapping against Google algorithm rollouts &amp; cannibalization cleanup</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">JS Rendering &amp; AI Overviews (GEO)</td>
                    <td className="py-4 px-5 text-[#525650]">Misses client-side React/Next.js hydration failures &amp; AI citation gaps</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Raw HTML vs. rendered DOM diff, Core Web Vitals (LCP/INP/CLS), and AI Overviews readiness</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Engineering Handoff &amp; ROI</td>
                    <td className="py-4 px-5 text-[#525650]">80-page static PDF that stalls in developer backlogs</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Prioritized P0/P1/P2 Jira &amp; GitHub tickets with exact code diffs and revenue impact</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Block 2: When Do You Need a Forensic SEO Investigation? (5 Red Flags) */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>5 FORENSIC RED FLAGS</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                When Do You Need a Forensic SEO Investigation? (5 Red Flags)
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                If your organic traffic is sliding despite publishing new content or buying backlinks, you do not need another content calendar—you need a forensic investigation into what is breaking crawl, indexation, or algorithmic trust.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  num: '01',
                  title: 'Sudden Traffic Drop After a Google Core Update',
                  desc: 'Impressions or commercial rankings fell sharply within days of a Core Update or Spam Update, and your team cannot isolate which templates or content clusters triggered the demotion.'
                },
                {
                  num: '02',
                  title: 'Post-Migration or Redesign Ranking Collapse',
                  desc: 'Traffic dropped after a domain change, CMS switch, or frontend rebuild due to broken 301 redirect chains, mismatched canonicals, or stripped internal links.'
                },
                {
                  num: '03',
                  title: 'Index Bloat, Crawl Traps & Orphaned Pages',
                  desc: 'Google Search Console shows thousands of "Crawled — currently not indexed" or "Discovered — currently not indexed" URLs caused by faceted filters, parameters, or duplicate variants.'
                },
                {
                  num: '04',
                  title: 'JavaScript Rendering & Hydration Gaps',
                  desc: 'Your React, Next.js, Vue, or headless storefront looks fine in Chrome, but raw HTML lacks headings, internal links, or JSON-LD—leaving Googlebot and AI crawlers blind.'
                },
                {
                  num: '05',
                  title: 'Zero Visibility in AI Overviews & AI Search (GEO)',
                  desc: 'Competitors are cited in Google AI Overviews, ChatGPT, and Perplexity while your brand is omitted due to fragmented entities, missing @graph schema, or thin commercial proof.'
                }
              ].map((flag) => (
                <div
                  key={flag.num}
                  className="p-6 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_18px_rgba(23,25,22,0.03)] transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-xs font-mono font-bold text-[#276A3C] bg-[#EBF6E4] px-2.5 py-1 rounded-lg mb-3">
                      RED FLAG {flag.num}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#171916] mb-2">
                      {flag.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                      {flag.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Block 3: What Your Forensic Audit Deliverable Includes */}
          <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
            <div className="max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>ACTIONABLE DELIVERABLES</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                What Your Forensic Audit Deliverable Includes
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Every forensic engagement is engineered for immediate execution—whether implemented by your in-house developers or through our dedicated{' '}
                <a
                  href={technicalSeoPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(technicalSeoPath);
                  }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                >
                  technical SEO engineering sprints
                </a>
                ,{' '}
                <a
                  href="/en/seo/geo-ai-search/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/en/seo/geo-ai-search/');
                  }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                >
                  AI Search &amp; GEO optimization
                </a>
                , or{' '}
                <a
                  href="/en/seo/consulting-pricing/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/en/seo/consulting-pricing/');
                  }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                >
                  transparent SEO consulting retainers
                </a>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: '1. Executive Root-Cause & Traffic-Drop Briefing',
                  desc: 'Clear C-suite summary showing exact traffic loss vectors, impacted revenue pages, Core Update alignment, and 90-day recovery projections.'
                },
                {
                  title: '2. Ticket-Ready P0 / P1 / P2 Engineering Backlog',
                  desc: 'Jira/GitHub-ready specifications with exact HTTP status fixes, canonical rules, robots.txt directives, JSON-LD snippets, and Core Web Vitals patches.'
                },
                {
                  title: '3. Full Crawl, Log & Cannibalization Evidence Pack',
                  desc: 'Cleaned Screaming Frog datasets, server-log bot hit distributions, GSC query-to-URL cannibalization matrix, and AI Overviews extractability checks.'
                },
                {
                  title: '4. Recorded 1-on-1 Engineer Handover & QA Call',
                  desc: 'Live walkthrough with your leadership and engineering team, plus post-fix verification support to confirm Googlebot re-indexes every repaired template.'
                }
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-2xl bg-white border border-[#E8EAE5] flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#276A3C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#171916] mb-1">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6C. FR SERP Depth: Automated Tool vs Human Audit, 40-Pt Checklist & Deliverables, Timing + DH Pricing */}
      {!isEn && (
        <section className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
          {/* Block 1: Analyse SEO Automatisée vs Audit SEO Expert Humain */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>COMPARATIF DIAGNOSTIC</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                Analyse SEO Automatisée (Outil Gratuit) vs. Audit SEO Expert Humain
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Un outil d’analyse SEO gratuit vous donne une note sur 100 en 30 secondes, mais il ne voit ni votre modèle économique, ni la cannibalisation réelle dans votre Google Search Console, ni les blocages de rendu JavaScript qui empêchent vos pages commerciales de ranker sur Google.ma.
              </p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#F6F8F4] border-b border-[#E8EAE5]">
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Critère d’Analyse</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Outil Automatisé Gratuit</th>
                    <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/60">Audit SEO Expert Humain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm">
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Profondeur Technique</td>
                    <td className="py-4 px-5 text-[#525650]">Scan superficiel de la page d’accueil (balises meta, poids d’images)</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Crawl intégral Screaming Frog, logs serveur, canonicals, redirections et indexation</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Rendu JavaScript / SPA</td>
                    <td className="py-4 px-5 text-[#525650]">Aveugle aux bugs d’hydratation React, Next.js ou filtres e-commerce</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Comparaison HTML brut vs DOM rendu + diagnostic Core Web Vitals sur mobile 4G</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Intentions Maroc (Google.ma)</td>
                    <td className="py-4 px-5 text-[#525650]">Zéro compréhension du marché marocain (FR/AR/EN, requêtes locales)</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Cartographie des mots-clés acheteurs au Maroc et détection des pages qui se cannibalisent</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Priorisation Business (ROI)</td>
                    <td className="py-4 px-5 text-[#525650]">Liste brute de 200 alertes sans distinction d’impact chiffre d’affaires</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Matrice Impact / Effort classée P0 / P1 / P2 pour viser les gains rapides d’abord</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-5 font-bold text-[#171916]">Livrable Exploitable</td>
                    <td className="py-4 px-5 text-[#525650]">Export PDF générique inutilisable par un dirigeant ou un développeur</td>
                    <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Synthèse dirigeant claire + tickets développeurs précis + restitution vidéo 1:1</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Block 2: Checklist 40+ Points & Livrables Concrets */}
          <div>
            <div className="max-w-3xl mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>CE QUE VOUS RECEVEZ CONCRÈTEMENT</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                Ce Que Contrôle Notre Audit SEO (Checklist 40+ Points &amp; Livrables Concrets)
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Conçu à la fois pour les dirigeants qui veulent décider vite et pour les développeurs qui doivent implémenter sans ambiguïté, chaque audit livre 4 pièces opérationnelles :
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  title: '1. Rapport de Synthèse Dirigeant (PDF Clair)',
                  desc: 'Diagnostic sans jargon des 4 piliers (Crawl & Indexation, Vitesse Mobile 4G, Contenu & Cannibalisation, Autorité & Concurrents) avec estimation du potentiel de trafic.'
                },
                {
                  title: '2. Matrice Excel / Notion Priorisée (P0 / P1 / P2)',
                  desc: 'Chaque correctif est ordonné par impact commercial et effort technique : vous savez exactement quoi corriger la semaine 1 pour débloquer vos classements.'
                },
                {
                  title: '3. Export Crawl Complet & Preuves Search Console',
                  desc: 'Fichiers Screaming Frog nettoyés listant les URLs en erreur 4xx/5xx, redirections 301 en chaîne, balises canonicals cassées, pages orphelines et titres dupliqués.'
                },
                {
                  title: '4. Restitution Vidéo 1:1 & Support Équipe Technique',
                  desc: 'Présentation interactive de 30 à 45 minutes avec enregistrement vidéo pour répondre à toutes vos questions et accompagner la mise en production.'
                }
              ].map((item) => (
                <div key={item.title} className="p-6 rounded-2xl bg-white border border-[#E8EAE5] flex items-start gap-3 shadow-[0_4px_18px_rgba(23,25,22,0.03)]">
                  <CheckCircle2 className="w-5 h-5 text-[#276A3C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#171916] mb-1">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Block 3: Quand Faire un Audit SEO au Maroc & Combien Ça Coûte ? */}
          <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
            <div className="max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                <span>QUAND AUDITER &amp; BUDGET EN DH</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
                Quand Faire un Audit SEO au Maroc &amp; Combien Ça Coûte ?
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Quatre situations déclenchent un ROI immédiat sur un audit : <strong>avant une refonte de site web</strong>, après une <strong>chute brutale de trafic Google</strong>, lorsqu’un site vitrine ou e-commerce <strong>stagne en page 2–3</strong>, ou avant d’investir dans un budget contenu/netlinking. Côté budget, comptez <strong>1 500 DH</strong> pour un Audit Flash Express (25+ points) et <strong>3 000 à 4 500 DH</strong> pour un Audit &amp; Analyse SEO Complet (40+ points + plan de mots-clés + restitution) — détails complets sur notre page{' '}
                <a
                  href="/seo/tarifs-consultant-seo/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/seo/tarifs-consultant-seo/');
                  }}
                  className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                >
                  tarifs consultant SEO au Maroc
                </a>
                .
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
              Pour préparer votre diagnostic ou approfondir les points techniques contrôlés : consultez notre guide pratique{' '}
              <a
                href="/blog/preparer-audit-seo/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blog/preparer-audit-seo/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                comment préparer un audit SEO
              </a>
              , notre dossier sur la{' '}
              <a
                href="/blog/balise-canonical/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blog/balise-canonical/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                balise canonique et les doublons d’URL
              </a>{' '}
              et notre service de{' '}
              <a
                href="/seo/referencement-technique/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/seo/referencement-technique/');
                }}
                className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
              >
                SEO technique au Maroc
              </a>
              .
            </p>
          </div>
        </section>
      )}

      {/* 7. Structured FAQ Section with Interactive Accordions */}
      <section ref={faqRef} className="py-16 md:py-24 max-w-4xl mx-auto px-6 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{isEn ? 'FREQUENT QUESTIONS' : 'QUESTIONS FRÉQUENTES'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
            {isEn ? 'Everything You Need to Know About the Audit' : 'Tout Ce Qu’il Faut Savoir sur l’Audit SEO'}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {isEn
              ? 'Clear answers regarding deliverables, timeline, required access, and ROI expectations.'
              : 'Des réponses transparentes sur les délais, les livrables, les accès nécessaires et le retour sur investissement.'}
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#171916] hover:text-[#276A3C] transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#5F635B] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#276A3C]' : ''
                    }`}
                  />
                </button>
                  <div hidden={!isOpen} className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-[#525650] leading-relaxed border-t border-[#E8EAE5]/60 pt-4 animate-in fade-in duration-150">
                    {faq.a}
                  </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Magnetic Investment & Pricing Contextual Anchor (Section 35.3 Compliant) */}
      <section ref={pricingAnchorRef} className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative rounded-3xl overflow-hidden border border-[#D5E8CB] hover:border-[#92CC64] bg-gradient-to-br from-[#FAFAF8] via-white to-[#F2F8EE] p-8 sm:p-10 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-300 group">
          {/* Subtle Ambient Radial Lighting Flares */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#92CC64]/15 rounded-full blur-3xl pointer-events-none group-hover:scale-125 group-hover:bg-[#92CC64]/25 transition-all duration-500" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-[#276A3C]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              {/* Header Badges: Category Pill + Standout Entry Price Tag */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[11px] font-mono font-bold uppercase tracking-wider shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#7DB950] animate-pulse" />
                  <span>
                    {isEn ? 'SEO Audit Investment & Rates' : 'Investissement & Tarification de l’Audit SEO'}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#171916] text-white shadow-xs">
                  <span className="text-[10px] font-mono text-[#92CC64] uppercase font-bold tracking-wider">
                    {isEn ? 'From' : 'Dès'}
                  </span>
                  <span className="font-display font-extrabold text-sm sm:text-base text-white">
                    {isEn ? '$150 · 150 €' : '1 500 DH'}
                  </span>
                </div>
              </div>

              {/* Headline */}
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight mb-3">
                {isEn ? 'An In-Depth Diagnostic That Pays for Itself' : 'Un Diagnostic Rigoureux Rentabilisé Dès les Premiers Correctifs'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From an express 25-point health check to full-scale architectural and server log diagnostics, explore our transparent{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      SEO audit pricing
                    </a>{' '}
                    or simulate your investment tailored to your domain volumetry.
                  </>
                ) : (
                  <>
                    Du diagnostic express en 25 points aux audits d’indexation de gros volumes avec analyse des logs, découvrez les{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs des audits SEO
                    </a>{' '}
                    ou estimez votre budget adapté à votre infrastructure web.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <Calculator className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Free 30-min strategy audit' : 'Consultation offerte (30 min)'}</span>
                </span>
              </div>
            </div>

            {/* Right Action Stack: High-Contrast CTA Button & Direct Consultation Link */}
            <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#E8EAE5]/80">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                href={pricingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(pricingPath);
                }}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
              >
                {isEn ? 'Explore Pricing & Packages' : 'Consulter les Tarifs & Estimer'}
              </Button>

              <a
                href={bookingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#276A3C] hover:text-[#171916] transition-colors group/book py-1 px-2 cursor-pointer"
              >
                <span>{isEn ? 'Or book a 30-min consultation' : 'Ou réserver un créneau de 30 min offert'}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/book:translate-x-0.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Cross-Silo Sibling Links: High-Engagement Previews (Section 34.2 Compliant) */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-medium tracking-wide mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{isEn ? 'CONNECTED SEARCH SILOS' : 'SERVICES COMPLÉMENTAIRES'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#171916] leading-tight mb-4">
            {isEn
              ? 'Extend Your Visibility Beyond the Initial Diagnostic'
              : 'Poursuivez Votre Croissance Organique sur Google'}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {isEn
              ? 'An audit is only the foundation. Discover our technical implementation and local citation services to dominate your search landscape.'
              : 'L’audit pose le diagnostic complet. Découvrez nos expertises en ingénierie technique et en visibilité locale pour asseoir votre domination.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sibling Card 1: Technical SEO */}
          <a
            href={technicalSeoPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(technicalSeoPath);
            }}
            className="p-7 sm:p-8 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" />
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                  <Code2 className="w-6 h-6" />
                </div>
                <ArrowRight className="w-5 h-5 text-[#92CC64] group-hover:translate-x-1.5 transition-transform duration-200" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                {isEn ? 'Technical SEO & Infrastructure Engineering' : 'SEO Technique & Infrastructure Web'}
              </h3>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                {isEn
                  ? 'Eliminate server crawl friction, optimize JavaScript hydration, and guarantee sub-second Core Web Vitals.'
                  : 'Suppression des freins d’indexation, accélération du rendu JavaScript et optimisation avancée des Core Web Vitals.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs">
              <span>{isEn ? 'Explore Technical SEO' : 'Découvrir le SEO Technique'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>

          {/* Sibling Card 2: Local SEO */}
          <a
            href={localSeoPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(localSeoPath);
            }}
            className="p-7 sm:p-8 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" />
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                  <Compass className="w-6 h-6" />
                </div>
                <ArrowRight className="w-5 h-5 text-[#92CC64] group-hover:translate-x-1.5 transition-transform duration-200" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                {isEn ? 'Local SEO & Google Maps Dominance' : 'SEO Local & Visibilité Google Maps'}
              </h3>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                {isEn
                  ? 'Capture nearby commercial intent, dominate local Map Packs, and harmonize citations across all directories.'
                  : 'Dominez le pack local Google Maps, harmonisez vos citations NAP et captez les clients à forte intention de proximité.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs">
              <span>{isEn ? 'Explore Local SEO' : 'Découvrir le SEO Local'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>

          {/* Sibling Card 3: Keyword Research & Content SEO */}
          <a
            href={isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/');
            }}
            className="p-7 sm:p-8 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" />
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                  <Search className="w-6 h-6" />
                </div>
                <ArrowRight className="w-5 h-5 text-[#92CC64] group-hover:translate-x-1.5 transition-transform duration-200" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                {isEn ? 'Keyword Research & Content Architecture' : 'Recherche de Mots-Clés & Stratégie de Contenu'}
              </h3>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                {isEn
                  ? 'Turn your audit gaps into high-converting topic clusters, search-intent briefs, and semantic internal linking.'
                  : 'Transformez les opportunités de votre audit en cocons sémantiques, briefs éditoriaux et contenus orientés conversion.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs">
              <span>{isEn ? 'Explore Keyword Strategy' : 'Planification éditoriale & mots-clés'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>

          {/* Sibling Card 4: GEO & AI Search */}
          <a
            href={isEn ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/');
            }}
            className="p-7 sm:p-8 rounded-3xl bg-white border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" />
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <ArrowRight className="w-5 h-5 text-[#92CC64] group-hover:translate-x-1.5 transition-transform duration-200" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                {isEn ? 'GEO & AI Search Visibility' : 'GEO & Visibilité dans les Moteurs IA'}
              </h3>
              <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                {isEn
                  ? 'Position your brand for citations in Google AI Overviews, ChatGPT Search, and Perplexity with entity-rich JSON-LD.'
                  : 'Structurez vos entités Schema.org et vos contenus citables pour apparaître dans ChatGPT, Perplexity et Google IA.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs">
              <span>{isEn ? 'Explore GEO Optimization' : 'Découvrir l’optimisation GEO'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E8EAE5] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          <a
            href={isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/seo/seo-morocco/' : '/seo/seo-maroc/');
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
          >
            <span>{isEn ? 'SEO consulting services in Morocco' : 'Accompagnement consultant SEO au Maroc'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
          </a>
          <a
            href={isEn ? '/en/blog/' : '/blog/'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isEn ? '/en/blog/' : '/blog/');
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2"
          >
            <span>{isEn ? 'Read our technical SEO guides & playbooks' : 'Lire nos guides pratiques d’audit et SEO technique'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
          </a>
        </div>
      </section>

      {/* 10. Final CTA Conversion Box: Revitalized Magnetic Centerpiece (Section 34.3 Compliant) */}
      <section ref={ctaRef} className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full">
        <div className="bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#92CC64]/10 rounded-full blur-[100px] pointer-events-none"
            aria-hidden="true"
          />

          {/* Corner Light Flares */}
          <div
            className="absolute -top-24 -right-24 w-72 h-72 bg-[#92CC64]/20 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#7DB950]/16 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Dotted Matrix Canvas Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.14]"
            style={{
              backgroundImage: `radial-gradient(#FAFAF8 0.75px, transparent 0.75px)`,
              backgroundSize: '28px 28px',
            }}
            aria-hidden="true"
          />

          <div className="max-w-2xl mx-auto relative z-10">
            {/* Minimalist Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{content.ctaBoxTag}</span>
            </div>

            {/* High Impact Clean Title */}
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 sm:mb-5 leading-[1.18] sm:leading-[1.14]">
              {isEn ? (
                <>
                  Ready to Unlock the{' '}
                  <span className="text-[#92CC64]">
                    Full Revenue Potential
                  </span>{' '}
                  of Your Website?
                </>
              ) : (
                <>
                  Prêt à Débloquer le{' '}
                  <span className="text-[#92CC64]">
                    Plein Potentiel Commercial
                  </span>{' '}
                  de Votre Site Web ?
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-[#C5C9C0] leading-relaxed mb-8 sm:mb-9 max-w-xl mx-auto px-2">
              {content.ctaBoxDesc}
            </p>

            {/* Conversion Button with Responsive Padding & Safe Mobile Wrapping */}
            <div className="w-full flex flex-col items-center">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                withShimmer={false}
                href={bookingPath}
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Book Free 30-Min Audit Strategy Call</span>
                    <span className="sm:hidden">Book Free 30-Min Call</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Réserver votre consultation d’audit (30 min offertes)</span>
                    <span className="sm:hidden">Réserver votre consultation (30 min)</span>
                  </>
                )}
              </Button>

              <div className="mt-3.5 sm:mt-4 px-2 w-full">
                <a
                  href={pricingPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pricingPath);
                  }}
                  className="inline-block text-xs text-[#92CC64] hover:text-white underline underline-offset-4 transition-colors cursor-pointer text-center max-w-full leading-relaxed"
                >
                  {isEn ? (
                    <>
                      <span className="hidden sm:inline">Or review our transparent pricing tiers (from $150)</span>
                      <span className="sm:hidden">View audit packages &amp; pricing (from $150)</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Ou consulter les forfaits et tarifs détaillés (dès 1 500 DH)</span>
                      <span className="sm:hidden">Consulter les forfaits et tarifs (dès 1 500&nbsp;DH)</span>
                    </>
                  )}
                </a>
              </div>
            </div>

            {/* 3 Executive Reassurance Guarantees: Responsive Stack on Mobile */}
            <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-xs text-white/75 pb-2 sm:pb-0">
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Direct Senior Strategy Collaboration' : 'Échange direct sans intermédiaire commercial'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Preliminary Search Console Scan' : 'Analyse préalable de vos données Google'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Actionable 48h Backlog' : 'Feuille de route priorisée sous 48h'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

