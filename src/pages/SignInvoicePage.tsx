/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-Facing Online Invoice / Quote Review & E-Signature Portal
 * Route: /sign-invoice/:token (strictly noindex, nofollow)
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Copy,
  Check,
  FileCheck2,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SignaturePad, type SignaturePadMode } from '../components/invoices/SignaturePad';
import { InvoiceLivePreview } from './admin/invoices/InvoiceLivePreview';
import {
  formatMoney,
  type InvoiceFormState,
  type InvoiceRecord,
} from './admin/invoices/types';

interface SignInvoicePageProps {
  token: string;
}

function recordToFormState(inv: InvoiceRecord): InvoiceFormState {
  return {
    docType: inv.docType,
    language: inv.language === 'en' ? 'en' : 'fr',
    currency: inv.currency,
    title: inv.title || '',
    clientLeadId: inv.clientLeadId || null,
    clientName: inv.clientName,
    clientCompany: inv.clientCompany || '',
    clientEmail: inv.clientEmail,
    clientPhone: inv.clientPhone || '',
    clientAddress: inv.clientAddress || '',
    clientCity: inv.clientCity || '',
    clientCountry: inv.clientCountry || '',
    clientTaxId: inv.clientTaxId || '',
    issueDate: inv.issueDate ? inv.issueDate.slice(0, 10) : '',
    dueDate: inv.dueDate ? inv.dueDate.slice(0, 10) : '',
    discountType: inv.discountType,
    discountValue: inv.discountValue,
    taxRate: inv.taxRate,
    depositPercent: inv.depositPercent,
    paymentTerms: inv.paymentTerms || '',
    notes: inv.notes || '',
    items: (inv.items || []).map((it) => ({
      id: it.id,
      title: it.title,
      description: it.description || '',
      quantity: it.quantity,
      unit: it.unit || 'forfait',
      unitPrice: it.unitPrice,
      discountPercent: it.discountPercent || 0,
      lineTotal: it.lineTotal,
    })),
  };
}

