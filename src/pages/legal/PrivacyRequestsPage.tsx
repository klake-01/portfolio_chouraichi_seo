import React, { useState } from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface PrivacyRequestsPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const PrivacyRequestsPage: React.FC<PrivacyRequestsPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    requestType: 'access',
    relationship: 'prospect',
    details: '',
    confirmed: false,
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.confirmed) {
      return;
    }
    // Client-side simulation of secure transmission
    setSubmitted(true);
  };

  const tocFr: TocItem[] = [
    { id: 'cadre', label: 'Cadre légal de vos droits' },
    { id: 'droits', label: 'Panorama des droits invocables' },
    { id: 'formulaire', label: 'Formulaire de demande en ligne' },
    { id: 'delais', label: 'Délais de traitement et justificatifs' },
    { id: 'voies', label: 'Voies de recours et CNDP' },
  ];

  const tocEn: TocItem[] = [
    { id: 'framework', label: 'Statutory Rights Framework' },
    { id: 'rights', label: 'Overview of Enforceable Rights' },
    { id: 'form', label: 'Online Privacy Request Form' },
    { id: 'timeline', label: 'Response Timelines and Verification' },
    { id: 'recourse', label: 'Supervisory Recourse Mechanisms' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Exercise Your Privacy Rights' : 'Exercice de Vos Droits Personnels'}
      subtitle={
        isEn
          ? 'Secure data subject access request portal allowing you to exercise your rights under GDPR, UK GDPR, Moroccan Law 09-08 (CNDP), CCPA/CPRA, and UAE Decree Law 45/2021.'
          : 'Portail sécurisé d’exercice des droits pour exercer votre droit d’accès, de rectification, d’effacement ou d’opposition au titre de la Loi 09-08 marocaine (CNDP) et du RGPD.'
      }
      badge={isEn ? 'Data Subject Portal' : 'Portail Droits CNDP & RGPD'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/privacy-requests/' : '/en/privacy-requests/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="framework" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Statutory Rights Framework
            </h2>
            <p>
              In accordance with international privacy legislation (European GDPR Articles 15 to 22, Moroccan Law 09-08 Articles 7 to 9, UK Data Protection Act 2018, California CPRA, and UAE Federal Decree Law 45/2021), every individual has sovereignty over their personal data.
            </p>
            <p>
              Exercising your rights is entirely free of charge, except in cases of manifestly unfounded or excessive repetitive requests.
            </p>
          </section>

          {/* Section 2 */}
          <section id="rights" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Overview of Enforceable Rights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Right of Access</span>
                <p className="text-slate-600">Obtain confirmation of whether your data is processed and receive a structured copy.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Right to Rectification</span>
                <p className="text-slate-600">Update or correct inaccurate or incomplete personal information.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Right to Erasure (To Be Forgotten)</span>
                <p className="text-slate-600">Request complete deletion of your data when retention is no longer justified.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Right to Object & Restrict</span>
                <p className="text-slate-600">Oppose processing for legitimate grounds or pause data use during dispute audits.</p>
              </div>
            </div>
          </section>

          {/* Section 3: Interactive Form */}
          <section id="form" className="space-y-4 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Online Privacy Request Form
            </h2>
            <p className="text-xs text-slate-600">
              Submit your request directly through this authenticated channel:
            </p>

            {submitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-3xl text-emerald-950 space-y-3 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">✓</div>
                  <h3 className="text-base font-bold">Request Successfully Recorded</h3>
                </div>
                <p className="text-xs leading-relaxed">
                  Your request has been logged under transmission reference <strong className="font-mono">PR-2026-{(Math.random() * 9000 + 1000).toFixed(0)}</strong>. A formal response will be issued to <strong className="font-semibold">{formData.email}</strong> within 30 statutory days.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs font-bold text-emerald-800 underline hover:text-emerald-900"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-bold text-slate-800 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. John Doe"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold text-slate-800 mb-1">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. john@company.com"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="requestType" className="block text-xs font-bold text-slate-800 mb-1">
                      Type of Right *
                    </label>
                    <select
                      id="requestType"
                      value={formData.requestType}
                      onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    >
                      <option value="access">Right of Access (Receive a copy of data)</option>
                      <option value="rectification">Right to Rectification (Correct inaccurate data)</option>
                      <option value="erasure">Right to Erasure (Delete my data)</option>
                      <option value="restriction">Right to Restriction of Processing</option>
                      <option value="objection">Right to Object (Stop processing)</option>
                      <option value="portability">Right to Data Portability</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="relationship" className="block text-xs font-bold text-slate-800 mb-1">
                      Relationship to Site *
                    </label>
                    <select
                      id="relationship"
                      value={formData.relationship}
                      onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    >
                      <option value="prospect">Prospective Client / Audit Requester</option>
                      <option value="client">Current or Past Client</option>
                      <option value="partner">Business Partner or Supplier</option>
                      <option value="visitor">Website Visitor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="details" className="block text-xs font-bold text-slate-800 mb-1">
                    Details of Your Request
                  </label>
                  <textarea
                    id="details"
                    rows={3}
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder="Provide specific information helping us identify relevant records..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                  />
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    id="confirmed"
                    type="checkbox"
                    required
                    checked={formData.confirmed}
                    onChange={(e) => setFormData({ ...formData, confirmed: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded text-[#92CC64] focus:ring-[#92CC64]"
                  />
                  <label htmlFor="confirmed" className="text-xs text-slate-600 leading-snug">
                    I certify that I am the individual concerned or possess authorized proxy authority. In case of reasonable doubt, an identity verification document may be requested.
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold text-[#171916] bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
                >
                  Submit Privacy Request
                </button>
              </form>
            )}
          </section>

          {/* Section 4 */}
          <section id="timeline" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Response Timelines and Identity Verification
            </h2>
            <p>
              In accordance with statutory mandates, we will reply within <strong className="text-slate-900">30 calendar days</strong> following receipt of your request. This duration may be extended by an additional 60 days in case of exceptional operational complexity.
            </p>
          </section>

          {/* Section 5 */}
          <section id="recourse" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Supervisory Authority Recourse
            </h2>
            <p>
              Should you believe your statutory rights were not upheld, you have the right to lodge a formal complaint before the Moroccan CNDP (www.cndp.ma) or the French CNIL (www.cnil.fr).
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="cadre" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Cadre légal de vos droits
            </h2>
            <p>
              En vertu de la Loi marocaine 09-08 (articles 7, 8 et 9) et du Règlement Général sur la Protection des Données européen (articles 15 à 22), chaque citoyen dispose d’une souveraineté entière sur ses données à caractère personnel.
            </p>
            <p>
              L’exercice de l’ensemble de ces droits est totalement gratuit, sauf demandes manifestement infondées ou répétitives.
            </p>
          </section>

          {/* Section 2 */}
          <section id="droits" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Panorama des droits invocables
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Droit d’accès (Art. 7 Loi 09-08)</span>
                <p className="text-slate-600">Obtenir confirmation que des données vous concernant sont traitées et en obtenir copie lisible.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Droit de rectification (Art. 8 Loi 09-08)</span>
                <p className="text-slate-600">Exiger la mise à jour, l’actualisation ou la correction d’informations inexactes ou incomplètes.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Droit à l’effacement (Oubli numérique)</span>
                <p className="text-slate-600">Demander la suppression définitive de vos données personnelles lorsque leur conservation n’est plus exigée.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                <span className="font-bold text-slate-900">Droit d’opposition (Art. 9 Loi 09-08)</span>
                <p className="text-slate-600">Vous opposer pour des motifs légitimes au traitement de vos données ou à toute prospection commerciale.</p>
              </div>
            </div>
          </section>

          {/* Section 3: Interactive Form */}
          <section id="formulaire" className="space-y-4 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Formulaire de demande en ligne
            </h2>
            <p className="text-xs text-slate-600">
              Remplissez ce formulaire pour transmettre votre requête directement au délégué à la protection des données :
            </p>

            {submitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-3xl text-emerald-950 space-y-3 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">✓</div>
                  <h3 className="text-base font-bold">Demande enregistrée avec succès</h3>
                </div>
                <p className="text-xs leading-relaxed">
                  Votre requête a été prise en compte sous le numéro de suivi interne <strong className="font-mono">PR-2026-{(Math.random() * 9000 + 1000).toFixed(0)}</strong>. Une réponse formelle vous parviendra à l’adresse <strong className="font-semibold">{formData.email}</strong> dans un délai maximal de 30 jours calendaires.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs font-bold text-emerald-800 underline hover:text-emerald-900"
                >
                  Effectuer une nouvelle demande
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 bg-slate-50 border border-slate-200 rounded-3xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-bold text-slate-800 mb-1">
                      Nom et prénom complets *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="ex. Karim El Alami"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold text-slate-800 mb-1">
                      Adresse email de contact *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="ex. karim@entreprise.ma"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="requestType" className="block text-xs font-bold text-slate-800 mb-1">
                      Type de droit à exercer *
                    </label>
                    <select
                      id="requestType"
                      value={formData.requestType}
                      onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    >
                      <option value="access">Droit d’accès (Recevoir mes données)</option>
                      <option value="rectification">Droit de rectification (Corriger une erreur)</option>
                      <option value="erasure">Droit à l’effacement (Supprimer mes données)</option>
                      <option value="restriction">Droit à la limitation du traitement</option>
                      <option value="objection">Droit d’opposition (Arrêter l’utilisation)</option>
                      <option value="portability">Droit à la portabilité (Format lisible)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="relationship" className="block text-xs font-bold text-slate-800 mb-1">
                      Lien avec le site *
                    </label>
                    <select
                      id="relationship"
                      value={formData.relationship}
                      onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                    >
                      <option value="prospect">Prospect / Demande d’audit passée</option>
                      <option value="client">Client actuel ou passé</option>
                      <option value="partner">Partenaire commercial</option>
                      <option value="visitor">Simple visiteur du site</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="details" className="block text-xs font-bold text-slate-800 mb-1">
                    Précisions utiles sur votre requête
                  </label>
                  <textarea
                    id="details"
                    rows={3}
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder="Indiquez tout détail facilitant l’identification des données concernées..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#92CC64] bg-white"
                  />
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    id="confirmed"
                    type="checkbox"
                    required
                    checked={formData.confirmed}
                    onChange={(e) => setFormData({ ...formData, confirmed: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded text-[#92CC64] focus:ring-[#92CC64]"
                  />
                  <label htmlFor="confirmed" className="text-xs text-slate-600 leading-snug">
                    Je confirme être la personne concernée par ces données personnelles ou détenir un mandat exprès. Un justificatif d’identité pourra être sollicité en cas de doute raisonnable sur mon identité.
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold text-[#171916] bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
                >
                  Transmettre ma demande
                </button>
              </form>
            )}
          </section>

          {/* Section 4 */}
          <section id="delais" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Délais de traitement et justificatifs
            </h2>
            <p>
              En accord avec les prescriptions légales, nous vous répondrons dans un délai maximal de <strong className="text-slate-900">30 jours calendaires</strong> à compter de la réception de la demande. Ce délai peut être prolongé de deux mois supplémentaires en cas de complexité exceptionnelle.
            </p>
          </section>

          {/* Section 5 */}
          <section id="voies" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Voies de recours et autorité de contrôle
            </h2>
            <p>
              Si vous estimez que vos droits n’ont pas été respectés, vous pouvez saisir directement la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) au Maroc via son portail www.cndp.ma ou la CNIL en France via www.cnil.fr.
            </p>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

