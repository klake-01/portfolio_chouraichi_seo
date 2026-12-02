/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { ArrowLeft, Home, Compass, MessageSquare, BookOpen } from 'lucide-react';
import { Language } from '../data/portfolioData';
import { Button } from '../components/ui/Button';

interface NotFoundPageProps {
  lang: Language;
  onNavigate: (path: string) => void;
  isBlogComingSoon?: boolean;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  lang,
  onNavigate,
  isBlogComingSoon = false,
}) => {
  const isEn = lang === 'en';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = isBlogComingSoon
      ? (isEn ? 'Blog & Resources (Coming Soon) | Yassine Chouraichi' : 'Blog & Ressources (Bientôt Disponible) | Yassine Chouraichi')
      : (isEn ? 'Page Not Found (404) | Yassine Chouraichi' : 'Page Introuvable (404) | Yassine Chouraichi');
  }, [isBlogComingSoon, isEn]);

  return (
    <section className="min-h-[75vh] flex items-center justify-center py-20 px-6 sm:px-8 bg-[#FAFAF8] relative overflow-hidden">
      {/* Background Subtle Ambient Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#92CC64]/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-2xl mx-auto text-center relative z-10">
        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8EAE5] shadow-[0_2px_8px_rgba(23,25,22,0.04)] mb-8">
          <span className="w-2 h-2 rounded-full bg-[#92CC64] animate-pulse" />
          <span className="text-xs font-mono font-semibold tracking-wider text-[#171916] uppercase">
            {isBlogComingSoon
              ? (isEn ? 'Publishing Roadmap' : 'Publication en cours')
              : (isEn ? 'Error 404' : 'Erreur 404')}
          </span>
        </div>

        {/* Visual Code or Icon */}
        <div className="text-7xl sm:text-8xl font-mono font-black text-[#171916] tracking-tighter mb-6 selection:bg-[#92CC64]">
          {isBlogComingSoon ? (
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-2xl bg-[#EBF6E4] border border-[#C8E5B4] flex items-center justify-center text-[#3F7A1F]">
                <BookOpen className="w-10 h-10" />
              </div>
            </div>
          ) : (
            '404'
          )}
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171916] tracking-tight mb-4">
          {isBlogComingSoon
            ? (isEn ? 'Strategic Blog & Deep Technical Case Studies' : 'Blog Stratégique et Retours d’Expérience SEO')
            : (isEn ? 'This page does not exist or has been moved.' : 'Cette page n’existe pas ou a été déplacée.')}
        </h1>

        {/* Description */}
        <p className="text-base sm:text-lg text-[#525650] leading-relaxed mb-10 max-w-xl mx-auto">
          {isBlogComingSoon
            ? (isEn
                ? 'Our comprehensive engineering guides, Core Web Vitals blueprints, and real world SEO case studies are currently in final editorial review. They will be published very soon.'
                : 'Nos guides d’ingénierie technique, études de rentabilité organique et blueprints Core Web Vitals sont en cours de finalisation éditoriale. Les premiers articles seront mis en ligne prochainement.')
            : (isEn
                ? 'The URL you requested could not be located on the server. You can return to our homepage or explore our core consulting and engineering services below.'
                : 'L’adresse demandée est introuvable sur le serveur. Vous pouvez regagner la page d’accueil ou explorer nos expertises de conseil SEO et développement web ci dessous.')}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-12">
          <Button
            variant="primary"
            size="md"
            icon={<Home className="w-4 h-4 text-[#171916]" />}
            iconPosition="left"
            onClick={() => onNavigate(isEn ? '/en/' : '/')}
          >
            {isEn ? 'Return to Homepage' : 'Retour à l’accueil'}
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={<Compass className="w-4 h-4 text-[#171916]" />}
            iconPosition="left"
            onClick={() => onNavigate(isEn ? '/en/seo/' : '/seo/')}
          >
            {isEn ? 'Explore SEO Strategy Hub' : 'Consulter le Hub Stratégie SEO'}
          </Button>
        </div>

        {/* Secondary Navigation Links */}
        <div className="pt-8 border-t border-[#E8EAE5] flex flex-wrap items-center justify-center gap-6 text-xs text-[#525650]">
          <button type="button"
            onClick={() => onNavigate(isEn ? '/en/#services' : '/#services')}
            className="hover:text-[#171916] hover:underline underline-offset-4 transition-colors font-medium flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-[#3F7A1F]" />
            <span>{isEn ? 'Web Development Services' : 'Services Développement Web'}</span>
          </button>
          <span className="text-[#E8EAE5]">·</span>
          <button type="button"
            onClick={() => onNavigate(isEn ? '/en/#contact' : '/#contact')}
            className="hover:text-[#171916] hover:underline underline-offset-4 transition-colors font-medium flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#3F7A1F]" />
            <span>{isEn ? 'Direct Contact Form' : 'Formulaire de contact direct'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
