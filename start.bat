@echo off
title Vastralaya v5.3
color 0A
cls

echo.
echo  ============================================
echo   VASTRALAYA v5.3 - Saree Retail System
echo  ============================================
echo.

cd /d "%~dp0"

:: Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js not found.
    echo  Download from: https://nodejs.org (click LTS button)
    echo  Install it, restart your PC, then try again.
    pause
    exit /b 1
)

echo  Node.js: OK
node --version
echo.

:: Create data folder
if not exist "data\" mkdir data

:: Install dependencies if needed
if not exist "node_modules\" (
    echo  Installing dependencies (one-time, needs internet)...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo.
        echo  [ERROR] Installation failed. Check internet and try again.
        pause
        exit /b 1
    )
    echo.
    echo  Installation complete.
    echo.
)

echo  ============================================
echo   Open browser at: http://localhost:3000
echo.
echo   Admin : admin / vastralaya123
echo   Staff : staff / staff123
echo.
echo   Press Ctrl+C to stop.
echo  ============================================
echo.

:RESTART
echo  [%time%] Starting server...
node server.js
set ERR=%errorlevel%

if %ERR% == 0 goto END

echo.
echo  [%time%] Server stopped (code: %ERR%). Restarting in 3 seconds...
echo  Press Ctrl+C to cancel restart.
timeout /t 3 >nul
goto RESTART

:END
echo.
echo  Server stopped. Press any key to close.
pause >nul
