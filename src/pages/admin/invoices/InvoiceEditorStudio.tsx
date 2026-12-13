import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  Download,
  Link2,
  Copy,
  Check,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  Sparkles,
  Users,
  Eye,
  Edit3,
  MessageCircle,
  Mail,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  SERVICE_PRESETS,
  type CrmLeadLite,
  type InvoiceCurrency,
  type InvoiceDiscountType,
  type InvoiceDocType,
  type InvoiceFormState,
  type InvoiceIssuerProfile,
  type InvoiceLineItem,
  type InvoiceRecord,
} from './types';
import { InvoiceLivePreview } from './InvoiceLivePreview';

interface InvoiceEditorStudioProps {
  invoice: InvoiceRecord | null;
  profile: InvoiceIssuerProfile | null;
  leads: CrmLeadLite[];
  onBack: () => void;
  onSaved: (saved: InvoiceRecord) => void;
}

function isoOffset(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function buildInitialForm(invoice: InvoiceRecord | null, profile: InvoiceIssuerProfile | null): InvoiceFormState {
  if (invoice) {
    return {
      docType: invoice.docType,
      language: invoice.language,
      currency: invoice.currency,
      title: invoice.title || '',
      clientLeadId: invoice.clientLeadId || null,
      clientName: invoice.clientName,
      clientCompany: invoice.clientCompany || '',
      clientEmail: invoice.clientEmail,
      clientPhone: invoice.clientPhone || '',
      clientAddress: invoice.clientAddress || '',
      clientCity: invoice.clientCity || '',
      clientCountry: invoice.clientCountry || '',
      clientTaxId: invoice.clientTaxId || '',
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      discountType: invoice.discountType,
      discountValue: invoice.discountValue,
      taxRate: invoice.taxRate,
      depositPercent: invoice.depositPercent,
      paymentTerms: invoice.paymentTerms || '',
      notes: invoice.notes || '',
      items: invoice.items.length
        ? invoice.items.map((it) => ({
            title: it.title,
            description: it.description || '',
            quantity: it.quantity,
            unit: it.unit || 'forfait',
            unitPrice: it.unitPrice,
            discountPercent: it.discountPercent || 0,
          }))
        : [{ title: '', description: '', quantity: 1, unit: 'forfait', unitPrice: 0, discountPercent: 0 }],
    };
  }
  return {
    docType: 'INVOICE',
    language: 'fr',
    currency: profile?.defaultCurrency || 'MAD',
    title: '',
    clientLeadId: null,
    clientName: '',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientCity: '',
    clientCountry: 'Maroc',
    clientTaxId: '',
    issueDate: isoOffset(0),
    dueDate: isoOffset(14),
    discountType: 'NONE',
    discountValue: 0,
    taxRate: profile?.defaultTaxRate ?? 0,
    depositPercent: 0,
    paymentTerms:
      profile?.defaultPaymentTermsFr || 'Paiement par virement bancaire sous 14 jours à compter de la date d’émission.',
    notes: '',
    items: [
      {
        title: 'Audit SEO Technique & Stratégie de Croissance',
        description: 'Diagnostic complet, Core Web Vitals, plan de mots-clés et feuille de route priorisée.',
        quantity: 1,
        unit: 'forfait',
        unitPrice: 4500,
        discountPercent: 0,
      },
    ],
  };
}

export const InvoiceEditorStudio: React.FC<InvoiceEditorStudioProps> = ({
  invoice: initialInvoice,
  profile,
  leads,
  onBack,
  onSaved,
}) => {
  const [current, setCurrent] = useState<InvoiceRecord | null>(initialInvoice);
  const [form, setForm] = useState<InvoiceFormState>(() => buildInitialForm(initialInvoice, profile));
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isLocked = current?.status === 'SIGNED' || current?.status === 'PAID' || Boolean(current?.signature);

  const setField = <K extends keyof InvoiceFormState>(key: K, value: InvoiceFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImportLead = (leadId: string) => {
    if (!leadId) {
      setField('clientLeadId', null);
      return;
    }
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;
    setForm((prev) => ({
      ...prev,
      clientLeadId: lead.id,
      clientName: lead.fullName,
      clientEmail: lead.email,
      clientPhone: lead.phone || prev.clientPhone,
      clientCompany: lead.company || prev.clientCompany,
      title: prev.title || (lead.serviceInterest ? `Prestation ${lead.serviceInterest}` : prev.title),
    }));
  };

  const updateItem = (idx: number, patch: Partial<InvoiceLineItem>) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const addItem = (preset?: InvoiceLineItem) => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        preset
          ? { ...preset }
          : { title: '', description: '', quantity: 1, unit: 'forfait', unitPrice: 0, discountPercent: 0 },
      ],
    }));
  };

  const removeItem = (idx: number) => {
    setForm((prev) => {
      if (prev.items.length <= 1) return prev;
      return { ...prev, items: prev.items.filter((_, i) => i !== idx) };
    });
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.items.length) return prev;
      const copy = [...prev.items];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, items: copy };
    });
  };

  const handleSave = async (): Promise<InvoiceRecord | null> => {
    if (isLocked) return current;
    setSaving(true);
    setFeedback(null);
    try {
      const url = current ? `/api/v1/admin/invoices/${current.id}` : '/api/v1/admin/invoices';
      const method = current ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Erreur lors de la sauvegarde');
      const saved: InvoiceRecord = json.data;
      setCurrent(saved);
      onSaved(saved);
      setFeedback({ type: 'ok', text: `Document ${saved.invoiceNumber} enregistré avec succès.` });
      return saved;
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSignLink = async () => {
    setGeneratingLink(true);
    setFeedback(null);
    try {
      let target = current;
      if (!target) {
        target = await handleSave();
        if (!target) return;
      }
      const res = await fetch(`/api/v1/admin/invoices/${target.id}/sign-link`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiresInDays: 14 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Impossible de générer le lien');
      const updated: InvoiceRecord = json.data.invoice;
      setCurrent(updated);
      onSaved(updated);
      const fullUrl = `${window.location.origin}${json.data.signPath}`;
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(fullUrl).catch(() => undefined);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 3000);
      }
      setFeedback({ type: 'ok', text: `Lien de signature généré et copié : ${fullUrl}` });
    } catch (err) {
      setFeedback({ type: 'err', text: (err as Error).message });
    } finally {
      setGeneratingLink(false);
    }
  };

  const fullSignUrl = current?.signPath ? `${window.location.origin}${current.signPath}` : null;

  const copyActiveSignLink = async () => {
    if (!fullSignUrl) return;
    await navigator.clipboard?.writeText(fullSignUrl).catch(() => undefined);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-5" data-testid="invoice-editor-studio">
      {/* Top Action Bar */}
      <div className="bg-white rounded-2xl border border-[#E8EAE5] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8EAE5] text-xs font-semibold text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Liste</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-[#171916] truncate">
              {current ? `${current.invoiceNumber}` : form.docType === 'QUOTE' ? 'Nouveau Devis' : 'Nouvelle Facture'}
            </h2>
            <p className="text-[11px] text-[#525650]">
              {isLocked ? 'Document scellé électroniquement (lecture seule)' : 'Éditeur temps réel avec aperçu A4'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isLocked && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              data-testid="invoice-save-btn"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171B19] text-white text-xs font-bold hover:bg-[#276A3C] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#92CC64]" />
              <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          )}
          {current && (
            <a
              href={`/api/v1/admin/invoices/${current.id}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="invoice-download-pdf-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8EAE5] bg-white text-xs font-bold text-[#171916] hover:border-[#276A3C] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#276A3C]" />
              <span>{current.signature ? 'PDF Signé' : 'Télécharger PDF'}</span>
            </a>
          )}
          {(!current || current.status !== 'CANCELLED') && !current?.signature && (
            <button
              type="button"
              onClick={handleGenerateSignLink}
              disabled={generatingLink}
              data-testid="invoice-generate-sign-link-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] text-xs font-bold hover:bg-[#dff1d5] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{generatingLink ? 'Génération...' : 'Lien de Signature'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm flex items-center gap-2 border ${
            feedback.type === 'ok'
              ? 'bg-[#EBF6E4] border-[#C8E5B4] text-[#276A3C]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span className="break-all">{feedback.text}</span>
        </div>
      )}

      {/* Active Signing Link Share Strip */}
      {fullSignUrl && (
        <div
          data-testid="active-sign-link-banner"
          className="rounded-2xl bg-[#171B19] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#92CC64]">
              Lien de signature client actif
            </p>
            <p data-testid="active-sign-link-url" className="font-mono text-xs text-white/90 truncate">
              {fullSignUrl}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copyActiveSignLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#92CC64]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copié' : 'Copier'}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Bonjour ${form.clientName}, voici le lien sécurisé pour consulter et signer votre document ${current?.invoiceNumber || ''} : ${fullSignUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#276A3C] hover:bg-[#2f7f48] text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`mailto:${encodeURIComponent(form.clientEmail)}?subject=${encodeURIComponent(
                `Document ${current?.invoiceNumber || ''} — Signature en ligne`
              )}&body=${encodeURIComponent(
                `Bonjour ${form.clientName},\n\nVous pouvez consulter et signer votre document en ligne via ce lien sécurisé :\n${fullSignUrl}\n\nCordialement,`
              )}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          </div>
        </div>
      )}

      {/* Locked Warning */}
      {isLocked && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Ce document est signé ou payé : son contenu est verrouillé pour garantir l’intégrité du certificat SHA-256.
          </span>
        </div>
      )}

      {/* Mobile Pane Switcher */}
      <div className="flex lg:hidden rounded-xl bg-white border border-[#E8EAE5] p-1">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'edit' ? 'bg-[#171B19] text-white' : 'text-[#525650]'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Éditeur</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'preview' ? 'bg-[#171B19] text-white' : 'text-[#525650]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Aperçu A4</span>
        </button>
      </div>

      {/* Split-Pane Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANE: Structured Form */}
        <div className={`lg:col-span-6 space-y-5 ${mobilePane === 'preview' ? 'hidden lg:block' : ''}`}>
          <fieldset disabled={isLocked} className="space-y-5 disabled:opacity-75">
            {/* 1. Document Type, Language, Currency & Dates */}
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-5 space-y-4">
              <h3 className="font-display font-bold text-sm text-[#171916]">1. Configuration du Document</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Type</label>
                  <select
                    data-testid="invoice-doctype-select"
                    value={form.docType}
                    onChange={(e) => setField('docType', e.target.value as InvoiceDocType)}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-semibold bg-white"
                  >
                    <option value="INVOICE">Facture (FAC)</option>
                    <option value="QUOTE">Devis (DEV)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Langue</label>
                  <select
                    data-testid="invoice-lang-select"
                    value={form.language}
                    onChange={(e) => setField('language', e.target.value as 'fr' | 'en')}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-semibold bg-white"
                  >
                    <option value="fr">Français (FR)</option>
                    <option value="en">English (EN)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Devise</label>
                  <select
                    data-testid="invoice-currency-select"
                    value={form.currency}
                    onChange={(e) => setField('currency', e.target.value as InvoiceCurrency)}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-semibold bg-white"
                  >
                    <option value="MAD">MAD (DH)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Date d’émission</label>
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(e) => setField('issueDate', e.target.value)}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">
                    {form.docType === 'QUOTE' ? 'Valable jusqu’au' : 'Date d’échéance'}
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setField('dueDate', e.target.value)}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#525650] mb-1">Objet / Titre du Projet</label>
                <input
                  type="text"
                  data-testid="invoice-title-input"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="Ex: Audit SEO Complet & Accompagnement Croissance Q1"
                  className="w-full rounded-xl border border-[#E8EAE5] px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            {/* 2. Client Details + CRM Lead Import */}
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm text-[#171916]">2. Informations Client</h3>
                {leads.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#276A3C]" />
                    <select
                      aria-label="Importer un lead CRM"
                      value={form.clientLeadId || ''}
                      onChange={(e) => handleImportLead(e.target.value)}
                      className="rounded-lg border border-[#C8E5B4] bg-[#F4FAF0] px-2.5 py-1 text-[11px] font-semibold text-[#276A3C]"
                    >
                      <option value="">Importer depuis un Lead CRM...</option>
                      {leads.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.fullName} {l.company ? `(${l.company})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Nom Complet *</label>
                  <input
                    type="text"
                    required
                    data-testid="invoice-client-name"
                    value={form.clientName}
                    onChange={(e) => setField('clientName', e.target.value)}
                    placeholder="Karim Benali"
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Société</label>
                  <input
                    type="text"
                    data-testid="invoice-client-company"
                    value={form.clientCompany}
                    onChange={(e) => setField('clientCompany', e.target.value)}
                    placeholder="Atlas Digital SARL"
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    data-testid="invoice-client-email"
                    value={form.clientEmail}
                    onChange={(e) => setField('clientEmail', e.target.value)}
                    placeholder="finance@atlasdigital.ma"
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Téléphone</label>
                  <input
                    type="text"
                    value={form.clientPhone}
                    onChange={(e) => setField('clientPhone', e.target.value)}
                    placeholder="+212 6..."
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Adresse</label>
                  <input
                    type="text"
                    value={form.clientAddress}
                    onChange={(e) => setField('clientAddress', e.target.value)}
                    className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#525650] mb-1">Ville</label>
                    <input
                      type="text"
                      value={form.clientCity}
                      onChange={(e) => setField('clientCity', e.target.value)}
                      placeholder="Casablanca"
                      className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#525650] mb-1">ICE / TVA</label>
                    <input
                      type="text"
                      value={form.clientTaxId}
                      onChange={(e) => setField('clientTaxId', e.target.value)}
                      className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Line Items + Presets */}
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm text-[#171916]">3. Prestations & Lignes</h3>
                <button
                  type="button"
                  onClick={() => addItem()}
                  data-testid="invoice-add-line-btn"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#171B19] text-white text-[11px] font-bold hover:bg-[#276A3C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#92CC64]" />
                  <span>Ajouter une ligne</span>
                </button>
              </div>

              {/* Quick-Add Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#72776E] mr-1">
                  <Sparkles className="w-3 h-3 text-[#276A3C]" />
                  Presets:
                </span>
                {SERVICE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => addItem(p.item)}
                    className="px-2.5 py-1 rounded-full bg-[#FAFAF8] border border-[#E8EAE5] hover:border-[#92CC64] hover:bg-[#F4FAF0] text-[11px] font-medium text-[#171916] cursor-pointer"
                  >
                    + {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {form.items.map((item, idx) => (
                  <div
                    key={idx}
                    data-testid={`invoice-line-${idx}`}
                    className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#72776E]">LIGNE #{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Monter"
                          className="p-1 rounded hover:bg-white text-[#525650] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === form.items.length - 1}
                          aria-label="Descendre"
                          className="p-1 rounded hover:bg-white text-[#525650] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={form.items.length <= 1}
                          aria-label="Supprimer la ligne"
                          className="p-1 rounded hover:bg-red-50 text-red-600 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      data-testid={`invoice-line-title-${idx}`}
                      value={item.title}
                      onChange={(e) => updateItem(idx, { title: e.target.value })}
                      placeholder="Intitulé de la prestation *"
                      className="w-full rounded-lg border border-[#E8EAE5] bg-white px-3 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={item.description || ''}
                      onChange={(e) => updateItem(idx, { description: e.target.value })}
                      placeholder="Détails, livrables inclus..."
                      className="w-full rounded-lg border border-[#E8EAE5] bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#525650] mb-0.5">Qté</label>
                        <input
                          type="number"
                          min={0.1}
                          step="any"
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#525650] mb-0.5">Unité</label>
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => updateItem(idx, { unit: e.target.value })}
                          className="w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#525650] mb-0.5">P.U. HT</label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          data-testid={`invoice-line-price-${idx}`}
                          value={item.unitPrice}
                          onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#525650] mb-0.5">Remise %</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="any"
                          value={item.discountPercent}
                          onChange={(e) => updateItem(idx, { discountPercent: Number(e.target.value) || 0 })}
                          className="w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Taxes, Discount, Deposit & Notes */}
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-5 space-y-4">
              <h3 className="font-display font-bold text-sm text-[#171916]">4. TVA, Remise, Acompte & Conditions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">TVA (%)</label>
                  <div className="flex gap-1 mb-1.5">
                    {[0, 10, 20].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setField('taxRate', rate)}
                        data-testid={`invoice-tax-${rate}`}
                        className={`flex-1 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          form.taxRate === rate
                            ? 'bg-[#171B19] text-[#92CC64] border-[#171B19]'
                            : 'bg-[#FAFAF8] text-[#525650] border-[#E8EAE5]'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={form.taxRate}
                    onChange={(e) => setField('taxRate', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-[#E8EAE5] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Remise Globale</label>
                  <select
                    value={form.discountType}
                    onChange={(e) => setField('discountType', e.target.value as InvoiceDiscountType)}
                    className="w-full rounded-lg border border-[#E8EAE5] px-2.5 py-1.5 text-xs bg-white mb-1.5"
                  >
                    <option value="NONE">Aucune</option>
                    <option value="PERCENT">Pourcentage (%)</option>
                    <option value="FIXED">Montant fixe</option>
                  </select>
                  {form.discountType !== 'NONE' && (
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.discountValue}
                      onChange={(e) => setField('discountValue', Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-[#E8EAE5] px-2.5 py-1.5 text-xs font-mono"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#525650] mb-1">Acompte demandé (%)</label>
                  <div className="flex gap-1 mb-1.5">
                    {[0, 30, 50].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setField('depositPercent', pct)}
                        className={`flex-1 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          form.depositPercent === pct
                            ? 'bg-[#171B19] text-[#92CC64] border-[#171B19]'
                            : 'bg-[#FAFAF8] text-[#525650] border-[#E8EAE5]'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="1"
                    value={form.depositPercent}
                    onChange={(e) => setField('depositPercent', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-[#E8EAE5] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#525650] mb-1">Modalités de règlement</label>
                <textarea
                  rows={2}
                  value={form.paymentTerms}
                  onChange={(e) => setField('paymentTerms', e.target.value)}
                  className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#525650] mb-1">Notes & Conditions Particulières</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  placeholder="Délais de livraison, périmètre spécifique..."
                  className="w-full rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </fieldset>
        </div>

        {/* RIGHT PANE: Sticky Live A4 Preview */}
        <div className={`lg:col-span-6 lg:sticky lg:top-6 ${mobilePane === 'edit' ? 'hidden lg:block' : ''}`}>
          <InvoiceLivePreview
            invoiceNumber={current?.invoiceNumber || (form.docType === 'QUOTE' ? 'DEV-APERÇU' : 'FAC-APERÇU')}
            status={current?.status || 'DRAFT'}
            form={form}
            issuer={current?.issuerSnapshot || profile}
            signature={current?.signature || null}
          />
        </div>
      </div>
    </div>
  );
};
