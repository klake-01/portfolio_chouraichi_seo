# Test Matrix Specification

| Document Metadata | Details |
|---|---|
| Document Type | Test Execution Matrix |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Test suite mappings per change type, execution commands, validation triggers |

---

## 1. Test Suite Mapping by Change Type

To ensure optimal developer velocity without sacrificing quality, the test matrix defines exactly which suites must be executed based on the nature of code changes:

| Change Category | Target Files Modified | Required Verification Suite | Execution Command | Target SLA |
|---|---|---|---|---|
| **Type or Utility Edit** | `src/types/`, `src/utils/` | TypeScript Strict Check | `npm run lint` | `< 5s` |
| **Component UI Edit** | `src/components/` | TypeScript + Production Build | `npm run lint && npm run build` | `< 15s` |
| **Route / SEO Metadata** | `scripts/seoPlugin.ts`, `src/pages/` | Build + HTML Prerender Check | `npm run build && python scripts/check_html_seo.py` | `< 20s` |
| **Design System / CSS** | `src/index.css`, design tokens | Contrast Check + 320px Viewport | `python scripts/contrast.py` + manual DevTools audit | `< 30s` |
| **E2E Critical Flow** | Modal, Lead Form, Accordion | Playwright Smoke Suite | `npm run test:e2e` | `< 45s` |
| **Analytics & Behavior Export** | `src/pages/admin/behavior/`, `backend/src/services/behavior*`, `backend/src/routes/behavior.ts` | Backend Export Tests + RTL Modal + E2E Spec 12 + Security Gate | `cd backend; node --test dist/tests/behavior*.test.js` · `npm run test:e2e -- tests/e2e/specs/12-analytics-behavior-export-zip-pdf-excel.spec.ts` · `npm run ci:security` | `< 90s` |
| **Google Search Console & Keywords** | `src/pages/admin/settings/GscSettingsPanel.tsx`, `src/pages/admin/cms/GscSearchConsoleView.tsx`, `backend/src/services/gsc*`, `backend/src/routes/cmsGsc.ts` | Backend GSC Tests + Vitest Components + E2E Spec 13 + Security Gate | `cd backend; node --test dist/tests/gsc*.test.js dist/tests/cmsGscRoutes.test.js` · `npx vitest run tests/unit/keywordInsights.test.ts tests/components/GscSettingsPanel.test.tsx tests/components/GscSearchConsoleView.test.tsx` · `npm run test:e2e -- tests/e2e/specs/13-gsc-auth-sync-and-articles-content.spec.ts` · `npm run ci:security` | `< 90s` |
| **Pre-Release Full Suite** | Whole repository | Complete Quality Matrix | Lint + Build + E2E + Validate Docs | `< 90s` |

---

## 2. Execution Protocol & Gating

```mermaid
flowchart TD
    A[Code Modification] --> B{Change Type}
    B -->|Types/Logic| C[npm run lint]
    B -->|UI/Components| D[npm run lint + build]
    B -->|SEO/Routes| E[check_html_seo.py]
    B -->|Release Candidate| F[Full Matrix Run]
    
    C -->|Pass| G[Approve PR]
    D -->|Pass| G
    E -->|Pass| G
    F -->|Pass| H[Tag & Deploy Release]
    
    C -->|Fail| I[Block PR & Fix]
    D -->|Fail| I
    E -->|Fail| I
    F -->|Fail| I
```

---

## 3. Suite Execution Commands

1. **Type Safety & Linting:**
   ```bash
   npm run lint
   ```
2. **Production Bundle & Prerender Build:**
   ```bash
   npm run build
   ```
3. **End-to-End Smoke Suite (Proposed):**
   ```bash
   npm run test:e2e
   ```
4. **WEE Architectural Documentation Validation:**
   ```bash
   python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs
   ```
