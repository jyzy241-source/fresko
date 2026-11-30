@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-fresko.ps1"
if not exist node_modules\express npm install
start "Fresko Restaurante POS - Servidor" /min cmd /c "node server.js"
timeout /t 3 /nobreak >nul
start "Fresko Restaurante POS" http://localhost:4200
