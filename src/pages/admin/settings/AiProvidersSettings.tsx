import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CircleAlert, ExternalLink, Eye, EyeOff, Loader2, PlugZap, Trash2 } from 'lucide-react';
import { BTN_GHOST, BTN_PRIMARY, BTN_SECONDARY } from '../cms/components/ArticleCreationDialog';

type ProviderId = 'OPENROUTER' | 'GEMINI';

interface ProviderState {
  provider: ProviderId;
  isConnected: boolean;
  keyMask: string | null;
  defaultModelId: string | null;
  isDefaultProvider: boolean;
  lastTestedAt: string | null;
}

interface ModelOption {
  id: string;
  name: string;
}

interface TestResult {
  ok: boolean;
  mode: 'LIVE' | 'SIMULATED';
  latencyMs: number;
  message: string;
}

const META: Record<ProviderId, { name: string; hint: string; placeholder: string; keyUrl: string }> = {
  OPENROUTER: {
    name: 'OpenRouter',
    hint: 'Accès aux modèles gratuits « :free » (Llama, DeepSeek, Qwen…).',
    placeholder: 'sk-or-v1-…',
    keyUrl: 'https://openrouter.ai/keys',
  },
  GEMINI: {
    name: 'Google Gemini',
    hint: 'Offre gratuite de l’API Gemini (Google AI Studio).',
    placeholder: 'AIza…',
    keyUrl: 'https://aistudio.google.com/apikey',
  },
};

