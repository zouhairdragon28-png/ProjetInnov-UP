@echo off
title ProjetInnov'UP - Lancement des serveurs
color 0A

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║       ProjetInnov'UP - Démarrage         ║
echo  ║   Backend (3001) + Frontend (5173)       ║
echo  ╚══════════════════════════════════════════╝
echo.

REM ── Vérifier si XAMPP MySQL tourne ──
echo [1/3] Vérification MySQL...
netstat -an | find "3306" >nul 2>&1
if %errorlevel% neq 0 (
    echo     ⚠  MySQL ne semble pas actif.
    echo     Lance XAMPP et démarre MySQL avant de continuer.
    echo.
    pause
)
echo     ✓  MySQL détecté sur le port 3306
echo.

REM ── Lancer le Backend Node.js ──
echo [2/3] Démarrage du Backend (port 3001)...
start "Backend - ProjetInnov'UP" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 3 /nobreak >nul
echo     ✓  Backend lancé
echo.

REM ── Lancer le Frontend Vite ──
echo [3/3] Démarrage du Frontend (port 5173)...
start "Frontend - ProjetInnov'UP" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 4 /nobreak >nul
echo     ✓  Frontend lancé
echo.

REM ── Ouvrir le navigateur ──
echo  Ouverture de la plateforme dans le navigateur...
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║  ✅ ProjetInnov'UP est prête !            ║
echo  ║  🌐 http://localhost:5173                ║
echo  ║  🔧 API : http://localhost:3001          ║
echo  ╚══════════════════════════════════════════╝
echo.
echo  Ferme cette fenêtre quand tu veux.
echo  (Les serveurs continuent dans leurs propres fenêtres)
echo.
pause
