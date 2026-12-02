import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronDown, Hand, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { AuditFixPlan, PreparedFix, RejectedFix, parseAuditFixResponse } from '../../../../utils/seoAuditFixEngine';

export interface FailingRule {
  ruleId: string;
  category?: string;
  findingDetails: string;
  recommendation?: string;
  isAdvisory?: boolean;
}

export interface SeoAuditFixPanelProps {
  modelId: string;
  failingRules: FailingRule[];
  technicalScore: number;
  editorialScore: number;
  /** Builds the AI task payload (articleId, numbered article digest, link targets…) from the live editor state. */
  buildTaskBody: () => Record<string, unknown>;
  /** Validates a plan against the live article (called again right before applying). */
  validatePlan: (plan: AuditFixPlan) => { valid: PreparedFix[]; rejected: RejectedFix[] };
  /** Applies validated fixes to the live editor state. */
  onApplyFixes: (fixes: PreparedFix[]) => void;
  /** Restores the state saved just before the last application. */
  onUndo: () => void;
  /** True while the last applied fixes can still be undone (kept by the workspace across tabs). */
  canUndo?: boolean;
  onToast: (msg: { type: 'success' | 'error'; text: string }) => void;
  /** Number of rules pre-selected from the Audits SEO page (0 = all failing rules). */
  focusCount?: number;
  onClearFocus?: () => void;
}

