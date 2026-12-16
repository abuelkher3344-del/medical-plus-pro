$ErrorActionPreference = "Stop"

$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$AppDir = Join-Path $RootDir "app"
$WebOut = Join-Path $RootDir "build\web"

$DevToolsRoot = "C:\Users\CSS\AppData\Local\Programs\dev-tools"
$env:PATH = "$DevToolsRoot\node;$env:PATH"

Push-Location $AppDir
try {
  Write-Host "==> Building Web PWA (TypeScript + Vite)..." -ForegroundColor Cyan
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw "Vite build failed." }
} finally {
  Pop-Location
}

if (Test-Path $WebOut) { Remove-Item $WebOut -Recurse -Force }
New-Item -ItemType Directory -Path $WebOut -Force | Out-Null
Copy-Item -Path (Join-Path $AppDir "dist\*") -Destination $WebOut -Recurse -Force

# Ensure dotfiles (.nojekyll, .well-known) are included cleanly
$NoJekyll = Join-Path $AppDir "public\.nojekyll"
if (Test-Path $NoJekyll) {
  Copy-Item $NoJekyll -Destination (Join-Path $WebOut ".nojekyll") -Force
}
$WellKnownSrc = Join-Path $AppDir "public\.well-known"
if (Test-Path $WellKnownSrc) {
  New-Item -ItemType Directory -Path (Join-Path $WebOut ".well-known") -Force | Out-Null
  Copy-Item -Path "$WellKnownSrc\*" -Destination (Join-Path $WebOut ".well-known") -Recurse -Force
}

Write-Host "==> Web PWA build copied to $WebOut" -ForegroundColor Green
