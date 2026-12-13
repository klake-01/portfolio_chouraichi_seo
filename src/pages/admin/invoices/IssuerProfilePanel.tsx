import React, { useState } from 'react';
import { Building2, Landmark, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import type { InvoiceCurrency, InvoiceIssuerProfile } from './types';

interface IssuerProfilePanelProps {
  profile: InvoiceIssuerProfile;
  onSaved: (updated: InvoiceIssuerProfile) => void;
}

export const IssuerProfilePanel: React.FC<IssuerProfilePanelProps> = ({ profile, onSaved }) => {
  const [form, setForm] = useState<InvoiceIssuerProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const update = <K extends keyof InvoiceIssuerProfile>(key: K, value: InvoiceIssuerProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/v1/admin/invoices/profile', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Échec de sauvegarde');
      onSaved(json.data);
      setMessage({ type: 'ok', text: 'Profil émetteur enregistré et appliqué aux nouvelles factures.' });
    } catch (err) {
      setMessage({ type: 'err', text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6" data-testid="issuer-profile-form">
      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2 border ${
            message.type === 'ok'
              ? 'bg-[#EBF6E4] border-[#C8E5B4] text-[#276A3C]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {message.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Identité & Mentions Légales */}
      <div className="bg-white rounded-2xl border border-[#E8EAE5] p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E8EAE5] pb-3">
          <Building2 className="w-5 h-5 text-[#276A3C]" />
          <h3 className="font-display font-bold text-base text-[#171916]">Identité Émetteur & Mentions Légales</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Nom Commercial / Raison Sociale *</label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => update('businessName', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Slogan / Spécialité</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => update('tagline', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Email de Facturation *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Téléphone</label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Adresse</label>
            <input
              type="text"
              value={form.addressLine1 || ''}
              onChange={(e) => update('addressLine1', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">Ville</label>
              <input
                type="text"
                value={form.city || ''}
                onChange={(e) => update('city', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">Pays</label>
              <input
                type="text"
                value={form.country || ''}
                onChange={(e) => update('country', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">ICE</label>
            <input
              type="text"
              data-testid="issuer-ice-input"
              value={form.ice || ''}
              onChange={(e) => update('ice', e.target.value)}
              placeholder="001234567000089"
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">RC</label>
              <input
                type="text"
                value={form.rc || ''}
                onChange={(e) => update('rc', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">IF</label>
              <input
                type="text"
                value={form.ifNumber || ''}
                onChange={(e) => update('ifNumber', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">Patente</label>
              <input
                type="text"
                value={form.patente || ''}
                onChange={(e) => update('patente', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Coordonnées Bancaires & Défauts */}
      <div className="bg-white rounded-2xl border border-[#E8EAE5] p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E8EAE5] pb-3">
          <Landmark className="w-5 h-5 text-[#276A3C]" />
          <h3 className="font-display font-bold text-base text-[#171916]">Coordonnées Bancaires & Paramètres par Défaut</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Banque</label>
            <input
              type="text"
              data-testid="issuer-bank-input"
              value={form.bankName || ''}
              onChange={(e) => update('bankName', e.target.value)}
              placeholder="Attijariwafa Bank / CIH / Wise"
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">RIB</label>
            <input
              type="text"
              data-testid="issuer-rib-input"
              value={form.rib || ''}
              onChange={(e) => update('rib', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">IBAN</label>
            <input
              type="text"
              value={form.iban || ''}
              onChange={(e) => update('iban', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">SWIFT</label>
              <input
                type="text"
                value={form.swift || ''}
                onChange={(e) => update('swift', e.target.value)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">Devise</label>
              <select
                value={form.defaultCurrency}
                onChange={(e) => update('defaultCurrency', e.target.value as InvoiceCurrency)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#276A3C]"
              >
                <option value="MAD">MAD</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#525650] mb-1">TVA (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={form.defaultTaxRate}
                onChange={(e) => update('defaultTaxRate', Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#276A3C]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Conditions de paiement par défaut (FR)</label>
            <textarea
              rows={2}
              value={form.defaultPaymentTermsFr || ''}
              onChange={(e) => update('defaultPaymentTermsFr', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#525650] mb-1">Default Payment Terms (EN)</label>
            <textarea
              rows={2}
              value={form.defaultPaymentTermsEn || ''}
              onChange={(e) => update('defaultPaymentTermsEn', e.target.value)}
              className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-sm focus:outline-none focus:border-[#276A3C]"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            data-testid="issuer-profile-save-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#171B19] text-white text-sm font-bold hover:bg-[#276A3C] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#92CC64]" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer le Profil Émetteur'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
