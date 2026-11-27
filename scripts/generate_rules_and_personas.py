import os

BASE_DIR = r"C:\Users\HP\Desktop\portfolio_version_2\docs\seo_implementation\reference\pages_content"
RULES_DIR = os.path.join(BASE_DIR, "rules")
PERSONAS_DIR = os.path.join(BASE_DIR, "personas")

os.makedirs(RULES_DIR, exist_ok=True)
os.makedirs(os.path.join(PERSONAS_DIR, "french"), exist_ok=True)
os.makedirs(os.path.join(PERSONAS_DIR, "english"), exist_ok=True)

# 1. Global Content Rules
with open(os.path.join(RULES_DIR, "global_content_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# Global Content Creation Rules & Editorial Standards
**Brand:** Yassine CHOURAICHI | **Domain:** www.yassinechouraichi.com
**Target Markets:** Morocco (MA), France (FR), United States (USA), United Kingdom (UK), United Arab Emirates (UAE / GCC)

---

## 1. Brand Positioning & Core Tone of Voice
- **Senior Dual Expertise**: Yassine CHOURAICHI operates at the intersection of advanced technical SEO and modern web software engineering (React 19, TypeScript, Vite, Tailwind CSS).
- **Tone Profile**:
  - Analytical, credible, and direct.
  - Practical and business-outcome oriented (revenue growth, qualified demos, lower acquisition cost).
  - Transparent with zero agency jargon, buzzwords, or exaggerated claims.
  - No fabricated statistics, false guarantees of '#1 rankings', or invented client testimonials.
  - Consultative and empowering: positioning Yassine as a senior strategic partner rather than an outsourced ticket-taker.

---

## 2. Universal Typography & Punctuation Rules
- **ZERO Dash/Hyphen Punctuation in Visible Copy**:
  - Do NOT use hyphens (`-`), en-dashes (`–`), or em-dashes (`—`) as visible punctuation marks in page titles, headings, introductory text, body paragraphs, bullet points, or buttons.
  - Hyphens are strictly permitted only within technical attributes (URL slugs, CSS class names, HTML attributes, and standardized compound terms like e-commerce or cross-platform where grammatically unavoidable).
  - Replace dash punctuation with colons (`:`), periods (`.`), commas (`,`), or natural conjunctions (`et`, `and`, `avec`, `with`).

---

## 3. Mandatory Page Architecture (10 Pillars)
Every published page must systematically incorporate these ten structured sections:
1. **Hero Proposition**: Immediate clarity of identity, primary service offer, primary keyword, and clear conversion calls to action.
2. **Commercial Value Proposition**: Why this capability matters directly to the bottom line of the target business.
3. **Identified Client Bottlenecks**: Concrete pain points and technical/commercial obstacles experienced by the specific buyer persona.
4. **Comprehensive Service Architecture**: Granular, transparent breakdown of technical and strategic deliverables.
5. **Operational 4-Phase Methodology**: Diagnosis, Strategy, Execution, and Continuous Optimization.
6. **Technical & Algorithmic E-E-A-T Proof**: Demonstrable engineering competence, adherence to Google guidelines, Core Web Vitals mastery, and clean code principles.
7. **Documented Case Study Context**: Realistic project scenario demonstrating verified Search Console growth and conversion leaps.
8. **Authoritative FAQs (5 Questions Minimum)**: Resolving primary buyer hesitations, technical objections, and pricing considerations.
9. **Conversion & Consultation Block**: Direct low-friction pathway to request a preliminary technical audit or discuss project scope.
10. **Contextual Internal Linking**: Bidirectional silo links connecting parent hubs, sibling services, and conversion endpoints.
""")

# 2. French Content Rules
with open(os.path.join(RULES_DIR, "french_content_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# French Content Creation Rules: Morocco & Francophone B2B
**Target Audience:** Moroccan SMEs, Casablanca/Rabat commercial enterprises, French and European B2B leaders expanding into Africa.

---

## 1. Cultural & Commercial Context
- **Commercial Reality**: Moroccan business owners value direct, senior-level accountability. They have often suffered from slow agencies that outsource work to inexperienced juniors or rely on vanity traffic that never converts.
- **Tone & Idioms**: Flawless, professional corporate French (`fr-MA` / `fr`). Avoid superficial Parisian marketing fluff, but maintain high technical elegance.
- **Local Nuances**: Mention regional business centers (Casablanca, Rabat, Tanger, Marrakech) where contextually relevant, while demonstrating capability across nationwide and international operations.
- **Value Emphasis**: Transparent pricing, direct WhatsApp/phone contact, and concrete business outcomes (leads, calls, sales) over abstract SEO metrics.

---

## 2. Lexical & Entity Standards
- Use precise French SEO and engineering terminology: *référencement naturel*, *audit technique*, *cocon sémantique*, *maillage interne*, *données structurées*, *temps de chargement*, *taux de conversion*.
- Respect the brand punctuation directive: strictly zero hyphens or dashes as punctuation in visible DOM copy.
""")

# 3. English Content Rules
with open(os.path.join(RULES_DIR, "english_content_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# English Content Creation Rules: USA, UK, UAE & Global Tech
**Target Audience:** American SaaS founders, UK enterprise digital heads, UAE/Gulf regional directors, and international tech teams.

---

## 1. International Positioning & Market Nuance
- **Not a Translated Landing Page**: English pages must be authored from the ground up to reflect international B2B software and digital acquisition expectations.
- **Target Geographies**:
  - **United States**: Direct, ROI-focused, speed-oriented. SaaS metrics, pipeline generation, and cutting-edge React architecture.
  - **United Kingdom**: Analytical, structured, risk-mitigating. Zero-traffic-loss migrations, governance, and transparent retainers.
  - **UAE & GCC (Dubai, Abu Dhabi)**: Prestigious, high-velocity, modern. Cross-border search visibility, elite digital prestige, and multi-market dominance.
- **Dual Discipline Leverage**: Emphasize the rare combination of an elite technical SEO strategist who is also an experienced full-stack frontend engineer.

---

## 2. Vocabulary & Tone
- Crisp, active voice. Short, punchy sentences. High information density.
- Standard international business English (avoid hyper-regional slang).
- Strictly adhere to the zero-dash punctuation rule in visible copy.
""")

# 4. SEO Metadata Rules
with open(os.path.join(RULES_DIR, "seo_metadata_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# SEO Metadata Engineering Standards
**Applies to:** All 42 Localized Pages across French and English Silos

---

## 1. Title Tag Specifications
- **Length Constraint**: Strictly between 40 and 60 characters.
- **Keyword Placement**: Front-load the unique primary keyword within the first 35 characters.
- **Brand Signature**: End with `· Y.CHOURAICHI` or `| Yassine Chouraichi`.
- **Uniqueness**: Every single localized page must own an entirely unique title tag.

---

## 2. Meta Description Specifications
- **Length Constraint**: Strictly between 130 and 160 characters.
- **Component Formula**: [Action verb / Primary Value Hook] + [Secondary keyword entity] + [Concrete business outcome] + [Low-friction CTA].
- **No Deceptive Clickbait**: Describe the actual service deliverables truthfully.

---

## 3. Heading 1 (H1) Specifications
- **Quantity**: Exactly one `<h1>` tag per page.
- **Copy Standard**: Must state the central commercial promise without using dash or hyphen punctuation.
""")

# 5. Schema Rules
with open(os.path.join(RULES_DIR, "schema_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# Structured Data & Schema.org Engineering Rules
**Format:** JSON-LD (`@context: https://schema.org`)

---

## 1. Required Graph Nodes per Localized Page
1. **WebPage Node**:
   - `@id`: Canonical URL + `#webpage`
   - `inLanguage`: `fr-MA` (for French) or `en` (for English)
   - `isPartOf`: Global WebSite entity (`https://www.yassinechouraichi.com/#website`)
   - `about`: Reference to Global Person entity (`https://www.yassinechouraichi.com/#person`)
2. **Service / ProfessionalService Node**:
   - `@type`: `Service` or `ProfessionalService`
   - `@id`: Canonical URL + `#service`
   - `provider`: Reference to Person (`https://www.yassinechouraichi.com/#person`)
   - `areaServed`: Geo coordinates or Country nodes (MA, FR, US, GB, AE)
3. **BreadcrumbList Node**:
   - Hierarchical list with Position 1 (Home), Position 2 (Silo Hub), Position 3 (Current Page).

---

## 2. Strict Prohibitions
- Never fabricate fake review ratings (`AggregateRating`), fake awards, or non-existent physical phone/address claims.
- Never duplicate `@id` strings across different pages or languages.
""")

# 6. Content Quality Framework
with open(os.path.join(RULES_DIR, "content_quality_framework.md"), "w", encoding="utf-8") as f:
    f.write("""# Content Quality Framework & Evaluation Rubric
**Scoring:** 100 Points Total (Passing Grade: >= 90 Points)

| Category | Weight | Passing Threshold |
| :--- | :---: | :--- |
| **1. Search Intent Alignment** | 15 pts | Exact match to target user search motivation |
| **2. Keyword & Entity Strategy** | 15 pts | Natural primary/secondary integration with zero cannibalization |
| **3. Content Depth & Usefulness** | 20 pts | Concrete methodologies, technical depth, and actionable FAQs |
| **4. Persona Alignment** | 10 pts | Addresses real bottlenecks of MA, FR, US, UK, and UAE buyers |
| **5. SEO Metadata Engineering** | 10 pts | Title (40-60 chars), Meta Desc (130-160 chars) verified |
| **6. Heading Hierarchy & Clean Copy** | 10 pts | Single H1, hierarchical H2/H3, zero dash punctuation |
| **7. Internal Linking & Silo Integrity** | 5 pts | Parent, sibling, and conversion pathways maintained |
| **8. Localization Quality** | 5 pts | Native linguistic fluency; zero mechanical machine translation |
| **9. Schema & Technical Specification**| 5 pts | Valid JSON-LD graph with breadcrumbs and stable IDs |
| **10. Conversion Strategy (CRO)** | 5 pts | Compelling value hooks and low-friction consultation paths |

### Critical Blockers (Instant Failure):
- Any dash or hyphen used as visible punctuation in DOM copy.
- Duplicate primary keyword assignment across different pages.
- Title or Meta description outside strict character bounds.
- Missing required sections or invalid JSON-LD schema syntax.
""")

# 7. Buyer Persona Framework
with open(os.path.join(RULES_DIR, "buyer_persona_framework.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona Strategic Framework
**Targeting:** High-Value Decision Makers Across 5 Core Geographies

---

## 1. Moroccan Business Owner (SME / Growth Enterprise)
- **Profile**: Owner, Managing Director, or Commercial Head based in Casablanca, Rabat, or Tangier.
- **Pain Points**: Wasted money on unqualified agencies; website generates zero inquiries; competitors dominate Google search.
- **Winning Angle**: Senior personal attention, transparent technical roadmap, direct phone/WhatsApp communication, local market understanding.

---

## 2. French B2B Marketing VP (Tech & Services)
- **Profile**: VP of Marketing or Head of Inbound in Paris, Lyon, or remote European hubs.
- **Pain Points**: Inbound stagnation, high Google Ads CPA, technical debt blocking crawlability.
- **Winning Angle**: Technical SEO mastery, developer-level execution, clean data-informed reporting.

---

## 3. US Tech Founder & Head of Growth (SaaS / Platforms)
- **Profile**: Founder, CTO, or VP Growth in San Francisco, New York, Austin, or remote USA.
- **Pain Points**: Fluff agency deliverables; slow development velocity; Core Web Vitals penalties.
- **Winning Angle**: Elite React 19/TypeScript developer who engineers SEO directly into code.

---

## 4. UK Enterprise Digital Director (Retail / Corporate)
- **Profile**: Digital Director managing multi-brand or complex domain architectures in London or Manchester.
- **Pain Points**: Redesign traffic loss risks; complex international hreflang conflicts.
- **Winning Angle**: Bulletproof migration protocols, 1:1 redirect frameworks, risk mitigation.

---

## 5. UAE & GCC Regional Leader (Luxury / Enterprise)
- **Profile**: Managing Director or Regional CMO in Dubai, Abu Dhabi, or Riyadh.
- **Pain Points**: Slow execution from traditional agencies; generic templates; demand for digital prestige.
- **Winning Angle**: World-class visual sophistication, 90+ Lighthouse speeds, and cross-border commercial visibility.
""")

# 8. Internal Linking Rules
with open(os.path.join(RULES_DIR, "internal_linking_rules.md"), "w", encoding="utf-8") as f:
    f.write("""# Internal Linking Architecture & Silo Integrity Rules
**Principles:** Topical Silos, Contextual Anchor Text, Zero Cross-Language Leakage

---

## 1. Silo Containment
- French pages must exclusively link to other French pages (`/fr/...` or root `/`).
- English pages must exclusively link to other English pages (`/en/...`).
- The only cross-language links permitted are global language toggle buttons in header/footer.

---

## 2. Link Types per Page
1. **Parent Upward Link**: Every mother page links cleanly back to its respective silo hub (`/seo/` or `/web-development/`).
2. **Sibling Cross-Links**: Every mother page contextually links to 2 related sibling services (e.g. SEO Audit links to Technical SEO and Consulting Pricing).
3. **Conversion Endpoint Link**: Every page links directly to the Contact / Project Discovery section.
4. **Anchor Text Standard**: Descriptive, intent-aligned phrases (e.g. 'consultez nos prestations de SEO technique' or 'explore our comprehensive SEO audit services') rather than generic 'cliquez ici' or 'learn more'.
""")

# Persona markdown files
with open(os.path.join(PERSONAS_DIR, "french", "morocco_sme_founder.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona: Moroccan SME Founder & Managing Director
- **Geographic Base**: Casablanca, Rabat, Tangier, Marrakech (Morocco)
- **Business Profile**: Established enterprise with 10 to 100 employees in professional services, industrial supplies, healthcare, or real estate.
- **Search Intent**: Needs a trustworthy expert to generate consistent, qualified commercial inquiries via Google.
- **Key Decision Criteria**: Direct access to senior expertise, proven results without false promises, clear deliverables, transparent investment.
""")

with open(os.path.join(PERSONAS_DIR, "french", "france_b2b_marketing_director.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona: French B2B Marketing & Inbound Director
- **Geographic Base**: Paris, Lyon, Nantes, Brussels, Geneva (Francophone Europe)
- **Business Profile**: B2B technology company, SaaS provider, or specialized consultancy.
- **Search Intent**: Seeking technical SEO excellence and high-converting frontend web engineering to lower customer acquisition cost.
- **Key Decision Criteria**: Technical rigor, ability to review and optimize source code, deep semantic understanding, transparent reporting.
""")

with open(os.path.join(PERSONAS_DIR, "english", "us_tech_founder_head_of_growth.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona: US Tech Founder & Head of Growth
- **Geographic Base**: San Francisco, New York, Austin, Chicago, Remote USA
- **Business Profile**: Funded technology startup, B2B SaaS platform, or high-growth tech service.
- **Search Intent**: Looking for senior technical SEO and bespoke React engineering to build a durable inbound customer acquisition engine.
- **Key Decision Criteria**: Modern frontend stack (React, TypeScript), Core Web Vitals 90+ speeds, direct engineering execution, zero fluff.
""")

with open(os.path.join(PERSONAS_DIR, "english", "uk_enterprise_digital_director.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona: UK Enterprise Digital Director
- **Geographic Base**: London, Manchester, Edinburgh, Bristol (United Kingdom)
- **Business Profile**: Established mid-market enterprise or multi-brand corporate organization.
- **Search Intent**: Demands risk-mitigated technical SEO, international search architecture, and migration-safe redesigns.
- **Key Decision Criteria**: Governance, meticulous redirect and canonical handling, clear project milestones, proven track record.
""")

with open(os.path.join(PERSONAS_DIR, "english", "uae_gcc_business_leader.md"), "w", encoding="utf-8") as f:
    f.write("""# Buyer Persona: UAE & GCC Regional Business Leader
- **Geographic Base**: Dubai, Abu Dhabi (UAE), Riyadh (Saudi Arabia), Doha (Qatar)
- **Business Profile**: Regional commercial group, luxury brand, financial technology firm, or international trading hub.
- **Search Intent**: Seeks prestigious, high-speed digital web presence and dominant search visibility across regional and global markets.
- **Key Decision Criteria**: High visual elegance, instantaneous performance, elite responsiveness, and strategic commercial acumen.
""")

print("Rules and Personas successfully generated in:", RULES_DIR, "and", PERSONAS_DIR)

