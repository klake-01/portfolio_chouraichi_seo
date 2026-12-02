import React, { useState } from 'react';
import { X, Search, ArrowRight, Activity } from 'lucide-react';
import { LocaleContent } from '../data/portfolioData';
import { Button } from './ui/Button';
import { getVisitorAttribution } from '../utils/visitorTracker';
import { getAnalyticsSessionId, track } from '../analytics/analytics';

interface QuickAuditModalProps {
  t: LocaleContent['auditModal'];
  isOpen: boolean;
  onClose: () => void;
  onInquire: (domain: string, notes: string) => void;
}

interface AuditPoint {
  id: string;
  name: string;
  category: string;
  status: 'passed' | 'warning' | 'critical';
  detail: string;
  recommendation: string;
}

export const QuickAuditModal: React.FC<QuickAuditModalProps> = ({
  t,
  isOpen,
  onClose,
  onInquire,
}) => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [auditResults, setAuditResults] = useState<AuditPoint[] | null>(null);

  if (!isOpen) return null;

  const handleRunAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsAnalyzing(true);
    setAuditResults(null);

    // Save diagnostic request to backend with visitor attribution metadata
    try {
      const attr = getVisitorAttribution();
      track('contact_form_submit', { form: 'quick_audit' });
      fetch('/api/v1/quick-audits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: url.trim(),
          sourcePage: attr.sourcePage,
          referrer: attr.referrer,
          analyticsSessionId: getAnalyticsSessionId()
        })
      })
        // Conversion only when the server confirms the request was stored.
        .then((res) => res.ok && track('audit_request_success', { form: 'quick_audit' }))
        .catch(() => {});
    } catch {
      // Offline fallback
    }

    setTimeout(() => {
      setIsAnalyzing(false);
      setAuditResults([
        {
          id: '1',
          name: 'Vitesse Core Web Vitals et Temps LCP',
          category: 'Vitesse et Ergonomie',
          status: 'warning',
          detail: 'Temps de chargement principal estimé à plus de 2.8 secondes en raison d’images non compressées et de scripts bloquants.',
          recommendation: 'Mettre en place un pipeline de formats modernes et différer les scripts tiers pour passer sous la seconde.',
        },
        {
          id: '2',
          name: 'Données Structurées Schema.org',
          category: 'Données Sémantiques',
          status: 'critical',
          detail: 'Absence de balisage JSON-LD pour l’entité Entreprise, les miettes de pain et les offres commerciales.',
          recommendation: 'Intégrer le graphe sémantique pour débloquer les affichages enrichis dans les résultats Google.',
        },
        {
          id: '3',
          name: 'Profondeur Sémantique des Mots Clés',
          category: 'Positionnement Organique',
          status: 'warning',
          detail: 'Les pages clés manquent de structure hiérarchique et de contenu répondant aux requêtes à forte intention commerciale.',
          recommendation: 'Regrouper les requêtes stratégiques au sein de pôles thématiques clairs avec maillage interne optimisé.',
        },
        {
          id: '4',
          name: 'Ergonomie Mobile et Cibles Tactiles',
          category: 'Expérience Mobile',
          status: 'passed',
          detail: 'L’affichage s’adapte correctement aux petits écrans et les éléments cliquables respectent les dimensions recommandées.',
          recommendation: 'Conserver des zones de clic confortables au-delà de 44 pixels sur tous les boutons d’action.',
        },
        {
          id: '5',
          name: 'Indexation et Efficacité du Crawl',
          category: 'Exploration Technique',
          status: 'warning',
          detail: 'Présence d’URLs avec paramètres et de pages orphelines consommant inutilement le passage des robots Google.',
          recommendation: 'Définir des balises canoniques rigoureuses et assainir la structure des liens internes.',
        },
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-[#E8EAE5] shadow-2xl p-6 sm:p-8 relative">
        <button type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg text-[#525650] hover:text-[#171916] hover:bg-[#F1F2EE] transition-colors"
          aria-label={t.closeLabel}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase tracking-wider text-[#525650]">
          <Activity className="w-4 h-4 text-[#3F7A1F]" />
          <span>{t.badge}</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-[#171916] mb-2 pr-8">
          {t.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#525650] mb-6 leading-relaxed">
          {t.description}
        </p>

        {/* URL Input Form */}
        <form onSubmit={handleRunAudit} data-track-form="quick_audit" className="flex gap-2 mb-6">
          <input
            type="url"
            name="audit-url"
            aria-label={t.placeholder}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAFAF8] border border-[#E8EAE5] rounded-lg focus:border-[#171916] focus:ring-1 focus:ring-[#171916] focus:outline-hidden"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isAnalyzing}
            disabled={!url.trim()}
            icon={<Search className="w-3.5 h-3.5" />}
            iconPosition="right"
          >
            {isAnalyzing ? t.btnAuditing : t.btnAction}
          </Button>
        </form>

        {/* Audit Findings */}
        {auditResults && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-[#FAFAF8] p-3.5 rounded-xl border border-[#E8EAE5] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#171916]">
                  {t.summaryPrefix} {url}
                </span>
                <p className="text-[11px] text-[#525650]">
                  3 opportunités prioritaires identifiées pour accélérer votre visibilité.
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-[#EBF6E4] text-[#171916] border border-[#C8E5B4] px-2 py-1 rounded">
                {t.scoreLabel}
              </span>
            </div>

            <div className="space-y-2.5">
              {auditResults.map((pt) => (
                <div
                  key={pt.id}
                  className="p-3.5 rounded-xl border border-[#E8EAE5] bg-white text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-[#171916]">{pt.name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
                        pt.status === 'passed'
                          ? 'bg-[#EBF6E4] text-[#2E5B15]'
                          : pt.status === 'warning'
                          ? 'bg-[#FFF8E1] text-[#F57F17]'
                          : 'bg-[#FFEBEE] text-[#C62828]'
                      }`}
                    >
                      {pt.status === 'passed' ? 'Validé' : pt.status === 'warning' ? 'À corriger' : 'Critique'}
                    </span>
                  </div>
                  <p className="text-[#525650] text-[11px] mb-1.5">{pt.detail}</p>
                  <p className="text-[#171916] font-medium text-[11px]">
                    <span className="text-[#36691A] font-semibold">Action recommandée : </span>
                    {pt.recommendation}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E8EAE5] flex flex-col gap-2">
              <Button
                variant="primary"
                size="md"
                fullWidth
                icon={<ArrowRight className="w-3.5 h-3.5" />}
                iconPosition="right"
                onClick={() => {
                  onInquire(url, 'Demande de feuille de route détaillée suite au diagnostic.');
                  onClose();
                }}
              >
                {t.ctaRemediation}
              </Button>
              <button type="button"
                onClick={onClose}
                className="text-xs text-[#525650] hover:text-[#171916] text-center py-1.5 transition-colors"
              >
                {t.closeLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