export const SignInvoicePage: React.FC<SignInvoicePageProps> = ({ token }) => {
  const [invoice, setInvoice] = useState<InvoiceRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<{ status: number; message: string } | null>(null);

  const [signerName, setSignerName] = useState<string>('');
  const [signerRole, setSignerRole] = useState<string>('');
  const [signerEmail, setSignerEmail] = useState<string>('');
  const [consentAccepted, setConsentAccepted] = useState<boolean>(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [signatureMode, setSignatureMode] = useState<SignaturePadMode>('DRAW');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/v1/public/invoices/sign/${encodeURIComponent(token)}`, {
          headers: { Accept: 'application/json' },
        });
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok || !json?.data) {
          setLoadError({
            status: res.status,
            message:
              json?.error ||
              'Ce lien de signature est invalide, expiré ou n’est plus disponible.',
          });
          setInvoice(null);
        } else {
          const rec = json.data as InvoiceRecord;
          setInvoice(rec);
          setSignerName((prev) => prev || rec.clientName || '');
          setSignerEmail((prev) => prev || rec.clientEmail || '');
        }
      } catch {
        if (!active) return;
        setLoadError({
          status: 503,
          message: 'Impossible de contacter le serveur de signature. Veuillez réessayer.',
        });
      } finally {
        if (active) setLoading(false);
      }
    };
    if (token) {
      load();
    } else {
      setLoading(false);
      setLoadError({ status: 404, message: 'Lien de signature manquant.' });
    }
    return () => {
      active = false;
    };
  }, [token]);

  const isEn = invoice?.language === 'en';
  const formState = useMemo(() => (invoice ? recordToFormState(invoice) : null), [invoice]);
  const isSigned = Boolean(
    invoice && (invoice.signature || invoice.status === 'SIGNED' || invoice.status === 'PAID')
  );
  const pdfUrl = `/api/v1/public/invoices/sign/${encodeURIComponent(token)}/pdf`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (signerName.trim().length < 2) {
      setSubmitError(
        isEn ? 'Please enter your full name.' : 'Veuillez saisir votre nom complet.'
      );
      return;
    }
    if (!signatureDataUrl) {
      setSubmitError(
        isEn
          ? 'Please draw or type your signature before certifying.'
          : 'Veuillez dessiner ou taper votre signature avant de certifier.'
      );
      return;
    }
    if (!consentAccepted) {
      setSubmitError(
        isEn
          ? 'Please accept the legal approval statement.'
          : 'Veuillez cocher la mention « Bon pour accord ».'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/public/invoices/sign/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          signerName: signerName.trim(),
          signerRole: signerRole.trim() || undefined,
          signerEmail: signerEmail.trim() || undefined,
          signatureMode,
          signatureDataUrl,
          consentAccepted: true,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.data) {
        setSubmitError(
          json?.error ||
            (isEn
              ? 'Unable to record signature. Please verify your inputs.'
              : 'Impossible d’enregistrer la signature. Veuillez vérifier vos informations.')
        );
      } else {
        setInvoice(json.data as InvoiceRecord);
      }
    } catch {
      setSubmitError(
        isEn
          ? 'Network error while submitting signature. Please try again.'
          : 'Erreur réseau lors de l’envoi de la signature. Veuillez réessayer.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171916] flex flex-col">
      {/* Executive Portal Top Bar */}
      <header className="sticky top-0 z-30 bg-[#171B19] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/"
              className="shrink-0 focus:outline-none focus:ring-2 focus:ring-[#92CC64] rounded-lg"
            >
              <BrandLogo theme="dark" />
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-[#C9E8B2]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#92CC64]" aria-hidden="true" />
              {isEn ? 'SHA-256 Certified E-Signature' : 'Signature Électronique Certifiée SHA-256'}
            </span>
          </div>

          {invoice && (
            <a
              href={pdfUrl}
              data-testid="public-download-pdf"
              download={`${invoice.invoiceNumber}${isSigned ? '-SIGNED' : ''}.pdf`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#92CC64] hover:bg-[#82BD54] text-[#171B19] px-3.5 py-2 text-xs font-bold transition-colors shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {isSigned
                  ? isEn
                    ? 'Signed PDF'
                    : 'PDF Signé'
                  : isEn
                  ? 'Download PDF'
                  : 'Télécharger PDF'}
              </span>
            </a>
          )}
        </div>
      </header>

      {/* Portal Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="max-w-lg mx-auto my-20 rounded-2xl border border-[#E5E8E2] bg-white p-8 text-center shadow-xs"
          >
            <Loader2 className="w-7 h-7 text-[#276A3C] animate-spin mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#171B19]">
              Chargement sécurisé du document…
            </p>
            <p className="text-xs text-[#525650] mt-1">
              Vérification de l’empreinte et du jeton d’accès.
            </p>
          </div>
        ) : loadError || !invoice || !formState ? (
          <section
            aria-labelledby="sign-error-heading"
            className="max-w-lg mx-auto my-16 rounded-2xl border border-[#E5E8E2] bg-white p-8 text-center shadow-xs"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-700" aria-hidden="true" />
            </div>
            <h1 id="sign-error-heading" className="font-display text-xl font-bold text-[#171B19]">
              Document inaccessible
            </h1>
            <p className="text-sm text-[#525650] mt-2 leading-relaxed">
              {loadError?.message || 'Ce lien de signature est invalide ou expiré.'}
            </p>
            <a
              href="/"
              className="inline-flex items-center justify-center mt-6 rounded-xl bg-[#171B19] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#276A3C] transition-colors"
            >
              Retour au site
            </a>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Document Header Strip */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#276A3C]">
                  {invoice.docType === 'QUOTE'
                    ? isEn
                      ? 'Official Quote — Review & Approval'
                      : 'Devis Officiel — Consultation & Validation'
                    : isEn
                    ? 'Official Invoice — Review & Signature'
                    : 'Facture Officielle — Consultation & Signature'}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171B19] tracking-tight mt-1">
                  {invoice.invoiceNumber}
                  {invoice.title ? (
                    <span className="font-semibold text-[#525650]"> · {invoice.title}</span>
                  ) : null}
                </h1>
              </div>

              <div className="rounded-xl bg-white border border-[#E5E8E2] px-4 py-2.5 text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525650]">
                  {isEn ? 'Total Due (TTC)' : 'Net à payer (TTC)'}
                </p>
                <p className="font-mono text-lg font-extrabold text-[#171B19]">
                  {formatMoney(invoice.totalTtc, invoice.currency, invoice.language)}
                </p>
              </div>
            </div>

            {/* 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Full Executive Document Preview */}
              <section
                aria-label={isEn ? 'Document preview' : 'Aperçu du document'}
                className="lg:col-span-7 min-w-0"
              >
                <InvoiceLivePreview
                  invoiceNumber={invoice.invoiceNumber}
                  status={invoice.status}
                  form={formState}
                  issuer={invoice.issuerSnapshot || null}
                  signature={invoice.signature || null}
                />
              </section>

              {/* Right: Sticky Signature Panel OR Verification Certificate */}
              <aside className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
                {isSigned && invoice.signature ? (
                  <section
                    data-testid="signature-verified-card"
                    aria-labelledby="verified-heading"
                    className="rounded-2xl border-2 border-[#276A3C] bg-white p-6 shadow-[0_12px_36px_rgba(39,106,60,0.08)] space-y-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EEF6EA] border border-[#C3DFB2] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-[#276A3C]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2
                          id="verified-heading"
                          className="font-display text-lg font-bold text-[#171B19]"
                        >
                          {isEn ? 'Document Signed & Sealed' : 'Document signé et scellé'}
                        </h2>
                        <p className="text-xs text-[#525650] mt-0.5">
                          {isEn
                            ? 'Cryptographically locked. No further edits are possible.'
                            : 'Verrouillé cryptographiquement. Aucune modification ultérieure n’est possible.'}
                        </p>
                      </div>
                    </div>

                    {/* Signature Render */}
                    <div className="rounded-xl border border-[#E5E8E2] bg-[#FAFAF8] p-4 flex flex-col items-center">
                      <img
                        src={invoice.signature.signatureDataUrl}
                        alt={
                          isEn
                            ? `Electronic signature of ${invoice.signature.signerName}`
                            : `Signature électronique de ${invoice.signature.signerName}`
                        }
                        className="max-h-24 w-auto object-contain"
                      />
                      <p className="text-xs font-bold text-[#171B19] mt-2">
                        {invoice.signature.signerName}
                        {invoice.signature.signerRole ? ` — ${invoice.signature.signerRole}` : ''}
                      </p>
                      <p className="text-[11px] text-[#525650] mt-0.5">
                        {new Date(invoice.signature.signedAt).toLocaleString(
                          isEn ? 'en-US' : 'fr-FR'
                        )}{' '}
                        · {invoice.signature.signatureMode === 'DRAW' ? (isEn ? 'Handwritten' : 'Manuscrite') : (isEn ? 'Typed' : 'Saisie')}
                      </p>
                    </div>

                    {/* SHA-256 Certificate */}
                    <div className="rounded-xl bg-[#171B19] text-white p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#92CC64]">
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          {isEn ? 'SHA-256 Seal' : 'Empreinte SHA-256'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyHash(invoice.signature!.documentHash)}
                          className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-[10px] font-semibold text-white transition-colors"
                        >
                          {copiedHash ? (
                            <>
                              <Check className="w-3 h-3 text-[#92CC64]" aria-hidden="true" />
                              {isEn ? 'Copied' : 'Copié'}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              {isEn ? 'Copy' : 'Copier'}
                            </>
                          )}
                        </button>
                      </div>
                      <p
                        data-testid="signature-document-hash"
                        className="font-mono text-[11px] text-[#DCE6D8] break-all leading-relaxed"
                      >
                        {invoice.signature.documentHash}
                      </p>
                    </div>

                    <a
                      href={pdfUrl}
                      data-testid="download-signed-pdf-cta"
                      download={`${invoice.invoiceNumber}-SIGNED.pdf`}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#276A3C] hover:bg-[#1E542F] text-white px-4 py-3 text-sm font-bold transition-colors shadow-xs"
                    >
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                      {isEn ? 'Download Certified Signed PDF' : 'Télécharger le PDF signé certifié'}
                    </a>
                  </section>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    data-testid="signature-form"
                    className="rounded-2xl border border-[#E5E8E2] bg-white p-6 shadow-[0_12px_36px_rgba(23,27,25,0.06)] space-y-5"
                  >
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#171B19]">
                        {isEn ? 'Approve & Sign Online' : 'Valider & Signer en ligne'}
                      </h2>
                      <p className="text-xs text-[#525650] mt-1 leading-relaxed">
                        {isEn
                          ? 'Your signature is embedded directly into the final PDF together with a tamper-evident SHA-256 verification seal.'
                          : 'Votre signature est intégrée directement au PDF final avec une empreinte cryptographique SHA-256 infalsifiable.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="signer-name"
                          className="block text-xs font-semibold text-[#171B19] mb-1"
                        >
                          {isEn ? 'Full name *' : 'Nom complet *'}
                        </label>
                        <input
                          id="signer-name"
                          data-testid="signer-name-input"
                          type="text"
                          required
                          value={signerName}
                          onChange={(e) => setSignerName(e.target.value)}
                          placeholder={isEn ? 'Sarah Benali' : 'Karim El Mansouri'}
                          className="w-full rounded-xl border border-[#DCE1D9] bg-white px-3 py-2 text-sm text-[#171B19] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#276A3C]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="signer-role"
                          className="block text-xs font-semibold text-[#171B19] mb-1"
                        >
                          {isEn ? 'Title / Role' : 'Fonction / Titre'}
                        </label>
                        <input
                          id="signer-role"
                          data-testid="signer-role-input"
                          type="text"
                          value={signerRole}
                          onChange={(e) => setSignerRole(e.target.value)}
                          placeholder={isEn ? 'Managing Director' : 'Directeur Général'}
                          className="w-full rounded-xl border border-[#DCE1D9] bg-white px-3 py-2 text-sm text-[#171B19] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#276A3C]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signer-email"
                        className="block text-xs font-semibold text-[#171B19] mb-1"
                      >
                        {isEn ? 'Signer email' : 'Email du signataire'}
                      </label>
                      <input
                        id="signer-email"
                        data-testid="signer-email-input"
                        type="email"
                        value={signerEmail}
                        onChange={(e) => setSignerEmail(e.target.value)}
                        placeholder="client@company.com"
                        className="w-full rounded-xl border border-[#DCE1D9] bg-white px-3 py-2 text-sm text-[#171B19] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#276A3C]/20"
                      />
                    </div>

                    <SignaturePad
                      language={isEn ? 'en' : 'fr'}
                      defaultTypedName={signerName}
                      disabled={submitting}
                      onChange={(url, mode) => {
                        setSignatureDataUrl(url);
                        setSignatureMode(mode);
                      }}
                    />

                    {/* Legal Approval Checkbox */}
                    <label className="flex items-start gap-2.5 rounded-xl bg-[#FAFAF8] border border-[#E5E8E2] p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="signer-consent-checkbox"
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-[#CBD2C9] text-[#276A3C] focus:ring-[#276A3C]"
                      />
                      <span className="text-xs text-[#373B35] leading-relaxed">
                        {isEn
                          ? 'Approved — I confirm I have reviewed this document, accept its terms and pricing, and consent to signing it electronically.'
                          : 'Bon pour accord — Je confirme avoir relu ce document, accepter ses conditions et tarifs, et consentir à sa signature électronique.'}
                      </span>
                    </label>

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                      >
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      data-testid="submit-signature-btn"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#171B19] hover:bg-[#276A3C] disabled:opacity-60 text-white px-4 py-3 text-sm font-bold transition-colors shadow-xs"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          {isEn ? 'Certifying signature…' : 'Certification en cours…'}
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-[#92CC64]" aria-hidden="true" />
                          {isEn ? 'Sign & Certify Document' : 'Signer & Certifier le document'}
                        </>
                      )}
                    </button>
                  </form>
                )}
              </aside>
            </div>
          </div>
        )}
      </div>

      {/* Minimalist Security Footer */}
      <footer className="border-t border-[#E5E8E2] bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525650]">
          <span>Yassine Chouraichi — SEO & Web Engineering</span>
          <span>
            {isEn
              ? 'Private client link · Protected by 256-bit token & SHA-256 seal'
              : 'Lien client privé · Protégé par jeton 256 bits & empreinte SHA-256'}
          </span>
        </div>
      </footer>
    </div>
  );
};
