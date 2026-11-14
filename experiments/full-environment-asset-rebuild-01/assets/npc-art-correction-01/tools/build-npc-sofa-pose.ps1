$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$assetRoot = Split-Path -Parent $PSScriptRoot
$sourceRoot = Join-Path $assetRoot 'source-atlases'
$spriteRoot = Join-Path $assetRoot 'sprites'
$experimentRoot = Split-Path -Parent (Split-Path -Parent $assetRoot)
$evidenceRoot = Join-Path $experimentRoot 'evidence\sofa-interaction-01'
$sourceName = 'npc-01-maya-vale-sofa-source.png'
$sourcePath = Join-Path $sourceRoot $sourceName
$spriteName = 'npc-01-sofa.png'
$spritePath = Join-Path $spriteRoot $spriteName
$manifestPath = Join-Path $assetRoot 'sofa-pose-manifest.json'
$frameWidth = 512
$frameHeight = 896
$visibleHeight = 720
$footAnchor = [ordered]@{ x = 256; y = 875 }
$alphaThreshold = 16

if (-not (Test-Path -LiteralPath $sourcePath)) { throw "Missing Maya sofa-pose source: $sourcePath" }
New-Item -ItemType Directory -Force -Path $spriteRoot, $evidenceRoot | Out-Null
$source = [System.Drawing.Bitmap]::FromFile($sourcePath)
$sourceRect = [System.Drawing.Rectangle]::new(0, 0, $source.Width, $source.Height)
$sourceData = $source.LockBits($sourceRect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$stride = [Math]::Abs($sourceData.Stride)
$pixels = New-Object byte[] ($stride * $source.Height)
[Runtime.InteropServices.Marshal]::Copy($sourceData.Scan0, $pixels, 0, $pixels.Length)

$minX = $source.Width; $minY = $source.Height; $maxX = -1; $maxY = -1
for ($y = 0; $y -lt $source.Height; $y++) {
  for ($x = 0; $x -lt $source.Width; $x++) {
    $alphaOffset = $y * $stride + $x * 4 + 3
    if ($pixels[$alphaOffset] -lt $alphaThreshold) { $pixels[$alphaOffset] = 0 }
    if ($pixels[$alphaOffset] -gt 0) {
      if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
      if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
    }
  }
}
if ($maxX -lt $minX -or $maxY -lt $minY) { throw 'Maya sofa-pose source has no visible pixels' }
[Runtime.InteropServices.Marshal]::Copy($pixels, 0, $sourceData.Scan0, $pixels.Length)
$source.UnlockBits($sourceData)

$sourceWidth = $maxX - $minX + 1
$sourceHeight = $maxY - $minY + 1
$destWidth = [int][Math]::Round($sourceWidth * ($visibleHeight / $sourceHeight))
if ($destWidth -gt $frameWidth) { throw "Seated pose exceeds the calibrated frame width: $destWidth" }
$destX = [int][Math]::Round(($frameWidth - $destWidth) / 2)
$destY = $footAnchor.y - $visibleHeight
$frame = [System.Drawing.Bitmap]::new($frameWidth, $frameHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($frame)
$graphics.Clear([System.Drawing.Color]::Transparent)
$graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
$graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$sourceCrop = [System.Drawing.Rectangle]::new($minX, $minY, $sourceWidth, $sourceHeight)
$destRect = [System.Drawing.Rectangle]::new($destX, $destY, $destWidth, $visibleHeight)
$graphics.DrawImage($source, $destRect, $sourceCrop, [System.Drawing.GraphicsUnit]::Pixel)
$graphics.Dispose()
$frame.Save($spritePath, [System.Drawing.Imaging.ImageFormat]::Png)
$frame.Dispose(); $source.Dispose()

$manifest = [ordered]@{
  schemaVersion = 1
  mission = 'SIMS-SOFA-INTERACTION-01'
  directorActorId = 1
  character = 'Maya Vale'
  pose = 'seated on VIP sofa'
  file = "sprites/$spriteName"
  sourceAtlas = "source-atlases/$sourceName"
  sourceBoundsPx = [ordered]@{ x = $minX; y = $minY; width = $sourceWidth; height = $sourceHeight }
  frameSizePx = [ordered]@{ width = $frameWidth; height = $frameHeight }
  visibleBoundsPx = [ordered]@{ x = $destX; y = $destY; width = $destWidth; height = $visibleHeight }
  footAnchorPx = $footAnchor
  alphaThresholdApplied = $alphaThreshold
}
[System.IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 8), [System.Text.UTF8Encoding]::new($false))

$contact = [System.Drawing.Bitmap]::new(840, 468, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$contactGraphics = [System.Drawing.Graphics]::FromImage($contact)
$contactGraphics.Clear([System.Drawing.Color]::FromArgb(255, 15, 8, 25))
$contactGraphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$titleFont = [System.Drawing.Font]::new('Segoe UI', 24, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$labelFont = [System.Drawing.Font]::new('Segoe UI', 16, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 249, 231, 255))
$muted = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 211, 179, 229))
$contactGraphics.DrawString('MAYA VALE | APPROVED DESIGN + ONE SOFA POSE', $titleFont, $brush, 20, 18)
$contactGraphics.DrawString('Idle', $labelFont, $muted, 184, 77)
$contactGraphics.DrawString('Sofa sit', $labelFont, $muted, 566, 77)
$idle = [System.Drawing.Bitmap]::FromFile((Join-Path $spriteRoot 'npc-01-idle.png'))
$sit = [System.Drawing.Bitmap]::FromFile($spritePath)
$contactGraphics.DrawImage($idle, [System.Drawing.Rectangle]::new(55, 105, 300, 340))
$contactGraphics.DrawImage($sit, [System.Drawing.Rectangle]::new(475, 105, 300, 340))
$idle.Dispose(); $sit.Dispose()
$contactGraphics.Dispose(); $titleFont.Dispose(); $labelFont.Dispose(); $brush.Dispose(); $muted.Dispose()
$proofPath = Join-Path $evidenceRoot 'maya-sofa-pose-proof.png'
$contact.Save($proofPath, [System.Drawing.Imaging.ImageFormat]::Png)
$contact.Dispose()

Write-Output "Built one Maya sofa pose at ${frameWidth}x${frameHeight} with visible height $visibleHeight and foot anchor ($($footAnchor.x),$($footAnchor.y))."
Write-Output "Sprite: $spritePath"
Write-Output "Pose manifest: $manifestPath"
Write-Output "Proof sheet: $proofPath"
