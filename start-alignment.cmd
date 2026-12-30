@echo off
cd /d "%~dp0"
if exist ".venv-alignment\Scripts\python.exe" goto run
py -3.11 --version >nul 2>&1
if errorlevel 1 (
  echo Install Python 3.11 from python.org, including the Python launcher, then run this file again.
  pause
  exit /b 1
)
py -3.11 -m venv .venv-alignment
if errorlevel 1 goto failed
.venv-alignment\Scripts\python.exe -m pip install -r requirements-alignment.txt
if errorlevel 1 goto failed
:run
.venv-alignment\Scripts\python.exe local_alignment.py
:failed
echo Local alignment stopped. Keep this window open while using the editor.
pause
