# 启动所有服务脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FFmpeg Visual Tool - 启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "警告: 未检测到 Node.js" -ForegroundColor Yellow
    Write-Host "前端服务将无法启动" -ForegroundColor Yellow
    Write-Host "请安装 Node.js: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host ""
}

# 启动后端（新窗口）
Write-Host "启动后端服务..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-File", "$PSScriptRoot\start-backend.ps1"

# 等待后端启动
Start-Sleep -Seconds 3

# 启动前端（新窗口，如果 Node.js 已安装）
if (Get-Command node -ErrorAction SilentlyContinue) {
    if (Get-Command npm -ErrorAction SilentlyContinue) {
        Write-Host "启动前端服务..." -ForegroundColor Green
        Start-Process powershell -ArgumentList "-NoExit", "-File", "$PSScriptRoot\start-frontend.ps1"
        Write-Host ""
        Write-Host "前端: http://localhost:3000" -ForegroundColor Cyan
    } else {
        Write-Host "警告: 未检测到 npm，跳过前端服务" -ForegroundColor Yellow
    }
} else {
    Write-Host "跳过前端服务（Node.js 未安装）" -ForegroundColor Yellow
}

Write-Host "后端: http://localhost:8000" -ForegroundColor Cyan
Write-Host "API 文档: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "服务已在独立窗口中启动" -ForegroundColor Green
Write-Host "关闭窗口即可停止对应服务" -ForegroundColor Yellow
