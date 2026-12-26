@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Local pose mode requires Node.js 20 or newer.
  echo For standard play, open the HTML file in this folder.
  pause
  exit /b 1
)
node.exe localhost.cjs
if errorlevel 1 pause
