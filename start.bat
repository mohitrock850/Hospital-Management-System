@echo off
echo ========================================================
echo      Hospital Management System - Startup
echo ========================================================
echo.

echo Starting Backend Server (Port 5000)...
start "HMS Backend" cmd /k "cd backend && npm run dev"

echo Starting Frontend Dev Server...
start "HMS Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo      Servers are starting in separate windows!
echo      Backend should run on:  http://localhost:5000
echo      Frontend should run on: http://localhost:5173
echo ========================================================
