# Search Intent and Knowledge Graph Entities Specification

**Last verified:** 2026-11-14

## 1. Search Intent Mapping by URL Tier

| URL Tier | Representative URLs | Dominant Intent | Conversion Goal |
|---|---|---|---|
| **Root Homepage** | `/`, `/en/` | Commercial / Brand | Authority positioning, direct contact CTA |
| **Mother Hub** | `/seo/`, `/en/seo/` | Commercial Investigation | Exploration of service silos, lead capture |
| **Specialized Services** | `/seo/referencement-technique`, `/seo/audit-seo`, etc. | Commercial / Hire | Request audit proposal, book consultation |
| **Pricing Hub** | `/pricing`, `/seo/tarifs-consultant-seo` | Transactional | Select pricing package, schedule qualifying call |
| **Booking Page** | `/book-a-call`, `/en/book-a-call` | Transactional / Action | Confirmed calendar appointment (`noindex`) |
| **Supporting Articles** | `/blog/*` | Informational | Email newsletter opt-in, contextual click to service money page |
| **Legal Pages** | `/privacy-policy`, `/cookie-policy`, etc. | Navigational / Statutory | Legal transparency, compliance verification |

## 2. Knowledge Graph Entity Mapping

To dominate AI Overviews (AEO) and secure Google Knowledge Graph grounding, the site models structured entities connected through permanent `@id` URIs:

```mermaid
graph TD
    Person["Person: Yassine CHOURAICHI (@id: #person)"]
    WebSite["WebSite: Yassine Chouraichi Portfolio (@id: #website)"]
    Service["Service: SEO Consulting Services (@id: #service)"]
    Place["Place: Morocco / Casablanca (@id: #morocco)"]

    Person -->|"owns & operates"| WebSite
    Person -->|"provides"| Service
    Service -->|"targets"| Place
    WebSite -->|"hasPart"| WebPage["WebPages (Canonical URLs)"]
```

### 2.1 The Anchor Person Entity (`#person`)
- **Name:** Yassine CHOURAICHI
- **Job Title:** Consultant SEO & Développeur Web
- **SameAs Profiles (Target):** LinkedIn, GitHub, Google Scholar / Authoritative Industry Profiles.
- **KnowsAbout Entities:**
  - Search Engine Optimization (Wikidata: Q180711)
  - Technical SEO
  - Core Web Vitals
  - E-commerce SEO
  - Information Architecture (Wikidata: Q11005)
  - Web Development (Wikidata: Q386275)

### 2.2 The Geographic Entities
- **Country:** Morocco (Wikidata: Q1028)
- **Primary Business Hub:** Casablanca (Wikidata: Q7903)
- **International Coverage:** France, United Kingdom, United States, United Arab Emirates (Dubai / Abu Dhabi).
