@echo off
echo ========================================================
echo      Hospital Management System - Setup Wizard
echo ========================================================
echo.

echo [1/3] Setting up Backend environment...
IF NOT EXIST "backend\.env" (
    copy "backend\.env.example" "backend\.env" >nul
    echo      Created .env file for Backend
) ELSE (
    echo      .env file already exists for Backend
)

echo [2/3] Installing Backend Dependencies...
cd backend
call npm install
cd ..
echo      Backend dependencies installed successfully.
echo.

echo [3/3] Installing Frontend Dependencies...
cd frontend
call npm install
cd ..
echo      Frontend dependencies installed successfully.
echo.

echo ========================================================
echo      Setup Complete! 
echo      You can now double-click 'start.bat' to run the app.
echo ========================================================
pause
