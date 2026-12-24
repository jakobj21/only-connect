@echo off
title Der rote Faden
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

where cloudflared >nul 2>nul && goto run
if exist "%~dp0cloudflared.exe" goto run
if exist "%ProgramFiles(x86)%\cloudflared\cloudflared.exe" goto run
if exist "%ProgramFiles%\cloudflared\cloudflared.exe" goto run

echo.
echo Damit die Handys ohne gemeinsames WLAN buzzern koennen, braucht das Spiel
echo einmalig das kostenlose Programm "cloudflared" von Cloudflare.
echo Ohne geht es auch, dann aber nur mit den Tasten 1 bis 4.
echo.
choice /c JN /m "Jetzt installieren"
if errorlevel 2 goto run
winget install --id Cloudflare.cloudflared --exact

:run
node handy\server.js
echo.
pause
exit /b

:nonode
echo Node.js fehlt. Bitte von https://nodejs.org installieren und start.bat neu oeffnen.
pause
exit /b 1
