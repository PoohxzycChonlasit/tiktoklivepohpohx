param([string]$PreviewRoot = (Split-Path -Parent $MyInvocation.MyCommand.Path))
$ErrorActionPreference='Stop'
$repoRoot=(Resolve-Path (Join-Path $PreviewRoot '..\..\..')).Path
$previous=Get-Content -Raw (Join-Path $PreviewRoot 'balcony-stationary-visual-fix-04-source-identity.json')|ConvertFrom-Json
$newSources=@(
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-composition.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-architecture-and-placement-05.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-architecture-and-placement-05-source-identity.ps1'
)
function Hash-Entries($paths){
  $items=@();foreach($id in $paths){
    $full=Join-Path $repoRoot ($id -replace '/', '\')
    if(-not(Test-Path -LiteralPath $full -PathType Leaf)){throw "Source identity path is missing: $id"}
    $items+=[pscustomobject]@{id=$id;sha256=(Get-FileHash -LiteralPath $full -Algorithm SHA256).Hash.ToLowerInvariant()}
  };return @($items|Sort-Object -Property id -Unique)
}
$sources=Hash-Entries (@($previous.sources.id)+$newSources)
$runtimeAssets=Hash-Entries @($previous.runtimeAssets.id)
$all=@($sources)+@($runtimeAssets);$ids=[string[]]@($all.id);[Array]::Sort($ids,[StringComparer]::Ordinal)
$byId=@{};foreach($entry in $all){$byId[$entry.id]=$entry.sha256}
$lines=@($ids|ForEach-Object {"$_`0$($byId[$_])"})
$identityText=[string]::Join("`n",$lines)
$sha=[System.Security.Cryptography.SHA256]::Create();$revisionBytes=$sha.ComputeHash([System.Text.UTF8Encoding]::new($false).GetBytes($identityText));$revision=([BitConverter]::ToString($revisionBytes)).Replace('-','').ToLowerInvariant();$sha.Dispose()
$head=(git -C $repoRoot rev-parse HEAD).Trim();$branch=(git -C $repoRoot branch --show-current).Trim()
$identity=[ordered]@{schemaVersion=1;gitHead=$head;branch=$branch;workingTree='dirty local snapshot; no commit';mission='04F-BALCONY-ARCHITECTURE-AND-PLACEMENT-05';generatedAt=[DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ss.fffZ',[System.Globalization.CultureInfo]::InvariantCulture);sources=$sources;runtimeAssets=$runtimeAssets;revisionFormula='SHA-256 of ordinally sorted UTF-8 id\0sha256 lines across sources and runtimeAssets, LF-separated without a trailing LF';sourceRevision="local-$revision"}
$json=ConvertTo-Json -InputObject $identity -Depth 8
[IO.File]::WriteAllText((Join-Path $PreviewRoot 'balcony-architecture-and-placement-05-source-identity.json'),$json,[System.Text.UTF8Encoding]::new($false))
Write-Output "Generated balcony architecture source identity $($identity.sourceRevision) with $($sources.Count) source files and $($runtimeAssets.Count) runtime assets."
