@echo off
setlocal
pushd "%~dp0" || exit /b 1
where.exe py >nul 2>nul
if not errorlevel 1 (
  py -3 -I -B -X utf8 start.py
  goto finish
)
where.exe python >nul 2>nul
if not errorlevel 1 (
  python -I -B -X utf8 start.py
  goto finish
)
echo Python 3.9 or newer is required for LAN mode.
echo Open game.html directly for offline split-screen play.
:finish
popd
pause
endlocal
