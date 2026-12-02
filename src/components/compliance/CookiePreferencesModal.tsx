import React, { useState, useEffect } from 'react';
import {
  getStoredConsent,
  saveConsentPreferences,
  acceptAllCookies,
  rejectNonEssentialCookies,
  checkGpcSignal,
  ConsentPreferences
} from '../../services/consentManager';

interface CookiePreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: 'fr' | 'en';
}

export const CookiePreferencesModal: React.FC<CookiePreferencesModalProps> = ({
  isOpen,
  onClose,
  lang = 'fr',
}) => {
  const [prefs, setPrefs] = useState<{
    functional: boolean;
    analytics: boolean;
    marketing: boolean;
  }>({
    functional: false,
    analytics: false,
    marketing: false,
  });

  const isGpc = checkGpcSignal();

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredConsent();
      if (stored) {
        setPrefs({
          functional: stored.functional,
          analytics: stored.analytics,
          marketing: stored.marketing,
        });
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    saveConsentPreferences(prefs);
    onClose();
  };

  const handleAcceptAll = () => {
    acceptAllCookies();
    onClose();
  };

  const handleRejectAll = () => {
    rejectNonEssentialCookies();
    onClose();
  };

  const isEn = lang === 'en';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-preferences-title"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 id="cookie-preferences-title" className="text-xl font-bold text-slate-900 tracking-tight">
              {isEn ? 'Cookie & Privacy Preferences' : 'Préférences des cookies et confidentialité'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {isEn
                ? 'Control how your data and cookies are used on this website.'
                : 'Contrôlez la manière dont vos données et traceurs sont gérés sur ce site.'}
            </p>
          </div>
          <button type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
            aria-label={isEn ? 'Close modal' : 'Fermer la boîte de dialogue'}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-600">
          {isGpc && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start space-x-3">
              <span className="w-2.5 h-2.5 mt-1 rounded-full bg-emerald-500 shrink-0" />
              <p className="text-xs text-emerald-900 leading-relaxed">
                {isEn
                  ? 'Global Privacy Control (GPC) signal detected. Non-essential tracking is automatically disabled to respect your browser privacy choice.'
                  : 'Signal Global Privacy Control (GPC) détecté. Les traceurs non essentiels sont automatiquement désactivés conformément au choix de votre navigateur.'}
              </p>
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-600">
            {isEn
              ? 'We respect your privacy under GDPR (EU), UK GDPR, CCPA/CPRA (US), Federal Decree Law 45/2021 (UAE), and Moroccan Law 09-08 (CNDP). Choose which categories you consent to activate.'
              : 'Nous respectons votre vie privée conformément au RGPD (UE), UK GDPR, CCPA/CPRA (USA), Décret-Loi fédéral 45/2021 (EAU) et Loi 09-08 marocaine (CNDP). Choisissez les catégories autorisées.'}
          </p>

          {/* Category 1: Strictly Necessary */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">
                  {isEn ? 'Strictly Necessary Cookies' : 'Cookies strictement nécessaires'}
                </span>
                <span className="ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-slate-200 text-slate-700 rounded-md">
                  {isEn ? 'Always Active' : 'Toujours actif'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={true}
                disabled={true}
                className="w-5 h-5 rounded text-[#92CC64] focus:ring-[#92CC64] cursor-not-allowed opacity-60"
                aria-label={isEn ? 'Strictly necessary cookies always enabled' : 'Cookies strictement nécessaires toujours actifs'}
              />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isEn
                ? 'Essential for core website operation, security, network routing, and remembering your privacy choices. These cannot be switched off.'
                : 'Indispensables au fonctionnement technique, à la sécurité, à la navigation fluide et à la mémorisation de vos choix de confidentialité. Ils ne peuvent être désactivés.'}
            </p>
          </div>

          {/* Category 2: Functional */}
          <div className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors space-y-2">
            <div className="flex items-center justify-between">
              <span id="cookie-pref-functional-label" className="font-bold text-slate-900">
                {isEn ? 'Functional Preferences' : 'Préférences fonctionnelles'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.functional}
                  role="switch"
                  aria-checked={prefs.functional}
                  aria-labelledby="cookie-pref-functional-label"
                  onChange={(e) => setPrefs({ ...prefs, functional: e.target.checked })}
                  className="sr-only peer"
                />
                <span aria-hidden="true" className="block w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#92CC64] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#92CC64]"></span>
              </label>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isEn
                ? 'Save your preferred interface language, theme preferences, and personalized consultation display parameters.'
                : 'Permettent de mémoriser votre langue préférée, les réglages d’affichage et vos choix de personnalisation.'}
            </p>
          </div>

          {/* Category 3: Analytics */}
          <div className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors space-y-2">
            <div className="flex items-center justify-between">
              <span id="cookie-pref-analytics-label" className="font-bold text-slate-900">
                {isEn ? 'Audience Analytics & Performance' : 'Mesure d’audience et performance'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.analytics}
                  role="switch"
                  aria-checked={prefs.analytics}
                  aria-labelledby="cookie-pref-analytics-label"
                  onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
                  className="sr-only peer"
                />
                <span aria-hidden="true" className="block w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#92CC64] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#92CC64]"></span>
              </label>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isEn
                ? 'Help us understand site traffic, popular consulting pages, and user journeys anonymously to refine content quality.'
                : 'Aident à mesurer l’audience de manière agrégée et anonymisée pour perfectionner l’architecture et les contenus.'}
            </p>
          </div>

          {/* Category 4: Marketing */}
          <div className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors space-y-2">
            <div className="flex items-center justify-between">
              <span id="cookie-pref-marketing-label" className="font-bold text-slate-900">
                {isEn ? 'Marketing & Conversion Optimization' : 'Marketing et conversion'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.marketing}
                  role="switch"
                  aria-checked={prefs.marketing}
                  aria-labelledby="cookie-pref-marketing-label"
                  onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
                  className="sr-only peer"
                />
                <span aria-hidden="true" className="block w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#92CC64] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#92CC64]"></span>
              </label>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isEn
                ? 'Used solely to evaluate conversion effectiveness of strategic audit requests. We do not sell personal data to data brokers.'
                : 'Utilisés pour évaluer l’efficacité des prises de contact stratégiques. Nous ne revendons aucune donnée personnelle à des tiers.'}
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRejectAll}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            {isEn ? 'Reject All Non-Essential' : 'Tout refuser'}
          </button>
          <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-200 hover:bg-slate-300 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {isEn ? 'Save My Choices' : 'Enregistrer mes choix'}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-[#171916] bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
            >
              {isEn ? 'Accept All' : 'Tout accepter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

