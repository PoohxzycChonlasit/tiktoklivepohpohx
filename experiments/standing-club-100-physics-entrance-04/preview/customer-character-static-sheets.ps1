param([string]$PreviewRoot = (Split-Path -Parent $MyInvocation.MyCommand.Path))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$manifest=Get-Content -Raw (Join-Path $PreviewRoot 'customer-character-manifest.json')|ConvertFrom-Json
$evidence=Join-Path $PreviewRoot 'evidence\ncc-04f-customer-character-redesign-02'
New-Item -ItemType Directory -Force -Path $evidence|Out-Null
function New-Bitmap([int]$w,[int]$h){[System.Drawing.Bitmap]::new($w,$h,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)}
function Text($g,[string]$value,[single]$x,[single]$y,[single]$size,[System.Drawing.Brush]$brush,[bool]$center=$false){
  $font=[System.Drawing.Font]::new('Segoe UI',$size,[System.Drawing.FontStyle]::Bold)
  if($center){$fmt=[System.Drawing.StringFormat]::new();$fmt.Alignment=[System.Drawing.StringAlignment]::Center;$g.DrawString($value,$font,$brush,[System.Drawing.RectangleF]::new($x,$y,190,30),$fmt);$fmt.Dispose()}
  else{$g.DrawString($value,$font,$brush,$x,$y)};$font.Dispose()
}
$gold=[System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255,255,224,110))
$white=[System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255,242,226,250))
$muted=[System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255,197,173,213))
$bg=[System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255,18,9,29))
$border=[System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255,104,61,125),2)

$sheet=New-Bitmap 1800 1580;$g=[System.Drawing.Graphics]::FromImage($sheet);$g.Clear([System.Drawing.Color]::FromArgb(255,18,9,29))
Text $g '12 ORIGINAL CUSTOMER DESIGNS' 30 12 30 $gold
for($i=0;$i -lt $manifest.characters.Count;$i++){
  $c=$manifest.characters[$i];$col=$i%4;$row=[Math]::Floor($i/4);$x=$col*450;$y=58+$row*500
  $g.FillRectangle($bg,$x+6,$y+5,438,486);$g.DrawRectangle($border,$x+6,$y+5,438,486)
  Text $g (('{0:00} · {1}' -f ($i+1),$c.name)) ($x+16) ($y+14) 20 $gold
  Text $g $c.category ($x+16) ($y+40) 15 $muted
  $path=Join-Path $PreviewRoot $c.sourceFile;$img=[System.Drawing.Bitmap]::new($path)
  $scale=[Math]::Min(410/$img.Width,420/$img.Height);$w=[single]($img.Width*$scale);$h=[single]($img.Height*$scale)
  $g.DrawImage($img,[single]($x+225-$w/2),[single]($y+58+(420-$h)/2),$w,$h);$img.Dispose()
}
$sheet.Save((Join-Path $evidence '12-original-customer-designs.png'),[System.Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$sheet.Dispose()

$sil=New-Bitmap 1600 1440;$g=[System.Drawing.Graphics]::FromImage($sil);$g.Clear([System.Drawing.Color]::FromArgb(255,18,9,29))
Text $g '12 SILHOUETTES · SAME SCALE · HEAD CUTOUTS' 28 12 28 $gold
for($i=0;$i -lt $manifest.characters.Count;$i++){
  $c=$manifest.characters[$i];$col=$i%4;$row=[Math]::Floor($i/4);$x=$col*400;$y=58+$row*450
  $g.FillRectangle($bg,$x+5,$y+4,390,438);$g.DrawRectangle($border,$x+5,$y+4,390,438)
  Text $g (('{0:00} · {1}' -f ($i+1),$c.name)) ($x+14) ($y+12) 18 $gold
  $img=[System.Drawing.Bitmap]::new((Join-Path $PreviewRoot $c.bodyFile));$neutral=New-Bitmap $img.Width $img.Height
  for($py=0;$py -lt $img.Height;$py++){
    for($px=0;$px -lt $img.Width;$px++){
      $alpha=$img.GetPixel($px,$py).A;if($alpha){$neutral.SetPixel($px,$py,[System.Drawing.Color]::FromArgb($alpha,214,191,230))}
    }
  }
  $scale=[Math]::Min(220/$img.Width,330/$img.Height);$w=[single]($img.Width*$scale);$h=[single]($img.Height*$scale)
  $g.DrawImage($neutral,[single]($x+200-$w/2),[single]($y+45+(330-$h)/2),$w,$h);Text $g $c.category ($x+14) ($y+407) 14 $muted
  $img.Dispose();$neutral.Dispose()
}
$sil.Save((Join-Path $evidence '12-customer-silhouettes.png'),[System.Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$sil.Dispose()

$heads=New-Bitmap 1200 520;$g=[System.Drawing.Graphics]::FromImage($heads);$g.Clear([System.Drawing.Color]::FromArgb(255,18,9,29))
Text $g '12 CIRCULAR PROFILE HEAD CROPS' 24 12 28 $gold
for($i=0;$i -lt $manifest.characters.Count;$i++){
  $c=$manifest.characters[$i];$col=$i%6;$row=[Math]::Floor($i/6);$x=$col*200;$y=54+$row*228
  $g.FillRectangle($bg,$x+4,$y+3,192,220);$g.DrawRectangle($border,$x+4,$y+3,192,220)
  $img=[System.Drawing.Bitmap]::new((Join-Path $PreviewRoot $c.portraitFile));$clip=[System.Drawing.Drawing2D.GraphicsPath]::new();$clip.AddEllipse($x+66,$y+12,68,68);$g.SetClip($clip)
  $g.DrawImage($img,$x+66,$y+12,68,68);$g.ResetClip();$clip.Dispose();$img.Dispose()
  Text $g $c.name ($x+5) ($y+92) 14 $white $true
  Text $g $c.category ($x+5) ($y+114) 12 $muted $true
}
$heads.Save((Join-Path $evidence '12-circular-profile-crops.png'),[System.Drawing.Imaging.ImageFormat]::Png);$g.Dispose();$heads.Dispose()
$gold.Dispose();$white.Dispose();$muted.Dispose();$bg.Dispose();$border.Dispose()
Write-Output "Created original-design, same-scale silhouette, and circular portrait sheets under $evidence"
