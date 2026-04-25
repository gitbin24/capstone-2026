@echo off
echo ===========================================
echo   진로 학습 코치 앱 시작 중...
echo ===========================================
echo.

:: Check .env file
if not exist "backend\.env" (
    echo [오류] backend\.env 파일이 없습니다.
    echo backend\.env.example 파일을 참고하여 .env 파일을 만들어주세요.
    pause
    exit /b 1
)

echo [1/2] 백엔드 서버 시작...
start "Backend Server" cmd /k "cd backend && node server.js"

timeout /t 2 /nobreak > nul

echo [2/2] 프론트엔드 개발 서버 시작...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo ===========================================
echo   앱이 시작되었습니다!
echo   브라우저에서 http://localhost:5173 을 열어주세요
echo ===========================================
echo.
pause