const FIELD =
  'w-full h-11 sm:h-10 px-3 rounded-xl border border-[#E8EAE5] bg-white text-sm text-[#171916] placeholder:text-[#9A9E96] transition-colors hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/40 disabled:bg-[#F7F8F5]';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const ProviderRow: React.FC<{
  id: ProviderId;
  state: ProviderState | undefined;
  models: ModelOption[];
  onChanged: () => Promise<void>;
}> = ({ id, state, models, onChanged }) => {
  const meta = META[id];
  const slug = id.toLowerCase();
  const hasKey = Boolean(state?.isConnected && state?.keyMask);
  const [keyInput, setKeyInput] = useState('');
  const [reveal, setReveal] = useState(false);
  const [model, setModel] = useState(state?.defaultModelId || '');
  const [busy, setBusy] = useState<null | 'save' | 'test' | 'remove' | 'default'>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    setModel(state?.defaultModelId || models[0]?.id || '');
  }, [state?.defaultModelId, models]);

  const trimmedKey = keyInput.trim();
  const modelChanged = Boolean(state?.defaultModelId) && model !== state?.defaultModelId;
  const canSave = Boolean(trimmedKey) || (hasKey && modelChanged);

  const call = async (url: string, init: RequestInit) => {
    const res = await fetch(url, {
      credentials: 'include',
      // Fastify rejects an empty body declared as JSON, so DELETE goes without the header.
      ...(init.body ? { headers: { 'Content-Type': 'application/json' } } : {}),
      ...init,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || `Erreur ${res.status}`);
    return data;
  };

  const runTest = async (keyOverride?: string) => {
    const data: TestResult = await call(`/api/v1/admin/ai/providers/${id}/test`, {
      method: 'POST',
      body: JSON.stringify(keyOverride ? { apiKey: keyOverride } : {}),
    });
    setResult(data);
    return data;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave || busy) return;
    setBusy('save');
    setError(null);
    setResult(null);
    try {
      await call(`/api/v1/admin/ai/providers/${id}/configure`, {
        method: 'POST',
        body: JSON.stringify({ ...(trimmedKey ? { apiKey: trimmedKey } : {}), ...(model ? { defaultModelId: model } : {}) }),
      });
      setKeyInput('');
      setReveal(false);
      // Saving a new key always runs the check right away.
      if (trimmedKey) await runTest();
      await onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleTest = async () => {
    setBusy('test');
    setError(null);
    setResult(null);
    try {
      await runTest(trimmedKey || undefined);
      if (!trimmedKey) await onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async () => {
    if (!confirmRemove) {
      setConfirmRemove(true);
      return;
    }
    setBusy('remove');
    setError(null);
    setResult(null);
    try {
      await call(`/api/v1/admin/ai/providers/${id}/key`, { method: 'DELETE' });
      setConfirmRemove(false);
      await onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleMakeDefault = async () => {
    setBusy('default');
    setError(null);
    try {
      await call(`/api/v1/admin/ai/providers/${id}/configure`, {
        method: 'POST',
        body: JSON.stringify({ isDefaultProvider: true }),
      });
      await onChanged();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const status = !hasKey
    ? { label: 'Aucune clé', tone: 'bg-[#F1F2EE] text-[#525650]', dot: 'bg-[#9A9E96]' }
    : state?.lastTestedAt
      ? { label: `Connecté · testé le ${formatDate(state.lastTestedAt)}`, tone: 'bg-[#EEF7E7] text-[#276A3C]', dot: 'bg-[#4E9A3A]' }
      : { label: 'Clé enregistrée · non testée', tone: 'bg-[#FFF6E5] text-[#8A5A00]', dot: 'bg-[#D99A1E]' };

  return (
    <form onSubmit={handleSave} className="grid gap-3 py-5 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8" data-testid={`ai-provider-${slug}`} noValidate>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-display text-sm font-semibold text-[#171916]">{meta.name}</h4>
          {state?.isDefaultProvider && hasKey && (
            <span className="rounded-md border border-[#E8EAE5] bg-[#FAFAF8] px-1.5 py-0.5 text-[11px] font-medium text-[#525650]">Par défaut</span>
          )}
        </div>
        <p className="text-[13px] leading-relaxed text-[#60655C]">{meta.hint}</p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.tone}`}
          data-testid={`ai-status-${slug}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
          {status.label}
        </span>
      </div>

      <div className="max-w-xl">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,13.5rem)]">
          <div>
            <label htmlFor={`ai-key-${slug}`} className="mb-1.5 flex items-center justify-between gap-2 text-xs font-medium text-[#525650]">
              <span className="whitespace-nowrap">{hasKey ? 'Remplacer la clé API' : 'Clé API'}</span>
              <a
                href={meta.keyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#276A3C] hover:underline focus:outline-none focus-visible:underline whitespace-nowrap"
              >
                Obtenir une clé <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </label>
            <div className="relative">
              <input
                id={`ai-key-${slug}`}
                type={reveal ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  setResult(null);
                  setError(null);
                }}
                placeholder={hasKey ? `${state?.keyMask} (enregistrée)` : meta.placeholder}
                className={`${FIELD} pr-12 font-mono`}
                data-testid={`ai-key-input-${slug}`}
              />
              <button
                type="button"
                onClick={() => setReveal((v) => !v)}
                aria-label={reveal ? 'Masquer la clé' : 'Afficher la clé'}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#60655C] hover:bg-[#F1F2EE] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
              >
                {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor={`ai-model-${slug}`} className="mb-1.5 block whitespace-nowrap text-xs font-medium text-[#525650]">
              Modèle gratuit par défaut
            </label>
            <select
              id={`ai-model-${slug}`}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className={`${FIELD} cursor-pointer`}
              data-testid={`ai-model-select-${slug}`}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button type="submit" disabled={!canSave || busy !== null} className={BTN_PRIMARY} data-testid={`ai-save-btn-${slug}`}>
            {busy === 'save' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Enregistrer
          </button>
          <button
            type="button"
            onClick={handleTest}
            disabled={(!hasKey && !trimmedKey) || busy !== null}
            className={BTN_SECONDARY}
            data-testid={`ai-test-btn-${slug}`}
          >
            {busy === 'test' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <PlugZap className="h-4 w-4" aria-hidden="true" />}
            {trimmedKey ? 'Tester cette clé' : 'Tester la connexion'}
          </button>
          {hasKey && !state?.isDefaultProvider && (
            <button type="button" onClick={handleMakeDefault} disabled={busy !== null} className={BTN_GHOST} data-testid={`ai-default-btn-${slug}`}>
              Utiliser par défaut
            </button>
          )}
          {hasKey && (
            <button
              type="button"
              onClick={handleRemove}
              onBlur={() => setConfirmRemove(false)}
              disabled={busy !== null}
              className={`${BTN_GHOST} sm:ml-auto ${confirmRemove ? 'text-[#B42318] hover:text-[#B42318] hover:bg-[#FEF3F2]' : ''}`}
              data-testid={`ai-remove-key-btn-${slug}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {confirmRemove ? 'Confirmer la suppression' : 'Supprimer la clé'}
            </button>
          )}
        </div>

        <div aria-live="polite" className="empty:hidden mt-3" data-testid={`ai-test-result-${slug}`}>
          {result && (
            <p className={`flex items-start gap-2 text-sm ${result.ok ? 'text-[#276A3C]' : 'text-[#B42318]'}`}>
              {result.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>
                {result.message}
                {result.mode === 'LIVE' && result.latencyMs > 0 && <span className="text-[#60655C]"> · {result.latencyMs} ms</span>}
                {trimmedKey && result.ok && <span className="text-[#60655C]"> · pensez à enregistrer.</span>}
              </span>
            </p>
          )}
          {error && (
            <p className="flex items-start gap-2 text-sm text-[#B42318]" role="alert">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>
      </div>
    </form>
  );
};

/** `embedded`: rendered inside the unified settings page, which provides the section title and card. */
export const AiProvidersSettings: React.FC<{ embedded?: boolean }> = ({ embedded }) => {
  const [providers, setProviders] = useState<ProviderState[]>([]);
  const [models, setModels] = useState<Record<ProviderId, ModelOption[]>>({ OPENROUTER: [], GEMINI: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadProviders = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/admin/ai/providers', { credentials: 'include' });
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      setProviders(data.providers || []);
      setLoadError(null);
    } catch {
      setLoadError('Impossible de charger les fournisseurs IA.');
    }
  }, []);

  useEffect(() => {
    (async () => {
      const fetchModels = async (p: ProviderId) => {
        const res = await fetch(`/api/v1/admin/ai/models?provider=${p}`, { credentials: 'include' });
        if (!res.ok) return [];
        const data = await res.json();
        return (data.models || []).map((m: any) => ({ id: m.id, name: m.name.replace(/\s*\((Free|Free Tier)\)$/i, '') }));
      };
      const [or, gm] = await Promise.all([fetchModels('OPENROUTER'), fetchModels('GEMINI'), loadProviders()]);
      setModels({ OPENROUTER: or, GEMINI: gm });
      setLoading(false);
    })();
  }, [loadProviders]);

  return (
    <section
      className={embedded ? '' : 'rounded-3xl border border-[#E8EAE5] bg-white p-6 sm:p-8'}
      data-testid="settings-ai-section"
      aria-labelledby={embedded ? undefined : 'settings-ai-title'}
    >
      {!embedded && (
        <div className="mb-6">
          <h3 id="settings-ai-title" className="font-display text-lg font-bold text-[#171916]">
            Intelligence artificielle
          </h3>
          <p className="mt-1 text-sm text-[#60655C]">
            Clés utilisées par l’assistant IA de l’éditeur d’articles. Uniquement des modèles gratuits ; les clés sont chiffrées et jamais
            réaffichées.
          </p>
        </div>
      )}
      {loading ? (
        <div className="flex items-center gap-2 py-6 text-sm text-[#60655C]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Chargement…
        </div>
      ) : loadError ? (
        <p className="text-sm text-[#B42318]" role="alert">
          {loadError}
        </p>
      ) : (
        <div className="divide-y divide-[#E8EAE5]">
          {(['OPENROUTER', 'GEMINI'] as ProviderId[]).map((id) => (
            <ProviderRow key={id} id={id} state={providers.find((p) => p.provider === id)} models={models[id]} onChanged={loadProviders} />
          ))}
        </div>
      )}
    </section>
  );
};
