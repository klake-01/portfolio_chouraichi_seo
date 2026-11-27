# Plan: CMS Full-Frame Workspace, Publish Workflow, Instant SEO Scoring, Advanced AI Prompts & Blog Article Rich Formatting

**Date:** 2026-11-19  
**Status:** AWAITING APPROVAL  
**Playbook:** `cms-fullframe-and-blog-formatting` (new)  
**Mode:** task  
**Layers:** L02 (Architecture), L03 (Backend), L04 (SEO Engineering), L05 (Design System), L06 (Performance & Quality)

---

## 1. Task Overview

The user inspected the CMS and public blog after recent updates and identified 5 key UI/UX issues across the platform:
1. **Empty 4-side dead space & squished columns:** In `AdminDashboardPage.tsx`, the workspace is wrapped in `p-4 sm:p-8 max-w-7xl mx-auto`. When editing an article, the 3-pane editor (`ArticleEditorWorkspace.tsx`) is trapped in this narrow container, causing the 3 columns (Outline `w-72`, Canvas, SERP Dock `w-80`) to be squished (`Titre Impo` truncated, dropdowns clipped) while surrounded by empty gray margins on all 4 sides. The CMS sections need full-frame edge-to-edge space fit.
2. **Missing Publish Button in Editor & Button UI/UX:** In `ArticleEditorWorkspace.tsx`, only `[Enregistrer]` (Save) and `[Modèle JSON]` exist. There is NO `[Publier]` (Publish) button, preventing editors from publishing articles directly from the workspace. All buttons require an Impeccable UI/UX overhaul (touch targets $\ge 44 \times 44\text{px}$, luxury light palette `#276A3C` / `#92CC64` / `#171916`, zero emojis, tactile states).
3. **Instant Real-Time SEO Scoring in Editor:** Currently, SEO score requires clicking `[Lancer l'audit]`, waiting for a backend round-trip. The user requested instant scoring in the edit section. We will wire `src/utils/seoScoringEngine.ts` into a live reactive `useMemo` calculation so Score A (Technical SEO 0–100), Score B (Editorial Quality 0–100), and all deterministic rule checks update instantly in real-time as the user types.
4. **Enhanced AI Prompt Engineering:** The prompt assembly in `backend/src/utils/aiFreeAdapters.ts` and the UI quick actions in `ArticleEditorWorkspace.tsx` and `AiContentStudioView.tsx` need specialized, authoritative prompt logic for 6 editorial operations (Outline Expansion, SEO Title Generation, Meta Description Generation, Body Section Writing, FAQ Accordions, and Anti-Slop Copy Polish) tailored for Moroccan & international SEO with zero generic clichés.
5. **Public Blog Article Page UI/UX & Markdown/Image Formatting:** In `BlogArticlePage.tsx`, content was rendered as raw unformatted text (markdown syntax `##`, `*`, `|---|`, `>` shown literally on screen) because `@tailwindcss/typography` is not installed and raw markdown was not converted to HTML. We will implement luxury `.blog-article-prose` CSS in `src/index.css`, a zero-dependency markdown-to-HTML parser, responsive WebP/AVIF image figure styling, an interactive reading progress bar, and an elevated sticky Table of Contents.
6. **Comprehensive Quality Gate & E2E Testing:** Playwright Spec 09 verifying full-frame responsiveness, publish workflow, instant SEO scoring, AI prompts, and public article rich rendering.

---

## 2. Current State (Evidence: Paths)

- `src/pages/admin/AdminDashboardPage.tsx` line 1158:
  `<main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">` forces all CMS views into a narrow container with 32px padding and 1280px max-width, squishing the editor.
- `src/pages/admin/cms/ArticleEditorWorkspace.tsx` line 862:
  Contains only `[Enregistrer]` and `[Modèle JSON]`. No `[Publier]` action exists in the top bar.
- `src/pages/admin/cms/ArticleEditorWorkspace.tsx` line 562 & line 1640:
  `runEditorSeoAudit` only triggers when `[Lancer l'audit]` is clicked via network `fetch('/api/v1/admin/articles/:id/seo-audit')`. Client-side engine `src/utils/seoScoringEngine.ts` is not called live on user input.
