@echo off
title CareGuide
cd /d "%~dp0"
echo.
echo   Starting CareGuide...
echo.
if not exist "%~dp0server.ps1" (
  echo   Please unzip the folder first:
  echo   right-click CareGuide_A2_Code.zip, choose "Extract All", then open this file again.
  echo.
  pause
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
if errorlevel 1 (
  echo.
  echo   The local server could not start. Opening CareGuide directly instead...
  start "" "%~dp0index.html"
)
pause
