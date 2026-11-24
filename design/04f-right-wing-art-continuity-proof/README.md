# 04F Right Wing Art Continuity Proof

## Scope and status

This is a design-only proposal. The recovered owner preview stays default-off and unchanged. No WorldDirector, renderer, role anchor, physics, event contract, runtime manifest, or environment asset was modified.

The 04F-10B review identified the cause of the visible seam: its East Lower proposal placed a dark substitute wall and simplified windows below the untouched East Upper facade. This proposal explores a connected East Upper/East Lower facade and balcony system in the approved architecture's right-wing location. It retains the center, left wing, camera and mobile scene as the context.

## Composition method

The existing `architecture-layer.png` is a flattened 941×1670 PNG. A generated art concept was used to explore one continuous right wing. The generator returned RGB images (942×1670) with a black transparency preview, so the static renderer crops to 941×1670, restores alpha from the approved master, and applies `assets/right-wing-boundary.svg`. The actual preview source is never written. Generated image explorations are retained under `inputs/`; `source-identity.json` records the source and evidence hashes. Prompt text is not archived.

The scene board then draws the preserved default-facade screenshot, the right-wing architecture layer, the original vegetation layer, and the existing East Lower customer sprites 8 and 12. Each uses the current appearance catalog, actual body and circular portrait PNG, articulated idle rig, current perspective, and scale 0.68. The existing upper/lower front-rail datums are used as independent foreground clip bands. The proposal omits East Upper guest sprites: the generated upper-bay deck does not visually line up with their current anchors, so placing them would falsely imply acceptable grounding.

The final browser capture set was refreshed after an initial reload hit a stale cached concept-raster failure. The static page now requests a versioned raster URL; the final browser reached its loaded state and the receiver confirmed each saved PNG at its declared dimensions.

## Actor 8 clearance

The current actor 8 anchor is world `(25,19)`, foot `(715.10,435.68)` source pixels. At 0.68 render scale the frame is about `45.33×68 px`; its left edge is `692.44`, only `2.44 px` inside the art edge at `x=690`, and its nearest usable-deck edge margin is `3.68 px`. The board therefore includes a **design-only alternative** at `(24.5,20)`: foot `(765.30,432.28)`, estimated frame left `742.64`, and `16.80 px` from the nearest usable-deck edge. This leaves a 55.07 px gap between actor 8 and actor 12 frame bounds. Actor 12 remains at `(25,22)`. Neither position is changed in runtime.

The nearest floor palm's authored anchor is `(777.5,588)` in the same reference plane. This is a separate lower/elevation surface; the wing close-up and full mobile composition show the actual pixel relationship. The board redraws the approved vegetation layer above the architectural concept so plant depth is preserved.

The alternative improves the measured frame/deck inset and moves the actor away from the left deck edge, but the fairy's wide wings still visually mingle with some foreground leaves in the close-up; this remains a visible gap.

## Evidence and provenance

`evidence/` contains clean 1080×1920 and 360×640 proposals, a source-scale full frame, a matched before/proposed full-scene comparison, a whole-wing close-up, actor-8 current/alternative clearance comparisons and a separate geometry diagnostic. Two baseline captures are preserved from earlier local browser runs: the 360×640 baseline is the fresh recovered 04F-10 default-off capture; the 1080×1920 baseline is the saved 04F-09 default-facade browser image because the previous runtime capture control returned `Failed to fetch`. This historical source-time difference is documented, not concealed. File hashes for sources and captures are in `source-identity.json`.

The capture receiver only accepts the named PNG files at their declared dimensions, checks PNG signatures and refuses overwrite. The board URL on the default local port is `http://127.0.0.1:8798/design/04f-right-wing-art-continuity-proof/mockup.html`.

## Review boundary

This image is an architectural concept, not original layered production art and not runtime approval. At mobile scale the broad composition reads as one right wing, but contrast, material detail and perspective still depart from the approved neighboring wing. The current actor-8 placement leaves little deck inset; the alternative improves the metric but still has slight wing/foliage overlap. The generated wall, windows, deck, lighting and trim remain baked together in one raster, so the editable architectural-layer requirement is only partially met. **Visual status: REVISE / OWNER REVIEW REQUIRED.** Do not integrate or replicate it before approval.
