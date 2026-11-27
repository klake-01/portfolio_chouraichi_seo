# Content Production Rules

**Last verified:** 2026-11-14

## 1. Editorial Pipeline Stages

All content generated for `www.yassinechouraichi.com` must pass through the four designated pipeline gates:

```
[1. Content Brief] ──> [2. Draft Production] ──> [3. Editorial Approval] ──> [4. Production Deployment]
   (plan/briefs/)         (plan/drafts/)           (plan/approved/)          (Generated HTML / DB)
```

1. **Brief Stage:** Defines target URL, linguistic variant (`fr` or `en`), primary & secondary keywords, user search intent, competitor word count baseline, and mandatory internal links.
2. **Draft Stage:** Full markdown draft authored adhering to zero-dash constraints, heading hierarchy, and entity inclusion.
3. **Approval Stage:** Editorial sign-off by the lead SEO consultant verifying factual accuracy, tone of voice, and E-E-A-T credibility.
4. **Deployment:** Static prerender in `dist/` or publication via PostgreSQL article repository.

## 2. On-Page Structure & Depth Standards
1. **Single H1 Requirement:** Exactly one `<h1>` per page, placed above the fold, containing the primary keyword or close semantic variation.
2. **Strict Heading Hierarchy:** Never jump heading levels (e.g. `<h1>` followed directly by `<h3>`). Every `<h3>` must be logically grouped under a parent `<h2>`.
3. **Comprehensive Content Depth:**
   - Core Commercial Service Pages: Minimum 1,200 words of rich, structured technical content.
   - Informational Deep-Dive Articles: Minimum 1,800 to 2,500 words addressing related People-Also-Ask queries.
   - Legal Pages: Comprehensive statutory disclosures without artificial word truncation.
4. **Visual & Formatting Cadence:**
   - Include comparison tables, bulleted process breakdowns, or structured callout boxes every 300 words to maximize readability and time-on-page.
   - All images must include descriptive `alt` attributes containing relevant contextual keywords.

## 3. Experience, Expertise, Authoritativeness, and Trustworthiness (E-E-A-T)
- Every technical claim must be backed by tangible implementation methodologies (e.g. citing Google Search Central documentation, Chromium Core Web Vitals specifications, or W3C standards).
- Case study metrics must specify verifiable context (e.g. "Croissance de +140% du trafic organique en 6 mois pour une boutique e-commerce B2B").
- Author bios must link to the canonical Person entity (`https://www.yassinechouraichi.com/#person`).
