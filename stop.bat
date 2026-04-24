@echo off
echo Stopping Vastralaya...
taskkill /f /im node.exe >nul 2>nul
echo Done.
timeout /t 2 >nul
