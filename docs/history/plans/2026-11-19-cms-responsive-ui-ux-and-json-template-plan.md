# IMPLEMENTATION PLAN: CMS RESPONSIVE MULTI-DEVICE UI/UX OVERHAUL & MASTER ARTICLE JSON TEMPLATE SYSTEM

**Document ID:** `PLAN-CMS-UIUX-RESPONSIVE-JSON-2026-11-19`  
**Created:** 2026-11-19  
**Status:** `AWAITING USER APPROVAL` (Planning Only — Zero Application Code Modified)  
**Governing Systems:** Universal Website Engineering Ecosystem (WEE), Impeccable Design System (`PRODUCT.md`, `DESIGN.md`), Fastify 5, PostgreSQL 16 + Prisma, Tailwind CSS v4, Playwright.

---

## 1. Executive Summary & Problem Diagnosis

Based on the 4 visual screenshots provided from the live administration environment:
1. **Screenshot 1 (`ArticleEditorWorkspace.tsx`):**
   - **Diagnosis:** The 3-pane layout (Left Outline/Blocks, Center Content Canvas, Right SERP/Keywords/Media Dock) is constrained by rigid column widths. On laptop resolutions (1366×768, 1440×900, 1536×864) and tablets (768px–1024px), the central editorial canvas is severely compressed into a narrow vertical strip. Text inputs, buttons ("Lancer l'audit"), and SERP advisory chips wrap or collide. On mobile (390px), horizontal overflow occurs.
   - **Missing Affordance:** No collapsible panel logic (Zen / Focus mode). The user cannot hide the Left Outline or the Right Dock to expand the center writing canvas to full screen.
   - **Frame Fit:** The outer workspace does not fit the viewport dynamically; the top action bar (Save, Autosave, Language, Slugs) needs rigid pinning (`sticky top-0 z-20`) with independent vertical scroll containers (`overflow-y-auto`) for each pane.

2. **Screenshot 2 (`AiContentStudioView.tsx`):**
   - **Diagnosis:** The 2-column layout (Providers & Guardrails on the left, Generator & Review Desk on the right) has uneven card heights and staggered action links. On intermediate screens (1024px–1366px), the cards stretch awkwardly, and on mobile they stack without touch-friendly spacing.
   - **Enhancement:** Fluid 12-column responsive layout, collapsible guardrails card, and pinned action buttons for human approval.

3. **Screenshot 3 (`ContentTemplatesView.tsx`):**
   - **Diagnosis:** The 6 CTA template cards have varying text lengths, resulting in jagged heights and uneven action buttons. The sub-tab navigation (`Templates CTA`, `Redirections 301`, `Sitemap Articles XML`) wraps rigidly on narrower viewports.
   - **Enhancement:** Uniform card height alignment (`flex flex-col justify-between h-full`), horizontal scroll wrappers with visual fade cues for tables and sub-tabs.

4. **Screenshot 4 (`ArticlesLibraryView.tsx`):**
   - **Diagnosis:** The 7-column data table (Checkbox, Article & Slug, Couplage FR ⇄ EN, Catégorie & Intention, Score SEO, Statut, Actions) suffers from severe horizontal density pressure on screens below 1500px. Column items like language coupling buttons and intention pills break into multiple lines.
   - **Enhancement:** Desktop table optimization with fixed action columns and truncated hover tooltips + Mobile/Tablet Card View fallback (<768px down to 360px) guaranteeing 0px horizontal overflow and touch targets $\ge 44 \times 44\text{px}$.

5. **New Strategic Feature — Master Article JSON Template System:**
   - **User Requirement:** Download and upload a comprehensive, SEO-compliant JSON template integrating all article data: metadata, H1, chapo, structured sections (H2, H3, paragraphs, lists, quotes, tables, images, FAQs, CTAs), primary/secondary keywords, and Schema.org structured data.
   - **Solution:** Develop `src/utils/articleJsonTemplateEngine.ts` enabling:
     1. **"Télécharger Template Vierge (Modèle SEO Idéal)"**: Downloads an exhaustive, pre-structured JSON template containing instructions, advisory character counts, sample FAQ items, keyword schemas, and CTA blocks.
     2. **"Exporter cet Article en JSON"**: Dumps the current active article into valid JSON.
     3. **"Importer Template JSON"**: Interactive modal with Drag & Drop, schema validation (Zod), summary preview, and 1-click hydration into the 3-pane editor.

