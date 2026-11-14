# Asset Registration 02

**Status:** registered preview proof; not production approved.

This isolated experiment calibrates the existing bar and first VIP lounge in the existing empty-environment browser scene. It does not change the full-club artwork, Studio, or shared World Director source.

## Registration

- Canvas: 1080×1920, shown at 9:16.
- World grid and projection: the existing `full-2d-isometric-club-01/scene-geometry.mjs` 16×16 grid and `project(x,y) = [540 + (x-y)×47, 640 + (x+y)×23.5]`.
- Bar art remains at the approved empty-scene placement. Its visual ground anchor, service edge, ten stool feet, depth bands, and fascia collision line are in `asset-manifest.json`.
- To match that artwork, this preview passes a scene-local bar layout to the existing `WorldDirector`: approach `(12,3)` at screen `(963,992.5)`, eight cells following the bar fascia footprint, speed `3`, and a two-second interaction. The 96px viewer sprite remains inside the 1080px canvas at the standing point. Shared `PREVIEW_BAR` and `WorldDirector` files are unchanged. Event normalization, actor identity, occupancy, route updates, and action lifecycle remain director-owned.
- The VIP sofa uses the exact transparent source crop, split into a back/seat plane and a foreground plane. Its seat and approach anchors plus hand-traced footprint are data only; the pose fixture does not reserve a seat or implement VIP gameplay.

## Asset handling

The prior bar layer alphas did not line up. The pipeline uses their silhouettes as semantic masks, assigns the canonical grouped bar's source pixels into non-overlapping transparent depth layers, and extracts ten masked stool sprites. Recomposition preserves every visible source pixel and alpha value. The first lounge is extracted from the already transparent VIP layer and partitioned by a pixel mask; recomposition is byte-exact.

No new scene artwork is generated. The assets remain raster PNGs, and source pixels hidden in the original flattened art are not recreated. This is sufficient for the current painter-order proof but does not certify every possible camera, pose, or dynamic occlusion.

## Preview and checks

Open `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/` when the existing local server is running. Use **Replay JOIN → BAR → RESUME** for the real mock event path. The depth selector's bar and sofa fixtures only change rendering. The page can export the current canvas at its displayed physical size and a motion-trace JSON.

Regenerate registration assets with `py -3.11 experiments/asset-registration-02/asset-pipeline.py` and run focused tests with `node --test experiments/asset-registration-02/registration.test.mjs`. The browser page reports frame-interval p50/p95/p99. No product, asset, or visual acceptance is implied; owner review of the actual render remains required.

## Verification — 2026-11-14

- Asset generation completed. The manifest contains 16 PNGs; alpha value 1 occurs zero times. Canonical bar recomposition changed 0 visible pixels and 0 alpha pixels; sofa depth recomposition changed 0 channel bytes. Antialiased edges remain at alpha 2–254.
- The registered bar uses scale `[0.350934, 0.350906]`; approach `(12,3)` projects to `(963,992.5)`, clears the eight fascia collision cells, and leaves the 96px actor inside the canvas. The sofa seat is `(0,8)` / `(164,828)`, approach `(3,7)` / `(352,875)`, with a 17-vertex hand-traced footprint.
- Full regression command: `$files = Get-ChildItem -Path tests,experiments/full-2d-isometric-club-01,experiments/asset-registration-02 -Filter '*.test.mjs' -File | ForEach-Object { $_.FullName }; node --test $files` — 69 passed, 0 failed. Output is saved as `evidence/regression-tests.txt`.
- Browser replay used the existing `WorldDirector` and local mock gateway. At both viewport sizes the trace has one actor ID, 36 distinct world positions, and the states `navigating`, `interacting`, `completed`, and `resumed`; the final actor stands at `(12,3)` and the bar slot is free. Motion traces are in `evidence/browser-motion-trace-1080.json` and `evidence/browser-motion-trace-360.json`.
- Actual canvas exports are `evidence/browser-runtime-1080x1920.png` and `evidence/browser-runtime-360x640.png`. Read-only depth captures are `evidence/bar-back-depth-1080x1920.png`, `evidence/bar-front-depth-1080x1920.png`, and `evidence/sofa-pose-read-only-1080x1920.png`. The browser reported no console warnings or errors. Observed frame intervals: 1080×1920 p50/p95/p99 = 16.7/17.1/17.5ms (659 samples); 360×640 = 16.7/16.8/17.0ms (1200 samples).
- `evidence/master-vs-runtime-1080x1920.jpg` compares the full-club master to the empty runtime. The shell, DJ stage, lounge zones, entrance and neon palette align; the runtime intentionally has no master crowd or stream UI, and the empty-scene bar remains higher and shorter than the full-club master. Do not resolve that difference by moving or rebuilding the approved empty-scene composition in this registration task.
- `evidence/bar-depth-browser-proof-2x.jpg`, `evidence/sofa-pose-browser-proof-2x.jpg`, and the registered source seam reviews provide enlarged depth and seam views. The sofa pose is only a read-only fixture. Hidden pixels absent from the flattened sources, dynamic collision, and owner visual approval remain open.
