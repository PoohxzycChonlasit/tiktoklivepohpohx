# Orange Buddy master

**Status:** visually rejected by the owner. This file is not approved artwork and it is not a rig.

The editable source is `orange-buddy.svg`. Coordinates are `concept-mascot.png` sheet pixels. The viewBox `8 168 460 542` matches `evidence/character-source-01/front-neutral-crop.png`.

Paths were drawn from the front-figure measurements in `design/characters/orange-buddy/source-handoff/README.md`. The raster was not auto-traced. Right arms, sleeves, feet, and the right happy eye are mirrors of the left shapes: `translate(472 0) scale(-1 1)`, which reflects across x = 236.

## What to review

`evidence/orange-buddy-master/neutral.png` is the neutral front, pivots hidden, on white. `comparison.png` places that render beside the front crop. The labeled fills are the sheet swatches (`#FF8A00`, `#F7F4FF`, `#FF3B3B`, `#C5C2DB`). The painted PNG is slightly different, so a pixel score is not approval.

Known residuals left for that review: the outer foot corners begin a little inside the reference, and the inner edge of each mitten is a few pixels narrower around the cuff.

## Layers

Draw order, bottom to top: `#shadow`, `#feet`, `#arms`, `#body`, `#shirt`, `#sleeves`, `#portrait`, `#ring`, `#faces`.

| Id | Geometry |
| --- | --- |
| `#body-head` | Visible head. Ellipse through the cheeks, chin tuck below y 352. |
| `#body-torso` | Hidden torso. Overlaps the chin and ends inside the shirt. Same body fill. |
| `#shirt-body` | Torso panel only. |
| `#sleeve-left` | Separate sleeve. `#sleeve-right` is the mirror. |
| `#arm-left` | Complete mitten, including the cap under the sleeve. |
| `#foot-left` | Complete foot, including the top under the hem. |
| `#portrait-disc` | Disc `#C5C2DB`. |
| `#portrait-bust` | Placeholder bust. Clip is `#portrait-mask`, a circle at (236, 498) r 66. |
| `#ring-stroke` | One circle, r 73, stroke 14. |
| `#expr-happy` | Default face. Two upward arcs, no mouth. |
| `#pivots` | Cross markers. `display: none` on the neutral render. |

`#expr-excited`, `#expr-surprised`, `#expr-wink`, and `#face-library` are in the file and hidden. Happy is the front figure. The library holds the parts-sheet eye pairs (`#eyes-line`, `#eyes-soft`, `#eyes-joy`) and mouths (`#mouth-o`, `#mouth-smile`, `#mouth-soft`, `#mouth-open`, `#mouth-wave`, `#mouth-flat`).

## Pivots

Sheet pixels. Markers live in `#pivots`.

| Marker | Point |
| --- | --- |
| `#pivot-body` | 236, 673 |
| `#pivot-foot-left` | 158, 593 |
| `#pivot-foot-right` | 313, 593 |
| `#pivot-arm-left` | 56, 444 |
| `#pivot-arm-right` | 416, 445 |
| `#pivot-sleeve-left` | 118, 384 |
| `#pivot-sleeve-right` | 354, 384 |
| `#pivot-eyes` | 236, 284 |
| `#pivot-portrait` | 236, 498 |

## Color, portrait, expression

Default fills are presentation attributes, so the file renders where CSS variables do not. One geometry serves every viewer:

- Add `tone-blue` or `tone-purple` on the root to recolor `.fill-body` to `#4DA3FF` or `#9B7BFF`. The shirt stays `#F7F4FF`.
- Any other body color is a stylesheet rule on `.fill-body`. Shirt, ring, disc, bust, and ink use `.fill-shirt`, `.fill-ring`, `.fill-disc`, `.fill-bust`, and `.ink`.
- Replace the contents of `#portrait-bust`. Keep it inside `#portrait-mask`. Do not recolor that bust for a body-color swap.
- Show one face group and hide the others. Do not add a second head.

The game runtime was not changed. Do not import this file into Rive until the owner accepts the neutral front.