---

## 2. Multi-Device Resolution & Viewport Target Matrix

Every enhanced view will be verified across 7 canonical resolutions adhering to the Impeccable Design System:

| Viewport Category | Resolution | Device Reference | Target Behavior |
|---|---|---|---|
| **Ultra-Compact Mobile** | `360 × 740 px` | Android Compact | Single column card views, bottom drawer sheets for Outline & Dock, full touch targets $\ge 44\text{px}$, 0px overflow. |
| **Standard Modern Mobile** | `390 × 844 px` | iPhone 12/13/14/15 | Single column, sticky top action bar, collapsed drawers, 0px horizontal overflow. |
| **Tablet Portrait** | `768 × 1024 px` | iPad Mini / Air | 2-column hybrid: Left outline collapses into a slide-over drawer; Center canvas (60%) + Right Dock (40%) visible. |
| **Tablet Landscape** | `1024 × 768 px` | iPad Pro / Small Laptop | 2 or 3-column with compact left outline (collapsed icons only or toggleable drawer). |
| **Standard Laptop** | `1366 × 768 px` | Common Business Laptop | 3 columns with balanced flex ratios: Outline 220px, Center flex-1 (min 600px), Dock 320px. Collapsible sidebars. |
| **Modern Desktop** | `1440 × 900 px` | MacBook Pro / Desktop | Optimal 3-pane experience: Outline 250px, Center flex-1 (max 850px centered), Dock 360px. |
| **Large & 4K Workstation**| `1920 × 1080 px` | 24"/27" Monitor | Luxury centered frame with max-width constraints (`max-w-7xl` or `max-w-[1800px]`), ample margins, zero stretching. |

---

## 3. UI/UX Architectural Refinements by View

### 3.1. The 3-Pane Article Editor Workspace (`ArticleEditorWorkspace.tsx`)

```mermaid
flowchart TD
    TopBar["📌 Pinned Sticky Header Bar (h-14, border-b, bg-white/95)
    [← Retour] [FR/EN] [v5] [Slug URL] [Autosave Status] [📥 Modèle JSON] [💾 Enregistrer] [🚀 Publier]"]
    
    SubContainer["Responsive 3-Pane Container (h-[calc(100vh-3.5rem)], flex, overflow-hidden)"]
    
    LeftPane["Pane 1: Left Outline (240px)
    • Collapsible Toggle (PanelLeftClose)
    • Document Stats (Words, Reading Time)
    • Headings Tree (H1-H4)
    • + Ajouter un Bloc Palette
    • Independent Vertical Scroll"]
    
    CenterPane["Pane 2: Editorial Canvas (flex-1, min-w-0)
    • Zen/Focus Mode Trigger
    • Category & Search Intent Dropdowns
    • H1 Editable Title
    • Chapo / Excerpt Lead Card
    • Dynamic Blocks Stream
    • Image Dropzone
    • Independent Vertical Scroll"]
    
    RightPane["Pane 3: Intelligence Dock (340px)
    • Collapsible Toggle (PanelRightClose)
    • Tabs: SERP | Mots | Médias | Rév | IA Studio
    • Score A & Score B Gauges
    • SERP Preview & Advisory Length Chips
    • Schema.org Drawer
    • Independent Vertical Scroll"]

    TopBar --> SubContainer
    SubContainer --> LeftPane
    SubContainer --> CenterPane
    SubContainer --> RightPane
```

#### Detailed Enhancements:
1. **Collapsible Pane State Management:**
   - Add state: `isLeftPaneOpen` (default `true` on $\ge 1280\text{px}$, `false` on $< 1280\text{px}$) and `isRightDockOpen` (default `true` on $\ge 1024\text{px}$, `false` on $< 1024\text{px}$).
   - Add quick toggle buttons on the outer borders:
     - Left edge toggle icon: `PanelLeftClose` / `PanelLeft` (`data-testid="toggle-left-outline"`).
     - Right edge toggle icon: `PanelRightClose` / `PanelRight` (`data-testid="toggle-right-dock"`).
   - **Zen / Focus Mode:** A 1-click icon in the center canvas toolbar (`Maximize2` / `Minimize2`) collapses both panes simultaneously, centering the document canvas in a distraction-free, luxury reading view (`max-w-3xl mx-auto`).
