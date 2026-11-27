# Storage and Integrations Specification

**Last verified:** 2026-11-14

## 1. Static Asset & Media Storage
- **Current State:** All brand images, icons, and hero visuals are committed in `public/` and `src/assets/images/` as compressed `.webp` files.
- **Future Media Storage (Articles & Lead Uploads):**
  - When non-technical admin users upload images for blog articles or client audit files:
  - Storage Backend: S3-compatible object storage (Cloudflare R2 or AWS S3).
  - Image Pipeline: Automatic conversion to WebP with WebP multi-resolution responsive derivatives (mobile, tablet, desktop) generated at upload time via `sharp`.
  - Direct Serving: Delivered via global CDN edge caching (`cdn.yassinechouraichi.com`).

## 2. Transactional Email Integrations

When clients submit contact forms or schedule consultations, the backend dispatches transactional notifications:
- **Provider Recommendation:** **Resend** or **Postmark** (highest deliverability for transactional mail).
- **Templates:**
  1. `lead-notification`: Alerts the consultant immediately upon new inquiry submission with lead details, company, and project requirements.
  2. `lead-acknowledgment`: Auto-acknowledges receipt to prospect in French or English with standard response timeline.
  3. `booking-confirmation`: Transmits calendar invitation (`.ics` attachment) and video call URL.
  4. `privacy-request-receipt`: Transmits statutory 30-day tracking ticket code (`PR-YYYY-NNNN`) under Moroccan Law 09-08 and GDPR.

## 3. Privacy & Telemetry Integrations
- **Google Analytics 4 & Consent Mode v2:**
  - Integrated via `src/services/consentManager.ts`.
  - Backend does not transmit telemetry data directly; it strictly respects client-side Google Consent Mode v2 signals.
  - IP addresses stored in lead logs are cryptographically hashed (SHA-256 with secret salt) to prevent raw IP harvesting.
