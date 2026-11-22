@echo off
setlocal enabledelayedexpansion
title HREVIA-X - One-Click Dependency Installer

echo ===============================================================================
echo                HREVIA-X : ENTERPRISE SAAS HRMS PLATFORM
echo                     AUTOMATED DEPENDENCY INSTALLER
echo ===============================================================================
echo.
echo [INFO] Preparing to install all system dependencies for:
echo        1. Node.js Express Backend
echo        2. React Vite Frontend
echo        3. Python Face Recognition Microservice (YuNet + SFace)
echo.
echo ===============================================================================

:: 1. Verify Prerequisites
echo.
echo [1/4] Checking System Prerequisites...
echo -------------------------------------------------------------------------------

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed or not added to PATH!
    echo         Please install Node.js (v18+) from: https://nodejs.org/
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
    echo [OK] Node.js is installed: !NODE_VER!
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm is NOT installed or not in PATH!
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%v in ('npm -v') do set NPM_VER=%%v
    echo [OK] npm is installed: !NPM_VER!
)

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] Python is NOT detected in PATH.
    echo           Face Recognition microservice requires Python (v3.9 - v3.12).
    echo           You can install Python from: https://www.python.org/downloads/
    echo           Make sure to check "Add Python to PATH" during installation.
) else (
    for /f "tokens=*" %%v in ('python --version') do set PY_VER=%%v
    echo [OK] Python is installed: !PY_VER!
)

echo.
echo ===============================================================================
echo [2/4] Installing Backend Dependencies (Node.js Express)...
echo -------------------------------------------------------------------------------
cd /d "%~dp0backend"
if exist package.json (
    call npm install
    if !errorlevel! neq 0 (
        echo [ERROR] Backend npm install failed!
        pause
        exit /b 1
    )
    echo [OK] Backend dependencies installed successfully.
) else (
    echo [ERROR] backend/package.json not found!
)

echo.
echo ===============================================================================
echo [3/4] Installing Frontend Dependencies (React Vite)...
echo -------------------------------------------------------------------------------
cd /d "%~dp0frontend"
if exist package.json (
    call npm install
    if !errorlevel! neq 0 (
        echo [ERROR] Frontend npm install failed!
        pause
        exit /b 1
    )
    echo [OK] Frontend dependencies installed successfully.
) else (
    echo [ERROR] frontend/package.json not found!
)

echo.
echo ===============================================================================
echo [4/4] Installing Face Scan Service Dependencies (Python YuNet + SFace)...
echo -------------------------------------------------------------------------------
cd /d "%~dp0face-scan"
if exist requirements.txt (
    where pip >nul 2>nul
    if !errorlevel! equ 0 (
        call pip install -r requirements.txt
        if !errorlevel! neq 0 (
            echo [WARNING] Python pip install encountered warnings. Review requirements above.
        ) else (
            echo [OK] Python Face Scan dependencies installed successfully.
        )
    ) else (
        echo [WARNING] pip not found in PATH. Skipping Python package installation.
    )
) else (
    echo [ERROR] face-scan/requirements.txt not found!
)

cd /d "%~dp0"

echo.
echo ===============================================================================
echo                    INSTALLATION COMPLETED SUCCESSFULLY!
echo ===============================================================================
echo.
echo Next Steps:
echo   1. Check 'gemini_keys.js' in the root directory to verify your Gemini API keys.
echo   2. Double click 'start.bat' or 'start_all.bat' to launch all 3 servers!
echo.
echo Platform URL: http://localhost:5173
echo ===============================================================================
echo.
pause
