@echo off
cd /d "%~dp0"
start "" /b powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-fresko.ps1"
if not exist node_modules\express npm install
start "Fresko Restaurante POS" http://localhost:4200
node server.js
