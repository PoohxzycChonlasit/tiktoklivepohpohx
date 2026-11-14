$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$assetRoot = Split-Path -Parent $PSScriptRoot
$sourceRoot = Join-Path $assetRoot 'source-atlases'
$spriteRoot = Join-Path $assetRoot 'sprites'
$experimentRoot = Split-Path -Parent (Split-Path -Parent $assetRoot)
$evidenceRoot = Join-Path $experimentRoot 'evidence\npc-art-correction-01'
$characters = @(
  [ordered]@{ id = 'npc-01'; directorActorId = 1; name = 'Maya Vale'; atlas = 'npc-01-maya-vale-atlas.png'; design = 'Deep-brown skin, high curly ponytail with magenta braid, plum satin jacket, black fitted top and tailored trousers.' },
  [ordered]@{ id = 'npc-02'; directorActorId = 2; name = 'Kenji Mori'; atlas = 'npc-02-kenji-mori-atlas.png'; design = 'Warm East Asian complexion, side-parted undercut, midnight-indigo suit with cyan satin lapels and violet trousers.' },
  [ordered]@{ id = 'npc-03'; directorActorId = 3; name = 'Zuri Kade'; atlas = 'npc-03-zuri-kade-atlas.png'; design = 'Deep espresso skin, swept silver-lavender micro-braids, teal asymmetric jacket and violet wide-leg trousers.' },
  [ordered]@{ id = 'npc-04'; directorActorId = 4; name = 'Malcolm Rey'; atlas = 'npc-04-malcolm-rey-atlas.png'; design = 'Deep umber skin, short coiled high-top and shaped beard, champagne satin bomber with violet panel and dark trousers.' },
  [ordered]@{ id = 'npc-05'; directorActorId = 5; name = 'Iris Sol'; atlas = 'npc-05-iris-sol-atlas.png'; design = 'Light olive skin, copper wavy bob and freckles, asymmetric plum cocktail dress, violet tights and gold-accented boots.' }
)
$poseNames = @('idle', 'walk', 'dance')
$sourceAlphaThreshold = 16
$frameWidth = 512
$frameHeight = 896
$bodyHeight = 840
$footAnchor = [ordered]@{ x = 256; y = 875 }
$manifestCharacters = [System.Collections.Generic.List[object]]::new()

New-Item -ItemType Directory -Force -Path $spriteRoot, $evidenceRoot | Out-Null

