@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20 or newer, then run this file again.
  pause
  exit /b 1
)
if not exist node_modules\ws\package.json call npm ci --ignore-scripts
if not exist node_modules\ws\package.json (
  echo Could not install dependencies.
  pause
  exit /b 1
)
set PORT=3000
echo Open http://localhost:3000 in your browser. Keep this window open.
call npm start
pause
