# East Lower authored art source — 04F-09

The existing 941×1672 architecture source is a flattened facade: the East Lower windows, railing, and fascia are painted into the same PNG. The five files in `source/` are kept separate; the concept image is not drawn in the runtime.

## Runtime assembly

The editable SVG substrate covers the baked pixels at the lower bay sill. Three independent transparent source layers are registered with the same concept-to-reference affine transform. The authored deck polygon is the source concept's visible standing plane, transformed into the scene reference coordinate system. The renderer maps the existing fixed Director actor world coordinates onto that plane, then draws the one connected rail in front of the guests.

The exact order and transform are in `asset-manifest.json`. Runtime art uses no background flatten, crossfade, camera offset, or new simulation state. The PNG layers are original local artwork candidates with true RGBA channels. The SVG substrate is directly editable. Source concept: `source/east-lower-bay-concept.png`.

## Review boundary

This artwork is a candidate that must be reviewed in the actual scene. It does not replace the approved full-club master, and the owner has not approved it. If the scene integration shows a hard seam or style mismatch, revise this bay before applying it elsewhere.