2. **Fixed Height Frame Fit:**
   - Outer container: `h-screen flex flex-col overflow-hidden bg-[#FAFAF8]`.
   - Top Header Bar: `h-14 flex-shrink-0 border-b border-[#E7EBE3] bg-white/95 backdrop-blur-sm z-20 px-4 flex items-center justify-between`.
   - Workspace body: `flex-1 min-h-0 flex overflow-hidden`.
   - Each pane has `h-full overflow-y-auto scrollbar-thin` with independent scrolling so the user never loses their place in the dock while editing content.
3. **Responsive Drawers on Tablet & Mobile:**
   - When screen width $< 1024\text{px}$, the Left Outline and Right Dock transform into slide-in off-canvas sheets or bottom drawers with backdrop overlay.
   - Pinned bottom action bar appears on mobile with quick buttons: `[Structure]`, `[Édition]`, `[SEO & SERP]`, `[Enregistrer]`.

---

### 3.2. Master Article JSON Template & Import/Export System

#### 3.2.1. Authoritative Schema Specification (`yc-article-master-template.json`)
The JSON file is structured into 6 validated zones:
1. **`meta`**: Title, Slug, Language (`fr` | `en`), Status (`DRAFT` | `PUBLISHED`), Search Intent (`INFORMATIONAL` | `COMMERCIAL` | `TRANSACTIONAL`), Category Slug, Featured Image (URL & Alt text), Tags array.
2. **`seo`**: SERP SEO Title (50–60 chars advisory), Meta Description (120–155 chars advisory), Canonical URL, Robots directive (`index,follow`).
3. **`keywords`**: Primary keyword object (`keyword`, `searchVolume`, `intent`, `country`), Secondary keywords array.
4. **`content`**: Chapo / Excerpt, Ordered Array of Blocks:
   - `h2`: Section title
   - `h3`: Sub-section title
   - `paragraph`: Formatted text content
   - `bullet_list`: Array of string items
   - `quote`: Highlight callout quote
   - `table`: Headers array + Rows 2D array
   - `faq`: Questions & answers array (maps to FAQ Schema)
   - `cta`: CTA template tracking ID, custom title, and destination URL
5. **`schemaOrg`**: `@type` (`BlogPosting`), Author details, Publisher details, FAQPage schema flag.
6. **`editorialGuidance`**: Advisory notes, word count targets, and tone-of-voice directives.

#### 3.2.2. Import / Export Engine (`src/utils/articleJsonTemplateEngine.ts`)
- **`generateBlankJsonTemplate()`**: Produces a richly annotated blank template ready for copywriters or AI workflows.
- **`exportArticleToJson(article, blocks, keywords, ctas, schema)`**: Serializes the current active article into clean JSON.
- **`validateArticleJson(jsonStringOrObject)`**: Strict Zod validator (`articleJsonSchema`) verifying data integrity, returning `{ isValid: boolean, errors: string[], data?: ValidatedArticleJson }`.
- **`hydrateArticleFromJson(validatedData)`**: Converts JSON blocks into the Tiptap document format, updates SERP metadata, binds keywords, and triggers recalculation of Score A & Score B.

#### 3.2.3. Modal Interface (`ArticleJsonModal.tsx`)
- Triggered by `[Modèle JSON]` button in `ArticleEditorWorkspace.tsx` and `ArticlesLibraryView.tsx`.
- Tab 1: **Télécharger / Exporter** — One-click download of the active article or the blank master template.
- Tab 2: **Importer / Charger** — Drag & Drop zone with `.json` file picker, live JSON preview, validation error highlights (if invalid), and confirmation button `[Charger dans l'éditeur]`.

---

### 3.3. AI Content Studio View (`AiContentStudioView.tsx`)

1. **Fluid 12-Column Layout:**
   - Desktop ($\ge 1280\text{px}$): Left 4 cols (Provider Status, Model Selection, Zero-Cost Guardrails) + Right 8 cols (Generation Workbench & Human Review Desk).
   - Tablet ($768\text{px} - 1279\text{px}$): Left 5 cols + Right 7 cols.
   - Mobile ($< 768\text{px}$): Single column stacking with sticky status pill.
2. **Collapsible Guardrails Card:**
   - The 4-layer zero-cost rules card becomes collapsible with a subtle chevron (`Garde-Fous Zéro-Coût`), keeping it accessible while saving vertical screen real estate.
