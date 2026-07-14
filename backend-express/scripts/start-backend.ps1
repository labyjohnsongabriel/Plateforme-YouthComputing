# start-backend.ps1
Write-Host "Checking port 5001..." -ForegroundColor Yellow

# Kill process on port 5001 if exists
$connection = Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue
if ($connection) {
    Write-Host "Process found on port 5001 (PID: $($connection.OwningProcess))" -ForegroundColor Red
    Stop-Process -Id $connection.OwningProcess -Force
    Write-Host "Process killed" -ForegroundColor Green
} else {
    Write-Host "No process on port 5001" -ForegroundColor Green
}

Write-Host "`nStarting backend..." -ForegroundColor Yellow

 npm start 