# Start Backend Service Script

Write-Host "Starting backend service..." -ForegroundColor Green

# Enter backend directory
Set-Location $PSScriptRoot\backend

# Check virtual environment
if (-not (Test-Path venv)) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

# Activate virtual environment and install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
.\venv\Scripts\python.exe -m pip install --quiet --upgrade pip
.\venv\Scripts\python.exe -m pip install --quiet fastapi uvicorn pydantic pydantic-settings python-multipart

# Start service
Write-Host "Starting backend server (http://localhost:8000)..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop service" -ForegroundColor Yellow
.\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
