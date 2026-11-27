@echo off

echo ======================================================================
echo    Stopping Yassine Chouraichi Portfolio Containers...
echo ======================================================================
echo.

docker compose down

echo.
echo [OK] All containers stopped safely.
echo All database data and cached analytics remain safely saved in persistent volumes.
echo To start again, run start.bat.
echo.
pause
