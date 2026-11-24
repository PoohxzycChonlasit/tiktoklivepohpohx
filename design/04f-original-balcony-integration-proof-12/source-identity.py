"""Create a local SHA-256 identity receipt for 04F-12 inputs and evidence."""
from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MISSION_DIR = ROOT / "design/04f-original-balcony-integration-proof-12"
OUTPUT = MISSION_DIR / "source-identity.json"

FIXED_INPUTS = [
    "experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png",
    "experiments/standing-club-real-motion-02/preview/evidence/approved-visual-master-2026-11-14.png",
    "experiments/full-environment-asset-rebuild-01/assets/empty-source.png",
    "experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png",
    "experiments/full-environment-asset-rebuild-01/asset-manifest.json",
    "experiments/full-2d-isometric-club-01/scene-geometry.mjs",
    "experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs",
    "experiments/standing-club-100-physics-entrance-04/preview/customer-character-catalog.mjs",
    "experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json",
    "experiments/standing-club-real-motion-02/preview/motion-library.mjs",
]


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def relative(path: Path) -> str:
    return path.resolve().relative_to(ROOT).as_posix()


def main() -> None:
    manifest_path = ROOT / FIXED_INPUTS[8]
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for actor_id in (8, 12):
        design = manifest["characters"][(actor_id - 1) % 12]
        for field in ("bodyFile", "portraitFile"):
            FIXED_INPUTS.append(
                f"experiments/standing-club-100-physics-entrance-04/preview/{design[field]}"
            )

    paths = {ROOT / value for value in FIXED_INPUTS}
    paths.update(
        path for path in MISSION_DIR.rglob("*")
        if path.is_file() and path != OUTPUT
    )
    missing = sorted(relative(path) for path in paths if not path.is_file())
    if missing:
        raise FileNotFoundError("Missing identity inputs: " + ", ".join(missing))

    entries = [
        {"path": relative(path), "bytes": path.stat().st_size, "sha256": sha256(path)}
        for path in sorted(paths, key=relative)
    ]
    head = subprocess.check_output(
        ["git", "rev-parse", "HEAD"], cwd=ROOT, text=True
    ).strip()
    status_lines = subprocess.check_output(
        ["git", "status", "--short"], cwd=ROOT, text=True
    ).splitlines()
    identity_payload = {"gitHead": head, "files": entries}
    identity = hashlib.sha256(
        json.dumps(identity_payload, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()
    receipt = {
        "mission": "04F-ORIGINAL-BALCONY-INTEGRATION-PROOF-12",
        "identity": f"local-04f-original-balcony-integration-proof-12-{identity}",
        "gitHead": head,
        "workingTree": "dirty",
        "gitStatusEntryCountAtCapture": len(status_lines),
        "hashAlgorithm": "SHA-256",
        "includedFiles": len(entries),
        "files": entries,
        "identityFormula": "SHA256(canonical JSON of gitHead and sorted path/size/SHA-256 entries)",
        "identityScopeNote": "CHECKPOINT.md and this generated receipt are excluded to avoid a circular hash; the dirty shared tree is retained.",
    }
    OUTPUT.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(receipt["identity"])
    print(f"HEAD {head}; {len(entries)} files; {len(status_lines)} git status entries")


if __name__ == "__main__":
    main()
