@echo off
REM Primetrade - Setup Script for Windows

echo.
echo ==============================
echo Primetrade Setup Script
echo ==============================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Node.js is not installed. Please install Node.js v18+
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo OK Node.js version: %NODE_VERSION%

echo.
echo Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    exit /b 1
)
echo OK Backend dependencies installed

echo.
echo Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    exit /b 1
)
echo OK Frontend dependencies installed

cd ..

echo.
echo Setting up environment files...

if not exist backend\.env (
    copy backend\.env.example backend\.env
    echo OK Created backend\.env (update with your credentials)
) else (
    echo Already exists backend\.env
)

if not exist frontend\.env.local (
    copy frontend\.env.example frontend\.env.local
    echo OK Created frontend\.env.local
) else (
    echo Already exists frontend\.env.local
)

if not exist .env (
    copy .env.example .env
    echo OK Created .env (for Docker setup)
) else (
    echo Already exists .env
)

echo.
echo ==============================
echo Setup complete!
echo ==============================
echo.
echo Next steps:
echo.
echo 1. Update database credentials in backend\.env:
echo    notepad backend\.env
echo.
echo 2. Start PostgreSQL (or use Docker)
echo.
echo 3. Start the backend:
echo    cd backend ^& npm run dev
echo.
echo 4. In a new terminal, start the frontend:
echo    cd frontend ^& npm run dev
echo.
echo 5. Open http://localhost:5173 in your browser
echo.
echo Or use Docker for quick setup:
echo    docker-compose up -d
echo.
echo Access points:
echo   Frontend: http://localhost:5173
echo   Backend API: http://localhost:5000
echo   API Docs: http://localhost:5000/api/v1/docs
echo.
pause