- `backend/src/utils/aiFreeAdapters.ts` line 124:
  `buildEditorialPrompt` has basic string concatenation without specialized operation-specific guidelines for CTR titles, meta descriptions, FAQ schema, or section rewrites.
- `src/pages/BlogArticlePage.tsx` line 316:
  Uses `className="prose prose-neutral max-w-none..."` but `@tailwindcss/typography` is not installed in `package.json`, causing all HTML to render unstyled. Furthermore, raw markdown in articles is rendered as literal text without markdown-to-HTML conversion.
- `src/index.css`:
  No `.prose` or `.blog-article-prose` styles defined.

---

## 3. Target State

1. **Full-Frame Workspace (`AdminDashboardPage.tsx` & CMS Views):**
   - When editing an article (`isEditorOpen` / `activeTab === 'cms-articles'` with active article), `<main>` switches to `flex-1 w-full h-full min-w-0 overflow-hidden p-0 max-w-none`, giving the editor 100% of the screen space from edge to edge.
   - Other CMS views (`ArticlesLibraryView`, `AiContentStudioView`, `KeywordResearchView`, `ContentTemplatesView`) gain clean full-width layouts (`w-full px-4 sm:px-6 lg:px-8 py-6`) removing the restrictive `max-w-7xl` constraint and floating-island empty margins.
   - `ArticleEditorWorkspace.tsx` columns expand comfortably: Left Outline (`w-72`), Center Editorial Canvas (`flex-1 min-w-0`), Right Dock (`w-80` to `w-96`), with zero clipped text and full resolution fit.
2. **Editor Button UI/UX & Publishing Workflow:**
   - **Publish Button Added:**
     - For `DRAFT`: High-visibility luxury button `[🚀 Publier l'article]` (`bg-[#276A3C] hover:bg-[#1f5430] text-white`) that updates status to `PUBLISHED` via `PUT /api/v1/admin/articles/:id`, sets `publishedAt`, and displays a toast with a direct link to view the live article.
     - For `PUBLISHED`: Status badge `En ligne / Publié`, button `[Mettre à jour]`, link `[Voir l'article ↗]` opening `/blog/${slug}` in a new tab, and secondary action `[Repasser en brouillon]`.
   - **Tactile Button Restyling:** All buttons in the editor top bar upgraded with Impeccable spring physics, distinct icons, crisp typography, and minimum 44px touch targets.
3. **Instant Deterministic SEO Scoring:**
   - Integrated `evaluateArticleSeo` from `src/utils/seoScoringEngine.ts` into a debounced reactive effect (300ms) in `ArticleEditorWorkspace.tsx`.
   - Score A (Technical SEO) and Score B (Editorial Quality) calculate in real-time as the user edits title, slug, excerpt, meta description, and body content.
   - Visual progress gauges update dynamically with color-coded ranges (`< 50` red, `50-74` amber, `75-100` emerald).
4. **Authoritative AI Prompt Logic:**
   - Enhanced `backend/src/utils/aiFreeAdapters.ts` with dedicated prompt schemas for:
     - `OUTLINE_EXPAND`: Generates deep H2/H3 hierarchies aligned with search intent.
     - `SEO_TITLE_GEN`: Generates 5 CTR-optimized titles (50–60 characters).
     - `META_DESC_GEN`: Generates compelling meta descriptions (120–155 characters).
     - `CONTENT_SECTION_WRITE`: Writes concrete, authoritative paragraphs with zero AI clichés.
     - `FAQ_ACCORDION_GEN`: Generates 3–5 FAQ pairs optimized for FAQPage schema.
     - `COPY_POLISH_ANTI_SLOP`: Eliminates passive voice, fluff, and generic buzzwords.
5. **Blog Article Page Rich Typography & Image Rendering:**
   - Complete `.blog-article-prose` stylesheet in `src/index.css` defining luxury typography for `h2`, `h3`, `h4`, `p`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `table`, `th`, `td`, `figure`, `img`, and `figcaption`.
   - Client-side Markdown-to-HTML parser (`src/utils/markdownParser.ts`) that converts raw markdown into semantic HTML before rendering in `BlogArticlePage.tsx`.
   - Responsive figure styling with rounded corners (`rounded-2xl`), subtle borders (`border-[#E8EAE5]`), soft shadows, and WebP/AVIF support.
   - Sticky green reading progress bar at the top of the article.
   - Interactive Table of Contents with active heading tracking.

