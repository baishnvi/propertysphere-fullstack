# PropertySphere - start all services (Windows PowerShell)
# Usage:  powershell -ExecutionPolicy Bypass -File .\start-all.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "1/4 Starting PostgreSQL (WSL Ubuntu, port 5433)..."
wsl -d Ubuntu -- bash -c "pg_isready -h 127.0.0.1 -p 5433 >/dev/null 2>&1 || /usr/lib/postgresql/18/bin/pg_ctl -D \$HOME/pgdata -l \$HOME/pgdata/server.log start"
Start-Sleep -Seconds 2

Write-Host "2/4 Starting backend (port 4000)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"

Write-Host "3/4 Starting python service (port 8001)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\python-service'; py -3.12 -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload"

Write-Host "4/4 Starting frontend (port 3000)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Start-Sleep -Seconds 5
Write-Host ""
Write-Host "PropertySphere is starting:"
Write-Host "  Frontend : http://localhost:3000"
Write-Host "  Backend  : http://localhost:4000  (docs: /docs)"
Write-Host "  Python   : http://localhost:8001  (docs: /docs)"
Write-Host ""
Write-Host "Login: tenant@propertysphere.com / Password123!"
