@echo off
chcp 65001 >nul
title Installation - ERP SDE Koncept
echo ============================================================
echo   Installation de l'ERP SDE Koncept sur ce PC
echo ============================================================
echo.

REM --- 1. Logiciels nécessaires ---------------------------------------
set MANQUE=0
where git >nul 2>&1
if errorlevel 1 (
  echo [MANQUE] Git : https://git-scm.com/download/win
  set MANQUE=1
)
where node >nul 2>&1
if errorlevel 1 (
  echo [MANQUE] Node.js version 20 ou plus : https://nodejs.org
  set MANQUE=1
)
set PG=0
where psql >nul 2>&1
if not errorlevel 1 set PG=1
if exist "C:\Program Files\PostgreSQL" set PG=1
if "%PG%"=="0" (
  echo [MANQUE] PostgreSQL 16 : https://www.postgresql.org/download/windows/
  echo          Notez bien le mot de passe choisi pour l'utilisateur postgres.
  set MANQUE=1
)
if "%MANQUE%"=="1" (
  echo.
  echo Installez ce qui manque, redemarrez le PC, puis relancez ce fichier.
  pause
  exit /b 1
)
echo [OK] Git, Node.js et PostgreSQL sont installes.
echo.

REM --- 2. Dossier d'installation -------------------------------------
set "DOSSIER=%USERPROFILE%\sde-koncept-erp"
if exist "C:\Projets\sde-koncept-erp\package.json" set "DOSSIER=C:\Projets\sde-koncept-erp"
if exist "%DOSSIER%\package.json" (
  echo L'application est deja installee dans %DOSSIER%.
  echo Pour la mettre a jour, lancez plutot mettre-a-jour-sde-koncept.bat.
  pause
  exit /b 0
)

REM --- 3. Récupération du code : plateforme + modules ----------------
echo Telechargement depuis GitHub.
echo Une fenetre de connexion GitHub peut s'ouvrir : connectez-vous avec le compte kit-koncept.
git clone --recurse-submodules https://github.com/kit-koncept/sde-koncept-erp "%DOSSIER%"
if errorlevel 1 goto erreur
cd /d "%DOSSIER%"

REM --- 4. Fichier de configuration .env : écrit par PowerShell -------
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$p = Read-Host 'Mot de passe de l''utilisateur postgres (choisi a l''installation de PostgreSQL)';" ^
  "$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b);" ^
  "$url = 'postgresql://postgres:' + [uri]::EscapeDataString($p) + '@localhost:5432/sde_koncept?schema=public';" ^
  "$lignes = @('DATABASE_URL=' + $url, 'DIRECT_URL=' + $url," ^
  "'AUTH_SECRET=' + [Convert]::ToBase64String($b), 'SEED_ADMIN_EMAIL=admin@sdekoncept.com', 'SEED_ADMIN_PASSWORD=ChangerMoi-2026');" ^
  "[IO.File]::WriteAllLines((Join-Path (Get-Location) '.env'), $lignes)"
if not exist .env goto erreur
echo [OK] Fichier de configuration cree.

REM --- 5. Installation, base de données, données de départ ------------
echo.
echo Installation des composants : quelques minutes...
call npm install --no-audit --no-fund
if errorlevel 1 goto erreur
call npm run modules:sync
if errorlevel 1 goto erreur
echo Creation de la base de donnees...
call npx prisma migrate deploy
if errorlevel 1 goto erreur
call npm run db:seed
if errorlevel 1 goto erreur
call npm run modules:droits
if errorlevel 1 goto erreur

echo.
echo ============================================================
echo   Installation terminee.
echo   Lancez lancer-sde-koncept.bat pour ouvrir l'application.
echo   Premiere connexion : admin@sdekoncept.com / ChangerMoi-2026
echo   Le mot de passe vous sera demande a changer.
echo ============================================================
pause
exit /b 0

:erreur
echo.
echo ERREUR pendant l'installation.
echo Faites une capture de cette fenetre et envoyez-la a Claude.
pause
exit /b 1
