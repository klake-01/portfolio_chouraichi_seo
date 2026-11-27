# Backend Engineering Rules

**Last verified:** 2026-11-14

## 1. Core Engineering Principles
1. **Decoupled Service Architecture:** The public frontend remains a high-performance static/prerendered client. The backend executes as an independent containerized API service.
2. **Framework Standard:** For optimal synergy with the React 19 / TypeScript frontend, the approved backend framework is **Fastify with TypeScript** (or NestJS). Fastify provides native schema-based serialization, high throughput (> 30,000 req/sec), zero-copy JSON parsing, and first-class async/await routing.
3. **Boundary Schema Validation:** Zero unvalidated data may enter service logic. Every inbound HTTP request body, query parameter, and URL param must be validated at the route boundary using **Zod** or JSON Schema (TypeBox).
4. **Controller / Service / Repository Layering:**
   - **Controllers:** Handle HTTP transport, request parsing, status codes, and response serialization.
   - **Services:** Contain domain business logic, lead qualification, notifications, and workflow rules.
   - **Repositories / ORM:** Handle PostgreSQL persistence via **Prisma** or **Drizzle ORM** with strict transaction isolation.
5. **Idempotency & Resilience:** All transactional lead/booking mutations must support idempotent submissions to prevent duplicate records when users click repeatedly.

## 2. Error Handling & Response Standards
All API responses must follow a strict, predictable JSON envelope:

### Success Response (`200 OK` / `201 Created`):
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2026-11-14T22:00:00Z",
    "requestId": "req_abc123"
  }
}
```

### Error Response (`400 Bad Request`, `401 Unauthorized`, `429 Too Many Requests`, `500 Internal Error`):
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Invalid email address format.",
    "details": [
      { "field": "email", "issue": "Must be a valid RFC 5322 address" }
    ]
  },
  "meta": {
    "timestamp": "2026-11-14T22:00:00Z",
    "requestId": "req_abc123"
  }
}
```

## 3. Logging & Telemetry Rules
- Use structured JSON logging (**Pino** logger).
- Every log message must include `requestId`, `timestamp`, `environment`, and `durationMs`.
- **FORBIDDEN:** Never log plaintext passwords, bearer tokens, full credit card numbers, or Moroccan/EU national ID numbers.
