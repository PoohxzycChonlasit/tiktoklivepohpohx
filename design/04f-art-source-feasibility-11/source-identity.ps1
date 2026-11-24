$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$designRoot = (Resolve-Path $PSScriptRoot).Path
$manifestPath = Join-Path $repoRoot 'experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json'
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$relativePaths = [System.Collections.Generic.List[string]]::new()

Get-ChildItem -LiteralPath $designRoot -File -Recurse | ForEach-Object {
    $relative = [System.IO.Path]::GetRelativePath($repoRoot, $_.FullName).Replace('\', '/')
    if ($relative -ne 'design/04f-art-source-feasibility-11/source-identity.json') {
        $relativePaths.Add($relative)
    }
}

$dependencies = @(
    'experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png',
    'experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs',
    'experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.mjs',
    'experiments/standing-club-100-physics-entrance-04/preview/customer-character-catalog.mjs',
    'experiments/standing-club-real-motion-02/preview/motion-library.mjs',
    'experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json',
    'experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-east-lower-authored-art-proof-09-100-before-1080x1920.png',
    'experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png',
    'design/04f-10b-in-context-balcony-design/assets/east-lower/00-bay-replacement-substrate.svg',
    'design/04f-10b-in-context-balcony-design/assets/east-lower/01-rear-wall-windows.svg',
    'design/04f-10b-in-context-balcony-design/assets/east-lower/02-deck-plane.svg',
    'design/04f-10b-in-context-balcony-design/assets/east-lower/03-structural-fascia.svg',
    'design/04f-10b-in-context-balcony-design/assets/east-lower/04-single-front-railing.svg'
)
foreach ($path in $dependencies) { $relativePaths.Add($path) }
$ownerInputs = @(
    [pscustomobject]@{ path = 'owner-inputs/ncc-04f-right-wing-proposed-360x640.png'; fullPath = 'C:\Users\POOHXYZ\Downloads\ncc-04f-right-wing-proposed-360x640.png' },
    [pscustomobject]@{ path = 'owner-inputs/ncc-04f-right-wing-actor8-clearance-comparison.png'; fullPath = 'C:\Users\POOHXYZ\Downloads\ncc-04f-right-wing-actor8-clearance-comparison.png' },
    [pscustomobject]@{ path = 'owner-inputs/ncc-04f-right-wing-same-view-wing-comparison.png'; fullPath = 'C:\Users\POOHXYZ\Downloads\ncc-04f-right-wing-same-view-wing-comparison.png' }
)

foreach ($actorId in @(8, 12)) {
    $index = (($actorId - 1) % 12)
    $character = $manifest.characters[$index]
    foreach ($assetField in @('bodyFile', 'portraitFile')) {
        $relativePaths.Add("experiments/standing-club-100-physics-entrance-04/preview/$($character.$assetField)")
    }
}

$entries = foreach ($relative in ($relativePaths | Sort-Object -Unique)) {
    $path = Join-Path $repoRoot $relative
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing source dependency: $relative" }
    [pscustomobject]@{ path = $relative; sha256 = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$ownerEntries = foreach ($input in $ownerInputs) {
    if (-not (Test-Path -LiteralPath $input.fullPath -PathType Leaf)) { throw "Missing owner reference input: $($input.path)" }
    [pscustomobject]@{ path = $input.path; sha256 = (Get-FileHash -LiteralPath $input.fullPath -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$allEntries = @($entries) + @($ownerEntries)
$allEntries = @($allEntries | Sort-Object path)
$head = (& git -C $repoRoot rev-parse HEAD).Trim()
$identityInput = @($head) + @($allEntries | ForEach-Object { "$($_.path) $($_.sha256)" })
$bytes = [System.Text.Encoding]::UTF8.GetBytes(($identityInput -join "`n"))
$sha = [System.Security.Cryptography.SHA256]::HashData($bytes)
$identity = 'local-04f-art-source-feasibility-11-' + [Convert]::ToHexString($sha).ToLowerInvariant()
$result = [pscustomobject]@{
    mission = '04F-ART-SOURCE-FEASIBILITY-11'
    sourceIdentity = $identity
    gitHead = $head
    workingTree = 'dirty; existing unrelated local work preserved; no Git writes'
    generatedAt = [DateTimeOffset]::UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", [System.Globalization.CultureInfo]::InvariantCulture)
    sourceFiles = @($allEntries)
}
$output = Join-Path $designRoot 'source-identity.json'
$result | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $output -Encoding utf8
Write-Output $identity
