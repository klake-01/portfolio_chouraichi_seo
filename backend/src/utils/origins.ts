/**
 * Network trust rules shared by the Fastify bootstrap (kept out of server.ts so tests can import them).
 */

// Only private-network hops (the nginx container, the Docker host) may set X-Forwarded-For.
// nginx forwards exactly one address (Cloudflare's CF-Connecting-IP or the TCP peer), so
// request.ip — the rate-limit key — can no longer be chosen by the visitor.
export const TRUSTED_PROXIES = ['127.0.0.1/8', '::1/128', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7'];

// Browsers may call the API cross-origin only from these exact origins (scheme + host + port).
// Extra origins (e.g. a preview domain) can be added with CORS_ORIGINS="https://a.example,https://b.example".
const ALLOWED_ORIGIN_HOSTS = new Set(['www.yassinechouraichi.com', 'yassinechouraichi.com']);
const LOCAL_ORIGIN_HOSTS = new Set(['localhost', '127.0.0.1', 'frontend']);
const EXTRA_ORIGINS = new Set(
  (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean)
);

export function isAllowedOrigin(origin: string): boolean {
  if (EXTRA_ORIGINS.has(origin)) return true;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.protocol === 'https:' && ALLOWED_ORIGIN_HOSTS.has(url.hostname) && !url.port) return true;
  // Local stack / CI (http://127.0.0.1:3000, http://localhost:5173, Docker-internal http://frontend).
  return (url.protocol === 'http:' || url.protocol === 'https:') && LOCAL_ORIGIN_HOSTS.has(url.hostname);
}
