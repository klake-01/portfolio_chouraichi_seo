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
              In compliance with international electronic commerce regulations and transparency standards, the website <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> is published by:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Publisher Identity:</strong> Yassine CHOURAICHI</p>
              <p><strong>Professional Title:</strong> Senior SEO Consultant and Web Architect</p>
              <p><strong>Director of Publication:</strong> Yassine CHOURAICHI</p>
              <p><strong>Editorial Contact:</strong> contact@yassinechouraichi.com</p>
              <p><strong>Professional Telephone:</strong> [TELEPHONE_NUMBER]</p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="registration" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Corporate and Statutory Registration
            </h2>
            <p>
              The consultancy operates under formal statutory registration:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Operating Entity:</strong> [LEGAL_ENTITY_NAME]</p>
              <p><strong>Registered Corporate Address:</strong> [REGISTERED_OFFICE_ADDRESS]</p>
              <p><strong>Commercial Registry (RC):</strong> [BUSINESS_REGISTRATION_NUMBER]</p>
              <p><strong>Common Identifier of Enterprise (ICE):</strong> [TAX_VAT_ICE_NUMBER]</p>
              <p><strong>Tax ID / Professional Tax:</strong> [PROFESSIONAL_TAX_NUMBER]</p>
              <p><strong>Professional Liability Insurance:</strong> [INSURANCE_CARRIER_NAME] (Policy No: [INSURANCE_POLICY_NUMBER])</p>
            </div>
          </section>

          {/* Section 3 */}
          <section id="hosting" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Cloud Hosting Infrastructure
            </h2>
            <p>
              This website is hosted on high availability, enterprise grade cloud infrastructure:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Hosting Provider:</strong> [HOSTING_PROVIDER_NAME] (e.g. Vercel Inc. / Hostinger International)</p>
              <p><strong>Headquarters:</strong> [HOSTING_PROVIDER_ADDRESS]</p>
              <p><strong>Technical Website:</strong> [HOSTING_PROVIDER_WEBSITE]</p>
              <p><strong>Server Data Center Locations:</strong> Frankfurt (Germany) / Paris (France) / Global Edge CDN</p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="ip" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Intellectual Property and Copyright
            </h2>
            <p>
              All elements comprising this website (including texts, visual designs, custom icons, graphics, software components, interactive modules, and architecture) are protected under international copyright and intellectual property legislation.
            </p>
            <p className="text-xs text-slate-600">
              Any total or partial reproduction, representation, modification, or publication without the prior written consent of Yassine CHOURAICHI is strictly prohibited and constitutes copyright infringement punishable by civil and criminal penalties.
            </p>
          </section>

          {/* Section 5 */}
          <section id="hyperlinks" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Hyperlinks and External Liability
            </h2>
            <p>
              The site may provide hyperlinks directing users to external third party websites. As these resources are operated independently, Yassine CHOURAICHI exercises no ongoing operational control over their content, updates, or privacy standards and disclaims any legal liability arising from their access.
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
              <p><strong>Adresse de contact :</strong> contact@yassinechouraichi.com</p>
              <p><strong>Téléphone professionnel :</strong> [NUMERO_TELEPHONE]</p>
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

