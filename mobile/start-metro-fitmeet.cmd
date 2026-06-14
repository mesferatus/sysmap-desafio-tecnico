@echo off
cd /d "%~dp0"
"C:\Program Files\nodejs\npm.cmd" start -- --reset-cache > metro.log 2> metro.err.log
