import React, { useState, useEffect } from 'react';
import {
  getStoredConsent,
  acceptAllCookies,
  rejectNonEssentialCookies,
  onConsentChange,
  checkGpcSignal
} from '../../services/consentManager';

interface CookieConsentBannerProps {
  onOpenPreferences: () => void;
  lang?: 'fr' | 'en';
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPreferences,
  lang = 'fr',
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  useEffect(() => {
    // Check if consent has already been set
    const consent = getStoredConsent();
    if (!consent) {
      // Delay slightly for smooth entrance
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    // Listen for updates from modal or other components
    const unsubscribe = onConsentChange(() => {
      setIsVisible(false);
      setHasInteracted(true);
    });
    return unsubscribe;
  }, []);

  if (!isVisible || hasInteracted) return null;

  const isEn = lang === 'en';
  const isGpc = checkGpcSignal();

  const handleAcceptAll = () => {
    acceptAllCookies();
    setIsVisible(false);
  };

  const handleRejectNonEssential = () => {
    rejectNonEssentialCookies();
    setIsVisible(false);
  };

  return (
    <div
      role="region"
      aria-label={isEn ? 'Cookie Consent Notice' : 'Avis de consentement aux cookies'}
      className="fixed bottom-0 inset-x-0 z-40 p-4 sm:p-6 pointer-events-none"
    >
      <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200/90 pointer-events-auto transition-all animate-slideUp">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Text block */}
          <div className="space-y-2 flex-1">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#92CC64]" />
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {isEn ? 'Privacy and Cookie Choices' : 'Respect de votre vie privée et gestion des cookies'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isEn ? (
                <>
                  We use cookies and similar technologies to ensure reliable site operation, remember preferences, and analyze audience reach under GDPR, UK GDPR, CCPA/CPRA, UAE Federal Decree Law 45/2021, and Moroccan Law 09-08. You may accept all, refuse non-essential cookies, or fine tune your choices. For detailed information, consult our{' '}
                  <a href="/en/cookie-policy/" className="text-slate-900 font-semibold underline hover:text-[#92CC64] transition-colors">
                    Cookie Policy
                  </a>{' '}
                  and{' '}
                  <a href="/en/privacy-policy/" className="text-slate-900 font-semibold underline hover:text-[#92CC64] transition-colors">
                    Privacy Policy
                  </a>.
                </>
              ) : (
                <>
                  Ce site utilise des cookies techniques nécessaires à son bon fonctionnement et, sous réserve de votre consentement, des cookies de mesure d’audience pour perfectionner votre expérience de navigation, dans le respect du RGPD, du droit britannique, du CCPA américain, de la réglementation des Émirats arabes unis et de la loi marocaine 09-08 (CNDP). Pour en savoir plus, consultez notre{' '}
                  <a href="/cookie-policy/" className="text-slate-900 font-semibold underline hover:text-[#92CC64] transition-colors">
                    politique relative aux cookies
                  </a>{' '}
                  et notre{' '}
                  <a href="/privacy-policy/" className="text-slate-900 font-semibold underline hover:text-[#92CC64] transition-colors">
                    politique de confidentialité
                  </a>.
                </>
              )}
            </p>
            {isGpc && (
              <p className="text-[11px] text-emerald-700 font-medium">
                {isEn
                  ? 'Your browser transmits a Global Privacy Control signal, honored automatically.'
                  : 'Votre navigateur émet un signal Global Privacy Control, automatiquement pris en compte.'}
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRejectNonEssential}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all text-center focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {isEn ? 'Reject Non-Essential' : 'Refuser non essentiels'}
            </button>
            <button
              type="button"
              onClick={onOpenPreferences}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-all text-center focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {isEn ? 'Customize' : 'Personnaliser'}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#92CC64] hover:bg-[#83b859] rounded-xl shadow-sm transition-all text-center focus:outline-none focus:ring-2 focus:ring-[#92CC64]"
            >
              {isEn ? 'Accept All' : 'Tout accepter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

