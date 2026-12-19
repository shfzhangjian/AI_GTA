@echo off
cd /d "%~dp0"
python phone.py --show
if errorlevel 1 pause