foreach ($character in $characters) {
  $sourcePath = Join-Path $sourceRoot $character.atlas
  if (-not (Test-Path -LiteralPath $sourcePath)) { throw "Missing source atlas: $sourcePath" }
  $sheet = [System.Drawing.Bitmap]::FromFile($sourcePath)
  $sheetRect = [System.Drawing.Rectangle]::new(0, 0, $sheet.Width, $sheet.Height)
  $sheetData = $sheet.LockBits($sheetRect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $stride = [Math]::Abs($sheetData.Stride)
  $pixels = New-Object byte[] ($stride * $sheet.Height)
  [Runtime.InteropServices.Marshal]::Copy($sheetData.Scan0, $pixels, 0, $pixels.Length)

  # Remove only almost-transparent generator fringe. Keep the antialiased art edges.
  for ($offset = 3; $offset -lt $pixels.Length; $offset += 4) {
    if ($pixels[$offset] -lt $sourceAlphaThreshold) { $pixels[$offset] = 0 }
  }
  [Runtime.InteropServices.Marshal]::Copy($pixels, 0, $sheetData.Scan0, $pixels.Length)
  $sheet.UnlockBits($sheetData)

  $poses = [ordered]@{}
  for ($poseIndex = 0; $poseIndex -lt 3; $poseIndex++) {
    $x0 = [int][Math]::Floor($poseIndex * $sheet.Width / 3)
    $x1 = [int][Math]::Floor(($poseIndex + 1) * $sheet.Width / 3)
    $minX = $x1; $minY = $sheet.Height; $maxX = -1; $maxY = -1
    for ($y = 0; $y -lt $sheet.Height; $y++) {
      for ($x = $x0; $x -lt $x1; $x++) {
        if ($pixels[$y * $stride + $x * 4 + 3] -gt 0) {
          if ($x -lt $minX) { $minX = $x }
          if ($x -gt $maxX) { $maxX = $x }
          if ($y -lt $minY) { $minY = $y }
          if ($y -gt $maxY) { $maxY = $y }
        }
      }
    }
    if ($maxX -lt $minX -or $maxY -lt $minY) { throw "Empty alpha bounds in $($character.id) $($poseNames[$poseIndex]) cell" }

    $sourceWidth = $maxX - $minX + 1
    $sourceHeight = $maxY - $minY + 1
    $destWidth = [int][Math]::Round($sourceWidth * ($bodyHeight / $sourceHeight))
    if ($destWidth -gt $frameWidth) { throw "Normalized sprite is wider than the frame: $($character.id)" }
    $destX = [int][Math]::Round(($frameWidth - $destWidth) / 2)
    $destY = $footAnchor.y - $bodyHeight
    $frame = [System.Drawing.Bitmap]::new($frameWidth, $frameHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($frame)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $sourceRect = [System.Drawing.Rectangle]::new($minX, $minY, $sourceWidth, $sourceHeight)
    $destRect = [System.Drawing.Rectangle]::new($destX, $destY, $destWidth, $bodyHeight)
    $graphics.DrawImage($sheet, $destRect, $sourceRect, [System.Drawing.GraphicsUnit]::Pixel)
    $graphics.Dispose()

    $pose = $poseNames[$poseIndex]
    $fileName = "$($character.id)-$pose.png"
    $framePath = Join-Path $spriteRoot $fileName
    $frame.Save($framePath, [System.Drawing.Imaging.ImageFormat]::Png)
    $frame.Dispose()
    $poses[$pose] = [ordered]@{
      file = "sprites/$fileName"
      sourceAtlas = "source-atlases/$($character.atlas)"
      sourceCell = $poseIndex
      sourceBoundsPx = [ordered]@{ x = $minX; y = $minY; width = $sourceWidth; height = $sourceHeight }
      frameSizePx = [ordered]@{ width = $frameWidth; height = $frameHeight }
      visibleBoundsPx = [ordered]@{ x = $destX; y = $destY; width = $destWidth; height = $bodyHeight }
      footAnchorPx = $footAnchor
      alphaThresholdApplied = $sourceAlphaThreshold
    }
  }
  $sheet.Dispose()
  $manifestCharacters.Add([ordered]@{
    id = $character.id
    directorActorId = $character.directorActorId
    name = $character.name
    design = $character.design
    face = 'original illustrated face; no profile photograph'
    scaleHeightPx = $bodyHeight
    poses = $poses
  })
}

$manifest = [ordered]@{
  schemaVersion = 1
  mission = 'NPC-ART-CORRECTION-01'
  sourceAuthority = 'NO_CHILL_CLUB_APPROVED_MASTER_REFERENCE_AND_GAMEPLAY_PACK_2026-11-14'
  generationTool = 'built-in image_gen'
  frameSizePx = [ordered]@{ width = $frameWidth; height = $frameHeight }
  visibleCharacterHeightPx = $bodyHeight
  renderHeightPx = 100
  commonFootAnchorPx = $footAnchor
  sourceAlphaThreshold = $sourceAlphaThreshold
  poseStates = $poseNames
  characters = @($manifestCharacters)
}
$manifestPath = Join-Path $assetRoot 'manifest.json'
$manifestJson = $manifest | ConvertTo-Json -Depth 12
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, [System.Text.UTF8Encoding]::new($false))

# Assemble a rendered contact sheet from the finished transparent frames.
$cellWidth = 280; $cellHeight = 320; $sheetWidth = $cellWidth * 5; $headerHeight = 116
$sheetHeight = $headerHeight + $cellHeight * 3
$contact = [System.Drawing.Bitmap]::new($sheetWidth, $sheetHeight, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$contactGraphics = [System.Drawing.Graphics]::FromImage($contact)
$contactGraphics.Clear([System.Drawing.Color]::FromArgb(255, 15, 8, 25))
$contactGraphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$titleFont = [System.Drawing.Font]::new('Segoe UI', 27, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$nameFont = [System.Drawing.Font]::new('Segoe UI', 17, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$labelFont = [System.Drawing.Font]::new('Segoe UI', 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$whiteBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 249, 231, 255))
$mutedBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 211, 179, 229))
$violetPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255, 123, 66, 155), 1)
$contactGraphics.DrawString('NO CHILL CLUB · AUTONOMOUS NPC CAST', $titleFont, $whiteBrush, 18, 18)
$contactGraphics.DrawString('Five original adults · Director actor IDs 1–5 · Idle / Walk / Dance', $labelFont, $mutedBrush, 20, 58)

for ($characterIndex = 0; $characterIndex -lt $characters.Count; $characterIndex++) {
  $character = $characters[$characterIndex]
  $columnX = $characterIndex * $cellWidth
  $contactGraphics.DrawString("$($character.id.ToUpper()) · $($character.name)", $nameFont, $whiteBrush, $columnX + 12, 78)
  for ($poseIndex = 0; $poseIndex -lt 3; $poseIndex++) {
    $pose = $poseNames[$poseIndex]
    $panelY = $headerHeight + $poseIndex * $cellHeight
    $panelRect = [System.Drawing.Rectangle]::new($columnX + 5, $panelY + 4, $cellWidth - 10, $cellHeight - 8)
    $panelBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 27, 15, 39))
    $contactGraphics.FillRectangle($panelBrush, $panelRect)
    $panelBrush.Dispose()
    $contactGraphics.DrawRectangle($violetPen, $panelRect)
    $contactGraphics.DrawString($pose.ToUpperInvariant(), $labelFont, $mutedBrush, $columnX + 13, $panelY + 10)
    $framePath = Join-Path $spriteRoot "$($character.id)-$pose.png"
    $poseImage = [System.Drawing.Bitmap]::FromFile($framePath)
    $drawHeight = 264
    $drawWidth = [int][Math]::Round($drawHeight * ($frameWidth / $frameHeight))
    $drawX = $columnX + [int][Math]::Round(($cellWidth - $drawWidth) / 2)
    $drawY = $panelY + 41
    $contactGraphics.DrawImage($poseImage, [System.Drawing.Rectangle]::new($drawX, $drawY, $drawWidth, $drawHeight))
    $poseImage.Dispose()
  }
}
$contactGraphics.Dispose()
$titleFont.Dispose(); $nameFont.Dispose(); $labelFont.Dispose(); $whiteBrush.Dispose(); $mutedBrush.Dispose(); $violetPen.Dispose()
$contactPath = Join-Path $evidenceRoot 'npc-character-contact-sheet.png'
$contact.Save($contactPath, [System.Drawing.Imaging.ImageFormat]::Png)
$contact.Dispose()

Write-Output "Built $($characters.Count) characters / $($characters.Count * $poseNames.Count) transparent pose frames."
Write-Output "Manifest: $manifestPath"
Write-Output "Contact sheet: $contactPath"
