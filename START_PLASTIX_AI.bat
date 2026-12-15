@echo off
title PLASTIX AI (PS-34) - Hackathon Launcher
color 0A
echo ========================================================
echo   STARTING PLASTIX AI (PS-34) FULL-STACK SERVER...
echo ========================================================

:: Kill any old stuck processes on ports 8000 or 3000 so there are NEVER port conflicts
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do taskkill /f /pid %%a >nul 2>&1

:: Start FastAPI Backend in a minimized window
start "PLASTIX-BACKEND (Port 8000)" /min cmd /k "cd /d C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\backend && .\venv\Scripts\activate && python -m uvicorn main:app --host 127.0.0.1 --port 8000"

:: Start Next.js Frontend in a minimized window
start "PLASTIX-FRONTEND (Port 3000)" /min cmd /k "cd /d C:\Users\chatt\OneDrive\Desktop\Hackthon\plastix-ai\frontend && npm run dev"

echo Waiting 6 seconds for AI Engine and Neon-Green UI to boot...
timeout /t 6 /nobreak >nul

:: Automatically open the live website in your default browser
start http://localhost:3000

echo.
echo [READY] PLASTIX AI is LIVE at http://localhost:3000 !
echo Keep the two minimized taskbar windows open during your demo.
pause
