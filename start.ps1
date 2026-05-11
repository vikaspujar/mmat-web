# MMAT Web Application Startup Script
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting MMAT Web Application..." -ForegroundColor Cyan
Write-Host ""

# Start backend
Write-Host "[1/2] Starting backend on port 8090..." -ForegroundColor Yellow
$backendDir = Join-Path $Root "backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; pip install -r requirements.txt -q; python -m uvicorn main:app --host 0.0.0.0 --port 8770 --reload" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start frontend
Write-Host "[2/2] Starting frontend on port 5173..." -ForegroundColor Yellow
$frontendDir = Join-Path $Root "frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npm install; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "Servers starting:" -ForegroundColor Green
Write-Host "  Backend:  http://localhost:8770" -ForegroundColor White
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "Opening browser in 5 seconds..."
Start-Sleep -Seconds 5
Start-Process "http://localhost:5173"
