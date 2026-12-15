@echo off
title PLASTIX AI (PS-34) - Hackathon Launcher
color 0A
echo ========================================================
echo   STARTING PLASTIX AI (PS-34) FULL-STACK SERVER...
echo ========================================================

for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do taskkill /f /pid %%a >nul 2>&1

start "PLASTIX-BACKEND (Port 8000)" /min cmd /k "cd /d C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\backend && .\venv\Scripts\activate && python -m uvicorn main:app --host 127.0.0.1 --port 8000"
start "PLASTIX-FRONTEND (Port 3000)" /min cmd /k "cd /d C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\frontend && npm run dev"

echo Waiting 10 seconds for FastAPI & Next.js to boot...
timeout /t 10 /nobreak >nul

start http://localhost:3000
echo [READY] PLASTIX AI is LIVE at http://localhost:3000 !
echo Keep the two minimized taskbar windows open during your demo.
pause
