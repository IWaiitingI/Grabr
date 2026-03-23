@echo off
start cmd /k "cd backend && python api.py"
start cmd /k "cd frontend && npm run dev"
echo [OK] Backend et Frontend sont en cours de lancement...
pause