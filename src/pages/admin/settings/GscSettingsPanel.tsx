import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  Link2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Unplug
} from 'lucide-react';

interface OAuthConfigView {
  configured: boolean;
  clientId: string;
  clientSecretMask: string;
  projectId: string | null;
  redirectUri: string;
  javascriptOrigins: string[];
  source: string;
  updatedAt: string | null;
}

interface GscPropertyItem {
  id: string;
  propertyUri: string;
  isVerified: boolean;
  isDefault: boolean;
  lastSyncedAt: string | null;
  matchesConfiguredDomain: boolean;
}

interface GscSyncLogItem {
  id: string;
  propertyId: string;
  propertyUri: string;
  rowsImported: number;
  status: string;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

interface GscStatusPayload {
  oauthConfig: OAuthConfigView;
  configuredSiteUrl: string;
  connection: {
    id: string;
    googleAccountEmail: string;
    status: string;
    scopes: string[];
    connectedAt: string | null;
    updatedAt: string;
  } | null;
  properties: GscPropertyItem[];
  defaultProperty: GscPropertyItem | null;
  recentSyncLogs: GscSyncLogItem[];
}

const ROW = 'grid gap-3 py-5 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8';

const formatFrDate = (iso: string | null | undefined) => {
  if (!iso) return 'Jamais';
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function cleanDomainLabel(rawUrl?: string | null): string {
  const raw = String(rawUrl || '').trim();
  if (!raw || /localhost|127\.0\.0\.1/i.test(raw)) return 'yassinechouraichi.com';
  try {
    return new URL(raw).hostname.replace(/^www\./, '') || 'yassinechouraichi.com';
  } catch {
    return raw.replace(/^https?:\/\//i, '').replace(/^www\./, '').split('/')[0] || 'yassinechouraichi.com';
  }
}

const OAUTH_REASON_LABEL: Record<string, string> = {
  access_denied: 'Vous avez annulé l’autorisation dans Google.',
  invalid_or_expired_state: 'Session OAuth expirée. Relancez la connexion.',
  missing_refresh_token:
    'Google n’a pas retourné de jeton permanent. Révoquez l’accès dans myaccount.google.com/permissions puis reconnectez.',
  oauth_config_missing: 'Identifiants OAuth Google Search Console absents côté serveur.',
  oauth_exchange_failed: 'Échec lors de l’échange OAuth avec Google. Vérifiez l’URI de redirection côté serveur.'
};

async function callGscApi<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...(init?.body ? { headers: { 'Content-Type': 'application/json' } } : {}),
    ...init
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || payload?.message || `Erreur ${res.status}`);
  }
  return payload.data as T;
}

