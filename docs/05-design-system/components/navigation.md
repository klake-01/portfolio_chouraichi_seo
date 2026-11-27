# Navigation Components Specification

| Document Metadata | Details |
|---|---|
| Component Family | `Header`, `Footer`, `MobileDrawer`, `Breadcrumbs`, `TableOfContents` |
| Directory | `src/components/layout/` |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | Global site shell, all page templates |

---

## 1. Global Header (`Header.tsx`)

### 1.1 Anatomy & Layout
- Fixed/Sticky top banner (`fixed top-0 left-0 right-0 z-50`).
- Glassmorphism backdrop: `bg-[#FAFAF8]/85 dark:bg-[#171916]/85 backdrop-blur-md border-b border-black/5 dark:border-white/10`.
- Height: `h-16 lg:h-20` (64px mobile, 80px desktop).
- Elements from left to right:
  1. **Brand Mark & Wordmark:** Interactive logo linking to `/`.
  2. **Desktop Navigation Links:** Centered menu (`Services`, `Architecture`, `Case Studies`, `About`).
  3. **Right Action Suite:** Dark/light mode toggle switch + Primary CTA button (`"Book Audit"`).
  4. **Mobile Hamburger Button:** Visible only `< 1024px`, triggers mobile drawer.

### 1.2 State & Scroll Behavior
- **Top of Page:** Subtle background or transparent, full height.
- **Scrolled (`> 20px`):** Background blurs, border darkens slightly, shadow elevation applies (`shadow-sm`).
- **Active Route Indicator:** Underline or badge pill indicating the current section.

---

## 2. Mobile Navigation Drawer (`MobileDrawer.tsx`)

- **Trigger:** Accessible button with `aria-expanded` and `aria-label="Toggle navigation menu"`.
- **Drawer Animation:** Slides in from right or drops down from header (`transition-transform duration-300 ease-in-out`).
- **Scroll Lock:** When active, body scroll is locked (`overflow-hidden` on `document.body`).
- **Focus Management:** Focus moves into first menu item upon open; `Escape` key closes drawer and returns focus to hamburger button.
- **Dismissal:** Tapping any link or clicking the blurred overlay backdrop automatically dismisses the drawer.

---

## 3. Breadcrumb Navigation (`Breadcrumbs.tsx`)

- **Semantics:** Enclosed in `<nav aria-label="Breadcrumb">` containing an ordered list `<ol>`.
- **Schema.org:** Renders JSON-LD `BreadcrumbList` for Google search rich snippets.
- **Visuals:** Monospace small text (`text-xs font-mono text-muted`), items separated by `/` or right chevron `>`.
- **Active Item:** Final item is plain text (not link) with `aria-current="page"`.

---

## 4. Global Footer (`Footer.tsx`)

- **Surface:** Deep obsidian dark background (`bg-[#121411] text-gray-400 border-t border-[#2A2E28]`).
- **Grid Layout:** 4-column responsive grid on desktop (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12`):
  1. **Column 1:** Brand identity, short mission statement, status pill (`Available for Q1 Architecture Projects`).
  2. **Column 2 (Core Services):** Direct links to top mother pages.
  3. **Column 3 (Engineering Silos):** Topic silos, technical whitepapers, architecture docs.
  4. **Column 4 (Connect / Legal):** Social links (GitHub, LinkedIn, X), copyright, privacy, terms.
- **Bottom Bar:** Dynamic copyright year, made with React & Tailwind, server status indicator.
