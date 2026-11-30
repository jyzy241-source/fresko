@echo off
set "APP=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Fresko Restaurante POS.lnk'); $s.TargetPath=Join-Path '%APP%' 'fresko-launch.bat'; $s.WorkingDirectory='%APP%'; $s.IconLocation=(Join-Path '%APP%' 'public\assets\fresko-pos-icon.ico')+',0'; $s.Description='Fresko Restaurante POS'; $s.Save()"
echo Acceso directo creado en el Escritorio.
pause
