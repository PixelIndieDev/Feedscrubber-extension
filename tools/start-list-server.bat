@echo off
cd /d "%~dp0.."
node tools\serve-list.mjs %*
pause
