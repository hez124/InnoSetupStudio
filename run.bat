@echo off
chcp 65001 >nul
title Inno Setup Script Studio
cd /d "%~dp0"
echo ========================================================
echo   Launching Inno Setup Script Studio...
echo ========================================================

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.8+ from https://www.python.org/
    echo.
    pause
    exit /b 1
)

python app.py
if %errorlevel% neq 0 (
    echo.
    echo [!] Server stopped.
    pause
)

