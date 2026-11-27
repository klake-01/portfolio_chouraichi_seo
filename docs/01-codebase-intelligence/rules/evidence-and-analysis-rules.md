# Evidence and Analysis Rules

## 1. Evidence Levels
Every finding and claim documented across WEE deliverables must declare an explicit confidence level:

- **Verified:** Corroborated directly by physical source code, package manifests, configuration files, or validated runtime outputs. Includes exact `filepath:line_number` citation.
- **Inferred:** Strongly deduced from naming conventions, typical architectural patterns, or partial indicators, but lacking explicit compile-time or runtime proof. Must be explicitly flagged as `Inferred` pending further testing.
- **Unknown:** Area that cannot be conclusively confirmed from currently inspectable files (e.g. external CMS configurations, live server environments, uncommitted secrets).

## 2. Citation Format
Citations must adhere to standardized markdown links:
`[filename.ts:line](file:///absolute/path/to/filename.ts#L10-L25)` or relative reference `src/App.tsx:114-136`.

## 3. Severity Classification Scale
For technical debt and risk registers:

| Level | Definition | Response Timeline |
|---|---|---|
| **Critical** | Breaks production builds, introduces security exposures, crashes core user journeys, or severely damages SEO indexation. | Requires immediate remediation before new features. |
| **High** | Substantial performance penalty (Core Web Vitals failure), broken test tooling, or heavy architectural anti-patterns that impede maintainability. | Address in current or next immediate sprint. |
| **Medium** | Redundant or unused dependencies, inconsistent configuration, duplicate assets, or minor code bloat. | Schedule during regular maintenance refactoring. |
| **Low** | Cosmetic formatting inconsistencies, minor naming mismatches, or stylistic cleanups. | Backlog / opportunistic cleanup. |
