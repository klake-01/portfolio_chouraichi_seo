/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard,
  Users, 
  Search, 
  Settings, 
  LogOut, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Lock, 
  Mail, 
  Shield, 
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Copy,
  Check,
  Phone,
  ArrowRight,
  Compass,
  Server,
  Database,
  Cpu,
  Menu,
  X,
  FileSearch,
  LineChart,
  ShieldCheck,
  Calendar,
  Layers,
  Sparkles,
  PanelLeftClose,
  PanelLeft,
  Trash2,
  RotateCcw,
  BookOpen,
  ChevronDown,
  LayoutGrid,
  FileText,
  KeyRound,
  CheckSquare,
  Network,
  Image as ImageIcon,
  Blocks,
  Activity,
  Flame,
  Filter,
  Route,
  Zap,
  Target,
  PlayCircle,
  SlidersHorizontal,
  BarChart3,
  Globe,
  Receipt
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { Button } from '../../components/ui/Button';
import { BulkActionToolbar } from './components/BulkActionToolbar';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import type { CmsTabId } from './cms/types';
// Tab views are code-split: only the open tab's code is downloaded (the dashboard chunk was ~790 kB).
const ContentOverviewView = React.lazy(() => import('./cms/ContentOverviewView').then((m) => ({ default: m.ContentOverviewView })));
const ArticlesLibraryView = React.lazy(() => import('./cms/ArticlesLibraryView').then((m) => ({ default: m.ArticlesLibraryView })));
const MediaLibraryView = React.lazy(() => import('./cms/MediaLibraryView').then((m) => ({ default: m.MediaLibraryView })));
const KeywordResearchView = React.lazy(() => import('./cms/KeywordResearchView').then((m) => ({ default: m.KeywordResearchView })));
const GscSearchConsoleView = React.lazy(() => import('./cms/GscSearchConsoleView').then((m) => ({ default: m.GscSearchConsoleView })));
const SeoAuditsView = React.lazy(() => import('./cms/SeoAuditsView').then((m) => ({ default: m.SeoAuditsView })));
const InternalLinkingView = React.lazy(() => import('./cms/InternalLinkingView').then((m) => ({ default: m.InternalLinkingView })));
const ContentTemplatesView = React.lazy(() => import('./cms/ContentTemplatesView').then((m) => ({ default: m.ContentTemplatesView })));
const AdminSettingsPage = React.lazy(() => import('./settings/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const InvoicesSection = React.lazy(() => import('./invoices/InvoicesSection').then((m) => ({ default: m.InvoicesSection })));
import { BehaviorSection, BEHAVIOR_VIEWS, type BehaviorView } from './behavior/BehaviorSection';

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

interface JourneyStep {
  path: string;
  timestamp: number;
}

interface ClientLead {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  websiteUrl?: string | null;
  company?: string | null;
  serviceInterest: string;
  goals?: string | null;
  message: string;
  sourcePage?: string | null;
  referrer?: string | null;
  landingPage?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  userJourney?: JourneyStep[] | null;
  status: 'NEW' | 'QUALIFIED' | 'CONTACTED' | 'CLOSED_WON' | 'CLOSED_LOST';
  deletedAt?: string | null;
  createdAt: string;
}

interface AuditInquiry {
  id: string;
  targetUrl: string;
  prospectEmail?: string | null;
  notes?: string | null;
  sourcePage?: string | null;
  referrer?: string | null;
  auditScores?: {
    mobileReady?: boolean;
    structuredDataDetected?: boolean;
    simulatedLcp?: string;
    simulatedCls?: string;
  } | null;
  status: 'PENDING' | 'ANALYZED' | 'DELIVERED';
  deletedAt?: string | null;
  createdAt: string;
}

interface AnalyticsSummary {
  totalPageViews: number;
  totalLeads: number;
  totalAudits: number;
  totalConsents: number;
}

export const AdminDashboardPage: React.FC<{
  onNavigate?: (path: string) => void;
}> = ({ onNavigate }) => {
  // Auth state
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);

  // Login form state
  const [loginEmail, setLoginEmail] = useState<string>('admin@yassinechouraichi.com');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Layout & Sidebar Navigation state
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'leads'
    | 'audits'
    | 'invoices'
    | 'settings'
    | CmsTabId
    | `behavior-${BehaviorView}`
  >(() => {
    if (typeof window === 'undefined') return 'overview';
    const raw = new URLSearchParams(window.location.search).get('cmsTab');
    // Former "Analytique & Attribution" tab now lives in Analytics & Behavior.
    const param = raw === 'analytics' ? 'behavior-overview' : raw === 'behavior-settings' ? 'settings' : raw;
    if (raw === 'behavior-settings') window.history.replaceState(null, '', `${window.location.pathname}?cmsTab=settings#settings-analytics`);
    const allowed: string[] = [
      'overview',
      'leads',
      'audits',
      'invoices',
      'settings',
      ...BEHAVIOR_VIEWS.map((v) => `behavior-${v.id}`),
      'cms-overview',
      'cms-articles',
      'cms-keywords',
      'cms-gsc',
      'cms-seo-audits',
      'cms-internal-links',
      'cms-media',
      'cms-templates'
    ];
    return param && allowed.includes(param) ? (param as any) : 'overview';
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isCmsMenuExpanded, setIsCmsMenuExpanded] = useState<boolean>(true);
  const [isBehaviorMenuExpanded, setIsBehaviorMenuExpanded] = useState<boolean>(true);
  const [openNewArticleModalOnMount, setOpenNewArticleModalOnMount] = useState<boolean>(false);
  const [newArticleSource, setNewArticleSource] = useState<'blank' | 'json'>('blank');
  const [cmsArticlesCount, setCmsArticlesCount] = useState<number>(0);
  const [isEditingArticle, setIsEditingArticle] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(new URLSearchParams(window.location.search).get('editorId'));
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('cmsTab', activeTab);
    if (activeTab !== 'cms-articles') {
      url.searchParams.delete('editorId');
      // Leaving the articles tab unmounts the editor without notifying us: drop the full-frame state.
      setIsEditingArticle(false);
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeTab]);

  // The full-frame editor layout only ever applies to the articles tab.
  const isEditorFrame = isEditingArticle && activeTab === 'cms-articles';

  // Data state
  const [leads, setLeads] = useState<ClientLead[]>([]);
  const [audits, setAudits] = useState<AuditInquiry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    totalPageViews: 0,
    totalLeads: 0,
    totalAudits: 0,
    totalConsents: 0
  });
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [selectedLead, setSelectedLead] = useState<ClientLead | null>(null);
  const [selectedAudit, setSelectedAudit] = useState<AuditInquiry | null>(null);

  // Filters & Search for Leads + Trash/Selection state
  const [leadSearchQuery, setLeadSearchQuery] = useState<string>('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('ALL');
  const [leadServiceFilter, setLeadServiceFilter] = useState<string>('ALL');
  const [leadViewMode, setLeadViewMode] = useState<'ACTIVE' | 'TRASH'>('ACTIVE');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);

  // Filters for Audits + Trash/Selection state
  const [auditSearchQuery, setAuditSearchQuery] = useState<string>('');
  const [auditStatusFilter, setAuditStatusFilter] = useState<string>('ALL');
  const [auditViewMode, setAuditViewMode] = useState<'ACTIVE' | 'TRASH'>('ACTIVE');
  const [selectedAuditIds, setSelectedAuditIds] = useState<string[]>([]);

  // Confirmation dialog & Undo Toast state for soft-delete / purge
  const [isMutatingRecords, setIsMutatingRecords] = useState<boolean>(false);
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    entity: 'leads' | 'audits';
    mode: 'SOFT_DELETE' | 'PERMANENT_PURGE';
    ids: string[];
    targetName?: string;
  } | null>(null);
  const [undoToast, setUndoToast] = useState<{
    entity: 'leads' | 'audits';
    ids: string[];
    message: string;
  } | null>(null);

  // Clipboard copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Settings password form
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState<boolean>(false);

  // Server health telemetry state
  const [serverLatency, setServerLatency] = useState<number>(14);

  // Chart hover interaction
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{ date: string; count: number; x: number; y: number } | null>(null);

  // 1. Check existing session on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Auto-refresh when dashboard tab gains window focus or every 30s
  useEffect(() => {
    if (!currentUser) return;
    const onFocus = () => {
      loadDashboardData();
    };
    window.addEventListener('focus', onFocus);
    const interval = setInterval(loadDashboardData, 30000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, [currentUser]);

  const checkAuth = async () => {
    setIsCheckingAuth(true);
    try {
      const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data?.user) {
          setCurrentUser(data.data.user);
          loadDashboardData();
        }
      }
    } catch {
      // Offline or unauthenticated
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const loadDashboardData = async () => {
    setIsLoadingData(true);
    const start = performance.now();
    try {
      const [leadsRes, auditsRes, analyticsRes, cmsRes] = await Promise.all([
        fetch('/api/v1/admin/leads', { credentials: 'include' }),
        fetch('/api/v1/admin/audits', { credentials: 'include' }),
        fetch('/api/v1/admin/analytics', { credentials: 'include' }),
        fetch('/api/v1/admin/cms/overview', { credentials: 'include' })
      ]);

      setServerLatency(Math.round(performance.now() - start));

      if (leadsRes.ok) {
        const lData = await leadsRes.json();
        if (lData.success) setLeads(lData.data || []);
      }
      if (auditsRes.ok) {
        const aData = await auditsRes.json();
        if (aData.success) setAudits(aData.data || []);
      }
      if (analyticsRes.ok) {
        const anData = await analyticsRes.json();
        if (anData.success) setAnalytics(anData.data);
      }
      if (cmsRes.ok) {
        const cData = await cmsRes.json();
        if (cData.success && typeof cData.data?.metrics?.totalArticles === 'number') {
          setCmsArticlesCount(cData.data.metrics.totalArticles);
        }
      }
    } catch {
      loadMockFallback();
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadMockFallback = () => {
    const now = Date.now();
    setLeads([
      {
        id: '1',
        fullName: 'Omar Bennani',
        email: 'omar@maroc-tech.ma',
        phone: '+212 6 61 22 33 44',
        websiteUrl: 'https://maroc-tech.ma',
        company: 'Maroc Tech Solutions',
        serviceInterest: 'Stratégie SEO et Croissance Organique',
        goals: 'Visibilité Google et Trafic Qualifié',
        message: 'Bonjour Yassine, nous refondons notre portail B2B et souhaitons auditer notre structure technique avant la mise en ligne.',
        sourcePage: '/seo/',
        referrer: 'Google Organic',
        landingPage: '/seo/',
        userJourney: [
          { path: '/', timestamp: now - 300000 },
          { path: '/seo/', timestamp: now - 120000 },
          { path: '/book-a-call/', timestamp: now }
        ],
        status: 'NEW',
        createdAt: new Date(now - 3600000 * 2).toISOString()
      },
      {
        id: '2',
        fullName: 'Claire Dupont',
        email: 'claire@luxury-marrakech.com',
        phone: '+33 6 12 34 56 78',
        websiteUrl: 'https://luxury-marrakech.com',
        company: 'Luxury Riad Marrakech',
        serviceInterest: 'Développement Web & E-Commerce',
        goals: 'Génération de Devis et Ventes Directes CMI',
        message: 'Nous souhaitons moderniser notre boutique en ligne avec paiement sécurisé et SEO e-commerce natif.',
        sourcePage: '/web-development/creation-site-ecommerce/',
        referrer: 'LinkedIn',
        landingPage: '/web-development/',
        userJourney: [
          { path: '/web-development/', timestamp: now - 400000 },
          { path: '/web-development/creation-site-ecommerce/', timestamp: now - 200000 },
          { path: '/book-a-call/', timestamp: now }
        ],
        status: 'CONTACTED',
        createdAt: new Date(now - 86400000).toISOString()
      }
    ]);

    setAudits([
      {
        id: 'a1',
        targetUrl: 'https://ecom-casablanca.ma',
        prospectEmail: 'contact@ecom-casablanca.ma',
        sourcePage: '/seo/audit-seo/',
        referrer: 'Google Organic',
        notes: 'Baisse de trafic suite à une mise à jour Google',
        auditScores: {
          mobileReady: true,
          structuredDataDetected: true,
          simulatedLcp: '1.4s',
          simulatedCls: '0.00'
        },
        status: 'PENDING',
        createdAt: new Date().toISOString()
      }
    ]);

    setAnalytics({
      totalPageViews: 1420,
      totalLeads: 24,
      totalAudits: 9,
      totalConsents: 856
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        credentials: 'include'
      });

      // 502/503/504 come from the proxy (nginx or Cloudflare) when the API container is down:
      // their body is not JSON, so say what happened instead of a parse error.
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        setLoginError(`Le serveur API ne répond pas (HTTP ${res.status}). Réessayez dans une minute ; si cela persiste, vérifiez le service backend dans DeployOS.`);
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setCurrentUser(data.data.user);
        loadDashboardData();
      } else {
        setLoginError(data?.error?.message || 'Identifiants invalides ou limite de tentatives dépassée.');
      }
    } catch {
      setLoginError('Impossible de joindre le serveur API. Vérifiez votre connexion, puis réessayez.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore network errors on logout
    }
    setCurrentUser(null);
  };

  const handleUpdateLeadStatus = async (leadId: string, newStatus: ClientLead['status']) => {
    try {
      await fetch(`/api/v1/admin/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      });
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
      if (selectedLead?.id === leadId) {
        setSelectedLead((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
    }
  };

  const handleUpdateAuditStatus = async (auditId: string, newStatus: AuditInquiry['status']) => {
    try {
      await fetch(`/api/v1/admin/audits/${auditId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include'
      });
      setAudits((prev) =>
        prev.map((a) => (a.id === auditId ? { ...a, status: newStatus } : a))
      );
      if (selectedAudit?.id === auditId) {
        setSelectedAudit((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch {
      setAudits((prev) =>
        prev.map((a) => (a.id === auditId ? { ...a, status: newStatus } : a))
      );
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Le nouveau mot de passe doit comporter au moins 8 caractères.' });
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await fetch('/api/v1/auth/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
        credentials: 'include'
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordMsg({ type: 'success', text: 'Mot de passe mis à jour avec succès.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMsg({ type: 'error', text: data?.error?.message || 'Erreur lors de la mise à jour.' });
      }
    } catch {
      setPasswordMsg({ type: 'error', text: 'Impossible de joindre le serveur API.' });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const executeRecordMutation = async (
    entity: 'leads' | 'audits',
    action: 'SOFT_DELETE' | 'RESTORE' | 'PERMANENT_PURGE',
    ids: string[]
  ) => {
    if (ids.length === 0) return;
    setIsMutatingRecords(true);
    const nowIso = new Date().toISOString();

    try {
      let res: Response;
      if (action === 'SOFT_DELETE') {
        res =
          ids.length === 1
            ? await fetch(`/api/v1/admin/${entity}/${ids[0]}`, {
                method: 'DELETE',
                credentials: 'include'
              })
            : await fetch(`/api/v1/admin/${entity}/bulk-trash`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
                credentials: 'include'
              });
      } else if (action === 'RESTORE') {
        res = await fetch(`/api/v1/admin/${entity}/restore`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
          credentials: 'include'
        });
      } else {
        res =
          ids.length === 1
            ? await fetch(`/api/v1/admin/${entity}/${ids[0]}/purge`, {
                method: 'DELETE',
                credentials: 'include'
              })
            : await fetch(`/api/v1/admin/${entity}/bulk-purge`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
                credentials: 'include'
              });
      }

      if (!res.ok) return;

      const idSet = new Set(ids);
      if (entity === 'leads') {
        setLeads((prev) =>
          action === 'PERMANENT_PURGE'
            ? prev.filter((item) => !idSet.has(item.id))
            : prev.map((item) =>
                idSet.has(item.id)
                  ? { ...item, deletedAt: action === 'SOFT_DELETE' ? nowIso : null }
                  : item
              )
        );
        setSelectedLeadIds((prev) => prev.filter((id) => !idSet.has(id)));
        if (selectedLead && idSet.has(selectedLead.id)) setSelectedLead(null);
      } else {
        setAudits((prev) =>
          action === 'PERMANENT_PURGE'
            ? prev.filter((item) => !idSet.has(item.id))
            : prev.map((item) =>
                idSet.has(item.id)
                  ? { ...item, deletedAt: action === 'SOFT_DELETE' ? nowIso : null }
                  : item
              )
        );
        setSelectedAuditIds((prev) => prev.filter((id) => !idSet.has(id)));
        if (selectedAudit && idSet.has(selectedAudit.id)) setSelectedAudit(null);
      }

      if (action === 'SOFT_DELETE') {
        setUndoToast({
          entity,
          ids,
          message: `${ids.length} ${entity === 'leads' ? 'prospect(s)' : 'audit(s)'} déplacé(s) vers la corbeille`
        });
      } else if (action === 'RESTORE') {
        setUndoToast(null);
      }
    } finally {
      setIsMutatingRecords(false);
    }
  };

  // Segregated Active vs Soft-Deleted Collections
  const activeLeads = useMemo(() => leads.filter((l) => !l.deletedAt), [leads]);
  const trashedLeads = useMemo(() => leads.filter((l) => Boolean(l.deletedAt)), [leads]);
  const activeAudits = useMemo(() => audits.filter((a) => !a.deletedAt), [audits]);
  const trashedAudits = useMemo(() => audits.filter((a) => Boolean(a.deletedAt)), [audits]);

  // Filtered Leads (scoped to ACTIVE or TRASH tab)
  const filteredLeads = useMemo(() => {
    const basePool = leadViewMode === 'TRASH' ? trashedLeads : activeLeads;
    return basePool.filter((lead) => {
      const matchesSearch =
        !leadSearchQuery ||
        lead.fullName.toLowerCase().includes(leadSearchQuery.toLowerCase()) ||
        lead.email.toLowerCase().includes(leadSearchQuery.toLowerCase()) ||
        (lead.company && lead.company.toLowerCase().includes(leadSearchQuery.toLowerCase())) ||
        (lead.sourcePage && lead.sourcePage.toLowerCase().includes(leadSearchQuery.toLowerCase())) ||
        lead.message.toLowerCase().includes(leadSearchQuery.toLowerCase());

      const matchesStatus = leadStatusFilter === 'ALL' || lead.status === leadStatusFilter;
      const matchesService =
        leadServiceFilter === 'ALL' ||
        lead.serviceInterest.toLowerCase().includes(leadServiceFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesService;
    });
  }, [activeLeads, trashedLeads, leadViewMode, leadSearchQuery, leadStatusFilter, leadServiceFilter]);

  // Filtered Audits (scoped to ACTIVE or TRASH tab)
  const filteredAudits = useMemo(() => {
    const basePool = auditViewMode === 'TRASH' ? trashedAudits : activeAudits;
    return basePool.filter((a) => {
      const matchesStatus = auditStatusFilter === 'ALL' || a.status === auditStatusFilter;
      const matchesSearch =
        !auditSearchQuery ||
        a.targetUrl.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
        (a.prospectEmail && a.prospectEmail.toLowerCase().includes(auditSearchQuery.toLowerCase()));
      return matchesStatus && matchesSearch;
    });
  }, [activeAudits, trashedAudits, auditViewMode, auditStatusFilter, auditSearchQuery]);

  // Top Conversion Pages breakdown (Active Leads)
  const conversionPagesSummary = useMemo(() => {
    const pageCounts: Record<string, number> = {};
    activeLeads.forEach((l) => {
      const p = l.sourcePage || '/';
      pageCounts[p] = (pageCounts[p] || 0) + 1;
    });

    return Object.entries(pageCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count);
  }, [activeLeads]);

  // 14-Day Acquisition Trend Chart Data Generator (Active Leads)
  const acquisitionTimeline = useMemo(() => {
    const days: { date: string; label: string; count: number }[] = [];
    const now = new Date();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

      const count = activeLeads.filter((l) => {
        const leadDate = new Date(l.createdAt).toISOString().split('T')[0];
        return leadDate === dateStr;
      }).length;

      days.push({ date: dateStr, label, count });
    }

    return days;
  }, [activeLeads]);

  // SVG Chart Geometry
  const chartGeometry = useMemo(() => {
    const width = 600;
    const height = 180;
    const paddingX = 40;
    const paddingY = 25;

    const maxCount = Math.max(...acquisitionTimeline.map((d) => d.count), 4);
    const usableWidth = width - paddingX * 2;
    const usableHeight = height - paddingY * 2;

    const points = acquisitionTimeline.map((item, index) => {
      const x = paddingX + (index / (acquisitionTimeline.length - 1)) * usableWidth;
      const y = height - paddingY - (item.count / maxCount) * usableHeight;
      return { x, y, ...item };
    });

    // Create smooth bezier path
    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const mx = (curr.x + next.x) / 2;
      pathD += ` C ${mx} ${curr.y}, ${mx} ${next.y}, ${next.x} ${next.y}`;
    }

    const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

    return { width, height, paddingX, paddingY, maxCount, points, pathD, areaD };
  }, [acquisitionTimeline]);

  // Attribution Channel Shares (Active Leads)
  const channelShare = useMemo(() => {
    const channels: Record<string, number> = {
      'Google Organic': 0,
      'Direct': 0,
      'LinkedIn': 0,
      'Autres / Campagnes': 0
    };

    activeLeads.forEach((l) => {
      const ref = (l.referrer || '').toLowerCase();
      if (ref.includes('google')) channels['Google Organic']++;
      else if (ref.includes('direct') || !ref) channels['Direct']++;
      else if (ref.includes('linkedin')) channels['LinkedIn']++;
      else channels['Autres / Campagnes']++;
    });

    const total = activeLeads.length || 1;
    return Object.entries(channels).map(([name, count]) => ({
      name,
      count,
      percent: Math.round((count / total) * 100)
    }));
  }, [activeLeads]);

  // Loading Screen
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#171916] border-t-transparent animate-spin" />
          <span className="text-xs font-semibold text-[#525650] font-mono uppercase tracking-wider">
            Vérification de session sécurisée...
          </span>
        </div>
      </div>
    );
  }

  // Unauthenticated Login View
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8EAE5] shadow-[0_16px_40px_rgba(23,25,22,0.06)] p-8 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#92CC64] to-transparent opacity-80" />

          <div className="flex items-center gap-3 mb-6">
            <BrandLogo size={36} showWordmark={true} />
          </div>

          <div className="mb-6">
            <h1 className="text-lg font-bold text-[#171916] font-display">
              Espace Administrateur
            </h1>
            <p className="text-xs text-[#525650]">
              Console de pilotage stratégique & gestion des prospects
            </p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#171916] mb-1">
                Adresse Email Administrateur
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#60655C] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:ring-1 focus:ring-[#171916] focus:outline-hidden"
                  placeholder="admin@yassinechouraichi.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171916] mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#60655C] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-[#FAFAF8] border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:ring-1 focus:ring-[#171916] focus:outline-hidden"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isLoggingIn}
                icon={<Lock className="w-4 h-4" />}
              >
                Authentification Sécurisée
              </Button>
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/')}
                className="text-xs text-[#525650] hover:text-[#171916] transition-colors"
              >
                Retour au site public
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Navigation Links definition with clean standard Lucide icons
  const primaryNavItems = [
    { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: 'leads', label: 'Prospects', icon: Users, badge: activeLeads.length },
    { id: 'audits', label: 'Audits Express', icon: FileSearch, badge: activeAudits.length },
    { id: 'invoices', label: 'Facturation & Devis', icon: Receipt }
  ];

  const BEHAVIOR_ICONS: Record<BehaviorView, typeof LineChart> = {
    overview: BarChart3,
    pages: LineChart,
    sessions: PlayCircle,
    heatmaps: Flame,
    funnels: Filter,
    journeys: Route,
    events: Zap,
    conversions: Target
  };
  const behaviorSubNavItems = BEHAVIOR_VIEWS.map((v) => ({ id: `behavior-${v.id}` as const, label: v.label, icon: BEHAVIOR_ICONS[v.id] }));

  const cmsSubNavItems: Array<{
    id: CmsTabId;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
    phaseTag?: string;
  }> = [
    { id: 'cms-overview', label: "Vue d'ensemble Contenu", icon: LayoutGrid },
    { id: 'cms-articles', label: 'Articles', icon: FileText, badge: cmsArticlesCount },
    { id: 'cms-keywords', label: 'Mots-clés & Clusters', icon: KeyRound },
    { id: 'cms-gsc', label: 'Search Console', icon: Globe },
    { id: 'cms-seo-audits', label: 'Audits SEO', icon: CheckSquare },
    { id: 'cms-internal-links', label: 'Maillage Interne', icon: Network },
    { id: 'cms-media', label: 'Médiathèque', icon: ImageIcon },
    { id: 'cms-templates', label: 'Templates & Redirections', icon: Blocks }
  ];

  const bottomNavItems = [
    { id: 'settings', label: 'Paramètres & Sécurité', icon: ShieldCheck }
  ];

  const navItems = [...primaryNavItems, ...cmsSubNavItems, ...behaviorSubNavItems, ...bottomNavItems];

  // Authenticated Admin Dashboard with Sleek Sidebar Navigation Layout
  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#FAFAF8] text-[#171916] font-sans">
      {/* ========================================================================= */}
      {/* 1. DESKTOP & MOBILE SIDEBAR NAVIGATION ("sidebase") */}
      {/* ========================================================================= */}
      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 z-50 h-full bg-white border-r border-[#E8EAE5] flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shrink-0 ${
          isMobileSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        } ${isSidebarCollapsed ? 'lg:w-0 lg:overflow-hidden lg:border-r-0' : 'lg:w-72'}`}
      >
        {/* Sidebar Header with Official Brand Logo */}
        <div className="flex-1 flex flex-col overflow-y-auto min-h-0">
          <div className="p-6 border-b border-[#E8EAE5]/80 flex items-center justify-between shrink-0">
            <a
              href="/my-admin-portfolio-dashboard"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('overview');
                setIsMobileSidebarOpen(false);
              }}
              className="group flex items-center gap-3"
            >
              <BrandLogo size={34} showWordmark={true} />
            </a>

            <button type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#60655C] hover:text-[#171916] hover:bg-[#FAFAF8]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1 overflow-y-auto">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button type="button"
                  key={item.id}
                  data-testid={`nav-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id as typeof activeTab);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#EBF6E4] text-[#276A3C] shadow-xs'
                      : 'text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#276A3C]' : 'text-[#60655C]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-[#276A3C] text-white'
                          : 'bg-[#F1F2EE] text-[#525650]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Expandable CMS Workspace Section */}
            <div className="pt-3 mt-3 border-t border-[#E8EAE5]">
              <button
                type="button"
                data-testid="nav-group-articles-content"
                aria-expanded={isCmsMenuExpanded}
                onClick={() => setIsCmsMenuExpanded((prev) => !prev)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>ARTICLES &amp; CONTENU</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#60655C] transition-transform duration-200 ${
                    isCmsMenuExpanded ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>

              {isCmsMenuExpanded && (
                <div className="mt-1 space-y-1 pl-2">
                  {cmsSubNavItems.map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive = activeTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        data-testid={`nav-${sub.id}`}
                        onClick={() => {
                          setActiveTab(sub.id);
                          setIsMobileSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isSubActive
                            ? 'bg-[#EBF6E4] text-[#276A3C] shadow-xs'
                            : 'text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SubIcon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSubActive ? 'text-[#276A3C]' : 'text-[#60655C]'
                            }`}
                          />
                          <span className="truncate">{sub.label}</span>
                        </div>
                        {typeof sub.badge === 'number' && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums shrink-0 ${
                              isSubActive
                                ? 'bg-[#276A3C] text-white'
                                : 'bg-[#F1F2EE] text-[#525650]'
                            }`}
                          >
                            {sub.badge}
                          </span>
                        )}
                        {sub.phaseTag && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-[#FAFAF8] border border-[#E8EAE5] text-[#60655C] shrink-0">
                            {sub.phaseTag}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Analytics & Behavior */}
            <div className="pt-3 mt-3 border-t border-[#E8EAE5]">
              <button
                type="button"
                data-testid="nav-group-behavior"
                aria-expanded={isBehaviorMenuExpanded}
                onClick={() => setIsBehaviorMenuExpanded((prev) => !prev)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Activity className="w-3.5 h-3.5 text-[#276A3C]" />
                  <span>ANALYTICS &amp; BEHAVIOR</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-[#60655C] transition-transform duration-200 ${isBehaviorMenuExpanded ? 'rotate-0' : '-rotate-90'}`} />
              </button>
              {isBehaviorMenuExpanded && (
                <div className="mt-1 space-y-1 pl-2">
                  {behaviorSubNavItems.map((sub) => {
                    const SubIcon = sub.icon;
                    const isSubActive = activeTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        data-testid={`nav-${sub.id}`}
                        onClick={() => {
                          setActiveTab(sub.id);
                          setIsMobileSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isSubActive ? 'bg-[#EBF6E4] text-[#276A3C] shadow-xs' : 'text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8]'
                        }`}
                      >
                        <SubIcon className={`w-3.5 h-3.5 shrink-0 ${isSubActive ? 'text-[#276A3C]' : 'text-[#60655C]'}`} />
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#E8EAE5]">
              {bottomNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button type="button"
                    key={item.id}
                    data-testid={`nav-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id as typeof activeTab);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#EBF6E4] text-[#276A3C] shadow-xs'
                        : 'text-[#525650] hover:text-[#171916] hover:bg-[#FAFAF8]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#276A3C]' : 'text-[#60655C]'}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Sidebar Footer with Admin Profile & Actions */}
        <div className="shrink-0 p-4 border-t border-[#E8EAE5]/80 bg-[#FAFAF8]/50 space-y-3">
          <div className="p-3 bg-white rounded-2xl border border-[#E8EAE5] shadow-xs">
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-center shrink-0">
                <BrandLogo size={24} showWordmark={false} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="font-bold text-xs text-[#171916] truncate block">
                  {currentUser.fullName}
                </span>
                <span className="text-[10px] text-[#60655C] truncate block font-mono">
                  {currentUser.email}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E8EAE5]/60 text-[10px] font-mono text-[#525650]">
              <span>Rôle : Administrateur</span>
              <span className="text-[#276A3C] font-semibold">Actif</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#E8EAE5] bg-white text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916] transition-colors"
            >
              <span>Site Public</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white border border-[#E8EAE5] text-[#171916] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-red-500" />
              <span>Quitter</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE */}
      {/* ========================================================================= */}
      <div className={`flex-1 h-full flex flex-col min-w-0 ${isEditorFrame ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        {/* Top Header Bar of Workspace - hidden when in full-frame editor */}
        {!isEditorFrame && (
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8EAE5] px-4 sm:px-8 py-3.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Drawer Trigger */}
              <button type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-[#E8EAE5] text-[#171916] hover:bg-[#FAFAF8]"
                aria-label="Ouvrir le menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Desktop Sidebar Toggle Button */}
              <button type="button"
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                title={isSidebarCollapsed ? "Afficher le menu latéral" : "Masquer le menu latéral"}
                className="hidden lg:inline-flex items-center justify-center p-2 rounded-xl border border-[#E8EAE5] bg-white text-[#171916] hover:bg-[#FAFAF8] shadow-xs cursor-pointer transition-colors"
                aria-label={isSidebarCollapsed ? "Afficher le menu" : "Masquer le menu"}
              >
                {isSidebarCollapsed ? (
                  <PanelLeft className="w-4 h-4 text-[#276A3C]" />
                ) : (
                  <PanelLeftClose className="w-4 h-4 text-[#525650]" />
                )}
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#60655C] font-mono uppercase tracking-wider">
                    Console de Pilotage
                  </span>
                  <span className="text-xs text-[#60655C]">/</span>
                  <span className="text-xs font-bold text-[#171916]">
                    {navItems.find((n) => n.id === activeTab)?.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs font-mono text-[#525650]">
                <Calendar className="w-3.5 h-3.5 text-[#276A3C]" />
                <span>{new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </div>

              <button type="button"
                onClick={loadDashboardData}
                title="Rafraîchir les données"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#E8EAE5] bg-white text-[#171916] hover:bg-[#FAFAF8] shadow-xs transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin text-[#276A3C]' : ''}`} />
                <span className="hidden sm:inline">Actualiser</span>
              </button>
            </div>
          </header>
        )}

        {/* Content Canvas */}
        <main
          className={
            isEditorFrame
              ? 'flex-1 w-full h-full min-w-0 overflow-hidden p-0'
              : String(activeTab).startsWith('cms-')
              ? 'flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8'
              : 'flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full'
          }
        >
          {/* ========================================================================= */}
          {/* TAB 1: VUE D'ENSEMBLE (OVERVIEW WITH BESPOKE SVG CHARTS) */}
          {/* ========================================================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* 4 Luxury Bento Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]/60 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#60655C] font-medium font-mono uppercase tracking-wider">Demandes Reçues</span>
                    <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] text-[#276A3C] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#171916] font-display tabular-nums">
                      {activeLeads.length}
                    </span>
                    <span className="text-[11px] font-semibold text-[#276A3C] bg-[#EBF6E4] px-2 py-0.5 rounded-full">
                      {activeLeads.filter(l => l.status === 'NEW').length} nouveaux
                    </span>
                  </div>
                  <span className="text-[11px] text-[#525650] mt-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#276A3C]" />
                    Prêtes à être contactées
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]/60 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#60655C] font-medium font-mono uppercase tracking-wider">Diagnostics SEO</span>
                    <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] text-[#276A3C] flex items-center justify-center">
                      <FileSearch className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#171916] font-display tabular-nums">
                      {activeAudits.length}
                    </span>
                    <span className="text-[11px] font-semibold text-[#525650] bg-[#F1F2EE] px-2 py-0.5 rounded-full">
                      {activeAudits.filter(a => a.status === 'PENDING').length} en attente
                    </span>
                  </div>
                  <span className="text-[11px] text-[#525650] mt-2 block">
                    Via QuickAuditModal express
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]/60 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#60655C] font-medium font-mono uppercase tracking-wider">Pages Vues Télémesurées</span>
                    <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] text-[#276A3C] flex items-center justify-center">
                      <LineChart className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#171916] font-display tabular-nums">
                      {analytics.totalPageViews}
                    </span>
                    <span className="text-[11px] font-semibold text-[#276A3C] bg-[#EBF6E4] px-2 py-0.5 rounded-full">
                      Actif
                    </span>
                  </div>
                  <span className="text-[11px] text-[#276A3C] mt-2 font-medium flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    Respect 100% CNDP & RGPD
                  </span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-[#E8EAE5] shadow-xs hover:border-[#92CC64]/60 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#60655C] font-medium font-mono uppercase tracking-wider">Consentements Enregistrés</span>
                    <div className="w-8 h-8 rounded-xl bg-[#EBF6E4] text-[#276A3C] flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#171916] font-display tabular-nums">
                      {analytics.totalConsents}
                    </span>
                    <span className="text-[11px] font-semibold text-[#525650] bg-[#F1F2EE] px-2 py-0.5 rounded-full">
                      Mode v2
                    </span>
                  </div>
                  <span className="text-[11px] text-[#525650] mt-2 block">
                    Google Consent Mode v2 conforme
                  </span>
                </div>
              </div>

              {/* Bespoke SVG Data Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 1. Inbound Leads Timeline Chart (8 cols) */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8EAE5] p-6 shadow-xs relative">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="w-4 h-4 text-[#276A3C]" />
                        <h3 className="font-bold text-sm text-[#171916] font-display">
                          Tendance d'Acquisition des Leads (14 Derniers Jours)
                        </h3>
                      </div>
                      <p className="text-xs text-[#60655C]">
                        Volume quotidien de prospects qualifiés soumis sur le portfolio
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#276A3C]" />
                      <span className="text-xs font-mono text-[#525650]">Leads Entrants</span>
                    </div>
                  </div>

                  {/* SVG Line / Area Graph */}
                  <div className="w-full relative overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                      className="w-full h-48 overflow-visible select-none"
                    >
                      <defs>
                        <linearGradient id="leadAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#92CC64" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#92CC64" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid Guidelines */}
                      {[0, 0.5, 1].map((ratio) => {
                        const y = chartGeometry.height - chartGeometry.paddingY - ratio * (chartGeometry.height - chartGeometry.paddingY * 2);
                        const val = Math.round(ratio * chartGeometry.maxCount);
                        return (
                          <g key={ratio}>
                            <line
                              x1={chartGeometry.paddingX}
                              y1={y}
                              x2={chartGeometry.width - chartGeometry.paddingX}
                              y2={y}
                              stroke="#E8EAE5"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={chartGeometry.paddingX - 10}
                              y={y + 3}
                              textAnchor="end"
                              className="text-[10px] fill-[#72776E] font-mono"
                            >
                              {val}
                            </text>
                          </g>
                        );
                      })}

                      {/* Area Fill */}
                      <path d={chartGeometry.areaD} fill="url(#leadAreaGrad)" />

                      {/* Smooth Curve Line */}
                      <path
                        d={chartGeometry.pathD}
                        fill="none"
                        stroke="#276A3C"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Data Points */}
                      {chartGeometry.points.map((pt, idx) => (
                        <g key={idx}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredDataPoint?.date === pt.date ? '5' : '3.5'}
                            fill="#FFFFFF"
                            stroke="#276A3C"
                            strokeWidth="2"
                            className="cursor-pointer transition-all hover:scale-125"
                            onMouseEnter={() => setHoveredDataPoint({ date: pt.label, count: pt.count, x: pt.x, y: pt.y })}
                            onMouseLeave={() => setHoveredDataPoint(null)}
                          />
                          {/* X-axis date labels */}
                          {idx % 2 === 0 && (
                            <text
                              x={pt.x}
                              y={chartGeometry.height - 6}
                              textAnchor="middle"
                              className="text-[9px] fill-[#72776E] font-mono"
                            >
                              {pt.label}
                            </text>
                          )}
                        </g>
                      ))}
                    </svg>

                    {/* Interactive Tooltip */}
                    {hoveredDataPoint && (
                      <div
                        className="absolute pointer-events-none -translate-x-1/2 -translate-y-full px-2.5 py-1 bg-[#171916] text-white rounded-lg text-[10px] font-mono shadow-lg transition-all"
                        style={{
                          left: `${(hoveredDataPoint.x / chartGeometry.width) * 100}%`,
                          top: `${(hoveredDataPoint.y / chartGeometry.height) * 100 - 10}%`
                        }}
                      >
                        <span className="font-bold text-[#92CC64]">{hoveredDataPoint.count} leads</span> · {hoveredDataPoint.date}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Channel Attribution Distribution (4 cols) */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8EAE5] p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Compass className="w-4 h-4 text-[#276A3C]" />
                      <h3 className="font-bold text-sm text-[#171916] font-display">
                        Origine du Trafic & Canaux
                      </h3>
                    </div>
                    <p className="text-xs text-[#60655C] mb-6">
                      Distribution des conversions par canal d'acquisition
                    </p>

                    <div className="space-y-4">
                      {channelShare.map((ch, idx) => {
                        const colors = ['bg-[#276A3C]', 'bg-[#92CC64]', 'bg-blue-600', 'bg-purple-600'];
                        return (
                          <div key={ch.name}>
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-medium text-[#171916]">{ch.name}</span>
                              <span className="font-mono font-bold text-[#276A3C]">{ch.percent}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#F1F2EE] rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${colors[idx % colors.length]}`}
                                style={{ width: `${Math.max(ch.percent, 4)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E8EAE5] mt-6 flex items-center justify-between text-xs text-[#525650]">
                    <span>Canal dominant</span>
                    <span className="font-semibold text-[#276A3C]">Google Organic & Direct</span>
                  </div>
                </div>
              </div>

              {/* Split Grid: Conversion Breakdown & Activity Stream */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Top Lead Conversion Pages */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E8EAE5] p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#276A3C]" />
                        <h3 className="font-bold text-sm text-[#171916] font-display">
                          Pages d'Origine des Conversions
                        </h3>
                      </div>
                      <span className="text-[11px] text-[#60655C] font-mono">
                        Attribution directe
                      </span>
                    </div>

                    <p className="text-xs text-[#525650] mb-4 leading-relaxed">
                      Répartition des URLs exactes ayant généré une soumission de formulaire :
                    </p>

                    <div className="space-y-2.5">
                      {conversionPagesSummary.length === 0 ? (
                        <div className="p-4 text-center text-xs text-[#60655C] bg-[#FAFAF8] rounded-2xl border border-[#E8EAE5]">
                          Aucune conversion enregistrée pour le moment.
                        </div>
                      ) : (
                        conversionPagesSummary.slice(0, 5).map((cp) => (
                          <div
                            key={cp.path}
                            className="p-3 bg-[#FAFAF8] hover:bg-[#EBF6E4]/40 border border-[#E8EAE5] rounded-2xl flex items-center justify-between transition-colors"
                          >
                            <div className="min-w-0 pr-3">
                              <span className="font-mono text-xs font-semibold text-[#171916] truncate block">
                                {cp.path}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-bold text-[#276A3C] bg-[#EBF6E4] px-2.5 py-0.5 rounded-lg tabular-nums">
                                {cp.count} {cp.count > 1 ? 'leads' : 'lead'}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E8EAE5] mt-6 flex items-center justify-between text-xs text-[#525650]">
                    <span>Total formulaires convertis</span>
                    <span className="font-bold text-[#171916] font-mono">{activeLeads.length}</span>
                  </div>
                </div>

                {/* Right Column: Unified Activity Feed */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8EAE5] p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#276A3C]" />
                        <h3 className="font-bold text-sm text-[#171916] font-display">
                          Dernières Demandes & Diagnostics
                        </h3>
                      </div>
                      <button type="button"
                        onClick={() => setActiveTab('leads')}
                        className="text-xs text-[#276A3C] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Tous les prospects</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="divide-y divide-[#E8EAE5]">
                      {activeLeads.slice(0, 4).map((lead) => (
                        <div key={lead.id} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-bold text-xs sm:text-sm text-[#171916] truncate">
                                {lead.fullName}
                              </span>
                              {lead.company && (
                                <span className="text-xs text-[#60655C] truncate">
                                  · {lead.company}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-[#525650]">
                              <span className="font-medium text-[#276A3C]">{lead.serviceInterest}</span>
                              <span>•</span>
                              <span className="font-mono text-[#60655C]">
                                {lead.sourcePage || '/'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                                lead.status === 'NEW'
                                  ? 'bg-[#EBF6E4] text-[#276A3C] border border-[#C8E5B4]'
                                  : lead.status === 'CONTACTED'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : lead.status === 'QUALIFIED'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {lead.status}
                            </span>
                            <button type="button"
                              onClick={() => setSelectedLead(lead)}
                              className="px-2.5 py-1 text-xs font-semibold text-[#171916] bg-[#F1F2EE] hover:bg-[#EBF6E4] rounded-xl transition-colors cursor-pointer"
                            >
                              Détail
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E8EAE5] mt-6 flex items-center justify-between text-xs text-[#525650]">
                    <span>Persistance transactionnelle</span>
                    <span className="font-mono text-[11px] text-[#276A3C] font-semibold">
                      PostgreSQL 16 · Synchronisé
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: PROSPECTS & LEADS MANAGEMENT (WITH SOFT-DELETE, TRASH & BULK PURGE) */}
          {/* ========================================================================= */}
          {activeTab === 'leads' && (
            <div className="space-y-4">
              <BulkActionToolbar
                selectedCount={selectedLeadIds.length}
                isTrashView={leadViewMode === 'TRASH'}
                isProcessing={isMutatingRecords}
                onClearSelection={() => setSelectedLeadIds([])}
                onBulkTrash={() => executeRecordMutation('leads', 'SOFT_DELETE', selectedLeadIds)}
                onBulkRestore={() => executeRecordMutation('leads', 'RESTORE', selectedLeadIds)}
                onBulkPurge={() =>
                  setConfirmModalState({
                    isOpen: true,
                    entity: 'leads',
                    mode: 'PERMANENT_PURGE',
                    ids: selectedLeadIds
                  })
                }
              />

              <div className="bg-white rounded-3xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.04)] overflow-hidden">
                {/* Header & Controls Bar */}
                <div className="p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8]/50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-[#171916] font-display">
                        Registre des Demandes de Contact & Prospects
                      </h3>
                      <p className="text-xs text-[#60655C]">
                        Traçabilité exhaustive : provenance, page d'origine, parcours et coordonnées
                      </p>
                    </div>

                    {/* Active vs Trash Segmented Toggle */}
                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-[#E8EAE5]">
                      <button
                        type="button"
                        data-testid="leads-view-active"
                        onClick={() => {
                          setLeadViewMode('ACTIVE');
                          setSelectedLeadIds([]);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          leadViewMode === 'ACTIVE'
                            ? 'bg-[#EBF6E4] text-[#276A3C]'
                            : 'text-[#525650] hover:text-[#171916]'
                        }`}
                      >
                        Actifs ({activeLeads.length})
                      </button>
                      <button
                        type="button"
                        data-testid="leads-view-trash"
                        onClick={() => {
                          setLeadViewMode('TRASH');
                          setSelectedLeadIds([]);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                          leadViewMode === 'TRASH'
                            ? 'bg-red-50 text-red-700'
                            : 'text-[#525650] hover:text-[#171916]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Corbeille ({trashedLeads.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Search & Filtering Toolbar */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
                    {/* Search Bar */}
                    <div className="sm:col-span-6 relative">
                      <Search className="w-4 h-4 text-[#60655C] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={leadSearchQuery}
                        onChange={(e) => setLeadSearchQuery(e.target.value)}
                        placeholder="Rechercher par nom, entreprise, email, page source..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:ring-1 focus:ring-[#171916] focus:outline-hidden"
                      />
                      {leadSearchQuery && (
                        <button type="button"
                          onClick={() => setLeadSearchQuery('')}
                          className="absolute right-3 top-2.5 text-xs text-[#60655C] hover:text-[#171916]"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    {/* Status Filter */}
                    <div className="sm:col-span-3">
                      <select
                        value={leadStatusFilter}
                        onChange={(e) => setLeadStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:outline-hidden font-medium"
                      >
                        <option value="ALL">Tous les statuts</option>
                        <option value="NEW">NOUVEAU</option>
                        <option value="QUALIFIED">QUALIFIÉ</option>
                        <option value="CONTACTED">CONTACTÉ</option>
                        <option value="CLOSED_WON">GAGNÉ</option>
                        <option value="CLOSED_LOST">PERDU</option>
                      </select>
                    </div>

                    {/* Service Filter */}
                    <div className="sm:col-span-3">
                      <select
                        value={leadServiceFilter}
                        onChange={(e) => setLeadServiceFilter(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:outline-hidden font-medium"
                      >
                        <option value="ALL">Tous les services</option>
                        <option value="SEO">SEO & Stratégie</option>
                        <option value="Web">Développement Web</option>
                        <option value="Audit">Audit SEO</option>
                        <option value="E-Commerce">E-Commerce</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Prospects Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAF8] text-[#60655C] font-semibold border-b border-[#E8EAE5]">
                      <tr>
                        <th className="py-3.5 pl-4 pr-2 w-10">
                          <input
                            type="checkbox"
                            aria-label="Sélectionner tous les prospects affichés"
                            data-testid="leads-select-all"
                            checked={
                              filteredLeads.length > 0 &&
                              filteredLeads.every((l) => selectedLeadIds.includes(l.id))
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedLeadIds(filteredLeads.map((l) => l.id));
                              } else {
                                setSelectedLeadIds([]);
                              }
                            }}
                            className="w-4 h-4 rounded border-[#D5D9D0] text-[#276A3C] focus:ring-[#92CC64] cursor-pointer"
                          />
                        </th>
                        <th className="py-3.5 px-4 font-mono uppercase text-[10px]">Date</th>
                        <th className="py-3.5 px-4">Prospect & Entreprise</th>
                        <th className="py-3.5 px-4">Page Source & Provenance</th>
                        <th className="py-3.5 px-4">Service Demandé</th>
                        <th className="py-3.5 px-4">Statut</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EAE5]">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-xs text-[#60655C]">
                            {leadViewMode === 'TRASH'
                              ? 'La corbeille des prospects est vide.'
                              : 'Aucun prospect ne correspond aux critères sélectionnés.'}
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => {
                          const isSelected = selectedLeadIds.includes(lead.id);
                          return (
                            <tr
                              key={lead.id}
                              data-testid={`lead-row-${lead.id}`}
                              className={`transition-colors ${
                                isSelected ? 'bg-[#EBF6E4]/35' : 'hover:bg-[#FAFAF8]/80'
                              }`}
                            >
                              <td className="py-3.5 pl-4 pr-2">
                                <input
                                  type="checkbox"
                                  aria-label={`Sélectionner ${lead.fullName}`}
                                  data-testid="lead-row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedLeadIds((prev) => [...prev, lead.id]);
                                    } else {
                                      setSelectedLeadIds((prev) => prev.filter((id) => id !== lead.id));
                                    }
                                  }}
                                  className="w-4 h-4 rounded border-[#D5D9D0] text-[#276A3C] focus:ring-[#92CC64] cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4 text-[#60655C] whitespace-nowrap font-mono text-[11px]">
                                {new Date(lead.createdAt).toLocaleDateString('fr-FR')}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="font-bold text-[#171916] block">{lead.fullName}</span>
                                <span className="text-[11px] text-[#60655C] block">
                                  {lead.company || lead.email}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-block px-2 py-0.5 rounded-md bg-[#F1F2EE] border border-[#E8EAE5] text-[10px] font-mono font-semibold text-[#171916] max-w-[200px] truncate">
                                  {lead.sourcePage || '/'}
                                </span>
                                <span className="text-[10px] text-[#60655C] block mt-0.5">
                                  {lead.referrer || 'Direct'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-[#525650]">
                                <span className="font-semibold block text-[#171916]">{lead.serviceInterest}</span>
                                {lead.goals && (
                                  <span className="text-[11px] text-[#60655C] block truncate max-w-[220px]">
                                    {lead.goals}
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                <select
                                  value={lead.status}
                                  onChange={(e) =>
                                    handleUpdateLeadStatus(lead.id, e.target.value as ClientLead['status'])
                                  }
                                  className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer ${
                                    lead.status === 'NEW'
                                      ? 'bg-[#EBF6E4] text-[#276A3C] border-[#C8E5B4]'
                                      : lead.status === 'CONTACTED'
                                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                                      : lead.status === 'QUALIFIED'
                                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                                      : lead.status === 'CLOSED_WON'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                      : 'bg-gray-100 text-gray-700 border-gray-300'
                                  }`}
                                >
                                  <option value="NEW">NOUVEAU</option>
                                  <option value="QUALIFIED">QUALIFIÉ</option>
                                  <option value="CONTACTED">CONTACTÉ</option>
                                  <option value="CLOSED_WON">GAGNÉ</option>
                                  <option value="CLOSED_LOST">PERDU</option>
                                </select>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button type="button"
                                    onClick={() => setSelectedLead(lead)}
                                    className="px-3 py-1.5 text-xs font-semibold text-[#171916] bg-[#F1F2EE] hover:bg-[#EBF6E4] hover:text-[#276A3C] rounded-xl transition-all cursor-pointer whitespace-nowrap"
                                  >
                                    Voir Détail
                                  </button>

                                  {leadViewMode === 'ACTIVE' ? (
                                    <button
                                      type="button"
                                      onClick={() => executeRecordMutation('leads', 'SOFT_DELETE', [lead.id])}
                                      disabled={isMutatingRecords}
                                      aria-label={`Mettre ${lead.fullName} à la corbeille`}
                                      title="Mettre à la corbeille"
                                      data-testid="lead-delete-btn"
                                      className="p-2 text-[#60655C] hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => executeRecordMutation('leads', 'RESTORE', [lead.id])}
                                        disabled={isMutatingRecords}
                                        aria-label={`Restaurer ${lead.fullName}`}
                                        title="Restaurer le prospect"
                                        data-testid="lead-restore-btn"
                                        className="p-2 text-[#276A3C] hover:bg-[#EBF6E4] rounded-xl transition-colors cursor-pointer"
                                      >
                                        <RotateCcw className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModalState({
                                            isOpen: true,
                                            entity: 'leads',
                                            mode: 'PERMANENT_PURGE',
                                            ids: [lead.id],
                                            targetName: lead.fullName
                                          })
                                        }
                                        disabled={isMutatingRecords}
                                        aria-label={`Supprimer définitivement ${lead.fullName}`}
                                        title="Supprimer définitivement"
                                        data-testid="lead-purge-btn"
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: AUDITS EXPRESS (WITH SOFT-DELETE, TRASH & BULK PURGE) */}
          {/* ========================================================================= */}
          {activeTab === 'audits' && (
            <div className="space-y-4">
              <BulkActionToolbar
                selectedCount={selectedAuditIds.length}
                isTrashView={auditViewMode === 'TRASH'}
                isProcessing={isMutatingRecords}
                onClearSelection={() => setSelectedAuditIds([])}
                onBulkTrash={() => executeRecordMutation('audits', 'SOFT_DELETE', selectedAuditIds)}
                onBulkRestore={() => executeRecordMutation('audits', 'RESTORE', selectedAuditIds)}
                onBulkPurge={() =>
                  setConfirmModalState({
                    isOpen: true,
                    entity: 'audits',
                    mode: 'PERMANENT_PURGE',
                    ids: selectedAuditIds
                  })
                }
              />

              <div className="bg-white rounded-3xl border border-[#E8EAE5] shadow-[0_8px_30px_rgba(23,25,22,0.04)] overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8]/50 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-lg text-[#171916] font-display">
                        Demandes de Diagnostic Rapide (5 Points)
                      </h3>
                      <p className="text-xs text-[#60655C]">
                        URLs soumises via la modale d'audit préliminaire avec source et scores simulés
                      </p>
                    </div>

                    {/* Active vs Trash Toggle */}
                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-[#E8EAE5]">
                      <button
                        type="button"
                        data-testid="audits-view-active"
                        onClick={() => {
                          setAuditViewMode('ACTIVE');
                          setSelectedAuditIds([]);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          auditViewMode === 'ACTIVE'
                            ? 'bg-[#EBF6E4] text-[#276A3C]'
                            : 'text-[#525650] hover:text-[#171916]'
                        }`}
                      >
                        Actifs ({activeAudits.length})
                      </button>
                      <button
                        type="button"
                        data-testid="audits-view-trash"
                        onClick={() => {
                          setAuditViewMode('TRASH');
                          setSelectedAuditIds([]);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                          auditViewMode === 'TRASH'
                            ? 'bg-red-50 text-red-700'
                            : 'text-[#525650] hover:text-[#171916]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Corbeille ({trashedAudits.length})</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-8 relative">
                      <Search className="w-4 h-4 text-[#60655C] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={auditSearchQuery}
                        onChange={(e) => setAuditSearchQuery(e.target.value)}
                        placeholder="Rechercher par URL cible ou email..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:ring-1 focus:ring-[#171916] focus:outline-hidden"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <select
                        value={auditStatusFilter}
                        onChange={(e) => setAuditStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E8EAE5] rounded-xl focus:border-[#171916] focus:outline-hidden font-medium"
                      >
                        <option value="ALL">Tous les statuts</option>
                        <option value="PENDING">PENDING</option>
                        <option value="ANALYZED">ANALYZED</option>
                        <option value="DELIVERED">DELIVERED</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAF8] text-[#60655C] font-semibold border-b border-[#E8EAE5]">
                      <tr>
                        <th className="py-3.5 pl-4 pr-2 w-10">
                          <input
                            type="checkbox"
                            aria-label="Sélectionner tous les audits affichés"
                            data-testid="audits-select-all"
                            checked={
                              filteredAudits.length > 0 &&
                              filteredAudits.every((a) => selectedAuditIds.includes(a.id))
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAuditIds(filteredAudits.map((a) => a.id));
                              } else {
                                setSelectedAuditIds([]);
                              }
                            }}
                            className="w-4 h-4 rounded border-[#D5D9D0] text-[#276A3C] focus:ring-[#92CC64] cursor-pointer"
                          />
                        </th>
                        <th className="py-3.5 px-4 font-mono uppercase text-[10px]">Date</th>
                        <th className="py-3.5 px-4">URL Cible</th>
                        <th className="py-3.5 px-4">Email Prospect</th>
                        <th className="py-3.5 px-4">Page Source</th>
                        <th className="py-3.5 px-4">Statut</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EAE5]">
                      {filteredAudits.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-xs text-[#60655C]">
                            {auditViewMode === 'TRASH'
                              ? 'La corbeille des audits est vide.'
                              : 'Aucun audit ne correspond aux critères sélectionnés.'}
                          </td>
                        </tr>
                      ) : (
                        filteredAudits.map((a) => {
                          const isSelected = selectedAuditIds.includes(a.id);
                          return (
                            <tr
                              key={a.id}
                              data-testid={`audit-row-${a.id}`}
                              className={`transition-colors ${
                                isSelected ? 'bg-[#EBF6E4]/35' : 'hover:bg-[#FAFAF8]/80'
                              }`}
                            >
                              <td className="py-3.5 pl-4 pr-2">
                                <input
                                  type="checkbox"
                                  aria-label={`Sélectionner l'audit ${a.targetUrl}`}
                                  data-testid="audit-row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedAuditIds((prev) => [...prev, a.id]);
                                    } else {
                                      setSelectedAuditIds((prev) => prev.filter((id) => id !== a.id));
                                    }
                                  }}
                                  className="w-4 h-4 rounded border-[#D5D9D0] text-[#276A3C] focus:ring-[#92CC64] cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4 text-[#60655C] whitespace-nowrap font-mono text-[11px]">
                                {new Date(a.createdAt).toLocaleDateString('fr-FR')}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-[#171916]">
                                <a
                                  href={a.targetUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline flex items-center gap-1.5 text-[#171916]"
                                >
                                  <span className="truncate max-w-[260px]">{a.targetUrl}</span>
                                  <ExternalLink className="w-3 h-3 text-[#60655C] shrink-0" />
                                </a>
                              </td>
                              <td className="py-3.5 px-4 text-[#525650] font-mono text-[11px]">
                                {a.prospectEmail || 'Non communiqué'}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-[10px] text-[#60655C]">
                                {a.sourcePage || '/'}
                              </td>
                              <td className="py-3.5 px-4">
                                <select
                                  value={a.status}
                                  onChange={(e) =>
                                    handleUpdateAuditStatus(a.id, e.target.value as AuditInquiry['status'])
                                  }
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer ${
                                    a.status === 'PENDING'
                                      ? 'bg-[#EBF6E4] text-[#276A3C] border-[#C8E5B4]'
                                      : a.status === 'ANALYZED'
                                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  }`}
                                >
                                  <option value="PENDING">PENDING</option>
                                  <option value="ANALYZED">ANALYZED</option>
                                  <option value="DELIVERED">DELIVERED</option>
                                </select>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button type="button"
                                    onClick={() => setSelectedAudit(a)}
                                    className="px-2.5 py-1.5 text-xs font-semibold text-[#171916] bg-[#F1F2EE] hover:bg-[#EBF6E4] hover:text-[#276A3C] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    Voir Diagnostic
                                  </button>

                                  {auditViewMode === 'ACTIVE' ? (
                                    <button
                                      type="button"
                                      onClick={() => executeRecordMutation('audits', 'SOFT_DELETE', [a.id])}
                                      disabled={isMutatingRecords}
                                      aria-label={`Mettre l'audit ${a.targetUrl} à la corbeille`}
                                      title="Mettre à la corbeille"
                                      data-testid="audit-delete-btn"
                                      className="p-2 text-[#60655C] hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => executeRecordMutation('audits', 'RESTORE', [a.id])}
                                        disabled={isMutatingRecords}
                                        aria-label={`Restaurer l'audit ${a.targetUrl}`}
                                        title="Restaurer l'audit"
                                        data-testid="audit-restore-btn"
                                        className="p-2 text-[#276A3C] hover:bg-[#EBF6E4] rounded-xl transition-colors cursor-pointer"
                                      >
                                        <RotateCcw className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmModalState({
                                            isOpen: true,
                                            entity: 'audits',
                                            mode: 'PERMANENT_PURGE',
                                            ids: [a.id],
                                            targetName: a.targetUrl
                                          })
                                        }
                                        disabled={isMutatingRecords}
                                        aria-label={`Supprimer définitivement l'audit ${a.targetUrl}`}
                                        title="Supprimer définitivement"
                                        data-testid="audit-purge-btn"
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          <Suspense
            fallback={
              <div role="status" aria-live="polite" className="py-16 text-center text-sm text-[#60655C]">
                Chargement…
              </div>
            }
          >
          {/* Analytics & Behavior (replaces the former "Analytique & Attribution" tab) */}
          {activeTab.startsWith('behavior-') && <BehaviorSection key={activeTab} view={activeTab.replace('behavior-', '') as BehaviorView} />}

          {/* ========================================================================= */}
          {/* TAB: FACTURATION & DEVIS (CUSTOM INVOICE & QUOTE BUILDER) */}
          {/* ========================================================================= */}
          {activeTab === 'invoices' && <InvoicesSection leads={leads} />}

          {/* ========================================================================= */}
          {/* TAB 5: SETTINGS & LIVE TELEMETRY */}
          {/* ========================================================================= */}
          {/* Paramètres: single home for every setting (security, AI, analytics, infrastructure) */}
          {activeTab === 'settings' && <AdminSettingsPage serverLatency={serverLatency} />}

          {/* CMS: Vue d'ensemble Contenu */}
          {activeTab === 'cms-overview' && (
            <ContentOverviewView
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenNewArticleModal={(source = 'blank') => {
                setNewArticleSource(source);
                setOpenNewArticleModalOnMount(true);
                setActiveTab('cms-articles');
              }}
              onOpenArticle={(articleId) => {
                const url = new URL(window.location.href);
                url.searchParams.set('cmsTab', 'cms-articles');
                url.searchParams.set('editorId', articleId);
                window.history.replaceState({}, '', url.toString());
                setIsEditingArticle(true);
                setActiveTab('cms-articles');
              }}
            />
          )}

          {/* CMS: Articles Library & Bilingual Translation Pairing */}
          {activeTab === 'cms-articles' && (
            <ArticlesLibraryView
              initialOpenCreateModal={openNewArticleModalOnMount}
              initialCreateSource={newArticleSource}
              onClearOpenCreateModal={() => setOpenNewArticleModalOnMount(false)}
              onArticlesCountChange={(count) => setCmsArticlesCount(count)}
              onEditorStateChange={(isEditing) => setIsEditingArticle(isEditing)}
            />
          )}

          {/* CMS: Keywords Vault & 2-Tier Cannibalization Engine */}
          {activeTab === 'cms-keywords' && (
            <KeywordResearchView
              onNavigateTab={(tab) => {
                if (tab === 'settings' || tab === 'settings-gsc') {
                  window.location.hash = 'settings-gsc';
                  setActiveTab('settings');
                  setTimeout(() => document.getElementById('settings-gsc')?.scrollIntoView({ behavior: 'smooth' }), 150);
                  return;
                }
                setActiveTab(tab as typeof activeTab);
              }}
              onOpenArticle={(articleId) => {
                const url = new URL(window.location.href);
                url.searchParams.set('cmsTab', 'cms-articles');
                url.searchParams.set('editorId', articleId);
                url.searchParams.delete('kwTab');
                window.history.replaceState({}, '', url.toString());
                setIsEditingArticle(true);
                setActiveTab('cms-articles');
              }}
            />
          )}

          {/* CMS: Google Search Console Pages, Queries & Assignment */}
          {activeTab === 'cms-gsc' && (
            <GscSearchConsoleView
              onOpenSettings={() => {
                window.location.hash = 'settings-gsc';
                setActiveTab('settings');
                setTimeout(() => document.getElementById('settings-gsc')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }}
              onOpenKeywordResearch={() => setActiveTab('cms-keywords')}
              onOpenArticle={(articleId) => {
                const url = new URL(window.location.href);
                url.searchParams.set('cmsTab', 'cms-articles');
                url.searchParams.set('editorId', articleId);
                window.history.replaceState({}, '', url.toString());
                setIsEditingArticle(true);
                setActiveTab('cms-articles');
              }}
            />
          )}

          {/* CMS: Media Library & Sharp WebP/AVIF Derivative Pipeline */}
          {activeTab === 'cms-media' && <MediaLibraryView />}

          {/* CMS: Phase 5 Deterministic SEO Audits & 27 Rules */}
          {activeTab === 'cms-seo-audits' && (
            <SeoAuditsView
              onOpenArticleEditor={(articleId, options) => {
                const url = new URL(window.location.href);
                url.searchParams.set('cmsTab', 'cms-articles');
                url.searchParams.set('editorId', articleId);
                if (options?.dock) url.searchParams.set('editorDock', options.dock);
                if (options?.focusRules?.length) url.searchParams.set('auditFocus', options.focusRules.join(','));
                window.history.replaceState({}, '', url.toString());
                setIsEditingArticle(true);
                setActiveTab('cms-articles');
              }}
            />
          )}

          {/* CMS: Phase 5 Internal Linking Graph & Orphan Detection */}
          {activeTab === 'cms-internal-links' && (
            <InternalLinkingView
              onOpenArticleEditor={(articleId, options) => {
                const url = new URL(window.location.href);
                url.searchParams.set('cmsTab', 'cms-articles');
                url.searchParams.set('editorId', articleId);
                if (options?.dock) url.searchParams.set('editorDock', options.dock);
                if (options?.linkTarget) url.searchParams.set('linkTarget', options.linkTarget);
                window.history.replaceState({}, '', url.toString());
                setIsEditingArticle(true);
                setActiveTab('cms-articles');
              }}
            />
          )}

          {/* CMS: Phase 6 Templates CTA, 301 Redirects & Dynamic XML Sitemap */}
          {activeTab === 'cms-templates' && (
            <ContentTemplatesView />
          )}
          </Suspense>
        </main>
      </div>

      {/* ========================================================================= */}
      {/* 3. MULTI-RESOLUTION RESPONSIVE CLIENT DETAIL MODAL */}
      {/* ========================================================================= */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-[#E8EAE5] animate-in fade-in duration-200">
            {/* Sticky Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8]/80 shrink-0 flex items-center justify-between">
              <div className="min-w-0 pr-3">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg sm:text-xl text-[#171916] font-display truncate">
                    {selectedLead.fullName}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                      selectedLead.status === 'NEW'
                        ? 'bg-[#EBF6E4] text-[#276A3C] border border-[#C8E5B4]'
                        : selectedLead.status === 'CONTACTED'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {selectedLead.status}
                  </span>
                </div>
                <p className="text-xs text-[#60655C] truncate">
                  {selectedLead.company || 'Entreprise individuelle'} · Reçu le {new Date(selectedLead.createdAt).toLocaleString('fr-FR')}
                </p>
              </div>

              <button type="button"
                onClick={() => setSelectedLead(null)}
                className="w-8 h-8 rounded-full bg-white border border-[#E8EAE5] text-[#60655C] hover:text-[#171916] hover:bg-[#F1F2EE] flex items-center justify-center text-sm cursor-pointer shrink-0 transition-colors"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {/* Section 1: Contact Coordinates with 1-Click Copy */}
              <div>
                <h4 className="text-xs font-bold text-[#171916] uppercase tracking-wider font-mono mb-3">
                  Coordonnées de Contact
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <span className="text-[10px] text-[#60655C] block font-mono">Email</span>
                      <span className="font-semibold text-[#171916] truncate block">{selectedLead.email}</span>
                    </div>
                    <button type="button"
                      onClick={() => copyToClipboard(selectedLead.email, 'email')}
                      className="p-1.5 rounded-lg bg-white border border-[#E8EAE5] hover:bg-[#EBF6E4] text-[#171916] cursor-pointer shrink-0"
                      title="Copier l'email"
                    >
                      {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-[#276A3C]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <span className="text-[10px] text-[#60655C] block font-mono">Téléphone</span>
                      <span className="font-semibold text-[#171916] truncate block">{selectedLead.phone || 'Non renseigné'}</span>
                    </div>
                    {selectedLead.phone && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button"
                          onClick={() => copyToClipboard(selectedLead.phone || '', 'phone')}
                          className="p-1.5 rounded-lg bg-white border border-[#E8EAE5] hover:bg-[#EBF6E4] text-[#171916] cursor-pointer"
                          title="Copier le numéro"
                        >
                          {copiedKey === 'phone' ? <Check className="w-3.5 h-3.5 text-[#276A3C]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <a
                          href={`tel:${selectedLead.phone}`}
                          className="p-1.5 rounded-lg bg-white border border-[#E8EAE5] hover:bg-[#EBF6E4] text-[#276A3C]"
                          title="Appeler"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {selectedLead.websiteUrl && (
                    <div className="sm:col-span-2 p-3.5 rounded-2xl bg-[#FAFAF8] border border-[#E8EAE5] flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <span className="text-[10px] text-[#60655C] block font-mono">Site Web Actuel</span>
                        <a
                          href={selectedLead.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#276A3C] hover:underline flex items-center gap-1"
                        >
                          <span className="truncate">{selectedLead.websiteUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 2: Attribution & Visitor Journey */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FBF6] border border-[#C8E5B4]">
                <div className="flex items-center gap-2 mb-3">
                  <Compass className="w-4 h-4 text-[#276A3C]" />
                  <h4 className="text-xs font-bold text-[#276A3C] uppercase tracking-wider font-mono">
                    Attribution & Parcours Visiteur
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs">
                  <div>
                    <span className="text-[10px] text-[#60655C] block font-mono">Page Source (Conversion)</span>
                    <a
                      href={selectedLead.sourcePage || '/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#171916] hover:text-[#276A3C] underline flex items-center gap-1 font-mono text-[11px]"
                    >
                      <span className="truncate">{selectedLead.sourcePage || '/'}</span>
                      <ExternalLink className="w-3 h-3 text-[#60655C] shrink-0" />
                    </a>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#60655C] block font-mono">Provenance (Referrer)</span>
                    <span className="font-semibold text-[#171916]">{selectedLead.referrer || 'Direct / Accès direct'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#60655C] block font-mono">Page d'Entrée (Landing)</span>
                    <span className="font-mono text-[11px] text-[#525650]">{selectedLead.landingPage || '/'}</span>
                  </div>
                </div>

                {/* Step-by-Step Journey Breadcrumbs */}
                <div>
                  <span className="text-[10px] text-[#525650] block font-mono mb-2">
                    Chronologie de navigation avant soumission :
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {selectedLead.userJourney && selectedLead.userJourney.length > 0 ? (
                      selectedLead.userJourney.map((step, idx) => (
                        <React.Fragment key={idx}>
                          <span className="px-2 py-1 rounded-lg bg-white border border-[#C8E5B4] font-mono text-[#171916] text-[10px] font-semibold">
                            {step.path}
                          </span>
                          {idx < (selectedLead.userJourney?.length || 0) - 1 && (
                            <ArrowRight className="w-3 h-3 text-[#276A3C]" />
                          )}
                        </React.Fragment>
                      ))
                    ) : (
                      <span className="px-2 py-1 rounded-lg bg-white border border-[#E8EAE5] font-mono text-[#525650] text-[10px]">
                        {selectedLead.sourcePage || '/'} → [Formulaire Soumis]
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 3: Project Message & Need */}
              <div>
                <h4 className="text-xs font-bold text-[#171916] uppercase tracking-wider font-mono mb-2">
                  Message & Contexte du Projet
                </h4>
                <div className="p-4 bg-[#FAFAF8] rounded-2xl border border-[#E8EAE5] text-xs text-[#171916] whitespace-pre-wrap leading-relaxed font-sans">
                  {selectedLead.message}
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-[#E8EAE5] bg-[#FAFAF8]/80 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-semibold text-[#525650]">Changer statut :</span>
                <select
                  value={selectedLead.status}
                  onChange={(e) =>
                    handleUpdateLeadStatus(selectedLead.id, e.target.value as ClientLead['status'])
                  }
                  className="text-xs font-bold px-3 py-2 rounded-xl border border-[#E8EAE5] bg-white text-[#171916] cursor-pointer"
                >
                  <option value="NEW">NOUVEAU</option>
                  <option value="QUALIFIED">QUALIFIÉ</option>
                  <option value="CONTACTED">CONTACTÉ</option>
                  <option value="CLOSED_WON">GAGNÉ</option>
                  <option value="CLOSED_LOST">PERDU</option>
                </select>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                {!selectedLead.deletedAt ? (
                  <button
                    type="button"
                    onClick={() => executeRecordMutation('leads', 'SOFT_DELETE', [selectedLead.id])}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Corbeille</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => executeRecordMutation('leads', 'RESTORE', [selectedLead.id])}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#276A3C] bg-[#EBF6E4] hover:bg-[#DDF0D2] border border-[#C8E5B4] rounded-xl transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurer</span>
                  </button>
                )}
                <a
                  href={`mailto:${selectedLead.email}?subject=Re:%20Votre%20demande%20SEO%20&%20Web%20-%20Yassine%20Chouraichi`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#276A3C] text-white font-bold text-xs rounded-xl hover:bg-[#1f5430] transition-colors shadow-xs cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Répondre par Email</span>
                </a>
                <button type="button"
                  onClick={() => setSelectedLead(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#60655C] hover:text-[#171916] rounded-xl hover:bg-[#F1F2EE] transition-colors cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. QUICK AUDIT DETAILS MODAL */}
      {/* ========================================================================= */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-[#E8EAE5]">
            <div className="p-5 border-b border-[#E8EAE5] bg-[#FAFAF8]/80 shrink-0 flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg text-[#171916] font-display">
                  Diagnostic Rapide 5-Points
                </h3>
                <p className="text-xs text-[#60655C]">
                  Demande soumise le {new Date(selectedAudit.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <button type="button"
                onClick={() => setSelectedAudit(null)}
                className="w-7 h-7 rounded-full bg-white border border-[#E8EAE5] text-[#60655C] hover:text-[#171916] flex items-center justify-center text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <div>
                <span className="text-[10px] text-[#60655C] block font-mono">URL Auditée</span>
                <a
                  href={selectedAudit.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#276A3C] hover:underline flex items-center gap-1 text-sm mt-0.5"
                >
                  <span className="truncate">{selectedAudit.targetUrl}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#FAFAF8] rounded-2xl border border-[#E8EAE5]">
                <div>
                  <span className="text-[10px] text-[#60655C] block font-mono">Email Demandeur</span>
                  <span className="font-semibold text-[#171916] block truncate">{selectedAudit.prospectEmail || 'Non communiqué'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#60655C] block font-mono">Page Source</span>
                  <span className="font-mono text-[11px] text-[#171916] block truncate">{selectedAudit.sourcePage || '/'}</span>
                </div>
              </div>

              {selectedAudit.auditScores && (
                <div className="p-4 bg-[#EBF6E4]/50 rounded-2xl border border-[#C8E5B4] space-y-2">
                  <span className="text-[10px] text-[#276A3C] font-mono font-bold uppercase tracking-wider block">
                    Scores Télémesurés Préliminaires
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>• LCP simulé : <strong className="text-[#171916]">{selectedAudit.auditScores.simulatedLcp}</strong></div>
                    <div>• CLS simulé : <strong className="text-[#171916]">{selectedAudit.auditScores.simulatedCls}</strong></div>
                    <div>• Mobile Ready : <strong className="text-[#276A3C]">Détecté</strong></div>
                    <div>• Schema.org : <strong className="text-[#276A3C]">Présent</strong></div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#E8EAE5] bg-[#FAFAF8]/80 shrink-0 flex items-center justify-between gap-3">
              {!selectedAudit.deletedAt ? (
                <button
                  type="button"
                  onClick={() => executeRecordMutation('audits', 'SOFT_DELETE', [selectedAudit.id])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Corbeille</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => executeRecordMutation('audits', 'RESTORE', [selectedAudit.id])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#276A3C] bg-[#EBF6E4] hover:bg-[#DDF0D2] border border-[#C8E5B4] rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurer</span>
                </button>
              )}
              <button type="button"
                onClick={() => setSelectedAudit(null)}
                className="px-4 py-2 text-xs font-semibold text-[#171916] bg-white border border-[#E8EAE5] hover:bg-[#EBF6E4] rounded-xl transition-colors cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CONFIRMATION MODAL FOR PERMANENT PURGE */}
      {/* ========================================================================= */}
      <ConfirmDeleteModal
        isOpen={Boolean(confirmModalState?.isOpen)}
        mode={confirmModalState?.mode || 'PERMANENT_PURGE'}
        entityLabel={confirmModalState?.entity === 'audits' ? 'audit(s)' : 'prospect(s)'}
        itemCount={confirmModalState?.ids.length || 0}
        targetName={confirmModalState?.targetName}
        isProcessing={isMutatingRecords}
        onCancel={() => setConfirmModalState(null)}
        onConfirm={async () => {
          if (!confirmModalState) return;
          await executeRecordMutation(
            confirmModalState.entity,
            confirmModalState.mode,
            confirmModalState.ids
          );
          setConfirmModalState(null);
        }}
      />

      {/* ========================================================================= */}
      {/* 6. UNDO TOAST FOR SOFT DELETION */}
      {/* ========================================================================= */}
      {undoToast && (
        <div
          role="status"
          data-testid="undo-soft-delete-toast"
          className="fixed bottom-6 right-6 z-50 bg-[#171916] text-white px-4 py-3 rounded-2xl border border-[#2C302B] shadow-2xl flex items-center gap-3 text-xs"
        >
          <span>{undoToast.message}</span>
          <button
            type="button"
            data-testid="undo-soft-delete-btn"
            onClick={() => executeRecordMutation(undoToast.entity, 'RESTORE', undoToast.ids)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Annuler</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoToast(null)}
            aria-label="Fermer la notification"
            className="text-[#5F635B] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
