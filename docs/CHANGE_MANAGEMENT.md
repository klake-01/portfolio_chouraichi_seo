# Change Management — Yassine Chouraichi Portfolio

## 1. Principle
A change to a reusable rule or pattern is never an isolated edit: update the canonical spec, propagate to dependents, test them, record it.

## 2. Canonical specifications
Every reusable pattern has exactly one spec that names: canonical spec path · implementation path · consumers · dependencies · validation method.

## 3. Propagation matrix
| Change type | Required propagation |
|---|---|
| Shared component | all relevant consumers (find with code search) + component spec + visual/e2e tests |
| Design token | all components using the token + token spec |
| Page pattern | pages using the pattern where applicable |
| Database entity | migrations, API contracts, app consumers, seed/fixtures |
| API contract | all clients/services, contract tests, API docs |
| SEO rule | affected pages, inventory, SEO tests |
| Routing rule | route registry, redirects, sitemap, tests |
| Performance rule | affected implementation patterns, budgets |
Propagation is dependency-based — never blind rewrites of untouched pages.

## 4. Documentation synchronization (after every approved implementation)
- [ ] specs updated  - [ ] canonical patterns updated  - [ ] dependency map updated
- [ ] test matrix updated  - [ ] inventory updated (if pages)  - [ ] CHANGELOG appended
- [ ] plan marked IMPLEMENTED  - [ ] playbook created/updated  - [ ] README updated if responsibilities changed

## 5. Layer update procedure
Identify change → affected docs → inspect implementation → propose updates → approval → apply → validate consistency (`validate_docs.py`) → record → update registry.

Layers must be re-run (status `NEEDS_UPDATE`) when: new technology, architecture change, schema change, new page pattern, budget/test policy change, recurring problem discovered.

## 6. History
`history/` is append-only. Superseded decisions are marked *superseded by …*, never deleted.
