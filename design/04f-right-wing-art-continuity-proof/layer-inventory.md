# 04F Right Wing Continuity — Design Layer Inventory

All content is a **static design mockup** in the existing 941×1670 source plane. Nothing in this directory is registered in the preview manifest.

| Order | Layer | Source | Purpose / edit point |
|---:|---|---|---|
| 1 | Preserved scene | Saved default-facade captures | Fixed camera/background for matched before and proposal views. |
| 2 | Right-wing architecture | `assets/right-wing-architecture-generated-rgb-942x1670.png` | Generated RGB art concept. It is clipped to the original master’s alpha at composition time; its black transparency preview is never composited. This raster is an exploration source, not an editable original master. |
| 3 | Wing boundary | `assets/right-wing-boundary.svg` | Editable, source-plane boundary follows the center-to-east corner transition; the original left wing and center stage remain visible. |
| 4 | Existing environment foreground | Approved `vegetation-layer.png` | Restores the original plant/decor pixels in front of the replacement architecture. |
| 5 | East Lower guests | Existing customer runtime body and portrait PNGs, actor IDs 8 and 12 | Current actor-to-design mapping, fixed anchors, render scale 0.68 and portrait rig. East Upper is shown for architectural continuity without guest overlays because the generated upper-bay positions do not visually align to the current actor anchors. |
| 6 | Upper/lower rail occlusion | Projection-derived masks in `right-wing-design.mjs` | Separate front-edge clipping for East Upper and East Lower, after actors. Rail bands derive from the existing support surfaces. |
| 7 | Diagnostic overlays | Canvas-only | Actor frame, foot, rail clearance and usable-deck inset. Never included in clean mockups. |

## Acceptance boundary

The mockup has editable **composition layers** for the wing boundary, vegetation, actor sprites and two rail masks. It does not yet contain separately editable architectural source art for the wall, windows, deck, fascia, railing construction and trim: those details are baked into the single generated raster in row 2. This is a continuity concept, not a completed layered art system. The clean mobile capture preserves the current actor 8 anchor; a separate alternative demonstrates a design-only clearance improvement.

## Known editability limit

The new wall, window, lighting, deck and fascia detail is delivered as one raster concept because the approved source architecture is itself flattened. The SVG boundary and renderer expose a separable wing, actor, vegetation and per-level foreground-rail composition, but do **not** claim that individual generated masonry/window pixels are separately authored source layers. A production-ready layered source painting would need manual redraw and owner approval after this concept review.
