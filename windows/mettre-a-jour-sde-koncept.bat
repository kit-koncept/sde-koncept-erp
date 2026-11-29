@echo off
chcp 65001 >nul
title Mise a jour - ERP SDE Koncept
set "DOSSIER=%USERPROFILE%\sde-koncept-erp"
if not exist "%DOSSIER%\package.json" (
  echo L'application n'est pas installee dans %DOSSIER%.
  echo Lancez d'abord installer-sde-koncept.bat.
  pause
  exit /b 1
)
cd /d "%DOSSIER%"
echo ============================================================
echo   Mise a jour de l'ERP SDE Koncept, version validee
echo ============================================================
echo Fermez d'abord l'application si elle est ouverte.
echo.
git checkout main
if errorlevel 1 goto erreur
git pull
if errorlevel 1 goto erreur
REM Récupère les modules dans la version épinglée par la plateforme
git submodule sync --recursive
git submodule update --init --recursive
if errorlevel 1 goto erreur
call npm install --no-audit --no-fund
if errorlevel 1 goto erreur
call npm run modules:sync
if errorlevel 1 goto erreur
echo Mise a jour de la base de donnees, vos donnees sont conservees...
call npx prisma migrate deploy
if errorlevel 1 goto erreur
call npm run db:seed
if errorlevel 1 goto erreur
call npm run modules:droits
if errorlevel 1 goto erreur
echo.
echo ============================================================
echo   Mise a jour terminee. Lancez lancer-sde-koncept.bat.
echo ============================================================
pause
exit /b 0

:erreur
echo.
echo ERREUR pendant la mise a jour.
echo Faites une capture de cette fenetre et envoyez-la a Claude.
pause
exit /b 1