export const GscSettingsPanel: React.FC = () => {
  const [status, setStatus] = useState<GscStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<null | 'connect' | 'test' | 'disconnect' | 'default' | 'sync'>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [purgeOnDisconnect, setPurgeOnDisconnect] = useState(false);
  const [syncWindow, setSyncWindow] = useState<7 | 28 | 90>(28);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await callGscApi<GscStatusPayload>('/api/v1/admin/gsc/status');
      setStatus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger l’état Search Console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const authState = params.get('gscAuth');
    const reason = params.get('gscReason');
    if (!authState) return;

    if (authState === 'connected') {
      setNotice('Compte Google Search Console connecté et propriétés synchronisées.');
      setError(null);
    } else if (authState === 'denied') {
      setError(OAUTH_REASON_LABEL.access_denied);
    } else {
      setError(
        (reason && OAUTH_REASON_LABEL[reason]) ||
          'La connexion Google Search Console a échoué. Vérifiez la configuration OAuth côté serveur.'
      );
    }

    params.delete('gscAuth');
    params.delete('gscReason');
    const nextSearch = params.toString();
    const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash || '#settings-gsc'}`;
    window.history.replaceState({}, '', cleanUrl);
  }, []);

  const handleStartOAuth = async () => {
    if (busy) return;
    setBusy('connect');
    setError(null);
    setNotice(null);
    try {
      const returnTo =
        typeof window !== 'undefined'
          ? `${window.location.pathname}?cmsTab=settings`
          : '/my-admin-portfolio-dashboard?cmsTab=settings';
      const data = await callGscApi<{ authUrl: string }>('/api/v1/admin/gsc/oauth/start', {
        method: 'POST',
        body: JSON.stringify({ returnTo })
      });
      window.location.assign(data.authUrl);
    } catch (err) {
      setBusy(null);
      setError(err instanceof Error ? err.message : 'Impossible de démarrer la connexion Google.');
    }
  };

  const handleTestConnection = async () => {
    setBusy('test');
    setError(null);
    setNotice(null);
    try {
      const res = await callGscApi<{
        googleAccountEmail: string;
        verifiedProperties: number;
        totalProperties: number;
      }>('/api/v1/admin/gsc/test', { method: 'POST' });
      await loadStatus();
      setNotice(
        `Accès vérifié (${res.googleAccountEmail}) · ${res.verifiedProperties} propriété(s) vérifiée(s) sur ${res.totalProperties}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Test de connexion échoué.');
    } finally {
      setBusy(null);
    }
  };

  const handleDisconnect = async () => {
    setBusy('disconnect');
    setError(null);
    setNotice(null);
    try {
      await callGscApi('/api/v1/admin/gsc/disconnect', {
        method: 'POST',
        body: JSON.stringify({ purgeData: purgeOnDisconnect })
      });
      setConfirmDisconnect(false);
      setPurgeOnDisconnect(false);
      await loadStatus();
      setNotice('Compte Google Search Console déconnecté.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de déconnexion.');
    } finally {
      setBusy(null);
    }
  };

  const handleSelectDefaultProperty = async (propertyId: string) => {
    setBusy('default');
    setError(null);
    setNotice(null);
    try {
      await callGscApi(`/api/v1/admin/gsc/properties/${propertyId}/default`, {
        method: 'PATCH',
        body: JSON.stringify({})
      });
      await loadStatus();
      setNotice('Propriété Search Console active mise à jour.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de changer de propriété.');
    } finally {
      setBusy(null);
    }
  };

  const handleSyncNow = async () => {
    setBusy('sync');
    setError(null);
    setNotice(null);
    try {
      const res = await callGscApi<{
        propertyUri: string;
        windowDays: number;
        pageRowsImported: number;
        queryRowsImported: number;
        matchedPages: number;
      }>('/api/v1/admin/gsc/sync', {
        method: 'POST',
        body: JSON.stringify({ windowDays: syncWindow })
      });
      await loadStatus();
      setNotice(
        `Synchronisation ${res.windowDays}j réussie sur ${res.propertyUri} : ${res.pageRowsImported} page(s), ${res.queryRowsImported} requête(s), ${res.matchedPages} associée(s) à l’inventaire.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la synchronisation.');
    } finally {
      setBusy(null);
    }
  };

  if (loading && !status) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-[#60655C]">
        <Loader2 className="h-4 w-4 animate-spin text-[#276A3C]" />
        Chargement de Google Search Console…
      </div>
    );
  }

  const oauth = status?.oauthConfig;
  const conn = status?.connection;
  const props = status?.properties ?? [];
  const logs = status?.recentSyncLogs ?? [];
  const isConnected = conn?.status === 'CONNECTED';
  const needsReauth = conn?.status === 'NEEDS_REAUTH';
  const domainLabel = cleanDomainLabel(status?.configuredSiteUrl);

  const connectionPill = isConnected && conn
    ? { label: `Connecté · ${conn.googleAccountEmail}`, tone: 'bg-[#EEF7E7] text-[#276A3C]', dot: 'bg-[#4E9A3A]' }
    : needsReauth && conn
      ? { label: `Reconnexion requise (${conn.googleAccountEmail})`, tone: 'bg-[#FFF6E5] text-[#8A5A00]', dot: 'bg-[#D99A1E]' }
      : { label: 'Aucun compte connecté', tone: 'bg-[#F1F2EE] text-[#525650]', dot: 'bg-[#9A9E96]' };

  return (
    <div data-testid="gsc-settings-panel">
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] px-4 py-3 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#C6E5B1] bg-[#F4FBF0] px-4 py-3 text-sm text-[#276A3C]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="divide-y divide-[#EEF0EB]">
        {/* Row 1: Google Account Connection */}
        <div className={ROW}>
          <div>
            <p className="text-sm font-semibold text-[#171916]">Compte Google</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">
              Accès en lecture seule via OAuth 2.0 sécurisé côté serveur.
            </p>
          </div>

          <div className="max-w-xl space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${connectionPill.tone}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${connectionPill.dot}`} aria-hidden="true" />
                {connectionPill.label}
              </span>
              {oauth?.configured ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EAE5] bg-[#FAFAF8] px-2.5 py-1 text-xs font-medium text-[#525650]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#276A3C]" />
                  OAuth actif · {domainLabel}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6E5] px-2.5 py-1 text-xs font-medium text-[#8A5A00]">
                  Variables serveur manquantes (<code className="font-mono text-[11px]">GSC_CLIENT_ID</code>)
                </span>
              )}
            </div>

            {conn?.connectedAt && (
              <p className="text-xs text-[#60655C]">
                Autorisé le {formatFrDate(conn.connectedAt)} · Portée <code className="font-mono text-[#171916]">webmasters.readonly</code>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartOAuth}
                disabled={!oauth?.configured || busy !== null}
                data-testid="gsc-connect-btn"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#92CC64] px-4 text-sm font-semibold text-[#171916] transition-colors hover:bg-[#7DB950] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 cursor-pointer"
              >
                {busy === 'connect' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {isConnected ? 'Reconnecter le compte' : 'Connecter Google Search Console'}
              </button>

              {conn && (
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={busy !== null}
                  data-testid="gsc-test-btn"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E8EAE5] bg-white px-3.5 text-sm font-medium text-[#171916] transition-colors hover:bg-[#F7F8F5] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] cursor-pointer"
                >
                  {busy === 'test' && <Loader2 className="h-4 w-4 animate-spin" />}
                  Tester l’accès
                </button>
              )}

              {conn && !confirmDisconnect && (
                <button
                  type="button"
                  onClick={() => setConfirmDisconnect(true)}
                  disabled={busy !== null}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-[#B42318] transition-colors hover:bg-[#FEF3F2] cursor-pointer"
                >
                  <Unplug className="h-4 w-4" />
                  Déconnecter
                </button>
              )}
            </div>

            {confirmDisconnect && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F5C6CB] bg-[#FFF5F5] p-3.5">
                <label className="inline-flex items-center gap-2 text-xs text-[#171916] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={purgeOnDisconnect}
                    onChange={(e) => setPurgeOnDisconnect(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D5D8D0] text-[#276A3C]"
                  />
                  Supprimer aussi les données Search Console en cache
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={busy === 'disconnect'}
                    className="inline-flex h-9 items-center rounded-lg bg-[#B42318] px-3 text-xs font-semibold text-white hover:bg-[#912018] cursor-pointer"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDisconnect(false);
                      setPurgeOnDisconnect(false);
                    }}
                    className="inline-flex h-9 items-center rounded-lg px-2.5 text-xs font-medium text-[#525650] hover:bg-white cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Verified Property Selection */}
        <div className={ROW} data-testid="gsc-property-list">
          <div>
            <p className="text-sm font-semibold text-[#171916]">Propriété du site</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">
              Domaine cible : <span className="font-medium text-[#171916]">{domainLabel}</span>
            </p>
          </div>

          <div className="max-w-xl">
            {props.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#E8EAE5] bg-[#FAFAF8] px-4 py-3.5 text-[13px] text-[#60655C]">
                Les propriétés vérifiées de votre compte (<code className="font-mono text-xs text-[#171916]">sc-domain:{domainLabel}</code>) apparaîtront ici après connexion.
              </p>
            ) : (
              <div className="space-y-2">
                {props.map((prop) => {
                  const isDomainProp = prop.propertyUri.startsWith('sc-domain:');
                  return (
                    <label
                      key={prop.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                        prop.isDefault
                          ? 'border-[#276A3C] bg-[#F4FBF0]'
                          : prop.isVerified
                            ? 'border-[#E8EAE5] bg-[#FAFAF8] hover:border-[#D5D8D0] cursor-pointer'
                            : 'border-[#E8EAE5] bg-[#F7F8F5] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="gsc-default-property"
                          checked={prop.isDefault}
                          disabled={!prop.isVerified || busy === 'default'}
                          onChange={() => handleSelectDefaultProperty(prop.id)}
                          className="h-4 w-4 text-[#276A3C] border-[#D5D8D0] focus:ring-[#276A3C]"
                        />
                        <Globe className="h-4 w-4 shrink-0 text-[#276A3C]" />
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs sm:text-[13px] font-medium text-[#171916]">
                            {prop.propertyUri}
                          </p>
                          <p className="text-[11px] text-[#60655C]">
                            Dernière synchro : {formatFrDate(prop.lastSyncedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-[#E8EAE5] bg-white px-2 py-0.5 text-[11px] font-medium text-[#171916]">
                          {isDomainProp ? 'Domaine' : 'Préfixe URL'}
                        </span>
                        {prop.matchesConfiguredDomain && (
                          <span className="rounded-full bg-[#EEF7E7] px-2 py-0.5 text-[11px] font-medium text-[#276A3C]">
                            Domaine du site
                          </span>
                        )}
                        {!prop.isVerified && (
                          <span className="rounded-full bg-[#FFF5F5] border border-[#F5C6CB] px-2 py-0.5 text-[11px] font-medium text-[#B42318]">
                            Non vérifiée
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Row 3: Sync Controls & Recent History */}
        <div className={ROW}>
          <div>
            <p className="text-sm font-semibold text-[#171916]">Synchronisation</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#60655C]">
              Importe les clics, impressions et requêtes sans écraser les volumes du coffre.
            </p>
          </div>

          <div className="max-w-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] p-1">
                {([7, 28, 90] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSyncWindow(w)}
                    className={`h-8 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      syncWindow === w ? 'bg-[#171916] text-white' : 'text-[#525650] hover:text-[#171916]'
                    }`}
                  >
                    {w}j
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSyncNow}
                disabled={!status?.defaultProperty || !isConnected || busy !== null}
                data-testid="gsc-sync-now-btn"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#92CC64] px-4 text-sm font-semibold text-[#171916] transition-colors hover:bg-[#7DB950] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276A3C] focus-visible:ring-offset-2 cursor-pointer"
              >
                {busy === 'sync' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Synchroniser ({syncWindow}j)
              </button>

              {status?.defaultProperty?.lastSyncedAt && (
                <span className="text-xs text-[#60655C]">
                  Dernière synchro : {formatFrDate(status.defaultProperty.lastSyncedAt)}
                </span>
              )}
            </div>

            {logs.length > 0 && (
              <ul className="divide-y divide-[#EEF0EB] rounded-xl border border-[#E8EAE5] bg-[#FAFAF8]">
                {logs.slice(0, 3).map((log) => (
                  <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-mono text-[#171916]">{log.propertyUri}</span>
                      <span className="mx-1.5 text-[#9A9E96]">·</span>
                      <span className="text-[#60655C]">{formatFrDate(log.startedAt)}</span>
                      {log.errorMessage && <p className="mt-0.5 text-[#B42318]">{log.errorMessage}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-[#525650]">{log.rowsImported} lignes</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          log.status === 'SUCCESS'
                            ? 'bg-[#EEF7E7] text-[#276A3C]'
                            : log.status === 'FAILED'
                              ? 'bg-[#FFF5F5] text-[#B42318]'
                              : 'bg-white text-[#525650]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