3. **Human Review Desk Polish:**
   - Status tabs (`Tous`, `En attente`, `Approuvés`, `Rejetés`) styled as uniform pill segments.
   - Suggestion diff card gets full-width responsive preview with clear green `[Approuver & Appliquer]` and red `[Rejeter]` actions that never wrap into awkward columns.

---

### 3.4. Templates & Redirections View (`ContentTemplatesView.tsx`)

1. **Uniform Card Heights & Grid Resilience:**
   - CTA template cards use `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`.
   - Each card is structured with `flex flex-col justify-between h-full min-h-[220px]` so button actions and tracking IDs align seamlessly on the same baseline across all rows.
2. **301 Redirects Table Responsive Design:**
   - Wrapped in an `overflow-x-auto` container with custom scroll indicator.
   - URLs truncate gracefully with `max-w-xs md:max-w-sm truncate font-mono` and tooltip hover.
   - Action buttons stay accessible and right-aligned.
3. **Sub-Tab Navigation:**
   - Nav pills convert to a scrollable flex row on mobile (`overflow-x-auto scrollbar-none`) preventing ugly line wraps.

---

### 3.5. Articles Library View (`ArticlesLibraryView.tsx`)

1. **Desktop Table Densification & Styling ($\ge 1024\text{px}$):**
   - Clean column layout with fixed proportions:
     - Checkbox: 40px
     - Article & Slug: 35% (with bold title and muted slug)
     - Couplage FR ⇄ EN: 15% (compact language status pill)
     - Catégorie & Intention: 15% (subtle badge)
     - Score SEO: 10% (Score Global / Score A / Score B indicator)
     - Statut: 10% (Pill badge)
     - Actions: 15% (Fixed right, nowrap icons for Edit, JSON, Duplicate, Trash)
2. **Mobile & Tablet Card View ($< 768\text{px}$):**
   - Automatically switches from a cramped table to responsive luxury **Article Bento Cards**.
   - Each card shows: Checkbox, Language pill (`FR` / `EN`), Status badge, H1 Title, Slug, Category, SEO Score gauge, and touch-friendly action buttons ($\ge 44\text{px}$).
   - Zero horizontal overflow (`overflow-x: hidden`).
3. **Library Action Bar Enhancements:**
   - Next to `+ Nouvel Article`, add:
     - `[📥 Importer JSON]` (`data-testid="library-import-json-btn"`)
     - `[📄 Modèle JSON Vierge]` (`data-testid="library-template-json-btn"`)

---

## 4. Architectural Data Flow: JSON Template Engine

```mermaid
sequenceDiagram
    participant User as Administrator
    participant UI as ArticleEditorWorkspace / Modal
    participant Engine as articleJsonTemplateEngine.ts
    participant Validator as Zod articleJsonSchema
    participant Editor as Tiptap Content Stream
    participant Scorer as seoScoringEngine.ts

    Note over User,UI: Scenario A: Download Blank or Current Template
    User->>UI: Click [Modèle JSON] -> [Télécharger Modèle Vierge]
    UI->>Engine: generateBlankJsonTemplate()
    Engine-->>UI: yc-article-master-template.json Blob
    UI-->>User: Browser File Download Triggered

    Note over User,UI: Scenario B: Import JSON Article Template
    User->>UI: Drag & Drop my-article.json
    UI->>Engine: validateArticleJson(fileContent)
    Engine->>Validator: safeParse(json)
    alt Validation Errors Found
        Validator-->>Engine: Zod Issues (missing H1, invalid lang, etc.)
        Engine-->>UI: { isValid: false, errors: [...] }
        UI-->>User: Display Formatted Error Callout with exact line/field
    else Valid JSON Schema
        Validator-->>Engine: Validated Payload
        Engine-->>UI: { isValid: true, previewSummary }
        UI-->>User: Display Preview Card (Title, 1,240 words, 8 sections, 3 FAQs, 2 CTAs)
        User->>UI: Confirm [Charger dans l'Éditeur]
        UI->>Editor: hydrateArticleFromJson(data)
        UI->>Scorer: calculateSeoScores(hydratedArticle)
        Scorer-->>UI: Update Score A & Score B live
        UI-->>User: Success Toast: "Article et sections importés avec succès !"
    end
```

