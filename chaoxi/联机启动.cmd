@echo off
chcp 65001 >nul
cd /d "%~dp0"
node server.cjs --lan %*
if errorlevel 1 pause
