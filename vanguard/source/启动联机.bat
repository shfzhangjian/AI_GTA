@echo off
cd /d "%~dp0"
if exist dist\server.cjs cd dist
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 18 or later to host LAN matches.
  pause
  exit /b 1
)
if not defined PORT set PORT=8717
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%/"
node server.cjs
pause
