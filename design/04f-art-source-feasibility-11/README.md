# 04F Art Source Feasibility 11 — East Lower

## Scope

This is a static design experiment for one East Lower balcony. It does not modify the owner preview or any runtime module. The existing East Upper art, role geometry and anchors remain in place. No package or game engine was installed.

## Feasibility finding

The repository contains a flattened 941×1672 architecture PNG, shared scene geometry, browser-renderable SVG, and the prior 04F-10B SVG proposal. No dedicated raster/vector desktop authoring application was found among the available commands. The existing local editing and rendering path is still sufficient to author standalone SVG source and inspect the composite in a browser.

This experiment uses that path to author six independent transparent SVG layers: rear wall, glazing, deck, architectural trim, foreground railing and structural fascia. The SVGs share the reference coordinate system and can be inspected, edited and exported individually as transparent PNGs. The static board draws actual actor 8/12 sprites from the current runtime character catalog and rig. It also visualizes the current East Upper anchors for actors 6/10 without redrawing their upper bay.

Technical editability is **FEASIBLE** with existing tools: six hand-authored SVG source files can be inspected independently and exported with real alpha. **Production-quality visual fidelity is NOT FEASIBLE from this prototype/source set as delivered.** The close-up exposes simplified windows, materially flatter wall/deck treatment, and an architectural style that does not match the approved master closely enough. The master is flattened, so its hidden surfaces, exact window texture, lighting and railing detail cannot be cleanly separated. Do not integrate or replicate these layers.

## Composition and constraints

Source plane: 941×1672. East Lower support/art geometry is the existing role surface; no world coordinate, support polygon or renderer mapping changes. Layer order: rear wall → windows → trim → deck → actual lower actors → one foreground railing → fascia. The in-context render replaces only the East Lower bay in a saved scene image. East Upper art is preserved; its compatibility record includes actor 6 at W(25,13) and actor 10 at W(25,16), with their projected foot coordinates and support checks in `calibration.json`.

Actor 8’s current W(25,19) and design-only alternative W(24.5,20) are shown side by side. Actor 12 stays at W(25,22). The alternative changes only the static art board. Neither is a runtime recommendation until the owner reviews the visible composition.

## Verification

The local board uses browser-native SVG and canvas; the loopback capture receiver checks PNG signature, exact expected dimensions and refuses overwrites. All 6 layer exports are RGBA PNGs at 941×1672; the origin pixel has alpha 0. Evidence includes full scene, mobile, corrected two-guest close-up, current/alternative actor-8 comparison, a separate anchor overlay, and one transparent PNG export per layer. The 1080 baseline is a preserved 04F-09 screenshot; the mobile baseline is a fresh recovered 04F-10 default-off screenshot. This is design comparison evidence, not runtime capture. Three first-pass diagnostic crops are retained under `evidence/iterations/` and labeled REVISE; their crop rectangle used the 1080 output scale instead of the 941-pixel source scale.

SVG XML parsing, source-module syntax, JSON calibration parsing, exact capture dimensions and transparent PNG alpha were checked. No simulation regressions, performance tests or unrelated suite were run; those are out of scope because the runtime was not changed.

## Owner gate

This one lower-bay module is a feasibility prototype only. Existing tools prove that editable source layers can be authored, but this design does not meet visual fidelity for production use. Recover the original editable architectural source art or have the right-wing modules reauthored as separate vectors against the approved master and reviewed before runtime integration. Do not integrate, repeat on other bays or represent this prototype as owner-approved art.
