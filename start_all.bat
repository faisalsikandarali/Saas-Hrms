@echo off
echo Starting HRMS System...
echo.

echo Getting your IP address for network access...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do set IP=%%a
set IP=%IP: =%
echo Your IP address: %IP%
echo.

echo Starting Backend (Node.js + MongoDB)...
start "Backend Node.js" cmd /k "cd /d "%~dp0backend" && node server.js"
timeout /t 3 /nobreak >nul

echo Starting Face Scan Service (Python)...
start "Face Scan Python" cmd /k "cd /d "%~dp0face-scan" && python app.py"
timeout /t 3 /nobreak >nul

echo Starting Frontend (React)...
start "Frontend React" cmd /k "cd /d "%~dp0frontend" && powershell -ExecutionPolicy Bypass -Command npm run dev"

echo.
echo Waiting for frontend to start...
timeout /t 5 /nobreak >nul

echo.
echo ============================================
echo All services started successfully!
echo ============================================
echo.
echo SYSTEM ARCHITECTURE:
echo   Frontend:    React (http://localhost:5173)
echo   Backend:     Node.js + MongoDB (http://localhost:5000)
echo   Face Scan:   Python (http://localhost:8001)
echo.
echo LOCAL ACCESS:
echo   Landing Page: http://localhost:5173
echo   React App:    http://localhost:5173
echo   Backend:      http://localhost:5000 (Node.js)
echo   Face Scan:    http://localhost:8001 (Python)
echo.
echo NETWORK ACCESS (from other devices):
echo   Landing Page: http://%IP%:5173
echo   React App:    http://%IP%:5173
echo   Backend:      http://%IP%:5000 (Node.js)
echo   Face Scan:    http://%IP%:8001 (Python)
echo.
echo Opening landing page in browser...
start http://localhost:5173
echo.
echo Use these URLs to access from other devices on the same network
echo ============================================
echo.
pause