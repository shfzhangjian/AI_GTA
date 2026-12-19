@echo off
setlocal
cd /d "%~dp0"
set "PORT=8787"
set "NODE=node"
if exist "runtime\node.exe" set "NODE=runtime\node.exe"
"%NODE%" -e "fetch('http://localhost:8787/').then(r=>r.text()).then(s=>process.exitCode=s.includes('VECTOR RUSH')?0:1).catch(()=>process.exitCode=1)"
if not errorlevel 1 (
  start "" "http://localhost:8787/"
  exit /b
)
if not exist "node_modules\three\build\three.module.js" (
  call npm ci --omit=dev
  if errorlevel 1 goto failed
)
start "Vector Rush LAN" "%NODE%" server.mjs
"%NODE%" -e "let attempts=0;const check=()=>fetch('http://localhost:8787/').then(r=>process.exitCode=r.ok?0:1).catch(()=>{if(++attempts>60)process.exitCode=1;setTimeout(check,150)});check()"
if errorlevel 1 goto failed
start "" "http://localhost:8787/"
if not errorlevel 1 exit /b
:failed
echo Could not start Vector Rush. Check Node.js and port 8787.
pause
