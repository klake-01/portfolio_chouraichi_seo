# UI/UX IMPLEMENTATION PLAN — Impeccable Operate Mode & Design System Governance

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L05 — Design System & UI/UX Engineering  
**Impeccable Surface Mode:** `Operate` (App UI, Admin Dashboard, Editorial Workspace, Data Tables)  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Impeccable Skill Integration & Visual Identity Alignment

Per `DESIGN.md`, `PRODUCT.md`, and the Impeccable `Operate` mode specification (`reference/operate.md`), all new surfaces adhere strictly to the incumbent light-mode visual identity.

### 1.1 Governed Color & Surface Tokens

| Token Role | Hex Value | Tailwind Utility | Usage in CMS & Admin |
|---|---|---|---|
| **App Background Canvas** | `#FAFAF8` / `#F8F9F6` | `bg-[#FAFAF8]` | Main scrollable workspace background |
| **Elevated Surface** | `#FFFFFF` | `bg-white` | Sidebar, header, bento cards, data tables, editor center canvas |
| **Secondary Panel Surface** | `#F4F5F1` / `#FAFAF8` | `bg-[#FAFAF8]` | Editor left outline dock, right intelligence dock, table headers |
| **Primary Ink** | `#171916` / `#191B19` | `text-[#171916]` | Headings, article prose, table primary cells, active labels |
| **Secondary Body Ink** | `#525650` | `text-[#525650]` | Descriptions, table secondary columns, inactive nav links |
| **Muted Metadata Ink** | `#72776E` | `text-[#72776E]` | Monospace timestamps, word counts, character advisories, breadcrumbs |
| **Primary Brand Green** | `#92CC64` / `#91CC63` | `bg-[#92CC64]` | Primary CTA buttons, active progress bars, high-score gauges |
| **Deep Forest Contrast** | `#276A3C` | `text-[#276A3C]` | Active sidebar item text, primary badges, passed SEO rule icons |
| **Soft Mint Active Surface** | `#EBF6E4` | `bg-[#EBF6E4]` | Active sidebar pill background, `PUBLISHED` status badge |
| **Mineral Hairline Border** | `#E8EAE5` / `#E7EBE3` | `border-[#E8EAE5]` | Card borders, sidebar divider, table row separators |
| **Destructive Action Red** | `#DC2626` | `text-red-600` / `bg-red-600` | Soft-delete trash action, permanent purge confirmation button |
| **Warning Amber** | `#D97706` | `text-amber-600` / `bg-amber-50` | Cannibalization alert, SERP character truncation advisory |

---

## 2. Sidebar Navigation Architecture

We add one principal expandable navigation group — **ARTICLES & CONTENU** — positioned cleanly between the existing CRM modules and Settings:

```text
┌──────────────────────────────────────────────┐
│ [YC] Y.CHOURAICHI                            │
├──────────────────────────────────────────────┤
│  ▣  Vue d'ensemble                           │
│  ☺  Prospects                           (24) │
│  ⌕  Audits Express                       (5) │
│  📈 Analytique & Attribution                 │
│                                              │
│  ▼  ARTICLES & CONTENU                       │
│     ├─ 1. Content Overview                   │
│     ├─ 2. Articles                      (12) │
│     ├─ 3. Keyword Research              (48) │
│     ├─ 4. AI Content Studio                  │
│     ├─ 5. SEO Audits                         │
│     ├─ 6. Internal Linking              (62) │
│     ├─ 7. Media Library                      │
│     └─ 8. Content Templates                  │
│                                              │
│  🛡  Paramètres & Sécurité                   │
├──────────────────────────────────────────────┤
│ [YC] Yassine CHOURAICHI                      │
│      admin@yassinechouraichi.com                │
│      Rôle : Administrateur            Actif  │
│  [ Site Public ↗ ]       [ ↪ Quitter ]       │
└──────────────────────────────────────────────┘
```

---

## 3. Core Interaction & Screen Specifications

