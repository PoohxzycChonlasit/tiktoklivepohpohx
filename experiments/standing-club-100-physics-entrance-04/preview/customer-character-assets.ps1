param(
  [string]$PreviewRoot = (Split-Path -Parent $MyInvocation.MyCommand.Path)
)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$manifestPath=Join-Path $PreviewRoot 'customer-character-manifest.json'
$manifest=Get-Content -Raw $manifestPath | ConvertFrom-Json
$sourceSize=$manifest.sourceCanvasPx
$runtimeSize=$manifest.runtimeCanvasPx
$runtimeDir=Join-Path $PreviewRoot 'assets\customer-redesign-02\runtime'
New-Item -ItemType Directory -Force -Path $runtimeDir | Out-Null
$results=@();$runtimeCharacters=@()

function New-Bitmap([int]$Width,[int]$Height){
  return [System.Drawing.Bitmap]::new($Width,$Height,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
}
function Save-Png($Bitmap,[string]$Path){$Bitmap.Save($Path,[System.Drawing.Imaging.ImageFormat]::Png)}

foreach($character in $manifest.characters){
  $sourcePath=Join-Path $PreviewRoot $character.sourceFile
  $source=[System.Drawing.Bitmap]::new($sourcePath)
  $fitScale=[Math]::Min($runtimeSize.width/$source.Width,$runtimeSize.height/$source.Height)
  $drawWidth=[single]($source.Width*$fitScale);$drawHeight=[single]($source.Height*$fitScale)
  $drawX=[single](($runtimeSize.width-$drawWidth)/2);$drawY=[single]($runtimeSize.height-$drawHeight)
  $body=New-Bitmap $runtimeSize.width $runtimeSize.height
  $graphics=[System.Drawing.Graphics]::FromImage($body)
  $graphics.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.DrawImage($source,$drawX,$drawY,$drawWidth,$drawHeight)
  $graphics.Dispose()
  $cut=$character.headCutout
  $cutCenterX=[single]($drawX+$cut.cx*$drawWidth);$cutCenterY=[single]($drawY+$cut.cy*$drawHeight)
  $cutRadiusX=[single]($cut.rxW*$drawWidth);$cutRadiusY=[single]($cut.ryH*$drawHeight)
  for($py=[Math]::Max(0,[int][Math]::Floor($cutCenterY-$cutRadiusY));$py -le [Math]::Min($body.Height-1,[int][Math]::Ceiling($cutCenterY+$cutRadiusY));$py++){
    for($px=[Math]::Max(0,[int][Math]::Floor($cutCenterX-$cutRadiusX));$px -le [Math]::Min($body.Width-1,[int][Math]::Ceiling($cutCenterX+$cutRadiusX));$px++){
      $dx=($px-$cutCenterX)/$cutRadiusX;$dy=($py-$cutCenterY)/$cutRadiusY
      if(($dx*$dx)+($dy*$dy) -le 1){$body.SetPixel($px,$py,[System.Drawing.Color]::Transparent)}
    }
  }
  $bodyPath=Join-Path $PreviewRoot $character.bodyFile
  Save-Png $body $bodyPath
  $body.Dispose()

  $crop=$character.headCrop
  $side=[single]($crop.sizeH*$source.Height)
  $left=[single]($crop.cx*$source.Width-$side/2)
  $top=[single]($crop.cy*$source.Height-$side/2)
  $left=[Math]::Max(0,[Math]::Min($source.Width-$side,$left))
  $top=[Math]::Max(0,[Math]::Min($source.Height-$side,$top))
  $portrait=New-Bitmap 128 128
  $portraitGraphics=[System.Drawing.Graphics]::FromImage($portrait)
  $portraitGraphics.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $portraitGraphics.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $portraitGraphics.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $headPath=[System.Drawing.Drawing2D.GraphicsPath]::new()
  $headPath.AddEllipse(0,0,128,128)
  $portraitGraphics.SetClip($headPath,[System.Drawing.Drawing2D.CombineMode]::Replace)
  $portraitGraphics.CompositingMode=[System.Drawing.Drawing2D.CompositingMode]::SourceCopy
  $portraitGraphics.DrawImage($source,[System.Drawing.Rectangle]::new(0,0,128,128),
    [single]$left,[single]$top,$side,$side,[System.Drawing.GraphicsUnit]::Pixel)
  $portraitGraphics.ResetClip();$headPath.Dispose()
  $portraitPath=Join-Path $PreviewRoot $character.portraitFile
  Save-Png $portrait $portraitPath
  $portraitGraphics.Dispose();$portrait.Dispose()

  $bodyCheck=[System.Drawing.Bitmap]::new($bodyPath)
  $portraitCheck=[System.Drawing.Bitmap]::new($portraitPath)
  $holeX=[int]($drawX+$cut.cx*$drawWidth);$holeY=[int]($drawY+$cut.cy*$drawHeight)
  $cornerAlphas=@(
    $bodyCheck.GetPixel(0,0).A,$bodyCheck.GetPixel($bodyCheck.Width-1,0).A,
    $bodyCheck.GetPixel(0,$bodyCheck.Height-1).A,$bodyCheck.GetPixel($bodyCheck.Width-1,$bodyCheck.Height-1).A)
  $bodyHoleAlpha=$bodyCheck.GetPixel($holeX,$holeY).A
  $portraitCornerAlpha=$portraitCheck.GetPixel(0,0).A
  $portraitCenterAlpha=$portraitCheck.GetPixel(64,64).A
  if($bodyHoleAlpha -ne 0 -or $cornerAlphas.Where({$_ -ne 0}).Count -gt 0 -or $portraitCornerAlpha -ne 0 -or $portraitCenterAlpha -eq 0){
    throw "Alpha validation failed for $($character.id): body-hole=$bodyHoleAlpha; portrait corner/center=$portraitCornerAlpha/$portraitCenterAlpha"
  }
  $headCenterX=[single]($drawX+$crop.cx*$drawWidth)
  $headCenterY=[single]($drawY+$crop.cy*$drawHeight)
  $neckAnchor=[pscustomobject]@{x=[Math]::Round($headCenterX,2);y=[Math]::Round($headCenterY+(16*($runtimeSize.height/$manifest.renderHeightPx)),2)}
  $runtimeCharacters+= [pscustomobject]@{
    id=$character.id;name=$character.name;category=$character.category;sourceFile=$character.sourceFile
    bodyFile=$character.bodyFile;portraitFile=$character.portraitFile;maskProfile=$character.maskProfile
    frameWidthPx=$runtimeSize.width;frameHeightPx=$runtimeSize.height;renderHeightPx=$manifest.renderHeightPx
    footAnchorPx=$manifest.footAnchorPx;neckAnchorPx=$neckAnchor;portraitCenterPx=[pscustomobject]@{x=[Math]::Round($headCenterX,2);y=[Math]::Round($headCenterY,2)}
    sourceTransformPx=[pscustomobject]@{x=[Math]::Round($drawX,2);y=[Math]::Round($drawY,2);width=[Math]::Round($drawWidth,2);height=[Math]::Round($drawHeight,2)}
    headCutoutCenterPx=[pscustomobject]@{x=$holeX;y=$holeY}
    sourceBytes=(Get-Item $sourcePath).Length;bodyBytes=(Get-Item $bodyPath).Length;portraitBytes=(Get-Item $portraitPath).Length
  }
  $results+= [pscustomobject]@{
    id=$character.id;sourceFile=$character.sourceFile;sourceWidth=$source.Width;sourceHeight=$source.Height
    bodyFile=$character.bodyFile;bodyWidth=$bodyCheck.Width;bodyHeight=$bodyCheck.Height;headHoleCenterAlpha=$bodyHoleAlpha
    bodyCornerAlpha=$cornerAlphas;portraitFile=$character.portraitFile;portraitWidth=$portraitCheck.Width
    portraitHeight=$portraitCheck.Height;portraitCornerAlpha=$portraitCornerAlpha;portraitCenterAlpha=$portraitCenterAlpha
    sourceBytes=(Get-Item $sourcePath).Length;bodyBytes=(Get-Item $bodyPath).Length;portraitBytes=(Get-Item $portraitPath).Length
    bodyContentTransform=[pscustomobject]@{x=[Math]::Round($drawX,2);y=[Math]::Round($drawY,2);width=[Math]::Round($drawWidth,2);height=[Math]::Round($drawHeight,2)}
  }
  $bodyCheck.Dispose();$portraitCheck.Dispose();$source.Dispose()
}
$results | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 (Join-Path $PreviewRoot 'customer-character-alpha-report.json')
$runtimeManifest=[pscustomobject]@{schemaVersion=1;mission=$manifest.mission;canvasPx=$runtimeSize;renderHeightPx=$manifest.renderHeightPx;profileHeadRadiusPx=$manifest.profileHeadRadiusPx;characters=$runtimeCharacters}
$runtimeManifest | ConvertTo-Json -Depth 7 | Set-Content -Encoding UTF8 (Join-Path $PreviewRoot 'customer-character-runtime-manifest.json')
Write-Output "Prepared $($results.Count) original customer bodies and circular portraits with transparent head cutouts."
