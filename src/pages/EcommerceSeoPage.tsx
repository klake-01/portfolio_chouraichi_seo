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
  Sparkles,
  ShoppingCart,
  Check,
  Tag,
  Package,
  Activity,
  Filter,
  Eye,
  SlidersHorizontal,
  Calculator
} from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { EcommerceSeoHeroVisual } from '../components/EcommerceSeoHeroVisual';

interface EcommerceSeoPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  onOpenContact: () => void;
}

export const EcommerceSeoPage: React.FC<EcommerceSeoPageProps> = ({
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
  const seoAuditPath = isEn ? '/en/seo/seo-audit/' : '/seo/audit-seo/';
  const parentSeoPath = isEn ? '/en/seo/' : '/seo/';

  const content = {
    h1: isEn 
      ? 'Transform organic search traffic into recurring revenue for your online store.'
      : 'Référencement Site E-commerce au Maroc : Architecture Catalogue, Fiches Produits & Ventes',
    heroSubtitle: isEn
      ? 'I am Yassine CHOURAICHI, a senior SEO consultant and web software engineer. I resolve faceted crawl waste, optimize category architecture for high-intent transactional queries, and deploy rich Merchant schemas that convert searchers into paying buyers.'
      : 'Je suis Yassine CHOURAICHI, consultant SEO e-commerce et développeur web au Maroc. J’optimise vos boutiques Shopify, WooCommerce et PrestaShop : architecture de catégories, contrôle des filtres à facettes, balisage Schema Product (MAD) et ventes organiques durables.',
    ctaPrimary: isEn ? 'Audit My Online Store' : 'Auditer ma boutique e-commerce',
    stats: [
      {
        num: '+215%',
        label: isEn ? 'Average Organic Revenue Growth' : 'Croissance Moyenne du CA Organique',
        desc: isEn ? 'Measured across e-commerce client stores within 6 months of category and crawl restructuring' : 'Constatée sur nos boutiques clientes 6 mois après restructuration des catégories',
        icon: <TrendingUp className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: '74%',
        label: isEn ? 'Crawl Budget Waste Eliminated' : 'Budget de Crawl Préservé',
        desc: isEn ? 'Through strict canonicalization and dynamic noindex rules on faceted filter permutations' : 'Grâce au verrouillage canonique et noindex des combinaisons de facettes',
        icon: <Filter className="w-4 h-4 text-[#276A3C]" />
      },
      {
        num: 'Top 3',
        label: isEn ? 'Category Commercial Dominance' : 'Domination des Catégories Cibles',
        desc: isEn ? 'Systematic high positions on competitive transactional search terms with buyer intent' : 'Positionnement durable sur les requêtes d’achat stratégiques à forte marge',
        icon: <Package className="w-4 h-4 text-[#276A3C]" />
      }
    ],
    ctaBoxTag: isEn ? 'CUSTOM ECOMMERCE STRATEGY' : 'STRATÉGIE E-COMMERCE SUR MESURE',
    ctaBoxTitle: isEn
      ? 'Ready to Scale Your Online Store Sales with Sustainable Organic SEO?'
      : 'Prêt à Accélérer les Ventes de Votre Boutique en Ligne Grâce au SEO ?',
    ctaBoxDesc: isEn
      ? 'Schedule a direct strategic session with Yassine CHOURAICHI. We will analyze your catalog architecture, diagnose crawl efficiency, and reveal high-margin search growth opportunities.'
      : 'Échangeons directement lors d’une consultation stratégique de 30 minutes avec Yassine CHOURAICHI pour diagnostiquer votre catalogue et identifier vos gisements de ventes inexploités.'
  };

  const breadcrumbs = [
    { label: isEn ? 'Home' : 'Accueil', path: isEn ? '/en/' : '/' },
    { label: isEn ? 'SEO Services' : 'Services SEO', path: parentSeoPath },
    { label: isEn ? 'E-commerce SEO Services' : 'Référencement Site E-commerce Maroc', path: isEn ? '/en/seo/ecommerce-seo/' : '/seo/seo-ecommerce/' },
  ];

  const bottlenecks = [
    {
      num: '01',
      title: isEn ? 'Faceted Navigation Traps & Duplicate Parameter Sprawl' : 'Trappes de Crawl et Prolifération des Paramètres de Facettes',
      desc: isEn
        ? 'Filter combinations for size, color, and price multiply into thousands of useless URLs, exhausting your crawl budget while primary commercial categories remain unindexed.'
        : 'Les combinaisons infinies de filtres de taille, couleur et prix génèrent des milliers d’URLs redondantes qui saturent les robots Google au détriment de vos catégories reines.',
      impact: isEn ? 'Wasted bot resources and delayed product indexation' : 'Gaspillage du budget de crawl et indexation ralentie'
    },
    {
      num: '02',
      title: isEn ? 'Thin Content & Manufacturer Description Duplication' : 'Fiches Produits Dupliquées et Textes Fournisseurs Génériques',
      desc: isEn
        ? 'Reusing generic supplier descriptions across hundreds of SKUs triggers automated quality filters, preventing product pages from competing against larger retail marketplaces.'
        : 'Recopier les descriptions constructeurs sur des centaines de références déclenche les filtres algorithmiques et empêche vos fiches de rivaliser avec les places de marché.',
      impact: isEn ? 'Depressed ranking power across entire product catalog' : 'Relégation dans les profondeurs des résultats de recherche'
    },
    {
      num: '03',
      title: isEn ? 'Poor Handling of Out-of-Stock and Expired Products' : 'Gestion Destructrice des Ruptures de Stock et Produits Épuisés',
      desc: isEn
        ? 'Deleting discontinued products causes sudden 404 error spikes, destroying hard-earned page authority and frustrating shoppers ready to purchase.'
        : 'Supprimer brutalement les articles indisponibles génère des vagues d’erreurs 404, anéantissant l’autorité acquise et renvoyant vos clients vers vos concurrents.',
      impact: isEn ? 'Permanent loss of backlinks and customer bounce spikes' : 'Perte définitive de jus SEO et abandon de panier immédiat'
    },
    {
      num: '04',
      title: isEn ? 'Missing Schema.org Merchant & Rich Snippet Badging' : 'Absence de Balisage Schema Merchant et Avis Étoilés SERP',
      desc: isEn
        ? 'Without structured Product, Offer, and AggregateRating data, your search results lack visible prices, stock status, and star ratings that drive click-through rates.'
        : 'Sans balisage structuré Product, Offer et AggregateRating, vos résultats apparaissent sans prix, sans statut de stock et sans notes étoiles, faisant chuter le taux de clic.',
      impact: isEn ? 'Lower CTR on Google compared to enriched competitors' : 'Déficit d’attractivité face aux annonces enrichies concurrentes'
    }
  ];

  const ecommercePillars = [
    {
      title: isEn ? 'Category Taxonomy & Siloed Internal Linking' : 'Architecture des Catégories & Siloing E-Commerce',
      desc: isEn
        ? 'Strategic restructuring of catalog levels into hermetic semantic silos that channel search equity directly to revenue-generating category hubs.'
        : 'Structuration méthodique de votre catalogue en silos étanches pour acheminer l’autorité vers vos pages de catégories mères et filles les plus rentables.',
      deliverables: isEn
        ? ['Topical silo category map', 'Breadcrumb navigation schema', 'Cross-sell equity architecture', 'Faceted internal linking guidelines']
        : ['Cartographie des silos thématiques', 'Balisage fil d’Ariane hiérarchique', 'Règles de maillage cross-selling', 'Protocole de liens internes sur facettes']
    },
    {
      title: isEn ? 'Faceted Navigation & Strict Crawl Budget Control' : 'Maîtrise des Facettes & Préservation du Budget de Crawl',
      desc: isEn
        ? 'Implementation of intelligent URL parameter handling, self-referencing canonicals, dynamic noindex rules, and AJAX facet rendering to protect Googlebot bandwidth.'
        : 'Déploiement d’une gestion chirurgicale des paramètres d’URL, canoniques strictes, directives noindex conditionnelles et rendu asynchrone des filtres.',
      deliverables: isEn
        ? ['Faceted URL governance matrix', 'Robots.txt crawl directive rules', 'Canonical tag automated protocol', 'High-intent facet indexation strategy']
        : ['Matrice de gouvernance des filtres', 'Directives robots.txt optimisées', 'Protocole de balises canoniques', 'Sélection des facettes à fort volume à indexer']
    },
    {
      title: isEn ? 'Product Page Optimization & Merchant Rich Snippets' : 'Optimisation Fiches Produits & Balisage Schema Merchant',
      desc: isEn
        ? 'Complete on-page refinement: unique value copy, high-resolution WebP compression, instant Core Web Vitals loading, and full Schema.org Product data.'
        : 'Optimisation intégrale des fiches produits : contenu différenciant, compression WebP, temps de chargement ultra-rapide et balisage Schema.org complet.',
      deliverables: isEn
        ? ['JSON-LD Product, Offer & Stock code', 'AggregateRating rich snippet setup', 'Image CDN WebP/AVIF automation', 'Out-of-stock redirection protocol']
        : ['Code JSON-LD Product, Offer et Stock', 'Configuration des étoiles d’avis SERP', 'Automatisation compression WebP/AVIF', 'Protocole de conservation du jus sur ruptures']
    },
    {
      title: isEn ? 'Commercial Intent Clustering & Revenue Tracking' : 'Ciblage Sémantique Transactionnel & Suivi du ROI',
      desc: isEn
        ? 'Targeting high-intent commercial keywords that reflect actual purchase behavior, coupled with direct Google Analytics 4 e-commerce revenue attribution.'
        : 'Positionnement sur les requêtes à forte intention d’achat immédiate, couplé au suivi précis du chiffre d’affaires généré dans Google Analytics 4.',
      deliverables: isEn
        ? ['Buyer intent keyword roadmap', 'E-commerce GA4 attribution setup', 'SERP competitor pricing analysis', 'Monthly organic revenue reporting']
        : ['Matrice de mots-clés d’achat qualifiés', 'Configuration du tracking e-commerce GA4', 'Veille concurrentielle des prix SERP', 'Rapport mensuel de revenus organiques générés']
    }
  ];

  const processSteps = [
    {
      num: '01',
      title: isEn ? 'Catalog Crawl Audit & Facet Diagnostic' : 'Audit du Catalogue & Diagnostic des Facettes',
      desc: isEn
        ? 'Full crawl of every SKU, category URL, and parameter filter to identify duplicate loops, indexation leaks, and crawl budget drains.'
        : 'Exploration intégrale de chaque référence, URL de catégorie et paramètre de tri pour déceler les boucles de duplication et fuites de budget de crawl.'
    },
    {
      num: '02',
      title: isEn ? 'Taxonomy Restructuring & Category Siloing' : 'Refonte de la Taxonomie & Siloing des Catégories',
      desc: isEn
        ? 'Reorganizing catalog hierarchy around validated commercial search volume, aligning parent and child categories with customer purchase pathways.'
        : 'Réorganisation de l’arborescence marchande autour des volumes de recherche réels pour faire correspondre l’offre au parcours d’achat des internautes.'
    },
    {
      num: '03',
      title: isEn ? 'Technical Schema Deployment & Speed Boost' : 'Déploiement Schema Merchant & Vitesse Core Web Vitals',
      desc: isEn
        ? 'Direct implementation of JSON-LD Merchant rich snippets, out-of-stock automation, and mobile performance optimization to maximize conversions.'
        : 'Intégration directe du balisage JSON-LD Product et Offer, automatisation de la gestion des ruptures et accélération des Core Web Vitals sur mobile.'
    },
    {
      num: '04',
      title: isEn ? 'Continuous Revenue Scaling & Algorithmic Defense' : 'Accélération des Ventes & Suivi de la Rentabilité',
      desc: isEn
        ? 'Ongoing tracking of organic transactions, keyword ranking shifts across high-season periods, and defensive updates against Google core changes.'
        : 'Mesure continue des commandes organiques, veille sur les pics saisonniers de recherche et ajustements proactifs face aux mises à jour de Google.'
    }
  ];

  const faqs = [
    {
      q: isEn 
        ? 'Which e-commerce platforms and CMS architectures do you support?'
        : 'Quelles plateformes et CMS e-commerce prenez-vous en charge ?',
      a: isEn
        ? 'I work across all major platforms including Shopify, WooCommerce, PrestaShop, Magento, Adobe Commerce, and custom headless frameworks such as Next.js and Nuxt. My software engineering background allows direct code-level intervention in templates, APIs, and headless database structures.'
        : 'J’interviens sur l’ensemble des solutions e-commerce majeures : Shopify, WooCommerce, PrestaShop, Magento, Adobe Commerce, ainsi que sur les architectures headless modernes en Next.js ou Nuxt. Mon profil de développeur me permet d’agir directement dans le code source de vos thèmes et templates sans intermédiaire.'
    },
    {
      q: isEn
        ? 'How do you handle thousands of faceted filter variations without burning crawl budget?'
        : 'Comment gérez-vous les milliers de filtres sans gaspiller le budget de crawl ?',
      a: isEn
        ? 'We deploy a precise parameter governance framework. Non-strategic filter combinations (such as sorting by price or multi-checkbox color filters) are managed via canonical tags, dynamic noindex headers, or client-side AJAX rendering. High-volume commercial combinations (such as specific brand plus category pairs) are selectively indexable with customized on-page content.'
        : 'Nous mettons en place une gouvernance stricte des filtres : les combinaisons à faible valeur (tri par prix, cumul de coloris) sont verrouillées via des balises canoniques, directives noindex ou rendu asynchrone AJAX. Seules les combinaisons de facettes correspondant à une demande réelle du marché (comme une marque associée à un type de produit précis) sont ouvertes à l’indexation avec un contenu optimisé.'
    },
    {
      q: isEn
        ? 'How should out-of-stock or discontinued products be handled in SEO?'
        : 'Comment gérer les produits en rupture de stock ou définitivement épuisés ?',
      a: isEn
        ? 'Never delete out-of-stock product pages with sudden 404 errors. For temporary stockouts, we update Schema.org availability to OutOfStock while showcasing related alternatives to preserve conversion intent. For permanent discontinuations, we apply strategic 301 redirects to the closest parent category or updated successor model to transfer accumulated link equity.'
        : 'Il ne faut jamais supprimer brutalement une fiche produit en rupture sous peine de générer des erreurs 404 destructrices. Pour les ruptures temporaires, la page reste active avec une mention de stock explicite et des suggestions d’articles similaires pour retenir l’acheteur. Pour les arrêts définitifs, une redirection 301 vers le produit de remplacement ou la catégorie mère permet de conserver l’autorité acquise.'
    },
    {
      q: isEn
        ? 'What timeline should we expect for measurable organic revenue growth?'
        : 'Sous quel délai observe-t-on une hausse du chiffre d’affaires e-commerce ?',
      a: isEn
        ? 'Technical crawl optimizations and indexation cleanup yield measurable indexing improvements within 3 to 6 weeks. Core category ranking gains and qualified commercial revenue acceleration typically compound significantly within 3 to 6 months as domain authority deepens across your catalog.'
        : 'Les corrections techniques de crawl et l’assainissement des index produisent des effets visibles dès 3 à 6 semaines. La progression de chiffre d’affaires sur les catégories mères se consolide généralement entre 3 et 6 mois, au fur et à mesure que l’autorité thématique de votre boutique se renforce.'
    },
    {
      q: isEn
        ? 'Do you offer direct code implementation in our store templates?'
        : 'Proposez-vous l’intégration directe des recommandations dans notre boutique ?',
      a: isEn
        ? 'Yes. Unlike traditional agencies that deliver theoretical recommendations, I can implement structured data, speed optimizations, canonical rules, and template adjustments directly in Liquid (Shopify), PHP (WooCommerce/PrestaShop), or TypeScript (Next.js).'
        : 'Absolument. Contrairement aux agences qui se limitent à des rapports théoriques, j’intègre directement les optimisations : balisage structuré, accélération de la vitesse d’affichage, règles canoniques et modifications de templates en Liquid (Shopify), PHP (WooCommerce/PrestaShop) ou React/Next.js.'
    },
    {
      q: isEn
        ? 'What are the investment tiers for an e-commerce SEO engagement?'
        : 'Quels sont les tarifs pour un accompagnement SEO e-commerce ?',
      a: isEn
        ? 'Pricing starts from 1 500 DH (approx 140€) for an initial diagnostic and catalog scoping. Ongoing optimization retainers vary according to catalog size, geographic markets, and technical complexity. You can explore full details on our dedicated pricing page or calculate your budget with our interactive estimator.'
        : 'Nos prestations débutent dès 1 500 DH (environ 140€) pour un cadrage diagnostique initial. Les accompagnements mensuels sont dimensionnés sur-mesure selon la taille de votre catalogue et vos objectifs d’expansion. Vous pouvez consulter notre grille détaillée ou estimer votre investissement sur notre page tarifs.'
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
                    Transform organic search traffic into{' '}
                    <span className="bg-gradient-to-r from-[#276A3C] via-[#7DB950] to-[#276A3C] bg-clip-text text-transparent font-black">
                      recurring revenue
                    </span>{' '}
                    for your{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">online store.</span>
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
                      Référencement Site E-commerce
                    </span>{' '}
                    au Maroc : Catégories, Produits &amp;{' '}
                    <span className="relative inline-block sm:whitespace-nowrap">
                      <span className="relative z-10 text-[#171916]">Ventes Google.</span>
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

              {/* Action Buttons: Responsive flex-wrap with shrink-0 */}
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
                  {isEn ? 'Explore E-Commerce Pricing' : 'Consulter les tarifs e-commerce'}
                </Button>
              </div>

              {/* 3 Trust Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-6 border-t border-[#E8EAE5]">
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Faceted Crawl Control' : 'Maîtrise des Facettes'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Zero duplicate URL traps' : 'Zéro trappe de duplication'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Merchant Rich Results' : 'Données Merchant SERP'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Prices, stock and stars' : 'Prix, stocks et avis étoilés'}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-xs sm:text-sm text-[#171916]">
                    {isEn ? 'Direct Code Interventions' : 'Intervention au Code'}
                  </span>
                  <span className="text-xs text-[#5F635B]">
                    {isEn ? 'Shopify, Woo, Next.js' : 'Shopify, Woo, Next.js'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Visual Column: Dual-Layer 3D Tilt Visualizer */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <EcommerceSeoHeroVisual lang={lang} />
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
              {isEn ? 'CATALOG OBSTACLES' : 'OBSTACLES DU CATALOGUE'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight leading-tight">
              {isEn 
                ? 'Why traditional SEO tactics fail on high-volume e-commerce stores'
                : 'Pourquoi les méthodes SEO classiques échouent sur les catalogues e-commerce'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'Managing thousands of SKUs requires specialized crawl governance. Without technical controls, search engines waste crawl resources and ignore high-margin category pages.'
                : 'Gérer des milliers de fiches produits exige une gouvernance de crawl chirurgicale. Sans contrôle technique, Googlebot gaspille son temps sur des URL inutiles et délaisse vos catégories stratégiques.'}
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
                    {isEn ? 'Catalog Risk' : 'Risque Critique'}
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

      {/* 5. Four Core E-Commerce Pillars */}
      <section ref={deliverablesRef} className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#E8EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${deliverablesVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold uppercase tracking-wider mb-4">
              <Layers className="w-3.5 h-3.5" />
              {isEn ? 'STRATEGIC PILLARS' : 'PILIERS STRATÉGIQUES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight">
              {isEn 
                ? 'A comprehensive engineering approach built for scalable e-commerce growth'
                : 'Une méthodologie d’ingénierie taillée pour la croissance de votre boutique'}
            </h2>
            <p className="text-[#525650] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'We target every phase of the customer buying journey: from faceted crawl governance to rich structured product results and fast mobile checkouts.'
                : 'Nous intervenons sur l’ensemble du tunnel d’achat : de la gestion des facettes de tri au balisage structuré des avis et à l’accélération mobile des pages produits.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {ecommercePillars.map((pillar, i) => (
              <div 
                key={i}
                className="p-8 rounded-2xl bg-[#F8F9F6] border border-[#E8EAE5] hover:border-[#92CC64] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#276A3C] mb-6">
                    {i === 0 && <Layers className="w-6 h-6" />}
                    {i === 1 && <Filter className="w-6 h-6" />}
                    {i === 2 && <Tag className="w-6 h-6" />}
                    {i === 3 && <TrendingUp className="w-6 h-6" />}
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
              {isEn ? 'FOUR STEP PROTOCOL' : 'MÉTHODOLOGIE EN 4 ÉTAPES'}
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white">
              {isEn 
                ? 'From deep catalog crawl audit to predictable organic e-commerce revenue'
                : 'De l’audit de crawl approfondi à la croissance continue de vos ventes en ligne'}
            </h2>
            <p className="text-[#A5A8A0] text-base sm:text-lg mt-4 leading-relaxed">
              {isEn
                ? 'A disciplined 4-stage operational process that permanently resolves catalog bottlenecks and scales your search visibility.'
                : 'Un déploiement rigoureux en 4 phases pour éliminer définitivement la dette technique de votre boutique et dominer vos requêtes d’achat.'}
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

      {/* 6B. FR SERP Depth: Categories vs Products, Faceted Filters/Out-of-Stock Matrix, Schema Product MAD & 4G Speed */}
      {!isEn && (
        <section className="py-16 sm:py-20 lg:py-24 bg-white border-y border-[#E8EAE5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
            {/* Block 1: Pages Catégories vs Fiches Produits & Recherches Maroc (FR/AR/Darija) */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <Tag className="w-3.5 h-3.5" />
                  <span>ARCHITECTURE CATALOGUE &amp; INTENTIONS MAROC</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Pages Catégories vs. Fiches Produits : Où Se Joue le Trafic E-commerce au Maroc
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Sur Google.ma, plus de 70 % du trafic commercial d’une boutique en ligne arrive sur les <strong>pages catégories et sous-catégories</strong> (requêtes génériques à fort volume) et non sur les fiches produits individuelles. Une boutique bien structurée capte à la fois les requêtes transactionnelles en français, les variantes avec <em>« prix Maroc »</em> ou <em>« livraison Casablanca / Marrakech »</em>, ainsi que les expressions courantes en arabe et darija.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Pages Catégories (Le Moteur de Volume)',
                    desc: 'Elles ciblent les intentions d’achat larges (« chaussure running homme Maroc », « PC portable gamer Casablanca »). Nous structurons un H1 précis, un maillage vers les sous-catégories, un texte éditorial concis et une FAQ acheteur.'
                  },
                  {
                    title: 'Fiches Produits (Le Moteur de Conversion)',
                    desc: 'Elles captent les références exactes et les recherches avec intention immédiate (« prix », « paiement à la livraison / COD », « garantie »). Zéro texte fournisseur copié-collé : bénéfices concrets, avis clients et caractéristiques structurées.'
                  },
                  {
                    title: 'Recherches FR / Arabe / Darija au Maroc',
                    desc: 'Nous analysons les volumes réels sur Google.ma (requêtes sans accents, noms de marques, livraison nationale) pour bâtir une taxonomie alignée sur la manière dont vos clients marocains cherchent réellement.'
                  }
                ].map((card) => (
                  <div key={card.title} className="rounded-3xl border border-[#E8EAE5] bg-[#FDFCFB] p-6 sm:p-7">
                    <h3 className="font-display font-bold text-lg text-[#171916] mb-2.5">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#525650] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Block 2: Filtres à Facettes, Contenu Dupliqué & Ruptures de Stock */}
            <div>
              <div className="max-w-3xl mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>GOUVERNANCE TECHNIQUE SHOPIFY / WOOCOMMERCE / PRESTASHOP</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Filtres à Facettes, Contenu Dupliqué &amp; Ruptures de Stock (Shopify, WooCommerce, PrestaShop)
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  Un catalogue de 500 produits avec filtres couleur, taille, marque et tri peut générer plus de 50 000 URLs dupliquées. Voici la matrice d’ingénierie que nous appliquons sur Shopify, WooCommerce et PrestaShop (voir aussi notre guide détaillé sur la{' '}
                  <a
                    href="/blog/balise-canonical/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/blog/balise-canonical/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    balise canonique et le duplicate content
                  </a>
                  ) :
                </p>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E8EAE5] bg-[#FAFAF8] shadow-[0_6px_28px_rgba(23,25,22,0.04)]">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-[#F1F4EE] border-b border-[#E8EAE5]">
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Cas E-commerce</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#525650]">Erreur Classique</th>
                      <th className="py-4 px-5 text-xs font-mono font-bold uppercase tracking-wider text-[#276A3C] bg-[#EBF6E4]/70">Règle Ingénieur SEO</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5] text-xs sm:text-sm bg-white">
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Filtres de tri &amp; multi-critères (?sort=, ?price=)</td>
                      <td className="py-4 px-5 text-[#525650]">Ouverts au crawl : Googlebot gaspille 70 % de son budget</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Blocage robots.txt / noindex + canonical vers la catégorie mère</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Variantes produit (taille, couleur, capacité)</td>
                      <td className="py-4 px-5 text-[#525650]">5 URLs quasi identiques qui se cannibalisent sur Google</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">1 URL canonique principale consolidant avis, backlinks et stock</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Rupture de stock temporaire / saisonnière</td>
                      <td className="py-4 px-5 text-[#525650]">Suppression de la fiche (erreur 404) et perte du classement</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Maintien en HTTP 200 + Schema OutOfStock + alternatives cliquables</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-bold text-[#171916]">Produit définitivement arrêté</td>
                      <td className="py-4 px-5 text-[#525650]">404 sèche ou redirection massive vers la page d’accueil</td>
                      <td className="py-4 px-5 text-[#171916] font-medium bg-[#FAFCF9]">Redirection 301 vers le successeur direct ou la catégorie parente (410 si sans équivalent ni lien)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Block 3: Données Structurées Product (MAD), Vitesse Mobile 4G & Tarifs */}
            <div className="rounded-3xl bg-[#F6F8F4] border border-[#DDE7D6] p-7 sm:p-10">
              <div className="max-w-3xl mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C8E5B4] text-[#276A3C] text-xs font-mono font-bold uppercase tracking-wider mb-4">
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>SCHEMA PRODUCT (MAD) &amp; PERFORMANCE 4G</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#171916] tracking-tight mb-4">
                  Données Structurées Product (MAD), Vitesse Mobile &amp; Tarifs SEO E-commerce
                </h2>
                <p className="text-sm sm:text-base text-[#525650] leading-relaxed">
                  L’affichage direct du <strong>prix en MAD</strong>, de la disponibilité (InStock) et des étoiles d’avis (<code>AggregateRating</code>) dans Google.ma augmente le taux de clic (CTR) jusqu’à +30 % et prépare vos flux Google Merchant Center. En parallèle, nous allégeons les extensions Shopify/WooCommerce qui alourdissent le LCP sur mobile 4G — en synergie avec notre expertise en{' '}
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
                  , notre service de{' '}
                  <a
                    href="/web-development/ecommerce/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/web-development/ecommerce/');
                    }}
                    className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64]"
                  >
                    création de site e-commerce performant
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
                    tarifs SEO transparents en DH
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
                ? 'Everything you need to know about our e-commerce SEO services'
                : 'Tout ce que vous devez savoir sur notre accompagnement SEO e-commerce'}
            </h2>
            <p className="text-[#525650] text-base mt-3">
              {isEn
                ? 'Clear answers regarding CMS platforms, faceted crawl management, timelines, and deliverables.'
                : 'Des réponses précises sur vos CMS, la gestion des facettes, les délais et nos modalités d’intervention.'}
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

      {/* 8. E-Commerce Search Investment Transparency Anchor (Enhanced Light UI / UX & Magnetic Animations) */}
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
                    {isEn ? 'E-Commerce SEO Investment & Rates' : 'Investissement & Tarification SEO E-commerce'}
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
                {isEn ? 'Turn Organic Visitors into Repeat Customers Starting from 1,500 DH' : 'Accélérez Votre Chiffre d’Affaires Organique dès 1 500 DH'}
              </h3>

              {/* Contextual Copy with Internal Anchor Link */}
              <p className="text-sm sm:text-base text-[#525650] leading-relaxed mb-6">
                {isEn ? (
                  <>
                    From faceted crawl trap elimination to Merchant schema implementation and high-intent category silos, discover our{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      e-commerce SEO packages
                    </a>{' '}
                    or simulate your project investment tailored to your catalog size.
                  </>
                ) : (
                  <>
                    De l’élimination des trappes de crawl sur facettes au balisage Merchant Center et à la structuration des silos de catégories, découvrez nos{' '}
                    <a
                      href={pricingPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(pricingPath);
                      }}
                      className="font-bold text-[#276A3C] hover:text-[#171916] underline underline-offset-4 decoration-[#92CC64] decoration-2 transition-colors cursor-pointer"
                    >
                      tarifs du SEO e-commerce
                    </a>{' '}
                    ou estimez votre budget adapté à votre volume de références.
                  </>
                )}
              </p>

              {/* 3 Executive Micro Reassurance Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 border border-[#E8EAE5] text-xs font-semibold text-[#171916] shadow-2xs group-hover:border-[#C8E5B4] transition-colors">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>{isEn ? 'Zero facet crawl waste' : 'Zéro déperdition de crawl sur filtres'}</span>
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

      {/* 9. Sibling Links Section (SEO Audit and Technical SEO) */}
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
            {/* Sibling Card 1: SEO Audit */}
            <a
              href={seoAuditPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(seoAuditPath);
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
                  {isEn ? 'Comprehensive SEO Audit Services' : 'Audit SEO Approfondi à 360°'}
                </h3>
                <p className="text-sm text-[#525650] leading-relaxed mb-6">
                  {isEn
                    ? 'Exhaustive inspection of crawl logs, status codes, semantic architecture, and backlinks across 52+ diagnostic points.'
                    : 'Inspection exhaustive des logs serveur, codes HTTP, santé technique et concurrence sur 52+ points de contrôle.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#276A3C] group-hover:translate-x-1 transition-transform">
                <span>{isEn ? 'Discover SEO Audit' : 'Découvrir l’Audit SEO'}</span>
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
                    ? 'Deep technical optimizations in code: JavaScript hydration, crawl budget conservation, and sub-second page delivery.'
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
                Ready to Scale Your Online Store Sales with{' '}
                <span className="text-[#92CC64] whitespace-nowrap">Sustainable Organic Search&nbsp;?</span>
              </>
            ) : (
              <>
                Prêt à Accélérer les Ventes de Votre Boutique en Ligne Grâce au{' '}
                <span className="text-[#92CC64] whitespace-nowrap">SEO E-commerce&nbsp;?</span>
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
              <span>{isEn ? 'Catalog & Faceted Crawl Audit' : 'Diagnostic préliminaire de votre catalogue'}</span>
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">·</span>
            <span className="flex items-center gap-1.5 text-center sm:text-left justify-center">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#92CC64] shrink-0" />
              <span>{isEn ? 'Category Silo Architecture Roadmap' : 'Plan d’action opérationnel sous 48h'}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

