param([string]$PreviewRoot = (Join-Path $PSScriptRoot '.'))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$preview=(Resolve-Path $PreviewRoot).Path
$assetDir=Join-Path $preview 'assets/balcony-art-integration-06'
$patches=@(
  @{Source=(Join-Path $assetDir 'west-wing-generated.png');Output=(Join-Path $assetDir 'west-wing-265x280.png')},
  @{Source=(Join-Path $assetDir 'east-wing-generated.png');Output=(Join-Path $assetDir 'east-wing-265x280.png')}
)
foreach($patch in $patches){
  if(-not(Test-Path -LiteralPath $patch.Source -PathType Leaf)){throw "Missing generated wing artwork: $($patch.Source)"}
  $source=[System.Drawing.Bitmap]::new((Resolve-Path $patch.Source).Path)
  $scaled=[System.Drawing.Bitmap]::new(265,280,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics=[System.Drawing.Graphics]::FromImage($scaled)
  try{
    $graphics.CompositingMode=[System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $graphics.CompositingQuality=[System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.DrawImage($source,[System.Drawing.Rectangle]::new(0,0,265,280))
  }finally{$graphics.Dispose();$source.Dispose()}
  $scaled.Save($patch.Output,[System.Drawing.Imaging.ImageFormat]::Png);$scaled.Dispose()
}
$composer=Join-Path $preview 'balcony-art-integration-06-compose.mjs'
& node $composer $preview
if($LASTEXITCODE -ne 0){throw "RGBA-preserving balcony asset composition failed with exit code $LASTEXITCODE"}
