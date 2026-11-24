# Repository Cleanup Plan

**Purpose:** make safe, evidence-based cleanup decisions without deleting, bulk-moving, or renaming existing work.
**Inventory snapshot:** 2026-11-15, immediately before this documentation update. Counts below are filesystem/status counts, not estimates of product completion.

## Classification key

| Label | Meaning |
|---|---|
| `KEEP_ACTIVE` | Imported by the current app, its tests, or the current integrated preview |
| `KEEP_REFERENCE` | Historical source/evidence worth retaining; not current runtime authority |
| `FIX` | Current path or document is misleading or blocks the next gate |
| `REPLACE_SELECTIVELY` | The specific legacy presentation may be replaced after a passing migration; retain its source until then |
| `ARCHIVE_CANDIDATE` | No current runtime import found; preserve in place until a separate reviewed archive task |
| `GENERATED` | Reproducible browser captures, mock traces, previews, or rendered art; useful as evidence, not source authority |
| `LOCAL_PRIVATE` | Local handoff/tool/source material that must not be uploaded in this mission |
| `UNKNOWN` | Dependency, rights, or source status is not established |

## Git and filesystem snapshot

The recovery branch is HEAD at `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, one commit ahead of `main`; the remote recovery branch matched. Before this documentation update, the full-file Git status contained **637 tracked**, **823 untracked**, and **7,260 ignored** files. The untracked files were 105 under `design/`, 520 under `evidence/`, and 198 under `experiments/`. The ignored count comprises `_handoff/` (7,227), `.agents/` (23), and ten individually ignored local bundles/notes. There were no modified tracked files at that point.

Across 8,720 files outside `.git` (about 2.47 GB), a read-only SHA-256 scan found **533 byte-identical file groups**. This is an inventory signal, not authorization to remove or merge files. Examples:

- `public.rar` is byte-identical to `_handoff/ref-2026-11-13/.../source_export/public.rar` (12.9 MB).
- Several `public/assets/` PNGs exactly match copies in the extracted 2026-11-13 handoff export/reference tree.
- `evidence/live-overlay-polish-01/page@e47b54507087fcc58c212f45cf63ac6a.webm` matches `playback.webm` byte-for-byte.
- The `design/reference/no-chill-club-v2-character-sheet.png` is duplicated inside the historical handoff.
- Many evidence snapshots, animation frames and repeated atlas cells are identical by design or capture. Preserve their context and names until dependency and review roles are known.

The root repository has no `package.json`, lockfile, `requirements.txt`, or build script. The current app uses browser ES modules and browser APIs; the loopback server uses Python's standard library. Node tests use Node's built-in test/assert modules. The optional image/asset scripts are experiment-specific and do not form a required runtime dependency. Git LFS is installed on the machine, but this repo has no `.gitattributes` rules and no tracked LFS objects. The largest file in the recovery checkpoint is a 6.25 MB motion-trace JSON; no file in that checkpoint exceeds GitHub's ordinary per-file limit.

## Folder inventory and source of truth

| Path | Snapshot | Classification | Dependency/evidence and disposition |
|---|---:|---|---|
| `public/` | 86 files / 13.2 MB | `KEEP_ACTIVE`, `FIX`, `REPLACE_SELECTIVELY` | Operator console, Studio, overlay, shared source, current legacy art. `console-app.mjs` creates the app's Director; stage renderer consumes its projection. Keep paths until the Gate 1 replacement passes. |
| `server/` | 1 file / 8.9 KB | `KEEP_ACTIVE` | `loopback_server.py` provides the local static host and snapshot bridge. Default root is `public/`; `--directory .` serves the repository root. |
| `tests/` | 13 files / 112.6 KB | `KEEP_ACTIVE` | Root suite imports Director, transport, art helpers, and the three current 2D experiment roots. Run with `node --test`. |
| `experiments/full-environment-asset-rebuild-01/` | 61 files / 62.2 MB | `KEEP_ACTIVE`, `FIX`, `GENERATED` | Current best integrated local scene. `scene.mjs` imports the shared Director and mocks, plus the two directories below. Rewrite its stale README; do not move the experiment yet. |
| `experiments/full-2d-isometric-club-01/` | 184 files / 37.4 MB | `KEEP_ACTIVE`, `KEEP_REFERENCE`, `GENERATED` | Direct imports supply `avatar-renderer.mjs` and `scene-geometry.mjs` to the living-club preview; tests also import geometry. Keep as an active dependency until those paths are deliberately replaced. |
| `experiments/asset-registration-02/` | 36 files / 32.7 MB | `KEEP_ACTIVE`, `KEEP_REFERENCE`, `GENERATED` | Living scene fetches its manifest and bar/sofa PNG layers. Keep anchors, masks, tests and capture provenance. The README correctly says the art is not production-approved. |
| `experiments/asset-decomposition-01/` | 70 files / 19.4 MB | `KEEP_REFERENCE`, `ARCHIVE_CANDIDATE`, `GENERATED` | Older fixture-only decomposition; its README says it does not call the Director or provide calibrated runtime collision. No current app/preview import found. Retain in place; no deletion/move. |
| `experiments/code-first-visual-rebuild-01/` | 112 files / 16.0 MB | `KEEP_REFERENCE`, `ARCHIVE_CANDIDATE`, `GENERATED` | Owner review says REVISE; not imported by the current app. Keep screenshots/measurements as a rejected-method record. |
| `experiments/procedural-club-poc-01/` | 16 files / 1.6 MB | `KEEP_REFERENCE`, `ARCHIVE_CANDIDATE` | Owner review says projection sandbox only; WebGL/3D conflicts with the product lock. No current app import found. Never adopt as product renderer; preserve historical review. |
| `design/` | 242 files / 115.9 MB; 105 untracked | `KEEP_REFERENCE`, `GENERATED`, `ARCHIVE_CANDIDATE` | Contains older Orange Buddy/blob, Rive, sprite, source-atlas and iso-pipeline work. Historical sources may be useful, but do not treat them as current art authority or move them in bulk. |
| `evidence/` | 634 files / 410.8 MB; 520 untracked | `KEEP_REFERENCE`, `GENERATED` | Multiple missions, captures, GIF/WebM replays and traces. Some repeat exact bytes; keep the original evidence directories and context. Do not upload raw account/profile material. |
| `_handoff/` | 7,227 files / 1.61 GB | `LOCAL_PRIVATE`, `ARCHIVE_CANDIDATE` | Ignored by `.gitignore`. Contains a private-context handoff, duplicate exports, third-party materials and a bundled Blender distribution; no runtime import found. Keep local and never bulk-sync. |
| `.agents/` | 23 files / 1.08 MB | `LOCAL_PRIVATE`, `ARCHIVE_CANDIDATE` | Ignored local skill/tool snapshot; no runtime import. Tool provenance/license is not sufficient to include it as product source. |
| Root 2026-11-13 ZIPs, `public.rar`, selected evidence RARs, `docs/tooling.md` | 10 ignored items | `LOCAL_PRIVATE`, `GENERATED`, `KEEP_REFERENCE` | Narrow ignore patterns keep these local. Bundles are historical/duplicate; the local tooling note contains machine-specific absolute paths. Do not delete. |
| `docs/M5_CODEX_MISSION.txt`, `docs/VISUAL_LOCK.md`, old `README.md` content, old checkpoint sections | Historical | `KEEP_REFERENCE` | Superseded by the current owner design lock and canonical docs below; preserve their decisions as history, not as current instructions. |

## Untracked material classification

The 823 untracked files are grouped by location; they are preserved as-is. No untracked source is needed to be deleted to make the next integration mission ready.

| Location and count | Content class | Handling |
|---|---|---|
| `design/` — 105 files across `characters/orange-buddy`, `characters/v2-blob-master`, `iso-corner`, `iso-pipeline`, `party-v2`, `reference/approved-live-concept.png`, `reference/no-chill-club-v2-character-sheet.png`, `reference/orange-buddy`, and `rive` | Editable art, atlases, historical concept references and generated design work | `KEEP_REFERENCE` / `GENERATED`; do not represent the old Orange Buddy, blob or 11/10 reference as current authority. The current approved pack is external. |
| `evidence/` — 520 files across mission-specific directories including `live-output-readiness-m3`, `live-overlay-polish-01`, `iso-*`, `social-*`, `sofa-*`, `party-*`, `rive-02`, `vector-*`, and `v2-fidelity-01` | Browser screenshots, clips, traces, test receipts and review artifacts | `KEEP_REFERENCE` / `GENERATED`; retain mission-directory provenance. Review for private profile/account content before any later sync. |
| `experiments/asset-decomposition-01/` — part of 198 files across three roots | Fixture-only asset decomposition | `KEEP_REFERENCE` / `ARCHIVE_CANDIDATE`; no current import found, but leave in place until a separate reviewed archive batch. |
| `experiments/code-first-visual-rebuild-01/` — part of the same 198 files | Rejected visual implementation and owner-review evidence | `KEEP_REFERENCE` / `ARCHIVE_CANDIDATE`; retain the rejection evidence. |
| `experiments/procedural-club-poc-01/` — part of the same 198 files | WebGL/procedural 3D projection proof | `KEEP_REFERENCE` / `ARCHIVE_CANDIDATE`; conflicts with the current 2D lock and must not be adopted as the renderer. |

The remaining untracked working-tree paths are the new canonical documentation for this consolidation. The 7,260 ignored files are separate: 7,227 local handoff files, 23 local tooling/agent files, and ten narrowly ignored bundles or local notes. Untracked and ignored counts are a snapshot, not cleanup targets.

## Dependency evidence — paths that must not move now

```text
public/console/index.html ──> public/src/console-app.mjs
  ├─> public/src/world-director.mjs
  ├─> public/src/mock-event-source.mjs / tikfinity-adapter.mjs
  └─> public/src/loopback-client.mjs ─> server/loopback_server.py

