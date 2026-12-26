@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Meridian
set "NODE_OPTIONS="
set "GAME_MODE="
if /i "%~1"=="--no-open" set "GAME_MODE=--no-open"
set "GAME_NODE=%~dp0runtime\node.exe"
if exist "%GAME_NODE%" goto launch
set "GAME_NODE=node.exe"
"%SystemRoot%\System32\where.exe" /q node.exe
if not errorlevel 1 goto launch
echo Node.js is missing. Restore runtime\node.exe or install Node.js.
goto failed

:launch
"%GAME_NODE%" "%~dp0tools\serve.cjs" %GAME_MODE%
if not errorlevel 1 exit /b 0

:failed
if not defined GAME_MODE pause
exit /b 1
