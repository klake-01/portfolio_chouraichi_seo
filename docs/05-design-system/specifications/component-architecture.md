# Component Architecture Specification (UI System Inventory)

**Last verified:** 2026-11-14

## 1. Component Tier Breakdown

```
Tier 1: Primitives (Atoms)        ──> Button, BrandLogo, PageLoader
Tier 2: Visual Elements (Molecules)──> LaptopVisual, *HeroVisual (Abstract blobs & mockups)
Tier 3: Fold Sections (Organisms) ──> Hero, ServicesSection, ProblemSection, ProcessSection, 
                                      ResultsSection, TestimonialsSection, FaqSection, 
                                      ContactSection, CtaSection, CookieConsentBanner
Tier 4: Layout Shells             ──> Navbar, Footer, LegalLayout
Tier 5: Views & Page Blueprints   ──> MotherPageTemplate, ArticleTemplate, LegalPageTemplate
```

## 2. Canonical UI Component Specs

### 2.1 The Canonical Action Primitive: `<Button />`
- **Location:** `src/components/ui/Button.tsx`
- **Key Props:**
  - `variant`: `'primary' | 'secondary' | 'darkSecondary' | 'tertiary' | 'ghost' | 'link'`
  - `size`: `'lg' | 'md' | 'sm' | 'xs'`
  - `icon`: ReactNode
  - `iconPosition`: `'left' | 'right'`
  - `iconAnimation`: `'horizontal' | 'diagonal' | 'none'`
  - `withGlow`: Boolean (fine pointer cursor tracking)
  - `withShimmer`: Boolean (diagonal hover light sweep)
  - `isLoading`: Boolean (YC branded rotating SVG spinner)
  - `href`: Optional string (automatically transforms `<button>` into semantic accessible `<a>` tag)

### 2.2 The Sticky Navigation Shell: `<Navbar />`
- **Location:** `src/components/Navbar.tsx`
- **Anatomy:**
  - Brand Logo + Title (`Y.CHOURAICHI`)
  - Desktop Navigation Menu (Services Dropdown, Methodology, Case Studies, Pricing, Blog)
  - Language Switch Pill (`FR` ↔ `EN`)
  - Quick Audit Trigger Button (`<Button variant="primary" size="sm" />`)
  - Mobile Hamburger Drawer with backdrop blur and trap focus

### 2.3 The Authoritative Layout Shell: `<LegalLayout />`
- **Location:** `src/components/compliance/LegalLayout.tsx`
- **Anatomy:**
  - Standardized legal header with compliance badge (e.g. `Data Subject Portal`)
  - Interactive Table of Contents (TOC) with smooth anchor scrolling
  - Language switch alternate link
  - Persistent cookie preferences trigger link
  - Disclaimer footer
