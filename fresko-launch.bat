@echo off
cd /d "%~dp0"
if not exist node_modules\express npm install
start "Fresko Restaurante POS" http://localhost:4200
node server.js
