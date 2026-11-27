# Infrastructure and Environments Specification

**Last verified:** 2026-11-14

## 1. Multi-Container Docker Architecture (`docker-compose.yml`)

The target infrastructure coordinates four lightweight containerized services on an isolated private bridge network:

```yaml
version: '3.8'

services:
  # 1. Reverse Proxy & Frontend Static Runner
  web:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: yc_portfolio_web
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    networks:
      - app_net

  # 2. Fastify TypeScript Backend API Service
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: yc_portfolio_api
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=4000
      - DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}?schema=public
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - RESEND_API_KEY=${RESEND_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - app_net

  # 3. PostgreSQL 16 Relational Database
  postgres:
    image: postgres:16-alpine
    container_name: yc_portfolio_db
    restart: unless-stopped
    environment:
      - POSTGRES_USER=${POSTGRES_USER}
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
      - POSTGRES_DB=${POSTGRES_DB}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app_net

  # 4. Redis 7 In-Memory Cache & Token Store
  redis:
    image: redis:7-alpine
    container_name: yc_portfolio_redis
    restart: unless-stopped
    command: ["redis-server", "--appendonly", "yes", "--requirepass", "${REDIS_PASSWORD}"]
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app_net

networks:
  app_net:
    driver: bridge

volumes:
  pg_data:
  redis_data:
```

## 2. Environment Variable Inventory (Keys Only)

| Variable Name | Required In | Purpose | Classification |
|---|---|---|---|
| `NODE_ENV` | Web, Backend | Environment profile (`development`, `production`) | Public |
| `PORT` | Backend | Internal API listening port (`4000`) | Internal |
| `DATABASE_URL` | Backend | Full PostgreSQL connection string with credentials | **Secret** |
| `POSTGRES_USER` | Postgres, Backend | Database master username | Sensitive |
| `POSTGRES_PASSWORD` | Postgres, Backend | Database master password | **Secret** |
| `POSTGRES_DB` | Postgres, Backend | Production database name (`yc_portfolio_prod`) | Internal |
| `REDIS_URL` | Backend | Redis connection string with authentication | **Secret** |
| `REDIS_PASSWORD` | Redis, Backend | Redis password token | **Secret** |
| `SESSION_SECRET` | Backend | Secret string for HMAC session cookie signing | **Secret** |
| `RESEND_API_KEY` | Backend | Transactional email provider API token | **Secret** |
| `GEMINI_API_KEY` | Backend | API token for automated SEO diagnosis / analysis | **Secret** |
| `VITE_API_URL` | Web (Build) | Base URL for frontend API calls (`/api/v1` or full domain) | Public |

## 3. Container Resource Limits & Monitoring
- **Web (Nginx):** 0.25 CPU, 64MB RAM limit.
- **Backend (Fastify):** 0.75 CPU, 256MB RAM limit.
- **Postgres:** 1.0 CPU, 512MB RAM limit.
- **Redis:** 0.25 CPU, 128MB RAM limit.
- **Health Probes:** Docker native health checks restart crashed containers automatically.
