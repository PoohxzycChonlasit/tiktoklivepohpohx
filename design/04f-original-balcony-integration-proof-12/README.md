# 04F Original Balcony Integration Proof 12

## Result

**NOT FEASIBLE with the currently available source art and unchanged actor assets.** This is a design-only investigation. It did not change the owner preview, WorldDirector, actor roles or anchors, scene geometry, physics, or runtime renderer.

The unannotated browser close-up is a negative fit test: the actual actor 8/12 customer sprites at the existing preview scale overlap the plant/window/facade area, and the mask places their feet through the original rail band. They do not read as standing inside a deck. The diagnostic confirms where the current projection places the feet; the support polygon is numerical metadata and is not evidence of a visible deck.

## Source-art finding

The available full-club reference copy is [`approved-full-club-master-copy.png`](../../../experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png). The owner screenshot copy is [`approved-visual-master-2026-11-14.png`](../../../experiments/standing-club-real-motion-02/preview/evidence/approved-visual-master-2026-11-14.png). The available full-club image shows plausible original balcony bays, but its rail, deck, facade details, and small balcony guests are fused in one raster. There is no empty, independently layered original East Lower bay to place these customer sprites into while preserving every source pixel.

The browser board used [`empty-source.png`](../../../experiments/full-environment-asset-rebuild-01/assets/empty-source.png) as a **negative-test substrate**, not as the approved original master. The asset manifest identifies it as a generator-edited composition. [`architecture-layer.png`](../../../experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png) is also a flattened generated extraction; its balcony rail is not split out. The existing source-pixel mask can copy a rough rail band from the empty-source image, but that band includes fused pixels behind/around the rail and cannot be treated as a semantic railing layer.

Current actor coordinates (IDs 8 and 12) were registered against the generated integrated composition, not calibrated to the approved original master. On the design board, their projected feet are respectively (715.10, 435.68) and (865.70, 465.68). At both x positions, the feet fall inside the 24 px screen-space rail band (`foot − rail base = −11.26 px`, `foot − rail top = +12.74 px`). The actors therefore cannot have natural visible foot support behind that foreground rail at their unchanged placement. The image itself also makes clear that moving this rail band alone leaves the guests against windows and foliage.

Actor mapping is from the existing 12-look catalog: actor 8 uses Lumi Starfall's fantasy-fairy body and circular portrait; actor 12 uses the modern-clubwear body and circular portrait. The board uses the current `0.68` appearance scale. No actor root or animation transform was changed. Gesture controls are present in the board, but gesture playback was **not separately captured or assessed**.

## Mask and pixel check

[`original-east-lower-rail-band-mask.svg`](assets/original-east-lower-rail-band-mask.svg) is an editable four-point selection. It is a source-band mask only, not an isolated rail asset or recoverable original layer. The browser exported the selected band as a 941×1672 RGBA image. It selected 6,304 nontransparent pixels; 391 selected pixels had RGB values differing from the source after masked canvas rendering. The edge discrepancy was not reduced to an exact per-pixel cause, so this output is **not certified as an exact pixel cutout**. In the negative-test composite, 0 of 1,565,792 checked pixels outside the two actor frame bounds changed relative to `empty-source.png`.

## Browser evidence

The local browser loaded the candidate substrate, mask, shared support projection, and actual actor body/portrait assets. The capture receiver confirmed the exact output dimensions:

To reopen this **negative-test design board only** from the repository root, run `python design/04f-original-balcony-integration-proof-12/capture-server.py --port 8800` and visit `http://127.0.0.1:8800/design/04f-original-balcony-integration-proof-12/mockup.html`. It does not launch or alter the owner runtime preview.

- [`ncc-04f12-east-lower-closeup-873x660.png`](evidence/ncc-04f12-east-lower-closeup-873x660.png)
- [`ncc-04f12-source-comparison-1882x1672.png`](evidence/ncc-04f12-source-comparison-1882x1672.png)
- [`ncc-04f12-full-1080x1920.png`](evidence/ncc-04f12-full-1080x1920.png)
- [`ncc-04f12-mobile-360x640.png`](evidence/ncc-04f12-mobile-360x640.png)
- [`ncc-04f12-mask-diagnostic-873x660.png`](evidence/ncc-04f12-mask-diagnostic-873x660.png)
- [`ncc-04f12-original-rail-band-cutout-941x1672.png`](evidence/ncc-04f12-original-rail-band-cutout-941x1672.png)

These are static design captures, not runtime screenshots or motion evidence. The full-size comparison is specifically against the generated empty-source substrate, not a pixel comparison against the approved master. No simulation tests or performance tests were run because the runtime was not changed and those tests cannot resolve this source-art constraint.

## Smallest viable next input

Provide the original authoring source with the East Lower rear wall/windows, deck, original rail, and foreground details on separate layers, plus an empty version of that bay at the approved sprite scale; alternatively provide an approved transparent original railing/deck extraction and clean backplate. Until then, do not change runtime anchors or integrate a mask/deck workaround. The four-bay structure and all gameplay work remain untouched.

## Status

- **IMPLEMENTED:** isolated browser negative-fit board, editable rough source-band mask, and static evidence.
- **TESTED:** browser assets loaded; capture service accepted the six PNGs at exact allowlisted sizes; local syntax/format checks recorded in the mission checkpoint.
- **OWNER REVIEW:** required; no visual approval is claimed.
- **BLOCKED:** pixel-faithful integration is blocked by the flattened/busy approved master, missing original semantic layers, and actor anchors that are calibrated to a different generated substrate.
- **NEXT READY:** owner supplies the original layered East Lower art / approved empty backplate or redirects this design proof. No runtime integration is authorized by this result.
