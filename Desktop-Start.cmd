@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto missing
where cargo >nul 2>&1 || goto missing
if not exist node_modules\esbuild\package.json (
  call npm ci
  if errorlevel 1 goto failed
)
call npx --yes @tauri-apps/cli@2.13.1 icon src-tauri/icon.svg --output src-tauri/icons
if errorlevel 1 goto failed
call npx --yes @tauri-apps/cli@2.13.1 dev
if errorlevel 1 goto failed
exit /b 0
:missing
echo Node.js and Rust Cargo must be installed and available on PATH.
goto failed
:failed
echo Desktop setup or launch did not complete. Please share the error above.
pause
exit /b 1
