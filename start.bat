@echo off
echo Starting MMAT Web Application...
echo.

:: Start backend
echo [1/2] Starting backend (port 8090)...
start "MMAT Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python -m uvicorn main:app --host 0.0.0.0 --port 8770 --reload"

:: Wait a bit then start frontend
timeout /t 3 /nobreak > nul

echo [2/2] Starting frontend (port 5173)...
start "MMAT Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo Both servers starting...
echo   Backend:  http://localhost:8770
echo   Frontend: http://localhost:5173
echo.
echo Open http://localhost:5173 in your browser.
pause
