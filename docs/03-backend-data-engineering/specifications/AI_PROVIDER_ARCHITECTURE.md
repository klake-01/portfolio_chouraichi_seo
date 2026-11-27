# AI PROVIDER & EDITORIAL QUALITY ARCHITECTURE (STRICT ZERO-COST VALIDATION)

**Date:** 2026-11-18 (Revised v2.0 — Final Architecture Corrections)  
**Layer:** L03 — Backend & Data Engineering / L04 — SEO Engineering  
**Supported Providers (Initial Release):** 1. **OpenRouter** · 2. **Google Gemini**  
**Cost Policy:** **STRICT SERVER-SIDE ZERO-COST VALIDATION (0.00 USD / Token Enforcement)**  
**Status:** PROPOSED (Awaiting Approval)

---

## 1. Hardened Server-Side Zero-Cost Model Validation

Free model availability on OpenRouter and Google Gemini changes dynamically over time (models can be added, rate-limited, or transitioned from free preview to paid). To guarantee **zero accidental billing under any circumstance**, the backend enforces a **4-Layer Server-Side Zero-Cost Guard**:

### Layer 1: Live Catalog Refresh & Strict Pricing Inspection
- **OpenRouter (`openRouterFreeAdapter.ts`):**
  - Fetches `GET https://openrouter.ai/api/v1/models` (cached in Redis for at most `15 minutes` under `cms:ai:openrouter:free_models`).
  - A model is accepted into the eligible free registry **if and only if every pricing dimension equals zero**:
    ```ts
    const isStrictlyFree = (m: OpenRouterModel): boolean => {
      if (!m.pricing) return false;
      const promptCost = Number(m.pricing.prompt ?? 1);
      const completionCost = Number(m.pricing.completion ?? 1);
      const requestCost = Number(m.pricing.request ?? 0);
      const imageCost = Number(m.pricing.image ?? 0);
      return (
        promptCost === 0 &&
        completionCost === 0 &&
        requestCost === 0 &&
        imageCost === 0
      );
    };
    ```
- **Google Gemini (`geminiFreeAdapter.ts`):**
  - Queries `GET https://generativelanguage.googleapis.com/v1beta/models` and intersects discovered models against an explicit server-side allowlist of Google AI Studio Free-Tier eligible model families (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-2.0-flash-lite`, `gemma-3-27b-it`), rejecting any billing-only enterprise/pro-preview endpoints when running in free-only mode.

### Layer 2: Pre-Execution Live Re-Verification
- Immediately before executing any `/api/v1/admin/ai/execute` request, the backend re-verifies `modelId` against the current verified zero-cost catalog.
- If a model that was free yesterday has changed its pricing on OpenRouter today (`promptCost > 0`), the backend **blocks execution before sending the prompt**, refreshes the cached catalog, marks the model as `NO_LONGER_FREE`, and returns `403 MODEL_NO_LONGER_FREE` prompting the user to select an active free model.

### Layer 3: Explicit Prohibition of Provider-Side Paid Fallbacks
- Outbound OpenRouter requests always include:
  ```json
  {
    "model": "<verified-free-model-id>",
    "provider": {
      "allow_fallbacks": false
    }
  }
  ```
- This prevents OpenRouter from routing a congested free endpoint to a paid fallback provider.

### Layer 4: Dynamic Quota & Availability Recovery
- When a free model returns HTTP `429` (Rate Limit / Quota Exhausted) or HTTP `503` (Model Overloaded):
  1. The backend records `status = 'RATE_LIMITED'` in `ai_tasks` and marks that model with a temporary cooldown badge (`Cooldown 60s`) in Redis.
  2. If the administrator configured a **Secondary Free Fallback Model** (e.g., primary `google/gemma-3-27b-it:free` -> secondary `meta-llama/llama-3.3-70b-instruct:free` or Gemini Free Tier), the backend re-verifies that the secondary model is also strictly zero-cost (`cost === 0`) and retries once.
  3. If no eligible free model has available quota, the API returns a clear, actionable message (`429 FREE_QUOTA_EXHAUSTED`) without ever touching a paid model.

---

## 2. AI Execution & Human-in-the-Loop Workflow

```mermaid
sequenceDiagram
    participant Admin as Administrator (Editor / AI Studio)
    participant API as Fastify /api/v1/admin/ai/execute
    participant Guard as 4-Layer Zero-Cost & Quota Guard
    participant Provider as OpenRouter (:free) / Gemini (Free Tier)
    participant DB as PostgreSQL (ai_tasks + ai_suggestions)
    participant Article as PostgreSQL (articles + article_versions)

    Admin->>API: POST { articleId, operationType: "SECTION_GEN", modelId, context }
    API->>Guard: Verify modelId in fresh (<=15m) zero-cost catalog (prompt=0, completion=0, request=0)
    alt Model is paid or no longer free
        Guard-->>Admin: 403 PAID_OR_DEPRECATED_MODEL_FORBIDDEN (Aborted)
    else Model is Verified Zero-Cost
        API->>DB: Create AiTask (status: PENDING, verifiedZeroCost: true)
        API->>Provider: POST Completion (allow_fallbacks: false, timeout: 45s)
        alt HTTP 429 Free Quota Exhausted
            Provider-->>API: 429 Rate Limited
            opt User-Configured Secondary Free Model Exists
                API->>Guard: Verify secondary model is also zero-cost
                API->>Provider: Retry on secondary free model
            end
        end
        Provider-->>API: Output + Token Usage
        API->>DB: Update AiTask (COMPLETED) + Insert AiSuggestion (status: PENDING)
        API-->>Admin: Display Side-by-Side Diff Preview ([Appliquer] / [Rejeter])
        Note over Admin,Article: Approved article content is NEVER overwritten automatically!
        Admin->>API: POST /api/v1/admin/ai/suggestions/:id/accept
        API->>Article: Save current state to article_versions + Apply accepted suggestion
    end
```

---

## 3. Eighteen Controlled Editorial AI Operations & 12-Point Anti-Slop Rubric

The 18 operations (`TOPIC_RESEARCH`, `INTENT_ANALYSIS`, `CONTENT_BRIEF`, `OUTLINE_GEN`, `SECTION_GEN`, `ARTICLE_DRAFT`, `CONTENT_REWRITE`, `CONTENT_EXPAND`, `GRAMMAR_CLARITY`, `SEO_REVIEW`, `KEYWORD_PLACEMENT`, `INTERNAL_LINKS_AI`, `METADATA_GEN`, `EXCERPT_GEN`, `ALT_TEXT_GEN`, `SCHEMA_ASSIST`, `FAQ_GEN`, `EDITORIAL_12PT_REVIEW`) enforce strict editorial excellence:
- **Zero AI Detector Evasion Gimmicks:** Focuses 100% on reader utility, technical depth, Moroccan/MENA market specificity (CMI, CNDP Loi 09-08, Casablanca/Rabat B2B context), concrete examples, and removal of banned AI cliché openings/conclusions.
- **No Fabricated Claims:** Prompts forbid inventing fake statistics or client testimonials, inserting explicit `[DONNÉE À VÉRIFIER : ...]` markers whenever empirical author data is required.
