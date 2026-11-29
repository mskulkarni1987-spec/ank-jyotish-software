@echo off
chcp 65001 > nul
title अंक ज्योतिष फलादेश - डेस्कटॉप शॉर्टकट
echo ======================================================================
echo    अंक ज्योतिष फलादेश - डेस्कटॉप शॉर्टकट निर्मिती (Full Screen Maximized)
echo ======================================================================
echo.

set "SOFTWARE_DIR=%~dp0"
set "TARGET_BAT=%SOFTWARE_DIR%START_ANK_JYOTISH.bat"
set "ICON_PATH=%SOFTWARE_DIR%icon.ico"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $d = [Environment]::GetFolderPath('Desktop'); if (-not $d) { $d = Join-Path $env:USERPROFILE 'Desktop' }; $s = $ws.CreateShortcut((Join-Path $d 'अंक ज्योतिष फलादेश.lnk')); $s.TargetPath = '%TARGET_BAT%'; $s.WorkingDirectory = '%SOFTWARE_DIR%'; $s.Description = 'अंक ज्योतिष फलादेश - वास्तुसौख्यम कन्सल्टन्सी'; $s.IconLocation = '%ICON_PATH%,0'; $s.WindowStyle = 3; $s.Save(); Write-Host 'अभिनंदन! डेस्कटॉपवर \"अंक ज्योतिष फलादेश\" शॉर्टकट यशस्वीरीत्या तयार झाला आहे (Full Screen Maximized).' -ForegroundColor Green;"

echo.
pause
