# Orange Buddy source handoff

**Decision:** ART_SOURCE_REQUIRED

This file is the construction brief. It is not an approved character, and it is not a rig.

A candidate master exists at `design/characters/orange-buddy/master/orange-buddy.svg`. The owner visually rejected it. It is not approved. Do not import it into Rive.

## Canonical reference

The owner-selected direction is the flat Orange Buddy, not the neon club concept and not the public orange-hoodie tee.

| Role | File | SHA-256 |
| --- | --- | --- |
| Front neutral, proportion source | `design/reference/orange-buddy/concept-mascot.png` | `bb3223004238fbbc4c62331da721455d60843b63a5c72a31049175218ab0a536` |
| Layer diagram | `design/reference/orange-buddy/concept-parts.png` | `14194b05d580795ba4aca0dcd32bbd60ad8f7c74150dae6e9a4f4d400c6d174f` |
| Pose and overlap diagram | `design/reference/orange-buddy/concept-poses.png` | `4627591d4c811a5b1b76239da87ced227e7e989c4667907d05436c1cb4672a0b` |

Each sheet is 1448×1086, RGB PNG. Each matches its Downloads original byte for byte:

- `ChatGPT Image Nov 11, 2026, 11_36_58 PM-1.png`
- `ChatGPT Image Nov 11, 2026, 11_37_00 PM-2.png`
- `ChatGPT Image Nov 11, 2026, 11_37_01 PM-3.png`

`c6b0c42c-ef4a-49a5-b3e5-7f79fd593fc3.png` is the same file as the mascot sheet. A fourth download, `ChatGPT Image Nov 11, 2026, 11_37_03 PM-4.png` (941×1672), is a live-UI mock. It is not a character source. It shows several dancers and printed viewer totals. Do not measure the master from it.

No SVG, AI, Figma, PSD, or license file shipped with these rasters. Provenance is a generated concept sheet. Treat the pixels as the visual target inside this project. Do not treat them as an authoring file.

Tight extracts, same pixels, are in `evidence/character-source-01/front-neutral-crop.png` and `front-silhouette.png`. The crop is sheet x 8–467, y 168–709. Numbers below were measured on the full sheet. `evidence/character-source-01/measure.json` records the boxes.

## Front neutral, sheet pixels

Content box, excluding the caption: x 21–452, y 188–673. Size 432×486. Center line x = 236.

| Part | Box (x, y, right, bottom) | Notes |
| --- | --- | --- |
| Head orange | 92, 188, 381, 397 | Crown is narrower than the cheeks. Chin center ends at y 397. |
| Eye left | 158, 268, 217, 300 | Upward arc. |
| Eye right | 256, 268, 315, 300 | Mirror of the left arc. |
| Ring outer | 156, 418, 316, 577 | Center 236, 498. Outer span 161. Stroke about 14 px at y 498. |
| Arm left | 21, 444, 91, 537 | Visible mitten. Top is under the sleeve. |
| Arm right | 381, 445, 452, 537 | Visible mitten. |
| Foot left | 97, 593, 220, 673 | |
| Foot right | 251, 593, 375, 673 | Gap between the feet is about 30 px. |
| Sleeve top | y 380 | Shirt-colored pixels reach x 20 and x 436. |
| Shirt center bottom | y 646 | Overlaps the feet, which continue to y 673. |

Widths as a fraction of the 486 px content height:

- Upper crown, y 200: 0.25
- Cheek, y 340: 0.60
- Full width with both arms, y 500: 0.89
- Shirt below the sleeves, y 540: 0.65
- Feet, y 650: 0.53

The parts sheet is a smaller diagram. Use it for topology. Take proportions from the front figure above.

## What an artist must construct

One shared master, front view only. The 3/4 figure on the mascot sheet is volume reference, not a second mesh.

1. **Body.** One orange shape, head plus the torso that continues under the shirt. The parts sheet labels this "head + torso". The visible chin is the only head edge that shows. Do not add a neck.
2. **Shirt body.** Separate from the sleeves.
3. **Sleeve left and sleeve right.** The pose sheet lifts the arms, and the sleeves move with them. A sleeve baked into the shirt path cannot do that.
4. **Arm left and arm right.** Full mittens, including the end hidden under the sleeve.
5. **Foot left and foot right.** Full feet, including the top hidden under the hem.
6. **Eyes and mouth.** Happy is the default: two upward arcs, no mouth. Also build the parts-sheet eye set and mouth set, and the mascot expressions Excited, Surprised, and Wink. Expressions swap on the same head. They are not extra heads.
7. **Ring.** Circular stroke, parented to the shirt.
8. **Portrait.** Gray disc, circular clip, and a simple placeholder bust. The portrait is a slot, not baked art.
9. **Shadow.** A separate soft ellipse under the feet. It does not deform with the body.

