param([string]$PreviewRoot = (Split-Path -Parent $MyInvocation.MyCommand.Path))
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PreviewRoot '..\..\..')).Path
$previousPath=Join-Path $PreviewRoot 'customer-redesign-02-source-identity.json'
$previous=Get-Content -Raw $previousPath|ConvertFrom-Json
$newSources=@(
  'experiments/standing-club-100-physics-entrance-04/preview/index.html',
  'experiments/standing-club-100-physics-entrance-04/preview/scene.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/capture-server.py',
  'experiments/standing-club-100-physics-entrance-04/preview/mobile-video-capture.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-runtime-quality-03.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-runtime-quality-03-source-identity.ps1',
  'experiments/standing-club-real-motion-02/preview/motion-library.mjs'
)
$runtimeAdditions=@('experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json')
foreach($character in (Get-Content -Raw (Join-Path $PreviewRoot 'customer-character-manifest.json')|ConvertFrom-Json).characters){
  $prefix='experiments/standing-club-100-physics-entrance-04/preview/'
  $runtimeAdditions+=@("$prefix$($character.sourceFile)","$prefix$($character.bodyFile)","$prefix$($character.portraitFile)")
}
function Hash-Entries($paths){
  $items=@();foreach($id in $paths){
    $full=Join-Path $repoRoot ($id -replace '/', '\')
    if(-not(Test-Path -LiteralPath $full -PathType Leaf)){throw "Source identity path is missing: $id"}
    $items+=[pscustomobject]@{id=$id;sha256=(Get-FileHash -LiteralPath $full -Algorithm SHA256).Hash.ToLowerInvariant()}
  };return @($items|Sort-Object -Property id -Unique)
}
$sources=Hash-Entries (@($previous.sources.id)+$newSources)
$runtimeAssets=Hash-Entries (@($previous.runtimeAssets.id)+$runtimeAdditions)
$all=@($sources)+@($runtimeAssets);$ids=[string[]]@($all.id);[Array]::Sort($ids,[StringComparer]::Ordinal)
$byId=@{};foreach($entry in $all){$byId[$entry.id]=$entry.sha256}
$lines=@($ids|ForEach-Object {"$_`0$($byId[$_])"})
$identityText=[string]::Join("`n",$lines)
$sha=[System.Security.Cryptography.SHA256]::Create();$revisionBytes=$sha.ComputeHash([System.Text.UTF8Encoding]::new($false).GetBytes($identityText));$revision=([BitConverter]::ToString($revisionBytes)).Replace('-','').ToLowerInvariant();$sha.Dispose()
$head=(git -C $repoRoot rev-parse HEAD).Trim();$branch=(git -C $repoRoot branch --show-current).Trim()
$identity=[ordered]@{schemaVersion=1;gitHead=$head;branch=$branch;workingTree='dirty local snapshot; no commit';mission='04F-CUSTOMER-RUNTIME-QUALITY-03';generatedAt=[DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ss.fffZ',[System.Globalization.CultureInfo]::InvariantCulture);sources=$sources;runtimeAssets=$runtimeAssets;revisionFormula='SHA-256 of ordinally sorted UTF-8 id\0sha256 lines across sources and runtimeAssets, LF-separated without a trailing LF';sourceRevision="local-$revision"}
$json=ConvertTo-Json -InputObject $identity -Depth 8
[IO.File]::WriteAllText((Join-Path $PreviewRoot 'customer-runtime-quality-03-source-identity.json'),$json,[System.Text.UTF8Encoding]::new($false))
Write-Output "Generated runtime-quality source identity $($identity.sourceRevision) with $($sources.Count) source files and $($runtimeAssets.Count) runtime assets."
