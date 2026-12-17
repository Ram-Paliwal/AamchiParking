@echo off
title AamchiParking - Local Dev Server
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

echo Starting AamchiParking local server...
start "" "http://localhost:5173"
call npm.cmd run dev
pause
