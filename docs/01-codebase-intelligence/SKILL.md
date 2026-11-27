> Project copy of wee-codebase-intelligence v1.0, installed 2026-11-14.

---
name: wee-codebase-intelligence
description: WEE Layer 01. Read-only, evidence-based inspection of an existing website or web-app repository — technology stack, repository structure, file responsibilities, dependencies, existing documentation, technical debt and risks — producing docs/01-codebase-intelligence/ and updating the WEE orchestrator. Use when the user says "run codebase-intelligence", "inspect/analyse this repo", "layer 1", or as step 1 after wee-bootstrap. Works with any stack (Next.js, React, Vue, Nuxt, Astro, SvelteKit, Laravel, WordPress, Django, static HTML).
---

# Layer 01 — Codebase Intelligence

**Skill version 1.0** · Domain: understanding the existing project · Prerequisites: `wee-bootstrap` done.
Follow `<skill-dir>/references/layer-protocol.md` (phases 0–10, where `<skill-dir>` is the folder containing this `SKILL.md`). This file defines the layer-specific parts.

## Objective
Establish a complete, evidence-based understanding of the repository: what exists, how files are organised, which technologies are used, how things connect, and which problems exist. **Describe — never redesign.**

## Mandatory rules (never skip)
1. No source-code modifications.
2. No dependency installation or removal (no `npm install`, `composer install`, …) unless the user explicitly allows it for inspection.
3. No configuration modifications.
4. No database access that writes; no migrations.
5. No file deletion or renaming.
6. Inspect real evidence; never invent architecture from conventions alone. A framework "probably" used is *Inferred*, not *Verified*.
7. Preserve existing documentation — audit it, don't rewrite it.
8. State uncertainty explicitly (Verified / Inferred / Unknown).
9. Distinguish existing implementation from proposed improvements.
10. Never print secret values. `.env` files: key names only.
11. Never claim 100% coverage when folders are unreadable, ignored, or too large — list them in *Scope › Excluded*.

## Deliverables (Phase 5) — `docs/01-codebase-intelligence/`
- README.md (contract A–J)
- SKILL.md (project copy)
- rules/inspection-rules.md
- rules/evidence-and-analysis-rules.md
- specifications/technology-stack.md
- specifications/repository-structure.md
- specifications/file-responsibility-map.md
- specifications/dependency-analysis.md
- specifications/existing-documentation-audit.md
- deliverables/codebase-analysis.md
- deliverables/technical-debt-register.md
- deliverables/risk-register.md
- validation/inspection-completeness-checklist.md
- reports/initial-inspection-report.md
- evidence/repo-scan.md, evidence/repo-scan.json
