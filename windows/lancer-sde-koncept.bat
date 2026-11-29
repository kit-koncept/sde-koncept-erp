@echo off
chcp 65001 >nul
title ERP SDE Koncept - laisser cette fenetre ouverte
REM --- Dossier de l'application : à côté de ce fichier, puis C:\Projets, puis le dossier utilisateur
set "DOSSIER="
if exist "%~dp0..\package.json" set "DOSSIER=%~dp0.."
if not defined DOSSIER if exist "%~dp0package.json" set "DOSSIER=%~dp0"
if not defined DOSSIER if exist "C:\Projets\sde-koncept-erp\package.json" set "DOSSIER=C:\Projets\sde-koncept-erp"
if not defined DOSSIER if exist "%USERPROFILE%\sde-koncept-erp\package.json" set "DOSSIER=%USERPROFILE%\sde-koncept-erp"
if not defined DOSSIER (
  echo L'application n'a pas ete trouvee : ni dans C:\Projets\sde-koncept-erp, ni dans %USERPROFILE%\sde-koncept-erp.
  echo Lancez d'abord installer-sde-koncept.bat, ou placez ce fichier dans le dossier de l'application.
  pause
  exit /b 1
)
cd /d "%DOSSIER%"
echo L'application demarre : elle s'ouvrira dans le navigateur dans quelques secondes.
echo Laissez cette fenetre ouverte pendant l'utilisation. Pour arreter : fermez-la.
start "" /min cmd /c "timeout /t 12 >nul & start http://localhost:3000"
call npm run dev
