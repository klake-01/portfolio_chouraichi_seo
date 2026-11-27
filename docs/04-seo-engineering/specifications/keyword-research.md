# Keyword Research and Search Landscape Specification

**Last verified:** 2026-11-14

## 1. Data Provenance and Integrity Policy
In compliance with WEE Layer 04 rules, **search volumes, CPC rates, and keyword difficulty scores are never fabricated or guessed**. 
- Status: **Proxy & SERP Observation** (based on live Google Autocomplete, SERP competitor analysis in Morocco and international tech hubs, and verified target keyword mappings embedded in `scripts/build_bilingual_inventory.py`).
- Data Request: Actual historical Google Search Console (GSC) clicks/impressions and third-party tool exports (Ahrefs/Semrush) will be imported into `docs/04-seo-engineering/plan/keyword-data/` when provided by the client.

## 2. Bilingual Search Landscape Analysis

### 2.1 The Moroccan Search Market (French & Dialectal/English Nuance)
In Morocco, commercial B2B buyers, agency heads, and enterprise marketing directors primarily execute technical search queries in French, with a growing segment using international English terms:
1. **Core Agency / Consultant Searches:**
   - Primary: `consultant SEO Maroc`, `expert SEO Maroc`, `agence référencement Maroc`.
   - Intent: High commercial intent; prospects seeking an expert to audit or grow organic visibility.
2. **Specialized Service Searches:**
   - Local: `SEO local Maroc`, `référencement Google Maps Maroc`.
   - Technical & E-commerce: `SEO e-commerce Maroc`, `audit SEO Maroc`, `référencement site web Casablanca`.
3. **Price & Evaluation Searches:**
   - Transactional: `tarifs SEO Maroc`, `prix consultant SEO`, `devis référencement naturel`.

### 2.2 The International Search Market (English)
For international enterprises expanding into Morocco, North Africa, or seeking senior offshore technical SEO talent:
1. **Senior Specialized Roles:**
   - `technical SEO consultant`, `comprehensive SEO audit`, `international SEO consulting`, `multilingual SEO strategy`.
2. **Emerging Innovation Searches:**
   - `generative engine optimization`, `AEO optimization`, `Google AI Overviews strategy`.
3. **Regional Expansion Searches:**
   - `SEO services Morocco`, `SEO consultant MENA`, `Middle East organic search strategy`.

## 3. Top-Level Topic Clusters & Keyword Ownership

| Cluster ID | Topic Theme | Primary Keyword (FR) | Primary Keyword (EN) | Provenance |
|---|---|---|---|---|
| `CL-001` | Brand & General Consulting | `consultant SEO Maroc` | `SEO consultant` | Proxy |
| `CL-002` | Strategic Organic Growth | `expert SEO Maroc` | `international SEO consulting` | Proxy |
| `CL-003` | Proximity & Map Pack | `SEO local Maroc` | `local SEO services` | Proxy |
| `CL-004` | Crawl & Core Web Vitals | `SEO technique` | `technical SEO consultant` | Proxy |
| `CL-005` | Comprehensive Auditing | `audit SEO Maroc` | `comprehensive SEO audit` | Proxy |
| `CL-006` | Online Retail & Stores | `SEO e-commerce Maroc` | `ecommerce SEO services` | Proxy |
| `CL-007` | Cross-Border & Multilingual | `SEO international` | `multilingual SEO strategy` | Proxy |
| `CL-008` | Semantic Keyword Research | `recherche de mots-clés SEO` | `search intent keyword research` | Proxy |
| `CL-009` | AI & Generative Search | `GEO AEO référencement IA` | `generative engine optimization` | Proxy |
| `CL-010` | B2B Commercial Pricing | `tarifs SEO Maroc` | `SEO consulting pricing` | Proxy |
| `CL-011` | Moroccan Market Focus | `référencement naturel Maroc` | `SEO services Morocco` | Proxy |
| `CL-WEB-001` | Full-Service Web Development Hub | `création de site web Maroc` | `custom web development services` | Verified SERP |
| `CL-WEB-002` | Bespoke Custom Software & Architecture | `développement web sur mesure` | `bespoke web software development` | Verified SERP |
| `CL-WEB-003` | E-commerce & Transactional Stores | `création site e-commerce Maroc` | `ecommerce website development` | Verified SERP |
| `CL-WEB-004` | SaaS & React Web Applications | `développement application web React` | `React web application development` | Verified SERP |
| `CL-WEB-005` | Native & Cross-Platform Mobile Apps | `développement application mobile` | `mobile app development services` | Verified SERP |
| `CL-WEB-006` | Performance & Headless WordPress | `développement WordPress sur mesure` | `custom WordPress development` | Verified SERP |
| `CL-WEB-007` | Ergonomics, UI/UX Design & CRO | `conception UX UI design` | `UX UI design services` | Verified SERP |
| `CL-WEB-008` | High-SLA Maintenance & Optimization | `maintenance site web et performance` | `website maintenance and optimization` | Verified SERP |
| `CL-WEB-009` | Traffic-Preserving Redesigns & Migrations | `refonte de site web SEO` | `SEO website redesign services` | Verified SERP |
| `CL-WEB-010` | Commercial Development Pricing & Quotes | `tarif création site web Maroc` | `web development cost estimate` | Verified SERP |

## 4. Web Development Architecture Cluster (SERP Competitor Intelligence)

**Grounding:** Based on 20 comprehensive SERP extractions archived in `docs/04-seo-engineering/plan/competitor-research/`.

### 4.1 Moroccan Francophone Market Landscape
1. **Dominant Competitors:** `webi.ma`, `creasitewebmaroc.com`, `maroc-web-solutions.com`, `developpement-web-maroc.com`, `nexusmedia.ma`, `capitole-formation.ma`.
2. **Key SERP Patterns:**
   - Moroccan decision-makers search heavily for pricing transparency (`tarif création site web Maroc`, `prix site web Maroc`), CMI / local payment gateway compatibility (`création site e-commerce Maroc`), and code independence without subscription lock-in (`développement web sur mesure`).
   - Many incumbent agency pages suffer from outdated WordPress page builders, poor Core Web Vitals (LCP > 3.5s on mobile 4G), and thin keyword stuffing.
   - Our positioning leverages custom TypeScript/React architectures, CNDP Law 09-08 compliance, sub-500ms TTFB, and integrated technical SEO.

### 4.2 International English Market Landscape
1. **Dominant Competitors:** `turing.com`, `clevertech.biz`, `scand.com`, `bairesdev.com`, `thoughtbot.com`, `clutch.co`.
2. **Key SERP Patterns:**
   - Global tech leads, SaaS founders, and enterprise CTOs seek senior full-stack engineering (`custom web development services`, `bespoke web software development`, `React web application development`), transparent estimation protocols (`web development cost estimate`), and SLA-backed maintenance (`website maintenance and optimization`).
   - Winning international SERP content features architecture diagrams, predictable delivery roadmaps, measurable performance metrics, and zero vendor lock-in.
