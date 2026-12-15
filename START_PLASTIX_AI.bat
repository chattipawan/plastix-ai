@echo off
title PLASTIX AI (PS-34) - Hackathon Launcher
color 0A
set "PATH=C:\Users\chatt\AppData\Local\fnm_multishells\12880_1797309353670;%PATH%"

echo ========================================================
echo   STARTING PLASTIX AI (PS-34) FULL-STACK SERVER...
echo ========================================================

taskkill /F /IM node.exe >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

start "PLASTIX-BACKEND" /min powershell -NoExit -Command "cd 'C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\backend'; .\venv\Scripts\Activate.ps1; python -m uvicorn main:app --host 127.0.0.1 --port 8000"
start "PLASTIX-FRONTEND" /min powershell -NoExit -Command "cd 'C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\frontend'; npm run dev"

echo Waiting 8 seconds for FastAPI and Next.js to boot...
timeout /t 8 /nobreak >nul

start http://localhost:3000
echo [READY] PLASTIX AI is LIVE at http://localhost:3000 !
echo Keep the two minimized PowerShell windows open during your demo.
pause
