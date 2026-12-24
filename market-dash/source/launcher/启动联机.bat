@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not defined PORT set PORT=5417
where node >nul 2>&1
if errorlevel 1 (
 echo 房主电脑需要 Node.js 18 或更高版本。
 pause
 exit /b 1
)
set "MARKET_HOME=http://127.0.0.1:%PORT%"
curl.exe --noproxy "*" -fs --max-time 1 "%MARKET_HOME%/market-health" | findstr /C:"market-day-lan-v1" >nul
if not errorlevel 1 (
 start "" "%MARKET_HOME%/#host"
 exit /b
)
start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process '%MARKET_HOME%/#host'"
node server.cjs
pause
