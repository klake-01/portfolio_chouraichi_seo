# API Architecture

**Last verified:** 2026-11-14

## 1. Current State: Zero Active Internal Backend APIs

The portfolio currently operates with **no internal REST, GraphQL, RPC, or WebSocket API endpoints**:
- All requests for pages and assets are fulfilled as static files or handled via client-side JavaScript memory.
- There are no server-side route handlers or controllers executing at runtime.

## 2. External Third-Party Integrations & Services

| External Service | Integration Type | Mechanism | Privacy Control |
|---|---|---|---|
| **Google Analytics 4** | Telemetry / Audience | `window.gtag` via `consentManager.ts` | Gated behind explicit cookie consent (`analytics_storage`) |
| **Google Fonts** | Web Font Delivery | Async `<link rel="preload">` in `index.html` | Preconnected, non-blocking |
| **External Booking (Planned)** | Calendar Scheduling | Embedded widget / external redirect link in `BookCallPage.tsx` | No user tracking before interaction |

## 3. Specifications for Future Backend API Service (Docker Target)

When an internal backend API is introduced to support dynamic features (e.g. contact form processing, lead capturing, or an admin dashboard), the following architectural contracts are mandatory:

```
[Browser Client] 
      │ HTTPS POST /api/v1/leads (JSON)
      ▼
[Reverse Proxy / Nginx in Docker]
      │ Proxy pass to backend container
      ▼
[API Microservice (Node/Fastify or Python/FastAPI)]
      │
      ├── Input Validation (Zod / Pydantic schema)
      ├── Rate Limiting (10 req/min per IP)
      ├── CSRF Token Verification
      └── Persistence (Database / Email dispatch)
```

### Contract Standards for Future Endpoints:
1. **Endpoint Prefix:** All backend endpoints must live under `/api/v1/` to prevent collisions with static SPA route paths.
2. **Standard Payload Format:**
   - Success: `{ "success": true, "data": { ... } }`
   - Error: `{ "success": false, "error": { "code": "INVALID_INPUT", "message": "..." } }`
3. **Decoupled Deployment:** The API must run as an isolated container in `docker-compose.yml`, separate from the static frontend Nginx container.
