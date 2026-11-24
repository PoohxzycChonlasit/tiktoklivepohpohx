# 04F-14 East Lower layered-art prototype

Design-only art prototype. **Visual result: REVISE. Do not integrate.** It does not modify the owner runtime, simulation, scene geometry, WorldDirector, or actor anchors.

## What is included

- Six independently compositable RGBA raster source layers in `assets/generated/`, with prompts in `prompts-and-layers.md`.
- Six source-frame-aligned transparent PNG exports in `evidence/`.
- A guest-free transparent composite of the new East Lower module in `exports/assembled-east-lower-architecture-transparent-941x1672.png`.
- Browser design-board comparisons, actor views, mobile/full-club images, and a geometry diagnostic in `evidence/`.
- Exact hashes, bounds, provenance, and limitations in `layer-manifest.json` and `source-identity.json`.

The six layers are separately editable as raster layers in a graphics editor. They are not vector paths or recovered source pixels. Each generated source is 1448×1086 RGBA; each aligned export uses the approved reference frame, 941×1672.

## Source and geometry

- Visual reference: `experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png` (941×1672; SHA-256 `a27e4a765da97f78a65866d6d59aee4e6c064b9327a3034ebc1e7285e4e7c608`).
- Source identity at task start: Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; 65 dirty worktree entries were present and preserved.
- East Lower inspection frame: x=650, y=330, w=291, h=220; close-ups are 873×660.
- Actor 8 current world point `(25,19)`, projected foot `(715.1,435.684)`; design-only alternative `(24.5,20)`, projected foot `(765.3,432.284)`. Actor 12 current point `(25,22)`, foot `(865.7,465.684)`. These are carried-over diagnostic projections, not validated against this new artwork. No anchor or WorldDirector source changed.
- Actual body and portrait files for actors 8 and 12 are referenced by the mockup and are not copied into the architecture layer set.

## Visual assessment — REVISE

The source and mobile comparisons show a clear architecture mismatch. The new wall has broad recessed panels and added sconces; the window layer uses three large groups instead of the master’s narrower, denser rhythm; the new railing has larger lantern end posts and different infill. The layer-only composite also has gaps between the wall, deck and rail planes. The in-context mockup draws these over the original flattened facade, leaving conflicting original pixels and baked-in balcony guests visible. Hiding added actors does not create an empty background. The added guests therefore do not prove a clean, integrated, naturally supported balcony. Existing anchors and deck guides are illustrative only.

The transparent six-layer files prove a separable raster composition workflow, not owner-quality fidelity, pixel-faithful original art, or production readiness. This prototype stops at REVISE for owner review; do not integrate or replicate it.

## Static design preview

From the repository root:

    node design/04f-14-east-lower-layered-art/capture-server.mjs --port 8814

Open `http://127.0.0.1:8814/design/04f-14-east-lower-layered-art/mockup.html`.

The board renders static design artifacts only. Its PNGs are canvas exports at the named dimensions, not runtime captures or a motion video.