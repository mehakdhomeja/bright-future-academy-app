@echo off
title Bright Future Academy - Full Stack Launcher (MongoDB)
echo ==== 1. Backend Setup ====
cd /d "%~dp0server"
if not exist node_modules call npm install
if not exist .env copy .env.example .env
echo ==== 2. Frontend Setup ====
cd /d "%~dp0client"
if not exist node_modules call npm install
if not exist .env copy .env.example .env
echo ==== 3. Starting Servers ====
start "Academy MongoDB Server" /d "%~dp0server" cmd /k npm run dev
start "Academy React Client" /d "%~dp0client" cmd /k npm run dev
timeout /t 6 /nobreak >nul
start http://localhost:5173
echo Browser opened!
echo Admin Login: admin@brightfuture.edu / admin123
echo Student Demo: student@brightfuture.edu / student123
pause
