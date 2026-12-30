@echo off
rem Double-click to run Hanna's Little World, then open http://localhost:3000
cd /d "%~dp0"
for /d %%D in ("%LOCALAPPDATA%\Programs\nodejs-portable\node-v*") do set "PATH=%%D;%PATH%"
if not exist node_modules call npm install
call npm run dev
pause
