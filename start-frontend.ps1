# 启动前端服务脚本

Write-Host "正在启动前端服务..." -ForegroundColor Green

# 检查 Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "错误: 未检测到 Node.js" -ForegroundColor Red
    Write-Host "请先安装 Node.js: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "安装后重新运行此脚本" -ForegroundColor Yellow
    pause
    exit 1
}

# 进入前端目录
Set-Location $PSScriptRoot\frontend

# 检查 node_modules
if (-not (Test-Path node_modules)) {
    Write-Host "安装前端依赖..." -ForegroundColor Yellow
    try {
        & npm.cmd install
        if ($LASTEXITCODE -ne 0) { throw "npm install 失败" }
    } catch {
        Write-Host "错误: 依赖安装失败" -ForegroundColor Red
        Write-Host $_ -ForegroundColor Red
        pause
        exit 1
    }
}

# 启动开发服务器
Write-Host "启动前端开发服务器 (http://localhost:3000)..." -ForegroundColor Green
Write-Host "按 Ctrl+C 停止服务" -ForegroundColor Yellow
try {
    & npm.cmd run dev
} catch {
    Write-Host "错误: 前端服务启动失败" -ForegroundColor Red
    Write-Host $_ -ForegroundColor Red
    pause
}
