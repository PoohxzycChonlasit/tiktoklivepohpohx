# 01 — Current product state

## Source of truth and scope

The approved visual/product pack dated 2026-11-14 is the design baseline. The latest owner decisions supersede conflicting pack details: keep balconies as static decoration and remove sitting/sofas/stools from the active standing-only club experience. The original architecture and art language remain the visual authority. `docs/VISUAL_LOCK.md` identifies its older Blob/November 10 material as historical.

The current local code is dirty relative to Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. 07M pins the isolated preview resources under source identity `local-d4bd2ae4b5843d46618308a6ce6628f4baa0f048f846869b977a1c84bda3a297`; the 07M report says the 10 declared served-resource hashes match local bytes. The identity report documents a declared-order reproduction caveat; this review does not upgrade it to an independently reconstructed whole-repository hash.

## Two different experiences exist

1. **Public Studio/overlay:** `public/src/console-app.mjs` creates a Director for the legacy console projection. `public/src/stage-renderer.mjs` consumes that projection and maintains its own existing 9:16 canvas output. It currently constructs the older SOCIAL LOUNGE scene.
2. **Living-club experiment:** `experiments/standing-club-100-physics-entrance-04/preview/index.html` loads `scene.mjs`. That module constructs its own `WorldDirector`, creates a 1080×1920 club canvas, uses a local `MockEventSource`, and mounts the Thai owner panel. It is a separate preview instance, not the public feed renderer.

This distinction is the critical integration blocker. Reusing the same class is not the same as sharing one authoritative instance. An integration must consume the production Director's projection or move the current Director ownership once; it must not run both simulations as parallel product state.

## Feature truth table

| Capability | Current state | Qualification |
|---|---|---|
| Mock JOIN/EXIT/reset | Implemented and exercised | Isolated preview; the 07M two-viewer scenario is opt-in. |
| DANCE/GIFT lifecycle | Implemented, Director-linked | 07M reconciles panel timeout from actual Director completion. |
| BAR | Existing exclusive standing visit | It is not a drink service simulation. |
| COMMENT | Mock panel accepts supported examples | The supported Thai comment is logged; no visible social conversation/reaction is proven. |
| Autonomy | Existing timed activity selection and movement | 100-actor deterministic scenarios exist; personality depth is not demonstrated. |
| Crowd | 98 NPC + 2 mock viewers in 07B opt-in | Normal owner preview uses a different, single-viewer configuration. |
| Viewer identity | Stable mock identity and slot mapping | Both mock identities currently use the same portrait asset. Names/markers are optional. |
| Character art | Five legacy articulated rigs plus outfit overlays in the 07M default path | The 12 redesigned-body mission path exists but was not the 07M runtime mode. |
| Dance | 24 pose-data routines in the current catalog | Runtime interpolates pose data and caches canvas frames; not 24 separate authored sprite sheets. |
| DJ | Director-owned role, rendered in the preview | Current default motion is limited; full four-pose reference performance is not established. |
| Bar staff | No active simulated bartender | `backgroundRoles.barService.simulated=false`. |
| Balconies | Static environment art in normal recovered preview | `BALCONY_GUESTS_ENABLED=false`; baked artwork must not be counted as simulated NPCs. |
| Lights/camera | Local deterministic controls and presets | Preview controls; no public Studio integration or owner visual approval. |
| Audio | Opt-in local synthetic output | Not licensed music, not TikTok audio, and not proven broadcast-ready. |
| LIVE | Not connected | No account/provider validation, external viewer data or live test. |

## Evidence and confidence

- **VERIFIED from source:** preview flags, actor-slot selection, Director creation, static-balcony switch, mock gateway, event panel and rendering mode are present in current source.
- **VERIFIED from 07M evidence:** event lifecycle, browser capture, current resource hashes, 31 focused and 256 full tests as reported in the 07M receipt.
- **REPORTED, not rerun for this documentation review:** prior 07C–07L experiments and their measurement summaries. They remain valid only within each report's source and scenario boundaries.
- **NOT ASSESSED:** owner acceptance, real user comprehension, production Studio integration, OBS rehearsal, real TikTok LIVE and sustained broadcast performance.

## Known evidence irregularities

07M documents that a prior 07L fixed-name screenshot was overwritten and four 04E door-state PNGs were refreshed. Those side effects are disclosed; no lost bytes are presented as recovered. The latest browser proof has two `favicon.ico` 404 errors. The 360×640 07M screenshot is available in this review's evidence directory; a source-matched standalone 1080×1920 PNG is not available, although the 07M WebM's canvas is 1080×1920.
