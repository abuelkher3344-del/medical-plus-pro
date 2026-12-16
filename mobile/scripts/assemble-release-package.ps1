$ErrorActionPreference = "Stop"

$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$PkgDir = Join-Path $RootDir "final-release-package"

if (Test-Path $PkgDir) { Remove-Item $PkgDir -Recurse -Force }
New-Item -ItemType Directory -Path "$PkgDir\android", "$PkgDir\web", "$PkgDir\server", "$PkgDir\store-assets", "$PkgDir\well-known" -Force | Out-Null

# Copy Android signed binaries
Copy-Item -Path "$RootDir\build\releases\aab\*" -Destination "$PkgDir\android" -Force

# Copy Web PWA build
Copy-Item -Path "$RootDir\build\web\*" -Destination "$PkgDir\web" -Recurse -Force

# Copy Server build & package files
$DevToolsRoot = "C:\Users\CSS\AppData\Local\Programs\dev-tools"
$env:PATH = "$DevToolsRoot\node;$env:PATH"
Push-Location (Join-Path $RootDir "server")
try {
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { throw "Server build failed." }
} finally {
  Pop-Location
}
Copy-Item -Path "$RootDir\server\dist" -Destination "$PkgDir\server\dist" -Recurse -Force
Copy-Item -Path "$RootDir\server\package.json" -Destination "$PkgDir\server\package.json" -Force
Copy-Item -Path "$RootDir\.env.example" -Destination "$PkgDir\server\.env.example" -Force

# Copy store assets & well-known
Copy-Item -Path "$RootDir\assets\icons\*" -Destination "$PkgDir\store-assets" -Force
Copy-Item -Path "$RootDir\assets\store\*" -Destination "$PkgDir\store-assets" -Force
Copy-Item -Path "$RootDir\app\public\privacy.html" -Destination "$PkgDir\store-assets\privacy.html" -Force
Copy-Item -Path "$RootDir\app\public\.well-known\assetlinks.json" -Destination "$PkgDir\well-known\assetlinks.json" -Force

$Sha256 = (Get-Content "$RootDir\signing\keys\sha256.txt" -Raw).Trim()

$ManifestObj = @{
  appName = "ميديكال بلس برو — MedicalPlus Pro"
  packageId = "io.github.abuelkher3344_del.medicalpluspro"
  versionName = "1.0.0"
  versionCode = 1
  webUrl = "https://abuelkher3344-del.github.io/medical-plus-pro/"
  githubRepo = "https://github.com/abuelkher3344-del/medical-plus-pro"
  sha256 = $Sha256
  aabFile = "android/medical-plus-pro-release.aab"
  apkFile = "android/medical-plus-pro-release.apk"
  builtAt = (Get-Date).ToString("o")
}
[System.IO.File]::WriteAllText("$PkgDir\RELEASE-MANIFEST.json", ($ManifestObj | ConvertTo-Json -Depth 5), [System.Text.UTF8Encoding]::new($false))

$GuideMd = @"
# دليل النشر والتشغيل النهائي — ميديكال بلس برو (MedicalPlus Pro)

- **رابط الويب PWA المباشر:** https://abuelkher3344-del.github.io/medical-plus-pro/
- **مستودع GitHub:** https://github.com/abuelkher3344-del/medical-plus-pro
- **Package ID:** ``io.github.abuelkher3344_del.medicalpluspro``
- **SHA-256 Fingerprint:** ``$Sha256``

## محتويات الحزمة النهائية
- ``android/medical-plus-pro-release.aab`` (حزمة Google Play الموقّعة والموثّقة)
- ``android/medical-plus-pro-release.apk`` (حزمة التثبيت المباشر للأندرويد)
- ``web/`` (نسخة الويب PWA الكاملة)
- ``server/`` (خادم Express + SQLite المترجم وجاهز للتشغيل عبر ``node dist/index.js``)
- ``store-assets/`` (أيقونات المتجر والغلاف 1024×500 وملف الوصف وسياسة الخصوصية)
- ``well-known/assetlinks.json`` (ملف التحقق الرقمي TWA)
"@
[System.IO.File]::WriteAllText("$PkgDir\دليل_النشر_والتشغيل_النهائي.md", $GuideMd, [System.Text.UTF8Encoding]::new($false))

Write-Host "==> Assembled final-release-package at $PkgDir" -ForegroundColor Green
