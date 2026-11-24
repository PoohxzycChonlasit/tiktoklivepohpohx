# 04F-15 Architecture Geometry Map

Read-only scene investigation and design documentation. Runtime, WorldDirector, renderer, actor anchors, source art and Git history were not modified. Git HEAD at inspection: 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0.

## Finding

The approved 941×1672 visual master shows **three balcony/gallery tiers per wing**, six visible bands total. The current Director geometry registers only four support surfaces: upper and lower on the west and east wings. Those sections approximately correspond to the master’s middle and lower tiers. The uppermost visible tier on each wing has no role support surface.

The four support polygons and all eight fixed actor anchors are calibrated to generated scene artwork, not validated against the approved master. Comparing the current Director front-rail lines with the approximate master traces gives offsets of +14 to +56 px (West middle), +62 to +22 px (East middle), −7 to +27 px (West lower), and +27 to −7 px (East lower). The reference trace is approximate (±8 px) because the source raster is flattened. Do not use the plotted points as replacement collision geometry.

## Six visible master tiers

Coordinates below are approximate front-gold-rail centerlines in the master’s 941×1672 pixel frame. The same values and source hashes are in geometry-map.json.

| Tier | Approximate front rail line | Current Director support |
|---|---|---|
| West uppermost (W1) | (0,270) → (205,195) | Missing |
| West middle (W2) | (0,371) → (251,279) | Approx. west-upper section |
| West lower (W3) | (20,495) → (219,421) | Approx. west-lower section |
| East uppermost (E1) | (746,195) → (941,270) | Missing |
| East middle (E2) | (690,280) → (941,370) | Approx. east-upper section |
| East lower (E3) | (719,421) → (919,495) | Approx. east-lower section |

These are visual traces only. The raster fuses guests, railing, floor/deck, walls, windows, lighting, plants and trim, so it does not reveal exact hidden deck boundaries.

## Current Director geometry and anchors

The current scene defines west-upper-balcony and east-upper-balcony at elevation 2, and west-lower-balcony and east-lower-balcony at elevation 1. Eight actors are fixed: IDs 5 and 9 West upper; 6 and 10 East upper; 7 and 11 West lower; 8 and 12 East lower. Their world and projected foot anchors are recorded in the JSON.

Ground actors use project(x,y) = (540 + 47*(x-y), 640 + 23.5*(x+y)). Elevated roles use a separate bilinear mapping from each Director-space rectangle to a screen-space support quad. The renderer scales the 941×1672 reference frame to the 1080×1920 canvas (x≈1.147715, y≈1.148325) or mobile 360×640 canvas (x≈0.382572, y≈0.382775).

Balcony customer roles use multiplier 0.68; the runtime character manifest specifies nominal height 100 reference pixels, or 68 pixels before canvas scaling. Master guests are fused, smaller decorative figures; their exact scale cannot be measured as independent sprites.

The latest recovered baseline image is a saved 360×640 capture. The annotated comparison uses that image and the approved master at matched mobile size. The 04F-09 1080×1920 before image is recorded as an older cross-check that shows the assigned role guests, not as the latest baseline.

## Actor-anchor compatibility

The current role config fixes IDs 5–12 onto four role surfaces: IDs 5/9 West upper, 6/10 East upper, 7/11 West lower, and 8/12 East lower. Their current screen-space feet are listed in geometry-map.json; all sit 11.26 reference pixels upstage of the current generated rail datum by construction. That offset is not evidence that the same anchors land on the approved master’s decks.

The proposed 1/2/1 distribution per wing would map #5 to W1; #7/#9 to W2; #11 to W3; #6 to E1; #8/#10 to E2; and #12 to E3. This is a design-only allocation. It cannot be applied using the present four support surfaces unchanged: W1/E1 have no current role surfaces, and all six positions need source-art registration, elevation, deck-boundary, scale and rail-occlusion checks before any anchor work.

| Existing actor | Current role surface | Current world anchor | Proposed visual tier |
|---:|---|---|---|
| 5 | West upper (elevation 2) | (13,25) | W1 |
| 6 | East upper (elevation 2) | (25,13) | E1 |
| 7 | West lower (elevation 1) | (15,23) | W2 |
| 8 | East lower (elevation 1) | (25,19) | E2 |
| 9 | West upper (elevation 2) | (16,25) | W2 |
| 10 | East upper (elevation 2) | (25,16) | E2 |
| 11 | West lower (elevation 1) | (17,23) | W3 |
| 12 | East lower (elevation 1) | (25,22) | E3 |
## Design-only distribution proposal

Keep eight guests across six tiers: one on each uppermost tier, two on each middle tier, and one on each lower tier (1/2/1 per wing). This keeps the narrower upper and lower rails lighter and uses the longer middle galleries for pairs. Candidate ID distribution: West W1 #5, W2 #7/#9, W3 #11; East E1 #6, E2 #8/#10, E3 #12. This is a proposal only. No Director assignment, anchor, support polygon, or behavior was changed.

## Minimum clean source assets

Implementation needs an owner-approved, empty, pixel-aligned 941×1672 source for the six tiers, retaining the original facade and ornate rails while removing the baked guests. It also needs six deck/fascia layers or masks; six separate original-style foreground rail/occlusion masks; masks for foliage and facade trim where they overlap guests; and calibrated per-tier deck polygons, front-rail lines, safe anchors, elevations and scale references. The currently available master and generated architecture image are both flattened, so these cannot be extracted cleanly from the existing source.

## Evidence and status

- evidence/ncc-04f-15-approved-master-six-level-map-941x1672.png labels the six visual tiers, current four support polygons, and current projected feet.
- evidence/ncc-04f-15-approved-vs-current-runtime-annotated-720x684.png compares the approved master against the latest saved recovered runtime capture; each image panel is 360×640.
- inputs/ contains enlarged source crops and a coordinate grid used for the approximate trace.
- source-identity.json records SHA-256 provenance for inspected sources, geometry modules, and generated documentation.

Assessment: **Geometry baseline ready for owner review; no integration authorization implied.** No test suite or live browser run was needed for this read-only geometry map. No Git writes were performed.