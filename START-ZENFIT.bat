@echo off
setlocal
cd /d "%~dp0"
echo.
echo  ZenFit - Premium Green Fitness Club
 echo ------------------------------------
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js and npm are required. Install the LTS version from https://nodejs.org/
  pause
  exit /b 1
)
if not exist "node_modules\vite" (
  echo Installing project dependencies for the first run...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting ZenFit locally. Keep this window open.
call npm run dev
pause
