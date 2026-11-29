@echo off
chcp 65001 > nul
title वास्तुसौख्यम - GitHub ऑटो-अपलोड
echo ========================================================
echo   वास्तुसौख्यम अंक ज्योतिष सॉफ्टवेअर - GitHub अपलोड
echo ========================================================
echo.

set GIT_EXE="C:\Program Files\Git\cmd\git.exe"
if not exist %GIT_EXE% set GIT_EXE=git

rem 1. Set identity
%GIT_EXE% config --global user.email "mskulkarni1987@gmail.com"
%GIT_EXE% config --global user.name "mskulkarni1987-spec"

rem 2. Go to project directory
cd /d "%~dp0"
echo चालू फोल्डर: %CD%

rem 3. Initialize & set branch
%GIT_EXE% init
%GIT_EXE% branch -M main

rem 4. Set Remote
%GIT_EXE% remote remove origin 2>nul
%GIT_EXE% remote add origin https://github.com/mskulkarni1987-spec/ank-jyotish-software.git

rem 5. Add all files
echo फाईल्स जोडत आहोत...
%GIT_EXE% add .

rem 6. Commit
echo कमिट करत आहोत...
%GIT_EXE% commit -m "वास्तुसौख्यम अंक ज्योतिष सॉफ्टवेअर - अद्यतन"

rem 7. Push to GitHub
echo.
echo ========================================================
echo GitHub वर फाईल्स पाठवत आहोत (Pushing)...
echo ========================================================
%GIT_EXE% push -u origin main

echo.
echo ========================================================
echo प्रक्रिया पूर्ण झाली!
echo ========================================================
pause
