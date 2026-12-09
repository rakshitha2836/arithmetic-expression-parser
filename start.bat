@echo off
title CFG PARSER LAB - Interactive Context-Free Grammar Simulation
echo ======================================================================
echo    Starting CFG PARSER LAB Unified Local Server
echo    Course: 24CST53 | Nagarjuna College of Engineering and Technology
echo    Localhost URL: http://localhost:8000/
echo    API Docs:      http://localhost:8000/docs
echo ======================================================================
echo.
cd /d "%~dp0"
if exist "backend\.venv\Scripts\python.exe" (
    "backend\.venv\Scripts\python.exe" run.py --host 0.0.0.0 --port 8000 %*
) else (
    python run.py --host 0.0.0.0 --port 8000 %*
)
pause
