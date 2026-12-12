@echo off
setlocal
pushd "%~dp0" || exit /b 1

where node.exe >nul 2>nul || goto :missing_node
where npm.cmd >nul 2>nul || goto :missing_node
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 goto :missing_node

echo Installing dependencies...
call npm.cmd ci
if errorlevel 1 goto :failed

echo Building GitHub Explorer...
call npm.cmd run build
if errorlevel 1 goto :failed

echo Open http://127.0.0.1:3000 after the server is ready.
call npm.cmd run start -- --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto :failed
popd
exit /b 0

:missing_node
echo Node.js 22 or newer and npm are required. Install Node.js and reopen CMD. 1>&2
popd
exit /b 1

:failed
echo Check the command output above for the error. 1>&2
popd
exit /b 1