---

## 5. Automated Testing Strategy & Quality Gate

To uphold the project's strict zero-defect standard, this overhaul will be governed by a dedicated **Quality Gate**:

### 5.1. Unit Tests (`tests/unit/articleJsonTemplateEngine.test.ts`)
- **Schema Validation:** Validates that a compliant master JSON payload parses successfully.
- **Error Detection:** Tests rejection of invalid payloads (missing title, invalid language codes, malformed section types, missing FAQ answers).
- **Serialization:** Tests exporting an existing article state into valid JSON and round-tripping back to editor state.
- **SEO Rule Adherence:** Tests that advisory warnings are emitted if SERP title exceeds 60 chars or meta description exceeds 155 chars.

### 5.2. Component RTL Tests (`tests/components/`)
- `ArticleJsonModal.test.tsx`: Tests download button click, drag-and-drop file upload, JSON validation feedback, and confirm hydration handler.
- `ArticleEditorWorkspace.responsive.test.tsx`: Tests pane toggle buttons (`PanelLeft`, `PanelRight`), Zen/Focus mode expand/collapse, and independent scroll container classes.
- `ArticlesLibraryView.responsive.test.tsx`: Tests that desktop table renders on desktop viewports and card view renders on mobile viewports.

### 5.3. Playwright E2E Multi-Device Suite (`tests/e2e/specs/08-responsive-ui-ux-and-json-template.spec.ts`)
- **Viewport Matrix Automation:** Executes automated tests at:
  - `390 × 844` (Mobile iPhone)
  - `768 × 1024` (Tablet iPad)
  - `1366 × 768` (Standard Laptop)
  - `1440 × 900` (MacBook Desktop)
- **Verifications:**
  - `0px` horizontal overflow across all 4 screens (`document.documentElement.scrollWidth <= window.innerWidth`).
  - No hidden or clipped action buttons.
  - Toggling Left Outline and Right Dock expands/collapses panes smoothly.
  - Downloading the blank Master JSON template produces a valid `.json` payload.
  - Uploading a Master JSON template populates H1, chapo, blocks, SERP dock, and recalculates SEO Score A & B.
  - Full screenshot captures archived to the artifact directory:
    - `responsive_editor_desktop_1440.png`
    - `responsive_editor_zen_mode_1440.png`
    - `responsive_editor_laptop_1366.png`
    - `responsive_editor_tablet_768.png`
    - `responsive_editor_mobile_390.png`
    - `responsive_ai_studio_1440.png`
    - `responsive_articles_library_mobile_390.png`

---

## 6. Phased Implementation Roadmap

| Phase | Focus Area | Deliverables | Verification Gate |
|---|---|---|---|
| **Phase A** | Master JSON Engine & Validator | `src/utils/articleJsonTemplateEngine.ts`, `tests/unit/articleJsonTemplateEngine.test.ts` | Vitest Unit Pass (100%) |
| **Phase B** | Import/Export Modal Component | `src/pages/admin/cms/components/ArticleJsonModal.tsx`, `tests/components/ArticleJsonModal.test.tsx` | RTL Component Pass |
| **Phase C** | 3-Pane Editor Responsive & Collapsible Overhaul | `ArticleEditorWorkspace.tsx`: Pinned header, `overflow-hidden` outer shell, independent `overflow-y-auto` panes, `PanelLeft`/`PanelRight` toggles, Zen mode, mobile drawer | Multi-Device Check (`390px` to `1920px`) |
| **Phase D** | AI Studio, Templates & Library Responsive Overhaul | `AiContentStudioView.tsx`, `ContentTemplatesView.tsx`, `ArticlesLibraryView.tsx` (Mobile Bento Cards) | 0px Overflow, No Clipped Buttons |
| **Phase E** | E2E Testing, Full Regression & Screenshot Verification | `tests/e2e/specs/08-responsive-ui-ux-and-json-template.spec.ts` + Full Regression (`00` to `06`), Report Archival | 100% Pass across all viewports |

---

## 7. Approval Gate

**Status:** `AWAITING USER APPROVAL`  
In accordance with WEE Orchestrator and Impeccable guidelines, no production code will be modified until you review and approve this plan.

Please reply with **"Approved"** or let me know if you would like any adjustments to the layout, collapsible logic, or JSON template schema!
