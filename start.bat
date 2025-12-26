@echo off
REM AeroCoMe Startup Script for Windows
REM Starts both backend and frontend servers

echo Starting AeroCoMe...

REM Check if virtual environment exists
if not exist "backend\venv" (
    echo Creating virtual environment...
    cd backend
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    cd ..
)

REM Start backend
echo Starting backend server on port 8000...
start "AeroCoMe Backend" cmd /k "cd backend && venv\Scripts\activate.bat && python -m uvicorn main:app --reload --port 8000"

REM Wait a bit
timeout /t 3 /nobreak >nul

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

REM Start frontend
echo Starting frontend server on port 3000...
start "AeroCoMe Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo AeroCoMe is running!
echo    Backend:  http://localhost:8000
echo    Frontend: http://localhost:3000
echo.
echo Close the windows to stop the servers.
pause

