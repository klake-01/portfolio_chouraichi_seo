import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface LegalNoticePageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const LegalNoticePage: React.FC<LegalNoticePageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'editeur', label: 'Éditeur du site et publication' },
    { id: 'immatriculation', label: 'Immatriculation et identifiants légaux' },
    { id: 'hebergeur', label: 'Hébergement de l’infrastructure' },
    { id: 'propriete', label: 'Propriété intellectuelle et crédits' },
    { id: 'responsabilite', label: 'Responsabilité relative aux liens hypertextes' },
  ];

  const tocEn: TocItem[] = [
    { id: 'publisher', label: 'Site Publisher and Governance' },
    { id: 'registration', label: 'Statutory and Business Identifiers' },
    { id: 'hosting', label: 'Cloud Hosting Infrastructure' },
    { id: 'ip', label: 'Intellectual Property and Copyright' },
    { id: 'hyperlinks', label: 'Hyperlinks and External Liability' },
    { id: 'jurisdiction', label: 'Applicable Law and Dispute Settlement' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Legal Notice & Imprint' : 'Mentions Légales'}
      subtitle={
        isEn
          ? 'Mandatory legal disclosure regarding website ownership, corporate status, hosting architecture, and editorial responsibility.'
          : 'Informations légales obligatoires relatives à l’éditeur du site, son immatriculation, son prestataire d’hébergement et sa gouvernance éditoriale.'
      }
      badge={isEn ? 'Statutory Disclosure' : 'Mentions Réglementaires'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/legal-notice/' : '/en/legal-notice/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="publisher" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Site Publisher and Editorial Governance
            </h2>
            <p>
              In full compliance with international electronic commerce regulations, digital service transparency directives, and consumer protection standards, the digital platform available at <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> is owned, authored, and edited by:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Publisher Identity:</strong> Yassine CHOURAICHI</p>
              <p><strong>Professional Title:</strong> Senior Search Engine Optimization Consultant and Web Application Architect</p>
              <p><strong>Director of Publication:</strong> Yassine CHOURAICHI</p>
              <p>
                <strong>Editorial Contact:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Professional Telephone:</strong> +212 681 345 765 (06 81 34 57 65)</p>
              <p><strong>Professional Practice:</strong> Technical SEO Auditing, Core Web Vitals Engineering, Full-Stack Web Development, and Search Architecture</p>
            </div>
            <p className="text-xs text-slate-600">
              The director of publication oversees the editorial integrity of all published articles, case studies, technical whitepapers, and software benchmarks presented on this domain.
            </p>
          </section>

          {/* Section 2 */}
          <section id="registration" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Corporate Status and Statutory Identifiers
            </h2>
            <p>
              The consultancy operates as a legally registered commercial activity adhering to statutory taxation, corporate governance, and professional disclosure rules:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Operating Entity:</strong> [LEGAL_ENTITY_NAME]</p>
              <p><strong>Registered Corporate Address:</strong> [REGISTERED_OFFICE_ADDRESS]</p>
              <p><strong>Commercial Registry (RC):</strong> [BUSINESS_REGISTRATION_NUMBER]</p>
              <p><strong>Common Enterprise Identifier (ICE):</strong> [TAX_VAT_ICE_NUMBER]</p>
              <p><strong>Tax Identification Number (IF / TP):</strong> [PROFESSIONAL_TAX_NUMBER]</p>
              <p><strong>Professional Indemnity Insurance:</strong> [INSURANCE_CARRIER_NAME] (Policy Certificate No: [INSURANCE_POLICY_NUMBER])</p>
            </div>
            <p className="text-xs text-slate-600">
              Professional services are delivered internationally under formalized commercial agreements, service level milestones, and binding confidentiality clauses.
            </p>
          </section>

          {/* Section 3 */}
          <section id="hosting" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Cloud Hosting Infrastructure and Network Architecture
            </h2>
            <p>
              This website is deployed on containerized, high-availability cloud infrastructure designed for maximum fault tolerance, strict SSL/TLS cryptographic encryption, and sub-second global edge delivery:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Cloud Infrastructure Provider:</strong> [HOSTING_PROVIDER_NAME] (e.g. Hostinger International Ltd. / Cloudflare Edge Network)</p>
              <p><strong>Provider Headquarters:</strong> [HOSTING_PROVIDER_ADDRESS]</p>
              <p><strong>Official Technical Website:</strong> [HOSTING_PROVIDER_WEBSITE]</p>
              <p><strong>Data Center Geographic Regions:</strong> Frankfurt am Main (Germany) / Paris (France) / Global Distributed Edge PoPs</p>
              <p><strong>Infrastructure Security:</strong> ISO 27001 certified physical facilities, automated DDoS mitigation, and daily encrypted data snapshots</p>
            </div>
            <p className="text-xs text-slate-600">
              No server-side user tracking or unconsented persistent cookie storage is executed without explicit user consent via our integrated consent management interface.
            </p>
          </section>

          {/* Section 4 */}
          <section id="ip" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Intellectual Property, Software Code Rights, and Copyright
            </h2>
            <p>
              The entirety of this website—including but not limited to written editorial content, research findings, architectural diagrams, custom iconography, visual layouts, frontend codebases, custom scripts, and database schema representations—constitutes an original intellectual creation protected by international copyright laws, the Berne Convention, and intellectual property treaties.
            </p>
            <p className="text-xs text-slate-600">
              All proprietary rights remain strictly reserved. Any reproduction, dissemination, translation, public performance, scraping, extraction, or incorporation into automated artificial intelligence models or third-party datasets without prior written authorization from Yassine CHOURAICHI is strictly prohibited and constitutes an actionable infringement under applicable civil and criminal statutes.
            </p>
          </section>

          {/* Section 5 */}
          <section id="hyperlinks" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Hyperlinks, Outbound References, and Third-Party Liabilities
            </h2>
            <p>
              This platform frequently links to external technical documentation, official search engine developer guides, academic publications, and web standards consortia (W3C, WHATWG). Because these external resources are operated by autonomous third parties, Yassine CHOURAICHI maintains no editorial control over their future modifications, security practices, or uptime, and expressly disclaims any liability for damages arising from reliance upon third-party hyperlinks.
            </p>
            <p className="text-xs text-slate-600">
              Furthermore, while all consulting frameworks reflect proven empirical methodologies, search engine algorithms (including Google Core Updates and Generative AI overviews) undergo continuous automated revision. Past client performance figures cited across case studies do not constitute an explicit legal warranty of identical future outcomes.
            </p>
          </section>

          {/* Section 6 */}
          <section id="jurisdiction" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              6. Applicable Law, International Jurisdiction, and Dispute Resolution
            </h2>
            <p>
              These legal terms and any contractual or non-contractual disputes arising from the use of this website or professional advisory services shall be governed by and construed in accordance with substantive applicable commercial laws, without giving effect to any principles of conflicts of law.
            </p>
            <p className="text-xs text-slate-600">
              In the event of any controversy, claim, or difference of interpretation, the parties agree to seek an amicable and constructive settlement in good faith prior to initiating formal litigation. Failing amicable resolution within thirty (30) days of formal written notice, exclusive territorial jurisdiction shall lie with the competent commercial courts having jurisdiction over the registered activity of the publisher.
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="editeur" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Éditeur du site et direction de publication
            </h2>
            <p>
              En vertu des dispositions légales et réglementaires relatives à la confiance dans l’économie numérique, le site <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> est édité par :
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Éditeur responsable :</strong> Yassine CHOURAICHI</p>
              <p><strong>Activité :</strong> Consultant Senior en Référencement Naturel et Ingénierie Web</p>
              <p><strong>Directeur de la publication :</strong> Yassine CHOURAICHI</p>
              <p>
                <strong>Adresse de contact :</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Téléphone professionnel :</strong> +212 681 345 765 (06 81 34 57 65)</p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="immatriculation" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Immatriculation et identifiants légaux
            </h2>
            <p>
              L’activité professionnelle de conseil est immatriculée conformément aux exigences légales :
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Raison sociale :</strong> [NOM_DE_L_ENTREPRISE]</p>
              <p><strong>Adresse du siège d’activité :</strong> [ADRESSE_SIEGE]</p>
              <p><strong>Registre du Commerce (RC) :</strong> [NUMERO_RC_ICE]</p>
              <p><strong>Identifiant Commun de l’Entreprise (ICE) :</strong> [IDENTIFIANT_FISCAL_ICE]</p>
              <p><strong>Taxe Professionnelle / Identifiant Fiscal :</strong> [NUMERO_TAXE_PROFESSIONNELLE]</p>
              <p><strong>Assurance responsabilité civile professionnelle :</strong> [NOM_COMPAGNIE_ASSURANCE] (Contrat n° [NUMERO_POLICE_ASSURANCE])</p>
            </div>
          </section>

          {/* Section 3 */}
          <section id="hebergeur" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Hébergement de l’infrastructure
            </h2>
            <p>
              Le site est hébergé sur une infrastructure cloud internationale sécurisée :
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Hébergeur :</strong> [NOM_DE_L_HEBERGEUR] (ex. Vercel Inc. / Hostinger International)</p>
              <p><strong>Siège social de l’hébergeur :</strong> [ADRESSE_HEBERGEUR]</p>
              <p><strong>Site internet de l’hébergeur :</strong> [SITE_WEB_HEBERGEUR]</p>
              <p><strong>Localisation des centres de données :</strong> Francfort (Allemagne) / Paris (France) / Réseau Edge mondial</p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="propriete" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Propriété intellectuelle et crédits
            </h2>
            <p>
              L’ensemble de ce site relève de la législation internationale sur le droit d’auteur et la propriété intellectuelle. Tous les droits de reproduction sont réservés, y compris pour les documents téléchargeables, les représentations iconographiques, photographiques et le code source de l’application.
            </p>
            <p className="text-xs text-slate-600">
              La reproduction de tout ou partie de ce site sur un support quel qu’il soit est formellement interdite sauf autorisation expresse et préalable du directeur de la publication.
            </p>
          </section>

          {/* Section 5 */}
          <section id="responsabilite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Responsabilité relative aux liens hypertextes
            </h2>
            <p>
              Le site peut contenir des liens vers des sites tiers. N’exerçant aucun contrôle sur ces plateformes extérieures, l’éditeur décline toute responsabilité quant à leur contenu, disponibilité, véracité ou politique de confidentialité.
            </p>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