public/studio/index.html ──> console-app.mjs + iframe public/overlay/
public/overlay/index.html ──> public/src/stage-renderer.mjs
  ├─> club-stage.mjs / party-crowd.mjs / party-dancer.mjs
  ├─> world-director.mjs projection + loopback subscriber
  └─> snapshot-apply.mjs / audio routing

experiments/full-environment-asset-rebuild-01/scene.mjs
  ├─> public/src/world-director.mjs + mock-event-source.mjs
  ├─> full-2d-isometric-club-01/avatar-renderer.mjs + scene-geometry.mjs
  ├─> full-environment-asset-rebuild-01/autonomy-config.mjs + manifests/NPC art
  └─> asset-registration-02/manifest + bar/sofa layers
```

The browser preview loads JSON and images by relative `fetch()`/`Image.src`, not only JavaScript imports. A migration must update both classes of path. `tests/director-autonomy.test.mjs`, `director-sofa.test.mjs`, and `asset-registration-02/registration.test.mjs` also import the experiment modules directly.

## Large assets and duplicate-bundle handling

| Local item | Size / risk | Safe handling |
|---|---|---|
| `_handoff/.../blender-5.3.0-windows-x64.zip` | 425.3 MB; third-party tool distribution | Keep ignored/local; never add to app assets or Git history |
| Expanded handoff Blender folder | About 1.36 GB including binaries/debug symbols | Keep local only; no move/delete in this mission |
| `NO_CHILL_CLUB_MASTER_AGENT_HANDOFF_2026-11-13.zip` | 128.8 MB; duplicates extracted handoff package | Ignored; retain local for reference |
| `evidence/rive-02/playback.png` | 27.6 MB; generated preview | Keep as reference; only downsample/copy under a separate evidence task |
| `public.rar` | 12.9 MB; exact duplicate of a handoff copy | Ignored; retain one local source without unpack/rewrite |
| `no-chill-club-visual-lock-v1.zip` | 2.4 MB; tracked historical visual lock | Keep in history; mark superseded, do not present as current design authority |

The recovery checkpoint included a curated subset of public source/assets and three connected 2D previews. This mission does not change that checkpoint, stage, or push. The untracked and ignored material inventoried at intake remains at its original paths. This consolidation adds canonical documentation only; no existing files were moved or deleted.

## Archive candidates and migration batches

**Do not move files during this documentation task.** Future batches must be separately authorized and pass the stated gates.

1. **Batch 0 — documentation only (this mission).** Establish this baseline, cleanup plan, roadmap, short README and current checkpoint. No source/asset movement. Validate links and rerun existing tests.
2. **Batch 1 — public 2D integration.** Keep every existing path. Wire the public renderer to the current living-club data/assets and the existing console-owned Director projection. Update active docs/tests before considering any new directory layout. Stop if this would create a second Director or shadow actor state.
3. **Batch 2 — asset consolidation, copy-only.** Produce a reference/hash/path manifest. For each duplicate, confirm pixel bounds, relative paths, scene registration, license/provenance, and screenshot parity. Copy a selected canonical asset into the destination first; update one consumer; run asset checks and browser replay. Keep original until owner visual review and all imports/tests pass.
4. **Batch 3 — reference archive organization.** Only after `rg`/HTML fetch checks and test dependency scans find no consumers, prepare a move manifest for the three archive candidates (`asset-decomposition-01`, `code-first-visual-rebuild-01`, `procedural-club-poc-01`). Preserve each review and evidence directory intact. Do not place local/private `_handoff` material in a repository archive.
5. **Batch 4 — local large-file housekeeping.** Separate task only. Hash the exact bundle, record the keep-path and local owner approval, then perform any reversible archive operation outside the active Git tree. No deletion is authorized here.

### Proposed steady-state layout

```text
README.md
CHECKPOINT.md
docs/                 canonical baseline, cleanup plan, roadmap, history
public/               deployed/local web root: console, studio, overlay, source, runtime art
server/               loopback-only local host/snapshot bridge
tests/                root contract/regression suite
experiments/           active previews and explicitly labeled historical prototypes
design/                editable/source design history and reference studies
evidence/              dated captures, traces, reviews and test receipts
```

This layout mostly matches current paths. Do not create a parallel `src/` or `assets/` tree while the web app imports from `public/` and the living preview imports from the three experiment directories.

### Cleanup constraints

- Must not move/rename `public/src/world-director.mjs`, any active event/loopback module, the current `public/{console,studio,overlay}` entry points, imported runtime assets, root tests, or the three experiment roots used by `scene.mjs`.
- Must not overwrite or relocate the owner master pack. It stays outside this repository.
- Must not upload `_handoff`, `.agents`, `docs/tooling.md`, raw profile data, or the ignored bundles.
- Keep all untracked design/evidence/prototype folders local and visible. Do not use blanket `git add`, forced adds, or cleanup tools that prune ignored/untracked paths.
