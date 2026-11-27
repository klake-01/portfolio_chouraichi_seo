import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface DisclaimerPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const DisclaimerPage: React.FC<DisclaimerPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'garantie', label: 'Absence de garantie absolue de positionnement' },
    { id: 'algorithmes', label: 'Évolution continue des moteurs et de l’IA' },
    { id: 'etudes', label: 'Portée des études de cas et métriques citées' },
    { id: 'audits', label: 'Nature des recommandations techniques' },
    { id: 'independance', label: 'Indépendance vis-à-vis des moteurs' },
  ];

  const tocEn: TocItem[] = [
    { id: 'guarantee', label: 'No Guarantee of Search Engine Rankings' },
    { id: 'algorithms', label: 'Dynamic Search Engines and AI Overviews' },
    { id: 'cases', label: 'Scope of Case Studies and Historical Metrics' },
    { id: 'audits', label: 'Technical Audits and Implementation Guidance' },
    { id: 'independence', label: 'Independence from Search Engines' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Professional Disclaimer' : 'Avertissement et Limites de Responsabilité'}
      subtitle={
        isEn
          ? 'Transparent professional disclosure clarifying search engine ranking limits, generative AI indexing evolution, and the legal scope of case studies.'
          : 'Mise en garde professionnelle précisant les limites algorithmiques du référencement naturel, la variabilité des moteurs d’intelligence artificielle et la portée des études de cas.'
      }
      badge={isEn ? 'SEO Reality Disclosure' : 'Avertissement Réglementaire'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/disclaimer/' : '/en/disclaimer/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="guarantee" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. No Guarantee of Specific Search Engine Rankings
            </h2>
            <p>
              Search Engine Optimization (SEO) involves optimizing technical architecture, semantic relevance, authority, and user experience. Under no circumstances does Yassine CHOURAICHI guarantee a specific top placement, position #1 on Google, or a rigid organic traffic milestone.
            </p>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <p className="font-bold">Official Search Engine Reality:</p>
              <p>
                Google’s official webmaster documentation explicitly warns: « Beware of SEOs that claim to guarantee rankings, allege a special relationship with Google, or advertise a priority submit to Google. »
              </p>
            </div>
            <p className="text-xs text-slate-600">
              All consulting engagements operate under a strict obligation of professional means, implementing the highest technical and qualitative standards recognized in the industry.
            </p>
          </section>

          {/* Section 2 */}
          <section id="algorithms" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Dynamic Search Engines and AI Overviews (GEO)
            </h2>
            <p>
              Search algorithms undergo thousands of automated updates and broad core updates every year. Furthermore, the emergence of AI Overviews, generative search answers (ChatGPT Search, Perplexity, Google Gemini), and conversational indexing introduces non deterministic variation.
            </p>
            <p className="text-xs text-slate-600">
              Rankings and AI citations fluctuate based on geolocation, search history, device type, competitor actions, and real time algorithmic recalculations beyond the control of any third party consultant.
            </p>
          </section>

          {/* Section 3 */}
          <section id="cases" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Scope of Case Studies and Historical Metrics
            </h2>
            <p>
              The metrics, traffic increases, and revenue outcomes highlighted across this website represent genuine historical results achieved for past client engagements under specific market conditions, budgets, domain authority baselines, and implementation speeds.
            </p>
            <p className="text-xs text-slate-600">
              Past performance does not constitute a legally binding promise or forecast of identical results for any subsequent client. Every website presents unique technical debt, competitive intensity, and commercial dynamics.
            </p>
          </section>

          {/* Section 4 */}
          <section id="audits" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Technical Audits and Implementation Guidance
            </h2>
            <p>
              Technical recommendations provided during audits reflect thorough assessments conducted at a specific point in time. Clients and their internal engineering teams are responsible for staging, testing, and validating changes prior to live production deployment.
            </p>
          </section>

          {/* Section 5 */}
          <section id="independence" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Independence from Search Engines and Platforms
            </h2>
            <p>
              Yassine CHOURAICHI operates as an entirely independent advisory practice. Mention of third party trademarks (such as Google, WordPress, Shopify, React, Next.js, OpenAI) serves descriptive editorial and comparative purposes only and implies no direct corporate endorsement, partnership, or sponsorship.
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="garantie" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Absence de garantie absolue de positionnement
            </h2>
            <p>
              L’optimisation pour les moteurs de recherche (SEO) repose sur le perfectionnement continu de l’architecture technique, de la qualité éditoriale, de la popularité et de l’expérience utilisateur. En aucun cas Yassine CHOURAICHI ne garantit l’obtention d’une position précise, d’une première place sur Google ou d’un volume de trafic prédéfini.
            </p>
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <p className="font-bold">Mise en garde officielle de Google :</p>
              <p>
                La documentation officielle de Google précise formellement : « Méfiez-vous des spécialistes du référencement qui prétendent garantir un classement, qui affirment avoir une relation privilégiée avec Google ou qui vantent une procédure de soumission prioritaire. »
              </p>
            </div>
            <p className="text-xs text-slate-600">
              Toutes nos missions s’exécutent sous le régime juridique de l’obligation stricte de moyens, avec mise en œuvre rigoureuse des meilleures pratiques du secteur.
            </p>
          </section>

          {/* Section 2 */}
          <section id="algorithmes" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Évolution continue des moteurs et de l’IA (GEO)
            </h2>
            <p>
              Les algorithmes de classement font l’objet de milliers d’ajustements annuels et de mises à jour majeures du cœur (Core Updates). L’intégration croissante des réponses d’intelligence artificielle générative (Google AI Overviews, ChatGPT Search, Perplexity) ajoute une variabilité dynamique supplémentaire.
            </p>
            <p className="text-xs text-slate-600">
              Les positions constatées varient constamment selon la géolocalisation de l’internaute, son historique de recherche, l’appareil employé et les actions des concurrents, facteurs par nature indépendants de la volonté de l’expert.
            </p>
          </section>

          {/* Section 3 */}
          <section id="etudes" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Portée des études de cas et métriques citées
            </h2>
            <p>
              Les résultats chiffrés, pourcentages de progression et retours d’expérience présentés sur ce site correspondent à des missions réelles exécutées dans des contextes sectoriels, budgétaires et concurrentiels spécifiques.
            </p>
            <p className="text-xs text-slate-600">
              Ces succès historiques constituent des illustrations concrètes de compétence technique et ne sauraient constituer un engagement contractuel ni une promesse de résultat identique pour un autre domaine.
            </p>
          </section>

          {/* Section 4 */}
          <section id="audits" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Nature des recommandations techniques
            </h2>
            <p>
              Les préconisations formulées dans les rapports d’audit traduisent une analyse experte à une date donnée. Il appartient au client et à ses équipes de développement de tester toute modification sur un environnement de pré-production avant déploiement en production.
            </p>
          </section>

          {/* Section 5 */}
          <section id="independance" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Indépendance vis-à-vis des moteurs
            </h2>
            <p>
              Yassine CHOURAICHI exerce son activité en toute indépendance éditoriale et capitalistique. L’évocation de marques tierces (Google, WordPress, Shopify, React, OpenAI) vise exclusivement à expliciter les compétences techniques et n’implique aucun lien d’affiliation ni cautionnement par ces entreprises.
            </p>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

