@echo off
title Kocia Drukarnia
cd /d "%~dp0"
if not exist "%~dp0kocia\__main__.py" (
  echo Najpierw rozpakuj caly plik ZIP, a potem uruchom START.bat z rozpakowanego folderu.
  echo Extract the whole ZIP file first, then run START.bat from the extracted folder.
  pause
  exit /b 1
)
rem Gotowa paczka ma wlasnego Pythona. / The ready-made package has its own Python.
if exist "%~dp0python\pythonw.exe" (
  "%~dp0python\python.exe" -c "import PIL.Image, pypdfium2, winrt.windows.devices.radios, bleak.backends.winrt.scanner, bleak.backends.winrt.client" >nul 2>nul && (
    start "" "%~dp0python\pythonw.exe" -m kocia
    exit /b 0
  )
)

rem Kod zrodlowy bez Pythona w srodku. / Source code without bundled Python.
set "DOM=%USERPROFILE%\KociaDrukarnia-dane"
set "VENV=%DOM%\python"
if exist "%VENV%\gotowe.txt" goto start
set "PY="
py -3 -c "import sys;sys.exit(sys.version_info<(3,11))" >nul 2>nul && set "PY=py -3"
if not defined PY python -c "import sys;sys.exit(sys.version_info<(3,11))" >nul 2>nul && set "PY=python"
if not defined PY (
  echo Potrzebny jest darmowy Python 3.11 lub nowszy: https://www.python.org/downloads/
  echo You need Python 3.11 or newer, free from the address above.
  pause
  exit /b 1
)
echo Pierwsze uruchomienie: przygotowuje program. To potrwa minute lub dwie i wymaga internetu.
echo First run: getting things ready. This takes a minute or two and needs the internet.
%PY% -m venv "%VENV%" || goto blad
"%VENV%\Scripts\python.exe" -m pip install --disable-pip-version-check --only-binary :all: -r requirements.txt || goto blad
echo ok> "%VENV%\gotowe.txt"

:start
start "" "%VENV%\Scripts\pythonw.exe" -m kocia
exit /b 0

:blad
echo.
echo Cos sie nie udalo. Zrob zdjecie tego okna, pomoze znalezc przyczyne.
echo Something went wrong. Take a photo of this window, it will help find the cause.
pause
exit /b 1
