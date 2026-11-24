# FULL-2D-ISOMETRIC-CLUB-01

Status: **IMPLEMENTED / TESTED / OWNER-REVIEW / BLOCKED INPUT**. This is a local isolated mock preview and implementation evidence, not product acceptance.

## Authority and boundaries

- Source checkpoint: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`. Work remains uncommitted; unrelated dirty paths were preserved.
- The named `NO_CHILL_CLUB_RECOVERY_MASTER_2026-11-15.zip` was not present in the searched local paths. I inspected the available extracted November 14 approved reference pack, its five visual masters, primary scene/event/gameplay/architecture specs, and the current source. The missing November 15 archive remains an input blocker; this preview does not claim its full instructions were verified.
- The existing approved environment, separated bar/sofa artwork, five approved Director NPC designs, `WorldDirector`, `MockEventSource`, normalizer and autonomy config are reused. There is one Director, one renderer and one scene-time advancement. No Studio, real LIVE adapter or external service is used.
- The only shared behavior change is a bounded BAR-route recovery for dynamic collisions from fractional grid edges. The route helper now tries each current-edge endpoint independently; the Director records failed BAR waypoints while replanning. A versioned module URL forces the isolated page to load that current Director module.
- The new viewer body atlas is RGBA with Idle, Walk, Bar and Dance cells and foot/head anchors. The circular local portrait is drawn as the viewer's head. The five floor NPCs are real Director actors; static balcony figures remain artwork.

## Run locally

From the repository root:

```powershell
python experiments/full-2d-isometric-club-01/preview/capture-server.py
```

Open `http://127.0.0.1:8791/experiments/full-2d-isometric-club-01/preview/` and select **Replay JOIN → BAR → RESUME**. The loopback-only server serves the checkout and accepts only four named evidence files (PNG, WebM and JSON), capped at 24 MiB per file. It is not part of gameplay or the event gateway. Capture links remain available in the page.

The preview's event path is `MockEventSource → existing normalizer → WorldDirector.ingest → Director-owned viewer/NPC position and action → canvas projections`. The browser replay produced one stable viewer identity, 98 distinct sampled world coordinates, `requested → navigating → interacting → resumed`, destination `(12,3)`, bar release, five autonomous NPCs and 45 zero-viewer samples. Runtime error/unhandled-rejection diagnostics were empty.

## Verification

- `node --test` — **93 passed, 0 failed, 0 skipped**.
- Browser replay — completed in the local preview; status showed actor 0 resumed at `(12,3)`, bar free, identity match 1 and portrait attached.
- Final browser frame intervals — p50 **16.7 ms**, p95 **16.8 ms**, p99 **16.9 ms**, 1,200 samples.
- Actual canvas PNG sizes — 360×640 (**577,423 bytes**) and 1080×1920 (**4,406,549 bytes**).
- Recorded canvas replay — WebM (**7,156,999 bytes**); its 15-second MediaRecorder timer spans the JOIN-to-BAR interaction and completion.
- Final trace — 1,200 frame interval samples, 368 movement samples, 42 transitions, one viewer identity, zero viewer runtime diagnostics.
- Gift Solo/Party/Chaos use existing Director gift mappings. Existing Gift captures remain under `evidence/gift-show-*.png`.

## Evidence and remaining gaps

- `evidence/no-chill-club-runtime-360x640.png`
- `evidence/no-chill-club-runtime-1080x1920.png`
- `evidence/full-2d-isometric-club-01-final-viewer-bar.webm`
- `evidence/full-2d-isometric-club-01-final-motion-trace.json`
- `evidence/full-2d-isometric-club-01-master-runtime-comparison.png`
- `evidence/gift-show-360x640.png` and `evidence/gift-show-1080x1920.png`

The comparison shows the runtime preserves the approved neon palette, stage, balconies, bar, lounge, floor and entrance, while the simulated floor has only five actors versus the much denser approved crowd. The runtime's 2D art and actor scale still differ from the master. No decorative silhouettes are counted as NPCs. This visual density/style gap requires owner review; it has not been hidden by crowd copies or visibility tricks. The missing November 15 archive is a separate unresolved source-input blocker.

`comparison.html` rebuilds the side-by-side image using the unchanged approved master copy and the final 1080×1920 capture. The comparison is evidence only. No owner visual acceptance is claimed.
