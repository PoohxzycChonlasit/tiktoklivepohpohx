$ErrorActionPreference = 'Stop'
$preview = $PSScriptRoot
$root = (Resolve-Path (Join-Path $preview '..\..\..')).Path
$relativePreview = 'experiments/standing-club-100-physics-entrance-04/preview'
$sourcePaths = @(
  "$relativePreview/scene.mjs",
  "$relativePreview/index.html",
  "$relativePreview/capture-server.py",
  "$relativePreview/east-lower-authored-art-proof-09.mjs",
  "$relativePreview/east-lower-authored-art-proof-09.test.mjs",
  "$relativePreview/east-lower-authored-art-proof-09-source-identity.ps1",
  "$relativePreview/assets/east-lower-authored-art-proof-09/asset-manifest.json",
  "$relativePreview/assets/east-lower-authored-art-proof-09/authoring-notes.md",
  "$relativePreview/assets/east-lower-authored-art-proof-09/source/east-lower-bay-concept.png",
  "$relativePreview/assets/east-lower-authored-art-proof-09/source/east-lower-wall-substrate.svg",
  "$relativePreview/assets/east-lower-authored-art-proof-09/source/east-lower-wall-no-cap.png",
  "$relativePreview/assets/east-lower-authored-art-proof-09/source/east-lower-deck-fascia.png",
  "$relativePreview/assets/east-lower-authored-art-proof-09/source/east-lower-single-rail.png",
  "$relativePreview/scene-support.mjs",
  "$relativePreview/club-space-roles.mjs",
  "$relativePreview/physics-config.mjs",
  "$relativePreview/customer-character-runtime-manifest.json",
  'public/src/world-director.mjs',
  'public/src/world-physics.mjs',
  'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',
  'experiments/full-environment-asset-rebuild-01/asset-manifest.json'
)
$customerManifestPath = Join-Path $preview 'customer-character-runtime-manifest.json'
$customerManifest = Get-Content -LiteralPath $customerManifestPath -Raw | ConvertFrom-Json
foreach ($character in $customerManifest.characters) {
  $sourcePaths += "$relativePreview/$($character.bodyFile)"
  $sourcePaths += "$relativePreview/$($character.portraitFile)"
}
$sourcePaths = @($sourcePaths | Select-Object -Unique | Sort-Object)
$sources = foreach ($relative in $sourcePaths) {
  $absolute = Join-Path $root ($relative -replace '/', '\')
  if (-not (Test-Path -LiteralPath $absolute -PathType Leaf)) { throw "Missing source identity file: $relative" }
  [pscustomobject]@{ id = $relative; sha256 = (Get-FileHash -LiteralPath $absolute -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$canonical = ($sources | ForEach-Object { "$($_.id) $($_.sha256)" }) -join "`n"
$sha = [System.Security.Cryptography.SHA256]::Create()
try { $sourceRevision = [BitConverter]::ToString($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($canonical))).Replace('-', '').ToLowerInvariant() }
finally { $sha.Dispose() }
$gitHead = (& git -C $root rev-parse HEAD).Trim()
$branch = (& git -C $root branch --show-current).Trim()
$identity = [ordered]@{
  schemaVersion = 1
  mission = '04F-EAST-LOWER-AUTHORED-ART-PROOF-09'
  gitHead = $gitHead
  branch = $branch
  workingTree = 'dirty local snapshot; no commit'
  sourceRevision = "local-$sourceRevision"
  generatedAt = (Get-Date).ToUniversalTime().ToString('o')
  visualApproval = 'pending owner review'
  director = 'existing WorldDirector; no contract or simulation-state changes'
  anchors = @(@{ actorId = 8; x = 25; y = 19 }, @{ actorId = 12; x = 25; y = 22 })
  composition = @{ bay = 'east-lower-balcony'; transform = @{ x = 605.84; y = 341.54; scaleX = 0.25586; scaleY = 0.16611 }; layers = @('cutout/substrate','rear wall/windows','deck/fascia','fixed guests','single foreground rail') }
  artwork = @{ concept = 'Built-in image generation using the existing local approved architecture as visual input'; separatedLayers = $true; runtimeMasterFlattened = $false; approval = 'candidate artwork, not owner approved' }
  sources = @($sources)
}
$jsonPath = Join-Path $preview 'east-lower-authored-art-proof-09-source-identity.json'
$identity | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $jsonPath -Encoding utf8
Write-Output "Wrote $jsonPath"
Write-Output "Source revision local-$sourceRevision"
Write-Output "Git HEAD $gitHead · branch $branch · dirty local snapshot"
Write-Output "Hashed source and image inputs: $($sources.Count)"
