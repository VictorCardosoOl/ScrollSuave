@echo off
title SmoothScroll - Compilar e Abrir
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\abrir-app.ps1" %*
if errorlevel 1 (
    echo.
    echo Ocorreu um erro ao compilar ou abrir o SmoothScroll.
    pause
)