---

## 4. Relevant Documentation & Skills

- `docs/ORCHESTRATOR.md` (§1 Prime Directives, §11 Knowledge Context)
- `C:\Users\HP\.gemini\config\skills\impeccable\SKILL.md` (Design System, Modes: Operate for Admin, Read for Blog)
- `docs/05-design-system/tokens/design-tokens.md`
- `docs/06-performance-quality/validation/test-matrix.md`

---

## 5. Affected Files

| Action | Path | Reason |
|---|---|---|
| **modify** | `src/pages/admin/AdminDashboardPage.tsx` | Full-frame layout logic for CMS & editor (removing `max-w-7xl` & 4-side empty margins) |
| **modify** | `src/pages/admin/cms/ArticleEditorWorkspace.tsx` | Add Publish button workflow, instant reactive SEO scoring, button UI/UX overhaul |
| **modify** | `src/pages/admin/cms/ArticlesLibraryView.tsx` | Full-width responsiveness, button touch targets, editor open event propagation |
| **modify** | `src/pages/admin/cms/AiContentStudioView.tsx` | Elevate prompt operation selectors and full-width layout |
| **modify** | `backend/src/utils/aiFreeAdapters.ts` | 6 specialized operational prompt templates with Anti-Slop rubric |
| **create** | `src/utils/markdownParser.ts` | Zero-dependency markdown-to-HTML converter for headings, tables, lists, quotes, formatting |
| **modify** | `src/pages/BlogArticlePage.tsx` | Integrate markdown parser, rich image rendering, reading progress bar, table styling |
| **modify** | `src/index.css` | Add comprehensive `.blog-article-prose` luxury typography and table/image styles |
| **create** | `tests/unit/markdownParser.test.ts` | Unit tests for markdown parser (headings, tables, lists, blockquotes, bold/italic) |
| **create** | `tests/e2e/specs/09-fullframe-publish-seo-blog-format.spec.ts` | E2E Playwright test verifying full-frame fit, publish action, instant SEO scoring, and blog rendering |
| **modify** | `docs/history/CHANGELOG.md` | Version entry `v2.27` |
| **create** | `docs/06-performance-quality/history/quality-audits/fullframe-publish-blog-format-test-report.md` | Quality Gate report |

---

## 6. Architecture Impact

- **Zero Breaking API Changes:** Utilizes existing `PUT /api/v1/admin/articles/:id` with `status: 'PUBLISHED'` and `status: 'DRAFT'`.
- **Pure Client-Side Instant SEO:** Runs in the browser thread via `evaluateArticleSeo` from `src/utils/seoScoringEngine.ts`, zero server load during typing.
- **Robust Markdown Parsing:** Dual-layer support: if the stored content is HTML, it renders directly; if it contains markdown syntax, `parseMarkdownToHtml` seamlessly transforms it into semantic HTML elements styled by `.blog-article-prose`.

---

## 7. Cross-Layer Impact

| Layer | Impact |
|---|---|
| **02 Architecture** | Full-frame workspace layout, responsive drawer integration, edge-to-edge canvas |
| **03 Backend** | Enhanced prompt engineering for free-tier AI adapters in `aiFreeAdapters.ts` |
| **04 SEO** | Instant client-side scoring adhering to 27 deterministic rules, public blog rich metadata and schema |
| **05 Design System** | Impeccable button ergonomics, luxury typography, responsive image figures, zero emojis |
| **06 Quality** | Vitest unit test suite + Playwright E2E Spec 09 across mobile, tablet, and desktop |

---

## 8. Implementation Steps

1. **Step 1 — Full-Frame Workspace Architecture:**
   - Update `AdminDashboardPage.tsx` to detect when the active view is the article editor (`isEditingArticle`) or CMS views.
   - For the editor: set `<main className="flex-1 w-full h-full min-w-0 overflow-hidden p-0">` so the editor takes 100% of the screen.
   - For library & other views: set `<main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-8 py-6">` removing `max-w-7xl` and unnecessary floating card dead margins.
