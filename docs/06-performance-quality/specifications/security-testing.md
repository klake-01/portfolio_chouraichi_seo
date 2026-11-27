# Security Testing Specification

| Document Metadata | Details |
|---|---|
| Document Type | Security Testing & Vulnerability Assessment Specification |
| Layer | 06 — Performance, Quality & Maintenance Engineering |
| Status | APPROVED |
| Version | 1.0 |
| Scope | Dependency vulnerabilities, secrets scanning, CSP, anti-abuse |

---

## 1. Automated Dependency Auditing

1. **Vulnerability Thresholds:**
   - Critical CVEs: 0 allowed (blocks deployment immediately).
   - High CVEs: 0 allowed in production dependencies.
   - Moderate / Low: Remediated within 14 days or documented with risk assessment.
2. **Audit Execution:**
   - Ran `npm audit` during session to identify supply-chain risks.
   - Verified that no untrusted third-party CDN scripts (`<script src="https://unpkg.com/...">`) are loaded in production HTML.

---

## 2. Secrets & Credential Leak Prevention

1. **Static Secrets Scanning:**
   - Scan codebase for hardcoded API keys (`AIza...`, `sk-...`, `Bearer ...`).
   - All runtime secrets (e.g. Gemini API keys, PostgreSQL credentials) must be injected via environment variables (`process.env`) and defined in `.env.example`.
2. **Git Hygiene:**
   - `.gitignore` must strictly exclude `.env`, `.env.local`, `dist/`, `server.js`, and private keys.

---

## 3. Client-Side Security & Content Security Policy (CSP)

To prevent Cross-Site Scripting (XSS) and data exfiltration:
1. **CSP Headers (enforced in Docker/Nginx):**
   ```nginx
   add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;" always;
   add_header X-Content-Type-Options "nosniff" always;
   add_header X-Frame-Options "DENY" always;
   add_header Referrer-Policy "strict-origin-when-cross-origin" always;
   ```
2. **Form Anti-Abuse:**
   - Client-side honeypot field on contact forms.
   - Rate limiting on API endpoints (10 requests per 15 minutes per IP via Redis).
