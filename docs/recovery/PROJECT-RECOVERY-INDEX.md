# NO CHILL CLUB — Recovery Index

**Snapshot:** `NCC-FREEZE-GITHUB-RECOVERY-03` · 2026-11-24
**Purpose:** preserve the current reviewable project state; this is not a product acceptance report.
**Pre-snapshot local HEAD:** `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`.
**Recovery branch:** `codex/ncc-complete-recovery-03` (created from that local HEAD; `main` was not changed).

## Repository map

```text
CHECKPOINT.md                         cumulative mission/evidence history
README.md                             local setup and entrypoints
public/                               public console, overlay, source, assets
server/                               loopback-only local server and snapshot bridge
tests/                                root Node regression tests
design/                               visual references, concepts and art experiments
docs/                                 architecture, contracts, reviews and recovery notes
evidence/                             project-level visual and test evidence
experiments/                          isolated prototypes, previews, assets and mission evidence
  full-environment-asset-rebuild-01/  earlier integrated 2D mock prototype
  full-2d-isometric-club-01/          2D scene and asset experiment
  standing-club-100-physics-entrance-04/
    preview/                          current 100-actor mock preview and local modules
      assets/                         preview-specific artwork
      evidence/                       large historical capture archive; selectively mirrored
```

## Runtime entrypoints and ownership

| Entry | Role | State captured here |
|---|---|---|
| [`public/console/index.html`](../../public/console/index.html) → [`public/src/console-app.mjs`](../../public/src/console-app.mjs) | Public local owner console; constructs the public-path `WorldDirector`, mock source, audio and publisher | Older social-lounge presentation; not the current 100-actor club view |
| [`public/studio/index.html`](../../public/studio/index.html) | Legacy test Studio embedding the public overlay | Still uses the older lounge presentation |
| [`public/overlay/index.html`](../../public/overlay/index.html) → [`public/src/stage-renderer.mjs`](../../public/src/stage-renderer.mjs) | Read-only portrait feed and snapshot subscriber | Separate public renderer |
| [`server/loopback_server.py`](../../server/loopback_server.py) | Local static server and loopback snapshot bridge | Binds loopback; no remote service |
| [`experiments/standing-club-100-physics-entrance-04/preview/index.html`](../../experiments/standing-club-100-physics-entrance-04/preview/index.html) → [`scene.mjs`](../../experiments/standing-club-100-physics-entrance-04/preview/scene.mjs) | Latest isolated owner-facing 100-actor mock preview; default is audio-off | Separate page-owned `WorldDirector` instance imported from the same `public/src/world-director.mjs` class; this is not integrated into the public Studio |

The public-path Director is [`public/src/world-director.mjs`](../../public/src/world-director.mjs). Event normalization, mock input and the optional local adapter are in `public/src/event-normalizer.mjs`, `public/src/mock-event-source.mjs` and `public/src/tikfinity-adapter.mjs`. The public overlay consumes projections; it does not own simulation state. `public/src/audio-director.mjs` owns the older console audio path. The isolated preview's opt-in audio/session and canvas recording helpers are under `experiments/standing-club-100-physics-entrance-04/preview/`.

The runtime path is the checked-in preview source, not a currently running server: ports `4173`, `8789`, `8792`, `8793` and `8799` were not listening at freeze verification. Setup commands are in `README.md`; the preview was not launched for this recovery task.

## Assets, specifications and tests

- Public assets: `public/assets/{club,iso,iso-club,iso-painted}/` and their manifests.
- Isolated scene/character assets: `design/`, `experiments/*/assets/`, and `experiments/standing-club-100-physics-entrance-04/preview/assets/`.
- Main references: [`docs/PROJECT_BASELINE.md`](../PROJECT_BASELINE.md), [`docs/VISUAL_LOCK.md`](../VISUAL_LOCK.md), [`docs/LIVE_MVP_ROADMAP.md`](../LIVE_MVP_ROADMAP.md), [`docs/06G_MULTIVIEWER_CONTRACT_DESIGN.md`](../06G_MULTIVIEWER_CONTRACT_DESIGN.md), and [`docs/07A_100_ACTOR_CAPACITY_BLUEPRINT.md`](../07A_100_ACTOR_CAPACITY_BLUEPRINT.md).
- The in-progress product review is preserved at [`docs/product-review/ncc-product-review-01/`](../product-review/ncc-product-review-01/); its conclusions remain draft/review material and do not constitute owner approval.
- Root test command: `node --test`; root tests are in `tests/`. The isolated preview also contains scenario-specific `.test.mjs` files. No root `package.json` or build pipeline exists; the recorded local requirements are Node.js and Python 3.
- The cumulative mission record is [`CHECKPOINT.md`](../../CHECKPOINT.md). The latest recorded 07M result is 31 focused tests and 256 full Node tests passing; this recovery task did not rerun them.

## Unfinished work and known limits at freeze

- Product review and owner visual acceptance are still pending. No runtime or artwork was changed for this recovery.
- The living-club preview is not the public Studio/overlay product path. That integration remains unfinished.
- The original flattened building artwork still contains balcony imagery. The recorded removal attempt was blocked; no clean removal or new balcony approval is claimed.
- Latest 07M record: Gift lifecycle reconciliation passed its bounded browser case; browser diagnostics remain `REVISE` for favicon 404s. Audio quality and visual acceptance remain owner-pending; performance and real LIVE are `NOT ASSESSED`.
- Older missions and experiments include rejected, superseded and diagnostic candidates. They are retained as history and are not runtime approval.
- The approved master archive was supplied outside the repository. Approved reference images copied into the product-review folder are included; the external archive itself was not copied or modified.

## Snapshot exclusions and recovery

The complete historical capture tree under `experiments/standing-club-100-physics-entrance-04/preview/evidence/` is about 9.2 GiB. It contains repeated PNG, WebM, trace and packaged evidence, including files beyond GitHub's per-file limit. The current 07M source-pinned report, screenshots, traces and WebM are included in the recovery snapshot; the rest remain in the local working tree. Exact per-file path, byte size, SHA-256, reason, runtime requirement and local recovery location are listed in [`EXCLUDED-EXPERIMENT-EVIDENCE.tsv`](EXCLUDED-EXPERIMENT-EVIDENCE.tsv).

The staged working files are about 1.01 GiB before pack compression; no staged file reaches 100 MiB. This leaves the one-push snapshot below GitHub's documented 2 GiB push ceiling without adding Git LFS or rewriting history.

Local agent/tool handoffs, ignored archive exports, Python caches and ignored tooling notes remain local per `.gitignore` and the privacy boundary. Their exact local-only metadata is in `_handoff/ncc-freeze-github-recovery-03/LOCAL-ONLY-SAFETY-METADATA.tsv` on the source workstation only; that manifest is deliberately not part of the GitHub snapshot because it enumerates private handoff paths. These files are not required to run the project. No excluded files were deleted.

## Freeze status

Implementation stopped at this preserved source state. Only the recovery index, exclusion inventory, and checkpoint freeze record are added for this mission. No runtime, test, asset, event-contract or simulation source was modified; no test result is newly asserted here. `main` and prior branches are preserved, and no PR, merge, deployment or LIVE connection is part of this snapshot.
