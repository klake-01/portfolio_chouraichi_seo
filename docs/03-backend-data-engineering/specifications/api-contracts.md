# API Contracts Specification

**Last verified:** 2026-11-14

## 1. Public Ingestion Endpoints (Connecting Existing UI Forms)

### 1.1 Submit Contact Inquiry
- **Endpoint:** `POST /api/v1/client-leads`
- **Source UI:** `src/components/ContactSection.tsx`
- **Auth:** None (Public)
- **Rate Limit:** 5 requests / 15 minutes per IP (Redis)
- **Request Body (JSON):**
  ```json
  {
    "fullName": "Karim El Alami",
    "email": "karim@example.ma",
    "phone": "+212600112233",
    "websiteUrl": "https://example.ma",
    "serviceInterest": "Stratégie SEO et Croissance Organique",
    "message": "Bonjour, nous souhaitons améliorer notre visibilité locale sur Casablanca.",
    "consentGranted": true
  }
  ```
- **Validation Schema (Zod):**
  `fullName: z.string().min(2).max(120)`, `email: z.string().email()`, `consentGranted: z.literal(true)`
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "data": {
      "leadId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "status": "NEW"
    }
  }
  ```

### 1.2 Request Quick SEO Diagnostic
- **Endpoint:** `POST /api/v1/quick-audits`
- **Source UI:** `src/components/QuickAuditModal.tsx`
- **Auth:** None (Public)
- **Rate Limit:** 3 requests / 15 minutes per IP
- **Request Body (JSON):**
  ```json
  {
    "targetUrl": "https://example.ma",
    "email": "prospect@example.ma"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "auditId": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "status": "ANALYZED",
      "scores": {
        "lcp": "1.2s",
        "cls": "0.01",
        "structuredData": true,
        "recommendations": ["..."]
      }
    }
  }
  ```

### 1.3 Book Consultation Call
- **Endpoint:** `POST /api/v1/bookings`
- **Source UI:** `src/pages/BookCallPage.tsx`
- **Auth:** None (Public)
- **Rate Limit:** 3 bookings / 30 minutes per IP
- **Request Body (JSON):**
  ```json
  {
    "fullName": "Sarah Benkirane",
    "email": "sarah@company.com",
    "phone": "+212611223344",
    "serviceCode": "growth",
    "selectedDate": "2026-11-20",
    "selectedTime": "14:30",
    "timezone": "Africa/Casablanca",
    "projectNotes": "SEO migration project."
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "data": {
      "bookingId": "c4d5e6f7-a8b9-0c1d-2e3f-4a5b6c7d8e9f",
      "calendarLink": "https://www.yassinechouraichi.com/api/v1/bookings/.../calendar.ics"
    }
  }
  ```

### 1.4 Submit Privacy Rights Request (GDPR / CNDP)
- **Endpoint:** `POST /api/v1/privacy-requests`
- **Source UI:** `src/pages/legal/PrivacyRequestsPage.tsx`
- **Auth:** None (Public)
- **Rate Limit:** 3 requests / 24 hours per IP
- **Request Body (JSON):**
  ```json
  {
    "fullName": "Youssef Idrissi",
    "email": "youssef@example.ma",
    "requestType": "ACCESS",
    "legalFramework": "MAROC_09_08",
    "details": "Je souhaite obtenir une copie de mes données enregistrées."
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "data": {
      "trackingCode": "PR-2026-8492",
      "dueDate": "2026-12-14T22:00:00Z"
    }
  }
  ```

## 2. Public Content Query Endpoints

### 2.1 List Published Articles
- **Endpoint:** `GET /api/v1/articles`
- **Query Parameters:** `?lang=fr&category=technical-seo&limit=10&page=1`
- **Cache Header:** `Cache-Control: public, max-age=3600, s-maxage=86400` (Redis Cache)
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "...",
        "slug": "audit-seo-maroc-guide",
        "title": "Comment réaliser un audit SEO complet au Maroc en 2026",
        "metaDescription": "Guide méthodologique...",
        "publishedAt": "2026-11-10T10:00:00Z"
      }
    ],
    "pagination": { "page": 1, "totalPages": 3, "totalItems": 24 }
  }
  ```

## 3. Administrative Authentication & Dashboard Endpoints

### 3.1 Admin Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Rate Limit:** 5 attempts / 15 minutes per IP
- **Request Body:** `{ "email": "admin@yassinechouraichi.com", "password": "..." }`
- **Response `200 OK`:** Sets `Set-Cookie: session_token=...; HttpOnly; Secure; SameSite=Strict; Path=/api/`
- **Error `401 Unauthorized`:** `{ "success": false, "error": { "code": "INVALID_CREDENTIALS" } }`

## 4. Container Health & Telemetry Endpoints
- **Liveness Probe:** `GET /api/v1/health` ──> `200 OK` (`{ "status": "UP", "uptime": 12450 }`)
- **Readiness Probe:** `GET /api/v1/ready` ──> Verifies PostgreSQL and Redis connection pool availability. Returns `200 OK` if healthy, `503 Service Unavailable` if database disconnected.
