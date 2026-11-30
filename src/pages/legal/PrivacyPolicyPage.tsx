import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface PrivacyPolicyPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'responsable', label: 'Responsable du traitement' },
    { id: 'donnees', label: 'Données collectées et méthodes' },
    { id: 'finalites', label: 'Finalités et bases légales' },
    { id: 'destinataires', label: 'Destinataires et sous-traitants' },
    { id: 'transferts', label: 'Transferts internationaux de données' },
    { id: 'conservation', label: 'Durée de conservation des données' },
    { id: 'droits', label: 'Vos droits légaux par juridiction' },
    { id: 'securite', label: 'Mesures de sécurité' },
    { id: 'reclamations', label: 'Autorités de contrôle et contact' },
  ];

  const tocEn: TocItem[] = [
    { id: 'controller', label: 'Data Controller Identity' },
    { id: 'data-collected', label: 'Categories of Personal Data' },
    { id: 'purposes', label: 'Purposes and Legal Bases' },
    { id: 'recipients', label: 'Recipients and Sub-processors' },
    { id: 'transfers', label: 'Cross-Border Data Transfers' },
    { id: 'retention', label: 'Data Retention Periods' },
    { id: 'rights', label: 'Your Privacy Rights by Jurisdiction' },
    { id: 'security', label: 'Technical and Security Standards' },
    { id: 'contacts', label: 'Supervisory Authorities and Inquiries' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Privacy Policy' : 'Politique de Confidentialité'}
      subtitle={
        isEn
          ? 'Comprehensive framework governing the collection, processing, and protection of personal data in compliance with EU GDPR, UK GDPR, CCPA/CPRA, UAE Federal Decree Law 45/2021, and Moroccan Law 09-08.'
          : 'Cadre officiel régissant la collecte, le traitement et la protection de vos données personnelles en conformité avec le RGPD européen, le droit britannique, le CCPA californien, le Décret-Loi fédéral 45/2021 des EAU et la Loi marocaine 09-08 (CNDP).'
      }
      badge={isEn ? 'International Privacy Standard' : 'Conformité Internationale CNDP & RGPD'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/privacy-policy/' : '/en/privacy-policy/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="controller" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Data Controller Identity and Governance
            </h2>
            <p>
              The website accessible at <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> is published and operated by Yassine CHOURAICHI, independent consultant in Search Engine Optimization and Web Architecture, acting as Data Controller within the meaning of applicable international privacy frameworks.
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Legal Entity:</strong> [LEGAL_ENTITY_NAME]</p>
              <p><strong>Registered Address:</strong> [REGISTERED_OFFICE_ADDRESS]</p>
              <p><strong>Registration Number:</strong> [BUSINESS_REGISTRATION_NUMBER]</p>
              <p><strong>Tax ID / ICE:</strong> [TAX_VAT_ICE_NUMBER]</p>
              <p>
                <strong>Official Contact Email:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Phone / WhatsApp:</strong> +212 681 345 765</p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="data-collected" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Categories of Personal Data Collected
            </h2>
            <p>
              We collect personal data strictly necessary to fulfill business consultation, professional client engagement, and technical website performance:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Direct Identification Data:</strong> Full name, professional email address, company name, website URL, and project scope submitted voluntarily via our contact and SEO audit request forms.
              </li>
              <li>
                <strong>Technical Navigation Data:</strong> Anonymized IP addresses, browser user agent, device resolution, referring URLs, and interaction timestamps collected for diagnostic and security purposes.
              </li>
              <li>
                <strong>Preference Data:</strong> Cookie choices, language selection (FR/EN), and interface display configurations.
              </li>
            </ul>
            <p className="text-xs text-slate-500 bg-amber-50 p-3 rounded-xl border border-amber-200">
              Note: We do not process special categories of sensitive data (biometric, genetic, religious, political, or health information) as defined under Article 9 of GDPR or Moroccan Law 09-08.
            </p>
          </section>

          {/* Section 3 */}
          <section id="purposes" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Purposes of Processing and Legal Bases
            </h2>
            <p>
              All personal data processing activities rest upon lawful bases recognized under international legislation:
            </p>

            {/* Mobile Touch-Friendly Card View (< md) */}
            <div className="md:hidden space-y-3">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Handling SEO consultation inquiries</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Pre-contractual
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Categories:</strong> Name, email, site URL, project message
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Basis:</strong> Pre-contractual steps (Art. 6.1.b GDPR)
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Delivery of client consultancy services</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Contractual
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Categories:</strong> Professional contact, invoicing details
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Basis:</strong> Contractual performance & statutory tax obligations
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Technical website security & DDoS defense</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-200 text-slate-800 rounded-md shrink-0">
                    Legitimate Interest
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Categories:</strong> IP address, server log access
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Basis:</strong> Legitimate interest (Art. 6.1.f GDPR)
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Aggregated audience measurement</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Explicit Consent
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Categories:</strong> Anonymized analytics telemetry
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Basis:</strong> Explicit consent (Art. 6.1.a GDPR)
                </div>
              </div>
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded-xl">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="p-3.5 border border-slate-200">Processing Purpose</th>
                    <th className="p-3.5 border border-slate-200">Categories of Data</th>
                    <th className="p-3.5 border border-slate-200">Lawful Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-semibold">Handling SEO consultation inquiries</td>
                    <td className="p-3.5">Name, email, site URL, message</td>
                    <td className="p-3.5">Pre-contractual steps (Art. 6.1.b GDPR)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Delivery of client consultancy services</td>
                    <td className="p-3.5">Professional contact, invoicing details</td>
                    <td className="p-3.5">Contractual performance & legal obligations</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Technical website security & DDoS defense</td>
                    <td className="p-3.5">IP address, server log access</td>
                    <td className="p-3.5">Legitimate interest (Art. 6.1.f GDPR)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Aggregated audience measurement</td>
                    <td className="p-3.5">Anonymized analytics telemetry</td>
                    <td className="p-3.5">Explicit consent (Art. 6.1.a GDPR)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="recipients" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Recipients and Sub-processors
            </h2>
            <p>
              Your data is never sold, rented, or traded with third-party data brokers. Data access is restricted to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Direct consultancy personnel bound by strict professional non-disclosure agreements.</li>
              <li>Hosting infrastructure providers maintaining certified tier 3/tier 4 European and global data centers.</li>
              <li>Email transmission relays providing TLS 1.3 encrypted transport for project inquiries.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section id="transfers" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Cross-Border Data Transfers
            </h2>
            <p>
              Given our international client base across Morocco, the European Union, the United Kingdom, the United States, and the United Arab Emirates, international transfers of technical data may occur. In such instances, appropriate transfer mechanisms are enforced:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
              <li>Standard Contractual Clauses (SCCs) approved by the European Commission.</li>
              <li>UK International Data Transfer Addendum (IDTA).</li>
              <li>Prior authorization and formal declarations before the Moroccan National Commission for Personal Data Protection (CNDP) pursuant to Law 09-08.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section id="retention" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              6. Data Retention Schedule
            </h2>
            <p>
              Personal data is preserved only for durations proportionate to its operational purpose:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs">
              <li><strong>Prospective client inquiries:</strong> Retained for a maximum of 36 months following the last explicit contact.</li>
              <li><strong>Active client project data and contracts:</strong> Preserved for 5 to 10 years to satisfy statutory accounting and legal obligations.</li>
              <li><strong>Technical connection logs:</strong> Retained for a rolling maximum period of 6 months.</li>
              <li><strong>Cookie consent telemetry:</strong> Stored locally on user device for 6 to 12 months.</li>
            </ul>
          </section>

          {/* Section 7 */}
          <section id="rights" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              7. Your Privacy Rights Across Jurisdictions
            </h2>
            <p>
              Subject to applicable local law, you benefit from actionable statutory privacy entitlements:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">European Union & United Kingdom (GDPR / UK GDPR)</span>
                <p className="text-slate-600">
                  Right of access, right of rectification, right to erasure (right to be forgotten), right to restriction of processing, right to data portability, and right to object to processing.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">Morocco (Law 09-08 CNDP)</span>
                <p className="text-slate-600">
                  Right of information (Art. 5), right of access (Art. 7), right of rectification (Art. 8), and right to object on legitimate grounds (Art. 9) without fee.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">United States (California CCPA / CPRA)</span>
                <p className="text-slate-600">
                  Right to know what personal information is collected, right to delete, right to correct, and right to opt out of the sale or sharing of personal information. We do not sell personal data.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">United Arab Emirates (Federal Decree Law 45/2021)</span>
                <p className="text-slate-600">
                  Right to obtain information, access, request transfer, correct, restrict processing, and withdraw consent under the UAE Data Office framework.
                </p>
              </div>
            </div>
            <p className="text-xs pt-2">
              To exercise any statutory right, visit our dedicated <a href="/en/privacy-requests/" className="text-slate-900 font-bold underline hover:text-[#92CC64]">Privacy Requests portal</a> or email us at <strong>contact@yassinechouraichi.com</strong>.
            </p>
          </section>

          {/* Section 8 */}
          <section id="securite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              8. Technical and Organizational Security
            </h2>
            <p>
              We implement comprehensive defense in depth measures:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li>End to end SSL / TLS 1.3 cryptographic transport across all endpoints.</li>
              <li>Strict Content Security Policy (CSP) and HTTP security headers preventing cross site attacks.</li>
              <li>Access control isolation with multi factor authentication on administrative portals.</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section id="reclamations" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              9. Supervisory Authorities and Regulatory Lodgment
            </h2>
            <p>
              If you consider our response unsatisfactory, you have the legal right to submit a complaint before your competent authority:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
              <li><strong>Morocco:</strong> Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) : <span className="font-mono">www.cndp.ma</span></li>
              <li><strong>France:</strong> Commission Nationale de l’Informatique et des Libertés (CNIL) : <span className="font-mono">www.cnil.fr</span></li>
              <li><strong>United Kingdom:</strong> Information Commissioner’s Office (ICO) : <span className="font-mono">ico.org.uk</span></li>
              <li><strong>United Arab Emirates:</strong> UAE Data Office : <span className="font-mono">uaedataoffice.gov.ae</span></li>
            </ul>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="responsable" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Identité du responsable du traitement
            </h2>
            <p>
              Le site internet accessible à l’adresse <strong className="text-slate-900">https://www.yassinechouraichi.com/</strong> est édité et exploité par Yassine CHOURAICHI, consultant indépendant en référencement naturel et architecture web, agissant en qualité de responsable du traitement des données personnelles.
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-700">
              <p><strong>Entité légale :</strong> [NOM_DE_L_ENTREPRISE]</p>
              <p><strong>Adresse du siège :</strong> [ADRESSE_SIEGE]</p>
              <p><strong>Numéro d’immatriculation :</strong> [NUMERO_RC_ICE]</p>
              <p><strong>Identifiant fiscal / ICE :</strong> [IDENTIFIANT_FISCAL_ICE]</p>
              <p>
                <strong>Courriel officiel de contact :</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Téléphone / WhatsApp :</strong> +212 681 345 765</p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="donnees" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Catégories de données collectées et modalités
            </h2>
            <p>
              Dans le cadre de l’exploration du site et des demandes d’accompagnement stratégique, nous collectons uniquement les données strictement proportionnées et adéquates :
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Données d’identification et de contact :</strong> nom, prénom, adresse électronique professionnelle, numéro de téléphone éventuel, adresse de votre site internet et détails de votre projet formulés via les formulaires de prise de contact ou de diagnostic SEO.
              </li>
              <li>
                <strong>Données techniques de navigation :</strong> adresse IP anonymisée, type et version de navigateur, système d’exploitation, horodatage de connexion et pages consultées, collectées à des fins de sécurité et de diagnostic de performance réseau.
              </li>
              <li>
                <strong>Données relatives aux choix de consentement :</strong> mémorisation de l’état d’acceptation ou de refus des différentes typologies de traceurs.
              </li>
            </ul>
            <p className="text-xs text-slate-500 bg-amber-50 p-3 rounded-xl border border-amber-200">
              Précision importante : nous ne collectons aucune donnée sensible au sens de l’article 9 du RGPD ou de la loi marocaine 09-08 (origines raciales ou ethniques, opinions politiques, convictions religieuses, données génétiques ou relatives à la santé).
            </p>
          </section>

          {/* Section 3 */}
          <section id="finalites" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Finalités du traitement et bases légales
            </h2>
            <p>
              Chaque opération de traitement de données repose sur une base légale expressément reconnue par la réglementation :
            </p>

            {/* Mobile Touch-Friendly Card View (< md) */}
            <div className="md:hidden space-y-3">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Traitement des demandes de devis et d’audit SEO</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Précontractuel
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Données :</strong> Nom, prénom, email, URL du site, message
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Base légale :</strong> Exécution de mesures précontractuelles (Art. 6.1.b RGPD)
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Réalisation des missions de consulting et facturation</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Contractuel
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Données :</strong> Coordonnées professionnelles, données comptables
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Base légale :</strong> Exécution du contrat et respect d’obligations légales
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Sécurité du site, prévention des fraudes et attaques</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-200 text-slate-800 rounded-md shrink-0">
                    Intérêt Légitime
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Données :</strong> Adresse IP, logs techniques de connexion
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Base légale :</strong> Intérêt légitime de protection des systèmes informatiques
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900">Mesure globale d’audience et perfectionnement du site</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Consentement
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Données :</strong> Données de télémétrie anonymisées
                </div>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-slate-700">Base légale :</strong> Consentement explicite de l’utilisateur (Art. 6.1.a RGPD)
                </div>
              </div>
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded-xl">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="p-3.5 border border-slate-200">Finalité de traitement</th>
                    <th className="p-3.5 border border-slate-200">Données mobilisées</th>
                    <th className="p-3.5 border border-slate-200">Fondement juridique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-semibold">Traitement des demandes de devis et d’audit SEO</td>
                    <td className="p-3.5">Nom, prénom, email, URL du site, message</td>
                    <td className="p-3.5">Exécution de mesures précontractuelles (Art. 6.1.b RGPD)</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Réalisation des missions de consulting et facturation</td>
                    <td className="p-3.5">Coordonnées professionnelles, données comptables</td>
                    <td className="p-3.5">Exécution du contrat et respect d’obligations légales</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Sécurité du site, prévention des fraudes et attaques</td>
                    <td className="p-3.5">Adresse IP, logs techniques de connexion</td>
                    <td className="p-3.5">Intérêt légitime de protection des systèmes informatiques</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold">Mesure globale d’audience et perfectionnement du site</td>
                    <td className="p-3.5">Données de télémétrie anonymisées</td>
                    <td className="p-3.5">Consentement explicite de l’utilisateur (Art. 6.1.a RGPD)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="destinataires" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Destinataires et sous-traitants
            </h2>
            <p>
              Les données personnelles collectées demeurent strictement confidentielles. Elles ne font l’objet d’aucune vente, cession, échange ou location à des courtiers de données. Seuls peuvent y avoir accès :
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Le consultant Yassine CHOURAICHI dans le cadre exclusif de l’exécution de ses missions professionnelles.</li>
              <li>Les prestataires techniques spécialisés indispensables au fonctionnement du service (hébergement web sécurisé, services de routage d’emails chiffrés).</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section id="transferts" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Transferts internationaux de données
            </h2>
            <p>
              En raison de la dimension internationale de nos prestations couvrant le Maroc, l’Union européenne, le Royaume-Uni, les États-Unis et les Émirats arabes unis, certains transferts techniques peuvent intervenir. Dans tous les cas, des garanties juridiques et techniques strictes sont appliquées :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
              <li>Clauses contractuelles types adoptées par la Commission européenne.</li>
              <li>Autorisations préalables et déclarations régulières auprès de la CNDP au Maroc en vertu de la loi 09-08.</li>
              <li>Chiffrement systématique des données au repos et en transit.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section id="conservation" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              6. Durée de conservation des données
            </h2>
            <p>
              Les données personnelles sont conservées pendant des durées strictement proportionnées aux finalités poursuivies :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs">
              <li><strong>Données de prospection commerciale et formulaires de contact :</strong> 36 mois à compter du dernier contact émanant du prospect.</li>
              <li><strong>Données relatives aux contrats et factures clients :</strong> 5 à 10 ans selon les prescriptions légales et comptables en vigueur.</li>
              <li><strong>Journaux de sécurité et journaux système :</strong> 6 mois au maximum.</li>
              <li><strong>Cookies et traceurs de consentement :</strong> 6 à 12 mois sur votre terminal.</li>
            </ul>
          </section>

          {/* Section 7 */}
          <section id="droits" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              7. Vos droits légaux par juridiction
            </h2>
            <p>
              Conformément aux lois applicables, vous bénéficiez de droits clairs et immédiatement invocables :
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">Union Européenne et Royaume-Uni (RGPD)</span>
                <p className="text-slate-600">
                  Droit d’accès, de rectification, d’effacement, de limitation du traitement, de portabilité des données et droit d’opposition pour motif légitime.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">Maroc (Loi 09-08 CNDP)</span>
                <p className="text-slate-600">
                  Droit d’information (article 5), droit d’accès (article 7), droit de rectification (article 8) et droit d’opposition pour motifs légitimes (article 9) sans frais.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">États-Unis (Californie CCPA / CPRA)</span>
                <p className="text-slate-600">
                  Droit de connaître les données recueillies, droit de suppression, droit de correction et droit de refuser la vente ou le partage. Nous ne vendons aucune donnée.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">Émirats Arabes Unis (Décret-Loi 45/2021)</span>
                <p className="text-slate-600">
                  Droit d’accès, droit de rectification, droit à l’effacement des données et droit de retirer votre consentement sans effet rétroactif néfaste.
                </p>
              </div>
            </div>
            <p className="text-xs pt-2">
              Pour exercer vos prérogatives, rendez-vous sur notre <a href="/privacy-requests/" className="text-slate-900 font-bold underline hover:text-[#92CC64]">page dédiée à l’exercice des droits</a> ou contactez-nous par email à <strong>contact@yassinechouraichi.com</strong>.
            </p>
          </section>

          {/* Section 8 */}
          <section id="securite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              8. Mesures techniques et organisationnelles de sécurité
            </h2>
            <p>
              Nous mettons en œuvre des mesures de protection robustes adaptées au niveau de sensibilité des données :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li>Chiffrement systématique des flux via le protocole TLS 1.3 (HTTPS).</li>
              <li>Politique stricte de sécurité des contenus (Content Security Policy) et en-têtes HTTP défensifs.</li>
              <li>Authentification multi-facteurs sur les comptes d’administration et sauvegardes chiffrées régulières.</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section id="reclamations" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              9. Autorités de contrôle et réclamations
            </h2>
            <p>
              En cas de désaccord persistant concernant le traitement de vos informations, vous disposez de la faculté de saisir l’autorité de contrôle compétente :
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
              <li><strong>Maroc :</strong> Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) : <span className="font-mono">www.cndp.ma</span></li>
              <li><strong>France :</strong> Commission Nationale de l’Informatique et des Libertés (CNIL) : <span className="font-mono">www.cnil.fr</span></li>
              <li><strong>Royaume-Uni :</strong> Information Commissioner’s Office (ICO) : <span className="font-mono">ico.org.uk</span></li>
              <li><strong>Émirats Arabes Unis :</strong> UAE Data Office : <span className="font-mono">uaedataoffice.gov.ae</span></li>
            </ul>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

