# Starts the GUS Gravwell redesign against YOUR Gravwell.
# usage: .\start.ps1 <gravwell address> [local port]
#   .\start.ps1 192.168.1.20
#   .\start.ps1 https://gravwell.example.com 8480
param([string]$Target = "", [int]$Port = 8480)
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host "Node.js 18+ is required. Get it free at https://nodejs.org" -ForegroundColor Yellow; exit 1 }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$page = if ($Target) { "http://127.0.0.1:$Port/" } else { "http://127.0.0.1:$Port/setup" }
Start-Process $page
node "$here\app\gw-proxy.mjs" $Target $Port
