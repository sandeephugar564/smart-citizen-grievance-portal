@echo off
title Smart Citizen Grievance System Launcher
echo ===================================================
echo   Smart Citizen Grievance System (SCGS) Launcher
echo ===================================================
echo.
echo [1/2] Starting Backend API on http://localhost:5000 ...
start "SCGS Backend API" cmd /k "cd /d %~dp0backend && node src/server.js"

echo [2/2] Starting Frontend App on http://localhost:5173 ...
start "SCGS Frontend UI" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ===================================================
echo   Both services are launching in separate windows!
echo   Open your browser at: http://localhost:5173
echo ===================================================
echo.
pause
