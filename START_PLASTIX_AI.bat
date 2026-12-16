@echo off
title ECOVISION AI (PS-34) - Multi-Device Launcher
color 0A
set "PATH=C:\Users\chatt\AppData\Local\fnm_multishells\16736_1797409854397;%PATH%"

taskkill /F /IM node.exe >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

start "BACKEND-8000" /min powershell -NoExit -Command "cd 'C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\backend'; .\venv\Scripts\Activate.ps1; python -m uvicorn main:app --host 0.0.0.0 --port 8000"
start "FRONTEND-3000" /min powershell -NoExit -Command "cd 'C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\frontend'; npx next dev -H 0.0.0.0 -p 3000"

timeout /t 8 /nobreak >nul
start http://localhost:3000

echo ========================================================
echo   LOCAL PC LINK   : http://localhost:3000
echo   PHONE / OTHER PC: http://10.103.64.206:3000
echo ========================================================
echo Connect other devices to the SAME Wi-Fi / Mobile Hotspot!
pause
