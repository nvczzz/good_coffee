@echo off

start "Frontend" cmd /k "cd /d frontend && npm run dev"
start "Backend" cmd /k "cd /d backend && python manage.py runserver"

timeout /t 3 /nobreak >nul
start http://localhost:3000

exit