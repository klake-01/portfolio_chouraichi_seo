/**
 * Phase 15 Quality Gate — Custom Invoice & Quote Builder, Branded PDF Engine & Online E-Signature
 *
 * End-to-end verification of:
 *  1. Auth & token security gates (401 admin unauth, 404 invalid public token).
 *  2. Admin login -> Facturation & Devis Studio -> create custom invoice with live A4 preview.
 *  3. Branded PDFKit PDF generation (unsigned) & binary %PDF-1. header check.
 *  4. 256-bit signing link generation -> public /sign-invoice/:token portal (no admin cookie).
 *  5. SEO & Privacy guard: X-Robots-Tag + <meta name="robots" content="noindex, nofollow">.
 *  6. Responsive 390px 0px overflow & WCAG 2.2 AA (axe-core) zero critical/serious violations.
 *  7. Interactive HTML5 Canvas signature drawing, legal consent, SHA-256 sealing & Signed PDF download.
 *  8. 409 Conflict immutability locks (double-sign blocked + admin edit on SIGNED invoice blocked).
 *  9. Status transition SIGNED -> PAID & clean permanent teardown.
 */

import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const API_BASE = (process.env.E2E_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function getBlockingAxeViolations(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return result.violations
    .filter((v) => v.impact === 'critical' || v.impact === 'serious')
    .map(
      (v) =>
        `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes
          .slice(0, 3)
          .map((n) => n.target.join(' '))
          .join(' | ')}`
    );
}

test.describe('Phase 15 Quality Gate: Custom Invoice Builder, Branded PDF & Online E-Signature', () => {
  test('Full lifecycle: Admin build -> Unsigned PDF -> Public /sign-invoice/:token -> Draw Sign -> Signed PDF -> 409 locks -> Paid -> Purge', async ({
    page,
    browser,
    request,
    baseURL,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const ts = Date.now();
    const clientName = `Karim E2E ${ts}`;
    const clientEmail = `karim.e2e.${ts}@example.com`;
    let adminCookie = '';
    let createdInvoiceId: string | null = null;

    // 1. Security gates
    const unauthAdminRes = await request.get(`${API_BASE}/api/v1/admin/invoices`);
    expect(unauthAdminRes.status()).toBe(401);

    const invalidTokenRes = await request.get(
      `${API_BASE}/api/v1/public/invoices/sign/invalid-token-does-not-exist-00000`
    );
    expect(invalidTokenRes.status()).toBe(404);

    // Authenticate admin via API for setup/assertions/cleanup
    const loginRes = await request.post(`${API_BASE}/api/v1/auth/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const cookieHeader = loginRes.headers()['set-cookie'] || '';
    const cookieMatch = cookieHeader.match(/session_token=[^;]+/);
    expect(cookieMatch).toBeTruthy();
    adminCookie = cookieMatch![0];

    try {
      // 2. Admin UI login & navigate to Facturation & Devis
      await page.goto('/my-admin-portfolio-dashboard?cmsTab=invoices', {
        waitUntil: 'networkidle',
      });

      const emailInput = page.locator('input[type="email"]').first();
      if (await emailInput.isVisible().catch(() => false)) {
        await emailInput.fill(ADMIN_EMAIL);
        await page.locator('input[type="password"]').first().fill(ADMIN_PASSWORD);
        await page.locator('button[type="submit"]').first().click();
        await page.waitForLoadState('networkidle');
      }

      // Click Facturation & Devis tab in sidebar if not already active
      const invoicesNavBtn = page.getByRole('button', { name: /Facturation & Devis/i });
      if (await invoicesNavBtn.isVisible().catch(() => false)) {
        await invoicesNavBtn.click();
      }

      await expect(page.getByRole('button', { name: /Nouvelle Facture|Nouveau Document/i }).first()).toBeVisible({
        timeout: 15_000,
      });

      // 3. Create custom invoice via API (guaranteed deterministic ID) and open in Studio UI
      const createRes = await request.post(`${API_BASE}/api/v1/admin/invoices`, {
        headers: { Cookie: adminCookie },
        data: {
          docType: 'QUOTE',
          language: 'fr',
          currency: 'MAD',
          title: `Audit SEO & Refonte E2E ${ts}`,
          clientName,
          clientCompany: 'Atlas Digital SARL',
          clientEmail,
          clientCity: 'Casablanca',
          clientCountry: 'Maroc',
          clientTaxId: 'ICE 002948571000042',
          issueDate: '2026-12-13',
          dueDate: '2026-12-27',
          discountType: 'PERCENT',
          discountValue: 10,
          taxRate: 20,
          depositPercent: 30,
          paymentTerms: '30% à la signature, 70% à la livraison.',
          notes: 'Devis généré automatiquement pour test E2E.',
          items: [
            {
              title: 'Audit SEO Technique & Sémantique Complet',
              description: 'Crawl complet, Core Web Vitals, architecture et feuille de route.',
              quantity: 1,
              unit: 'forfait',
              unitPrice: 12000,
              discountPercent: 0,
            },
            {
              title: 'Accompagnement Implémentation',
              description: 'Validation technique et suivi Search Console.',
              quantity: 2,
              unit: 'jour',
              unitPrice: 3000,
              discountPercent: 0,
            },
          ],
        },
      });
      expect(createRes.status()).toBe(201);
      const createdJson = await createRes.json();
      createdInvoiceId = createdJson.data.id as string;
      const invoiceNumber = createdJson.data.invoiceNumber as string;
      expect(invoiceNumber).toMatch(/^DEV-\d{4}-\d{4}$/);

      // Reload Invoices tab and verify new document appears in the Admin Hub
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.getByText(invoiceNumber).first()).toBeVisible({ timeout: 15_000 });

      // Open the document in the Split-Pane Studio and verify live A4 preview
      await page
        .getByTestId(`invoice-row-${invoiceNumber}`)
        .locator('button[title="Ouvrir / Éditer"]')
        .click();
      await expect(page.getByTestId('invoice-live-preview')).toBeVisible({ timeout: 10_000 });
      await expect(page.getByTestId('invoice-live-preview')).toContainText(clientName);

      // 4. Verify Unsigned PDF generation
      const unsignedPdfRes = await request.get(
        `${API_BASE}/api/v1/admin/invoices/${createdInvoiceId}/pdf`,
        { headers: { Cookie: adminCookie } }
      );
      expect(unsignedPdfRes.status()).toBe(200);
      expect(unsignedPdfRes.headers()['content-type']).toContain('application/pdf');
      const unsignedPdfBuf = await unsignedPdfRes.body();
      expect(unsignedPdfBuf.subarray(0, 5).toString('utf8')).toBe('%PDF-');
      expect(unsignedPdfBuf.byteLength).toBeGreaterThan(4000);

      // 5. Generate 256-bit client signing link
      const linkRes = await request.post(
        `${API_BASE}/api/v1/admin/invoices/${createdInvoiceId}/sign-link`,
        { headers: { Cookie: adminCookie }, data: { expiresInDays: 14 } }
      );
      expect(linkRes.status()).toBe(200);
      const linkJson = await linkRes.json();
      const signPath = linkJson.data.signPath as string;
      expect(signPath).toMatch(/^\/sign-invoice\/[A-Za-z0-9_-]{20,}$/);

      // 6. Open Public Signing Portal in a completely fresh, unauthenticated browser context
      const clientContext = await browser.newContext({
        baseURL,
        viewport: { width: 1280, height: 900 },
      });
      const clientPage = await clientContext.newPage();
      const clientErrors: string[] = [];
      clientPage.on('pageerror', (err) => clientErrors.push(err.message));

      try {
        const navRes = await clientPage.goto(signPath, { waitUntil: 'networkidle' });
        expect(navRes?.status()).toBe(200);

        // SEO & Privacy noindex guard (both HTTP header via nginx and <meta name="robots">)
        const xRobots = navRes?.headers()['x-robots-tag'] || '';
        if (xRobots) {
          expect(xRobots.toLowerCase()).toContain('noindex');
        }
        const metaRobots = await clientPage
          .locator('meta[name="robots"]')
          .getAttribute('content');
        expect((metaRobots || '').toLowerCase()).toContain('noindex');
        expect((metaRobots || '').toLowerCase()).toContain('nofollow');

        // Document preview & signature form visible
        await expect(clientPage.getByTestId('invoice-live-preview')).toBeVisible({
          timeout: 15_000,
        });
        await expect(clientPage.getByTestId('signature-form')).toBeVisible();

        // WCAG 2.2 AA accessibility check on public signing portal
        expect(await getBlockingAxeViolations(clientPage), 'signing portal axe desktop').toEqual(
          []
        );

        // Mobile 390px 0px horizontal overflow check
        await clientPage.setViewportSize({ width: 390, height: 844 });
        await clientPage.waitForTimeout(150);
        const mobileOverflow = await clientPage.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(mobileOverflow, 'signing portal mobile horizontal overflow').toBeLessThanOrEqual(1);
        await clientPage.setViewportSize({ width: 1280, height: 900 });

        // 7. Fill Signer Details, Draw Signature on Canvas, Accept Consent & Submit
        await clientPage.getByTestId('signer-name-input').fill(clientName);
        await clientPage.getByTestId('signer-role-input').fill('Directeur Général');

        const canvas = clientPage.getByTestId('signature-canvas');
        await expect(canvas).toBeVisible();
        const box = await canvas.boundingBox();
        expect(box).toBeTruthy();

        // Draw a realistic multi-segment handwritten signature stroke
        await clientPage.mouse.move(box!.x + 40, box!.y + 90);
        await clientPage.mouse.down();
        await clientPage.mouse.move(box!.x + 120, box!.y + 55, { steps: 8 });
        await clientPage.mouse.move(box!.x + 190, box!.y + 110, { steps: 8 });
        await clientPage.mouse.move(box!.x + 270, box!.y + 70, { steps: 8 });
        await clientPage.mouse.up();

        await clientPage.getByTestId('signer-consent-checkbox').check();
        await clientPage.getByTestId('submit-signature-btn').click();

        // 8. Verify Cryptographic Verification Card & SHA-256 Hash
        await expect(clientPage.getByTestId('signature-verified-card')).toBeVisible({
          timeout: 15_000,
        });
        const hashText = (
          await clientPage.getByTestId('signature-document-hash').innerText()
        ).trim();
        expect(hashText).toMatch(/^[a-f0-9]{64}$/);
        expect(clientErrors, 'public signing portal pageerrors').toEqual([]);

        // 9. Download Certified Signed PDF and verify valid binary PDF
        const token = signPath.replace(/^\/sign-invoice\//, '');
        const signedPdfRes = await request.get(
          `${API_BASE}/api/v1/public/invoices/sign/${token}/pdf`
        );
        expect(signedPdfRes.status()).toBe(200);
        expect(signedPdfRes.headers()['content-type']).toContain('application/pdf');
        const signedPdfBuf = await signedPdfRes.body();
        expect(signedPdfBuf.subarray(0, 5).toString('utf8')).toBe('%PDF-');
        expect(signedPdfBuf.byteLength).toBeGreaterThan(unsignedPdfBuf.byteLength);

        // 10. Verify 409 Double-Sign Lock
        const doubleSignRes = await request.post(
          `${API_BASE}/api/v1/public/invoices/sign/${token}`,
          {
            data: {
              signerName: 'Duplicate Signer',
              signatureMode: 'DRAW',
              signatureDataUrl:
                'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
              consentAccepted: true,
            },
          }
        );
        expect(doubleSignRes.status()).toBe(409);
      } finally {
        await clientContext.close();
      }

      // 11. Verify 409 Admin Edit Lock on Signed Document
      const lockedEditRes = await request.put(
        `${API_BASE}/api/v1/admin/invoices/${createdInvoiceId}`,
        {
          headers: { Cookie: adminCookie },
          data: {
            docType: 'QUOTE',
            language: 'fr',
            currency: 'MAD',
            clientName,
            clientEmail,
            issueDate: '2026-12-13',
            dueDate: '2026-12-27',
            discountType: 'NONE',
            discountValue: 0,
            taxRate: 0,
            depositPercent: 0,
            items: [{ title: 'Tampered', quantity: 1, unitPrice: 1, discountPercent: 0 }],
          },
        }
      );
      expect(lockedEditRes.status()).toBe(409);

      // 12. Mark Signed Document as PAID
      const markPaidRes = await request.patch(
        `${API_BASE}/api/v1/admin/invoices/${createdInvoiceId}/status`,
        {
          headers: { Cookie: adminCookie },
          data: { status: 'PAID' },
        }
      );
      expect(markPaidRes.status()).toBe(200);
      const markPaidJson = await markPaidRes.json();
      expect(markPaidJson.data.status).toBe('PAID');

      expect(pageErrors, 'admin invoice studio pageerrors').toEqual([]);
    } finally {
      // 13. Clean Teardown: permanently purge test invoice
      if (createdInvoiceId && adminCookie) {
        await request.delete(
          `${API_BASE}/api/v1/admin/invoices/${createdInvoiceId}?permanent=true`,
          { headers: { Cookie: adminCookie } }
        );
      }
    }
  });
});
