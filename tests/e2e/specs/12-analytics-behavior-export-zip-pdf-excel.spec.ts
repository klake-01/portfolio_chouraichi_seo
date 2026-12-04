import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { BehaviorAnalyticsPage } from '../pages/BehaviorAnalyticsPage';

const API_BASE = (process.env.E2E_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';
const ARTIFACTS_DIR = process.env.E2E_ARTIFACTS_DIR || 'test-results/screenshots';

const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

async function readDownloadBuffer(download: import('@playwright/test').Download): Promise<Buffer> {
  const filePath = await download.path();
  if (filePath) return fs.readFileSync(filePath);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

test.describe('Phase 12 Quality Gate: Analytics & Behavior Branded ZIP Export (PDF + Excel) & Full E2E', () => {
  test('Exports branded ZIP (PDF + Excel), validates UI/PDF/Excel parity, logo/colors visual QA, formula safety, scoped/empty exports & a11y', async ({
    page,
    request
  }) => {
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const ts = Date.now();
    const todayIso = new Date().toISOString().slice(0, 10);
    const maliciousLabel = `=HYPERLINK("http://evil.invalid","e2e-${ts}")`;
    const funnelName = `E2E Export Funnel ${ts}`;
    let createdFunnelId: string | null = null;
    let adminCookie = '';

    // 1. Security & validation gates
    const unauthRes = await request.post(`${API_BASE}/api/v1/admin/behavior/export`, {
      data: { scope: 'full' }
    });
    expect(unauthRes.status()).toBe(401);

    const loginRes = await request.post(`${API_BASE}/api/v1/auth/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }
    });
    expect(loginRes.status()).toBe(200);
    const cookieHeader = loginRes.headers()['set-cookie'] || '';
    const cookieMatch = cookieHeader.match(/session_token=[^;]+/);
    expect(cookieMatch).toBeTruthy();
    adminCookie = cookieMatch![0];

    const badRangeRes = await request.post(`${API_BASE}/api/v1/admin/behavior/export`, {
      headers: { Cookie: adminCookie },
      data: { from: '2026-12-10', to: '2026-12-01', scope: 'full' }
    });
    expect(badRangeRes.status()).toBe(400);

    try {
      // 2. Seed realistic non-bot consent-gated sessions + synthetic funnel
      const baseTs = Date.now() - 180_000;
      const desktopCollect = await request.post(`${API_BASE}/api/v1/analytics/collect`, {
        headers: { 'User-Agent': DESKTOP_UA },
        data: {
          consent: true,
          events: [
            {
              name: 'page_view',
              ts: baseTs,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/blog/delai-seo/',
              pageType: 'blog_article',
              source: 'organic',
              sourceDetail: 'google.com',
              landingPage: '/blog/delai-seo/'
            },
            {
              name: 'blog_article_read',
              ts: baseTs + 25_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/blog/delai-seo/',
              pageType: 'blog_article',
              source: 'organic',
              landingPage: '/blog/delai-seo/'
            },
            {
              name: 'page_view',
              ts: baseTs + 35_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              landingPage: '/blog/delai-seo/'
            },
            {
              name: 'scroll_depth',
              ts: baseTs + 40_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              properties: { percent: 25 }
            },
            {
              name: 'scroll_depth',
              ts: baseTs + 45_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              properties: { percent: 50 }
            },
            {
              name: 'scroll_depth',
              ts: baseTs + 50_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              properties: { percent: 75 }
            },
            {
              name: 'section_view',
              ts: baseTs + 52_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              properties: { section: 'hero' }
            },
            {
              name: 'cta_click',
              ts: baseTs + 55_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'organic',
              properties: { label: maliciousLabel }
            },
            {
              name: 'page_view',
              ts: baseTs + 65_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/book-a-call/',
              pageType: 'conversion',
              source: 'organic',
              landingPage: '/blog/delai-seo/'
            },
            {
              name: 'contact_form_start',
              ts: baseTs + 70_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/book-a-call/',
              pageType: 'conversion',
              source: 'organic'
            },
            {
              name: 'contact_form_submit',
              ts: baseTs + 95_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/book-a-call/',
              pageType: 'conversion',
              source: 'organic'
            },
            {
              name: 'contact_form_success',
              ts: baseTs + 96_000,
              sessionId: `e2e-s1-${ts}`,
              visitorId: `e2e-v1-${ts}`,
              path: '/book-a-call/',
              pageType: 'conversion',
              source: 'organic'
            },
            {
              name: 'page_view',
              ts: baseTs + 10_000,
              sessionId: `e2e-s3-${ts}`,
              visitorId: `e2e-v3-${ts}`,
              path: '/seo/',
              pageType: 'hub',
              source: 'organic',
              landingPage: '/seo/'
            }
          ]
        }
      });
      expect(desktopCollect.status()).toBe(204);

      const mobileCollect = await request.post(`${API_BASE}/api/v1/analytics/collect`, {
        headers: { 'User-Agent': MOBILE_UA },
        data: {
          consent: true,
          events: [
            {
              name: 'page_view',
              ts: baseTs + 15_000,
              sessionId: `e2e-s2-${ts}`,
              visitorId: `e2e-v2-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'direct',
              landingPage: '/seo/audit-seo/',
              viewport: 390
            },
            {
              name: 'scroll_depth',
              ts: baseTs + 28_000,
              sessionId: `e2e-s2-${ts}`,
              visitorId: `e2e-v2-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'direct',
              viewport: 390,
              properties: { percent: 25 }
            },
            {
              name: 'whatsapp_click',
              ts: baseTs + 35_000,
              sessionId: `e2e-s2-${ts}`,
              visitorId: `e2e-v2-${ts}`,
              path: '/seo/audit-seo/',
              pageType: 'service',
              source: 'direct',
              viewport: 390
            }
          ]
        }
      });
      expect(mobileCollect.status()).toBe(204);

      const funnelRes = await request.post(`${API_BASE}/api/v1/admin/behavior/funnels`, {
        headers: { Cookie: adminCookie },
        data: {
          name: funnelName,
          steps: [
            { type: 'event', value: 'page_view', label: 'Visite initiale' },
            { type: 'page', value: '/seo/audit-seo/', match: 'exact', label: 'Page Audit SEO' },
            { type: 'event', value: 'contact_form_success', label: 'Demande reçue' }
          ],
          filters: {}
        }
      });
      expect(funnelRes.status()).toBe(201);
      createdFunnelId = (await funnelRes.json()).data.id;

      // 3. Navigate Admin -> ANALYTICS & BEHAVIOR -> Vue d'ensemble
      const behavior = new BehaviorAnalyticsPage(page);
      await behavior.gotoAdminAndLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
      await behavior.openBehaviorView('overview');

      // Read live KPIs from UI for strict parity assertions
      const uiVisitors = Number(
        (await page.getByTestId('kpi-visitors').locator('p').nth(1).innerText()).replace(/\D/g, '')
      );
      const uiSessions = Number(
        (await page.getByTestId('kpi-sessions').locator('p').nth(1).innerText()).replace(/\D/g, '')
      );
      expect(uiVisitors).toBeGreaterThanOrEqual(3);
      expect(uiSessions).toBeGreaterThanOrEqual(3);

      // Open Export Modal and verify UI/UX
      await behavior.openExportModal();
      const modal = page.getByTestId('behavior-export-modal');
      await expect(modal).toContainText('Rapport PDF éditorial (.pdf)');
      await expect(modal).toContainText('Classeur Excel structuré (.xlsx)');
      await expect(modal).toContainText('Filtres actifs appliqués');

      const fullDownload = await behavior.triggerExportAndWaitForDownload({ scope: 'full' });
      expect(fullDownload.suggestedFilename()).toMatch(
        /^yassinechouraichi-analytics-behavior_complet_\d{4}-\d{2}-\d{2}_to_\d{4}-\d{2}-\d{2}\.zip$/
      );
      await expect(page.getByTestId('behavior-export-success')).toContainText(fullDownload.suggestedFilename());

      // 4. Parse ZIP archive and verify exact 2 entries
      const zipBuffer = await readDownloadBuffer(fullDownload);
      const zip = await JSZip.loadAsync(zipBuffer);
      const entries = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
      expect(entries).toHaveLength(2);
      const pdfEntryName = entries.find((n) => /^rapport-analytics-behavior_.*\.pdf$/.test(n));
      const xlsxEntryName = entries.find((n) => /^donnees-analytics-behavior_.*\.xlsx$/.test(n));
      expect(pdfEntryName).toBeTruthy();
      expect(xlsxEntryName).toBeTruthy();

      const pdfBuffer = await zip.file(pdfEntryName!)!.async('nodebuffer');
      const xlsxBuffer = await zip.file(xlsxEntryName!)!.async('nodebuffer');
      expect(pdfBuffer.length).toBeGreaterThan(5000);
      expect(xlsxBuffer.length).toBeGreaterThan(3000);

      // 5. Deep Branded PDF Verification (pdfjs-dist)
      expect(pdfBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      const pdfDoc = await pdfjsLib.getDocument({
        data: new Uint8Array(pdfBuffer),
        useSystemFonts: true
      }).promise;
      expect(pdfDoc.numPages).toBeGreaterThanOrEqual(2);

      let fullPdfText = '';
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        const pdfPage = await pdfDoc.getPage(p);
        const content = await pdfPage.getTextContent();
        fullPdfText +=
          '\n' +
          content.items
            .map((it: any) => ('str' in it ? it.str : ''))
            .join(' ');
      }

      expect(fullPdfText).toContain('Y.CHOURAICHI');
      expect(fullPdfText).toContain('Rapport Analytics & Behavior');
      expect(fullPdfText).toContain(todayIso);
      expect(fullPdfText).toContain('Sources de trafic');
      expect(fullPdfText).toContain('Performance des pages');
      expect(fullPdfText).toContain('Funnels de conversion');
      expect(fullPdfText).toContain(funnelName);
      expect(fullPdfText).toContain('Parcours utilisateurs');
      expect(fullPdfText).toContain('Événements suivis');
      expect(fullPdfText).toContain('Conversions');
      expect(fullPdfText).toContain('Méthodologie & Conformité RGPD');
      expect(fullPdfText).toContain(`Page 1 / ${pdfDoc.numPages}`);
      expect(fullPdfText).toContain(`Page 2 / ${pdfDoc.numPages}`);
      // Zero emojis anywhere in PDF
      expect(/\p{Extended_Pictographic}/u.test(fullPdfText)).toBe(false);

      // Verify Page 1 operator list actually draws embedded logo PNG XObject
      const page1 = await pdfDoc.getPage(1);
      const ops = await page1.getOperatorList();
      expect(ops.fnArray.includes(pdfjsLib.OPS.paintImageXObject)).toBe(true);

      // 6. Deep Excel Verification (xlsx)
      const wb = XLSX.read(xlsxBuffer, { type: 'buffer' });
      expect(wb.SheetNames).toEqual([
        '01_Synthese',
        '02_Tendance_Journaliere',
        '03_Pages',
        '04_Sessions',
        '05_Heatmaps_Scroll',
        '06_Funnels',
        '07_Parcours',
        '08_Evenements',
        '09_Conversions_Leads'
      ]);

      const synSheet = wb.Sheets['01_Synthese'];
      const synRows = XLSX.utils.sheet_to_json<Array<unknown>>(synSheet, { header: 1 });
      const visitorsRow = synRows.find((r) => r[0] === 'Visiteurs uniques');
      const sessionsRow = synRows.find((r) => r[0] === 'Sessions');
      expect(visitorsRow?.[1]).toBe(uiVisitors);
      expect(sessionsRow?.[1]).toBe(uiSessions);

      const funnelsRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets['06_Funnels'], { range: 3 });
      expect(JSON.stringify(funnelsRows)).toContain(funnelName);

      // Formula injection neutralization check across 05_Heatmaps_Scroll & 08_Evenements
      let foundEscapedPayload = false;
      for (const sheetName of ['05_Heatmaps_Scroll', '08_Evenements']) {
        const sheet = wb.Sheets[sheetName];
        for (const addr of Object.keys(sheet)) {
          if (addr.startsWith('!')) continue;
          const cell = sheet[addr];
          if (typeof cell?.v === 'string' && cell.v.includes(`e2e-${ts}`)) {
            expect(cell.f).toBeUndefined();
            expect(cell.v.startsWith("'=HYPERLINK")).toBe(true);
            foundEscapedPayload = true;
          }
        }
      }
      expect(foundEscapedPayload).toBe(true);

      // 7. Scoped & Filtered Export (Pages + device=mobile + Vue actuelle uniquement)
      await behavior.closeExportModal();
      await behavior.openBehaviorView('pages');
      await behavior.selectDevice('mobile');
      await page.waitForTimeout(400);
      await behavior.openExportModal();
      const scopedDownload = await behavior.triggerExportAndWaitForDownload({ scope: 'current_view' });
      expect(scopedDownload.suggestedFilename()).toContain('_pages_');
      const scopedZip = await JSZip.loadAsync(await readDownloadBuffer(scopedDownload));
      const scopedXlsxName = Object.keys(scopedZip.files).find((n) => n.endsWith('.xlsx'))!;
      const scopedWb = XLSX.read(await scopedZip.file(scopedXlsxName)!.async('nodebuffer'), { type: 'buffer' });
      expect(scopedWb.SheetNames).toEqual(['01_Synthese', '02_Tendance_Journaliere', '03_Pages']);
      const scopedSynRows = XLSX.utils.sheet_to_json<Array<unknown>>(scopedWb.Sheets['01_Synthese'], { header: 1 });
      const scopedSessionsRow = scopedSynRows.find((r) => r[0] === 'Sessions');
      expect(Number(scopedSessionsRow?.[1])).toBeLessThan(uiSessions);
      await behavior.closeExportModal();

      // 8. Empty-Period Export Resilience (2020-01-01 to 2020-01-07)
      await behavior.selectDevice('');
      await behavior.openBehaviorView('overview');
      await behavior.setDateRange('2020-01-01', '2020-01-07');
      await page.waitForTimeout(400);
      await behavior.openExportModal();
      const emptyDownload = await behavior.triggerExportAndWaitForDownload({ scope: 'full' });
      const emptyZip = await JSZip.loadAsync(await readDownloadBuffer(emptyDownload));
      const emptyPdfName = Object.keys(emptyZip.files).find((n) => n.endsWith('.pdf'))!;
      const emptyPdfBuf = await emptyZip.file(emptyPdfName)!.async('nodebuffer');
      expect(emptyPdfBuf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      const emptyPdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(emptyPdfBuf) }).promise;
      const emptyP1Text = (await (await emptyPdfDoc.getPage(1)).getTextContent()).items
        .map((it: any) => ('str' in it ? it.str : ''))
        .join(' ');
      expect(emptyP1Text).toContain('Aucune session');
      await behavior.closeExportModal();

      // 9. Mobile Responsive (390x844) & Axe Accessibility Gate
      await behavior.setDateRange(todayIso, todayIso);
      await behavior.expectZeroHorizontalOverflowOnMobile();
      const exportBtnBox = await page.getByTestId('behavior-export-open').boundingBox();
      expect(exportBtnBox).toBeTruthy();
      expect(exportBtnBox!.height).toBeGreaterThanOrEqual(44);

      await behavior.openExportModal();
      const modalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(modalOverflow).toBeLessThanOrEqual(1);

      const axe = await new AxeBuilder({ page })
        .include('[data-testid="behavior-export-modal"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const blocking = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(blocking).toEqual([]);
      await behavior.closeExportModal();

      // 10. Visual PDF QA Render (Page 1 & Page 2 via same-origin helper route)
      const pdfJsPath = path.resolve('node_modules/pdfjs-dist/build/pdf.min.mjs');
      const pdfWorkerPath = path.resolve('node_modules/pdfjs-dist/build/pdf.worker.min.mjs');
      const pdfBase64 = pdfBuffer.toString('base64');
      await page.route('**/__e2e_pdf_qa__/*', async (route) => {
        const url = route.request().url();
        if (url.endsWith('/viewer.html')) {
          return route.fulfill({
            status: 200,
            contentType: 'text/html; charset=utf-8',
            body: `<!doctype html><html><body style="margin:16px;background:#eee">
              <canvas id="p1"></canvas><canvas id="p2"></canvas>
              <script type="module">
                try {
                  const pdfjsLib = await import('/__e2e_pdf_qa__/pdf.min.mjs');
                  pdfjsLib.GlobalWorkerOptions.workerSrc = '/__e2e_pdf_qa__/pdf.worker.min.mjs';
                  const bin = Uint8Array.from(atob('${pdfBase64}'), (ch) => ch.charCodeAt(0));
                  const doc = await pdfjsLib.getDocument({ data: bin }).promise;
                  async function draw(n, id) {
                    if (n > doc.numPages) return;
                    const p = await doc.getPage(n);
                    const vp = p.getViewport({ scale: 1.5 });
                    const c = document.getElementById(id);
                    c.width = vp.width; c.height = vp.height;
                    await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
                    c.dataset.ready = '1';
                  }
                  await draw(1, 'p1');
                  await draw(2, 'p2');
                  window.__PDF_QA_DONE = true;
                } catch (err) {
                  window.__PDF_QA_ERROR = String(err && err.stack ? err.stack : err);
                }
              </script></body></html>`
          });
        }
        if (url.endsWith('/pdf.min.mjs')) {
          return route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: fs.readFileSync(pdfJsPath) });
        }
        if (url.endsWith('/pdf.worker.min.mjs')) {
          return route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: fs.readFileSync(pdfWorkerPath) });
        }
        return route.continue();
      });

      await page.setViewportSize({ width: 1200, height: 1400 });
      await page.goto('/__e2e_pdf_qa__/viewer.html');
      await page.waitForFunction(
        () => Boolean((window as any).__PDF_QA_DONE || (window as any).__PDF_QA_ERROR),
        undefined,
        { timeout: 20000 }
      );
      const pdfQaErr = await page.evaluate(() => (window as any).__PDF_QA_ERROR || null);
      expect(pdfQaErr).toBeNull();

      fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
      await page.locator('#p1').screenshot({ path: `${ARTIFACTS_DIR}/behavior_export_pdf_page1.png` });
      await page.locator('#p2').screenshot({ path: `${ARTIFACTS_DIR}/behavior_export_pdf_page2.png` });

      // Sample RGBA pixels on Page 1 canvas to verify brand colors (#171B19 obsidian, #92CC64 mint, #276A3C deep green)
      const colorStats = await page.evaluate(() => {
        const c = document.getElementById('p1') as HTMLCanvasElement;
        const ctx = c.getContext('2d')!;
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let nonWhite = 0;
        let obsidian = 0;
        let mint = 0;
        let deep = 0;
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (r < 245 || g < 245 || b < 245) nonWhite++;
          if (Math.abs(r - 0x17) <= 6 && Math.abs(g - 0x1b) <= 6 && Math.abs(b - 0x19) <= 6) obsidian++;
          if (Math.abs(r - 0x92) <= 10 && Math.abs(g - 0xcc) <= 10 && Math.abs(b - 0x64) <= 10) mint++;
          if (Math.abs(r - 0x27) <= 10 && Math.abs(g - 0x6a) <= 10 && Math.abs(b - 0x3c) <= 10) deep++;
        }
        return { nonWhite, obsidian, mint, deep };
      });
      expect(colorStats.nonWhite).toBeGreaterThan(5000);
      expect(colorStats.obsidian).toBeGreaterThan(500);
      expect(colorStats.mint).toBeGreaterThan(50);
      expect(colorStats.deep).toBeGreaterThan(20);

      expect(consoleErrors).toEqual([]);
    } finally {
      if (createdFunnelId && adminCookie) {
        await request
          .delete(`${API_BASE}/api/v1/admin/behavior/funnels/${createdFunnelId}`, {
            headers: { Cookie: adminCookie }
          })
          .catch(() => undefined);
      }
    }
  });
});
