import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface CookiePolicyPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const CookiePolicyPage: React.FC<CookiePolicyPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'definition', label: 'Qu’est-ce qu’un cookie ou traceur ?' },
    { id: 'categories', label: 'Typologies de cookies utilisées' },
    { id: 'inventaire', label: 'Inventaire détaillé des traceurs' },
    { id: 'gestion', label: 'Gestion et retrait du consentement' },
    { id: 'navigateurs', label: 'Configuration au niveau du navigateur' },
  ];

  const tocEn: TocItem[] = [
    { id: 'definition', label: 'What is a Cookie or Tracker?' },
    { id: 'categories', label: 'Categories of Cookies in Use' },
    { id: 'inventory', label: 'Comprehensive Cookie Inventory' },
    { id: 'management', label: 'Managing and Withdrawing Consent' },
    { id: 'browsers', label: 'Browser Level Configuration' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Cookie Policy' : 'Politique relative aux Cookies'}
      subtitle={
        isEn
          ? 'Transparent inventory and management guidance for cookies, local storage, and tracking technologies under GDPR, ePrivacy Directive, and Moroccan Law 09-08.'
          : 'Inventaire transparent et guide de gestion des cookies, traceurs et stockage local en conformité avec le RGPD, la directive ePrivacy et la Loi marocaine 09-08.'
      }
      badge={isEn ? 'ePrivacy & Consent Standard' : 'Directive ePrivacy & CNDP'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/cookie-policy/' : '/en/cookie-policy/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="definition" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. What is a Cookie or Tracker?
            </h2>
            <p>
              A cookie is a small text file or data token deposited on your terminal (computer, smartphone, or tablet) during your visit to a website. These technologies allow websites to maintain secure browsing sessions, remember user preferences, and collect anonymous telemetry data.
            </p>
            <p>
              In addition to standard HTTP cookies, modern web platforms may use browser LocalStorage or SessionStorage to store operational tokens locally without transmitting unnecessary header data across network requests.
            </p>
          </section>

          {/* Section 2 */}
          <section id="categories" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Categories of Cookies Used on This Website
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">1. Strictly Necessary (Exempt from consent)</span>
                <p className="text-slate-600">
                  Required for core website security, route integrity, and saving your cookie preferences. They cannot be disabled through our interface.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">2. Functional & Preference Trackers</span>
                <p className="text-slate-600">
                  Store your language preferences (FR/EN) and UI configurations to guarantee a fluid return visit.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">3. Audience Measurement & Analytics</span>
                <p className="text-slate-600">
                  Allow us to measure page visits, bounce rates, and navigation paths in aggregated anonymized form to upgrade consulting content quality.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">4. Marketing & Conversion Measurement</span>
                <p className="text-slate-600">
                  Activated solely with your express consent to measure the conversion performance of direct audit submissions.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="inventory" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Comprehensive Cookie Inventory
            </h2>
            <p>
              Below is the verified inventory of cookies and storage keys that may be stored on your device:
            </p>

            {/* Mobile Touch-Friendly Card View (< md) */}
            <div className="md:hidden space-y-3">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">yc_cookie_consent_v1</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-200 text-slate-800 rounded-md shrink-0">
                    Necessary
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Provider:</strong> www.yassinechouraichi.com · <strong className="text-slate-700">Duration:</strong> 12 months
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Stores your cookie consent preferences and GPC status in LocalStorage.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">yc_lang_choice</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Functional
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Provider:</strong> www.yassinechouraichi.com · <strong className="text-slate-700">Duration:</strong> 12 months
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Remembers chosen navigation language (French or English).
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">_ga</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Analytics
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Provider:</strong> Google LLC · <strong className="text-slate-700">Duration:</strong> 24 months
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Distinguishes unique users anonymously under Google Consent Mode v2.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">_ga_*</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Analytics
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Provider:</strong> Google LLC · <strong className="text-slate-700">Duration:</strong> 24 months
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Maintains anonymous session state for Google Analytics 4.
                </p>
              </div>
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded-xl">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="p-3.5 border border-slate-200">Identifier</th>
                    <th className="p-3.5 border border-slate-200">Provider</th>
                    <th className="p-3.5 border border-slate-200">Category</th>
                    <th className="p-3.5 border border-slate-200">Duration</th>
                    <th className="p-3.5 border border-slate-200">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">yc_cookie_consent_v1</td>
                    <td className="p-3.5 font-semibold">www.yassinechouraichi.com</td>
                    <td className="p-3.5">Strictly Necessary</td>
                    <td className="p-3.5">12 months</td>
                    <td className="p-3.5">Stores your cookie consent preferences and GPC status in LocalStorage.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">yc_lang_choice</td>
                    <td className="p-3.5 font-semibold">www.yassinechouraichi.com</td>
                    <td className="p-3.5">Functional</td>
                    <td className="p-3.5">12 months</td>
                    <td className="p-3.5">Remembers chosen navigation language (French or English).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">_ga</td>
                    <td className="p-3.5 font-semibold">Google LLC</td>
                    <td className="p-3.5">Analytics (Optional)</td>
                    <td className="p-3.5">24 months</td>
                    <td className="p-3.5">Distinguishes unique users anonymously under consent mode v2.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">_ga_*</td>
                    <td className="p-3.5 font-semibold">Google LLC</td>
                    <td className="p-3.5">Analytics (Optional)</td>
                    <td className="p-3.5">24 months</td>
                    <td className="p-3.5">Maintains anonymous session state for Google Analytics 4.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="management" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Managing and Withdrawing Your Consent
            </h2>
            <p>
              You have the right to withdraw or modify your consent at any moment without any impact on site navigation speed. You can trigger your preference manager directly using the button below:
            </p>
            {onOpenCookiePreferences && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="px-5 py-3 text-xs font-bold text-[#171916] bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
                >
                  Open Cookie Preference Center
                </button>
              </div>
            )}
            <p className="text-xs text-slate-500 pt-2">
              Our system also natively supports Global Privacy Control (GPC). If your browser transmits a GPC signal, all non essential trackers are disabled automatically.
            </p>
          </section>

          {/* Section 5 */}
          <section id="browsers" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Browser Level Configuration
            </h2>
            <p>
              You can also manage or purge cookies directly through your web browser parameters:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Google Chrome:</strong> Settings {'>'} Privacy and Security {'>'} Third-party cookies</li>
              <li><strong>Apple Safari:</strong> Preferences {'>'} Privacy {'>'} Block all cookies</li>
              <li><strong>Mozilla Firefox:</strong> Settings {'>'} Privacy & Security {'>'} Enhanced Tracking Protection</li>
              <li><strong>Microsoft Edge:</strong> Settings {'>'} Cookies and site permissions {'>'} Manage and delete cookies</li>
            </ul>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="definition" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Qu’est-ce qu’un cookie ou traceur ?
            </h2>
            <p>
              Un cookie est un fichier texte ou un jeton d’information déposé sur votre terminal (ordinateur, tablette ou smartphone) lors de la consultation d’un site internet. Il permet au site de reconnaître votre navigateur, de sécuriser vos sessions et de mémoriser vos préférences de navigation.
            </p>
            <p>
              Au-delà des cookies HTTP traditionnels, les technologies modernes exploitent également le stockage local (LocalStorage ou SessionStorage) afin de préserver vos réglages sans alourdir les en-têtes réseau lors de chaque requête.
            </p>
          </section>

          {/* Section 2 */}
          <section id="categories" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Typologies de cookies utilisées sur ce site
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">1. Cookies strictement nécessaires (exemptés)</span>
                <p className="text-slate-600">
                  Indispensables pour naviguer, sécuriser les accès et enregistrer vos choix de consentement. Ils ne peuvent être désactivés.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">2. Traceurs de personnalisation fonctionnelle</span>
                <p className="text-slate-600">
                  Mémorisent vos préférences de langue (FR/EN) et vos choix d’interface pour fluidifier vos visites futures.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">3. Mesure d’audience et statistiques</span>
                <p className="text-slate-600">
                  Permettent de comptabiliser les visites et d’analyser le parcours des utilisateurs de manière agrégée et anonymisée pour perfectionner les contenus.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-900">4. Optimisation des conversions marketing</span>
                <p className="text-slate-600">
                  Activés uniquement après votre accord exprès pour analyser la pertinence des demandes d’audit soumises sur le site.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="inventaire" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Inventaire détaillé des traceurs
            </h2>
            <p>
              Voici l’inventaire exhaustif des traceurs et clés de stockage susceptibles d’être déposés sur votre terminal :
            </p>

            {/* Mobile Touch-Friendly Card View (< md) */}
            <div className="md:hidden space-y-3">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">yc_cookie_consent_v1</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-200 text-slate-800 rounded-md shrink-0">
                    Nécessaire
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Émetteur :</strong> www.yassinechouraichi.com · <strong className="text-slate-700">Durée :</strong> 12 mois
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Mémorise l’état de vos choix de consentement et du signal GPC dans le LocalStorage.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">yc_lang_choice</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#92CC64]/20 text-slate-800 rounded-md shrink-0">
                    Fonctionnel
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Émetteur :</strong> www.yassinechouraichi.com · <strong className="text-slate-700">Durée :</strong> 12 mois
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Conserve la langue de navigation sélectionnée (Français ou Anglais).
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">_ga</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Statistiques
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Émetteur :</strong> Google LLC · <strong className="text-slate-700">Durée :</strong> 24 mois
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Distingue les utilisateurs uniques de manière anonymisée sous Google Consent Mode v2.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900 break-all">_ga_*</span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Statistiques
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong className="text-slate-700">Émetteur :</strong> Google LLC · <strong className="text-slate-700">Durée :</strong> 24 mois
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Conserve l’état de la session anonyme pour Google Analytics 4.
                </p>
              </div>
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded-xl">
                <thead>
                  <tr className="bg-slate-100 text-slate-900">
                    <th className="p-3.5 border border-slate-200">Identifiant</th>
                    <th className="p-3.5 border border-slate-200">Émetteur</th>
                    <th className="p-3.5 border border-slate-200">Catégorie</th>
                    <th className="p-3.5 border border-slate-200">Durée</th>
                    <th className="p-3.5 border border-slate-200">Rôle technique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">yc_cookie_consent_v1</td>
                    <td className="p-3.5 font-semibold">www.yassinechouraichi.com</td>
                    <td className="p-3.5">Strictement nécessaire</td>
                    <td className="p-3.5">12 mois</td>
                    <td className="p-3.5">Mémorise l’état de vos choix de consentement et du signal GPC dans le LocalStorage.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">yc_lang_choice</td>
                    <td className="p-3.5 font-semibold">www.yassinechouraichi.com</td>
                    <td className="p-3.5">Fonctionnel</td>
                    <td className="p-3.5">12 mois</td>
                    <td className="p-3.5">Conserve la langue de navigation sélectionnée (Français ou Anglais).</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">_ga</td>
                    <td className="p-3.5 font-semibold">Google LLC</td>
                    <td className="p-3.5">Statistiques (Optionnel)</td>
                    <td className="p-3.5">24 mois</td>
                    <td className="p-3.5">Distingue les utilisateurs uniques de manière anonymisée sous Google Consent Mode v2.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-mono font-semibold">_ga_*</td>
                    <td className="p-3.5 font-semibold">Google LLC</td>
                    <td className="p-3.5">Statistiques (Optionnel)</td>
                    <td className="p-3.5">24 mois</td>
                    <td className="p-3.5">Conserve l’état de la session anonyme pour Google Analytics 4.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section id="gestion" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Gestion et retrait du consentement
            </h2>
            <p>
              Vous pouvez à tout instant modifier vos choix ou retirer l’ensemble de vos consentements sans pénalité sur votre navigation. Cliquez sur le bouton ci-dessous pour rouvrir le centre de préférences :
            </p>
            {onOpenCookiePreferences && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="px-5 py-3 text-xs font-bold text-[#171916] bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
                >
                  Ouvrir le centre de préférences cookies
                </button>
              </div>
            )}
            <p className="text-xs text-slate-500 pt-2">
              Notre infrastructure honore également le signal Global Privacy Control (GPC). Lorsque votre navigateur le diffuse, les traceurs optionnels sont bloqués d’office.
            </p>
          </section>

          {/* Section 5 */}
          <section id="navigateurs" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Configuration au niveau du navigateur
            </h2>
            <p>
              Vous pouvez également paramétrer ou supprimer vos cookies directement depuis votre logiciel de navigation :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Google Chrome :</strong> Paramètres {'>'} Confidentialité et sécurité {'>'} Cookies tiers</li>
              <li><strong>Apple Safari :</strong> Préférences {'>'} Confidentialité {'>'} Bloquer tous les cookies</li>
              <li><strong>Mozilla Firefox :</strong> Paramètres {'>'} Vie privée et sécurité {'>'} Protection renforcée contre le pistage</li>
              <li><strong>Microsoft Edge :</strong> Paramètres {'>'} Cookies et autorisations de site {'>'} Gérer et supprimer les cookies</li>
            </ul>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

