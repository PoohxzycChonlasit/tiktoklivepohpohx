param()

$mission = '04F-RIGHT-WING-ART-CONTINUITY-PROOF'
$missionDir = $PSScriptRoot
$repoRoot = (Resolve-Path (Join-Path $missionDir '..\..')).Path
$preview = 'experiments/standing-club-100-physics-entrance-04/preview'
$design = 'design/04f-right-wing-art-continuity-proof'
$previous = 'design/04f-10b-in-context-balcony-design'

$relativePaths = @(
    "$design/README.md",
    "$design/layer-inventory.md",
    "$design/calibration.json",
    "$design/mockup.html",
    "$design/right-wing-design.mjs",
    "$design/source-identity.ps1",
    "$design/assets/right-wing-boundary.svg",
    "$design/assets/right-wing-architecture-generated-rgb-942x1670.png",
    'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',
    'experiments/full-environment-asset-rebuild-01/assets/vegetation-layer.png',
    "$preview/customer-character-runtime-manifest.json",
    "$preview/scene-support.mjs",
    "$preview/club-space-roles.mjs",
    "$preview/customer-character-catalog.mjs",
    'experiments/standing-club-real-motion-02/preview/motion-library.mjs',
    "$preview/assets/customer-redesign-02/runtime/08-fantasy-fairy-body.png",
    "$preview/assets/customer-redesign-02/runtime/08-fantasy-fairy-portrait.png",
    "$preview/assets/customer-redesign-02/runtime/12-modern-clubwear-body.png",
    "$preview/assets/customer-redesign-02/runtime/12-modern-clubwear-portrait.png",
    "$preview/evidence/ncc-04f-east-lower-authored-art-proof-09-100-before-1080x1920.png",
    "$preview/evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png"
)

$relativePaths += Get-ChildItem -LiteralPath (Join-Path $missionDir 'inputs') -File |
    ForEach-Object { $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/') }
$relativePaths += Get-ChildItem -LiteralPath (Join-Path $missionDir 'evidence') -File |
    ForEach-Object { $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/') }
$relativePaths += Get-ChildItem -LiteralPath (Join-Path $repoRoot $previous) -Recurse -File |
    ForEach-Object { $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/') }

$files = foreach ($relativePath in ($relativePaths | Sort-Object -Unique)) {
    $absolutePath = Join-Path $repoRoot $relativePath.Replace('/', '\')
    if (-not (Test-Path -LiteralPath $absolutePath -PathType Leaf)) {
        throw "Missing source identity input: $relativePath"
    }
    $digest = Get-FileHash -LiteralPath $absolutePath -Algorithm SHA256
    [ordered]@{ path = $relativePath; sha256 = $digest.Hash.ToLowerInvariant() }
}

$identityText = ($files | ForEach-Object { "$($_.path)|$($_.sha256)" }) -join "`n"
$sha = [System.Security.Cryptography.SHA256]::Create()
try {
    $identityHash = [BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($identityText))).Replace('-', '').ToLowerInvariant()
} finally {
    $sha.Dispose()
}
$gitHead = (& git -C $repoRoot rev-parse HEAD).Trim()
$manifest = [ordered]@{
    mission = $mission
    designSnapshotId = "local-04f-right-wing-$identityHash"
    gitHead = $gitHead
    sourceMode = 'dirty local design snapshot; static proposal only'
    runtimeIntegration = 'none'
    identityFormula = 'SHA-256 of sorted UTF-8 lines path|fileSha256, joined with LF'
    files = @($files)
}
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $missionDir 'source-identity.json') -Encoding utf8
Write-Output $manifest.designSnapshotId
