import React from 'react';
import { ShieldCheck, FileCheck2 } from 'lucide-react';
import {
  computeClientTotals,
  formatMoney,
  statusBadgeMeta,
  type InvoiceFormState,
  type InvoiceIssuerProfile,
  type InvoiceSignatureRecord,
  type InvoiceStatus,
} from './types';

interface InvoiceLivePreviewProps {
  invoiceNumber: string;
  status: InvoiceStatus;
  form: InvoiceFormState;
  issuer: InvoiceIssuerProfile | null;
  signature?: InvoiceSignatureRecord | null;
}

export const InvoiceLivePreview: React.FC<InvoiceLivePreviewProps> = ({
  invoiceNumber,
  status,
  form,
  issuer,
  signature,
}) => {
  const isFr = form.language === 'fr';
  const totals = computeClientTotals(form);
  const badge = statusBadgeMeta(status);
  const docLabel = form.docType === 'QUOTE' ? (isFr ? 'DEVIS' : 'QUOTE') : isFr ? 'FACTURE' : 'INVOICE';
  const money = (v: number) => formatMoney(v, form.currency, form.language);

  return (
    <div
      data-testid="invoice-live-preview"
      className="bg-white rounded-2xl border border-[#E8EAE5] shadow-[0_12px_36px_rgba(23,27,25,0.08)] overflow-hidden text-[#171916]"
    >
      {/* Obsidian Top Banner */}
      <div className="bg-[#171B19] text-white px-6 py-5 border-b-4 border-[#92CC64]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-display font-extrabold text-base tracking-tight text-white truncate">
              {issuer?.businessName || 'Yassine Chouraichi — SEO & Web Engineering'}
            </p>
            {issuer?.tagline && <p className="text-[11px] text-[#B6C0B4] mt-0.5">{issuer.tagline}</p>}
            <p className="text-[10px] text-[#94A092] mt-2">
              {[issuer?.email, issuer?.phone, issuer?.website].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display font-extrabold text-lg tracking-wide text-[#92CC64]">{docLabel}</p>
            <p className="font-mono text-xs text-white font-semibold">{invoiceNumber}</p>
            <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>
              {badge.label}
            </span>
            <p className="text-[10px] text-[#C5CDC2] mt-1.5">
              {isFr ? 'Émis le' : 'Issued'}: {form.issueDate || '—'} ·{' '}
              {form.docType === 'QUOTE' ? (isFr ? 'Valable jusqu’au' : 'Valid until') : isFr ? 'Échéance' : 'Due'}:{' '}
              {form.dueDate || '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5 text-xs">
        {/* Issuer vs Client Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] p-3.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#276A3C]">{isFr ? 'Émetteur' : 'From'}</p>
            <p className="font-bold text-[#171916]">{issuer?.businessName || 'Yassine Chouraichi'}</p>
            {issuer?.addressLine1 && <p className="text-[#525650]">{issuer.addressLine1}</p>}
            {(issuer?.city || issuer?.country) && (
              <p className="text-[#525650]">{[issuer?.city, issuer?.country].filter(Boolean).join(', ')}</p>
            )}
            {issuer?.ice && <p className="font-mono text-[10px] text-[#525650]">ICE: {issuer.ice}</p>}
            {(issuer?.rc || issuer?.ifNumber) && (
              <p className="font-mono text-[10px] text-[#525650]">
                {[issuer?.rc ? `RC: ${issuer.rc}` : null, issuer?.ifNumber ? `IF: ${issuer.ifNumber}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-white border border-[#C8E5B4] p-3.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#276A3C]">{isFr ? 'Facturé à' : 'Bill to'}</p>
            <p className="font-bold text-[#171916]">{form.clientCompany || form.clientName || 'Nom du client'}</p>
            {form.clientCompany && form.clientName && (
              <p className="text-[#525650]">
                {isFr ? 'À l’attention de' : 'Attn'}: {form.clientName}
              </p>
            )}
            {form.clientEmail && <p className="text-[#525650] break-all">{form.clientEmail}</p>}
            {form.clientPhone && <p className="text-[#525650]">{form.clientPhone}</p>}
            {form.clientAddress && <p className="text-[#525650]">{form.clientAddress}</p>}
            {(form.clientCity || form.clientCountry) && (
              <p className="text-[#525650]">{[form.clientCity, form.clientCountry].filter(Boolean).join(', ')}</p>
            )}
            {form.clientTaxId && (
              <p className="font-mono text-[10px] text-[#525650]">
                {isFr ? 'ICE / TVA' : 'Tax ID'}: {form.clientTaxId}
              </p>
            )}
          </div>
        </div>

        {/* Subject Strip */}
        {form.title.trim() && (
          <div className="rounded-lg bg-[#F4FAF0] border border-[#C8E5B4]/70 px-3.5 py-2 text-[#276A3C] font-semibold">
            {isFr ? 'Objet :' : 'Subject:'} {form.title}
          </div>
        )}

        {/* Line Items Table */}
        <div className="overflow-x-auto rounded-xl border border-[#E8EAE5]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#171B19] text-white text-[10px] uppercase tracking-wider">
                <th className="py-2 px-3 font-semibold">#</th>
                <th className="py-2 px-3 font-semibold">{isFr ? 'Prestation' : 'Service'}</th>
                <th className="py-2 px-3 font-semibold text-right">{isFr ? 'Qté' : 'Qty'}</th>
                <th className="py-2 px-3 font-semibold text-right">{isFr ? 'P.U. HT' : 'Unit'}</th>
                <th className="py-2 px-3 font-semibold text-right">{isFr ? 'Total HT' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAE5]">
              {totals.items.map((item, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? 'bg-[#FAFAF8]' : 'bg-white'}>
                  <td className="py-2.5 px-3 font-mono text-[10px] text-[#525650] align-top">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-3 align-top">
                    <p className="font-semibold text-[#171916]">{item.title || '—'}</p>
                    {item.description && <p className="text-[11px] text-[#525650] mt-0.5 leading-snug">{item.description}</p>}
                    {item.discountPercent > 0 && (
                      <span className="inline-block mt-1 text-[10px] font-mono text-[#276A3C]">
                        -{item.discountPercent}%
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right text-[#525650] align-top whitespace-nowrap">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#171916] align-top whitespace-nowrap">
                    {money(item.unitPrice)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#171916] align-top whitespace-nowrap">
                    {money(item.lineTotal || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Banking + Financial Totals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div className="rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] p-3.5 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#276A3C]">
              {isFr ? 'Règlement & Coordonnées Bancaires' : 'Payment & Banking'}
            </p>
            {issuer?.bankName && <p className="text-[11px] text-[#171916] font-medium">{issuer.bankName}</p>}
            {issuer?.rib && <p className="font-mono text-[10px] text-[#525650]">RIB: {issuer.rib}</p>}
            {issuer?.iban && <p className="font-mono text-[10px] text-[#525650] break-all">IBAN: {issuer.iban}</p>}
            {issuer?.swift && <p className="font-mono text-[10px] text-[#525650]">SWIFT: {issuer.swift}</p>}
            {form.paymentTerms && <p className="text-[11px] text-[#525650] pt-1 leading-relaxed">{form.paymentTerms}</p>}
          </div>

          <div className="rounded-xl bg-white border border-[#E8EAE5] p-3.5 space-y-2">
            <div className="flex justify-between text-[#525650]">
              <span>{isFr ? 'Sous-total HT' : 'Subtotal'}</span>
              <span className="font-mono text-[#171916]">{money(totals.subtotalHt)}</span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-[#276A3C]">
                <span>
                  {isFr ? 'Remise' : 'Discount'}
                  {form.discountType === 'PERCENT' ? ` (${form.discountValue}%)` : ''}
                </span>
                <span className="font-mono">- {money(totals.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#525650]">
              <span>{form.taxRate > 0 ? `${isFr ? 'TVA' : 'VAT'} (${form.taxRate}%)` : isFr ? 'TVA (0%)' : 'VAT (0%)'}</span>
              <span className="font-mono text-[#171916]">{money(totals.taxAmount)}</span>
            </div>
            <div className="rounded-lg bg-[#171B19] text-white px-3 py-2 flex justify-between items-center font-bold">
              <span className="text-[#92CC64]">{isFr ? 'TOTAL TTC' : 'TOTAL DUE'}</span>
              <span data-testid="preview-total-ttc" className="font-mono text-sm">
                {money(totals.totalTtc)}
              </span>
            </div>
            {totals.depositAmount > 0 && (
              <>
                <div className="flex justify-between text-[#276A3C] font-semibold pt-1">
                  <span>
                    {isFr ? 'Acompte' : 'Deposit'} ({form.depositPercent}%)
                  </span>
                  <span className="font-mono">{money(totals.depositAmount)}</span>
                </div>
                <div className="flex justify-between text-[#525650]">
                  <span>{isFr ? 'Solde restant' : 'Balance due'}</span>
                  <span className="font-mono">{money(totals.balanceDue)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Notes */}
        {form.notes.trim() && (
          <div className="rounded-lg bg-[#FAFAF8] border border-[#E8EAE5] p-3 text-[11px] text-[#525650]">
            <p className="font-bold text-[10px] uppercase tracking-wider text-[#525650] mb-1">
              {isFr ? 'Notes & Conditions' : 'Notes'}
            </p>
            <p className="whitespace-pre-line">{form.notes}</p>
          </div>
        )}

        {/* Signature Certificate Preview */}
        {signature ? (
          <div className="rounded-xl bg-[#F4FAF0] border border-[#C8E5B4] p-4">
            <div className="flex items-center gap-2 text-[#276A3C] font-bold text-[11px] uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>{isFr ? 'Certificat de Signature Électronique' : 'Electronic Signature Certificate'}</span>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="bg-white border border-[#E8EAE5] rounded-lg p-2 w-44 h-16 flex items-center justify-center shrink-0">
                <img
                  src={signature.signatureDataUrl}
                  alt={`Signature de ${signature.signerName}`}
                  className="max-h-12 max-w-full object-contain"
                />
              </div>
              <div className="space-y-1 text-[11px] min-w-0">
                <p className="font-bold text-[#171916]">
                  {signature.signerName}
                  {signature.signerRole ? ` — ${signature.signerRole}` : ''}
                </p>
                <p className="text-[#525650]">{new Date(signature.signedAt).toUTCString()}</p>
                <p className="font-mono text-[9px] text-[#525650] break-all">SHA-256: {signature.documentHash}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#C8E5B4] bg-[#FAFAF8] p-3.5 flex items-center gap-2.5 text-[#525650]">
            <FileCheck2 className="w-4 h-4 text-[#276A3C] shrink-0" />
            <span className="text-[11px]">
              {isFr
                ? 'Zone de signature électronique : sera scellée automatiquement avec certificat SHA-256 dès validation par le client.'
                : 'Electronic signature block: sealed automatically with a SHA-256 certificate upon client approval.'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
