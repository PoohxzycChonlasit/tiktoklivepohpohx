# East Lower Source-Layer Inventory

All six editable SVGs use `viewBox="0 0 941 1672"`, transparent pixels outside their authored shapes, and the existing East Lower projection. They are independent source files and can be rendered one-by-one by the browser board.

| Order | Source layer | Main content | Composition ownership |
|---:|---|---|---|
| 1 | `assets/east-lower/00-rear-wall.svg` | Sloped recessed wall plane, surface tint and shallow panel texture | Covers only the rear wall portion of the lower bay |
| 2 | `assets/east-lower/01-windows.svg` | Five arched window units, mullions, glass, small warm/cool highlights | Glazing on the wall; independent replacement/edit point |
| 3 | `assets/east-lower/03-architectural-trim.svg` | Side piers, gold/magenta/cyan edge trims and corner ornaments | Bay-to-facade edge and neon trim detail |
| 4 | `assets/east-lower/02-deck-surface.svg` | Isometric tile plane, reflected light and clipped grid | Walking/standing surface on existing art/support quad |
| 5 | Existing actor sprites 8 and 12 | Current runtime bodies and portrait-head rigs | Redrawn at existing role anchors; actor 8 alternative is a separate design-only view |
| 6 | `assets/east-lower/04-foreground-railing.svg` | Single open gold/magenta rail with repeated balusters and infill ornament | Drawn in front of the guests |
| 7 | `assets/east-lower/05-structural-fascia.svg` | Closed deck-front fascia, brackets and continuous neon detail | Structural lower edge; drawn after railing |

`evidence/ncc-04f-source-feasibility-layer-*.png` contains separate RGBA exports at 941×1672. These are convenience exports from editable SVG source, not replacements for those sources.

## Shared upper-bay compatibility record

The module does not redraw East Upper. The source geometry continues to define actor 6 at W(25,13) and actor 10 at W(25,16), elevation 2. `calibration.json` records both feet, support containment, existing upper art quad and front rail datum. Any future upper-bay artwork must be fit-tested at these fixed anchors before the existing geometry can be altered.
