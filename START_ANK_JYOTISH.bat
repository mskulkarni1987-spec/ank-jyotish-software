@echo off
chcp 65001 > nul
title अंक ज्योतिष फलादेश - वास्तुसौख्यम कन्सल्टन्सी
cd /d "%~dp0"

REM 1. Try launching Microsoft Edge in standalone App Mode (Direct Full Screen / Maximized)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" /max "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --start-maximized --app="file:///%~dp0index.html"
    exit
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" /max "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --start-maximized --app="file:///%~dp0index.html"
    exit
)

REM 2. Try launching Google Chrome in standalone App Mode (Direct Full Screen / Maximized)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" /max "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --start-maximized --app="file:///%~dp0index.html"
    exit
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" /max "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --start-maximized --app="file:///%~dp0index.html"
    exit
)
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" /max "%LocalAppData%\Google\Chrome\Application\chrome.exe" --start-maximized --app="file:///%~dp0index.html"
    exit
)

REM 3. Fallback: Open index.html directly maximized
start "" /max "file:///%~dp0index.html"
exit
