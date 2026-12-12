@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Please install Node.js 22 or newer, or open the offline HTML for single-player mode.
 pause
 exit /b 1
)
if not exist node_modules\ws\package.json (
 call npm ci --omit=dev
 if errorlevel 1 exit /b 1
)
node launch.mjs
if errorlevel 1 pause
