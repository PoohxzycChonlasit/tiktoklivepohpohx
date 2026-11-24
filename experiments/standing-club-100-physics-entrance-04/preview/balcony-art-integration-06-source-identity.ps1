param([string]$PreviewRoot=(Split-Path -Parent $MyInvocation.MyCommand.Path))
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PreviewRoot '..\..\..')).Path
$previousPath=Join-Path $PreviewRoot 'balcony-architecture-and-placement-05-source-identity.json'
$previous=Get-Content -Raw $previousPath|ConvertFrom-Json
$newSources=@(
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06-compose.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06-assets.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06-source-identity.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/asset-manifest.json'
)
$newRuntimeAssets=@(
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/west-wing-generated.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/east-wing-generated.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/west-wing-265x280.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/east-wing-265x280.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/architecture-integrated.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/balcony-art-integration-06/front-rails.png'
)
function Hash-Entries([string[]]$paths){
  $items=@();foreach($id in $paths){
    $full=Join-Path $repoRoot ($id -replace '/', '\')
    if(-not(Test-Path -LiteralPath $full -PathType Leaf)){throw "Source identity path is missing: $id"}
    $items+=[pscustomobject]@{id=$id;sha256=(Get-FileHash -LiteralPath $full -Algorithm SHA256).Hash.ToLowerInvariant()}
  }
  return @($items|Sort-Object -Property id -Unique)
}
$sources=Hash-Entries (@($previous.sources.id)+$newSources)
$runtimeAssets=Hash-Entries (@($previous.runtimeAssets.id)+$newRuntimeAssets)
$all=@($sources)+@($runtimeAssets);$ids=[string[]]@($all.id);[Array]::Sort($ids,[StringComparer]::Ordinal)
$byId=@{};foreach($entry in $all){$byId[$entry.id]=$entry.sha256}
$lines=@($ids|ForEach-Object {"$_`0$($byId[$_])"});$identityText=[string]::Join("`n",$lines)
$sha=[System.Security.Cryptography.SHA256]::Create()
$revisionBytes=$sha.ComputeHash([System.Text.UTF8Encoding]::new($false).GetBytes($identityText))
$revision=([BitConverter]::ToString($revisionBytes)).Replace('-','').ToLowerInvariant();$sha.Dispose()
$identity=[ordered]@{
  schemaVersion=1;gitHead=(git -C $repoRoot rev-parse HEAD).Trim();branch=(git -C $repoRoot branch --show-current).Trim()
  workingTree='dirty local snapshot; no commit';mission='04F-BALCONY-ART-INTEGRATION-06'
  generatedAt=[DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ss.fffZ',[System.Globalization.CultureInfo]::InvariantCulture)
  sources=$sources;runtimeAssets=$runtimeAssets
  revisionFormula='SHA-256 of ordinally sorted UTF-8 id\0sha256 lines across sources and runtimeAssets, LF-separated without a trailing LF'
  sourceRevision="local-$revision"
}
$json=ConvertTo-Json -InputObject $identity -Depth 8
[IO.File]::WriteAllText((Join-Path $PreviewRoot 'balcony-art-integration-06-source-identity.json'),$json,[System.Text.UTF8Encoding]::new($false))
Write-Output "Generated 04F-06 identity $($identity.sourceRevision): $($sources.Count) sources, $($runtimeAssets.Count) runtime assets."
