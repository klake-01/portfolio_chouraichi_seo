/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Globe, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Code2, 
  ChevronDown,
  Layers,
  AlertCircle,
  FileText,
  Sparkles,
  Check,
  Languages,
  Compass,
  MapPin,
  Activity,
  Network,
  Calculator
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { InternationalSeoHeroVisual } from '../components/InternationalSeoHeroVisual';

interface InternationalSeoPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const InternationalSeoPage: React.FC<InternationalSeoPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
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
  const ecommerceSeoPath = isEn ? '/en/seo/ecommerce-seo/' : '/seo/seo-ecommerce/';
  const parentSeoPath = isEn ? '/en/seo/' : '/seo/';

  const content = {
    h1: isEn 
      ? 'Expand your brand across borders with an airtight multilingual search architecture.'
      : 'Référencement International au Maroc : Architecture Multilingue, Hreflang & Export',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I engineer airtight reciprocal hreflang deployments, structure geo-targeted subdirectories, and eliminate semantic cannibalization across multi-country domains to drive sustainable global organic growth.'
      : 'Je suis Yassine CHOURAICHI, consultant en référencement naturel et ingénieur web au Maroc. J’accompagne les entreprises marocaines exportatrices et marques multi-pays sur leur architecture multilingue (FR/EN/AR), leurs balises hreflang réciproques et leur acquisition organique en Europe, MENA et Afrique.',
    ctaPrimary: isEn ? 'Audit My International Architecture' : 'Auditer mon architecture multi-pays',
    stats: [
      {
        num: '+185%',
        label: isEn ? 'Average Cross-Border Traffic Growth' : 'Croissance Moyenne du Trafic Export',
        desc: isEn ? 'Measured across localized platforms within 6 months of hreflang and topical cluster rollout' : 'Constatée sur nos clients 6 mois après harmonisation des silos multilingues',
        icon: <TrendingUp className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '100%',
        label: isEn ? 'Hreflang Reciprocal Integrity' : 'Réciprocité Hreflang Parfaite',
        desc: isEn ? 'Zero return tag errors in Google Search Console through automated bidirectional mapping' : 'Zéro anomalie de balises de retour dans la Search Console via cartographie bilatérale',
        icon: <ShieldCheck className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '14+',
        label: isEn ? 'Target Geographic Markets Managed' : 'Marchés Géographiques Couverts',
        desc: isEn ? 'Native localization across Morocco, France, United Kingdom, UAE, and North America' : 'Déploiements natifs au Maroc, en France, au Royaume-Uni, aux Émirats et aux USA',
        icon: <Globe className="w-4 h-4 text-[#276A3C]" />
      }
    ],
    ctaBoxTag: isEn ? 'INTERNATIONAL SCALING STRATEGY' : 'STRATÉGIE MULTILINGUE SUR MESURE',
    ctaBoxTitle: isEn
      ? 'Ready to Scale Your Organic Presence in Foreign Markets?'
      : 'Prêt à Développer Votre Acquisition Organique Hors de Vos Frontières ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic consultation with Yassine CHOURAICHI. We will review your current international domain structure, audit hreflang tags, and reveal high-potential global search queries.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI pour auditer votre structure multi-pays et identifier vos leviers d’expansion les plus rentables.'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Services' : 'Services SEO', path: parentSeoPath },
    { label: isEn ? 'International SEO Services' : 'SEO International', path: isEn ? '/en/seo/international-seo/' : '/seo/seo-international/' },
  ];

  const bottlenecks = [
    {
      num: '01',
      title: isEn ? 'Hreflang Reciprocity Breakdown & Country Confusion' : 'Rupture de Réciprocité Hreflang et Conflits Géographiques',
      desc: isEn
        ? 'Missing return tags and mismatched ISO language country codes confuse Googlebot, causing French searchers to land on Moroccan or Canadian pages.'
        : 'L’absence de balises de retour symétriques ou des codes ISO erronés désorientent Googlebot, poussant les internautes français vers vos versions marocaines ou suisses.',
      impact: isEn ? 'Immediate bounce rate spikes and diluted regional authority' : 'Hausse du taux de rebond et dilution de l’autorité locale'
    },
    {
      num: '02',
      title: isEn ? 'Automated Machine Translation & Semantic Thinness' : 'Traduction Automatique Mécanique et Contenu Sémantique Creux',
      desc: isEn
        ? 'Relying on raw machine translation produces unidiomatic copy that fails to match native search intent and triggers automated quality demotions.'
        : 'Traduire mécaniquement vos pages sans adaptation aux tournures locales produit des contenus creux incapables de se positionner sur les requêtes natives.',
      impact: isEn ? 'Zero ranking traction on high-intent foreign keywords' : 'Invisibilité totale face aux acteurs nationaux concurrents'
    },
    {
      num: '03',
      title: isEn ? 'Cannibalization Between Regional Language Versions' : 'Cannibalisation Interne Entre Marchés de Même Langue',
      desc: isEn
        ? 'Without strict regional siloing, UK and US or France and Morocco versions cannibalize each other on shared language search queries.'
        : 'Faute de segmentation géographique étanche, vos pages françaises et francophones entrent en compétition frontale, dispersant la force de classement.',
      impact: isEn ? 'Unstable rankings and erratic SERP position swapping' : 'Chutes de positions aléatoires et perte d’autorité de domaine'
    },
    {
      num: '04',
      title: isEn ? 'Disjointed Subfolder vs ccTLD Domain Architecture' : 'Dilemmes d’Arborescence : Sous-Dossiers, Sous-Domaines ou ccTLD',
      desc: isEn
        ? 'Choosing the wrong structural model scatters backlinks and forces engineering teams to manage fragmented CMS instances with excessive overhead.'
        : 'Un mauvais choix de structure disperse le profil de liens et contraint vos développeurs à maintenir de multiples CMS isolés avec une dette technique lourde.',
      impact: isEn ? 'Divided domain authority and exponential management costs' : 'Dispersion de la notoriété et coûts de maintenance démultipliés'
    }
  ];

  const internationalPillars = [
    {
      title: isEn ? 'Reciprocal Hreflang Governance & x-default Routing' : 'Gouvernance Hreflang & Routage x-default',
      desc: isEn
        ? 'Automated bidirectional hreflang annotation across XML sitemaps and HTML headers, ensuring absolute reciprocity and seamless default fallback.'
        : 'Déploiement rigoureux et automatisé des balises hreflang dans les sitemaps XML et en-têtes HTML, garantissant une réciprocité bilatérale parfaite.',
      deliverables: isEn
        ? ['Bidirectional hreflang verification matrix', 'Dynamic x-default routing protocol', 'ISO 639-1 and 3166-1 syntax validation', 'Automated Search Console error monitor']
        : ['Matrice de réciprocité bilatérale', 'Protocole de routage x-default dynamique', 'Validation syntaxique stricte des codes ISO', 'Surveillance automatisée des erreurs Search Console']
    },
    {
      title: isEn ? 'Hermetic URL Architecture & Subdirectory Siloing' : 'Architecture URL Hermétique & Silos par Sous-Dossiers',
      desc: isEn
        ? 'Structuring international paths into unified subdirectories (/fr/, /en/) that centralize root domain authority while maintaining airtight language boundaries.'
        : 'Structuration méthodique de vos chemins en sous-dossiers (/fr/, /en/) pour mutualiser l’autorité globale tout en cloisonnant hermétiquement chaque marché.',
      deliverables: isEn
        ? ['Subdirectory vs ccTLD strategic roadmap', 'Strict cross-language internal linking rules', 'Independent localized XML sitemaps', 'Geo-targeted server CDN edge routing']
        : ['Feuille de route comparative de structure', 'Règles d’étanchéité du maillage interne', 'Sitemaps XML cloisonnés par langue', 'Routage de proximité via CDN Edge mondial']
    },
    {
      title: isEn ? 'Localized Search Intent & Native Semantic Adaptation' : 'Ciblage Sémantique Localisé & Adaptation Culturelle',
      desc: isEn
        ? 'In-depth keyword research for each target market, capturing local colloquial search terminology, regional volume differences, and commercial intent nuances.'
        : 'Étude sémantique approfondie par marché, isolant les expressions idiomatiques, les écarts de volume réels et les subtilités d’intention d’achat locales.',
      deliverables: isEn
        ? ['Market-specific keyword intent map', 'Native cultural localization guidelines', 'Competitor foreign SERP overlap study', 'Localized metadata and heading schema']
        : ['Cartographie des requêtes par pays cible', 'Guide de transcréation sémantique native', 'Analyse comparative des leaders locaux', 'Balisage Hn et métadonnées adaptées']
    },
    {
      title: isEn ? 'International Link Equity & Digital Authority Building' : 'Autorité Internationale & Netlinking Transfrontalier',
      desc: isEn
        ? 'Acquiring high-tier local referring domains in each target geography to satisfy search engine regional trust signals and power international rankings.'
        : 'Acquisition de backlinks de référence ancrés dans chaque pays ciblé pour valider la légitimité géographique auprès des algorithmes de recherche.',
      deliverables: isEn
        ? ['Local referring domain gap analysis', 'International digital PR outreach roadmap', 'Anchor text linguistic diversification', 'Country-specific link velocity monitoring']
        : ['Audit des domaines référents par pays', 'Plan d’acquisition de popularité locale', 'Diversification linguistique des ancres', 'Suivi du rythme d’acquisition par région']
    }
  ];

  const processSteps = [
    {
      num: '01',
      title: isEn ? 'International Market & Hreflang Audit' : 'Audit Multi-Pays & Diagnostic Hreflang',
      desc: isEn
        ? 'Granular inspection of existing language versions, crawl logs, reciprocal tag errors, and cannibalization conflicts across target territories.'
        : 'Examen approfondi des versions linguistiques actives, analyse des logs, détection des erreurs de retour hreflang et conflits de cannibalisation.'
    },
    {
      num: '02',
      title: isEn ? 'Architectural Model & Subdirectory Blueprint' : 'Choix d’Architecture & Siloing des Dossiers',
      desc: isEn
        ? 'Selecting the optimal international URL structure (subdirectories vs subdomains vs ccTLD) and defining airtight internal linking boundaries.'
        : 'Sélection de la structure optimale pour mutualiser la puissance du domaine et mise en place de barrières étanches entre univers linguistiques.'
    },
    {
      num: '03',
      title: isEn ? 'Technical Tag Deployment & Native Semantic Alignment' : 'Déploiement Technique & Localisation Sémantique',
      desc: isEn
        ? 'Automated generation of reciprocal hreflang sitemaps, canonical tags, localized Schema.org data, and native search intent content integration.'
        : 'Intégration automatisée des balises hreflang dans le code et les sitemaps, données structurées multilingues et optimisation sémantique native.'
    },
    {
      num: '04',
      title: isEn ? 'Global Search Console Monitoring & Revenue Scaling' : 'Supervision Mondiale & Mesure du R.O.I.',
      desc: isEn
        ? 'Ongoing verification in Google Search Console, cross-border rank tracking across international search engines, and multi-region revenue reporting.'
        : 'Surveillance continue des index régionaux dans Search Console, suivi des positions dans chaque pays et reporting du chiffre d’affaires conquis.'
    }
  ];

  const faqs = [
    {
      q: isEn 
        ? 'Should we use subdirectories, subdomains, or country code domains (ccTLDs)?'
        : 'Faut-il privilégier les sous-dossiers, les sous-domaines ou des extensions ccTLD ?',
      a: isEn
        ? 'For the vast majority of international businesses, subdirectories (such as example.com/fr/ and example.com/en/) represent the most effective strategy. They concentrate all accumulated domain authority into one single entity, simplify technical maintenance, and minimize overhead costs. ccTLDs (such as .ma, .fr, .co.uk) can be justified for enterprise brands with independent legal entities and dedicated regional budgets.'
        : 'Pour la majorité des entreprises, les sous-dossiers (/fr/, /en/) constituent la solution la plus performante. Ils permettent de concentrer toute l’autorité et l’historique sur un seul domaine mère, tout en simplifiant la maintenance technique. Les extensions pays spécifiques (ccTLD comme .ma ou .fr) ne se justifient que pour de très grands groupes disposant de filiales locales et de budgets d’acquisition indépendants.'
    },
    {
      q: isEn
        ? 'What is the role of the hreflang tag and why is reciprocity essential?'
        : 'À quoi servent les balises hreflang et pourquoi la réciprocité est-elle obligatoire ?',
      a: isEn
        ? 'The hreflang attribute instructs Google which language and regional version of a URL to serve to a user based on their search geography and browser settings. Reciprocity is strictly required by Googlebot: if page A links to page B via hreflang, page B must explicitly link back to page A with matching annotations. If reciprocity is broken, Google simply ignores the directives.'
        : 'La balise hreflang indique aux moteurs de recherche quelle version linguistique ou géographique présenter à l’utilisateur selon sa provenance et ses préférences de navigation. La réciprocité est une règle absolue de Google : si la page française pointe vers la page anglaise, cette dernière doit obligatoirement renvoyer vers la page française avec les mêmes balises. Sans réciprocité stricte, Google désactive purement et simplement le signal.'
    },
    {
      q: isEn
        ? 'Is automated translation (such as DeepL or Google Translate) acceptable for SEO?'
        : 'Peut-on utiliser la traduction automatique brute pour son référencement international ?',
      a: isEn
        ? 'No. Raw automated machine translation without human post-editing is easily flagged by Google helpful content systems. More importantly, automated tools translate literal words rather than localized search intent, causing you to miss the exact phrasing and commercial keywords real buyers type in target countries.'
        : 'Non. La traduction automatique brute sans révision humaine est aujourd’hui détectée par les algorithmes de qualité de Google. Surtout, un traducteur automatique traduit des mots au lieu de cibler des requêtes réelles : vous passez ainsi à côté des expressions de recherche exactes et du vocabulaire commercial employé par vos prospects dans leur pays.'
    },
    {
      q: isEn
        ? 'How do you handle internal linking between different language versions?'
        : 'Comment organiser le maillage interne entre les différentes langues ?',
      a: isEn
        ? 'Language silos must remain completely hermetic. Internal links within French pages should exclusively point to other French URLs, and English pages must link exclusively to English URLs. Cross-language navigation is provided solely through the language selector switcher and reciprocal hreflang tags, preventing cross-language juice dilution and crawling confusion.'
        : 'Le maillage interne doit respecter une étanchéité absolue : les liens contextuels d’une page en français ne doivent pointer que vers d’autres pages en français. La navigation entre langues s’effectue exclusivement via le sélecteur de langue et les balises hreflang en en-tête, évitant ainsi de diluer le jus sémantique et de perturber les robots d’exploration.'
    },
    {
      q: isEn
        ? 'How long does it take to gain organic visibility in a new foreign market?'
        : 'Combien de temps faut-il pour obtenir des résultats dans un nouveau pays ?',
      a: isEn
        ? 'When deploying localized subdirectories on an established domain, indexing and hreflang recognition typically occur within 2 to 4 weeks. Competitive keyword rankings and measurable inbound inquiries from foreign markets generally gain significant momentum between 3 to 6 months as localized signals and regional backlinks accumulate.'
        : 'Sur un domaine disposant déjà d’une autorité historique, l’indexation et la prise en compte du balisage hreflang s’opèrent en 2 à 4 semaines. Le positionnement durable sur des requêtes concurrentielles et la génération de demandes de devis internationales s’accélèrent généralement entre 3 et 6 mois, au fur et à mesure que les signaux locaux se consolident.'
    },
    {
      q: isEn
        ? 'What are the investment tiers for an international SEO engagement?'
        : 'Quels sont les tarifs pour une prestation de SEO international ?',
      a: isEn
        ? 'Our international SEO engagements start from 1 500 DH (approx 140€ / $150) for initial architectural scoping and hreflang auditing. Comprehensive multi-market expansion packages and ongoing monthly optimizations are tailored according to the number of countries, languages, and catalog depth.'
        : 'Nos prestations de SEO international débutent dès 1 500 DH (environ 140€ / $150) pour le diagnostic d’architecture et l’audit d’implémentation hreflang. Les forfaits complets d’expansion multi-pays sont dimensionnés selon le nombre de langues, de régions et l’envergure de votre catalogue.'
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
                    Expand your brand across borders with an{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      airtight multilingual
                    </span>{' '}
                    search{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">architecture.</span>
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
                      Référencement International
                    </span>{' '}
                    au Maroc : Architecture Multilingue, Hreflang &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Export.</span>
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
                  {isEn ? 'Explore Global Pricing' : 'Consulter les tarifs internationaux'}
                </Button>
              </div>

              {/* 3 Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-6 border-t border-[#E8EAE5]">
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Hreflang Reciprocity' : 'Réciprocité Hreflang'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? '100% verified bidirectional' : 'Vérifiée bilatérale stricte'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Subdirectory Silos' : 'Silos par Sous-Dossiers'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Centralized domain authority' : 'Autorité de domaine unifiée'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Native Localization' : 'Localisation Native'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Zero raw machine translation' : 'Zéro traduction automatique'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Column: Dual-Layer 3D Tilt Visualizer */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <InternationalSeoHeroVisual lang={lang} />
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
              {isEn ? 'CROSS BORDER PITFALLS' : 'PIÈGES DU MULTILINGUE'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight leading-tight">
              {isEn 
                ? 'Why international SEO projects frequently stumble in foreign SERPs'
                : 'Pourquoi les déploiements SEO internationaux échouent souvent sur Google'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'Expanding across borders requires disciplined technical architecture. Minor syntax errors in hreflang or poor internal linking cause Googlebot to confuse regional audiences.'
                : 'L’expansion internationale exige une rigueur d’ingénierie absolue. Une simple omission de réciprocité hreflang ou une architecture perméable désoriente les moteurs de recherche.'}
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
                    {isEn ? 'Global Hazard' : 'Point Critique'}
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

      {/* 5. Four Core International SEO Pillars */}
      <section ref={deliverablesRef} className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <Layers className="w-3.5 h-3.5" />
              {isEn ? 'STRATEGIC FOUNDATIONS' : 'PILIERS STRATÉGIQUES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight">
              {isEn 
                ? 'An airtight engineering framework built for international market dominance'
                : 'Une méthodologie d’ingénierie conçue pour conquérir les marchés étrangers'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'We combine rigorous hreflang technical compliance, scalable subdirectory architecture, native intent research, and regional authority building.'
                : 'Nous associons la rigueur technique du balisage hreflang, la puissance d’arborescences unifiées en sous-dossiers et une transcréation sémantique sur-mesure.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {internationalPillars.map((pillar, i) => (
              <div 
                key={i}
                className="p-8 rounded-2xl bg-[#F8F9F6] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6">
                    {i === 0 && <ShieldCheck className="w-6 h-6" />}
                    {i === 1 && <Network className="w-6 h-6" />}
                    {i === 2 && <Languages className="w-6 h-6" />}
                    {i === 3 && <Globe className="w-6 h-6" />}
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
                ? 'From technical hreflang audit to sustainable multi-country organic revenue'
                : 'Du diagnostic hreflang à la conquête durable de parts de marché à l’international'}
            </h2>
            <p className="text-[#A5A8A0] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'A methodical 4-stage operational process that eliminates cross-border cannibalization and accelerates international visibility.'
                : 'Un accompagnement structuré en 4 phases pour éliminer tout conflit d’indexation et positionner votre marque face aux leaders locaux.'}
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

      {/* 6B. FR SERP Depth: URL Matrix, Arabic RTL & Transcreation, Hreflang + Netlinking Checklist */}
      {!isEn && (
        <section className="py-16 sm:py-20 lg:py-24 bg-white border-y border-[#E8EAE5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
            {/* Block 1: URL Architecture Decision Matrix */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <Network className="w-3.5 h-3.5" />
                  <span>CHOIX D’ARCHITECTURE MULTI-PAYS</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Quelle Architecture URL Choisir pour un Site Multilingue ? (Comparatif)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Avant de traduire une seule page, le choix entre domaines nationaux (ccTLD), sous-répertoires ou sous-domaines conditionne votre autorité de domaine, vos coûts de maintenance et votre vitesse de classement sur Google.fr, Google.ma, Google.co.uk ou Google.ae.
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-[#F1F4EE] border-b border-[#E8EAE5]">
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Structure URL</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Autorité SEO</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Coût &amp; Maintenance</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/70">Recommandation Export Maroc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm bg-white">
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Sous-répertoires<br /><span className="font-mono text-xs text-[#276A3C] font-normal">site.com/fr/ · /en/ · /ar/</span></td>
                      <td className="py-4 px-5 text-[#171916] font-medium">Mutualisée sur 1 seul domaine racine (effet cumulatif rapide)</td>
                      <td className="py-4 px-5 text-[#525650]">Faible : 1 seul CMS, 1 certificat SSL, 1 hébergement</td>
                      <td className="py-4 px-5 text-[#171916] font-semibold bg-[#FAFCF9]">Recommandé pour 90 % des PME, SaaS &amp; e-commerce export</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">ccTLD (Extensions Pays)<br /><span className="font-mono text-xs text-[#525650] font-normal">site.ma · site.fr · site.es</span></td>
                      <td className="py-4 px-5 text-[#525650]">Séparée : chaque pays repart de zéro en netlinking</td>
                      <td className="py-4 px-5 text-[#525650]">Élevé : achats de domaines, infrastructures et suivis multiples</td>
                      <td className="py-4 px-5 text-[#525650] bg-[#FAFCF9]">Pertinent uniquement pour grands groupes avec filiales locales</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Sous-domaines<br /><span className="font-mono text-xs text-[#525650] font-normal">fr.site.com · en.site.com</span></td>
                      <td className="py-4 px-5 text-[#525650]">Partiellement fragmentée selon le maillage interne</td>
                      <td className="py-4 px-5 text-[#525650]">Moyen : gestion DNS et suivi Search Console séparés</td>
                      <td className="py-4 px-5 text-[#525650] bg-[#FAFCF9]">Utile si chaque pays repose sur un serveur ou CMS distinct</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Block 2: FR / EN / Arabic RTL & Transcreation */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <Languages className="w-3.5 h-3.5" />
                  <span>TRANSCRÉATION &amp; ARABE RTL</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Français, Anglais, Arabe (RTL) : Transcréation &amp; Pièges d’Indexation
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Pour une entreprise basée au Maroc visant l’Europe, le Golfe (MENA) ou l’Afrique, le SEO multilingue obéit à une règle d’or : <strong>une langue, une URL, une intention de recherche locale</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Transcréation vs. Traduction Littérale',
                    desc: 'Un acheteur à Paris, Casablanca ou Dubaï n’emploie pas les mêmes mots-clés ni les mêmes devises (EUR, MAD, AED). Nous mappons chaque page sur les requêtes locales réelles plutôt que de calquer un texte traduit mot à mot.'
                  },
                  {
                    title: 'Ingénierie Arabe & Mise en Page RTL',
                    desc: 'L’indexation arabe exige un attribut html lang="ar-MA" ou lang="ar-AE", un basculement natif dir="rtl", des propriétés CSS logiques pour préserver le CLS (Core Web Vitals) et des URLs propres sans encodage cassé.'
                  },
                  {
                    title: 'Zéro Duplicate Content (fr-MA vs fr-FR)',
                    desc: 'Cibler à la fois le Maroc et la France en français sans adapter les preuves locales, les tarifs et les balises hreflang crée un contenu dupliqué inter-pays où Google finit par désindexer l’une des deux versions.'
                  }
                ].map((card) => (
                  <div key={card.title} className="rounded-3xl border border-[#E8EAE5] bg-[#FDFCFB] p-6 sm:p-7">
                    <h3 className="font-display font-bold text-lg text-[#171916] mb-2.5">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Block 3: Hreflang Checklist & International Netlinking */}
            <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
              <div className="max-w-3xl mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>CHECKLIST HREFLANG &amp; NETLINKING EXPORT</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Checklist Hreflang &amp; Netlinking International (Europe, MENA, Afrique)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Un déploiement international réussi associe une hygiène technique irréprochable — coordonnée avec notre{' '}
                  <a
                    href="/seo/referencement-technique/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/seo/referencement-technique/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    ingénierie SEO technique
                  </a>
                  , notre{' '}
                  <a
                    href="/seo/seo-maroc/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/seo/seo-maroc/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    stratégie SEO Maroc
                  </a>{' '}
                  et nos{' '}
                  <a
                    href="/seo/tarifs-consultant-seo/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/seo/tarifs-consultant-seo/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    tarifs consultant SEO
                  </a>{' '}
                  — à l’acquisition de backlinks thématiques hébergés dans chaque pays cible (.fr, .co.uk, .ae, .es).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  'Réciprocité stricte : chaque URL référence toutes ses variantes linguistiques ainsi qu’elle-même (self-hreflang).',
                  'Self-canonical indépendant : la page /en/ pointe vers /en/ et jamais vers la version /fr/ par défaut.',
                  'Balise x-default configurée pour orienter proprement les visiteurs hors zones géographiques ciblées.',
                  'Aucune redirection IP automatique forcée susceptible de bloquer Googlebot (qui crawle depuis les États-Unis).',
                  'Sitemaps XML segmentés par langue/pays et validés dans Google Search Console sans erreur 3xx/4xx.',
                  'Netlinking international ciblé : presse sectorielle et partenaires locaux dans chaque marché export (Europe, MENA, Afrique).'
                ].map((point, i) => (
                  <div key={i} className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8EAE5] flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#276A3C] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-[#171916] leading-relaxed">{point}</p>
                  </div>
                ))}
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
                ? 'Everything you need to know about our international SEO services'
                : 'Tout ce que vous devez savoir sur nos prestations de SEO international'}
            </h2>
            <p className="text-[#525650] text-base mt-3">
              {isEn
                ? 'Clear answers regarding subdirectories vs ccTLDs, hreflang reciprocity, localization, and pricing.'
                : 'Des réponses concrètes sur l’arborescence, les balises hreflang, la localisation et les investissements requis.'}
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

      {/* 8. International Search Investment Transparency Anchor (Enhanced Light UI / UX & Magnetic Animations) */}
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
                    {isEn ? 'Global SEO Investment & Rates' : 'Investissement & Tarification SEO International'}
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
                {isEn ? 'Scale Multi-Country Search Presence Starting from 1,500 DH' : 'Développez Votre Visibilité Multi-Marchés dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From single-market hreflang configuration to global multi-region CMS architecture, explore our clear{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      international SEO pricing
                    </a>{' '}
                    or simulate your investment tailored to your expansion footprint.
                  </>
                ) : (
                  <>
                    De la mise en place rigoureuse des balises hreflang à l’expansion multi-pays sur catalogues complexes, découvrez les{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs du SEO international
                    </a>{' '}
                    ou estimez votre budget adapté à vos zones géographiques cibles.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? '100% verified hreflang clusters' : 'Validation hreflang sans boucle erronée'}</span>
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

      {/* 9. Sibling Links Section (Technical SEO and E-commerce SEO) */}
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

            {/* Sibling Card 2: E-Commerce SEO */}
            <a
              href={ecommerceSeoPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(ecommerceSeoPath);
              }}
              style={{ transitionDelay: '100ms' }}
              className={`group p-8 rounded-3xl bg-white border border-[#E8EAE5] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:border-[#92CC64] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                siblingsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" aria-hidden="true" />
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6 group-hover:scale-105 transition-transform">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#171916] mb-3 group-hover:text-[#276A3C] transition-colors">
                  {isEn ? 'E-Commerce SEO Services' : 'SEO E-commerce & Catalogues'}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-6">
                  {isEn
                    ? 'Faceted navigation crawl governance, merchant schema rich results, and category taxonomy restructuring for high-intent queries.'
                    : 'Maîtrise du crawl des facettes de tri, balisage Schema Merchant et restructuration des catégories pour démultiplier vos ventes en ligne.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover E-commerce SEO' : 'Découvrir le SEO E-commerce'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </a>
          </div>
        </div>
      </section>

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
                Ready to Scale Your Organic Presence in{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Global Foreign Markets&nbsp;?</span>
              </>
            ) : (
              <>
                Prêt à Développer Votre Acquisition Organique Hors de{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Vos Frontières Régionales&nbsp;?</span>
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
              <span>{isEn ? 'Hreflang & Geo-Targeting Audit' : 'Diagnostic préliminaire de vos signaux pays'}</span>
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
              <span>{isEn ? 'Global Expansion Roadmap' : 'Plan d’action opérationnel sous 48h'}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

