$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$IconsOut = Join-Path $RootDir "assets\icons"
$PublicIconsOut = Join-Path $RootDir "app\public\icons"
$StoreOut = Join-Path $RootDir "assets\store"
$BrandOut = Join-Path $RootDir "assets\brand"

New-Item -ItemType Directory -Path $IconsOut, $PublicIconsOut, $StoreOut, $BrandOut -Force | Out-Null

function New-MedicalPlusIcon {
  param([int]$Size, [string]$OutFile, [bool]$Maskable = $false)

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  # Background gradient (Teal -> Emerald)
  $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(255, 13, 148, 136),
    [System.Drawing.Color]::FromArgb(255, 6, 78, 59),
    45.0
  )

  if ($Maskable) {
    $g.FillRectangle($bgBrush, $rect)
  } else {
    $g.Clear([System.Drawing.Color]::Transparent)
    $r = [int]($Size * 0.22)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, $r * 2, $r * 2, 180, 90)
    $path.AddArc($Size - $r * 2, 0, $r * 2, $r * 2, 270, 90)
    $path.AddArc($Size - $r * 2, $Size - $r * 2, $r * 2, $r * 2, 0, 90)
    $path.AddArc(0, $Size - $r * 2, $r * 2, $r * 2, 90, 90)
    $path.CloseFigure()
    $g.FillPath($bgBrush, $path)
    $path.Dispose()
  }

  # Scale factor for maskable safe-zone
  $scale = if ($Maskable) { 0.68 } else { 0.82 }
  $cx = $Size / 2.0
  $cy = $Size / 2.0

  # Soft white shield circle
  $shieldD = $Size * $scale * 0.78
  $shieldBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(35, 255, 255, 255))
  $g.FillEllipse($shieldBrush, [float]($cx - $shieldD / 2), [float]($cy - $shieldD / 2), [float]$shieldD, [float]$shieldD)

  # Crisp Medical Cross
  $crossLen = $Size * $scale * 0.54
  $crossThick = $Size * $scale * 0.18
  $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
  $g.FillRectangle($whiteBrush, [float]($cx - $crossThick / 2), [float]($cy - $crossLen / 2), [float]$crossThick, [float]$crossLen)
  $g.FillRectangle($whiteBrush, [float]($cx - $crossLen / 2), [float]($cy - $crossThick / 2), [float]$crossLen, [float]$crossThick)

  # Gold/Amber Pro Plus Accent Dot
  $dotD = $Size * $scale * 0.17
  $amberBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 245, 158, 11))
  $g.FillEllipse($amberBrush, [float]($cx + $crossLen * 0.24), [float]($cy - $crossLen * 0.42), [float]$dotD, [float]$dotD)

  $bmp.Save($OutFile, [System.Drawing.Imaging.ImageFormat]::Png)
  $amberBrush.Dispose()
  $whiteBrush.Dispose()
  $shieldBrush.Dispose()
  $bgBrush.Dispose()
  $g.Dispose()
  $bmp.Dispose()
}

$Icon192 = Join-Path $IconsOut "icon-192.png"
$Icon512 = Join-Path $IconsOut "icon-512.png"
$IconMask = Join-Path $IconsOut "icon-512-maskable.png"

New-MedicalPlusIcon -Size 192 -OutFile $Icon192 -Maskable $false
New-MedicalPlusIcon -Size 512 -OutFile $Icon512 -Maskable $false
New-MedicalPlusIcon -Size 512 -OutFile $IconMask -Maskable $true

Copy-Item $Icon192, $Icon512, $IconMask -Destination $PublicIconsOut -Force

# Feature Graphic 1024x500
$fgPath = Join-Path $StoreOut "feature-graphic-1024x500.png"
$fgBmp = New-Object System.Drawing.Bitmap(1024, 500, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$fgG = [System.Drawing.Graphics]::FromImage($fgBmp)
$fgG.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$fgG.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$fgRect = New-Object System.Drawing.Rectangle(0, 0, 1024, 500)
$fgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $fgRect,
  [System.Drawing.Color]::FromArgb(255, 15, 118, 110),
  [System.Drawing.Color]::FromArgb(255, 17, 24, 39),
  25.0
)
$fgG.FillRectangle($fgBrush, $fgRect)

$badgeIcon = [System.Drawing.Image]::FromFile($Icon192)
$fgG.DrawImage($badgeIcon, 90, 154, 192, 192)
$badgeIcon.Dispose()

$titleFont = New-Object System.Drawing.Font("Segoe UI", 42, [System.Drawing.FontStyle]::Bold)
$subFont = New-Object System.Drawing.Font("Segoe UI", 20, [System.Drawing.FontStyle]::Regular)
$white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$tealLight = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 153, 246, 228))

$fgG.DrawString("MedicalPlus Pro", $titleFont, $white, 320, 165)
$fgG.DrawString("Clinics • Lab • Radiology • Dialysis • Veterinary • A4 EGP", $subFont, $tealLight, 324, 245)

$fgBmp.Save($fgPath, [System.Drawing.Imaging.ImageFormat]::Png)
$tealLight.Dispose(); $white.Dispose(); $subFont.Dispose(); $titleFont.Dispose(); $fgBrush.Dispose(); $fgG.Dispose(); $fgBmp.Dispose()

Write-Host "Generated MedicalPlus Pro icons and feature graphic successfully!" -ForegroundColor Green
