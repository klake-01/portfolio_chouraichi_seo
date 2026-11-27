> Project copy of wee-seo-engineering v1.0, installed 2026-11-14.

---
name: wee-seo-engineering
description: WEE Layer 04. Builds the SEO engineering system of a website — technical SEO audit, on-page rules, keyword ownership and cannibalization prevention, silo/mother-page site architecture, URL and localization (hreflang) rules, internal linking, structured data, programmatic SEO (pSEO) governance, content production pipeline and the authoritative page inventory (xlsx + JSON schema) — producing docs/04-seo-engineering/ and updating the WEE orchestrator. Use for "run seo-engineering", "layer 4", "SEO audit/architecture/inventory", "pSEO", "keyword mapping", or as step 4 after wee-backend-data.
---

# Layer 04 — SEO Engineering

**Skill version 1.0** · Prerequisites: Layers 01–03. Follow `<skill-dir>/references/layer-protocol.md`.

## Objective
Treat SEO as an engineering and planning discipline: every indexable URL exists for a defined search purpose, is owned by exactly one keyword cluster, sits in a planned architecture, is linked intentionally, renders correct metadata/schema in the **generated HTML**, and is tracked in one authoritative inventory.

## Mandatory rules (never skip)
1. Every indexable page has a defined search purpose (intent + primary keyword + conversion goal).
2. One primary keyword cluster → one URL (keyword ownership). No duplicate ownership.
3. Validate cannibalization before creating or retargeting a page.
4. Label data provenance: **Verified** (GSC, keyword tool export provided by user), **Estimated** (tool estimate), **Proxy** (SERP observation, autocomplete), **Hypothesis**.
5. **Never fabricate** search volumes, difficulty, CPC, traffic or competitor metrics. No data → write "not measured" and list the data request.
6. Maintain **one** authoritative inventory (`inventory/website-inventory.xlsx` + `inventory/inventory.json`).
7. Define URL and localization rules before adding pages/languages.
8. Maintain an explicit internal-linking plan (mother ↔ children, siblings, contextual).
9. Validate canonical + hreflang relationships (self-canonical, reciprocal hreflang, x-default).
10. Structured data must match visible content.
11. Validate the **actual generated HTML** (built output or fetched page), not just source code.
12. Separate research data from approved strategy.
13. No page without defined intent and purpose — "thin" or speculative pages are rejected.
14. Update the inventory after every approved page change.
15. pSEO pages only with a unique-value data source, quality threshold and index-control rules.
