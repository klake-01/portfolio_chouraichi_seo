@echo off
setlocal enabledelayedexpansion

echo ======================================================================
echo    Yassine Chouraichi Portfolio - Docker Production Environment
echo ======================================================================
echo.

:: 1. Verify Docker Engine is active
echo [1/4] Checking Docker status...
docker info >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and run this script again.
    pause
    exit /b 1
)
echo [OK] Docker engine is running.
echo.

:: 2. Build and launch services in background
echo [2/4] Building and launching multi-container environment...
echo - Frontend: Nginx (Port 3000)
echo - Backend:  Fastify (Port 4000)
echo - Database: PostgreSQL 16 (Port 5432)
echo - Cache:    Redis 7 (Port 6379)
echo.
docker compose up -d --build

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to start Docker Compose services!
    pause
    exit /b 1
)
echo.

:: 3. Await health checks
echo [3/4] Awaiting container healthiness...
timeout /t 5 /nobreak >nul

:: 4. Status and summary
echo [4/4] Environment started successfully!
echo.
echo ======================================================================
echo    LIVE SERVICES:
echo ======================================================================
echo  - Public Portfolio:   http://localhost:3000/
echo  - Admin Dashboard:    http://localhost:3000/my-admin-portfolio-dashboard
echo  - Backend Health:     http://localhost:4000/api/v1/health
echo  - PostgreSQL DB:      localhost:5432 (Database: portfolio_db)
echo  - Redis Cache:         localhost:6379
echo ======================================================================
echo.
echo Use restart.bat to apply live code updates.
echo Use stop.bat to shut down all containers safely.
echo.
pause
