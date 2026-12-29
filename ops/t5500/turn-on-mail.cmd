@echo off
title TURN ON EMAIL
cls
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0turn-on-mail.ps1" -Apply
pause
