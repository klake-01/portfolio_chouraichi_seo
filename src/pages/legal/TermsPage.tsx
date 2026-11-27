import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface TermsPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'champ', label: 'Champ d’application et opposabilité' },
    { id: 'services', label: 'Nature des prestations proposées' },
    { id: 'moyens', label: 'Obligation de moyens et réalité SEO' },
    { id: 'propriete', label: 'Propriété intellectuelle et livrables' },
    { id: 'devis', label: 'Devis, honoraires et modalités de règlement' },
    { id: 'confidentialite', label: 'Confidentialité et secret des affaires' },
    { id: 'responsabilite', label: 'Limitation de responsabilité' },
    { id: 'droit', label: 'Droit applicable et juridiction compétente' },
  ];

  const tocEn: TocItem[] = [
    { id: 'scope', label: 'Scope and Acceptance of Terms' },
    { id: 'services', label: 'Consultancy and Engineering Services' },
    { id: 'means', label: 'Obligation of Means in Search Algorithms' },
    { id: 'ip', label: 'Intellectual Property and Deliverables' },
    { id: 'fees', label: 'Proposals, Invoicing, and Payment Terms' },
    { id: 'confidentiality', label: 'Confidentiality and Non-Disclosure' },
    { id: 'liability', label: 'Limitation of Liability' },
    { id: 'governing-law', label: 'Governing Law and Dispute Resolution' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Terms & Conditions' : 'Conditions Générales d’Utilisation et de Services'}
      subtitle={
        isEn
          ? 'Contractual framework governing consulting engagements, web engineering deliverables, intellectual property, and mutual operational obligations.'
          : 'Cadre contractuel encadrant les missions de consulting SEO, d’ingénierie web, la cession des livrables, la propriété intellectuelle et les responsabilités.'
      }
      badge={isEn ? 'Commercial Legal Terms' : 'Conditions Contractuelles'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/terms-and-conditions/' : '/en/terms-and-conditions/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="scope" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Scope and Acceptance of Terms
            </h2>
            <p>
              These Terms and Conditions govern access to and use of <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> and define the commercial relationship between Yassine CHOURAICHI ([LEGAL_ENTITY_NAME]) and any business client contracting consulting services, technical audits, or web development engagements.
            </p>
            <p>
              Initiating a formal inquiry, requesting an audit, or approving a written quotation implies unreserved acceptance of these terms, superseding any contrary purchaser conditions unless expressly agreed in writing.
            </p>
          </section>

          {/* Section 2 */}
          <section id="services" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Nature of Services
            </h2>
            <p>
              The provider delivers strategic, technical, and developmental expertise including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              <li>Comprehensive technical and semantic SEO audits.</li>
              <li>Organic search strategy design, international SEO, and Generative Engine Optimization (GEO).</li>
              <li>High performance frontend web engineering (React, TypeScript, Vite, Tailwind CSS).</li>
              <li>Performance engineering, Core Web Vitals remediation, and technical site architecture.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section id="means" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Obligation of Means (SEO Algorithms Reality)
            </h2>
            <p>
              Search Engine Optimization relies on proprietary ranking algorithms managed exclusively by third party platforms (such as Google, Bing, Yandex, OpenAI, and Perplexity). Consequently:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
              <p>
                <strong>Strict Obligation of Means:</strong> The consultant commits to applying recognized industry best practices, rigor, and cutting edge methodologies. However, no absolute ranking guarantee on a specific keyword, nor guaranteed traffic volume, can legally or technically be promised.
              </p>
              <p>
                The provider remains entirely independent of search engines and holds no proprietary influence over autonomous algorithmic core updates.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="ip" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Intellectual Property and Deliverables
            </h2>
            <p>
              All proprietary auditing methodologies, custom analytical scripts, internal toolkits, and website layout concepts remain the intellectual property of Yassine CHOURAICHI.
            </p>
            <p>
              Upon complete settlement of corresponding invoices, the client receives a non exclusive, worldwide license to exploit written audit reports, delivered source code, and strategic roadmaps specifically produced for their company.
            </p>
          </section>

          {/* Section 5 */}
          <section id="fees" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Proposals, Invoicing, and Payment Terms
            </h2>
            <p>
              Services are executed based on a detailed quotation or service order specifying the scope, milestones, and price in agreed currency (MAD, EUR, USD, or AED).
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              <li>A non refundable mobilization deposit (typically 30% to 50%) is payable prior to project kick off.</li>
              <li>Invoices are due upon receipt or within 30 days depending on contract terms.</li>
              <li>Any payment delay incurs statutory late fees and recovery compensation under applicable commercial codes.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section id="confidentiality" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              6. Confidentiality and Non-Disclosure
            </h2>
            <p>
              Both parties agree to treat all exchanged technical data, business figures, strategic documentation, and credentials as strictly confidential during the mission and for a period of five years following engagement termination.
            </p>
          </section>

          {/* Section 7 */}
          <section id="liability" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              7. Limitation of Liability
            </h2>
            <p>
              Except in cases of gross negligence or willful misconduct, total aggregate liability arising out of or in connection with any service rendered shall be strictly capped at the total amount actually paid by the client under the contested service order.
            </p>
            <p className="text-xs text-slate-500">
              The consultant shall under no circumstances be held liable for indirect damages, lost commercial revenue, or business interruption resulting from third party search engine updates.
            </p>
          </section>

          {/* Section 8 */}
          <section id="governing-law" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              8. Governing Law and Dispute Resolution
            </h2>
            <p>
              These terms are governed by the laws of [GOVERNING_COUNTRY_LAW] (or Moroccan Commercial Law). In the event of any disagreement or dispute, both parties agree to pursue an amicable resolution in good faith before taking legal action.
            </p>
            <p className="text-xs text-slate-600">
              Failing amicable agreement within 45 days, the dispute shall be submitted to the exclusive jurisdiction of the competent Commercial Courts of [APPLICABLE_COURT_JURISDICTION].
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="champ" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Champ d’application et opposabilité
            </h2>
            <p>
              Les présentes Conditions Générales régissent l’utilisation du site <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> ainsi que l’ensemble des prestations de conseil en référencement naturel, d’audits techniques et d’ingénierie web conclues entre Yassine CHOURAICHI ([NOM_DE_L_ENTREPRISE]) et ses clients professionnels.
            </p>
            <p>
              Toute commande ou acceptation d’une proposition commerciale implique l’adhésion entière et sans réserve du client à ces conditions, qui prévalent sur tout autre document commercial de l’acheteur sauf accord écrit dérogatoire.
            </p>
          </section>

          {/* Section 2 */}
          <section id="services" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Nature des prestations proposées
            </h2>
            <p>
              Le prestataire fournit des prestations de conseil stratégique, d’expertise technique et de réalisation opérationnelle :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              <li>Audits SEO complets (architecture technique, crawl, maillage interne, sémantique).</li>
              <li>Stratégies d’acquisition organique, SEO international et optimisation pour les moteurs IA (GEO).</li>
              <li>Développement web moderne haute performance (React, TypeScript, Vite, Tailwind CSS).</li>
              <li>Optimisation de la vitesse de chargement et des Core Web Vitals.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section id="moyens" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Obligation de moyens et réalité des algorithmes SEO
            </h2>
            <p>
              Le positionnement naturel d’un site dépend exclusivement d’algorithmes tiers et souverains opérés par des entreprises privées indépendantes (notamment Google, Microsoft Bing, OpenAI). Par conséquent :
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
              <p>
                <strong>Obligation stricte de moyens :</strong> Le prestataire s’engage à mobiliser toute son expertise, les standards techniques les plus avancés et les méthodologies professionnelles reconnues. En revanche, aucune garantie formelle de positionnement sur une requête précise ni promesse de volume de trafic déterminé ne peut être contractuellement garantie.
              </p>
              <p>
                Le consultant n’exerce aucun pouvoir ni contrôle sur les mises à jour algorithmiques menées de façon autonome par les moteurs de recherche.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="propriete" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Propriété intellectuelle et livrables
            </h2>
            <p>
              Les méthodologies, grilles d’audit, scripts propriétaires et modèles d’analyse demeurent la propriété exclusive de Yassine CHOURAICHI.
            </p>
            <p>
              Sous réserve du parfait paiement des honoraires, le client acquiert une licence d’exploitation non exclusive sur les livrables documentaires, les codes sources sur mesure et les rapports techniques spécifiquement créés pour son compte.
            </p>
          </section>

          {/* Section 5 */}
          <section id="devis" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Devis, honoraires et modalités de règlement
            </h2>
            <p>
              Toute intervention fait l’objet d’un devis ou contrat détaillé mentionnant le périmètre exact, les délais prévisionnels et le tarif fixé en devise convenue (MAD, EUR, USD, ou AED).
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-700">
              <li>Un acompte de démarrage de 30% à 50% est exigible avant l’engagement des travaux.</li>
              <li>Le solde est payable à réception de facture ou selon les échéances contractuelles fixées.</li>
              <li>Tout retard de paiement engendre de plein droit l’application d’intérêts de retard au taux légal et d’une indemnité forfaitaire pour frais de recouvrement.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section id="confidentialite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              6. Confidentialité et secret des affaires
            </h2>
            <p>
              Les parties s’engagent réciproquement à maintenir la plus stricte confidentialité sur toutes les données commerciales, identifiants techniques, documents stratégiques et flux échangés lors de la collaboration, pour une durée de 5 années après l’achèvement de la mission.
            </p>
          </section>

          {/* Section 7 */}
          <section id="responsabilite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              7. Limitation de responsabilité
            </h2>
            <p>
              La responsabilité globale du prestataire au titre de tout dommage prouvé découlant de l’exécution d’une mission est expressément limitée au montant total hors taxes effectivement perçu au titre de ladite commande.
            </p>
            <p className="text-xs text-slate-500">
              Le prestataire ne saurait être tenu pour responsable des dommages indirects, pertes de chiffre d’affaires ou opportunités commerciales manquées résultant d’une évolution des règles de classement des moteurs tiers.
            </p>
          </section>

          {/* Section 8 */}
          <section id="droit" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              8. Droit applicable et juridiction compétente
            </h2>
            <p>
              Les présentes conditions sont régies par le droit en vigueur ([PAYS_DE_DROIT_APPLICABLE]). Tout différend relatif à leur validité, interprétation ou exécution sera prioritairement soumis à une tentative de règlement amiable de bonne foi.
            </p>
            <p className="text-xs text-slate-600">
              À défaut d’accord amiable dans un délai de 45 jours, compétence expresse est attribuée au Tribunal de Commerce de [JURIDICTION_COMPETENTE].
            </p>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

