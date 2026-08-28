@echo off
echo Starting HRMS Frontend with Landing Page...
echo.

cd frontend

echo Installing dependencies (if needed)...
powershell -ExecutionPolicy Bypass -Command "npm install"

echo.
echo Starting development server...
echo Landing page will open at: http://localhost:5173/landing.html
echo React app at: http://localhost:5173
echo.
timeout /t 2 /nobreak >nul
start http://localhost:5173/landing.html
powershell -ExecutionPolicy Bypass -Command "npm run dev"

pause