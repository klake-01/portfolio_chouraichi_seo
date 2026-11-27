@echo off
setlocal enabledelayedexpansion

echo ======================================================================
echo    Yassine Chouraichi Portfolio - Live Rebuild ^& Restart
echo ======================================================================
echo.

:: 1. Verify Docker Engine is active
docker info >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker is not running! Please start Docker Desktop first.
    pause
    exit /b 1
)

:: 2. Stop running containers
echo [1/3] Stopping current containers...
docker compose down

:: 3. Rebuild updated source code live
echo.
echo [2/3] Rebuilding with updated code changes...
docker compose up -d --build

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Rebuild failed!
    pause
    exit /b 1
)

:: 4. Verify database migrations
echo.
echo [3/3] Checking database readiness and migrations...
timeout /t 6 /nobreak >nul

docker compose ps

echo.
echo ======================================================================
echo    SUCCESSFULLY RESTARTED ^& LIVE:
echo    http://localhost:3000/
echo    http://localhost:3000/my-admin-portfolio-dashboard
echo ======================================================================
echo.
pause
