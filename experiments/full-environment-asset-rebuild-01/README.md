# FULL-ENVIRONMENT-ASSET-REBUILD-01

Status: **REVISE — empty environment visual candidate, owner approval pending.** This isolated 2D canvas renders six separate layers and does not instantiate a World Director, actors, or game simulation. It does not alter or replace the existing viewer-to-BAR preview or Studio.

From the repository root run `python -m http.server 8789 --bind 127.0.0.1` and open `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/`. The layer checkboxes demonstrate independent visibility; the unused source images remain in `assets/` for provenance and future reconstruction. `asset-manifest.json` records the actual source dimensions, generated-art provenance, visual registration, layer ordering and known occlusion limitations.

## Source and assembly

All artwork was generated with the built-in image generator from the owner-approved 2026-11-14 full-club master. The empty-source edit removed people and callouts; the shell/floor intermediate removed furniture and entrance. Separate edits reconstructed the floor, extracted transparent architecture, three lounge zones, vegetation, and entrance facade; the long bar was reconstructed as one transparent object directly from the approved master. The runtime draws the floor, architecture, VIP, bar, vegetation and foreground in order. It does not draw the flattened `empty-source.png` or `shell-floor.png`.

The artwork uses full-frame screen-space registration against 941 × 1672 reference pixels, except for the single bar. These are **visual placement estimates**, not verified 2:1 world-space or foot anchors. The bar is deliberately clipped by the right edge of the frame. The floor and shell sources are separate, but architecture is still one composite layer; the three VIP areas and the vegetation are each grouped layers, and the bar combines counter, bottles and stools. Editable source files are raster PNGs and JSON metadata; there is no layered native art file.

## Evidence and checks

- Actual browser clips: `evidence/final-360.jpg` (360 × 640 physical pixels) and `evidence/final-1080.jpg` (1080 × 1920); `evidence/master-vs-runtime.jpg` compares the approved populated master and the intentionally empty runtime. The reference includes people and labels, which are absent by design.
- The architecture and VIP checkboxes were used in the browser to demonstrate that each can be hidden independently; the floor remains visible. Six candidate layers loaded and no console errors/warnings appeared in the sampled session.
- A local image check verified every manifest dimension and that each declared transparent PNG has an alpha channel with at least some transparent pixels. This does not prove clean edges, complete hidden art, or actor occlusion.
- Existing director, Studio, bar, runtime and preview regression suites: 57 passed. They do not establish visual acceptance or validate this new art as gameplay assets.

## Remaining visual and production gaps

The master is populated but this requested gate is deliberately empty. Relative to the reference, the reconstructed bar is cropped at the right viewport edge and its shape is not an exact match; the facade and floor light reflections differ in detail; the lounge and plant groups lack independently reusable per-object pieces. The foreground is composited above the scene but not yet validated against an actor passing through it, and bar fronts, stools, balcony rails and sofa fronts need explicit depth splits. No navigation map or calibrated world anchors have been validated. This layer test does not establish that the existing BAR interaction works in this new environment. No character production should begin on the basis of this candidate without owner review.
