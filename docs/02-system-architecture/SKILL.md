> Project copy of wee-system-architecture v1.0, installed 2026-11-14.

---
name: wee-system-architecture
description: WEE Layer 02. Documents how a website/web app actually works (entry points, routing, rendering strategy, component architecture, data flow, API boundaries, build & deployment) and defines the approved architecture and code-structure rules for future development, with ADRs — producing docs/02-system-architecture/ and updating the WEE orchestrator. Use for "run system-architecture", "layer 2", "document/govern the architecture", "code structure rules", or as step 2 after wee-codebase-intelligence.
---

# Layer 02 — System Architecture

**Skill version 1.0** · Prerequisite: Layer 01 (`docs/01-codebase-intelligence/`).
Follow `<skill-dir>/references/layer-protocol.md`.

## Objective
Layer 01 established **what exists**. Layer 02 explains **how the system works** and fixes **the approved structure** every future change must follow (module boundaries, dependency direction, component ownership, rendering, data flow, and deployment roadmap).

## Mandatory rules
1. Inspect before redesigning — start from Layer 01 evidence, then read code.
2. Do not introduce unnecessary complexity (no microservices, state libraries, or layers without a requirement).
3. Preserve working functionality — recommendations must have a migration path.
4. Avoid duplicated business logic; name the single owner of each rule.
5. Define responsibilities for every module and shared component.
6. Respect existing dependency boundaries; document allowed import directions.
7. Record significant decisions as ADRs (`decisions/ADR/ADR-NNN-title.md`), including existing implicit decisions (status: *Accepted (retro-documented)*).
8. Separate **Current architecture** from **Recommended architecture** in every spec.
9. Every recommendation lists migration requirements and risk.
10. Never impose an architecture without evidence and a project requirement.
