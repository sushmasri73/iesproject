@echo off
title DiagnoAI - AI-Powered Diagnostic Portal
echo ================================================
echo   DiagnoAI: AI-Powered Diagnostic Portal
echo ================================================
echo.
echo Starting development server...
echo.
cd /d "%~dp0"
call npm run dev
pause
