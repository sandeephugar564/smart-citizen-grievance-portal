# Smart Citizen Grievance System - PowerShell Launcher
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host " Starting Smart Citizen Grievance System (SCGS)..." -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

$backendPath = Join-Path $PSScriptRoot "backend"
$frontendPath = Join-Path $PSScriptRoot "frontend"

# Launch Backend in new window
Write-Host "`n[1/2] Starting Backend API (http://localhost:5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPath'; node src/server.js"

# Launch Frontend in new window
Write-Host "[2/2] Starting Frontend UI (http://localhost:5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; npm.cmd run dev"

Start-Sleep -Seconds 2

Write-Host "`n✅ Both servers are now running!" -ForegroundColor Green
Write-Host "🌐 Opening application at http://localhost:5173 ..." -ForegroundColor Green
Start-Process "http://localhost:5173"
