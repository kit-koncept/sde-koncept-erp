@echo off
chcp 65001 >nul
title ERP SDE Koncept - laisser cette fenetre ouverte
set "DOSSIER=%USERPROFILE%\sde-koncept-erp"
if not exist "%DOSSIER%\package.json" (
  echo L'application n'est pas installee. Lancez d'abord installer-sde-koncept.bat.
  pause
  exit /b 1
)
cd /d "%DOSSIER%"
echo L'application demarre : elle s'ouvrira dans le navigateur dans quelques secondes.
echo Laissez cette fenetre ouverte pendant l'utilisation. Pour arreter : fermez-la.
start "" /min cmd /c "timeout /t 12 >nul & start http://localhost:3000"
call npm run dev
