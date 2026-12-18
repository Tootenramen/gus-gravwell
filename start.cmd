@echo off
rem Double-click to start. Opens the setup guide first; pass your Gravwell address to skip it:  start.cmd 192.168.1.20
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
