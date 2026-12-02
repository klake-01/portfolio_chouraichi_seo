import React, { useState } from 'react';

export interface TocItem {
  id: string;
  label: string;
}

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  badge: string;
  lastUpdated: string;
  lang: 'fr' | 'en';
  alternateUrl: string;
  toc: TocItem[];
  children: React.ReactNode;
  onOpenCookiePreferences?: () => void;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({
  title,
  subtitle,
  badge,
  lastUpdated,
  lang,
  alternateUrl,
  toc,
  children,
  onOpenCookiePreferences,
}) => {
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const isEn = lang === 'en';

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pt-1 sm:pt-2 pb-16 selection:bg-[#92CC64]/20 selection:text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3 sm:mb-5">
          <ol className="flex items-center space-x-2 text-xs text-slate-500">
            <li>
              <a
                href={isEn ? '/en/' : '/'}
                className="hover:text-slate-900 transition-colors"
              >
                {isEn ? 'Home' : 'Accueil'}
              </a>
            </li>
            <li>
              <span className="text-slate-300">/</span>
            </li>
            <li className="font-semibold text-slate-800" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        {/* Hero Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#92CC64]/15 text-slate-800 border border-[#92CC64]/30">
                <span className="w-2 h-2 rounded-full bg-[#92CC64]" />
                {badge}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2">
                <span>
                  {isEn ? 'Last updated:' : 'Dernière mise à jour :'} <strong className="text-slate-700">{lastUpdated}</strong>
                </span>
                <span>•</span>
                <span>
                  {isEn ? 'Official Version:' : 'Version officielle :'} <span className="font-semibold text-slate-700">v2.1</span>
                </span>
                <span>•</span>
                <span>
                  {isEn ? 'Jurisdictions covered:' : 'Périmètre juridique :'} <span className="font-semibold text-slate-700">UE, UK, USA, UAE, Maroc</span>
                </span>
              </div>
            </div>

            {/* Utility actions */}
            <div className="flex flex-wrap items-center gap-3 shrink-0 print:hidden">
              <a
                href={alternateUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
                title={isEn ? 'Voir en Français' : 'View in English'}
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                {isEn ? 'Français' : 'English'}
              </a>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
                aria-label={isEn ? 'Print this document' : 'Imprimer ce document'}
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                {isEn ? 'Print' : 'Imprimer'}
              </button>

              {onOpenCookiePreferences && (
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#92CC64]/20 hover:bg-[#92CC64]/30 text-slate-900 transition-colors border border-[#92CC64]/40"
                >
                  <svg className="w-4 h-4 text-[#92CC64]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  {isEn ? 'Cookie Settings' : 'Paramètres cookies'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Table of Contents Accordion */}
        {toc.length > 0 && (
          <div className="lg:hidden mb-6 print:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen(!mobileTocOpen)}
              className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 text-sm font-bold text-slate-800 shadow-sm"
              aria-expanded={mobileTocOpen}
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#92CC64]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                </svg>
                {isEn ? 'Summary and Navigation' : 'Sommaire du document'}
              </span>
              <svg
                className={`w-5 h-5 text-slate-500 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {mobileTocOpen && (
              <div className="mt-2 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-2">
                {toc.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileTocOpen(false)}
                    className="block text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 py-1.5 px-2 rounded-lg transition-colors"
                  >
                    <span className="font-semibold text-slate-500 mr-2">{idx + 1}.</span>
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sticky Sidebar TOC */}
          {toc.length > 0 && (
            <aside aria-label={isEn ? 'Table of contents' : 'Sommaire'} className="hidden lg:block lg:col-span-4 sticky top-28 print:hidden">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="w-2 h-2 rounded-full bg-[#92CC64]" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isEn ? 'Table of Contents' : 'Sommaire'}
                  </h2>
                </div>
                <nav aria-label="Table of contents" className="space-y-1">
                  {toc.map((item, idx) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-50 py-2 px-3 rounded-xl transition-all font-medium border-l-2 border-transparent hover:border-[#92CC64]"
                    >
                      <span className="font-bold text-slate-500 mr-2">{idx + 1}.</span>
                      {item.label}
                    </a>
                  ))}
                </nav>

                <div className="pt-4 border-t border-slate-100">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <p className="text-[11px] font-bold text-slate-800">
                      {isEn ? 'Official Contact for Rights' : 'Délégué à la protection des données'}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {isEn
                        ? 'For any request regarding privacy or your rights under law:'
                        : 'Pour exercer vos droits ou poser une question légale :'}
                    </p>
                    <span
                      dangerouslySetInnerHTML={{
                        __html:
                          '<!--email_off--><a href="mailto:chouraichi116@gmail.com" class="text-xs font-bold text-slate-900 hover:text-[#92CC64] underline block break-all">chouraichi116@gmail.com</a><!--/email_off-->',
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Article Content */}
          <div className={toc.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-8 leading-relaxed text-slate-700">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

