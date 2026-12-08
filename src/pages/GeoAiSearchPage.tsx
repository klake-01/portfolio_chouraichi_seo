/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Bot, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Code2, 
  ChevronDown,
  Layers,
  AlertCircle,
  FileText,
  Sparkles,
  Search,
  Cpu,
  Share2,
  Database,
  Network,
  Calculator
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { GeoAiHeroVisual } from '../components/GeoAiHeroVisual';

interface GeoAiSearchPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const GeoAiSearchPage: React.FC<GeoAiSearchPageProps> = ({
  lang,
  onNavigate,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isEn = lang === 'en';

  // Scroll Reveal triggers for choreographed entrance motion
  const { ref: statsRef, isVisible: statsVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: bottlenecksRef, isVisible: bottlenecksVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: deliverablesRef, isVisible: deliverablesVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: methodologyRef, isVisible: methodologyVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: pricingAnchorRef, isVisible: pricingAnchorVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: siblingsRef, isVisible: siblingsVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: faqRef, isVisible: faqVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollReveal<HTMLElement>({ threshold: 0.05, rootMargin: '40px 0px 0px 0px' });
  const bookingPath = isEn ? '/en/book-a-call/' : '/book-a-call/';
  const pricingPath = isEn ? '/en/pricing/' : '/pricing/';
  const technicalSeoPath = isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/';
  const keywordResearchPath = isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/';
  const parentSeoPath = isEn ? '/en/seo/' : '/seo/';

  const content = {
    h1: isEn 
      ? 'Make your brand the recommended authority in generative AI answers and search results.'
      : 'Référencement IA (GEO) au Maroc : Faites Citer Votre Marque par ChatGPT & Google IA',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I structure your digital footprint for large language models, encode authoritative entity schemas, and format direct answers to position your brand as the primary source cited by ChatGPT, Perplexity, and Google AI Overviews.'
      : 'Expert référencement IA (GEO) et ingénieur SEO au Maroc : nous structurons vos entités JSON-LD @graph, votre fichier llms.txt et vos réponses sourcées pour faire citer votre entreprise par ChatGPT, Perplexity et Google AI Overviews.',
    ctaPrimary: isEn ? 'Optimize My Brand for AI Search' : 'Optimiser ma marque pour l’IA',
    stats: [
      {
        num: '+310%',
        label: isEn ? 'AI Search Citation Inclusions' : 'Hausse des Citations Moteurs IA',
        desc: isEn ? 'Measured across client knowledge domains within 4 months of structured entity and direct answer rollout' : 'Constatée sur nos clients 4 mois après encodage des entités et optimisation des réponses directes',
        icon: <TrendingUp className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '100%',
        label: isEn ? 'Entity Knowledge Graph Integrity' : 'Conformité Graphe d’Entités Schema',
        desc: isEn ? 'Unambiguous SameAs, Organization, and Author disambiguation recognized by LLM web scrapers' : 'Désambiguïsation SameAs, Organization et Person validée par les robots d’indexation IA',
        icon: <ShieldCheck className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '94%',
        label: isEn ? 'Direct Answer Sourcing Share' : 'Taux de Recommandation Directe',
        desc: isEn ? 'Presence in primary generative summary nodes on strategic high-intent commercial prompts' : 'Présence au premier rang des synthèses génératives sur les requêtes commerciales stratégiques',
        icon: <Sparkles className="w-4 h-4 text-[#276A3C]" />
      }
    ],
    ctaBoxTag: isEn ? 'GENERATIVE SEARCH STRATEGY' : 'STRATÉGIE GEO & IA SUR MESURE',
    ctaBoxTitle: isEn
      ? 'Ready to Secure Your Brand Citations Across Generative AI Engines?'
      : 'Prêt à Devenir la Référence Citée par les Moteurs d’Intelligence Artificielle ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic consultation with Yassine CHOURAICHI. We will inspect your brand entity disambiguation, test your prompt visibility in ChatGPT and Perplexity, and engineer your Generative Engine Optimization roadmap.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI pour auditer la présence de votre marque dans les moteurs IA et concevoir votre plan d’action GEO.'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Services' : 'Services SEO', path: parentSeoPath },
    { label: isEn ? 'GEO & AI Search Optimization' : 'GEO & Référencement IA', path: isEn ? '/en/seo/geo-ai-search/' : '/seo/geo-recherche-ia/' },
  ];

  const bottlenecks = [
    {
      num: '01',
      title: isEn ? 'Complete Invisibility in Zero-Click AI Overviews' : 'Invisibilité Totale dans les Réponses Zéro Clic de l’IA',
      desc: isEn
        ? 'As users rely on synthesized AI summaries instead of clicking blue links, brands without concise informational formatting are completely bypassed by automated answer engines.'
        : 'Avec l’essor des synthèses génératives qui répondent directement aux internautes sans clic, les sites sans réponses directes structurées sont purement ignorés par les moteurs IA.',
      impact: isEn ? 'Drastic drop in organic click-through rates and brand discovery' : 'Chute du trafic organique traditionnel et perte de notoriété auprès des décideurs'
    },
    {
      num: '02',
      title: isEn ? 'Entity Ambiguity & Fragmented Knowledge Graph Signals' : 'Ambiguïté d’Entité et Signaux Dispersés dans le Knowledge Graph',
      desc: isEn
        ? 'Lacking structured SameAs references, Wikipedia linkages, and unambiguous Schema.org IDs causes large language models to confuse your brand with unrelated third parties.'
        : 'L’absence d’identifiants uniques Schema.org et de liens de désambiguïsation SameAs conduit les LLM à confondre votre entreprise ou à omettre sa légitimité sectorielle.',
      impact: isEn ? 'Omission from AI brand recommendations and vendor comparisons' : 'Absence des comparatifs fournisseurs générés automatiquement par ChatGPT et Gemini'
    },
    {
      num: '03',
      title: isEn ? 'Unstructured Prose That LLM Scrapers Cannot Parse' : 'Contenus Verbeux Inexploitables par les Robots de Synthèse',
      desc: isEn
        ? 'Long-winded narrative articles without clear definition tables, statistical callouts, or bulleted executive summaries prevent AI crawlers from extracting factual source claims.'
        : 'Des textes rédigés sous forme de longs récits sans tableaux de données, synthèses chiffrées ni définitions concrètes empêchent les robots IA d’extraire vos preuves.',
      impact: isEn ? 'Competitors with inferior authority get cited as primary sources' : 'Des concurrents techniquement moins qualifiés sont cités à votre place comme sources'
    },
    {
      num: '04',
      title: isEn ? 'Bot Crawl Blocking via Misconfigured Security Rules' : 'Blocage Involontaire des Robots d’Exploration IA',
      desc: isEn
        ? 'Aggressive WAF rules, CDN firewalls, or outdated robots.txt directives accidentally block GPTBot, PerplexityBot, and Google-Extended, preventing indexing altogether.'
        : 'Des règles de pare-feu WAF trop strictes ou un fichier robots.txt mal configuré bloquent par inadvertance GPTBot et PerplexityBot, vous privant de toute citation.',
      impact: isEn ? 'Permanent exclusion from generative engine training and real-time retrieval' : 'Exclusion totale des index de recherche en temps réel des modèles de langage'
    }
  ];

  const geoPillars = [
    {
      title: isEn ? 'Entity Disambiguation & Semantic Knowledge Graph' : 'Désambiguïsation d’Entités & Balisage Knowledge Graph',
      desc: isEn
        ? 'Encoding mathematically unambiguous Schema.org JSON-LD architectures linking your company, executives, and verified publications to authoritative public knowledge bases.'
        : 'Déploiement d’architectures Schema.org JSON-LD de haute précision reliant votre entreprise, vos experts et vos publications aux bases de connaissances officielles de référence.',
      deliverables: isEn
        ? ['Multi-tiered Organization and Person Schema graph', 'SameAs reconciliation across Wikidata and official registries', 'Entity topical authority mapping matrix', 'Canonical knowledge base footprint verification']
        : ['Graphe complet Schema.org Organization et Person', 'Réconciliation SameAs vers Wikidata et registres officiels', 'Matrice d’autorité thématique de l’entité', 'Audit de présence dans les bases de connaissances publiques']
    },
    {
      title: isEn ? 'Direct Answer Formatting & Quotability Engineering' : 'Formatage pour Réponses Directes & Citabilité IA',
      desc: isEn
        ? 'Structuring page content with clear TL;DR summaries, factual tables, definition snippets, and statistically backed claims that LLM retrieval engines easily extract as citations.'
        : 'Structuration méthodique de vos contenus en synthèses percutantes, tableaux comparatifs et définitions factuelles conçus pour être extraits mot pour mot par les moteurs IA.',
      deliverables: isEn
        ? ['Direct answer snippet formatting blueprints', 'Statistical data table extraction guides', 'Definitional heading structure templates', 'Competitor citation frequency gap analysis']
        : ['Guides de formatage des encadrés de réponse directe', 'Modèles de tableaux de données extractibles', 'Structures Hn calibrées pour les synthèses IA', 'Analyse comparative des parts de citation concurrentielles']
    },
    {
      title: isEn ? 'Digital PR & High-Authority Source Seeding' : 'Digital PR & Ensemencement de Sources de Confiance',
      desc: isEn
        ? 'Positioning your brand and expert insights in the trusted third-party repositories, academic papers, and industry portals that LLMs use as ground truth data sources.'
        : 'Diffusion de votre expertise et mentions de marque au sein des plateformes sectorielles, médias de référence et registres de confiance prioritaires pour les algorithmes d’IA.',
      deliverables: isEn
        ? ['LLM ground-truth publication target roadmap', 'Industry benchmark authority seeding plan', 'Co-occurrence brand mention outreach matrix', 'Corpus inclusion and sentiment audit report']
        : ['Feuille de route des médias de référence sources', 'Plan d’acquisition de cooccurrences de marque', 'Matrice de mentions expertes dans les corpus tiers', 'Rapport de tonalité et sentiment perçu par les LLM']
    },
    {
      title: isEn ? 'AI Crawler Governance & Real-Time Prompt Tracking' : 'Gouvernance des Robots IA & Suivi des Requêtes Génératives',
      desc: isEn
        ? 'Optimizing robots.txt and HTTP headers for GPTBot, PerplexityBot, and Google-Extended, combined with automated monitoring of brand mentions across prompt journeys.'
        : 'Ajustement précis des autorisations robots.txt et en-têtes HTTP pour les robots IA, couplé à une surveillance continue des citations de marque générées par les prompts.',
      deliverables: isEn
        ? ['Robots.txt and edge WAF crawl policy blueprint', 'Monthly ChatGPT and Perplexity brand citation audit', 'Prompt journey sentiment and positioning tracking', 'AI Overviews inclusion and click attribution dashboard']
        : ['Configuration sur mesure du robots.txt et pare-feu CDN', 'Audit mensuel des citations ChatGPT et Perplexity', 'Tableau de bord de suivi du sentiment des prompts', 'Mesure des impressions dans Google AI Overviews']
    }
  ];

  const processSteps = [
    {
      num: '01',
      title: isEn ? 'Entity & Prompt Footprint Diagnostic' : 'Diagnostic d’Entité & Test des Prompts IA',
      desc: isEn
        ? 'Granular audit of how ChatGPT, Perplexity, and Google AI Overviews currently perceive, categorize, and describe your brand versus top competitors.'
        : 'Analyse méthodique de la perception actuelle de votre marque par ChatGPT, Perplexity et Google AI Overviews face à vos concurrents les plus cités.'
    },
    {
      num: '02',
      title: isEn ? 'Knowledge Graph Encoding & Schema Architecture' : 'Encodage Knowledge Graph & Structuration Schema',
      desc: isEn
        ? 'Deploying interconnected JSON-LD schemas that clearly establish your company as a verified entity with undisputed authority in your niche.'
        : 'Intégration directe de données structurées JSON-LD interconnectées définissant votre marque comme l’autorité référente de votre secteur d’activité.'
    },
    {
      num: '03',
      title: isEn ? 'Quotability Structuring & Content Adaptation' : 'Formatage des Contenus & Citabilité Optimale',
      desc: isEn
        ? 'Restructuring high-value service pages with concise answer frameworks, data summaries, and factual evidence engineered for instant retrieval.'
        : 'Restructuration de vos pages piliers avec des formats de réponses directes et des données chiffrées conçues pour être immédiatement sourcées.'
    },
    {
      num: '04',
      title: isEn ? 'Continuous Monitoring & AI Share of Voice' : 'Supervision des Citations & Part de Voix IA',
      desc: isEn
        ? 'Ongoing prompt tracking, algorithmic adaptation, and continuous source seeding to expand your market dominance as search evolves into AI conversations.'
        : 'Suivi permanent des réponses générées, adaptation aux mises à jour des modèles et renforcement de votre part de voix dans les moteurs conversationnels.'
    }
  ];

  const faqs = [
    {
      q: isEn 
        ? 'What is Generative Engine Optimization (GEO) and how does it differ from traditional SEO?'
        : 'Qu’est-ce que le GEO (Generative Engine Optimization) et en quoi diffère-t-il du SEO classique ?',
      a: isEn
        ? 'Traditional SEO focuses on ranking web pages in organic search results to earn clicks on blue links. Generative Engine Optimization (GEO) focuses on ensuring your brand, products, and expert insights are directly synthesized, cited, and recommended inside the conversational answers generated by AI engines like ChatGPT, Perplexity, Google AI Overviews, and Gemini. GEO emphasizes entity verification, unambiguous Schema markup, and concise quotable data.'
        : 'Le SEO classique vise à positionner des pages dans les 10 liens bleus de Google pour attirer des clics. Le GEO (Generative Engine Optimization) vise à faire recommander, citer et sourcer votre marque directement à l’intérieur des réponses synthétisées par les intelligences artificielles comme ChatGPT, Perplexity et Google AI Overviews. Le GEO repose sur l’autorité d’entité, les données structurées et la citabilité factuelle de vos contenus.'
    },
    {
      q: isEn
        ? 'How do engines like ChatGPT Search and Perplexity choose their sources?'
        : 'Comment ChatGPT Search et Perplexity sélectionnent-ils leurs sources d’information ?',
      a: isEn
        ? 'AI search engines evaluate authoritative seed sources, structured entity graphs, factual consensus across the web, and direct answer readability. Pages with clear tabular data, unambiguous Schema.org annotations, fast rendering, and verifiable E-E-A-T credentials have an overwhelmingly higher probability of being extracted and cited as the authoritative source footnote.'
        : 'Les moteurs de recherche IA évaluent la clarté des entités, la cohérence des faits vérifiables sur le web, la lisibilité des réponses directes et le niveau d’expertise (critères E-E-A-T). Les sites disposant d’un balisage Schema.org rigoureux, de tableaux comparatifs clairs et d’une notoriété technique reconnue sont systématiquement privilégiés pour alimenter les notes de bas de page et synthèses générées.'
    },
    {
      q: isEn
        ? 'Will optimizing for AI engines hurt our traditional Google rankings?'
        : 'L’optimisation pour l’IA risque-t-elle de pénaliser notre référencement Google classique ?',
      a: isEn
        ? 'On the contrary, GEO and technical SEO reinforce each other. The core principles of Generative Engine Optimization: structured entity data, high information density, direct answers, and fast mobile performance: are precisely what Google’s modern algorithms (Helpful Content and AI Overviews) reward most in organic search.'
        : 'Bien au contraire, le GEO et le SEO technique se renforcent mutuellement. Les exigences du référencement pour l’IA (données hautement structurées, densité informative, réponses directes sans remplissage et vitesse de chargement exemplaire) sont exactement les critères valorisés par les systèmes Helpful Content et AI Overviews de Google.'
    },
    {
      q: isEn
        ? 'Should we allow AI bots like GPTBot and PerplexityBot in our robots.txt?'
        : 'Faut-il autoriser les robots d’exploration comme GPTBot et PerplexityBot dans le robots.txt ?',
      a: isEn
        ? 'Yes, absolutely. If you block GPTBot or PerplexityBot, AI models cannot access or retrieve your latest information during live search queries. When users ask questions like "Who is the top SEO consultant in Morocco?", the AI will only recommend competitors whose sites it can read and verify in real time.'
        : 'Oui, sans aucune hésitation. Si vous bloquez GPTBot ou PerplexityBot, ces intelligences artificielles ne peuvent pas explorer vos contenus lors des requêtes en direct. Lorsqu’un décideur demande à ChatGPT « Quel est le meilleur consultant SEO technique ? », le moteur recommandera uniquement les acteurs dont il peut lire et vérifier les données en temps réel.'
    },
    {
      q: isEn
        ? 'How do you measure ROI from AI search engine visibility?'
        : 'Comment mesurer concrètement le retour sur investissement de la visibilité sur les moteurs IA ?',
      a: isEn
        ? 'We measure ROI through multi-touch attribution: direct referral traffic originating from ChatGPT Search and Perplexity in analytics, brand query search volume spikes in Google Search Console, and automated monthly prompt sentiment audits measuring brand recommendation percentage across strategic commercial buyer queries.'
        : 'Nous mesurons le R.O.I. via plusieurs indicateurs tangibles : le volume de trafic référent direct provenant de ChatGPT et Perplexity dans vos analytics, l’augmentation des requêtes de marque dans Google Search Console et des audits mensuels automatisés mesurant le taux de recommandation de votre entreprise sur vos requêtes commerciales cibles.'
    },
    {
      q: isEn
        ? 'What is the investment required for a Generative Engine Optimization project?'
        : 'Quels sont les tarifs pour une prestation d’optimisation pour les moteurs IA (GEO) ?',
      a: isEn
        ? 'Our GEO and AI search optimization engagements start from 1 500 DH (approx 140€ / $150) for initial entity diagnostic, robots.txt configuration, and citation footprint auditing. Comprehensive knowledge graph architecture, direct answer formatting, and ongoing AI prompt monitoring are tailored to your industry scale.'
        : 'Nos prestations de GEO et d’optimisation pour moteurs IA débutent dès 1 500 DH (environ 140€ / $150) pour le diagnostic d’entité, l’ajustement des directives de crawl et l’audit des citations initiales. Les accompagnements complets d’ingénierie sémantique et de supervision des prompts sont dimensionnés selon votre catalogue et vos objectifs d’affaires.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#171916] selection:bg-[#EBF6E4] selection:text-[#276A3C]">
      {/* 1. Breadcrumbs Section with clean header gap */}
      <nav aria-label="Fil d’Ariane" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3">
        <ol className="flex items-center flex-wrap gap-2 text-xs sm:text-sm text-[#525650]">
          {breadcrumbs.map((crumb, idx) => (
            <li key={idx} className="flex items-center gap-2">
              {idx > 0 && <span className="text-[#5F635B]">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-[#171916]">{crumb.label}</span>
              ) : (
                <a
                  href={crumb.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(crumb.path);
                  }}
                  className="hover:text-[#276A3C] transition-colors cursor-pointer"
                >
                  {crumb.label}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-3 pb-12 sm:pt-4 sm:pb-16 lg:pt-6 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Hero category badge permanently eradicated */}

              {/* Dynamic H1 */}
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#171916] leading-[1.15] mb-6">
                {isEn ? (
                  <>
                    Make your brand the{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      recommended authority
                    </span>{' '}
                    in{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">generative AI answers.</span>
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
                    </span>{' '}
                    and search results.
                  </>
                ) : (
                  <>
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Référencement IA (GEO)
                    </span>{' '}
                    au Maroc : Faites Citer Votre Marque par{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">ChatGPT &amp; Google IA.</span>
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

              {/* Descriptive Subtitle */}
              <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-8 max-w-2xl font-normal">
                {content.heroSubtitle}
              </p>

              {/* Action Buttons: Responsive flex-wrap with shrink-0 and ZERO decorative icons (Section 34.5 Compliant) */}
              <div className="w-full flex flex-wrap items-center gap-3 sm:gap-4 mb-10">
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
                  {isEn ? 'Explore AI Search Pricing' : 'Consulter les tarifs référencement IA'}
                </Button>
              </div>

              {/* 3 Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-6 border-t border-[#E8EAE5]">
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Entity Authority' : 'Autorité d’Entité'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Unambiguous Schema.org IDs' : 'Balisage JSON-LD SameAs'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Direct Answers' : 'Réponses Directes'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Extractable LLM summaries' : 'Synthèses sourcées mot pour mot'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'AI Crawler Ready' : 'Crawl IA Débloqué'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'GPTBot & Perplexity friendly' : 'Accès temps réel GPTBot'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Column: Dual-Layer 3D Tilt Visualizer */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <GeoAiHeroVisual lang={lang} />
            </div>

          </div>
        </div>
      </section>

      {/* 3. Proof Statistics Section */}
      <div ref={statsRef} className="py-12 bg-white border-y border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.stats.map((stat, i) => (
              <div 
                key={i} 
                style={{ transitionDelay: `${i * 80}ms` }}
                className={`flex flex-col p-6 rounded-2xl bg-[#F8F9F6] border border-[#E8EAE5] transition-all duration-300 hover:border-[#92CC64] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(39,106,60,0.08)] group ${
                  statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center">
                    {stat.icon}
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#276A3C] uppercase tracking-wider">
                    {isEn ? 'Metric 0' : 'Indicateur 0'}{i + 1}
                  </span>
                </div>
                <div className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#171916] mb-2">
                  {stat.num}
                </div>
                <div className="font-semibold text-base text-[#171916] mb-1">
                  {stat.label}
                </div>
                <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                  {stat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Common Bottlenecks Exposed (01 to 04) */}
      <section ref={bottlenecksRef} className="py-16 sm:py-20 lg:py-24 bg-[#FDFCFB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`max-w-3xl mb-12 sm:mb-16 transition-all duration-700 ease-out ${bottlenecksVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <AlertCircle className="w-3.5 h-3.5" />
              {isEn ? 'AI SEARCH PITFALLS' : 'PIÈGES DES MOTEURS IA'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight leading-tight">
              {isEn 
                ? 'Why traditional SEO leaves established brands invisible in AI conversations'
                : 'Pourquoi le SEO classique rend vos marques invisibles dans les réponses IA'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'Generative engines do not scan for keyword density. Without explicit entity disambiguation and quotable structure, your authority is entirely bypassed.'
                : 'Les modèles de langage ne fonctionnent pas par simple densité de mots clés. Sans désambiguïsation d’entité ni structure citale, votre marque reste invisible.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {bottlenecks.map((item, idx) => (
              <div 
                key={idx}
                className="relative p-6 sm:p-8 rounded-2xl bg-white border border-[#E8EAE5] shadow-sm hover:border-[#92CC64] hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono font-bold text-lg text-[#276A3C] bg-[#EBF6E4] px-3 py-1 rounded-lg">
                    {item.num}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5F635B]">
                    {isEn ? 'Generative Risk' : 'Point Critique'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#171916] mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-4">
                  {item.desc}
                </p>
                <div className="pt-4 border-t border-[#F0F2ED] flex items-center gap-2 text-xs font-medium text-[#276A3C]">
                  <span className="font-bold">{isEn ? 'Direct impact:' : 'Impact direct :'}</span>
                  <span className="text-[#525650]">{item.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Four Core GEO & AI Search Pillars */}
      <section ref={deliverablesRef} className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <Layers className="w-3.5 h-3.5" />
              {isEn ? 'STRATEGIC FOUNDATIONS' : 'PILIERS MÉTHODOLOGIQUES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight">
              {isEn 
                ? 'An engineering framework engineered for generative search engine dominance'
                : 'Une méthodologie d’ingénierie conçue pour dominer les réponses des moteurs IA'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'We combine mathematical entity schemas, direct answer structural formatting, high-trust source seeding, and real-time bot crawl governance.'
                : 'Nous associons le balisage d’entités haute précision, le formatage des réponses directes, l’ensemencement de sources de confiance et la gouvernance des robots IA.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {geoPillars.map((pillar, i) => (
              <div 
                key={i}
                className="p-8 rounded-2xl bg-[#F8F9F6] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6">
                    {i === 0 && <Database className="w-6 h-6" />}
                    {i === 1 && <FileText className="w-6 h-6" />}
                    {i === 2 && <Share2 className="w-6 h-6" />}
                    {i === 3 && <Cpu className="w-6 h-6" />}
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#171916] mb-3">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#525650] leading-relaxed mb-6">
                    {pillar.desc}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#E8EAE5]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#276A3C] mb-3">
                    {isEn ? 'Core Deliverables:' : 'Livrables Concrets :'}
                  </h4>
                  <ul className="space-y-2">
                    {pillar.deliverables.map((item, dIdx) => (
                      <li key={dIdx} className="flex items-center gap-2 text-xs sm:text-sm text-[#171916]">
                        <CheckCircle2 className="w-4 h-4 text-[#3F7A1F] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Four-Phase Obsidian Stepper Architecture */}
      <section id="methodologie" ref={methodologyRef} className="py-16 sm:py-20 lg:py-24 bg-[#171916] text-white relative overflow-hidden">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#92CC64_1px,transparent_1px)] [background-size:24px_24px]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-16 sm:mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#A9DC80] text-xs font-bold uppercase tracking-wider mb-4">
              <Zap className="w-3.5 h-3.5" />
              {isEn ? 'FOUR STAGE METHODOLOGY' : 'MÉTHODOLOGIE EN 4 ÉTAPES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white">
              {isEn 
                ? 'From entity knowledge graph mapping to dominant conversational AI citations'
                : 'Du diagnostic d’entité à la conquête des citations dans les moteurs d’IA'}
            </h2>
            <p className="text-[#A5A8A0] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'A methodical 4-stage operational process that eliminates entity ambiguity and accelerates verified generative recommendations.'
                : 'Un accompagnement structuré en 4 phases pour éliminer toute ambiguïté d’entité et imposer votre marque comme la réponse de référence.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {processSteps.map((step, idx) => (
              <div 
                key={idx}
                style={{ transitionDelay: `${idx * 90}ms` }}
                className={`relative p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-[#92CC64]/60 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 ${
                  methodologyVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono font-bold text-2xl text-[#92CC64] group-hover:scale-110 transition-transform">
                      {step.num}
                    </span>
                    <span className="text-[10px] font-semibold tracking-wider text-white/50 uppercase">
                      {isEn ? 'Phase 0' : 'Étape 0'}{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#C4C7BF] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Structured Interactive FAQs Section */}
      <section ref={faqRef} className="py-16 sm:py-20 lg:py-24 bg-[#FDFCFB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              {isEn ? 'FREQUENT QUESTIONS' : 'QUESTIONS FRÉQUENTES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight">
              {isEn 
                ? 'Everything you need to know about our GEO and AI search optimization'
                : 'Tout ce que vous devez savoir sur le GEO et le référencement pour l’IA'}
            </h2>
            <p className="text-[#525650] text-base mt-3">
              {isEn
                ? 'Clear answers regarding generative engine optimization, entity graphs, robots.txt bot rules, and ROI.'
                : 'Des réponses concrètes sur l’optimisation GEO, les schémas d’entités, les robots d’IA et la mesure du R.O.I.'}
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div 
                  key={index}
                  className="rounded-2xl border border-[#E8EAE5] bg-white overflow-hidden transition-all duration-200"
                >
                  <button type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full text-left p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8F9F6] transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display font-bold text-base sm:text-lg text-[#171916]">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-[#276A3C] transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                    <div hidden={!isOpen} className="px-6 pb-6 pt-2 text-sm sm:text-base text-[#525650] leading-relaxed border-t border-[#F0F2ED]">
                      {faq.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. AI Search Investment Transparency Anchor (Enhanced Light UI / UX & Magnetic Animations) */}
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
                    {isEn ? 'AI Search Investment & Rates' : 'Investissement & Tarification Moteurs IA'}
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
                {isEn ? 'Position Your Brand in Generative Engines Starting from 1,500 DH' : 'Propulsez Votre Marque dans les Moteurs IA dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From initial entity disambiguation and crawler configuration to full generative direct answer engineering, discover our transparent{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      AI search pricing
                    </a>{' '}
                    or simulate your investment tailored to your industry scale.
                  </>
                ) : (
                  <>
                    Du diagnostic initial d’entité et du calibrage du robots.txt au déploiement complet de réponses directes citées par ChatGPT et Perplexity, découvrez nos{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs du référencement IA
                    </a>{' '}
                    ou estimez votre budget adapté à votre domaine d’activité.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? '100% verified entity schema' : 'Conformité Schema.org 100%'}</span>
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

      {/* 9. Sibling Links Section (Keyword Research and Technical SEO) */}
      <section ref={siblingsRef} className="py-16 sm:py-20 bg-[#FDFCFB] border-t border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`max-w-3xl mx-auto text-center mb-12 transition-all duration-700 ease-out ${siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight">
              {isEn ? 'Complementary SEO Engineering Services' : 'Services SEO Complémentaires'}
            </h2>
            <p className="text-[#525650] text-sm sm:text-base mt-2">
              {isEn 
                ? 'Explore our specialized services to build an unshakeable digital acquisition foundation.'
                : 'Explorez nos prestations spécialisées pour bâtir une présence organique complète.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Sibling Card 1: Keyword Research & Semantic Content */}
            <a
              href={keywordResearchPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(keywordResearchPath);
              }}
              style={{ transitionDelay: '0ms' }}
              className={`group p-8 rounded-3xl bg-white border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:border-[#92CC64] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" aria-hidden="true" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6 group-hover:scale-105 transition-transform">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#171916] mb-3 group-hover:text-[#276A3C] transition-colors">
                  {isEn ? 'Keyword Intent & Content SEO' : 'Mots Clés & Contenu SEO'}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-6">
                  {isEn
                    ? 'Search intent mapping, interconnected topic clusters, and semantic cocoon architecture designed for ready buyers.'
                    : 'Cartographie des intentions d’achat réelles, architecture en cocons sémantiques hermétiques et domination d’autorité.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover Keyword Research' : 'Découvrir Mots Clés & Contenu'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </a>

            {/* Sibling Card 2: Technical SEO */}
            <a
              href={technicalSeoPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(technicalSeoPath);
              }}
              style={{ transitionDelay: '100ms' }}
              className={`group p-8 rounded-3xl bg-white border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:border-[#92CC64] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" aria-hidden="true" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6 group-hover:scale-105 transition-transform">
                  <Code2 className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#171916] mb-3 group-hover:text-[#276A3C] transition-colors">
                  {isEn ? 'Technical SEO & Core Web Vitals' : 'SEO Technique & Core Web Vitals'}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-6">
                  {isEn
                    ? 'Deep technical optimizations in code: JavaScript hydration, crawl budget conservation, and sub-second page delivery worldwide.'
                    : 'Intervention directe dans le code source pour éliminer les erreurs de rendu JS, optimiser le crawl et garantir un LCP sous la seconde.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover Technical SEO' : 'Découvrir le SEO Technique'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 9.5 FR GEO SERP Blueprint: GEO vs SEO vs AEO, Technical llms.txt Blueprint & Visible FAQ */}
      {!isEn && (
        <>
          <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  COMPRENDRE LE RÉFÉRENCEMENT IA 2026
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  GEO vs. SEO vs. AEO : Quelles Différences et Synergies en 2026 ?
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Au Maroc, vos prospects B2B et B2C interrogent désormais autant ChatGPT, Perplexity et Gemini que Google.ma. Voici comment articuler SEO, AEO et GEO pour dominer chaque point de contact.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Discipline</th>
                      <th className="px-5 py-4 font-bold">Moteurs Cibles</th>
                      <th className="px-5 py-4 font-bold">Signal Dominant</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Impact Commercial</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">SEO Traditionnel</td>
                      <td className="px-5 py-4">Google.ma, Bing (liens organiques)</td>
                      <td className="px-5 py-4">Crawl, Core Web Vitals, mots-clés, backlinks</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Trafic organique continu &amp; demandes de devis</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">AEO (Answer Engine)</td>
                      <td className="px-5 py-4">Featured Snippets, PAA, recherche vocale</td>
                      <td className="px-5 py-4">Réponses concises Q&amp;R + Schema FAQPage</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Capture immédiate en Position Zéro</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">GEO (Generative Engine)</td>
                      <td className="px-5 py-4">ChatGPT Search, Perplexity, Google AI Overviews</td>
                      <td className="px-5 py-4">Graphe d’entités @id, llms.txt, preuves chiffrées &amp; citations tierces</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Recommandation directe de votre marque à forte intention</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-20 max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-10">
              <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                BLUEPRINT TECHNIQUE CITABILITÉ IA
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                Le Blueprint Technique de la Citabilité IA : llms.txt, robots.txt &amp; Entités JSON-LD
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Être recommandé par un LLM n’est pas le fruit du hasard : c’est une architecture technique précise qui rend vos preuves, vos tarifs et vos expertises immédiatement vérifiables par les crawlers IA.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: '1. Directives robots.txt pour Crawlers IA',
                  desc: 'Audit et autorisation maîtrisée des agents GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot et Google-Extended tout en protégeant vos zones privées ou back-office.',
                },
                {
                  title: '2. Déploiement d’un Fichier /llms.txt Structuré',
                  desc: 'Création d’un index Markdown clair à la racine de votre domaine listant vos pages piliers, tarifs en DH, études de cas et coordonnées vérifiées pour guider les modèles génératifs.',
                },
                {
                  title: '3. Graphe d’Entités Schema.org @graph & sameAs',
                  desc: 'Interconnexion rigoureuse entre Organization, Person, Service, Offer et FAQPage reliés à vos profils LinkedIn, GitHub et Google Business Profile pour supprimer toute ambiguïté de marque.',
                },
                {
                  title: '4. Blocs de Preuves Extractibles & Tableaux Chiffrés',
                  desc: 'Structuration de vos pages en synthèses factuelles, tableaux comparatifs et réponses directes que ChatGPT et Google AI Overviews peuvent citer mot pour mot avec lien source.',
                },
              ].map((card, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)]"
                >
                  <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="py-16 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-4xl mx-auto px-6 sm:px-8">
              <div className="mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  MESURE &amp; QUESTIONS FRÉQUENTES GEO
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Comment Mesurer Votre Visibilité dans les Moteurs IA au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Nous suivons chaque mois votre part de citations sur vos prompts commerciaux clés dans ChatGPT, Perplexity et Google AI Overviews, en complément de votre{' '}
                  <a
                    href="/seo/audit-seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/audit-seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    audit SEO complet
                  </a>
                  , de notre{' '}
                  <a
                    href="/seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    stratégie SEO Maroc
                  </a>{' '}
                  et de nos{' '}
                  <a
                    href="/seo/tarifs-consultant-seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/tarifs-consultant-seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    tarifs d’accompagnement en DH
                  </a>
                  .
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    q: 'Quelle est la différence entre le SEO classique et le référencement IA (GEO) ?',
                    a: 'Le SEO classique optimise vos pages pour apparaître dans les 10 liens bleus de Google. Le GEO (Generative Engine Optimization) structure vos entités, preuves chiffrées et balises JSON-LD pour que ChatGPT, Perplexity et Google AI Overviews citent et recommandent directement votre marque.',
                  },
                  {
                    q: 'À quoi sert le fichier llms.txt pour la visibilité dans les moteurs IA ?',
                    a: 'Le fichier /llms.txt fournit aux robots d’IA un index clair et hiérarchisé de vos pages stratégiques, tarifs et expertises, réduisant les hallucinations et augmentant la précision des citations générées.',
                  },
                  {
                    q: 'Combien de temps faut-il pour être cité par ChatGPT et Google AI Overviews au Maroc ?',
                    a: 'Les moteurs connectés au web en temps réel (Perplexity, ChatGPT Search, Google AI Overviews) reflètent les optimisations techniques, schémas @graph et réponses structurées généralement entre 4 et 10 semaines.',
                  },
                  {
                    q: 'Faut-il abandonner le SEO traditionnel au profit du GEO ?',
                    a: 'Non. Le GEO s’appuie directement sur un socle SEO technique irréprochable (indexation, vitesse, autorité thématique). Les deux disciplines se renforcent mutuellement pour capter à la fois les clics Google et les recommandations IA.',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-6"
                  >
                    <h3 className="text-base font-bold text-[#171916] mb-2">{item.q}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* 10. Unified Obsidian Final CTA Section (Section 34.3 & Zero Orphan Punctuation Compliant) */}
      <section ref={ctaRef} className="py-20 sm:py-24 bg-[#171916] text-white relative overflow-hidden">
        {/* Subtle Ambient Radial Lighting Glows */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[120px] pointer-events-none"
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

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Minimalist Status Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64] animate-pulse" />
            <span>{content.ctaBoxTag}</span>
          </div>

          {/* High Impact Clean Title with Zero Orphan Question Marks */}
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 sm:mb-5 leading-[1.18] sm:leading-[1.14] text-balance">
            {isEn ? (
              <>
                Ready to Secure Your Brand Citations Across{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Generative AI Engines&nbsp;?</span>
              </>
            ) : (
              <>
                Prêt à Devenir la Référence Citée par les{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Moteurs d’Intelligence Artificielle&nbsp;?</span>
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
              className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)] hover:shadow-[0_8px_32px_rgba(146,204,100,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <span className="hidden sm:inline">
                {isEn ? 'Book Free 30-Min Strategy Call' : 'Réserver votre consultation stratégique (30 min offertes)'}
              </span>
              <span className="sm:hidden">
                {isEn ? 'Book Free 30-Min Call' : 'Réserver votre consultation (30 min)'}
              </span>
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
                    <span className="sm:hidden">Consulter les forfaits et tarifs (dès $150)</span>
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
              <span>{isEn ? 'Direct Senior Strategy Call' : 'Échange direct sans commercial'}</span>
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
              <span>{isEn ? 'Brand Entity & Citation Diagnostic' : 'Diagnostic préliminaire de vos citations IA'}</span>
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
              <span>{isEn ? 'Generative Optimization Roadmap' : 'Plan d’action opérationnel sous 48h'}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

