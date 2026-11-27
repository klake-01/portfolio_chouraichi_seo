# Operational Playbook: Web Development Architecture Silos & Cluster Governance

## 1. Scope & Objective
This playbook documents the architecture, keyword ownership, routing, component hierarchy, design token adherence, and verification protocols for the 20-page **Web Development Architecture Cluster** deployed under the Universal Website Engineering Ecosystem (WEE).

## 2. Cluster Topology & Authoritative Inventory
The cluster consists of 20 indexable, commercial tier-1 landing pages organized into symmetrical French (Morocco / Francophone) and English (USA, UK, Europe & UAE) silos:

| Page ID | Language | Canonical URL | Primary Keyword Owned | Target Segment |
| :--- | :--- | :--- | :--- | :--- |
| **WEB-001** | `fr` | `/web-development/` | `création de site web Maroc` | Morocco & Francophone |
| **WEB-001-EN** | `en` | `/en/web-development/` | `custom web development services` | USA, UK, Europe & UAE |
| **WEB-002** | `fr` | `/web-development/custom-development/` | `développement web sur mesure` | Morocco & International |
| **WEB-002-EN** | `en` | `/en/web-development/custom-development/` | `bespoke web software development` | Global Enterprises & SaaS |
| **WEB-003** | `fr` | `/web-development/ecommerce/` | `création site e-commerce Maroc` | Morocco (Retail / D2C) |
| **WEB-003-EN** | `en` | `/en/web-development/ecommerce/` | `ecommerce website development` | International D2C & Retail |
| **WEB-004** | `fr` | `/web-development/web-applications/` | `développement application web React` | Morocco & SaaS / B2B |
| **WEB-004-EN** | `en` | `/en/web-development/web-applications/` | `React web application development` | SaaS Founders & Tech Startups |
| **WEB-005** | `fr` | `/web-development/mobile-apps/` | `développement application mobile` | Morocco & International |
| **WEB-005-EN** | `en` | `/en/web-development/mobile-apps/` | `mobile app development services` | Global Mobile Products |
| **WEB-006** | `fr` | `/web-development/wordpress/` | `développement WordPress sur mesure` | PME & Content Brands |
| **WEB-006-EN** | `en` | `/en/web-development/wordpress/` | `custom WordPress development` | Media, B2B & Publishing Brands |
| **WEB-007** | `fr` | `/web-development/ux-ui-design/` | `conception UX UI design` | Startups & Enterprises |
| **WEB-007-EN** | `en` | `/en/web-development/ux-ui-design/` | `UX UI design services` | Design-Forward Tech Companies |
| **WEB-008** | `fr` | `/web-development/maintenance-performance/` | `maintenance site web et performance` | Morocco & International |
| **WEB-008-EN** | `en` | `/en/web-development/maintenance-performance/` | `website maintenance and optimization` | Mission-Critical Web Portals |
| **WEB-009** | `fr` | `/web-development/website-redesign/` | `refonte de site web SEO` | Established Websites |
| **WEB-009-EN** | `en` | `/en/web-development/website-redesign/` | `SEO website redesign services` | Established Brands Rebuilding Web |
| **WEB-010** | `fr` | `/web-development/pricing/` | `tarif création site web Maroc` | Morocco (B2B) |
| **WEB-010-EN** | `en` | `/en/web-development/pricing/` | `web development cost estimate` | International Buyers & CFOs |

## 3. Strict Architectural & Visual Invariants
1. **Alternating Background Cadence**:
   - Odd Sections: `#FAFAF8` (Warm Canvas) with `border-y border-[#E8EAE5]`.
   - Even Sections: `#FFFFFF` (Crisp White).
2. **Typography & Gradient H1**:
   - Single H1 per page containing the exact match of the owned primary keyword.
   - Text gradient styling (`from-[#276A3C] via-[#388E3C] to-[#4CAF50]`) with hand-drawn SVG green underline (`stroke="#99d868"`, width `3.5`, `strokeLinecap="round"`).
   - Underline container styled with `sm:whitespace-nowrap` to prevent mobile horizontal scroll overflow.
3. **Buttons & Tokens**:
   - Primary buttons strictly use the `#99d868` gradient token (`Button variant="primary"`).
   - Micro-typography indicators and technical badges with pulsing status dots.
4. **Strict Zero Emojis Policy**:
   - Emojis are strictly prohibited in all headings, body text, lists, and metadata.
5. **Section 8 Pricing Anchor**:
   - Fixed pricing anchor linking cleanly to `/pricing/` or `/en/pricing/` (no hardcoded prices in hero).
6. **Conversion Obsidian Card (Section 9)**:
   - `#171B19` deep card with radial `#99d868`/12% atmospheric glow, 28px dot matrix grid, and white typography.

## 4. Routing, Prerendering & Server Rules
1. **French Root Rule**:
   - French pages reside at `/web-development/[silo]/` (never `/fr/`).
   - English pages reside at `/en/web-development/[silo]/`.
2. **Nginx 301 Redirect**:
   - `rewrite ^/fr/web-development/(.*)$ /web-development/$1 permanent;` prevents duplicate content.
3. **Static Pre-rendering (`scripts/seoPlugin.ts`)**:
   - Generates static semantic HTML skeletons inside `#root` during `npm run build` for instant crawler ingestion.

## 5. Automated Verification Commands
```bash
# Type checking
npx tsc --noEmit

# Static build & pre-rendering
npm run build

# Playwright Master Verification across all 20 pages
node scratch/test_master_20_pages.cjs

# Playwright Pricing & Navbar verification
node scratch/test_batch5_pricing_and_nav.cjs

# Documentation ecosystem validation
python "C:\Users\HP\.gemini\config\skills\wee-bootstrap\scripts\validate_docs.py" --docs docs
```
