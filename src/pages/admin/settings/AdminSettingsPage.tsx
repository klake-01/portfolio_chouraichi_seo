import React, { useEffect, useRef, useState } from 'react';
import { Activity, AlertCircle, Bot, Check, CheckCircle2, Cpu, Database, Eye, EyeOff, Globe, Loader2, Lock, Server, ShieldCheck } from 'lucide-react';
import { AiProvidersSettings } from './AiProvidersSettings';
import { AnalyticsSettingsPanel } from '../behavior/BehaviorSection';
import { GscSettingsPanel } from './GscSettingsPanel';

export type SettingsSectionId = 'security' | 'ai' | 'analytics' | 'gsc' | 'infrastructure';

const SECTIONS: Array<{ id: SettingsSectionId; label: string; description: string; icon: typeof Lock }> = [
  { id: 'security', label: 'Sécurité du compte', description: 'Mot de passe de l’administrateur, haché avec Argon2id.', icon: ShieldCheck },
  { id: 'ai', label: 'Intelligence artificielle', description: 'Clés de l’assistant IA de l’éditeur d’articles. Modèles gratuits uniquement ; clés chiffrées et jamais réaffichées.', icon: Bot },
  { id: 'analytics', label: 'Analytics & Behavior', description: 'Replays OpenReplay, mesure de l’engagement et conservation des données de visite.', icon: Activity },
  { id: 'gsc', label: 'Google Search Console', description: 'Connexion OAuth Google, sélection de la propriété vérifiée du domaine et synchronisation des pages et requêtes.', icon: Globe },
  { id: 'infrastructure', label: 'Infrastructure', description: 'Services conteneurisés du site.', icon: Server }
];

const FIELD =
  'h-10 w-full rounded-xl border border-[#E8EAE5] bg-white px-3 pr-11 text-sm text-[#171916] placeholder:text-[#9A9E96] hover:border-[#D5D8D0] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/30';

