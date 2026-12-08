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
  MapPin,
  PhoneCall,
  Navigation,
  Star,
  Check,
  Building2,
  Share2,
  Compass,
  AlertCircle,
  FileText,
  Calculator,
  Sparkles
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { LocalSeoHeroVisual } from '../components/LocalSeoHeroVisual';

interface LocalSeoPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const LocalSeoPage: React.FC<LocalSeoPageProps> = ({
  lang,
  onNavigate,
  onOpenContact,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const content = {
    h1: isEn 
      ? 'Dominate local search results and connect with high-intent nearby customers.'
      : 'Captez les clients de votre ville grâce au SEO local au Maroc sur Google Maps.',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior SEO consultant and web developer. I engineer prominent Google Maps rankings, optimize Google Business Profiles, and build regional authority for businesses looking to convert nearby searchers into loyal clients.'
      : 'Je suis Yassine CHOURAICHI, consultant SEO et développeur web. J’optimise votre fiche Google My Business (aujourd’hui Google Business Profile), sécurise votre position dans le Pack Local Google Maps et bâtis votre visibilité géographique à Casablanca, Rabat, Marrakech et sur l’ensemble du territoire marocain pour capter un flux continu de clients prêts à commander.',
    ctaPrimary: isEn ? 'Request a Local SEO Audit' : 'Demander un audit local gratuit',
    ctaSecondary: isEn ? 'Explore Our 4-Phase Method' : 'Découvrir notre méthode 4 phases',
    
    // Core KPIs
    stats: [
      { 
        value: '+240%', 
        label: isEn ? 'Inbound Phone Calls & Directions' : 'Hausse des Appels et Demandes d’Itinéraire',
        sub: isEn ? 'Measured across fully optimized Google Business Profiles' : 'Constatée sur les fiches Google Business Profile optimisées',
        badge: isEn ? 'Google Maps Telemetry' : 'Données Google Maps'
      },
      { 
        value: 'Top 3', 
        label: isEn ? 'Google Map Pack Dominance' : 'Présence dans le Pack Local Google Maps',
        sub: isEn ? 'Targeted commercial queries within your target geographic zone' : 'Sur les requêtes de proximité à fort pouvoir d’achat',
        badge: isEn ? 'Local Visibility' : 'Visibilité Régionale'
      },
      { 
        value: '100%', 
        label: isEn ? 'NAP Consistency Across High-Tier Citations' : 'Cohérence des Citations et Signalements NAP',
        sub: isEn ? 'Name, Address and Phone numbers synchronized on regional directories' : 'Nom, adresse et téléphone uniformisés sur tous les annuaires clés',
        badge: isEn ? 'Citation Integrity' : 'Intégrité des Données'
      },
    ],

    // Bottlenecks
    bottlenecksTag: isEn ? 'LOCAL OBSTACLES & BOTTLENECKS' : 'DIAGNOSTIC DES BLOCAGES LOCAUX',
    bottlenecksTitle: isEn 
      ? 'Common Roadblocks Stopping Local Customers from Finding You' 
      : 'Les Freins Réels qui Bloquent Votre Visibilité Locale sur Google',
    bottlenecksDesc: isEn
      ? 'Nearby customers search for your services every day. Without optimized local signals, those high-value sales go straight to competitors around the corner.'
      : 'Chaque jour, des décideurs et particuliers recherchent vos services à proximité. Sans signaux locaux calibrés, ces opportunités commerciales profitent exclusivement à vos concurrents immédiats.',
    bottlenecks: [
      {
        num: '01',
        icon: MapPin,
        title: isEn ? 'Invisible in the Google 3-Pack' : 'Invisibilité dans le Pack Local Google Maps',
        desc: isEn
          ? 'Your profile does not appear in the top 3 Google Maps recommendations when nearby buyers search for your core offerings on mobile.'
          : 'Votre établissement n’apparaît pas dans les 3 premiers résultats Google Maps lors des recherches mobiles effectuées dans votre zone de chalandise.',
        impact: isEn ? 'Direct loss of immediate calls and store visits to nearby competitors' : 'Perte directe d’appels téléphoniques et de visites physiques au profit des concurrents'
      },
      {
        num: '02',
        icon: AlertCircle,
        title: isEn ? 'Fragmented and Inconsistent NAP Citations' : 'Données NAP Discordantes et Citations Fragmentées',
        desc: isEn
          ? 'Mismatched phone numbers, addresses, and naming variations across business directories confuse Google algorithms and trigger ranking penalties.'
          : 'Des discordances de numéros, d’adresses ou d’orthographe sur le web désorientent les robots Google et dégradent votre indice de confiance local.',
        impact: isEn ? 'Algorithmic distrust and diluted geo-relevance in local search results' : 'Perte de confiance algorithmique et déclassement progressif de vos fiches'
      },
      {
        num: '03',
        icon: FileText,
        title: isEn ? 'Generic Pages Lacking Local Entity Context' : 'Pages Web Génériques Sans Ancrage Géographique',
        desc: isEn
          ? 'Landing pages lack geo-targeted structured data, local proof signals, and contextual topical authority needed to compete in specific cities.'
          : 'Vos pages web manquent de données structurées géolocalisées, d’adresses vérifiées et de cocons sémantiques ancrés dans vos villes cibles.',
        impact: isEn ? 'Inability to rank outside your immediate physical postal code' : 'Impossibilité d’élargir votre visibilité au-delà de votre rue d’implantation'
      },
      {
        num: '04',
        icon: Star,
        title: isEn ? 'Unmanaged Customer Reviews and Low Social Proof' : 'Déficit d’Avis Clients et Réputation Non Maîtrisée',
        desc: isEn
          ? 'Lack of recent genuine customer reviews or unanswered feedback discourages potential clients and signals low activity to Google ranking systems.'
          : 'Un faible volume d’avis récents ou des retours clients sans réponse officielle freinent la conversion des prospects et pénalisent votre autorité locale.',
        impact: isEn ? 'Low click-through rates and customer hesitation at the point of decision' : 'Réticence des prospects au moment décisif et taux de conversion affaibli'
      }
    ],

    // Deliverables
    deliverablesTag: isEn ? 'TACTICAL IMPLEMENTATION' : 'PLAN D’ACTION LOCAL',
    deliverablesTitle: isEn 
      ? 'Comprehensive Local Search Architecture & Deliverables' 
      : 'Périmètre d’Intervention et Livrables Opérationnels',
    deliverablesSubtitle: isEn
      ? 'Every local SEO engagement provides concrete code-level and profile enhancements engineered to maximize local buyer acquisition.'
      : 'Chaque accompagnement repose sur des interventions techniques et sémantiques précises pour transformer les recherches de proximité en clients concrets.',
    deliverables: [
      {
        icon: Building2,
        num: '01',
        title: isEn ? 'Google Business Profile Master Optimization' : 'Optimisation Complète Google Business Profile',
        desc: isEn
          ? 'Deep configuration of primary and secondary categories, service menus, geocoded photo assets, business hours, and operational attributes.'
          : 'Configuration exhaustive des catégories primaires et secondaires, description optimisée, attributs de services et géolocalisation des photographies.',
        bullets: isEn
          ? ['Primary category calibration', 'Geocoded visual assets audit']
          : ['Calibrage des catégories stratégiques', 'Optimisation des photos et attributs']
      },
      {
        icon: Search,
        num: '02',
        title: isEn ? 'Local Intent Keyword Mapping' : 'Recherche de Mots-Clés Géolocalisés',
        desc: isEn
          ? 'Identification of high-intent local queries combining business offerings with regional modifiers across Moroccan and international target cities.'
          : 'Cartographie des requêtes de proximité combinant vos services et les modificateurs géographiques à Casablanca, Rabat, Tanger et Marrakech.',
        bullets: isEn
          ? ['High commercial proximity intent', 'Local search volume analysis']
          : ['Mots-clés à forte intention d’achat', 'Volume de recherche régional audité']
      },
      {
        icon: Code2,
        num: '03',
        title: isEn ? 'Schema.org LocalBusiness Implementation' : 'Intégration du Balisage Schema.org LocalBusiness',
        desc: isEn
          ? 'Direct implementation of JSON-LD structured data linking physical coordinates, opening hours, accepted currencies, and service boundaries.'
          : 'Intégration dans le code source des données structurées JSON-LD avec coordonnées GPS, horaires d’ouverture et zone de chalandise explicite.',
        bullets: isEn
          ? ['JSON-LD LocalBusiness markup', 'GeoCoordinates & ServiceArea']
          : ['Balisage JSON-LD LocalBusiness', 'Coordonnées GPS et périmètre d’action']
      },
      {
        icon: Layers,
        num: '04',
        title: isEn ? 'Geo-Targeted City Landing Pages' : 'Création de Pages Géolocalisées Dédiées',
        desc: isEn
          ? 'Architecture and deployment of localized landing pages satisfying Google E-E-A-T standards with genuine regional proof and zero repetitive copy.'
          : 'Conception de pages d’atterrissage par ville répondant aux normes E-E-A-T avec preuves réelles d’interventions et zéro contenu dupliqué.',
        bullets: isEn
          ? ['Zero duplicate thin content', 'Regional topical authority silos']
          : ['Zéro contenu dupliqué artificiel', 'Cocons sémantiques régionaux']
      },
      {
        icon: Share2,
        num: '05',
        title: isEn ? 'NAP Consistency & Citation Cleanup' : 'Audit et Uniformisation des Citations NAP',
        desc: isEn
          ? 'Systematic synchronization of Name, Address, and Phone numbers across regional business directories, maps, and trusted data aggregators.'
          : 'Nettoyage des doublons et synchronisation rigoureuse de votre Nom, Adresse et Téléphone sur les annuaires d’autorité et plateformes cartographiques.',
        bullets: isEn
          ? ['100% NAP consistency verified', 'Toxic citation suppression']
          : ['Uniformité NAP 100% vérifiée', 'Suppression des fiches parasites']
      },
      {
        icon: BarChart3,
        num: '06',
        title: isEn ? 'Call Tracking & Conversion Telemetry' : 'Télémétrie d’Appels et Suivi des Conversions',
        desc: isEn
          ? 'Transparent tracking of phone calls, website clicks, and directions requests via Search Console and Google Business Profile insights.'
          : 'Tableaux de bord clairs mesurant les appels directs, les clics vers le site et les demandes d’itinéraire pour évaluer le ROI réel de vos fiches.',
        bullets: isEn
          ? ['Phone calls & direction telemetry', 'Monthly local ROI review']
          : ['Mesure des appels et itinéraires', 'Reporting mensuel orienté rentabilité']
      }
    ],

    // Methodology
    methodTag: isEn ? 'LOCAL ROADMAP' : 'MÉTHODOLOGIE LOCALE EN 4 ÉTAPES',
    methodTitle: isEn ? 'Our 4-Phase Local SEO Deployment Engine' : 'Une Méthode Éprouvée en Quatre Phases',
    methodSubtitle: isEn
      ? 'A structured engineering process designed to secure resilient top rankings on Google Maps and regional search.'
      : 'Un déroulement méthodique pour positionner durablement votre entreprise dans les premiers résultats Google Maps.',
    phases: [
      {
        num: '01',
        title: isEn ? 'Local Audit & Geo-Diagnostic' : 'Audit Local et Diagnostic de Proximité',
        desc: isEn
          ? 'We audit your Google Business Profile, inspect existing citation consistency, analyze regional competitor positioning, and identify technical bottlenecks.'
          : 'Audit complet de votre fiche Google Business, analyse des citations existantes, étude des positions concurrentes et détection des freins d’indexation.',
        deliverable: isEn ? 'Exhaustive local audit report' : 'Rapport d’audit local et cartographie concurrentielle'
      },
      {
        num: '02',
        title: isEn ? 'Signal Optimization & NAP Cleanup' : 'Harmonisation NAP et Optimisation Fiches',
        desc: isEn
          ? 'We calibrate your Google Business Profile attributes, resolve duplicate listings, and enforce strict NAP uniformity across major directory networks.'
          : 'Calibrage complet de votre profil Google Business, suppression des fiches dupliquées et standardisation stricte de vos coordonnées professionnelles.',
        deliverable: isEn ? 'Synchronized profile and citations' : 'Fiches optimisées et annuaires synchronisés'
      },
      {
        num: '03',
        title: isEn ? 'On-Page Code & Local Schema Rollout' : 'Déploiement du Code et Balisage Schema.org',
        desc: isEn
          ? 'Implementation of Schema.org LocalBusiness structured data in your codebase, internal geo-linking updates, and publication of city landing pages.'
          : 'Intégration du balisage Schema.org LocalBusiness, maillage interne géolocalisé et déploiement de pages de villes à haute valeur ajoutée.',
        deliverable: isEn ? 'Local schema and geo landing pages' : 'Balisage JSON-LD et pages géolocalisées'
      },
      {
        num: '04',
        title: isEn ? 'Reputation Strategy & Scaling' : 'Gestion d’Avis et Croissance Continue',
        desc: isEn
          ? 'Setting up ethical review collection workflows, tracking local pack rankings across radius circles, and ongoing seasonal keyword tuning.'
          : 'Mise en place d’un protocole de collecte d’avis clients vérifiés, suivi hebdomadaire des positions sur carte et ajustements algorithmiques continus.',
        deliverable: isEn ? 'Review protocol & Telemetry dashboard' : 'Protocole d’avis et tableaux de bord de conversion'
      }
    ],

    // Sibling services
    siblingsTag: isEn ? 'COMPLEMENTARY CAPABILITIES' : 'SERVICES COMPLÉMENTAIRES',
    siblingsTitle: isEn ? 'Explore Related Specialized Services' : 'Expertises Complémentaires Liées',
    siblingsSubtitle: isEn
      ? 'Strengthen your broader search strategy with synergistic technical and development capabilities.'
      : 'Consultez nos prestations ciblées pour approfondir chaque volet de votre écosystème web.',
    siblings: [
      {
        icon: Search,
        title: isEn ? 'SEO Strategy & Consulting Hub' : 'Hub Stratégie SEO & Acquisition',
        url: isEn ? '/en/seo/' : '/seo/',
        desc: isEn ? 'Global organic search architecture, commercial intent clustering, and compound business growth.' : 'Stratégie globale de référencement naturel, cocons sémantiques et croissance Google pérenne.'
      },
      {
        icon: Zap,
        title: isEn ? 'Comprehensive SEO Audit' : 'Audit SEO au Maroc',
        url: isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/',
        desc: isEn ? 'Exhaustive evaluation of technical crawl health, indexability, and competitive market positioning.' : 'Diagnostic chirurgical de vos freins techniques, de l’indexabilité et des opportunités commerciales.'
      },
      {
        icon: Code2,
        title: isEn ? 'Technical SEO & Performance' : 'SEO Technique et Performance Web',
        url: isEn ? '/en/seo/technical-seo/' : '/seo/referencement-technique/',
        desc: isEn ? 'Crawl budget optimization, JavaScript rendering solutions, and Core Web Vitals 90+ speeds.' : 'Résolution des freins d’indexation, optimisation du crawl Googlebot et vitesse d’affichage.'
      },
      {
        icon: BarChart3,
        title: isEn ? 'Bespoke Web Development' : 'Développement Web sur Mesure',
        url: isEn ? '/en/web-development/custom-development/' : '/web-development/custom-development/',
        desc: isEn ? 'Modern React and TypeScript web engineering crafted with zero runtime bloat and native speed.' : 'Conception de plateformes web réactives et rapides en React et TypeScript adaptées à vos besoins.'
      }
    ],

    // FAQs
    faqTag: isEn ? 'LOCAL SEO FAQS' : 'QUESTIONS FRÉQUENTES SUR LE SEO LOCAL',
    faqTitle: isEn ? 'Frequently Asked Questions on Local SEO' : 'Questions Fréquentes sur le Référencement Local',
    faqs: [
      {
        q: isEn ? 'How long does it take to rank in the Google Maps Pack?' : 'Combien de temps faut-il pour intégrer le Pack Local Google Maps ?',
        a: isEn 
          ? 'Profile optimizations and NAP citation corrections often yield noticeable rank improvements within 4 to 8 weeks. Establishing dominant positions for competitive commercial categories typically consolidates over 3 to 6 months as review authority builds.'
          : 'Les premières améliorations sur Google Maps et dans les recherches géolocalisées apparaissent généralement entre 4 et 8 semaines après la correction des données NAP et l’optimisation des fiches. L’ancrage solide dans le Top 3 pour les secteurs concurrentiels se consolide entre 3 et 6 mois.'
      },
      {
        q: isEn ? 'What is NAP and why is it essential for local rankings?' : 'Qu’est-ce que le NAP et pourquoi est-il déterminant en SEO local ?',
        a: isEn
          ? 'NAP stands for Name, Address, and Phone number. Google algorithms evaluate your business information across dozens of directories. Inconsistencies create algorithmic doubt, whereas 100% uniformity establishes high location confidence.'
          : 'NAP correspond à l’acronyme anglais pour Nom, Adresse et Téléphone. Les algorithmes de Google comparent ces trois données sur l’ensemble du web. Des informations strictement identiques sur tous les annuaires renforcent l’autorité et la légitimité géographique de votre entreprise.'
      },
      {
        q: isEn ? 'Can my business rank in cities where I do not have a physical office?' : 'Puis-je me positionner dans des villes où je ne possède pas de bureau physique ?',
        a: isEn
          ? 'Yes. Through structured service-area configuration in Google Business Profile and dedicated geo-targeted landing pages featuring genuine project references and localized Schema.org markup, we expand your regional reach legitimately.'
          : 'Oui. Grâce à la configuration des zones desservies dans Google Business Profile et au déploiement de pages de villes intégrant le balisage Schema.org et des références concrètes d’interventions, votre entreprise capte les clients des agglomérations voisines sans enfreindre les consignes Google.'
      },
      {
        q: isEn ? 'How do customer reviews impact local rankings?' : 'Quel est l’impact des avis clients sur le positionnement Google Maps ?',
        a: isEn
          ? 'Reviews are a major local ranking factor. Google assesses review velocity, overall score, sentiment keywords in client feedback, and owner responses. We provide an ethical workflow to steadily collect genuine 5-star reviews.'
          : 'Les avis constituent l’un des trois critères majeurs du classement local. Google analyse la régularité des publications, la note moyenne, les mots-clés contenus dans les retours clients et vos réponses professionnelles. Nous mettons en place un protocole éthique pour développer vos avis 5 étoiles.'
      },
      {
        q: isEn ? 'Do I need both a website and a Google Business Profile?' : 'Un site web est-il indispensable si je possède déjà une fiche Google Maps ?',
        a: isEn
          ? 'Absolutely. Your website acts as the primary authority anchor validating your Google Business Profile. Code-level LocalBusiness Schema markup and localized landing pages directly reinforce your map rankings and capture searches beyond maps.'
          : 'Absolument. Votre site internet sert d’ancre d’autorité principale pour valider votre fiche Google Maps. Le balisage LocalBusiness dans le code et les pages de services thématiques renforcent directement vos positions sur carte tout en captant les recherches web traditionnelles.'
      },
      // French-only answers to the Moroccan queries seen in Search Console (GSC, Dec 2026).
      ...(isEn ? [] : [
        {
          q: 'Comment optimiser sa fiche Google My Business au Maroc ?',
          a: 'Google My Business s’appelle désormais Google Business Profile, mais le travail reste le même. On choisit la catégorie principale la plus précise, on complète les catégories secondaires, la description, les horaires, les zones desservies et les services, puis on ajoute des photos réelles de l’entreprise. Le nom, l’adresse et le téléphone doivent être strictement identiques sur la fiche, le site et les annuaires marocains. Enfin, on sollicite des avis clients et on y répond, en français ou en arabe selon votre clientèle.'
        },
        {
          q: 'Intervenez-vous en SEO local à Casablanca, Rabat, Marrakech ou Tanger ?',
          a: 'Oui. J’accompagne des entreprises dans tout le Maroc, à distance et depuis Casablanca. La méthode est la même partout, mais les recherches changent d’une ville à l’autre : à Marrakech, le tourisme, la restauration et l’hébergement pèsent lourd ; à Casablanca et Rabat, les services professionnels et le B2B dominent ; à Tanger, la logistique et l’industrie. L’audit local part donc des requêtes réelles de votre ville et de votre secteur.'
        }
      ])
    ],

    // Final CTA
    ctaBoxTag: isEn ? 'LOCAL SEARCH DOMINANCE' : 'DOMINEZ VOTRE MARCHÉ LOCAL',
    ctaBoxTitle: isEn ? 'Ready to Capture High-Intent Nearby Customers on Google?' : 'Prêt à Capter les Clients de Votre Région sur Google ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic consultation with Yassine Chouraichi. We will analyze your local visibility across target locations and map out a clear path to Google Map Pack dominance.'
      : 'Échangeons directement sur votre projet avec Yassine Chouraichi. Nous analyserons votre visibilité actuelle sur Google Maps et identifierons les requêtes de proximité les plus rentables pour votre activité.',
    ctaBoxButton: isEn ? 'Schedule a Local Strategy Session' : 'Demander une consultation locale'
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] flex flex-col font-sans">
      {/* 1. Breadcrumb Navigation */}
      <nav 
        aria-label="Fil d'ariane" 
        className="max-w-6xl mx-auto w-full px-6 sm:px-8 py-1.5 sm:py-2 text-xs text-[#525650]"
      >
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <a 
              href={isEn ? '/en/' : '/'} 
              onClick={(e) => { e.preventDefault(); onNavigate(isEn ? '/en/' : '/'); }} 
              className="hover:text-[#171916] transition-colors cursor-pointer"
            >
              {isEn ? 'Home' : 'Accueil'}
            </a>
          </li>
          <li aria-hidden="true" className="text-[#6E736B]">/</li>
          <li>
            <a 
              href={isEn ? '/en/seo/' : '/seo/'} 
              onClick={(e) => { e.preventDefault(); onNavigate(isEn ? '/en/seo/' : '/seo/'); }} 
              className="hover:text-[#171916] transition-colors cursor-pointer"
            >
              {isEn ? 'SEO Services' : 'Services SEO'}
            </a>
          </li>
          <li aria-hidden="true" className="text-[#6E736B]">/</li>
          <li>
            <span className="text-[#276A3C] font-semibold">
              {isEn ? 'Local SEO Services' : 'SEO Local au Maroc'}
            </span>
          </li>
        </ol>
      </nav>

      {/* 2. Hero Section: High Impact 2-Column Responsive Layout */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-3 pb-12 md:pt-6 md:pb-16 max-w-7xl mx-auto w-full overflow-hidden lg:overflow-visible">
        {/* Background Subtle Ambient Glow */}
        <div
          className="absolute top-1/3 right-1/4 w-[540px] h-[540px] bg-[#92CC64]/12 rounded-full blur-3xl pointer-events-none -z-10"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Heading with Word Coloring & High-Conversion Actions */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Hero category badge permanently eradicated */}

            {/* High Impact Colored Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.1rem] font-extrabold tracking-tight text-[#171916] leading-[1.12] mb-5 text-balance">
              {isEn ? (
                <>
                  Dominate local search results and connect with{' '}
                  <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                    high intent nearby customers
                  </span>{' '}
                  <span className="relative inline-block sm:whitespace-nowrap">
                    <span className="relative z-10 text-[#171916]">on Google Maps.</span>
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
                  Référencement local au{' '}
                  <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                    Maroc & Casablanca
                  </span>{' '}
                  <span className="relative inline-block sm:whitespace-nowrap">
                    <span className="relative z-10 text-[#171916]">: Google Maps & Pack Local.</span>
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

            <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-7 max-w-xl">
              {content.heroSubtitle}
            </p>

            {/* Conversion Actions with Optimized Secondary Button (Responsive Wrapping) */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 w-full sm:w-auto mb-7">
              <Button
                variant="primary"
                size="lg"
                withGlow={true}
                icon={<ArrowRight className="w-4 h-4 text-[#171916]" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                href={bookingPath}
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
                {isEn ? 'Explore Local SEO Pricing' : 'Consulter les tarifs SEO local'}
              </Button>
            </div>

            {/* 3 Executive Trust Micro Indicators */}
            <div className="pt-4 border-t border-[#E8EAE5] w-full grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Verified Profiles' : 'Fiches Validées'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'Google Business Profile' : 'Google Business Profile'}
                </span>
              </div>
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Pack Local Top 3' : 'Pack Local Top 3'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'High buyer-intent' : 'Recherches de proximité'}
                </span>
              </div>
              <div>
                <span className="block text-xs font-bold text-[#171916]">
                  {isEn ? 'Qualified Inbound' : 'Clients Qualifiés'}
                </span>
                <span className="text-[11px] text-[#525650]">
                  {isEn ? 'Direct calls & routes' : 'Appels et itinéraires'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Local SEO Google Maps Visual with Ambient Glassy Blobs & Motion */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end w-full">
            <LocalSeoHeroVisual lang={lang} />
          </div>
        </div>

        {/* 3. Proof Stats Grid (Clean Minimalist Radix / Shadcn Style) */}
        <div ref={statsRef} className="relative mt-12 lg:mt-16 pt-10 border-t border-[#E8EAE5]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {content.stats.map((stat, idx) => {
              const StatIcon = idx === 0 ? TrendingUp : idx === 1 ? MapPin : ShieldCheck;
              return (
                <div 
                  key={idx} 
                  className="bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#C8E5B4] hover:shadow-[0_8px_30px_rgba(23,25,22,0.04)] transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F1F2EE] text-[#525650] text-xs font-mono font-medium border border-[#E8EAE5]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
                        {stat.badge}
                      </span>
                      <StatIcon className="w-4 h-4 text-[#70756D] group-hover:text-[#276A3C] transition-colors" />
                    </div>

                    <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#171916] tracking-tight mb-2">
                      {stat.value}
                    </div>
                    
                    <div className="font-bold text-sm sm:text-base text-[#171916] mb-1.5 leading-snug group-hover:text-[#276A3C] transition-colors">
                      {stat.label}
                    </div>
                  </div>

                  <div className="text-xs text-[#525650] leading-relaxed pt-3 mt-3 border-t border-[#E8EAE5]">
                    {stat.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Client Bottlenecks Section: Rich Diagnostics & Contrast */}
      <section ref={bottlenecksRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5] relative overflow-hidden">
        {/* Subtle Ambient Dot Grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.25]"
          style={{
            backgroundImage: `radial-gradient(#171916 0.75px, transparent 0.75px)`,
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        {/* Ambient mint glow */}
        <div
          className="absolute top-1/4 right-10 w-96 h-96 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.bottlenecksTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.bottlenecksTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
              {content.bottlenecksDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.bottlenecks.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div 
                  key={idx} 
                  className="p-6 sm:p-7 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#D4D7CE] transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-semibold text-[#70756D]">
                        {item.num}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#E8EAE5] text-[#525650] flex items-center justify-center group-hover:text-[#171916] transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-4">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E8EAE5] text-xs font-medium text-[#276A3C] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950] shrink-0" />
                    <span>{item.impact}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Deliverables Section: 6 High-Value Tactical Deliverables */}
      <section ref={deliverablesRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div
          className="absolute top-1/3 left-10 w-80 h-80 bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-2xl mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.deliverablesTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.deliverablesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.deliverablesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {content.deliverables.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div 
                key={idx} 
                className="bg-white p-6 sm:p-7 rounded-2xl border border-[#E8EAE5] shadow-xs hover:border-[#C8E5B4] hover:shadow-[0_8px_30px_rgba(23,25,22,0.04)] transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#F1F2EE] border border-[#E8EAE5] text-[#171916] flex items-center justify-center group-hover:bg-[#EBF6E4] group-hover:text-[#276A3C] group-hover:border-[#C8E5B4] transition-colors">
                      <IconComponent className="w-4.5 h-4.5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#70756D]">
                      {item.num}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-5">
                    {item.desc}
                  </p>
                </div>

                {/* Concrete Deliverable Bulletpoints */}
                <div className="pt-3.5 border-t border-[#E8EAE5] space-y-1.5">
                  {item.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="flex items-center gap-2 text-xs text-[#171916] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7A1F] shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Four-Phase Methodology: Clean Obsidian Stepper Architecture */}
      <section id="methodologie" ref={methodologyRef} className="bg-[#171B19] text-white py-20 md:py-28 relative overflow-hidden">
        {/* Subtle Ambient Obsidian Light */}
        <div
          className="absolute top-1/4 left-1/3 w-[500px] h-[350px] bg-[#92CC64]/10 rounded-full blur-[140px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Ambient Subtle Dotted Canvas Grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.08]"
          style={{
            backgroundImage: `radial-gradient(rgba(244, 250, 240, 0.8) 0.75px, transparent 0.75px)`,
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#92CC64] text-xs font-mono font-medium tracking-wide mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#92CC64]" />
              <span>{content.methodTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-4">
              {content.methodTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#9CA39B] leading-relaxed">
              {content.methodSubtitle}
            </p>
          </div>

          {/* Stepper Pipeline Grid (No background line cutting cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {content.phases.map((phase, idx) => (
              <div 
                key={idx} 
                className="bg-[#1C201D] border border-white/10 hover:border-[#92CC64]/50 p-6 sm:p-7 rounded-2xl transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  {/* Clean Minimalist Phase Step Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[#92CC64] font-mono text-xs font-semibold">
                      Phase {phase.num}
                    </span>
                    <span className="text-[11px] font-mono text-white/65">0{idx + 1}/04</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white mb-2 group-hover:text-[#92CC64] transition-colors leading-snug">
                    {phase.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#9CA39B] leading-relaxed mb-6">
                    {phase.desc}
                  </p>
                </div>

                {/* Step Deliverable */}
                <div className="pt-3.5 border-t border-white/10 flex items-center gap-2 text-xs text-[#92CC64] font-medium">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{phase.deliverable}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6a. SERP Deep-Dive (FR): 3 Local Pack Pillars, 8-Point GBP Maroc Checklist & Multi-City ROI */}
      {!isEn && (
        <>
          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  ALGORITHME GOOGLE MAPS &amp; RECHERCHE IA
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Comment Google Classe les Entreprises dans le Pack Local au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Contrairement au{' '}
                  <a
                    href="/seo/seo-maroc/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/seo-maroc/'); }}
                    className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                  >
                    référencement naturel national au Maroc
                  </a>
                  , le Pack Local Google Maps (Top 3) et les réponses locales des moteurs d’IA (Google AI Overviews, ChatGPT Search) reposent sur trois piliers algorithmiques précis :
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    num: '01',
                    title: 'Pertinence (Relevance)',
                    desc: 'Adéquation exacte entre la requête de l’utilisateur (« cabinet comptable Casablanca », « clinique dentaire Rabat »), vos catégories Google Business Profile et le contenu sémantique de vos pages locales.',
                  },
                  {
                    num: '02',
                    title: 'Distance (Proximity)',
                    desc: 'Proximité géographique entre le mobile du prospect et votre adresse vérifiée ou votre zone de chalandise déclarée dans votre fiche et votre balisage Schema LocalBusiness.',
                  },
                  {
                    num: '03',
                    title: 'Proéminence (Prominence)',
                    desc: 'Notoriété locale mesurée par la régularité et la note de vos avis clients Google, la cohérence de vos citations NAP sur les annuaires marocains et l’autorité SEO de votre site web.',
                  },
                ].map((pillar) => (
                  <div key={pillar.num} className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-6">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#EBF6E4] text-[#276A3C] font-mono text-xs font-bold mb-3">
                      {pillar.num}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#171916] mb-2">{pillar.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{pillar.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-[#FAFAF8] border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  FICHE GOOGLE MY BUSINESS / GBP MAROC
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Checklist en 8 Points pour Optimiser Votre Fiche Google Business Profile au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Voici les leviers opérationnels que nous déployons sur chaque fiche Google Business Profile (ex-Google My Business) pour maximiser vos appels entrants et demandes d’itinéraire :
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: '1. Catégorie principale ultra-ciblée + catégories secondaires', desc: 'Sélection de la catégorie exacte utilisée par le Top 3 Maps de votre secteur sans dilution sémantique.' },
                  { title: '2. Cohérence NAP stricte (Nom, Adresse, Téléphone)', desc: 'Formatage identique (+212, rue, code postal) entre la fiche GBP, le footer du site et les annuaires marocains.' },
                  { title: '3. Catalogue détaillé des services & zones desservies', desc: 'Rédaction de chaque prestation avec vocabulaire client réel (français et requêtes courantes au Maroc).' },
                  { title: '4. Photographies réelles & visuels géocontextualisés', desc: 'Ajout régulier de photos authentiques (locaux, équipe, réalisations) remplaçant les images génériques.' },
                  { title: '5. Google Posts & actualités locales récurrentes', desc: 'Publication d’offres, études de cas et actualités pour signaler une activité commerciale vivante à Google.' },
                  { title: '6. Questions / Réponses (Q&A) pré-remplies', desc: 'Anticipation des objections fréquentes (horaires, parking, devis, zones d’intervention) directement sur la fiche.' },
                  { title: '7. Protocole éthique d’avis clients & réponses optimisées', desc: 'Séquence de collecte d’avis vérifiés après prestation et réponses systématiques intégrant naturellement vos services.' },
                  { title: '8. Lien site web balisé UTM & suivi ROI des appels', desc: 'Traçage précis dans Google Analytics et Search Console des clics GBP, appels téléphoniques et conversions.' },
                ].map((item, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-[#E8EAE5] p-5 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#276A3C] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#171916] mb-1">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="py-14 md:py-20 bg-white border-t border-[#E8EAE5]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl mb-10">
                <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-[#276A3C] mb-2">
                  ANCRAGE RÉGIONAL &amp; MULTI-VILLES MAROC
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171916] tracking-tight mb-3">
                  Déploiement SEO Local à Casablanca, Rabat, Marrakech &amp; Tanger
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Chaque bassin économique marocain présente une intensité concurrentielle distincte. Nous adaptons votre architecture locale sans jamais créer de pages satellites dupliquées, et vous guidons sur les{' '}
                  <a
                    href="/seo/tarifs-consultant-seo/"
                    onClick={(e) => { e.preventDefault(); onNavigate('/seo/tarifs-consultant-seo/'); }}
                    className="font-semibold text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] hover:text-[#171916]"
                  >
                    tarifs d’accompagnement SEO au Maroc
                  </a>{' '}
                  adaptés à votre zone.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { city: 'Casablanca', focus: 'Maârif, Anfa, Sidi Maârouf, CFC : forte concurrence B2B, cabinets, cliniques et services premium exigeant une autorité locale solide.' },
                  { city: 'Rabat & Salé', focus: 'Services professionnels, santé, conseil, formation et secteur institutionnel : requêtes qualifiées à forte intention de prise de rendez-vous.' },
                  { city: 'Marrakech & Agadir', focus: 'Tourisme, hôtellerie, immobilier, restauration et bien-être : poids décisif des photos, avis multilingues (FR/EN) et Google Maps mobile.' },
                  { city: 'Tanger & Nord', focus: 'Industrie, logistique, immobilier neuf et services B2B : opportunités rapides sur des requêtes locales encore sous-optimisées.' },
                ].map((c) => (
                  <div key={c.city} className="rounded-2xl border border-[#E8EAE5] bg-[#FAFAF8] p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-[#276A3C]" />
                      <h3 className="font-display text-base font-bold text-[#171916]">{c.city}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{c.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* 6b. Local SEO Investment Transparency Anchor (Enhanced UI / UX & Magnetic Animations) */}
      <section ref={pricingAnchorRef} className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="relative rounded-3xl overflow-hidden border border-[#D5E8CB] hover:border-[#92CC64] bg-gradient-to-br from-[#FAFAF8] via-white to-[#F2F8EE] p-4 sm:p-8 md:p-12 shadow-[0_12px_40px_rgba(39,106,60,0.06)] hover:shadow-[0_20px_50px_rgba(39,106,60,0.12)] transition-all duration-300 group">
          {/* Subtle Ambient Radial Lighting Flares */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#92CC64]/15 rounded-full blur-3xl pointer-events-none group-hover:scale-125 group-hover:bg-[#92CC64]/25 transition-all duration-500" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-[#276A3C]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              {/* Header Badges: Category Pill + Standout Entry Price Tag */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider shadow-2xs max-w-full">
                  <span className="w-2 h-2 rounded-full bg-[#7DB950] animate-pulse shrink-0" />
                  <span className="truncate">
                    {isEn ? 'Local Search Investment & Rates' : 'Investissement & Tarifs Référencement Local'}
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
                {isEn ? 'Dominate Your Region Starting from 1,500 DH' : 'Développez Votre Visibilité Locale dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From one-time Google Business Profile verification to comprehensive regional citation dominance, check our transparent{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      local SEO pricing
                    </a>{' '}
                    or simulate your investment tailored to your target cities.
                  </>
                ) : (
                  <>
                    De l’optimisation ponctuelle de fiche Maps à la domination régionale multi-villes, découvrez les{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs du référencement local
                    </a>{' '}
                    ou estimez votre budget adapté à votre zone de chalandise.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Fixed transparent scopes' : 'Grille tarifaire sans frais cachés'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <Calculator className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Interactive cost estimator' : 'Simulateur budgétaire immédiat'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-[11px] sm:text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors max-w-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#276A3C] shrink-0" />
                  <span className="truncate">{isEn ? 'Free 30-min strategy audit' : 'Consultation offerte (30 min)'}</span>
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
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" />}
                iconPosition="right"
                iconAnimation="horizontal"
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer justify-center"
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

      {/* 7. Strategic Sibling Links: High-Engagement Previews */}
      <section ref={siblingsRef} className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 relative">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
            <span>{content.siblingsTag}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
            {content.siblingsTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
            {content.siblingsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {content.siblings.map((sib, idx) => {
            const Icon = sib.icon;
            return (
              <a 
                key={idx} 
                href={sib.url}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(sib.url);
                }}
                className="bg-white p-7 sm:p-8 rounded-3xl border border-[#E8EAE5] hover:border-[#92CC64] shadow-[0_4px_20px_rgba(23,25,22,0.03)] hover:shadow-[0_16px_40px_rgba(146,204,100,0.15)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
              >
                {/* Top highlight line */}
                <div 
                  className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#92CC64] transition-colors duration-300" 
                  aria-hidden="true"
                />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] flex items-center justify-center group-hover:bg-[#92CC64] group-hover:text-[#171916] transition-colors duration-200 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#92CC64] transition-transform duration-200 group-hover:translate-x-1.5" />
                  </div>

                  <h3 className="text-lg font-bold text-[#171916] mb-2 group-hover:text-[#276A3C] transition-colors">
                    {sib.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#525650] leading-relaxed mb-6">
                    {sib.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1F2EE] group-hover:bg-[#92CC64] text-[#171916] font-bold text-xs transition-all duration-200 self-start shadow-xs group-hover:shadow-[0_4px_12px_rgba(146,204,100,0.25)]">
                  <span>{isEn ? 'Explore this service' : 'Consulter cette prestation'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-10 pt-6 border-t border-[#E8EAE5] flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm">
          {(isEn
            ? [
                { url: '/en/seo/seo-morocco/', label: 'Nationwide SEO strategy in Morocco' },
                { url: '/en/seo/keyword-research-content/', label: 'Local keyword research & content clusters' },
                { url: '/en/seo/geo-ai-search/', label: 'AI search visibility (GEO) for local businesses' },
                { url: '/en/seo/international-seo/', label: 'Multilingual & international SEO' },
              ]
            : [
                { url: '/seo/recherche-mots-cles-contenu/', label: 'Recherche de mots-clés locaux et contenu SEO' },
                { url: '/seo/geo-recherche-ia/', label: 'Référencement IA (GEO) pour entreprises locales' },
                { url: '/seo/seo-maroc/', label: 'Stratégie SEO nationale au Maroc' },
                { url: '/blog/fiche-google-my-business-maroc/', label: 'Guide complet : fiche Google My Business Maroc' },
              ]
          ).map((item) => (
            <a
              key={item.url}
              href={item.url}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.url);
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#171916] hover:text-[#276A3C] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#276A3C]" />
            </a>
          ))}
        </div>
      </section>

      {/* 8. FAQs Accordion */}
      <section ref={faqRef} className="bg-white py-16 md:py-24 border-y border-[#E8EAE5]">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7DB950]" />
              <span>{content.faqTag}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
              {content.faqTitle}
            </h2>
          </div>

          <div className="space-y-4">
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-[#E8EAE5] overflow-hidden transition-all duration-200 hover:border-[#92CC64]/60"
                >
                  <button type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left bg-[#FAFAF8] hover:bg-[#F5F6F2] transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="font-bold text-sm sm:text-base text-[#171916] pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-[#525650] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#3F7A1F]' : ''}`} />
                  </button>
                    <div hidden={!isOpen} className="p-5 sm:p-6 bg-white border-t border-[#E8EAE5] text-xs sm:text-sm text-[#525650] leading-relaxed animate-in fade-in duration-150">
                      {faq.a}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Final CTA Conversion Box: Revitalized Magnetic Centerpiece (Responsive Mobile Optimization) */}
      <section ref={ctaRef} className="py-16 md:py-24 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 w-full">
        <div className="bg-[#171B19] rounded-3xl p-6 sm:p-12 md:p-16 text-center text-white relative overflow-hidden shadow-[0_24px_60px_rgba(23,25,22,0.25)] border border-white/10">
          {/* Ambient Pulsing Green Aura */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-r from-[#92CC64]/24 via-[#7DB950]/18 to-transparent rounded-full blur-[120px] pointer-events-none animate-pulse"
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
                  Ready to Build a{' '}
                  <span className="text-[#92CC64]">
                    Dominant Google Maps Footprint
                  </span>{' '}
                  in Your Region?
                </>
              ) : (
                <>
                  Prêt à Développer Votre{' '}
                  <span className="text-[#92CC64]">
                    Visibilité Google Maps
                  </span>{' '}
                  dans Votre Région ?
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
                icon={<ArrowRight className="w-4 h-4 text-[#171916] shrink-0" strokeWidth={2.4} />}
                iconPosition="right"
                iconAnimation="horizontal"
                href={bookingPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(bookingPath);
                }}
                className="w-full sm:w-auto max-w-full text-xs sm:text-sm md:text-[15px] px-4 sm:px-7 h-auto min-h-[48px] sm:h-14 py-3 sm:py-0 whitespace-normal sm:whitespace-nowrap text-center leading-snug shadow-[0_4px_24px_rgba(146,204,100,0.25)]"
              >
                {isEn ? (
                  <>
                    <span className="hidden sm:inline">Book Free 30-Min Strategy Call</span>
                    <span className="sm:hidden">Book Free 30-Min Call</span>
                  </>
                ) : (
                  <>
                    <span className="hidden sm:inline">Réserver votre consultation stratégique (30 min offertes)</span>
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
                <span>{isEn ? 'Google Business Profile Audit' : 'Audit préalable de votre fiche Maps'}</span>
              </span>
              <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
                <span>{isEn ? 'Geo-Targeted Action Plan' : 'Plan d’action régional concret'}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

