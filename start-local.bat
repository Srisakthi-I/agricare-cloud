@echo off
title AgriCare Cloud - Local Launcher
cd /d "%~dp0"

echo =========================================================
echo    AgriCare Cloud - Local Server Launcher
echo =========================================================
echo.
echo 1. Starting Backend API (Cloudflare Worker on port 8787)...
start "AgriCare Backend" cmd /k "cd /d "%~dp0backend" && npx wrangler dev --port 8787"

echo 2. Waiting 3 seconds for backend to initialize...
ping 127.0.0.1 -n 4 > nul

echo 3. Starting Frontend UI (React + Vite on port 3000)...
start "AgriCare Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo 4. Waiting 3 seconds for frontend to initialize...
ping 127.0.0.1 -n 4 > nul

echo 5. Opening your browser...
start http://localhost:3000

echo.
echo =========================================================
echo   Both services are now running in separate windows!
echo   Frontend: http://localhost:3000
echo   Backend:  http://127.0.0.1:8787
echo =========================================================
echo.
echo Press any key to close this launcher window (servers stay open)...
pause > nul
