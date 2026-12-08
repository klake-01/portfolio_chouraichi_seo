/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Target, 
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
  BookOpen,
  Compass,
  BarChart3,
  Network,
  Calculator
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { KeywordResearchHeroVisual } from '../components/KeywordResearchHeroVisual';

interface KeywordResearchPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const KeywordResearchPage: React.FC<KeywordResearchPageProps> = ({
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
  const seoAuditPath = isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/';
  const parentSeoPath = isEn ? '/en/seo/' : '/seo/';

  const content = {
    h1: isEn 
      ? 'Keyword Site Analysis & Search Intent Strategy : Map High-Converting Topic Clusters'
      : 'Recherche de Mots-Clés SEO & Stratégie de Contenu : Captez les Intentions d’Achat',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior technical SEO consultant and web software engineer. I conduct manual keyword site analysis across your Google Search Console, live competitors, and commercial SERPs to eliminate URL cannibalization, map buyer intent, and build Page-1 topical authority silos.'
      : 'Étude sémantique et recherche de mots-clés SEO au Maroc par Yassine CHOURAICHI : classification par intention d’achat, matrice anti-cannibalisation (1 mot-clé = 1 URL), cocons sémantiques et briefs éditoriaux basés sur les SERP réelles.',
    ctaPrimary: isEn ? 'Target My High-Intent Queries' : 'Cibler mes requêtes prioritaires',
    stats: [
      {
        num: '+240%',
        label: isEn ? 'High-Intent Search Pipeline Growth' : 'Croissance du Trafic Transactionnel',
        desc: isEn ? 'Measured across client platforms 6 months after deploying dedicated commercial topic clusters' : 'Constatée sur nos clients 6 mois après structuration des cocons sémantiques ciblés',
        icon: <TrendingUp className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '100%',
        label: isEn ? 'Search Intent Keyword Alignment' : 'Conformité d’Intention de Recherche',
        desc: isEn ? 'Every target URL matched to explicit transactional, commercial, or informational user intent' : 'Chaque page indexée répond à une intention transactionnelle ou commerciale précise',
        icon: <ShieldCheck className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '3.8x',
        label: isEn ? 'Average Content Conversion Multiple' : 'Multiplicateur de Taux de Conversion',
        desc: isEn ? 'Higher inquiry conversion compared to generic, unfocused keyword volume stuffing' : 'Efficacité commerciale supérieure comparée au ciblage de mots clés génériques non qualifiés',
        icon: <Target className="w-4 h-4 text-[#276A3C]" />
      }
    ],
    ctaBoxTag: isEn ? 'SEARCH INTENT & TOPIC STRATEGY' : 'STRATÉGIE SÉMANTIQUE SUR MESURE',
    ctaBoxTitle: isEn
      ? 'Ready to Dominate Search Intent and Scale Organic Inbound Inquiries?'
      : 'Prêt à Dominer les Intentions de Recherche et Développer Vos Ventes ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic consultation with Yassine CHOURAICHI. We will analyze your current keyword footprint, identify untapped commercial search queries, and architect your semantic topic silos.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI pour auditer vos mots clés actuels et identifier les opportunités sémantiques les plus rentables.'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Services' : 'Services SEO', path: parentSeoPath },
    { label: isEn ? 'Keyword Site Analysis & Content SEO' : 'Mots Clés & Contenu SEO', path: isEn ? '/en/seo/keyword-research-content/' : '/seo/recherche-mots-cles-contenu/' },
  ];

  const bottlenecks = [
    {
      num: '01',
      title: isEn ? 'Obsession with Vanity Volume Over Commercial Intent' : 'Recherche de Volume Superfiel au Détriment de l’Intention d’Achat',
      desc: isEn
        ? 'Targeting broad keywords with massive search volume attracts passive information seekers who never convert into paying clients, wasting engineering and editorial resources.'
        : 'Cibler des termes génériques à fort volume attire un public de curieux sans intention d’achat réelle, gaspillant vos ressources de rédaction sans générer de chiffre d’affaires.',
      impact: isEn ? 'High impressions with zero inbound leads or commercial revenue' : 'Trafic gonflé artificiellement sans aucune demande de devis qualifiée'
    },
    {
      num: '02',
      title: isEn ? 'Internal Keyword Cannibalization Across Unstructured Pages' : 'Cannibalisation Sémantique Entre Pages Non Hiérarchisées',
      desc: isEn
        ? 'Publishing multiple articles around identical terms without strict siloing confuses Googlebot, causing URLs to fight each other and demote mutual rankings.'
        : 'Publier plusieurs articles ciblant les mêmes expressions sans cloisonnement strict perturbe Googlebot, qui divise la notoriété entre vos pages et fait chuter leurs positions.',
      impact: isEn ? 'Volatile search rankings and suppressed page authority' : 'Positions instables sur les SERPs et dispersion de l’autorité thématique'
    },
    {
      num: '03',
      title: isEn ? 'Superficial AI-Generated Content Lacking Real E-E-A-T Proof' : 'Contenus Générés par IA Creux et Dépourvus d’Expertise E-E-A-T',
      desc: isEn
        ? 'Mass-producing generic AI text without original research, developer proof, or authentic case evidence triggers algorithmic demotions from Google helpful content systems.'
        : 'Multiplier les articles générés automatiquement sans retours d’expérience ni preuves techniques déclenche les filtres de qualité et pénalise le domaine entier.',
      impact: isEn ? 'Algorithmic penalties and systemic indexation demotions' : 'Perte de confiance algorithmique et déclassement des pages piliers'
    },
    {
      num: '04',
      title: isEn ? 'Fragmented Internal Linking & Leaking PageRank Equity' : 'Maillage Interne Aléatoire et Déperdition du Jus de Lien',
      desc: isEn
        ? 'Articles linked haphazardly without hierarchical parent-child relationships fail to pass link equity to commercial offer pages, leaving revenue drivers stranded.'
        : 'Lier des pages sans logique hiérarchique ni cocons étanches empêche le jus de lien de descendre vers vos pages de vente, limitant leur visibilité commerciale.',
      impact: isEn ? 'Weak rankings for transactional pages and poor crawl efficiency' : 'Pages de services invisibles et gaspillage du crawl budget de Googlebot'
    }
  ];

  const keywordPillars = [
    {
      title: isEn ? 'Granular Search Intent Analysis & SERP Decoding' : 'Analyse Fine d’Intention de Recherche & Décodage SERP',
      desc: isEn
        ? 'Dissecting Google search engine results pages to determine exact user intent (transactional, commercial investigation, or informational) before writing a single word.'
        : 'Décryptage approfondi des résultats Google pour identifier l’intention dominante exacte de chaque requête avant d’entamer toute production de contenu.',
      deliverables: isEn
        ? ['Search intent classification matrix', 'Competitor SERP feature vulnerability map', 'Transactional keyword prioritization sheet', 'Search volume vs commercial value index']
        : ['Matrice de qualification des intentions d’achat', 'Cartographie concurrentielle des résultats enrichis', 'Grille de priorisation des requêtes transactionnelles', 'Indice rentabilité commerciale par rapport au volume']
    },
    {
      title: isEn ? 'Topical Cluster Architecture & Semantic Cocooning' : 'Architecture en Cocons Sémantiques & Maillage Étanche',
      desc: isEn
        ? 'Engineering hermetic topic clusters where pillar pages and supporting cluster articles cross-link methodically, transferring contextual authority directly to conversion goals.'
        : 'Conception de silos thématiques structurés où les pages mères et leurs articles satellites s’interconnectent rigoureusement pour concentrer le jus sémantique.',
      deliverables: isEn
        ? ['Full semantic cocoon hierarchy diagram', 'Hermetic internal linking rules and anchor plan', 'Parent, child, and sibling link matrix', 'Crawl budget optimization path blueprint']
        : ['Schéma complet de l’arborescence en cocons', 'Guide strict du maillage interne et ancres textuelles', 'Matrice relationnelle des pages piliers et satellites', 'Plan de circulation optimisé pour Googlebot']
    },
    {
      title: isEn ? 'Authoritative Editorial Briefs with Code-Level Schema' : 'Cahiers des Charges Rédactionnels & Balisage Sémantique',
      desc: isEn
        ? 'Comprehensive content briefs specifying exact Hn heading structures, secondary LSI keywords, E-E-A-T proof points, and corresponding Schema.org JSON-LD structured data.'
        : 'Briefs éditoriaux exhaustifs détaillant la structure des titres Hn, les variantes sémantiques LSI, les critères E-E-A-T et les schémas Schema.org correspondants.',
      deliverables: isEn
        ? ['Detailed semantic content specifications', 'H2 and H3 intent-driven heading templates', 'Primary and secondary entity vocabulary lists', 'Ready-to-deploy Article & FAQ Schema.org code']
        : ['Cahiers des charges de rédaction sémantique', 'Structures de titres Hn optimisées pour le clic', 'Listes de vocabulaire et cooccurrences obligatoires', 'Balisage JSON-LD Article et FAQPage clé en main']
    },
    {
      title: isEn ? 'Continuous Performance Tracking & Content Pruning' : 'Surveillance Search Console & Actualisation Stratégique',
      desc: isEn
        ? 'Monitoring impression queries in Google Search Console to detect rising keywords, refresh decaying content, and consolidate thin URLs before equity is lost.'
        : 'Suivi permanent des requêtes émergentes dans Google Search Console pour enrichir les contenus existants et fusionner les pages à faible valeur ajoutée.',
      deliverables: isEn
        ? ['GSC opportunity query diagnostic report', 'Content freshness and update schedule', 'Cannibalization detection protocol', 'Content decay and pruning recommendations']
        : ['Rapport des requêtes d’opportunité Search Console', 'Calendrier d’actualisation sémantique programmée', 'Protocole de détection de cannibalisation', 'Recommandations d’élagage des pages obsolètes']
    }
  ];

  const processSteps = [
    {
      num: '01',
      title: isEn ? 'Market Discovery & Commercial Audit' : 'Découverte Métier & Audit Commercial',
      desc: isEn
        ? 'Exhaustive audit of your high-margin offerings, buyer personas, and competitor search footprints across your priority geographic markets.'
        : 'Analyse approfondie de vos offres les plus rentables, de vos profils de clients idéaux et des stratégies sémantiques de vos concurrents directs.'
    },
    {
      num: '02',
      title: isEn ? 'Intent Mining & Semantic Clustermap' : 'Extraction d’Intentions & Cartographie Sémantique',
      desc: isEn
        ? 'Extracting thousands of commercial search queries, clustering them into tightly focused topical themes, and mapping them to conversion stages.'
        : 'Extraction et tri de centaines de requêtes selon l’intention d’achat réelle, regroupées en clusters thématiques cohérents et orientés conversion.'
    },
    {
      num: '03',
      title: isEn ? 'Silo Engineering & Internal Link Deployment' : 'Architecture en Silos & Maillage Opérationnel',
      desc: isEn
        ? 'Structuring the site hierarchy into hermetic silos, defining contextual linking rules, and providing technical briefs for editorial production.'
        : 'Modélisation des cocons sémantiques, définition des règles strictes de maillage interne et livraison des cahiers des charges pour vos rédacteurs.'
    },
    {
      num: '04',
      title: isEn ? 'Indexation Tracking & Compounding ROI' : 'Suivi des Positions & Mesure du R.O.I.',
      desc: isEn
        ? 'Continuous monitoring of Google Search Console impressions, click-through rates, ranking gains, and closed inquiries generated by each silo.'
        : 'Mesure continue de la visibilité sur Google, optimisation des taux de clic et suivi rigoureux des opportunités commerciales générées par chaque cluster.'
    }
  ];

  const faqs = [
    {
      q: isEn 
        ? 'What is the difference between search volume and search intent?'
        : 'Quelle est la différence entre volume de recherche et intention de recherche ?',
      a: isEn
        ? 'Search volume simply indicates how many times a word is typed into Google per month. Search intent reveals why the user is searching: whether they want quick free information or are actively preparing to purchase a solution. An intent-focused strategy targets high-margin commercial and transactional keywords with 200 monthly searches that deliver ready buyers, rather than generic 10,000-volume keywords that produce zero revenue.'
        : 'Le volume de recherche mesure la fréquence mensuelle d’une requête, alors que l’intention de recherche révèle l’objectif réel de l’internaute : cherche-t-il une définition gratuite ou s’apprête-t-il à acheter une prestation ? Une stratégie sémantique performante cible des requêtes transactionnelles et commerciales à volume modéré (200 recherches/mois) générant des clients immédiats, plutôt que des termes génériques à 10 000 recherches sans valeur d’affaires.'
    },
    {
      q: isEn
        ? 'What is a semantic cocoon (cocon sémantique) and why is it effective?'
        : 'Qu’est-ce qu’un cocon sémantique et pourquoi cette structure surpasse-t-elle les blogs classiques ?',
      a: isEn
        ? 'A semantic cocoon is an information architecture methodology developed to establish undeniable topical authority in Google’s eyes. Instead of publishing scattered articles, content is organized into tightly themed silos with hermetic internal linking. Pillar pages link downward to cluster articles, and cluster articles link back up to strengthen the mother page, passing maximum PageRank equity directly to your commercial conversion targets.'
        : 'Le cocon sémantique est une méthode d’architecture de l’information qui structure vos pages en silos thématiques étanches. Au lieu de publier des articles en vrac, une page mère commerciale est entourée de pages filles hautement qualifiées qui répondent aux questions connexes de vos prospects. Le maillage interne bilatéral et cloisonné transfère ainsi toute la force d’autorité directement vers votre page de vente.'
    },
    {
      q: isEn
        ? 'How do you prevent keyword cannibalization on my website?'
        : 'Comment éviter que mes pages ne se cannibalisent entre elles ?',
      a: isEn
        ? 'We establish a strict one-to-one keyword mapping matrix where each primary search intent is assigned to one specific canonical URL. When multiple pages address similar topics, we either consolidate them through 301 redirects, implement clear rel="canonical" signals, or restructure them into distinct parent-child levels with differentiated secondary entities.'
        : 'Nous créons une matrice d’attribution sémantique stricte où chaque intention de recherche majeure est confiée à une seule URL canonique dédiée. Si plusieurs pages existantes ciblent la même intention, nous les fusionnons par redirection 301 ou nous redéfinissons leur périmètre pour éliminer toute concurrence interne devant Googlebot.'
    },
    {
      q: isEn
        ? 'Do you write the articles or provide editorial briefs?'
        : 'Rédigez-vous les contenus ou fournissez-vous des briefs éditoriaux ?',
      a: isEn
        ? 'We deliver exhaustive editorial specifications and can either oversee end-to-end production with technical validation or partner directly with your internal marketing team. Every brief includes optimal word count, heading structures (H1, H2, H3), semantic entity vocabulary, questions to answer, internal linking directives, and Schema.org structured data templates.'
        : 'Nous fournissons des cahiers des charges éditoriaux ultra détaillés et pouvons assurer la production complète ou guider vos équipes internes. Chaque brief comprend le calibrage volumétrique, les plans de titres Hn orientés intention d’achat, les cooccurrences sémantiques obligatoires, les liens internes à insérer et le balisage Schema.org prêt à l’emploi.'
    },
    {
      q: isEn
        ? 'How does Google’s helpful content system affect keyword strategy?'
        : 'Quel est l’impact des mises à jour Google Helpful Content sur la stratégie de mots clés ?',
      a: isEn
        ? 'Google helpful content algorithms penalize websites that publish superficial, automated text created solely for search engine rankings. Modern keyword strategy must prioritize depth, verified hands-on expertise (E-E-A-T), original frameworks, and clear user satisfaction signals over repetitive keyword stuffing.'
        : 'Les algorithmes Helpful Content de Google déclassent massivement les sites publiant des contenus superficiels générés artificiellement pour tromper les robots. Notre approche privilégie la profondeur d’analyse, l’apport d’expertise pratique démontrable (critères E-E-A-T) et une valeur informative concrète pour l’utilisateur final.'
    },
    {
      q: isEn
        ? 'What is the investment required for a keyword research and topic mapping project?'
        : 'Quel est le budget nécessaire pour une recherche de mots clés et une stratégie de contenu ?',
      a: isEn
        ? 'Our keyword research and semantic architecture engagements start from 1 500 DH (approx 140€ / $150) for initial commercial intent scoping and cluster mapping. Comprehensive site-wide topical cocooning architectures and monthly content steering packages are tailored to your industry depth and catalog volume.'
        : 'Nos prestations d’étude de mots clés et d’architecture sémantique débutent dès 1 500 DH (environ 140€ / $150) pour le cadrage d’intention et la cartographie prioritaire. Les forfaits complets d’ingénierie en cocons sémantiques et d’accompagnement éditorial mensuel sont adaptés à la complexité de votre secteur d’activité.'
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
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      Keyword Site Analysis
                    </span>{' '}
                    &amp; Search Intent Strategy for{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Page-1 Growth.</span>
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
                      Recherche de Mots-Clés SEO
                    </span>{' '}
                    &amp; Stratégie de Contenu : Captez les{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Intentions d’Achat.</span>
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
                  {isEn ? 'Explore Pricing & Packages' : 'Consulter les tarifs et forfaits'}
                </Button>
              </div>

              {/* 3 Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-6 border-t border-[#E8EAE5]">
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Commercial Intent' : 'Intention Commerciale'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Focus on ready buyers' : 'Ciblage des acheteurs actifs'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Topical Cocooning' : 'Cocons Sémantiques'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Hermetic silo architecture' : 'Maillage interne étanche'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'E-E-A-T Quality' : 'Standards E-E-A-T'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Verified topical authority' : 'Autorité pérenne démontrée'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Column: Dual-Layer 3D Tilt Visualizer */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <KeywordResearchHeroVisual lang={lang} />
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
              {isEn ? 'SEMANTIC PITFALLS' : 'PIÈGES DU CONTENU SEO'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight leading-tight">
              {isEn 
                ? 'Why traditional keyword strategies fail to produce commercial revenue'
                : 'Pourquoi les stratégies de mots clés classiques échouent à générer des ventes'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'Chasing raw keyword search volumes without analyzing user intent produces vanity traffic that never converts into paying enterprise clients.'
                : 'Accumuler des mots clés génériques à fort volume produit un trafic d’illusion qui ne se traduit par aucune signature commerciale concrète.'}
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
                    {isEn ? 'Critical Vulnerability' : 'Point de Blocage'}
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

      {/* 5. Four Core Keyword Research Pillars */}
      <section ref={deliverablesRef} className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <Layers className="w-3.5 h-3.5" />
              {isEn ? 'STRATEGIC FOUNDATIONS' : 'PILIERS MÉTHODOLOGIQUES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight">
              {isEn 
                ? 'An engineering framework engineered for topical authority and buyer conversion'
                : 'Une méthodologie rigoureuse pour conquérir l’autorité thématique et convertir'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'We combine fine-grained search intent decoding, hermetic semantic silos, authoritative content briefs, and active Search Console monitoring.'
                : 'Nous associons le décodage d’intention de recherche, l’étanchéité des cocons sémantiques, des cahiers des charges éditoriaux précis et un suivi analytique continu.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {keywordPillars.map((pillar, i) => (
              <div 
                key={i}
                className="p-8 rounded-2xl bg-[#F8F9F6] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6">
                    {i === 0 && <Search className="w-6 h-6" />}
                    {i === 1 && <Network className="w-6 h-6" />}
                    {i === 2 && <FileText className="w-6 h-6" />}
                    {i === 3 && <BarChart3 className="w-6 h-6" />}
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
                ? 'From buyer intent mapping to compounding organic search revenue'
                : 'De la cartographie d’intention d’achat à la rentabilité organique pérenne'}
            </h2>
            <p className="text-[#A5A8A0] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'A methodical 4-stage operational process that eliminates keyword cannibalization and accelerates authoritative search rankings.'
                : 'Un accompagnement structuré en 4 phases pour neutraliser toute cannibalisation et positionner durablement vos pages de vente.'}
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

      {/* 6B. EN SERP Depth: Keyword Site Analysis Framework, Tool Export vs Manual Analysis & Deliverables */}
      {isEn && (
        <section className="py-16 sm:py-20 lg:py-24 bg-white border-y border-[#E8EAE5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
            {/* Block 1: Automated Keyword Tools vs. Manual Keyword Site Analysis */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <Search className="w-3.5 h-3.5" />
                  <span>KEYWORD SITE ANALYSIS BENCHMARK</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Automated Keyword Tool Exports vs. Manual Keyword Site Analysis
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Exporting 5,000 raw terms from Ahrefs or Semrush does not tell you which pages on your existing website are cannibalizing each other, which Page-2 queries can jump to Top 3 this month, or which commercial entities Google’s live SERPs require.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-[#F1F4EE] border-b border-[#E8EAE5]">
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Analysis Dimension</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Raw Keyword Tool Export</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/70">Manual Keyword Site Analysis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm bg-white">
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Live GSC Ownership Audit</td>
                      <td className="py-4 px-5 text-[#525650]">Third-party volume estimates only; blind to real impressions</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Full Google Search Console query-to-URL mapping isolating quick wins (Pos 4–30)</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Cannibalization Detection</td>
                      <td className="py-4 px-5 text-[#525650]">Misses multiple URLs competing for identical commercial queries</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Exact 1-to-1 primary keyword ownership ledger eliminating internal SERP overlap</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">SERP Entity &amp; Gap Scoring</td>
                      <td className="py-4 px-5 text-[#525650]">Static Keyword Difficulty (KD) score without content-gap context</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Top-10 competitor H2, entity, word-count, and schema extraction per target URL</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Revenue Prioritization</td>
                      <td className="py-4 px-5 text-[#525650]">Sorted by vanity search volume instead of buyer intent</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Tiered P0/P1/P2 roadmap linking commercial pages, clusters, and internal anchors</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Block 2: What Our Site-Wide Keyword Analysis Covers (5-Step Protocol) */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <Network className="w-3.5 h-3.5" />
                  <span>5-STEP SITE KEYWORD AUDIT</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Inside Our 5-Step Keyword Site Analysis &amp; Topical Mapping Process
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Every keyword site analysis combines live Search Console telemetry with competitor SERP reverse-engineering so every page on your domain has one unambiguous ranking job:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    step: '01',
                    title: 'Full URL Inventory & Live GSC Extraction',
                    desc: 'We crawl every indexable URL and join it with live Google Search Console query, impression, and average-position data to see what Google already trusts your site to rank for.'
                  },
                  {
                    step: '02',
                    title: 'Cannibalization & Intent Mismatch Isolation',
                    desc: 'We flag every query where Google ranks the wrong URL (e.g., a blog hub instead of a service page) and design clean title, H1, and internal-link realignments.'
                  },
                  {
                    step: '03',
                    title: 'Competitor Keyword Gap & SERP Reverse-Engineering',
                    desc: 'We dissect Top-10 SERP winners for your priority money terms to uncover missing subtopics, comparison tables, FAQ entities, and Schema.org structured data.'
                  },
                  {
                    step: '04',
                    title: '1-to-1 Keyword Ownership & Silo Architecture',
                    desc: 'Each commercial landing page and supporting cluster receives a locked primary keyword, secondary entity set, and strict parent-child internal linking rules.'
                  },
                  {
                    step: '05',
                    title: '30-Day Ranking & Conversion Tracking Ledger',
                    desc: 'We hand over a ready-to-execute tracking workbook so your team measures Day+14 and Day+30 impression, position, and inbound lead gains per upgraded page.'
                  }
                ].map((item) => (
                  <div key={item.step} className="rounded-3xl border border-[#E8EAE5] bg-[#FDFCFB] p-6">
                    <span className="inline-block font-mono font-bold text-xs text-[#276A3C] bg-[#EBF6E4] px-2.5 py-1 rounded-lg mb-3">
                      STEP {item.step}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#171916] mb-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Block 3: Connected SEO Execution Silos */}
            <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
              <div className="max-w-3xl">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171916] tracking-tight mb-3">
                  From Keyword Site Analysis to Full Technical &amp; Content Execution
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  A keyword map only generates revenue when paired with clean crawlability and fast templates. Combine your site-wide keyword analysis with our{' '}
                  <a
                    href={seoAuditPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(seoAuditPath);
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    forensic SEO audit
                  </a>
                  ,{' '}
                  <a
                    href={technicalSeoPath}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(technicalSeoPath);
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    technical SEO engineering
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
                    GEO &amp; AI Overviews optimization
                  </a>
                  , or review transparent packages on our{' '}
                  <a
                    href="/en/seo/consulting-pricing/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/en/seo/consulting-pricing/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    SEO consulting pricing page
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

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
                ? 'Everything you need to know about our keyword and content SEO services'
                : 'Tout ce que vous devez savoir sur notre approche sémantique et mots clés'}
            </h2>
            <p className="text-[#525650] text-base mt-3">
              {isEn
                ? 'Clear answers regarding search intent, semantic cocoons, cannibalization safeguards, and content briefs.'
                : 'Des réponses concrètes sur l’intention d’achat, les cocons sémantiques, la cannibalisation et les livrables.'}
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

      {/* 8. Semantic Search Investment Transparency Anchor (Enhanced Light UI / UX & Magnetic Animations) */}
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
                    {isEn ? 'Semantic Content Investment & Rates' : 'Investissement & Tarification Recherche de Mots-Clés'}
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
                {isEn ? 'Unlock Ready-to-Buy Search Intent Starting from 1,500 DH' : 'Dominez les Intentions d’Achat dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From initial high-intent opportunity mapping to full semantic cocoon architectures and conversion content briefs, explore our transparent{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      keyword research pricing
                    </a>{' '}
                    or simulate your investment tailored to your domain topics.
                  </>
                ) : (
                  <>
                    De la cartographie des opportunités transactionnelles à l’architecture complète de cocons sémantiques hermétiques, découvrez nos{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs de recherche de mots-clés
                    </a>{' '}
                    ou estimez votre budget adapté à votre volume de pages cibles.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Zero keyword cannibalization' : 'Zéro cannibalisation sémantique'}</span>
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

      {/* 9. Sibling Links Section (Technical SEO and SEO Audit) */}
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
            {/* Sibling Card 1: Technical SEO */}
            <a
              href={technicalSeoPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(technicalSeoPath);
              }}
              style={{ transitionDelay: '0ms' }}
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
                    : 'Intervention directe dans le code source pour éliminer les erreurs de rendu JS, optimiser le crawl et garantir un LCP sous la seconde mondialement.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover Technical SEO' : 'Découvrir le SEO Technique'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </a>

            {/* Sibling Card 2: SEO Audit */}
            <a
              href={seoAuditPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(seoAuditPath);
              }}
              style={{ transitionDelay: '100ms' }}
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
                  {isEn ? 'Comprehensive SEO Audit' : 'Audit SEO Approfondi'}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-6">
                  {isEn
                    ? 'Forensic diagnostic of crawl logs, search console performance, and competitor keyword gaps with an actionable roadmap.'
                    : 'Diagnostic exhaustif de votre socle technique, de vos logs d’exploration et de vos opportunités sémantiques avec plan d’action 48h.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover SEO Audit' : 'Découvrir l’Audit SEO'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 9.5 FR Keyword Research SERP Blueprint: 4 Search Intents, 5-Step Protocol & Visible FAQ */}
      {!isEn && (
        <>
          <section className="py-16 md:py-20 bg-white border-y border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-6 sm:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  MATRICE DES INTENTIONS DE RECHERCHE
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Les 4 Intentions de Recherche : Transformer Vos Mots-Clés en Clients
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Un fort volume de recherche ne rapporte aucun client s’il ne correspond pas à la bonne étape du parcours d’achat. Chaque mot-clé de notre étude est classé selon son intention réelle sur Google.ma.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-white shadow-[0_6px_28px_rgba(23,25,22,0.03)]">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#171916] text-white">
                      <th className="px-5 py-4 font-bold">Intention</th>
                      <th className="px-5 py-4 font-bold">Exemple Maroc (Google.ma)</th>
                      <th className="px-5 py-4 font-bold">Type de Page Adapté</th>
                      <th className="px-5 py-4 font-bold text-[#92CC64]">Potentiel de Conversion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-[#383D36]">
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Transactionnelle</td>
                      <td className="px-5 py-4">« devis seo maroc », « développeur wordpress maroc »</td>
                      <td className="px-5 py-4">Page service / tarification dédiée</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Très élevé (achat immédiat)</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Commerciale</td>
                      <td className="px-5 py-4">« combien coûte le seo au maroc », « consultant vs agence »</td>
                      <td className="px-5 py-4">Comparatif, grille tarifaire &amp; étude de cas</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Élevé (phase de décision)</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-4 font-bold text-[#171916]">Informationnelle</td>
                      <td className="px-5 py-4">« checklist seo refonte site web », « balise canonique »</td>
                      <td className="px-5 py-4">Guide de fond en cocon relié aux pages services</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Autorité &amp; captation amont</td>
                    </tr>
                    <tr className="bg-[#FAFAF8]">
                      <td className="px-5 py-4 font-bold text-[#171916]">Navigationnelle / Locale</td>
                      <td className="px-5 py-4">« seo local casablanca », « fiche google my business maroc »</td>
                      <td className="px-5 py-4">Page locale + Google Business Profile optimisé</td>
                      <td className="px-5 py-4 font-semibold text-[#276A3C]">Appels &amp; demandes directes</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-20 max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-10">
              <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                PROTOCOLE D’ÉTUDE SÉMANTIQUE
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                Notre Protocole d’Étude Sémantique en 5 Étapes (GSC, SERP &amp; Anti-Cannibalisation)
              </h2>
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                Plutôt que de livrer une feuille Excel brute de 2 000 mots-clés inexploitables, nous transformons la donnée en un plan d’architecture précis et prêt à exécuter.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  title: 'Extraction Google Search Console & Opportunités Page 2',
                  desc: 'Analyse des requêtes générant déjà des impressions entre les positions 8 et 50 pour identifier les gains rapides à plus fort retour sur investissement.',
                },
                {
                  step: '02',
                  title: 'Analyse Concurrentielle du Top 10 Google.ma',
                  desc: 'Extraction des volumes, structures H1/H2, schémas JSON-LD et lacunes éditoriales des leaders réels sur chaque mot-clé prioritaire.',
                },
                {
                  step: '03',
                  title: 'Matrice Anti-Cannibalisation (1 Mot-Clé = 1 URL)',
                  desc: 'Attribution exclusive de chaque requête principale à une URL unique pour empêcher vos pages de se concurrencer mutuellement dans Google.',
                },
                {
                  step: '04',
                  title: 'Architecture en Cocons Sémantiques & Maillage Interne',
                  desc: 'Regroupement des pages mères, sous-pages services et guides blog reliés par des ancres optimisées qui transfèrent l’autorité vers vos pages commerciales.',
                },
                {
                  step: '05',
                  title: 'Briefs Éditoriaux & Entités GEO Prêts à Publier',
                  desc: 'Livraison de cahiers des charges complets (Title, Meta, H1, plan H2/H3, entités sémantiques et FAQ) optimisés à la fois pour Google et les moteurs IA.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-white p-6 rounded-3xl border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)]"
                >
                  <span className="inline-block font-mono text-xs font-bold text-[#276A3C] bg-[#EBF6E4] border border-[#C8E5B4] px-2.5 py-1 rounded-lg mb-3">
                    Étape {item.step}
                  </span>
                  <h3 className="text-base font-bold text-[#171916] mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="py-16 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-4xl mx-auto px-6 sm:px-8">
              <div className="mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  OUTILS &amp; QUESTIONS FRÉQUENTES
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Outils Professionnels Utilisés &amp; Synergie avec l’Audit SEO et le GEO
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Nous croisons Google Search Console, Semrush, Ahrefs, Screaming Frog et l’inspection directe des SERP Google.ma. Pour un impact maximal, cette étude s’articule avec votre{' '}
                  <a
                    href="/seo/audit-seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/audit-seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    audit SEO complet
                  </a>
                  , notre pôle{' '}
                  <a
                    href="/seo/geo-recherche-ia/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/geo-recherche-ia/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    GEO &amp; référencement IA
                  </a>
                  , le hub{' '}
                  <a
                    href="/seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    expert SEO Maroc
                  </a>{' '}
                  et nos{' '}
                  <a
                    href="/seo/tarifs-consultant-seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/tarifs-consultant-seo/'); }}
                    className="font-bold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916] cursor-pointer"
                  >
                    tarifs SEO transparents
                  </a>
                  .
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    q: 'Pourquoi un export brut d’outil de mots-clés ne suffit-il pas pour ranker sur Google ?',
                    a: 'Un export brut mélange des intentions incompatibles et ignore la concurrence réelle de la SERP Google.ma. Notre étude manuelle classe chaque requête par intention commerciale et attribue un mot-clé unique à chaque URL.',
                  },
                  {
                    q: 'Comment évitez-vous la cannibalisation entre plusieurs pages de mon site ?',
                    a: 'Nous construisons une matrice d’attribution stricte (1 mot-clé principal = 1 URL propriétaire) vérifiée dans Google Search Console, puis nous consolidons les pages concurrentes par redirection 301 ou repositionnement éditorial.',
                  },
                  {
                    q: 'Quels outils utilisez-vous pour une étude de mots-clés SEO au Maroc ?',
                    a: 'Nous croisons vos données réelles Google Search Console, Semrush, Ahrefs, Screaming Frog et l’analyse manuelle du Top 10 Google.ma afin de capter les formulations exactes utilisées par les acheteurs marocains.',
                  },
                  {
                    q: 'Quels livrables reçoit-on à l’issue d’une étude sémantique ?',
                    a: 'Vous recevez une matrice complète mots-clés/URLs priorisée par ROI, le plan de maillage interne en cocons sémantiques et des briefs éditoriaux détaillés (Title, H1, H2, entités et FAQ) prêts à publier.',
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
                Ready to Capture High-Intent Demand with{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Strategic Semantic Content&nbsp;?</span>
              </>
            ) : (
              <>
                Prêt à Capter la Demande Qualifiée Grâce à des{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Cocons Sémantiques Rentables&nbsp;?</span>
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
              <span>{isEn ? 'Commercial Intent Diagnostic' : 'Diagnostic préliminaire de vos requêtes'}</span>
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
              <span>{isEn ? 'Topical Cocoon Roadmap' : 'Plan d’action opérationnel sous 48h'}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

