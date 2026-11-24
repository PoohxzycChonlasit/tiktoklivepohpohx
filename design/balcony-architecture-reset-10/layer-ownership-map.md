# East Lower proposal — editable layer ownership

All groups are in `east-lower-proposal-layers.svg` with a shared 1200×800 viewBox. The two guest figures in the PNG concept are illustrative only and are not part of the SVG or character catalog.

| Draw order | SVG group | Owns | Must not own |
|---:|---|---|---|
| 1 | `layer-rear-wall` | deep violet wall mass, structural side returns and recess | deck top, windows, actors |
| 2 | `layer-window-system` | arched window frames, panes and interior glow | wall silhouette, rail |
| 3 | `layer-inset-deck` | continuous usable floor plane inside the returns | fascia, rail, collision authoring |
| 4 | `layer-structural-fascia` | underside and edge joining the existing horizontal facade band | deck surface, upper bay rail |
| 5 | existing actor render layer | two current fixed East Lower guests (IDs 8 and 12), if the bay is later approved | any new simulation or movement |
| 6 | `layer-single-front-railing` | one open-edge rail and structural posts; intended lower-body occlusion | duplicate rear rail or full-body mask |
| 7 | `layer-foreground-trim` | end-pier caps and the small fascia return that ties the bay to adjacent facade | broad patch masking the old raster |

The SVG groups are separate and named. They express ownership and attachment relationships for design review; they are not registered in the runtime manifest.
