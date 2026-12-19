@echo off
chcp 65001 >nul
title Mise a jour - ERP SDE Koncept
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
echo ============================================================
echo   Mise a jour de l'ERP SDE Koncept
echo   Dossier : %CD%
echo ============================================================
echo.
echo [1/6] Arret de l'application si elle est ouverte...
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/6] Recuperation de la derniere version validee...
REM Les fichiers generes localement par les mises a jour precedentes sont remis a l'etat du depot
git checkout -- src/modules/installes.generated.ts src/modules/manifestes.generated.ts package-lock.json >nul 2>&1
git checkout -- prisma/schema/modules >nul 2>&1
git checkout main
if errorlevel 1 goto erreur
git -c submodule.recurse=false pull
if errorlevel 1 goto erreur

echo [3/6] Recuperation des modules (une fenetre de connexion GitHub peut s'ouvrir)...
git submodule sync --recursive
git submodule update --init --recursive --force
if errorlevel 1 goto erreur

REM Version 1.8 : la configuration doit contenir DIRECT_URL (même valeur que DATABASE_URL sur le PC)
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$f = Join-Path (Get-Location) '.env'; $l = [IO.File]::ReadAllLines($f);" ^
  "if (-not ($l -match '^DIRECT_URL=')) { $d = $l | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1;" ^
  "if ($d) { [IO.File]::AppendAllText($f, [Environment]::NewLine + ($d -replace '^DATABASE_URL=', 'DIRECT_URL=') + [Environment]::NewLine) } }"

echo [4/6] Installation des composants...
call npm install --no-audit --no-fund
if errorlevel 1 goto erreur
call npm run modules:sync
if errorlevel 1 goto erreur

echo [5/6] Mise a jour de la base de donnees, vos donnees sont conservees...
call npx prisma migrate deploy
if errorlevel 1 goto erreur
call npm run db:seed
if errorlevel 1 goto erreur

echo [6/6] Droits des modules...
call npm run modules:droits
if errorlevel 1 goto erreur
echo.
echo ============================================================
echo   Mise a jour terminee. Lancez lancer-sde-koncept.bat :
echo   au premier lancement, l'application se prepare (2 a 5 minutes).
echo ============================================================
pause
exit /b 0

:erreur
echo.
echo ERREUR pendant la mise a jour.
echo Si le message parle de EPERM ou "operation not permitted" : fermez toutes les fenetres
echo noires de l'application, puis relancez ce fichier. Si cela persiste, redemarrez le PC.
echo Sinon, faites une capture de cette fenetre et envoyez-la a Claude.
pause
exit /b 1
