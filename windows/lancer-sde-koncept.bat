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
REM --- Version optimisée de l'application : reconstruite seulement après une mise à jour
set "REV="
set "CONSTRUIT="
for /f %%i in ('git rev-parse HEAD 2^>nul') do set "REV=%%i"
if exist ".next\version-construite.txt" set /p CONSTRUIT=<".next\version-construite.txt"
if not exist ".next\BUILD_ID" set "CONSTRUIT="
if not "%REV%"=="%CONSTRUIT%" (
  echo Preparation de l'application apres mise a jour : 2 a 5 minutes, une seule fois...
  call npm run build
  if errorlevel 1 (
    echo ERREUR pendant la preparation. Faites une capture de cette fenetre et envoyez-la a Claude.
    pause
    exit /b 1
  )
  > ".next\version-construite.txt" echo %REV%
)
echo.
echo ============================================================
echo   L'application demarre et s'ouvrira dans le navigateur.
echo   Laissez cette fenetre ouverte. Pour arreter : fermez-la.
echo.
echo   Sur les telephones (meme Wi-Fi que ce PC) : ouvrez
echo   "Mon compte" dans l'application et scannez le QR code.
echo   Si Windows demande l'autorisation du pare-feu pour Node.js,
echo   cochez "Reseaux prives" puis "Autoriser".
echo ============================================================
start "" /min cmd /c "timeout /t 6 >nul & start http://localhost:3000"
call npm run start:reseau
