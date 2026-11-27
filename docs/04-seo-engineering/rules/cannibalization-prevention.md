# Cannibalization Prevention Rules

**Last verified:** 2026-11-14

## 1. What Constitutes Keyword Cannibalization
Keyword cannibalization occurs when multiple URLs on `www.yassinechouraichi.com` compete for the same user intent on Google. Symptoms include:
- SERP rank fluctuation between two or more URLs.
- Google frequently swapping the landing page displayed for a primary query.
- Dilution of inbound backlinks and internal PageRank across duplicate pages.

## 2. Prevention Protocol

### Rule 1: Clear Intent Stratification
Separate pages strictly by search intent:
- **Commercial Intent:** Owned exclusively by the **Mother Service Pages** (e.g. `/seo/referencement-technique/` targets clients searching to hire an expert).
- **Informational Intent:** Owned by **Sub-Articles and Guides** (e.g. `/blog/comment-ameliorer-lcp-core-web-vitals/` targets developers learning how to fix LCP).
- **Transactional Intent:** Owned by **Pricing and Booking Pages** (e.g. `/seo/tarifs-consultant-seo/` and `/pricing/`).

### Rule 2: Automated Inventory Audit
Run `python scripts/build_inventory.py` on every inventory update. The script parses `inventory/inventory.json` and automatically triggers an exit code failure if duplicate `primary_keyword` entries are detected across indexable pages.

## 3. Remediation Matrix for Existing Cannibalization

| Scenario | Detection Signal | Approved Remediation Action |
|---|---|---|
| **Two pages target identical commercial query** | Two service pages rank on page 2 for the same keyword | Consolidate content into the stronger URL; implement a permanent `301 Moved Permanently` redirect from the weaker URL. |
| **Blog post outranks core service money page** | Informational guide ranks above commercial hub for transactional queries | Strip commercial anchor text from the blog post; add prominent above-the-fold contextual CTA link pointing to the money page. |
| **Linguistic slug collisions** | English and French pages lack clean hreflang cross-references | Enforce bidirectional `<link rel="alternate" hreflang="...">` tags with self-referential canonicals. |
