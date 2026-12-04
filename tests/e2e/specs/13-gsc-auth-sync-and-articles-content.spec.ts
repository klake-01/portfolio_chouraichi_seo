import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { GscAdminPage } from '../pages/GscAdminPage';

const API_BASE = (process.env.E2E_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const SCREENSHOTS_DIR = 'test-results/screenshots';

test.describe('Phase 13 E2E: Settings UI/UX, Production GSC OAuth Auth & ARTICLES & CONTENU Assignment', () => {
  test('Verifies server production GSC OAuth config, full Settings UI/UX layout + screenshots, and zero localhost leakage', async ({
    page,
    request
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // Security probe: protected GSC routes reject unauthenticated access
    const unauthStatus = await request.get(`${API_BASE}/api/v1/admin/gsc/status`);
    expect(unauthStatus.status()).toBe(401);

    const loginRes = await request.post(`${API_BASE}/api/v1/auth/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    });
    expect(loginRes.status()).toBe(200);
    const cookieHeader = loginRes.headers()['set-cookie'] || '';
    const adminCookie = cookieHeader.match(/session_token=[^;]+/)![0];

    // Check production GSC OAuth configuration (real ENV config must be active & never localhost)
    const statusRes = await request.get(`${API_BASE}/api/v1/admin/gsc/status`, {
      headers: { Cookie: adminCookie }
    });
    expect(statusRes.status()).toBe(200);
    const statusJson = (await statusRes.json()) as {
      data: {
        configuredSiteUrl: string;
        oauthConfig: { configured: boolean; clientId: string; redirectUri: string; source: string };
      };
    };

    expect(statusJson.data.configuredSiteUrl).toBe('https://www.yassinechouraichi.com');
    expect(statusJson.data.oauthConfig.configured).toBe(true);
    expect(statusJson.data.oauthConfig.redirectUri).toBe(
      'https://www.yassinechouraichi.com/api/auth/google/callback'
    );
    expect(statusJson.data.oauthConfig.clientId).toMatch(/\.apps\.googleusercontent\.com$/);
    expect(JSON.stringify(statusJson)).not.toMatch(/localhost|127\.0\.0\.1/i);

    // Check /oauth/start builds the exact Google OAuth URL targeting production domain
    const startRes = await request.post(`${API_BASE}/api/v1/admin/gsc/oauth/start`, {
      headers: { Cookie: adminCookie, 'Content-Type': 'application/json' },
      data: { returnTo: '/my-admin-portfolio-dashboard?cmsTab=settings' }
    });
    expect(startRes.status()).toBe(200);
    const startJson = (await startRes.json()) as { data: { authUrl: string } };
    const parsedAuth = new URL(startJson.data.authUrl);
    expect(parsedAuth.origin).toBe('https://accounts.google.com');
    expect(parsedAuth.searchParams.get('redirect_uri')).toBe(
      'https://www.yassinechouraichi.com/api/auth/google/callback'
    );
    expect(parsedAuth.searchParams.get('client_id')).toBe(statusJson.data.oauthConfig.clientId);
    expect(parsedAuth.searchParams.get('scope')).toContain('webmasters.readonly');
    expect(parsedAuth.searchParams.get('access_type')).toBe('offline');
    expect(startJson.data.authUrl).not.toMatch(/localhost|127\.0\.0\.1/i);

    // UI/UX inspection across full Settings at 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    const gscAdmin = new GscAdminPage(page);
    await gscAdmin.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
    await gscAdmin.openSettingsGsc();

    const settingsPage = page.getByTestId('settings-page');
    const gscPanel = page.getByTestId('gsc-settings-panel');
    await expect(gscPanel).toBeVisible();
    await expect(gscPanel).toContainText('yassinechouraichi.com');

    // No JSON upload/paste/secret inputs anywhere in GSC settings, and zero localhost strings
    await expect(gscPanel.locator('input[type="file"]')).toHaveCount(0);
    await expect(gscPanel.locator('textarea')).toHaveCount(0);
    await expect(gscPanel.getByTestId('gsc-json-file-input')).toHaveCount(0);
    expect(await settingsPage.innerText()).not.toMatch(/localhost|127\.0\.0\.1/i);

    // Geometry check 1: both password inputs in Security sit on identical vertical baseline
    const newPwBox = await page.locator('#settings-new-password').boundingBox();
    const confirmPwBox = await page.locator('#settings-confirm-password').boundingBox();
    expect(newPwBox).not.toBeNull();
    expect(confirmPwBox).not.toBeNull();
    expect(Math.abs(newPwBox!.y - confirmPwBox!.y)).toBeLessThanOrEqual(2);

    // Geometry check 2: all 3 Infrastructure card labels render single-line cleanly
    const infraHeights = await page.locator('#settings-infrastructure li span.whitespace-nowrap').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().height)
    );
    expect(infraHeights.length).toBe(3);
    for (const h of infraHeights) {
      expect(h).toBeLessThanOrEqual(24);
    }

    // Geometry check 3: 0px horizontal overflow desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBeLessThanOrEqual(0);

    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'settings-desktop-1440.png'),
      fullPage: true
    });

    // Mobile 390x844 layout & screenshot
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/my-admin-portfolio-dashboard?cmsTab=settings#settings-gsc', { waitUntil: 'networkidle' });
    await gscPanel.waitFor({ state: 'visible', timeout: 15000 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBeLessThanOrEqual(0);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'settings-mobile-390.png'),
      fullPage: true
    });

    expect(pageErrors).toEqual([]);
  });

  test('Isolated mock GSC sync, ARTICLES & CONTENU keyword assignment, cannibalization & cleanup (never alters real credentials)', async ({
    page,
    request
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const loginRes = await request.post(`${API_BASE}/api/v1/auth/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    });
    expect(loginRes.status()).toBe(200);
    const adminCookie = (loginRes.headers()['set-cookie'] || '').match(/session_token=[^;]+/)![0];

    const initialStatusRes = await request.get(`${API_BASE}/api/v1/admin/gsc/status`, {
      headers: { Cookie: adminCookie }
    });
    const initialStatus = (await initialStatusRes.json()) as {
      data: { connection: { googleAccountEmail: string; status: string } | null };
    };
    const hasRealConnectedAccount =
      Boolean(initialStatus.data.connection) &&
      initialStatus.data.connection?.status === 'CONNECTED' &&
      !initialStatus.data.connection.googleAccountEmail.includes('e2e-');

    if (hasRealConnectedAccount) {
      test.skip(true, 'Real Google Search Console account already connected; skipping isolated mock sync.');
      return;
    }

    const ts = Date.now();
    const mockClientId = `e2e-mock-gsc-${ts}.apps.googleusercontent.com`;
    const mockSecret = `mock-secret-${ts}`;
    let assignedPageId: string | null = null;
    let assignedKeywordId: string | null = null;

    const gscAdmin = new GscAdminPage(page);

    try {
      await gscAdmin.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
      const currentOrigin = new URL(page.url()).origin;

      // Temporarily register mock OAuth credentials via admin API for end-to-end callback & sync test
      const putMock = await request.put(`${API_BASE}/api/v1/admin/gsc/oauth-config`, {
        headers: { Cookie: adminCookie, 'Content-Type': 'application/json' },
        data: {
          rawJson: JSON.stringify({
            web: {
              client_id: mockClientId,
              project_id: 'e2e-seo-gsc',
              client_secret: mockSecret,
              redirect_uris: [`${currentOrigin}/api/auth/google/callback`]
            }
          }),
          preferredRedirectUri: `${currentOrigin}/api/auth/google/callback`
        }
      });
      expect(putMock.status()).toBe(200);

      await gscAdmin.openSettingsGsc();
      await page.getByTestId('gsc-connect-btn').click();
      await page.waitForURL(/cmsTab=settings.*#settings-gsc/, { timeout: 15000 });
      await expect(page.getByTestId('gsc-settings-panel')).toContainText('e2e-seo-admin@yassinechouraichi.com');

      const propList = page.getByTestId('gsc-property-list');
      await expect(propList).toContainText('sc-domain:yassinechouraichi.com');
      const radios = propList.locator('input[type="radio"]');
      await expect(radios.first()).toBeChecked();
      await expect(radios.last()).toBeDisabled();

      await page.getByTestId('gsc-sync-now-btn').click();
      await expect(page.getByTestId('gsc-settings-panel')).toContainText(/Synchronisation 28j réussie/i, {
        timeout: 15000
      });

      // Verify ARTICLES & CONTENU -> Search Console
      await gscAdmin.openCmsSearchConsole();
      const view = page.getByTestId('gsc-search-console-view');
      await expect(view).toContainText('sc-domain:yassinechouraichi.com');
      await expect(view).toContainText('288');

      // Inspect /seo/audit-seo and assign unassigned query as Secondary
      await page.locator('[data-testid^="gsc-inspect-page-/seo/audit-seo"]').first().click();
      const drawer = page.getByTestId('gsc-page-detail-drawer');
      await expect(drawer).toBeVisible();
      await expect(drawer).toContainText('prix audit seo technique');

      const [assignRes] = await Promise.all([
        page.waitForResponse(
          (res) => res.url().includes('/api/v1/admin/pages/') && res.url().includes('/keywords') && res.request().method() === 'POST'
        ),
        page.getByTestId('assign-secondary-prix audit seo technique').click()
      ]);
      const assignJson = (await assignRes.json()) as {
        data: { sitePageId: string; keywordId: string };
      };
      assignedPageId = assignJson.data.sitePageId;
      assignedKeywordId = assignJson.data.keywordId;

      await page.getByLabel('Fermer le panneau').click();

      // Reload & confirm assignment persists
      await page.reload({ waitUntil: 'networkidle' });
      await gscAdmin.openCmsSearchConsole();
      await page.locator('[data-testid^="gsc-inspect-page-/seo/audit-seo"]').first().click();
      await expect(page.getByTestId('gsc-page-detail-drawer')).toContainText('Secondaire');
      await page.getByLabel('Fermer le panneau').click();

      await page.getByTestId('gsc-tab-queries').click();
      await expect(view).toContainText('consultant seo maroc');

      await page.getByTestId('gsc-tab-opportunities').click();
      await expect(view).toContainText('Concurrence réelle Search Console');
      await expect(view).toContainText('/seo/referencement-local');
      await expect(view).toContainText('/legacy-untracked-landing');

      // Inventory enrichment check
      await gscAdmin.openCmsKeywords();
      await page.getByTestId('kpi-inventory-pages').click();
      await page.getByTestId('inventory-search-input').fill('/seo/audit-seo');
      await page.locator('[data-testid^="inventory-row-"]').first().click();
      await expect(page.getByTestId('inventory-panel')).toContainText('prix audit seo technique');

      // Mobile viewport check
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/my-admin-portfolio-dashboard?cmsTab=cms-gsc', { waitUntil: 'networkidle' });
      await page.getByTestId('gsc-search-console-view').waitFor({ state: 'visible', timeout: 15000 });
      const gscOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(gscOverflow).toBeLessThanOrEqual(0);

      expect(pageErrors).toEqual([]);
    } finally {
      if (assignedPageId && assignedKeywordId) {
        await request.delete(`${API_BASE}/api/v1/admin/pages/${assignedPageId}/keywords/${assignedKeywordId}`, {
          headers: { Cookie: adminCookie }
        });
        await request.delete(`${API_BASE}/api/v1/admin/keywords/${assignedKeywordId}`, {
          headers: { Cookie: adminCookie }
        });
      }
      await request.post(`${API_BASE}/api/v1/admin/gsc/disconnect`, {
        headers: { Cookie: adminCookie },
        data: { purgeData: true }
      });
      await request.delete(`${API_BASE}/api/v1/admin/gsc/oauth-config`, {
        headers: { Cookie: adminCookie }
      });
    }
  });
});
