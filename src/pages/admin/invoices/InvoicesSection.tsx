import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  FileText,
  Download,
  Link2,
  Copy,
  CheckCircle2,
  Building2,
  Search,
  Trash2,
  RefreshCw,
  Edit3,
  FileCheck2,
  Clock,
  Wallet,
} from 'lucide-react';
import {
  formatMoney,
  statusBadgeMeta,
  type CrmLeadLite,
  type InvoiceIssuerProfile,
  type InvoiceRecord,
} from './types';
import { InvoiceEditorStudio } from './InvoiceEditorStudio';
import { IssuerProfilePanel } from './IssuerProfilePanel';

interface InvoicesSectionProps {
  leads: CrmLeadLite[];
}

interface InvoiceKpis {
  totalCount: number;
  draftCount: number;
  sentCount: number;
  signedCount: number;
  paidCount: number;
  totalAmountMad: number;
  paidAmountMad: number;
}

export const InvoicesSection: React.FC<InvoicesSectionProps> = ({ leads }) => {
  const [subView, setSubView] = useState<'list' | 'editor' | 'profile'>('list');
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [kpis, setKpis] = useState<InvoiceKpis | null>(null);
  const [profile, setProfile] = useState<InvoiceIssuerProfile | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [docTypeFilter, setDocTypeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (docTypeFilter !== 'ALL') params.set('docType', docTypeFilter);
      if (search.trim()) params.set('search', search.trim());

      const [invRes, profRes] = await Promise.all([
        fetch(`/api/v1/admin/invoices?${params.toString()}`, { credentials: 'include' }),
        fetch('/api/v1/admin/invoices/profile', { credentials: 'include' }),
      ]);
      if (invRes.ok) {
        const invJson = await invRes.json();
        setInvoices(invJson.data?.invoices || []);
        setKpis(invJson.data?.kpis || null);
      }
      if (profRes.ok) {
        const profJson = await profRes.json();
        setProfile(profJson.data || null);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, docTypeFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenNew = () => {
    setSelectedInvoice(null);
    setSubView('editor');
  };

  const handleEdit = (inv: InvoiceRecord) => {
    setSelectedInvoice(inv);
    setSubView('editor');
  };

  const handleDuplicate = async (inv: InvoiceRecord, targetDocType?: 'INVOICE' | 'QUOTE') => {
    const res = await fetch(`/api/v1/admin/invoices/${inv.id}/duplicate`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(targetDocType ? { targetDocType } : {}),
    });
    if (res.ok) {
      const json = await res.json();
      showToast(`Nouveau document créé : ${json.data.invoiceNumber}`);
      fetchData();
    }
  };

  const handleMarkPaid = async (inv: InvoiceRecord) => {
    const res = await fetch(`/api/v1/admin/invoices/${inv.id}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'PAID' }),
    });
    if (res.ok) {
      showToast(`${inv.invoiceNumber} marquée comme payée.`);
      fetchData();
    }
  };

  const handleDelete = async (inv: InvoiceRecord) => {
    const res = await fetch(`/api/v1/admin/invoices/${inv.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      showToast(`${inv.invoiceNumber} déplacée vers la corbeille.`);
      fetchData();
    }
  };

  const handleQuickSignLink = async (inv: InvoiceRecord) => {
    const res = await fetch(`/api/v1/admin/invoices/${inv.id}/sign-link`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresInDays: 14 }),
    });
    if (res.ok) {
      const json = await res.json();
      const url = `${window.location.origin}${json.data.signPath}`;
      await navigator.clipboard?.writeText(url).catch(() => undefined);
      showToast(`Lien de signature copié : ${url}`);
      fetchData();
    }
  };

  if (subView === 'editor') {
    return (
      <InvoiceEditorStudio
        invoice={selectedInvoice}
        profile={profile}
        leads={leads}
        onBack={() => {
          setSubView('list');
          fetchData();
        }}
        onSaved={(saved) => setSelectedInvoice(saved)}
      />
    );
  }

  return (
    <div className="space-y-6" data-testid="invoices-section">
      {/* Header & Sub-View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#171916] tracking-tight">
            Facturation, Devis & Signature en Ligne
          </h2>
          <p className="text-xs sm:text-sm text-[#525650] mt-0.5">
            Créez des factures et devis sur-mesure, exportez des PDF brandés et faites signer vos clients en ligne.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-[#E8EAE5] p-1">
            <button
              type="button"
              onClick={() => setSubView('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                subView === 'list' ? 'bg-[#171B19] text-white' : 'text-[#525650]'
              }`}
            >
              Documents ({kpis?.totalCount ?? invoices.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('profile')}
              data-testid="invoices-profile-tab"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                subView === 'profile' ? 'bg-[#171B19] text-white' : 'text-[#525650]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Profil Émetteur</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            data-testid="invoices-new-btn"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171B19] text-white text-xs font-bold hover:bg-[#276A3C] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#92CC64]" />
            <span>Nouvelle Facture / Devis</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-[#EBF6E4] border border-[#C8E5B4] text-[#276A3C] px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="break-all">{toast}</span>
        </div>
      )}

      {subView === 'profile' && profile ? (
        <IssuerProfilePanel profile={profile} onSaved={(p) => setProfile(p)} />
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-4">
              <div className="flex items-center justify-between text-[#525650] text-xs font-semibold mb-1.5">
                <span>Total Facturé (MAD)</span>
                <Wallet className="w-4 h-4 text-[#276A3C]" />
              </div>
              <p className="font-mono font-bold text-lg text-[#171916]">
                {formatMoney(kpis?.totalAmountMad || 0, 'MAD', 'fr')}
              </p>
              <p className="text-[11px] text-[#72776E] mt-0.5">{kpis?.totalCount || 0} document(s) actifs</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-4">
              <div className="flex items-center justify-between text-[#525650] text-xs font-semibold mb-1.5">
                <span>En Attente</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="font-mono font-bold text-lg text-[#171916]">
                {(kpis?.draftCount || 0) + (kpis?.sentCount || 0)}
              </p>
              <p className="text-[11px] text-[#72776E] mt-0.5">
                {kpis?.draftCount || 0} brouillon(s) · {kpis?.sentCount || 0} envoyé(s)
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-4">
              <div className="flex items-center justify-between text-[#525650] text-xs font-semibold mb-1.5">
                <span>Signées en Ligne</span>
                <FileCheck2 className="w-4 h-4 text-[#276A3C]" />
              </div>
              <p className="font-mono font-bold text-lg text-[#276A3C]">{kpis?.signedCount || 0}</p>
              <p className="text-[11px] text-[#72776E] mt-0.5">Certificat SHA-256 scellé</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E8EAE5] p-4">
              <div className="flex items-center justify-between text-[#525650] text-xs font-semibold mb-1.5">
                <span>Encaissées (MAD)</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="font-mono font-bold text-lg text-emerald-700">
                {formatMoney(kpis?.paidAmountMad || 0, 'MAD', 'fr')}
              </p>
              <p className="text-[11px] text-[#72776E] mt-0.5">{kpis?.paidCount || 0} réglée(s)</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-2xl border border-[#E8EAE5] p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#72776E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par numéro, client, société, email..."
                className="w-full rounded-xl border border-[#E8EAE5] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#276A3C]"
              />
            </div>
            <select
              value={docTypeFilter}
              onChange={(e) => setDocTypeFilter(e.target.value)}
              className="rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="ALL">Factures & Devis</option>
              <option value="INVOICE">Factures uniquement</option>
              <option value="QUOTE">Devis uniquement</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E8EAE5] px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="ALL">Tous statuts</option>
              <option value="DRAFT">Brouillon</option>
              <option value="SENT">Envoyée</option>
              <option value="SIGNED">Signée</option>
              <option value="PAID">Payée</option>
              <option value="OVERDUE">En retard</option>
            </select>
            <button
              type="button"
              onClick={fetchData}
              className="p-2 rounded-xl border border-[#E8EAE5] hover:bg-[#FAFAF8] text-[#525650] cursor-pointer"
              aria-label="Actualiser"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Invoices Table */}
          <div className="bg-white rounded-2xl border border-[#E8EAE5] overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#525650]">Chargement des factures...</div>
            ) : invoices.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <FileText className="w-10 h-10 text-[#C8E5B4] mx-auto" />
                <p className="font-display font-bold text-base text-[#171916]">Aucune facture ou devis pour le moment</p>
                <p className="text-xs text-[#525650] max-w-md mx-auto">
                  Créez votre première facture sur-mesure, importez un lead CRM et générez un lien de signature électronique sécurisé.
                </p>
                <button
                  type="button"
                  onClick={handleOpenNew}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171B19] text-white text-xs font-bold hover:bg-[#276A3C] cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#92CC64]" />
                  <span>Créer une facture</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF8] border-b border-[#E8EAE5] text-[10px] uppercase tracking-wider text-[#525650]">
                      <th className="py-3 px-4 font-bold">Numéro</th>
                      <th className="py-3 px-4 font-bold">Client</th>
                      <th className="py-3 px-4 font-bold">Date / Échéance</th>
                      <th className="py-3 px-4 font-bold text-right">Total TTC</th>
                      <th className="py-3 px-4 font-bold">Statut</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EAE5]">
                    {invoices.map((inv) => {
                      const badge = statusBadgeMeta(inv.status);
                      return (
                        <tr key={inv.id} data-testid={`invoice-row-${inv.invoiceNumber}`} className="hover:bg-[#FAFAF8]/70">
                          <td className="py-3.5 px-4">
                            <p className="font-mono font-bold text-[#171916]">{inv.invoiceNumber}</p>
                            <p className="text-[10px] text-[#72776E] uppercase">
                              {inv.docType === 'QUOTE' ? 'Devis' : 'Facture'} · {inv.language.toUpperCase()}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#171916]">{inv.clientCompany || inv.clientName}</p>
                            <p className="text-[11px] text-[#525650]">{inv.clientEmail}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-[#525650]">
                            <p>{inv.issueDate}</p>
                            <p className="text-[10px] text-[#72776E]">→ {inv.dueDate}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-[#171916] whitespace-nowrap">
                            {formatMoney(inv.totalTtc, inv.currency, inv.language)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEdit(inv)}
                                title="Ouvrir / Éditer"
                                className="p-1.5 rounded-lg border border-[#E8EAE5] hover:bg-white text-[#171916] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={`/api/v1/admin/invoices/${inv.id}/pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Télécharger PDF"
                                className="p-1.5 rounded-lg border border-[#E8EAE5] hover:bg-white text-[#276A3C]"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                              {!inv.signature && inv.status !== 'CANCELLED' && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickSignLink(inv)}
                                  title="Copier le lien de signature"
                                  className="p-1.5 rounded-lg border border-[#C8E5B4] bg-[#F4FAF0] hover:bg-[#EBF6E4] text-[#276A3C] cursor-pointer"
                                >
                                  <Link2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {inv.status !== 'PAID' && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkPaid(inv)}
                                  title="Marquer Payée"
                                  data-testid={`invoice-mark-paid-${inv.invoiceNumber}`}
                                  className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDuplicate(inv, inv.docType === 'QUOTE' ? 'INVOICE' : undefined)}
                                title={inv.docType === 'QUOTE' ? 'Convertir en Facture' : 'Dupliquer'}
                                className="p-1.5 rounded-lg border border-[#E8EAE5] hover:bg-white text-[#525650] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(inv)}
                                title="Supprimer"
                                className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