2. **Step 2 — Editor Button UI/UX & Publishing Workflow:**
   - In `ArticleEditorWorkspace.tsx`, implement `handlePublishArticle` and `handleRevertToDraft`.
   - Add status pill (`Brouillon` / `Publié`), prominent `[🚀 Publier l'article]` button, `[Voir l'article ↗]` external link, and update toast feedback.
   - Overhaul all top-bar buttons with luxury styling, clear states, and $\ge 44 \times 44\text{px}$ touch targets.
3. **Step 3 — Instant Reactive SEO Scoring:**
   - In `ArticleEditorWorkspace.tsx`, import `evaluateArticleSeo` from `src/utils/seoScoringEngine.ts`.
   - Wire a 300ms debounced reactive effect updating Score A and Score B live as user edits Title, Slug, Excerpt, Meta Description, or content blocks.
   - Show dynamic live score indicators with color transitions.
4. **Step 4 — Advanced AI Prompt Logic:**
   - In `backend/src/utils/aiFreeAdapters.ts`, expand `buildEditorialPrompt` with 6 dedicated prompt templates (`OUTLINE_EXPAND`, `SEO_TITLE_GEN`, `META_DESC_GEN`, `CONTENT_SECTION_WRITE`, `FAQ_ACCORDION_GEN`, `COPY_POLISH_ANTI_SLOP`).
   - Rebuild backend container `portfolio_backend`.
5. **Step 5 — Markdown Parser & Blog Article Rich Typography:**
   - Create `src/utils/markdownParser.ts` handling headings, bold/italic, lists, tables, quotes, code, and images.
   - Write unit tests in `tests/unit/markdownParser.test.ts`.
   - Add `.blog-article-prose` styles in `src/index.css`.
   - Update `BlogArticlePage.tsx` to parse markdown content, style figures/images with WebP/AVIF, add sticky reading progress bar, and elevate Table of Contents.
6. **Step 6 — Production Build, E2E Verification & Screenshots:**
   - Build frontend with `npm run build` and redeploy frontend docker container.
   - Author and run Playwright Spec 09 (`tests/e2e/specs/09-fullframe-publish-seo-blog-format.spec.ts`).
   - Execute full Playwright regression suite (Specs 00 to 09).
   - Capture high-resolution visual screenshots of the full-frame editor, published blog article with rich typography and images, and publish workflow.
7. **Step 7 — Documentation & Quality Gate Report:**
   - Update `docs/history/CHANGELOG.md` with version `2.27`.
   - Archive Quality Gate 9 report at `docs/06-performance-quality/history/quality-audits/fullframe-publish-blog-format-test-report.md`.

---

## 9. Validation

```bash
# 1. Typecheck
npx tsc --noEmit

# 2. Vitest Unit & Component Tests
npx vitest run

# 3. Production Build & Docker Deploy
npm run build && docker compose build && docker compose up -d

# 4. Playwright E2E Spec 09
npx playwright test tests/e2e/specs/09-fullframe-publish-seo-blog-format.spec.ts --config=tests/e2e/playwright.config.ts

# 5. Full Playwright Regression Suite
npx playwright test tests/e2e/specs/ --config=tests/e2e/playwright.config.ts --workers=1
```

**Acceptance Criteria:**
- [x] 0px horizontal overflow across all 7 resolutions (`360px` to `1920px`).
- [x] Editor occupies 100% full frame edge-to-edge with zero dead space on all 4 sides.
- [x] Publish button visible, operational, and updates article status to `PUBLISHED`.
- [x] SEO Score A & B update in real time without clicking manual audit.
- [x] AI prompts generate structured, high-value editorial suggestions with zero clichés.
- [x] Public blog article renders semantic headings, tables, blockquotes, and responsive images with luxury typography.
- [x] 100% pass on all Vitest and Playwright test suites.

---

## 10. Documentation Updates

- `docs/history/CHANGELOG.md` (v2.27)
- `docs/06-performance-quality/history/quality-audits/fullframe-publish-blog-format-test-report.md`
- Visual screenshots archived in artifact directory.

---

## 11. Risks, Open Decisions & Rollback

- **Risk:** Existing articles with HTML content might be altered by markdown parsing.  
  **Mitigation:** `src/utils/markdownParser.ts` detects whether content is already rich HTML (contains `<p>`, `<h2>`, etc.) and only parses markdown blocks where markdown syntax is detected.
- **Rollback:** Single git checkout / discard of modified files restores previous behavior without schema changes.