const PasswordField: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
  hint?: React.ReactNode;
  invalid?: boolean;
}> = ({ id, label, value, onChange, autoComplete, hint, invalid }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block whitespace-nowrap text-xs font-medium text-[#525650]">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${FIELD} ${invalid ? 'border-[#F3B5AE] focus:border-[#B42318] focus:ring-[#B42318]/20' : ''}`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#60655C] hover:bg-[#F1F2EE] hover:text-[#171916] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
};

/** Admin password change (same endpoint and rules as before: 8 characters minimum, confirmation must match). */
const SecuritySection: React.FC = () => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const tooShort = next.length > 0 && next.length < 8;
  const mismatch = confirm.length > 0 && confirm !== next;
  const ready = current.length > 0 && next.length >= 8 && confirm === next;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (next !== confirm) return setMsg({ type: 'error', text: 'Les deux mots de passe ne correspondent pas.' });
    if (next.length < 8) return setMsg({ type: 'error', text: 'Le nouveau mot de passe doit comporter au moins 8 caractères.' });
    setSaving(true);
    try {
      const res = await fetch('/api/v1/auth/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
        credentials: 'include'
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setMsg({ type: 'success', text: 'Mot de passe mis à jour.' });
        setCurrent('');
        setNext('');
        setConfirm('');
      } else {
        setMsg({ type: 'error', text: data?.error?.message || 'Erreur lors de la mise à jour.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Erreur réseau : réessayez.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" data-testid="settings-password-form">
      <div className="grid gap-2 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8">
        <div>
          <p className="text-sm font-semibold text-[#171916]">Mot de passe</p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">Votre mot de passe actuel est demandé avant tout changement.</p>
        </div>
        <div className="max-w-xl space-y-4">
          <PasswordField id="settings-current-password" label="Mot de passe actuel" value={current} onChange={setCurrent} autoComplete="current-password" />
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordField
              id="settings-new-password"
              label="Nouveau mot de passe"
              value={next}
              onChange={setNext}
              autoComplete="new-password"
              invalid={tooShort}
              hint={
                <span className={next.length >= 8 ? 'text-[#276A3C]' : tooShort ? 'text-[#B42318]' : 'text-[#60655C]'}>
                  {next.length >= 8 ? '8 caractères minimum : ok' : `8 caractères minimum${next.length ? ` (${next.length}/8)` : ''}`}
                </span>
              }
            />
            <PasswordField
              id="settings-confirm-password"
              label="Confirmer le mot de passe"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              invalid={mismatch}
              hint={
                confirm.length > 0 ? (
                  <span className={mismatch ? 'text-[#B42318]' : 'text-[#276A3C]'}>{mismatch ? 'Les mots de passe ne correspondent pas' : 'Les mots de passe correspondent'}</span>
                ) : undefined
              }
            />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EEF0EB] pt-4">
        {msg && (
          <span role="status" className={`inline-flex items-center gap-1.5 text-[13px] ${msg.type === 'success' ? 'text-[#276A3C]' : 'text-[#B42318]'}`}>
            {msg.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {msg.text}
          </span>
        )}
        <button
          type="submit"
          disabled={!ready || saving}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#92CC64] px-4 text-sm font-semibold text-[#171916] hover:bg-[#7DB950] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 cursor-pointer"
          data-testid="settings-password-submit"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Mettre à jour le mot de passe
        </button>
      </div>
    </form>
  );
};

const InfrastructureSection: React.FC<{ serverLatency: number }> = ({ serverLatency }) => {
  const services: Array<{ icon: typeof Server; name: string; detail: string; status: string }> = [
    { icon: Server, name: 'API Fastify 5', detail: 'Port 4000 · Node 22', status: `${serverLatency} ms` },
    { icon: Database, name: 'PostgreSQL 16', detail: 'Port 5432 · Prisma ORM', status: 'Opérationnel' },
    { icon: Cpu, name: 'Redis 7', detail: 'Port 6379 · Limitation de débit', status: 'Actif' }
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {services.map((s) => (
        <li key={s.name} className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] px-4 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 min-w-0">
              <s.icon className="h-4 w-4 shrink-0 text-[#276A3C]" aria-hidden="true" />
              <span className="whitespace-nowrap text-[13px] font-semibold text-[#171916]">{s.name}</span>
            </span>
            <span className="shrink-0 rounded-full bg-[#EEF7E7] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#276A3C]">
              {s.status}
            </span>
          </div>
          <p className="mt-1.5 pl-6 font-mono text-[11px] text-[#60655C]">{s.detail}</p>
        </li>
      ))}
    </ul>
  );
};

/**
 * Single home for every admin setting: an in-page index (sticky on wide screens) and one card per
 * section with the same header pattern. Deep link: ?cmsTab=settings#settings-<section>.
 */
export const AdminSettingsPage: React.FC<{ serverLatency: number; initialSection?: SettingsSectionId }> = ({ serverLatency, initialSection }) => {
  const [active, setActive] = useState<SettingsSectionId>(initialSection || 'security');
  const refs = useRef<Partial<Record<SettingsSectionId, HTMLElement | null>>>({});

  // Highlight the section in view.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace('settings-', '') as SettingsSectionId);
      },
      { rootMargin: '-20% 0px -60% 0px' }
    );
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Deep link to a section (e.g. from the former Analytics "Réglages" view).
  useEffect(() => {
    const fromHash = typeof window !== 'undefined' ? (window.location.hash.replace('#settings-', '') as SettingsSectionId) : undefined;
    const target = initialSection || (SECTIONS.some((s) => s.id === fromHash) ? fromHash : undefined);
    if (target && target !== 'security') setTimeout(() => refs.current[target]?.scrollIntoView({ block: 'start' }), 50);
  }, [initialSection]);

  const go = (id: SettingsSectionId) => {
    setActive(id);
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    refs.current[id]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (typeof window !== 'undefined') history.replaceState(null, '', `${window.location.pathname}${window.location.search}#settings-${id}`);
  };

  return (
    <div className="mx-auto max-w-5xl grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)]" data-testid="settings-page">
      <nav aria-label="Sections des paramètres" className="min-w-0 lg:sticky lg:top-0 lg:self-start">
        <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {SECTIONS.map((s) => (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                onClick={() => go(s.id)}
                aria-current={active === s.id ? 'true' : undefined}
                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
                  active === s.id ? 'bg-white text-[#171916] shadow-[0_1px_2px_rgba(23,25,22,0.08)] ring-1 ring-[#E8EAE5]' : 'text-[#525650] hover:bg-white/70 hover:text-[#171916]'
                }`}
                data-testid={`settings-nav-${s.id}`}
              >
                <s.icon className={`h-4 w-4 shrink-0 ${active === s.id ? 'text-[#276A3C]' : 'text-[#9A9E96]'}`} aria-hidden="true" />
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 space-y-6">
        {SECTIONS.map((s) => (
          <section
            key={s.id}
            id={`settings-${s.id}`}
            ref={(el) => {
              refs.current[s.id] = el;
            }}
            aria-labelledby={`settings-${s.id}-title`}
            className="scroll-mt-4 rounded-2xl border border-[#E8EAE5] bg-white"
          >
            <header className="border-b border-[#EEF0EB] px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 id={`settings-${s.id}-title`} className="font-display text-base font-semibold text-[#171916]">
                  {s.label}
                </h2>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[#60655C]">{s.description}</p>
              </div>
            </header>
            <div className="px-5 py-5 sm:px-6">
              {s.id === 'security' && <SecuritySection />}
              {s.id === 'ai' && <AiProvidersSettings embedded />}
              {s.id === 'analytics' && <AnalyticsSettingsPanel />}
              {s.id === 'gsc' && <GscSettingsPanel />}
              {s.id === 'infrastructure' && <InfrastructureSection serverLatency={serverLatency} />}
            </div>
          </section>
        ))}
        <p className="flex items-center gap-1.5 px-1 text-xs text-[#60655C]">
          <Check className="h-3.5 w-3.5 text-[#276A3C]" aria-hidden="true" /> Chaque section s’enregistre séparément.
        </p>
      </div>
    </div>
  );
};
