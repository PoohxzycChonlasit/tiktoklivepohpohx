# Asset manifest — first production candidates

All three source images were generated specifically for this experiment with the built-in image-generation tool on 2026-11-14. They are raster sources, not layered editable artwork. These candidates need visual and animation review.

| ID | Role / layer | Anchor | Source dimensions | Animation | Reuse |
|---|---|---|---|---|---|
| architecture | Stage and two balcony wings / background | Top center | 1774 × 887 | Static; runtime lighting overlay possible | Single background assembly; balcony figures are static artwork |
| furniture-sofa | VIP seating / ground | Left lounge, foot anchor | Sheet 1312 × 1199, upper-left cell | Static | Repeated lounge pieces |
| furniture-bar | Bar and shelves / ground | Right wing, foot anchor | Sheet 1312 × 1199, upper-right cell | Static | One bar; counter and shelves are flattened together |
| entrance | Entrance / foreground | Bottom center, foot anchor | Sheet 1312 × 1199, lower-left cell | Static | One entrance |
| palm | Decoration / ground | Foot anchor | Sheet 1312 × 1199, lower-right cell | Static | Repeated plants |
| adult-master | Adult character poses / actor | Foot and head anchors per pose | Sheet 2172 × 724, six horizontal poses | Idle, walk ×2, dance, sit, wave | One shared character; illustrated heads are baked in and must be replaced for viewer-linked characters |

Architecture and furniture details are flattened within their respective images. They cannot independently occlude patrons without additional cutout layers. The original character sheet has baked-in heads; see the viewer-specific additions below.

## VIEWER-AVATAR-VISUAL-01 additions

The old `adult-master` sheet remains in use for NPCs and the illustrated fallback head only. Viewer bodies use the following new built-in image-generator outputs, created for this experiment; all original PNG sources are retained:

| ID | File / source dimensions | Role and source | Reuse |
|---|---|---|---|
| viewer-body | `assets/body-sheet-v1.png` / 2172 × 724 | Edited the existing generated outfit sheet to make the region above each collar transparent. | Idle and two walk poses; per-pose foot and neck metadata in `avatar-renderer.mjs`. |
| viewer-bar | `assets/body-bar-v1.png` / 1024 × 1536 | Generated a matching purple outfit holding a cocktail, using the body sheet as style reference. | Single bar pose with its own anchors. |
| mock-portrait | `assets/mock-portrait-v1.png` / 1254 × 1254 | Generated fictional adult portrait for local testing; no real account or profile data. | Circular image composited once at the neck. |

The PNGs are flattened raster sources. The bar pose uses a separately generated outfit, so small style and proportion differences remain. See `avatar-renderer.mjs` for pixel anchor positions, image crop rectangles, scale, and cross-fade behavior. Samples at the intended empty head locations have alpha 0; the full source art has not undergone an owner art review.

## SCENE-VISUAL-INTEGRATION-01

`assets/body-sheet-bar-v2.png` (2172 × 724, transparent PNG) was produced by the built-in image generator by editing `body-sheet-v1.png` to give the sixth pose a cocktail while retaining the same outfit, proportions, feet and neck region. Idle, walk and bar now use this one sheet. The old body and bar images remain as historical sources. The sheet is original generated raster artwork, not a cutout from the approved reference pack; it remains subject to visual review. Per-frame source rectangles, neck and foot anchors are in `avatar-renderer.mjs`.

## MASTER-SCENE-ASSEMBLY-01

No new raster artwork was created. Scene placement data in `scene-geometry.mjs` reuses the existing architecture and furniture-sheet crops above: three sofa placements, two overlapping bar placements, two palms and the entrance. The isometric floor, crown inlay and entrance runner are canvas-drawn; the cached floor is visual only. The bar-front occlusion remains a rectangular clip on the flattened furniture sheet, not an authored independent alpha layer. The approved master images are references, not runtime textures.
