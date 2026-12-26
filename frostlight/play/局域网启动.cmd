@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
title Aurora Bay - LAN
where node.exe >nul 2>nul
if errorlevel 1 (
  echo 本机需要安装 Node.js 20 或更新版本才可以启动局域网服务器。
  echo 加入房间的电脑使用浏览器打开房主的局域网地址即可。
  pause
  exit /b 1
)
node.exe lan.cjs
if errorlevel 1 pause
