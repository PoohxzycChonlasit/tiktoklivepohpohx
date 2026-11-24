$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$sourcePaths = @(
  'experiments/standing-club-100-physics-entrance-04/preview/scene.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/index.html',
  'experiments/standing-club-100-physics-entrance-04/preview/capture-server.py',
  'experiments/standing-club-100-physics-entrance-04/preview/semantic-layer-and-dj-proof-08.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/semantic-layer-and-dj-proof-08.test.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/semantic-layer-and-dj-proof-08-source-identity.ps1',
  'experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-composition.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/balcony-real-deck-proof-07.mjs',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/east-lower-backwall.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/east-lower-deck.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/east-lower-front-rail.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/east-lower-building-trim.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-stage-floor.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-mixer-deck.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-console-front.svg',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-mixer-hand.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-adjust-controls.png',
  'experiments/standing-club-100-physics-entrance-04/preview/assets/semantic-layer-and-dj-proof-08/dj-audience-gesture.png',
  'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',
  'experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/sprites/npc-04-idle.png'
)
$sources = foreach ($relative in $sourcePaths) {
  $absolute = Join-Path $root ($relative -replace '/', '\')
  if (-not (Test-Path -LiteralPath $absolute -PathType Leaf)) { throw "Missing source identity file: $relative" }
  [pscustomobject]@{ id = $relative; sha256 = (Get-FileHash -LiteralPath $absolute -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$canonical = ($sources | ForEach-Object { "$($_.id) $($_.sha256)" }) -join "`n"
$sha = [System.Security.Cryptography.SHA256]::Create()
try {
  $sourceRevision = [Convert]::ToHexString($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($canonical))).ToLowerInvariant()
} finally { $sha.Dispose() }
$gitHead = (& git -C $root rev-parse HEAD).Trim()
$branch = (& git -C $root branch --show-current).Trim()
$identity = [ordered]@{
  schemaVersion = 1
  mission = '04F-SEMANTIC-LAYER-AND-DJ-PROOF-08'
  gitHead = $gitHead
  branch = $branch
  workingTree = 'dirty local snapshot; no commit'
  sourceRevision = "local-$sourceRevision"
  generatedAt = (Get-Date).ToUniversalTime().ToString('o')
  balconyAnchorOverride = @{ eastLower = @(@{ actorId = 8; x = 24; y = 19 }, @{ actorId = 12; x = 24; y = 22 }); allOtherMissionStartsPreserved = $true }
  sourceArtwork = @{ eastLowerGeneratedFrom = 'NPC and architecture are from local references; generated wall layer is candidate art, not owner-approved'; djPoseInput = 'npc-04-idle.png'; imageGeneration = 'Built-in image_gen; no external downloads' }
  sources = @($sources)
}
$jsonPath = Join-Path $PSScriptRoot 'semantic-layer-and-dj-proof-08-source-identity.json'
$identity | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $jsonPath -Encoding utf8
Write-Output "Wrote $jsonPath"
Write-Output "Source revision local-$sourceRevision"
Write-Output "Git HEAD $gitHead · branch $branch · dirty local snapshot"
