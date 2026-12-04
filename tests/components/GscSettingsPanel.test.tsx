import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GscSettingsPanel } from '../../src/pages/admin/settings/GscSettingsPanel';

describe('GscSettingsPanel', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders clean domain-based GSC auth controls with zero JSON upload, lets user switch verified property and sync', async () => {
    let defaultPropId = 'prop-domain';
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/v1/admin/gsc/status')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              oauthConfig: {
                configured: true,
                clientId: '12345.apps.googleusercontent.com',
                clientSecretMask: '****abcd',
                projectId: 'seo-proj',
                redirectUri: 'https://www.yassinechouraichi.com/api/auth/google/callback',
                javascriptOrigins: ['https://www.yassinechouraichi.com'],
                source: 'ENV',
                updatedAt: null
              },
              configuredSiteUrl: 'https://www.yassinechouraichi.com',
              connection: {
                id: 'conn-1',
                googleAccountEmail: 'admin@yassinechouraichi.com',
                status: 'CONNECTED',
                scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
                connectedAt: '2026-12-04T10:00:00.000Z',
                updatedAt: '2026-12-04T10:00:00.000Z'
              },
              properties: [
                {
                  id: 'prop-domain',
                  propertyUri: 'sc-domain:yassinechouraichi.com',
                  isVerified: true,
                  isDefault: defaultPropId === 'prop-domain',
                  lastSyncedAt: null,
                  matchesConfiguredDomain: true
                },
                {
                  id: 'prop-prefix',
                  propertyUri: 'https://www.yassinechouraichi.com/',
                  isVerified: true,
                  isDefault: defaultPropId === 'prop-prefix',
                  lastSyncedAt: null,
                  matchesConfiguredDomain: true
                }
              ],
              defaultProperty: {
                id: defaultPropId,
                propertyUri:
                  defaultPropId === 'prop-domain'
                    ? 'sc-domain:yassinechouraichi.com'
                    : 'https://www.yassinechouraichi.com/',
                isVerified: true,
                isDefault: true,
                lastSyncedAt: null,
                matchesConfiguredDomain: true
              },
              recentSyncLogs: []
            }
          }),
          { status: 200 }
        );
      }

      if (url.includes('/api/v1/admin/gsc/properties/prop-prefix/default')) {
        defaultPropId = 'prop-prefix';
        return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
      }

      if (url.endsWith('/api/v1/admin/gsc/sync')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              propertyUri: 'https://www.yassinechouraichi.com/',
              windowDays: 28,
              pageRowsImported: 4,
              queryRowsImported: 8,
              matchedPages: 3
            }
          }),
          { status: 200 }
        );
      }

      return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
    });

    vi.stubGlobal('fetch', fetchMock);

    const { container } = render(<GscSettingsPanel />);

    expect(await screen.findByText(/Connecté · admin@yassinechouraichi\.com/i)).toBeTruthy();
    expect(screen.getByText(/OAuth actif · yassinechouraichi\.com/i)).toBeTruthy();
    expect(screen.getByText('sc-domain:yassinechouraichi.com')).toBeTruthy();

    // Must never render JSON upload, secret inputs, or localhost/127.0.0.1 URLs
    expect(screen.queryByTestId('gsc-json-file-input')).toBeNull();
    expect(screen.queryByTestId('gsc-json-textarea')).toBeNull();
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(container.textContent).not.toMatch(/localhost|127\.0\.0\.1/i);

    // Switch default property
    const radios = screen.getAllByRole('radio') as HTMLInputElement[];
    expect(radios[0].checked).toBe(true);
    fireEvent.click(radios[1]);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/admin/gsc/properties/prop-prefix/default',
        expect.objectContaining({ method: 'PATCH' })
      );
    });

    // Trigger manual sync
    fireEvent.click(screen.getByTestId('gsc-sync-now-btn'));
    expect(await screen.findByText(/Synchronisation 28j réussie/i)).toBeTruthy();
  });
});
