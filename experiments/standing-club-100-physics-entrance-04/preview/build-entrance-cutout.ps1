Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

$previewRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$sourcePath = Join-Path $previewRoot '..\..\full-environment-asset-rebuild-01\assets\entrance-foreground.png'
$outputPath = Join-Path $previewRoot 'assets\entrance-foreground-sliding-cutout.png'
$outputDirectory = Split-Path -Parent $outputPath
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null

$bitmap = [System.Drawing.Bitmap]::FromFile((Resolve-Path $sourcePath))
try {
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  try {
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    try {
      $path.StartFigure()
      $path.AddLine([System.Drawing.PointF]::new(414, 1430), [System.Drawing.PointF]::new(414, 1315))
      $path.AddBezier(
        [System.Drawing.PointF]::new(414, 1315),
        [System.Drawing.PointF]::new(425, 1286),
        [System.Drawing.PointF]::new(448, 1267),
        [System.Drawing.PointF]::new(470, 1263)
      )
      $path.AddBezier(
        [System.Drawing.PointF]::new(470, 1263),
        [System.Drawing.PointF]::new(492, 1267),
        [System.Drawing.PointF]::new(515, 1286),
        [System.Drawing.PointF]::new(526, 1315)
      )
      $path.AddLine([System.Drawing.PointF]::new(526, 1315), [System.Drawing.PointF]::new(526, 1430))
      $path.CloseFigure()
      $brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
      try { $graphics.FillPath($brush, $path) } finally { $brush.Dispose() }
    } finally {
      $path.Dispose()
    }
  } finally {
    $graphics.Dispose()
  }
  $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
} finally {
  $bitmap.Dispose()
}

Write-Output "Created localized transparent door-leaf cutout: $outputPath"
