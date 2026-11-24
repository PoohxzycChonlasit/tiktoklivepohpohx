# 04F-10B — East Lower in-context balcony design

## Status

Static design proposal only. The recovered default preview and runtime configuration remain unchanged. **No runtime integration is authorized by this artifact.** Owner approval is still required.

## Current source limitation

The approved club architecture is a flattened 941×1672 PNG; its facade, windows, lighting, and old balcony rails are fused. This proposal locally covers the East Lower bay in a static browser composite. That lets the design be reviewed in context, but it does not recover editable source pixels from the original flattened art. The old raster remains unchanged outside this design-only composite.

The 04F-10 four-bay plan and its East Lower SVG were used as the architectural starting reference. Their normalized proportions and purple/magenta/gold palette were re-registered against the current runtime scene. The earlier concept PNG's illustrative people were not reused; this board renders the actual actor 8 and actor 12 customer assets.

## In-context geometry

The mockup uses the live source's `east-lower-balcony` support surface, role anchors, and screen projection. The art bay is bounded by `[[690,387],[941,437],[941,504],[690,454]]` in the 941×1672 reference frame. The design module stays inside that sloped facade band and preserves a small gap under the East Upper rail. No standing anchors or elevations are changed.

Actors 8 and 12 use the existing `fantasy-fairy` and `modern-clubwear` body PNGs and their matching circular portrait PNGs. The browser page imports the existing `createArticulatedRig`, `drawArticulatedRig`, and `drawCircularPortrait` functions, actor-to-character catalog mapping, the existing role surface projection, and the `0.68` balcony scale. It places the characters at the current fixed world anchors `(25,19)` and `(25,22)`.

| Actor | Current design | World anchor | Foot in 941×1672 | At 1080×1920 | Body frame at reference |
|---:|---|---:|---:|---:|---:|
| 8 | Lumi Starfall — fantasy fairy | `(25,19)` | `(715.1,435.66)` | `(820.68,500.42)` | `45.33×68 px` |
| 12 | Juno Slate — modern clubwear | `(25,22)` | `(865.7,465.66)` | `(993.55,534.87)` | `45.33×68 px` |

The rail base is 11.28 reference pixels in front of both projected foot points. The preview adds a 67 px-deep visible deck in the existing bay polygon, one railing at the existing rail datum, and a 12 px structural fascia. This is a presentation mockup; it does not alter the role support quad or physical floor model.

## Files

- `mockup.html` — static, read-only composition and capture controls.
- `capture-server.py` — local, design-only server; accepts only named PNG outputs at declared dimensions.
- `calibration.json` — source geometry and actor positions/scales.
- `layer-inventory.md` — layer ownership and draw order.
- `assets/east-lower/*.svg` — editable vector layers.
- `evidence/` — same-view baseline, mockup and geometry captures.

## Comparison provenance

The full-view base is the preserved 1080×1920 default-facade capture `ncc-04f-east-lower-authored-art-proof-09-100-before-1080x1920.png`. The 360×640 output uses the fresh 04F-10 recovered default-off capture `ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png`. The preview's own capture button returned `Failed to fetch` in this session, so the 1080×1920 base is an existing default-facade browser capture, not a freshly saved capture from the current tab. It is used as the unchanged background for the same-view full-scene comparison. This provenance limitation is retained in the checkpoint.

## Run the local design page

From the repository root:

```powershell
python design/04f-10b-in-context-balcony-design/capture-server.py --port 8797
```

Open `http://127.0.0.1:8797/design/04f-10b-in-context-balcony-design/mockup.html`. This page is not the owner runtime preview and does not send events to the World Director.
