# 09 — Technical health and evidence quality

## Architecture

Current useful components include an ES-module `WorldDirector`, `MockEventSource`, world-physics/collision utilities, source-backed scene support polygons, the living-scene renderer, mock event panel and Director-projection lifecycle observer. The isolated page has one Director for its own scene. The public overlay has a separate runtime entry and Director. This is two distinct application paths, not two Directors inside the same isolated scene; integration must consolidate ownership rather than copy state.

The experiment preview is modular but has accumulated mission-specific imports, query flags and historical balcony prototypes. `BALCONY_GUESTS_ENABLED=false` protects the recovered normal preview; do not activate rejected visual experiments by accident. Existing environment images/manifests are not all clean, reusable asset layers. Do not flatten or replace the approved master to bridge the integration gap.

## Regression and runtime measurements

- Latest 07M receipt reports 31 focused and 256 full `node --test` tests passing (0 failed, 0 skipped). This review did not rerun the browser or full suite; it relies on that source-pinned evidence and will rerun the Node suite against current local bytes before synchronization.
- 07M reports 100 actors, empty Director diagnostics and zero sampled collision, grounding and support violations for the captured candidate state. This is not an exhaustive guarantee across all states.
- 07I/07J showed 100 actors with matched short-window measurements, but performance attribution is inconclusive. One 07I 1080×1920 pair had p95 frame interval 16.9 ms uncaptured vs 33.4 ms captured and p95 canvas cost 12.8 vs 17.1 ms; 07J repeat did not reproduce a clear stable capture-only penalty. Across 07J, frame p95/p99 were 16.8/17.0 ms vs 17.0/33.3 ms, canvas p95 9.5/12.3 ms and Director p95 1.3/1.8 ms. Runs also had a long task and variance. Do not claim sustained 60 FPS or blame VP9 conclusively.
- 07M browser diagnostics record two `favicon.ico` 404s and no page-error. No repair was made because this product review did not reopen the preview; the issue remains known and bounded.
- 07M's video passed multi-frame decode but only 12 frames through 1.073 s were observed. Full-stream AV quality remains NOT ASSESSED.

## Provenance and dirty work

The working tree was already extensively dirty before this review. It includes old balcony art, unrelated historical experiments, modified Director/bar/tests, and untracked preview assets. Review synchronization must use an explicit allowlist, never a blanket add. Source identity is pinned to 07M's declared 10 resources; one historic fixed-name screenshot and four 04E PNGs have disclosed overwritten/refresh side effects.

## Health actions

- Preserve source/evidence paths, hashes, viewport, seed and browser settings next to every future claim.
- Do not use stale `source-identity.json` from 04D as 07M provenance.
- Keep current report, raw images, clips and test logs as distinct artifacts; do not overwrite fixed names.
- Fix the favicon only in a bounded follow-up if it remains reproducible in the public/integrated route.
- Measure integrated output on the target hardware before expanding content or claiming broadcast readiness.
