@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-fresko.ps1"
if not exist node_modules\express npm install
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$c=Get-NetTCPConnection -LocalPort 4200 -State Listen -ErrorAction SilentlyContinue; if($c){Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue}"
start "Fresko Restaurante POS - Servidor" /min cmd /c "node server.js"
timeout /t 3 /nobreak >nul
start "Fresko Restaurante POS" http://localhost:4200
