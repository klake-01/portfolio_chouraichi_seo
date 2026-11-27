# Documentation Authority — Yassine Chouraichi Portfolio

| Rank | Source | Governs |
|---|---|---|
| 1 | ORCHESTRATOR.md | task coordination & workflow (never technical truth) |
| 2 | Approved registries & project config (LAYER_REGISTRY, SEO inventory, schema files, design tokens) | project facts and authoritative data |
| 3 | Layer README + SKILL.md | layer responsibilities & execution rules |
| 4 | Layer `rules/` then `specifications/` | implementation requirements |
| 5 | Reports, history, evidence | evidence & past decisions (never automatically current rules) |

**Code vs docs:** code is the truth for *what exists now*; approved specs are the truth for *how it must be built*. A mismatch is a finding, never silently "fixed" on either side.

## Conflict resolution
1. Identify both documents and the conflicting rules.
2. Inspect the actual implementation.
3. Determine the source of truth with the ranking above.
4. Propose a resolution to the user.
5. Get approval if it changes an established standard.
6. Update both documents.
7. Record it in `history/CHANGELOG.md` (and an ADR if architectural).

Never declare the ecosystem compliant while a known conflict is open — list it under *Outstanding Issues*.

## Ownership
| Topic | Owning layer |
|---|---|
| Routes, rendering, module boundaries | 02 |
| Schema, APIs, auth, secrets | 03 |
| URLs, metadata, schema.org, inventory, internal links | 04 |
| Tokens, components, page patterns, motion, a11y | 05 |
| Budgets, tests, releases | 06 |
Shared topics (e.g. routing for SEO pages) → owner decides, the other layer references it, never duplicates it.
