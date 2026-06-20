@echo off
title ProjetInnov'UP - Lancement avec Nginx
color 0B

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║   ProjetInnov'UP - Démarrage Nginx       ║
echo  ║   Backend (3001) + Nginx (8080)          ║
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
    exit /b
)
echo     ✓  MySQL détecté sur le port 3306
echo.

REM ── Lancer le Backend Node.js ──
echo [2/3] Démarrage du Backend (port 3001)...
start "Backend - ProjetInnov'UP" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 2 /nobreak >nul
echo     ✓  Backend lancé
echo.

REM ── Relancer Nginx ──
echo [3/3] Redémarrage de Nginx (port 8080)...
taskkill /f /im nginx.exe >nul 2>&1
cd /d %~dp0nginx
start nginx
timeout /t 2 /nobreak >nul
echo     ✓  Nginx démarré sur http://localhost:8080
echo.

REM ── Ouvrir le navigateur ──
echo  Ouverture de la plateforme dans le navigateur...
timeout /t 1 /nobreak >nul
start http://localhost:8080

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║  ✅ ProjetInnov'UP est prête via Nginx !   ║
echo  ║  🌐 http://localhost:8080                  ║
echo  ║  🔧 Backend : http://localhost:3001        ║
echo  ╚══════════════════════════════════════════╝
echo.
pause
