# SECURITY, SOFT-DELETE SAFETY & SETTINGS ARCHITECTURE PLAN

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L03 — Backend & Data Engineering  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Authentication & Session Preservation

In strict compliance with Rule 21.5 (*"Do not change the existing authentication system"*):
- The existing `AdminUser` model (`admin_users`), Argon2id password hashing (`argon2.argon2id`, `memoryCost: 65536`, `timeCost: 3`), and HTTP-only signed JWT cookie (`session_token`) in `backend/src/routes/auth.ts` remain the single authentication engine.
- A reusable Fastify preHandler hook (`backend/src/middleware/authGuard.ts`) verifies both the JWT signature and `user.tokenVersion === decoded.tokenVersion` across all `/api/v1/admin/*` endpoints.

---

## 2. Two-Stage Deletion Safety & Shared Record Preservation

In accordance with Requirement #8:
1. **Default Soft Deletion (`deletedAt`):**
   - Standard single delete and bulk delete actions on **Articles**, **Prospects (`client_leads`)**, and **Audits (`audit_inquiries`)** execute a non-destructive soft delete (`UPDATE ... SET deleted_at = NOW()`).
   - Soft-deleted records move to the **Corbeille (Trash)** filter view and can be restored in one click (`PATCH /api/v1/admin/*/restore`).
2. **Explicit Confirmation for Permanent Purge:**
   - Permanent database deletion (`DELETE /api/v1/admin/*/:id/purge` or `POST /api/v1/admin/*/bulk-purge`) is only callable on soft-deleted records or via an explicit double-confirmation modal (`<ConfirmDeleteModal mode="PERMANENT_PURGE" />`).
3. **Referential Protection of Shared Records:**
   - Permanently purging an article cascades only to its owned child records (`article_versions`, `article_keywords` join rows, `article_media` join rows, `seo_audits`, `ai_suggestions`, `article_ctas`, `article_schemas`, `publishing_logs`).
   - It **never deletes** shared `keywords`, `media_assets`, `categories`, `tags`, `cta_templates`, or `url_redirects` (`onDelete: SetNull`).
   - Attempting to delete a `MediaAsset` that is currently referenced by any `article_media` row or `articles.featuredImageId` returns `409 CONFLICT_IN_USE` with the exact list of referencing articles.

---

## 3. AI Provider Secret Vault (`cryptoVault.ts`) & Zero-Cost Enforcement

```mermaid
flowchart LR
    AdminInput["Admin UI: Paste API Key\nsk-or-v1-9a8b7c...f3e2"] -->|HTTPS POST /api/v1/admin/ai/providers| Fastify["Fastify Backend"]
    Fastify -->|AES-256-GCM Encrypt\nKey: sha256(COOKIE_SECRET + JWT_SECRET)| Vault["PostgreSQL: ai_providers\nencryptedApiKey: iv:authTag:ciphertext\nkeyMask: 'sk-or-v1-••••••••f3e2'"]
    Vault -->|GET /api/v1/admin/ai/providers| AdminDisplay["Admin UI Receives ONLY:\n{ provider: 'OPENROUTER', isConnected: true, keyMask: 'sk-or-v1-••••••••f3e2' }"]
```

1. **AES-256-GCM Encryption at Rest:** API keys for OpenRouter and Gemini are encrypted with a 12-byte IV and 16-byte authentication tag before saving to `ai_providers.encryptedApiKey`.
2. **Zero Frontend Key Exposure:** No endpoint ever returns the decrypted key; the frontend only sees `keyMask` (`sk-or-v1-••••••••f3e2`).
3. **Server-Side Zero-Cost Guard:** Before invoking any AI model, the backend validates that the target `modelId` has `prompt === 0 && completion === 0 && request === 0` in the live provider catalog and sets `provider: { allow_fallbacks: false }` so no paid model can ever be triggered, even if a client attempts to spoof a paid `modelId` in the POST payload (`403 PAID_MODEL_FORBIDDEN`).

---

## 4. Content & Media Security Controls

1. **Server-Side HTML Sanitization (`sanitize-html`):** Strips all `<script>`, event handlers (`onerror`, `onload`), and unauthorized `<iframe src>` from `contentHtml` on every save and autosave.
2. **Multipart Upload Validation:** Verifies magic bytes (`image/jpeg`, `image/png`, `image/webp`, `image/avif`), enforces a `10 MB` limit, strips path traversal sequences, and generates clean `.webp` and `.avif` derivatives via `sharp`.
