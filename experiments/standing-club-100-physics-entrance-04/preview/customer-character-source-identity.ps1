param([string]$PreviewRoot = (Split-Path -Parent $MyInvocation.MyCommand.Path))
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PreviewRoot '..\..\..')).Path
$identityPath=Join-Path $PreviewRoot 'club-space-source-identity.json'
$previous=Get-Content -Raw $identityPath|ConvertFrom-Json
$newSources=@(
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-manifest.json',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-catalog.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-evidence.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-assets.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-static-sheets.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-source-identity.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/customer-character-assets.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/png-rgba.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/index.html',
  'experiments/standing-club-100-physics-entrance-04/preview/scene.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/party-life-controller.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/party-life-controls.mjs',
  'experiments/standing-club-real-motion-02/preview/motion-library.mjs'
)
$runtimeAdditions=@('experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json')
foreach($character in (Get-Content -Raw (Join-Path $PreviewRoot 'customer-character-manifest.json')|ConvertFrom-Json).characters){
  $prefix='experiments/standing-club-100-physics-entrance-04/preview/'
  $runtimeAdditions+= @("$prefix$($character.sourceFile)","$prefix$($character.bodyFile)","$prefix$($character.portraitFile)")
}
function Hash-Entries($paths){
  $items=@();foreach($id in $paths){
    $full=Join-Path $repoRoot ($id -replace '/', '\')
    if(-not(Test-Path -LiteralPath $full -PathType Leaf)){throw "Source identity path is missing: $id"}
    $items+= [pscustomobject]@{id=$id;sha256=(Get-FileHash -LiteralPath $full -Algorithm SHA256).Hash.ToLowerInvariant()}
  };return @($items|Sort-Object -Property id -Unique)
}
$sources=Hash-Entries (@($previous.sources.id)+$newSources)
$runtimeAssets=Hash-Entries (@($previous.runtimeAssets.id)+$runtimeAdditions)
$all=@($sources)+@($runtimeAssets);$ids=[string[]]@($all.id);[Array]::Sort($ids,[StringComparer]::Ordinal)
$byId=@{};foreach($entry in $all){$byId[$entry.id]=$entry.sha256}
$lines=@($ids|ForEach-Object {"$_`0$($byId[$_])"})
$identityText=[string]::Join("`n",$lines)
$sha=[System.Security.Cryptography.SHA256]::Create();$revision=[Convert]::ToHexString($sha.ComputeHash([System.Text.UTF8Encoding]::new($false).GetBytes($identityText))).ToLowerInvariant();$sha.Dispose()
$head=(git -C $repoRoot rev-parse HEAD).Trim();$branch=(git -C $repoRoot branch --show-current).Trim()
$identity=[ordered]@{schemaVersion=1;gitHead=$head;branch=$branch;workingTree='dirty local snapshot; no commit';mission='04F-CUSTOMER-CHARACTER-REDESIGN-02';generatedAt=[DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ss.fffZ');sources=$sources;runtimeAssets=$runtimeAssets;revisionFormula='SHA-256 of ordinally sorted UTF-8 id\0sha256 lines across sources and runtimeAssets, LF-separated without a trailing LF';sourceRevision="local-$revision"}
$json=ConvertTo-Json -InputObject $identity -Depth 8
[IO.File]::WriteAllText((Join-Path $PreviewRoot 'customer-redesign-02-source-identity.json'),$json,[System.Text.UTF8Encoding]::new($false))
$control=[ordered]@{}
foreach($key in $identity.Keys){$control[$key]=if($key -eq 'mission'){'04F-CUSTOMER-REDESIGN-02-PERFORMANCE-CONTROL'}else{$identity[$key]}}
$controlJson=ConvertTo-Json -InputObject $control -Depth 8
[IO.File]::WriteAllText((Join-Path $PreviewRoot 'customer-redesign-02-control-source-identity.json'),$controlJson,[System.Text.UTF8Encoding]::new($false))
Write-Output "Generated customer redesign source identity $($identity.sourceRevision) with $($sources.Count) source files and $($runtimeAssets.Count) runtime assets."
