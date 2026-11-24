# Four-bay isometric balcony architecture plan

## Current source limitation

The approved architecture source is one flattened transparent PNG (`architecture-layer.png`, 941×1672). It contains facade, windows, balcony rails, trim and lighting in the same pixels. East Lower has no independently exposed deck plane or opening that can hold human-scale standing guests. The 04F-09 candidate added a protruding deck and a second rail on top of those baked pixels; the owner rejected that result. The new proposal therefore treats each bay as a replacement architectural module, not an overlay on the flattened pixels.

## Shared system for all bays

Use one isometric module, mirrored for West/East and vertically repeated for Upper/Lower:

- **Facade datum:** all bay rear walls align to the existing window/facade plane. A bay is recessed into that plane between structural side returns.
- **Depth:** clear usable deck depth is normalized to 0.34–0.40 of one facade-bay width. Keep at least 0.08 bay-width clear at the rear and ends. These are proposal ratios, not measured world units.
- **Elevation:** Upper/Lower heights follow the existing horizontal facade bands. The deck top sits on the corresponding band datum; the fascia thickness is contained within that band and does not project beyond the club's existing facade silhouette.
- **Floor:** a continuous, visibly tiled deck plane joins the rear wall threshold and is bounded by structural returns. Guests stand on this plane; they do not stand on a window sill, rail cap, trim or foliage.
- **Open edge:** one railing follows the bay's open isometric edge and turns into its side returns. Rail posts are structural, spaced consistently, and share the same restrained gold top rail, magenta uprights and violet shadow used by the approved master.
- **Facade connection:** each bay has two wall returns/piers and a continuous underside/fascia connection to its neighbors. No floating slab, broad front lip, extra generic rectangle or duplicated old rail.
- **Mirroring:** East and West use mirrored geometry and lighting; upper/lower reuse proportions while respecting their own facade datum and silhouettes. Do not mirror glow direction or crowd-facing signage blindly.
- **Plant clearance:** planter collision/visual volume remains outside each deck's usable polygon. Keep a clear inset for large costumes and portrait heads.

## Four-section mapping

| Bay | Proposed orientation | Required visual proof |
|---|---|---|
| West Upper | mirrored East Upper, behind the same wall datum | deck, side returns, one rail, wall/window transition |
| West Lower | mirrored East Lower module, joined to lower facade band | visible deck depth, fascia continuity, no overlap with palm/ground floor |
| East Upper | existing upper datum and balcony module | no overlap with the lower bay; continuous upper rail silhouette |
| East Lower | first prototype only | integrated wall/windows, inset deck, fascia, one rail, foreground trim, two scale figures |

## Scale and approval gates

All dimensions remain normalized until the owner accepts one bay's architecture and the facade source is decomposed/re-authored. No world-coordinate, collision, floor-support or actor-anchor changes are included. If accepted, implementation must replace the affected baked facade region as a complete source composition and then validate the registered scene separately; simply layering the SVG over the PNG is not an approved integration method.
