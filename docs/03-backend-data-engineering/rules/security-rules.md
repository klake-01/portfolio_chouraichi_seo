# Security and Data Protection Rules

**Last verified:** 2026-11-14

## 1. Regulatory Compliance & PII Protection
The backend stores inquiries and booking records from Moroccan, European, UK, US, and UAE residents. It must adhere strictly to **Moroccan Law 09-08 (CNDP)** and **EU GDPR**:
1. **Data Minimization:** Only collect personal information strictly required to qualify consulting leads and conduct SEO audits (Name, Email, Website, Phone, Project notes).
2. **Explicit Consent Recording:** Every lead created via API must store a timestamp (`consent_timestamp`), the schema version (`consent_version`), and client IP hash proving agreement to the privacy policy.
3. **Right to Erasure (Digital Oblivion):** The database must support automated or administrative soft-deletion and permanent anonymization for GDPR / CNDP requests.

## 2. Authentication & Credential Security
1. **Password Hashing:** For future administrative accounts, passwords must be hashed using **Argon2id** (minimum memory cost: 64MB, time cost: 3 iterations) or **bcrypt** (minimum work factor 12). Plaintext or MD5/SHA-256 password storage is strictly forbidden.
2. **Admin Session Tokens:**
   - Transport: Secure `HttpOnly`, `SameSite=Strict`, `Secure` cookies.
   - Storage: Stored and validated against Redis with an explicit TTL (maximum 8 hours).
3. **Role-Based Access Control (RBAC):**
   - Roles: `ADMIN` (full read/write access), `EDITOR` (article creation/updates), `VIEWER` (read-only audit inspection).

## 3. Injection and Payload Defense
1. **SQL Injection Defense:** All queries to PostgreSQL must execute via parameterized queries provided by Prisma ORM or Drizzle. Raw string interpolation in SQL is strictly prohibited.
2. **Cross-Site Scripting (XSS) Sanitization:** Article HTML/markdown content authored in the admin dashboard must be sanitized via DOMPurify before storage and rendering.
3. **Input Length Clamping:** All string fields in Zod schemas must have explicit `min` and `max` limits (e.g. `message: z.string().min(10).max(5000)`).

## 4. Secret & Environment Governance
- Database connection strings (`DATABASE_URL`), Redis connection strings (`REDIS_URL`), and secret keys (`JWT_SECRET`, `GEMINI_API_KEY`) must never be committed to Git.
- In Docker environments, secrets must be injected via `.env` files (excluded in `.gitignore`) or Docker Compose environment variables.