Draw order, bottom to top: shadow, feet, arms, body, shirt body, sleeves, portrait disc, portrait, ring, eyes, mouth.

## Overlap and pivots

Sheet pixels. The joint sits on the overlap, not in empty space.

- Shirt hem covers the feet from y 593 through y 646.
- Sleeves cover the top of each mitten. Mittens become visible at about y 444.
- Head overlaps the collar. Collar line is the chin at y 397.
- Foot pivots: left (158, 593), right (313, 593). Top center of each foot.
- Mitten pivots: left (56, 444), right (416, 445). Top center of each visible mitten.
- Sleeve pivots sit higher, where the sleeve meets the torso, near y 380. Match that seam to the front figure.
- Body pivot for bounce and sway: (236, 673), the sole line. The pose sheet keeps the feet as the ground contact.
- Eye pivot: (236, 284), the midpoint of the two arcs.
- Ring and portrait pivot: (236, 498), parented to the shirt. The chest window stays on the shirt in every pose.

## Color

Use the swatches printed on the sheets. The PNG head samples near `#FE8D13` because the sheet is a painted raster. The labeled production fills are:

- Body, arms, feet: `#FF8A00`
- Shirt and sleeves: `#F7F4FF`
- Ring: `#FF3B3B`
- Portrait disc: `#C5C2DB`
- Eyes and mouth: near black

Parts-sheet alternates, same geometry: body `#4DA3FF` or `#9B7BFF`. The shirt stays `#F7F4FF`. Only the body fill changes. Do not recolor the portrait image.

## Rive import minimum

After the master exists as real vectors:

- One artboard, transparent ground, each part named and separated as listed above.
- Node origins at the pivots above. Do not leave the origin at the path center.
- Fills for body, shirt, sleeves, limbs, disc, and shadow. Eyes may be round-cap strokes.
- Portrait is a clipped image slot plus the vector placeholder. No linked demo photo.
- No filters. No mesh. No second file per color.
- The artboard must fit the Party Pose on `concept-poses.png` without clipping.
- Import check, when a later mission allows it: neutral, one arm raised, one recolor, one portrait swap. That is a feasibility test, not a dance loop.

## Component boundaries

This is the intended split. It is not implemented here. The game runtime was not changed.

The show already has one mutable owner, `WorldDirector`. `makeCharacter` builds 20 roster records. Each record holds instance fields: `user`, `alias`, `trait`, `color`, `shape`, `seed`, `pose`, `mood`, `lastActive`, `specialUntil`. `project()` copies those records out. Shared show state is the queue, the current event, and the clock. That boundary stays.

The stage today draws one dancer. `screenActiveCount` is 1. One portrait badge is applied to that single stage. A second viewer cannot keep a separate portrait until a later render pass. Do not solve that by copying the master file per viewer.

When a real master exists:

- The master is the only geometry: paths, pivots, draw order, default fills, expression shapes.
- Each roster slot keeps identity, portrait source, body color, motion phase, and reaction.
- A geometry edit is made on the master and then shows on every instance.
- A portrait, color, phase, or reaction write touches that slot only.
- The current director remains the roster owner. Do not add a second director, a state library, or a component framework.

## Files that are not the master

| Path | Why it is not source |
| --- | --- |
| `design/characters/orange-buddy/orange-buddy.svg` | Rounded rectangles. Rejected construction. |
| `design/rive/orange-buddy/scene.rml` | Same rectangle construction, already in Rive. Not the selected shape. |
| `design/characters/orange-buddy/neutral/` | Traced front view. External demo JPEGs. Shape was not approved. Sleeve and hem still miss the sheet. |
| `design/characters/orange-buddy/fidelity-01/orange-buddy.svg` | Editable and vector-only. ART_FIDELITY_BLOCKED. Crown, chin, mitten tips, and feet miss the sheet. Sleeves are inside the shirt path. The body path is the visible head, not the hidden torso. No pivots. |
| `design/rive/blob-groove/` | Different glossy character. |
| `public/assets/club/tee/` | Temporary on-stage hoodie. Not Orange Buddy. |

V2-VECTOR-01, V2-VECTOR-02, and V2-FIDELITY-01 stay rejected or blocked. Their evidence stays where it is. None of it is approved artwork.

## Next ready action

The owner rejected that candidate. A vector-editor correction was not possible in this session: no controllable editor is installed. See the CHARACTER-ART-PRODUCTION-01 note in `CHECKPOINT.md`. Stop before Rive.
