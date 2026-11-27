# Authentication and Authorization Specification

**Last verified:** 2026-11-14

## 1. Authentication Strategy: Stateful Redis Sessions with HttpOnly Cookies

For the administrative dashboard and future editorial portal, the architecture adopts **Stateful Redis Sessions** rather than stateless JWTs:
- **Why Redis Sessions over JWTs:**
  - Instant session revocation (e.g. on logout or compromised credentials, deleting the session from Redis immediately revokes access; JWTs cannot be revoked before expiration without token blacklists).
  - Reduced token overhead (only a 32-byte cryptographically secure session ID is sent over the wire).
  - Secure transport via `HttpOnly`, `SameSite=Strict`, `Secure` cookies prevents all JavaScript-based credential theft (XSS mitigation).

## 2. Password Hashing Specification
- **Algorithm:** **Argon2id** (OWASP recommended standard).
- **Parameters:**
  - Memory cost: 65,536 KiB (64 MiB)
  - Time cost (iterations): 3
  - Parallelism: 4 threads
- **Fallback:** bcrypt with a minimum cost factor of 12.

## 3. Role-Based Access Control (RBAC) Matrix

| Permission / Action | `ADMIN` | `EDITOR` | `VIEWER` | Public User |
|---|---|---|---|---|
| Submit Inquiries / Audits | Yes | Yes | Yes | **Yes** |
| Read Published Articles | Yes | Yes | Yes | **Yes** |
| Create / Edit Articles | **Yes** | **Yes** | No | No |
| Publish / Unpublish Articles | **Yes** | **Yes** | No | No |
| View Client Leads & Bookings | **Yes** | No | **Yes** (Masked) | No |
| Export / Delete Client Leads (GDPR) | **Yes** | No | No | No |
| Manage Categories | **Yes** | **Yes** | No | No |
| Manage Admin User Accounts | **Yes** | No | No | No |
| Trigger Database Backups | **Yes** | No | No | No |

## 4. Session Lifecycle & Security Controls
1. **Idle Timeout:** Sessions expire automatically after 60 minutes of inactivity.
2. **Absolute Timeout:** Maximum session lifetime is capped at 8 hours; re-authentication is required.
3. **Session Regeneration:** Upon successful login, any existing anonymous session ID is regenerated to prevent Session Fixation attacks.
4. **Brute Force Defense:** Redis sliding window tracking locks an IP address for 30 minutes after 5 consecutive failed login attempts.
