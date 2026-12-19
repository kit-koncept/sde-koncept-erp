@echo off
chcp 65001 >nul
title SDE Koncept - copie des donnees vers Supabase
REM Copie les donnees de l'application du PC vers la base Supabase (une seule fois).
REM Avant : lancer mettre-a-jour-sde-koncept.bat. La base du PC n'est pas modifiee.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0copier-vers-supabase.ps1"