export const SeoAuditFixPanel: React.FC<SeoAuditFixPanelProps> = ({
  modelId,
  failingRules,
  technicalScore,
  editorialScore,
  buildTaskBody,
  validatePlan,
  onApplyFixes,
  onUndo,
  canUndo = false,
  onToast,
  focusCount = 0,
  onClearFocus
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<AuditFixPlan | null>(null);
  const [checked, setChecked] = useState<{ valid: PreparedFix[]; rejected: RejectedFix[] } | null>(null);
  const [suggestionId, setSuggestionId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rawFallback, setRawFallback] = useState('');
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [showRejected, setShowRejected] = useState(false);
  const [applied, setApplied] = useState<{ before: { a: number; b: number }; count: number } | null>(null);

  const applicable = useMemo(() => (checked?.valid || []).filter((f) => f.op !== 'manual'), [checked]);
  const manual = useMemo(() => (checked?.valid || []).filter((f) => f.op === 'manual'), [checked]);
  const blocking = failingRules.filter((r) => !r.isAdvisory);

  const generate = async () => {
    setIsGenerating(true);
    setPlan(null);
    setChecked(null);
    setRawFallback('');
    setApplied(null);
    try {
      const res = await fetch('/api/v1/admin/ai/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...buildTaskBody(), modelId, operationType: 'SEO_AUDIT_FIX', targetField: 'seoAuditFix' })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onToast({ type: 'error', text: data?.message || 'La génération IA a échoué.' });
        return;
      }
      const parsed = parseAuditFixResponse(String(data.generatedText || ''));
      setSuggestionId(data?.suggestion?.id || null);
      setModelUsed(data?.modelUsed || null);
      if (!parsed) {
        setRawFallback(String(data.generatedText || ''));
        onToast({ type: 'error', text: 'Réponse IA non exploitable : aucune correction n’a été appliquée.' });
        return;
      }
      const result = validatePlan(parsed);
      setPlan(parsed);
      setChecked(result);
      setSelected(new Set(result.valid.filter((f) => f.op !== 'manual').map((f) => f.id)));
    } catch {
      onToast({ type: 'error', text: 'Le serveur IA ne répond pas.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const markSuggestion = async (action: 'accept' | 'reject') => {
    if (!suggestionId) return;
    await fetch(`/api/v1/admin/ai-suggestions/${suggestionId}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(action === 'accept' ? { applyToArticle: false } : {})
    }).catch(() => undefined);
  };

  const apply = async () => {
    if (!plan) return;
    // Re-validate against the article as it is now (it may have changed since generation).
    const fresh = validatePlan({ ...plan, fixes: plan.fixes.filter((f) => selected.has(f.id)) });
    const chosen = fresh.valid.filter((f) => f.op !== 'manual');
    if (!chosen.length) {
      onToast({ type: 'error', text: 'Les corrections sélectionnées ne correspondent plus à l’article.' });
      return;
    }
    const before = { a: technicalScore, b: editorialScore };
    onApplyFixes(chosen);
    await markSuggestion('accept');
    setApplied({ before, count: chosen.length });
    setPlan(null);
    setChecked(null);
    const dropped = selected.size - chosen.length;
    onToast({
      type: 'success',
      text: `${chosen.length} correction(s) appliquée(s)${dropped > 0 ? `, ${dropped} écartée(s) car l’article a changé` : ''}. Enregistrement automatique en cours.`
    });
  };

  const dismiss = async () => {
    await markSuggestion('reject');
    setPlan(null);
    setChecked(null);
    setSuggestionId(null);
  };

  return (
    <section data-testid="ai-audit-fix-panel" className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-[#171916]">Corriger depuis l’audit SEO</h4>
        <p className="mt-0.5 text-xs leading-relaxed text-[#525650]">
          L’IA lit l’article et les règles en échec, puis propose des modifications ciblées. Chacune est vérifiée avant de vous être proposée.
        </p>
      </div>

      {focusCount > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#CFE6BF] bg-[#F3F9EE] px-3 py-2 text-xs text-[#276A3C]" data-testid="ai-audit-focus-note">
          <span>{focusCount} règle(s) ciblée(s) depuis Audits SEO</span>
          {onClearFocus && (
            <button type="button" onClick={onClearFocus} className="font-medium underline underline-offset-2 hover:text-[#171916]">
              Toutes les règles
            </button>
          )}
        </div>
      )}

      <div className="rounded-lg bg-[#F4F5F1] px-3 py-2.5">
        <p className="text-xs text-[#525650]">
          <span className="font-semibold tabular-nums text-[#171916]">{failingRules.length}</span> règle(s) en échec
          {blocking.length !== failingRules.length && <> · {blocking.length} bloquante(s)</>}
        </p>
        {failingRules.length > 0 && (
          <ul className="mt-1.5 space-y-0.5" data-testid="ai-audit-failing-rules">
            {failingRules.slice(0, 5).map((r) => (
              <li key={r.ruleId} className="flex items-start gap-1.5 text-xs text-[#525650]">
                <AlertTriangle className={`mt-0.5 h-3 w-3 shrink-0 ${r.isAdvisory ? 'text-[#6E736B]' : 'text-amber-600'}`} />
                <span className="line-clamp-1">{r.findingDetails}</span>
              </li>
            ))}
            {failingRules.length > 5 && <li className="pl-[18px] text-xs text-[#60655C]">et {failingRules.length - 5} autre(s)</li>}
          </ul>
        )}
      </div>

      <button
        type="button"
        data-testid="ai-audit-fix-btn"
        onClick={generate}
        disabled={isGenerating || failingRules.length === 0}
        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#171916] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2A2E28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
      >
        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isGenerating ? 'Lecture de l’article… (jusqu’à 3 min sur les modèles gratuits)' : failingRules.length === 0 ? 'Aucune règle à corriger' : 'Générer les corrections'}
      </button>

      {(applied || canUndo) && (
        <div data-testid="ai-audit-fix-result" className="space-y-2 rounded-lg bg-[#F4FAF0] px-3 py-2.5 text-xs text-[#276A3C]">
          {applied && (
            <p className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {applied.count} correction(s) appliquée(s). Technique {applied.before.a} → <strong>{technicalScore}</strong>, éditorial {applied.before.b} →{' '}
                <strong>{editorialScore}</strong>.
              </span>
            </p>
          )}
          {canUndo && (
          <button
            type="button"
            onClick={() => {
              onUndo();
              setApplied(null);
            }}
            className="inline-flex items-center gap-1 font-medium text-[#171916] underline-offset-2 hover:underline"
            data-testid="ai-audit-undo-btn"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Annuler ces corrections
          </button>
          )}
        </div>
      )}

      {plan && checked && (
        <div data-testid="ai-audit-fix-plan" className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {plan.simulated ? (
              <span className="rounded bg-[#FFF6E5] px-1.5 py-0.5 text-[10px] font-medium text-[#8A5A00]" data-testid="ai-audit-simulated">
                Mode simulé (clé de test) : corrections déterministes tirées du contenu, sans texte inventé
              </span>
            ) : (
              <span className="rounded bg-[#F4F5F1] px-1.5 py-0.5 text-[10px] text-[#525650]" data-testid="ai-audit-model-used">
                Modèle : {modelUsed || modelId}
              </span>
            )}
          </div>
          {plan.summary && <p className="text-xs text-[#525650]">{plan.summary}</p>}

          {applicable.length > 0 ? (
            <ul className="space-y-2">
              {applicable.map((fix) => {
                const isOn = selected.has(fix.id);
                return (
                  <li key={fix.id}>
                    <label
                      data-testid="ai-audit-fix-item"
                      data-op={fix.op}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors ${
                        isOn ? 'border-[#C8E5B4] bg-white' : 'border-[#E8EAE5] bg-[#FAFAF8]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isOn}
                        onChange={(e) => {
                          const next = new Set(selected);
                          if (e.target.checked) next.add(fix.id);
                          else next.delete(fix.id);
                          setSelected(next);
                        }}
                        className="mt-0.5 h-4 w-4 cursor-pointer accent-[#276A3C]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#171916]">
                            {fix.label}
                            {typeof fix.block === 'number' && fix.op !== 'insertBlocks' && <span className="font-normal text-[#6E736B]"> · bloc {fix.block}</span>}
                          </span>
                          <span className="truncate font-mono text-[10px] text-[#6E736B]">{fix.ruleId}</span>
                        </span>
                        {fix.op === 'insertBlocks' ? (
                          <>
                            <span className="mt-1 block text-[11px] text-[#60655C]">Insertion {fix.was}</span>
                            <span className="mt-0.5 block break-words text-xs leading-relaxed text-[#1F5A31]">{fix.now}</span>
                          </>
                        ) : (
                          <span className="mt-1 block space-y-0.5 text-xs leading-relaxed">
                            <span className="block break-words text-[#9A9E96] line-through decoration-[#C9CCC4]">{fix.was}</span>
                            <span className="flex items-start gap-1 break-words text-[#1F5A31]">
                              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
                              <span className="min-w-0">
                                {fix.op === 'addLink' ? (
                                  <>
                                    « {fix.was} » lié vers <span className="font-mono">{fix.now}</span>
                                  </>
                                ) : (
                                  fix.now
                                )}
                              </span>
                            </span>
                          </span>
                        )}
                        {fix.op === 'setField' && fix.value && <span className="mt-0.5 block text-[10px] tabular-nums text-[#60655C]">{fix.value.length} caractères</span>}
                        {fix.rationale && <span className="mt-1 block text-[11px] text-[#60655C]">{fix.rationale}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-lg bg-[#F4F5F1] px-3 py-2.5 text-xs text-[#525650]">Aucune correction automatique sûre pour ces règles.</p>
          )}

          {manual.length > 0 && (
            <div className="rounded-lg bg-[#F4F5F1] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#171916]">
                <Hand className="h-3.5 w-3.5" /> À faire manuellement
              </p>
              <ul className="mt-1 space-y-0.5 text-xs text-[#525650]">
                {manual.map((m) => (
                  <li key={m.id}>{m.rationale || m.ruleId}</li>
                ))}
              </ul>
            </div>
          )}

          {checked.rejected.length > 0 && (
            <div className="rounded-lg border border-[#E8EAE5]">
              <button
                type="button"
                onClick={() => setShowRejected((v) => !v)}
                className="flex w-full items-center justify-between px-3 py-2 text-xs text-[#525650]"
                data-testid="ai-audit-rejected-toggle"
              >
                <span>{checked.rejected.length} proposition(s) écartée(s) par la vérification</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showRejected ? 'rotate-180' : ''}`} />
              </button>
              {showRejected && (
                <ul className="space-y-1 border-t border-[#EEF0EB] px-3 py-2 text-[11px] text-[#60655C]" data-testid="ai-audit-rejected-list">
                  {checked.rejected.map((r) => (
                    <li key={r.fix.id}>
                      <span className="font-mono text-[10px] text-[#6E736B]">{r.fix.ruleId}</span> {r.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              data-testid="ai-audit-apply-btn"
              onClick={apply}
              disabled={selected.size === 0}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#92CC64] px-3 text-sm font-semibold text-[#171916] hover:bg-[#7DB950] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] disabled:pointer-events-none disabled:opacity-50"
            >
              Appliquer {selected.size > 0 ? `(${selected.size})` : ''}
            </button>
            <button
              type="button"
              data-testid="ai-audit-dismiss-btn"
              onClick={dismiss}
              className="h-10 cursor-pointer rounded-xl border border-[#E8EAE5] bg-white px-3 text-sm font-medium text-[#525650] hover:bg-[#F7F8F5]"
            >
              Ignorer
            </button>
          </div>
        </div>
      )}

      {rawFallback && (
        <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-[#E8EAE5] bg-[#FAFAF8] p-3 text-[11px] text-[#383D36]">{rawFallback}</pre>
      )}
    </section>
  );
};
