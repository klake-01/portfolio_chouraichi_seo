import React from 'react';
import { LegalLayout, TocItem } from '../../components/compliance/LegalLayout';

interface AccessibilityPageProps {
  lang?: 'fr' | 'en';
  onOpenCookiePreferences?: () => void;
}

export const AccessibilityPage: React.FC<AccessibilityPageProps> = ({
  lang = 'fr',
  onOpenCookiePreferences,
}) => {
  const isEn = lang === 'en';

  const tocFr: TocItem[] = [
    { id: 'engagement', label: 'Engagement pour l’inclusion numérique' },
    { id: 'conformite', label: 'Niveau d’accessibilité et référentiels' },
    { id: 'mesures', label: 'Spécifications techniques mises en œuvre' },
    { id: 'amelioration', label: 'Amélioration continue et limites' },
    { id: 'contact', label: 'Assistance et signalement d’un obstacle' },
  ];

  const tocEn: TocItem[] = [
    { id: 'commitment', label: 'Commitment to Digital Inclusion' },
    { id: 'conformance', label: 'Conformance Status and Standards' },
    { id: 'measures', label: 'Implemented Technical Specifications' },
    { id: 'improvement', label: 'Continuous Remediation and Scope' },
    { id: 'feedback', label: 'Feedback and Accessibility Assistance' },
  ];

  return (
    <LegalLayout
      title={isEn ? 'Accessibility Statement' : 'Déclaration d’Accessibilité Numérique'}
      subtitle={
        isEn
          ? 'Our formal commitment to digital inclusion, keyboard navigability, and compliance with Web Content Accessibility Guidelines (WCAG) 2.2 Level AA standards.'
          : 'Notre engagement officiel pour un web accessible à tous, conforme aux règles pour l’accessibilité des contenus Web (WCAG) 2.2 niveau AA et à la norme EN 301 549.'
      }
      badge={isEn ? 'WCAG 2.2 Level AA Target' : 'Norme WCAG 2.2 AA'}
      lastUpdated={isEn ? 'November 10, 2026' : '10 novembre 2026'}
      lang={lang}
      alternateUrl={isEn ? '/accessibility/' : '/en/accessibility/'}
      toc={isEn ? tocEn : tocFr}
      onOpenCookiePreferences={onOpenCookiePreferences}
    >
      {isEn ? (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="commitment" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Commitment to Digital Inclusion
            </h2>
            <p>
              Yassine CHOURAICHI is committed to ensuring digital accessibility for people of all abilities, including users relying on screen readers, keyboard only navigation, screen magnifiers, or speech recognition tools.
            </p>
            <p>
              We firmly believe that high level technical SEO and accessible frontend engineering share common foundational principles: clear semantic structure, fast rendering, descriptive information hierarchies, and predictable interaction flows.
            </p>
          </section>

          {/* Section 2 */}
          <section id="conformance" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Conformance Status and Standards
            </h2>
            <p>
              This website strives to fully conform to the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA standards, aligning with European Standard EN 301 549 and US Section 508 requirements.
            </p>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
              <p><strong>Evaluation Status:</strong> Self assessed against WCAG 2.2 AA criteria.</p>
              <p><strong>Audit Scope:</strong> Core navigation, homepage, service silos, legal documents, interactive modals, and form flows.</p>
              <p><strong>Primary Technologies:</strong> HTML5, WAI-ARIA 1.2, CSS3, modern React architecture.</p>
            </div>
          </section>

          {/* Section 3 */}
          <section id="measures" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Implemented Technical Specifications
            </h2>
            <p>
              Key measures embedded into the site architecture include:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-slate-700">
              <li>
                <strong>Semantic Landmarks and Headings:</strong> Logical heading progression (H1 through H4) and landmark regions (main, nav, aside, footer) allowing assistive screen readers to navigate quickly.
              </li>
              <li>
                <strong>Color Contrast:</strong> Minimum 4.5:1 contrast ratio maintained for normal body text and 3:1 for large display headlines and interactive borders.
              </li>
              <li>
                <strong>Keyboard Navigation:</strong> All links, buttons, and custom disclosure widgets are operable via standard Tab, Shift+Tab, and Enter keyboard inputs, supported by visible focus rings.
              </li>
              <li>
                <strong>Alternative Text:</strong> Informative imagery features descriptive alt attributes, while decorative elements use empty alt tags or aria-hidden flags.
              </li>
              <li>
                <strong>Reduced Motion Support:</strong> The interface honors the prefers-reduced-motion operating system setting to eliminate non essential visual animations.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section id="improvement" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Continuous Remediation and Scope
            </h2>
            <p>
              While we strive for comprehensive accessibility, occasional third party integrations (such as embedded external appointment schedulers or interactive maps) may occasionally present accessibility friction. We continuously test our updates with modern screen readers (NVDA, VoiceOver) and automated Lighthouse audits to identify and rectify any discrepancy promptly.
            </p>
          </section>

          {/* Section 5 */}
          <section id="feedback" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Feedback and Accessibility Assistance
            </h2>
            <p>
              If you encounter an accessibility barrier or require an alternative format for any documentation on this website, please reach out to us directly:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
              <p><strong>Accessibility Lead:</strong> Yassine CHOURAICHI</p>
              <p>
                <strong>Direct Email:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Guaranteed Response:</strong> Within 48 business hours to offer direct assistance or alternative material.</p>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm sm:text-base leading-relaxed">
          {/* Section 1 */}
          <section id="engagement" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1. Engagement pour l’inclusion numérique
            </h2>
            <p>
              Yassine CHOURAICHI s’engage activement à rendre l’ensemble de ses services et contenus accessibles au plus large public possible, y compris les personnes en situation de handicap utilisant des lecteurs d’écran, la navigation exclusive au clavier, des systèmes de grossissement ou des outils de commande vocale.
            </p>
            <p>
              Nous considérons qu’une ingénierie SEO de haut niveau et l’accessibilité web partagent un socle commun d’exigences : code sémantique rigoureux, performance de rendu, hiérarchie claire de l’information et prévisibilité totale des interactions.
            </p>
          </section>

          {/* Section 2 */}
          <section id="conformite" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2. Niveau d’accessibilité et référentiels
            </h2>
            <p>
              Ce site a été conçu pour satisfaire aux critères des règles pour l’accessibilité des contenus Web (WCAG 2.2) au niveau AA, en conformité avec la norme européenne EN 301 549.
            </p>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
              <p><strong>Statut de conformité :</strong> Auto-évaluation menée par rapport aux critères du niveau double A (WCAG 2.2 AA).</p>
              <p><strong>Périmètre audité :</strong> Barre de navigation, page d’accueil, silos de services, pages légales, modales et formulaires.</p>
              <p><strong>Technologies clés :</strong> HTML5 sémantique, ARIA 1.2, CSS moderne, composants React optimisés.</p>
            </div>
          </section>

          {/* Section 3 */}
          <section id="mesures" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3. Spécifications techniques mises en œuvre
            </h2>
            <p>
              Les mesures concrètes intégrées à l’architecture du site comprennent notamment :
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs text-slate-700">
              <li>
                <strong>Hiérarchie sémantique et zones ARIA :</strong> Utilisation stricte des balises structurantes (main, nav, aside, footer) et enchaînement logique des titres sans saut de niveau pour faciliter la navigation des technologies d’assistance.
              </li>
              <li>
                <strong>Contrastes colorimétriques :</strong> Respect d’un ratio supérieur à 4.5:1 pour les textes courants et 3:1 pour les titres majeurs et composants interactifs.
              </li>
              <li>
                <strong>Navigabilité complète au clavier :</strong> Tous les boutons, liens et volets dépliants sont accessibles via les touches Tabulation et Entrée, avec anneau de focus contrasté.
              </li>
              <li>
                <strong>Description des médias :</strong> Les images porteuses d’information disposent d’attributs alt explicites, tandis que les visuels purement décoratifs sont dissimulés aux technologies d’assistance (aria-hidden).
              </li>
              <li>
                <strong>Respect des préférences de mouvement :</strong> Prise en compte de la directive prefers-reduced-motion pour supprimer les animations dispensables.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section id="amelioration" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              4. Amélioration continue et limites
            </h2>
            <p>
              Malgré une vigilance soutenue, certains modules tiers spécifiques (outils de prise de rendez-vous externes ou widgets cartographiques) peuvent parfois présenter des limitations temporaires. Nous réalisons des contrôles continus avec des outils de revue automatisée et des tests manuels sur les lecteurs d’écran VoiceOver et NVDA.
            </p>
          </section>

          {/* Section 5 */}
          <section id="contact" className="space-y-3 scroll-mt-32">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              5. Assistance et signalement d’un obstacle
            </h2>
            <p>
              Si vous constatez un défaut d’accessibilité vous empêchant d’accéder à un contenu ou à une fonctionnalité, contactez-nous sans hésiter pour obtenir une solution alternative :
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
              <p><strong>Référent accessibilité :</strong> Yassine CHOURAICHI</p>
              <p>
                <strong>Email direct :</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: '<!--email_off-->chouraichi116@gmail.com<!--/email_off-->' }} />
              </p>
              <p><strong>Délai de prise en charge :</strong> Réponse personnalisée sous 48 heures ouvrées.</p>
            </div>
          </section>
        </div>
      )}
    </LegalLayout>
  );
};

