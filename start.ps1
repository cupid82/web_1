# Starts the backend and frontend in their own PowerShell windows.
# These windows are independent of VS Code, so reloading VS Code
# will NOT stop the website.
$root = $PSScriptRoot

Start-Process powershell -ArgumentList '-NoExit','-Command',"cd '$root\backend';  npm run dev"
Start-Process powershell -ArgumentList '-NoExit','-Command',"cd '$root\frontend'; npm run dev"

Write-Host ""
Write-Host "Backend  -> http://localhost:5000"
Write-Host "Frontend -> http://localhost:5173"
Write-Host ""
Write-Host "Two new windows opened. Closing THOSE windows stops the site."
Write-Host "Reloading or closing VS Code will NOT stop it."