### 3.1 Soft-Delete, Trash Filter ("Corbeille") & Bulk Action Toolbar
- **Active vs. Trash Filter Pill:** Every table (`Prospects`, `Audits Express`, `Articles`) features a clean segmented toggle in the filter bar: `[Actifs (24)]` | `[Corbeille (2)]`.
- **Default Soft-Delete Flow:**
  - In the `Actifs` view, clicking the row `Trash2` icon or selecting multiple checkboxes and clicking **"Mettre à la corbeille (N)"** in `<BulkActionToolbar />` soft-deletes the items (`deletedAt = now()`) and shows an undo toast (`"3 éléments déplacés vers la corbeille · [Annuler]"`).
- **Restore & Permanent Purge Flow (Inside `Corbeille` View):**
  - Inside `Corbeille`, the bulk toolbar and row actions display:
    - **`[Restaurer la sélection]`** (`RotateCcw` icon, emerald `#276A3C`) -> restores immediately to active state.
    - **`[Supprimer définitivement]`** (`Trash2` icon, crimson `#DC2626`) -> opens `<ConfirmDeleteModal />` requiring explicit confirmation before permanent database removal.

### 3.2 Bilingual Translation Pairing UI in Articles Library & Editor
- Each article row displays a compact language & translation pill:
  - Example (Paired): `[FR] ⇄ [EN : /en/blog/technical-seo-audit/]`
  - Example (Unpaired): `[FR] · [+ Créer version EN]`
- Inside the 3-Pane Editor top bar, a bilingual switch pill lets the author jump between the `FR` and `EN` articles of the same `TranslationGroup` in one click while keeping each language's slug, content, metadata, and canonical URL 100% distinct.

### 3.3 Three-Pane Article Editor Workspace (`ArticleEditorWorkspace.tsx`)
```text
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [← Articles]  /blog/guide-audit-seo-maroc/  [FR ⇄ EN]  • Enregistré (IDB + PG)  [Aperçu] [Publier]│
├────────────────────┬───────────────────────────────────────────────────┬─────────────────────────┤
│ STRUCTURE & BLOCS  │  CANVAS ÉDITORIAL (TIPTAP)                        │ INTELLIGENCE SEO & IA   │
│ (240px Collapsible)│  (Flex-1, Max-W-3xl Centered Paper Surface)       │ (340px Tabbed Dock)     │
│                    │                                                   │                         │
│ PLAN DU DOCUMENT   │  [Catégorie: SEO Technique ▾] [Intention: Info ▾] │ [SEO][Mots][IA][Meta]   │
│ H1 Titre Principal │                                                   │ [Liens][Schema][Rév]    │
│  ├─ H2 1. Contexte │  H1: Guide Complet de l'Audit SEO Technique       │                         │
│  ├─ H2 2. Analyse  │      au Maroc en 2026                             │ SCORE A (TECH):  92/100 │
│  │   └─ H3 CWV     │  ───────────────────────────────────────────────  │ SCORE B (ÉDITO): 94/100 │
│  └─ H2 3. FAQ      │  [B][I][H2][H3][•][1.][“][Table][Lien][Img][CTA]  │ SCORE C (GSC):   Prêt   │
│                    │                                                   │                         │
│ AJOUTER UN BLOC    │  Paragraphe d'introduction précis avec données    │ ✓ Mot-clé dans le H1    │
│ [+ Section H2]     │  concrètes sur le marché marocain...              │ ✓ Hreflang FR/EN lié    │
│ [+ Bloc CTA]       │                                                   │ ℹ Title (63c) : Légère  │
│ [+ Bloc FAQ]       │  ┌─────────────────────────────────────────────┐  │   troncature SERP (>60c)│
│ [+ Tableau]        │  │ [CTA BLOCK: Demander un Audit SEO]          │  │                         │
│ [+ Figure Image]   │  └─────────────────────────────────────────────┘  │ MAILLAGE (site_pages):  │
│                    │                                                   │ + /seo/audit-seo/       │
│                    │                                                   │   [Insérer le lien]     │
└────────────────────┴───────────────────────────────────────────────────┴─────────────────────────┘
```
