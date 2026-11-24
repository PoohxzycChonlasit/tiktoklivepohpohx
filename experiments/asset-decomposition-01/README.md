# Asset decomposition proof

**Mission:** `ASSET-DECOMPOSITION-01`  
**Assessment:** **REVISE** — useful isolated render proof, not yet production-ready assets.

## Preview

From the repository root, run:

```powershell
python -m http.server 8794 --bind 127.0.0.1
```

Open <http://127.0.0.1:8794/experiments/asset-decomposition-01/>. The local preview was served successfully (HTTP 200). Its test bench shows the walking fixture behind the shelves/counter, in front of the counter, and a seated fixture between the sofa back-seat and front-arm layers. **Replay** loops through three fixed presentation segments. This is a read-only renderer fixture: it does not call or modify the World Director, and it does not implement collision, pathfinding, occupancy, or a new simulation.

The behind and front segments animate the existing walking sprite along separate fixture paths. Switching between phases is not a continuous route through the furniture. The seated figure uses an existing project sprite. No new character art was produced.

## First proof assets

| Group | Rendered layers | PNG dimensions | Purpose |
|---|---|---:|---|
| Bar | `bar-shelves.png`, `bar-counter-top.png`, `bar-fascia.png`, `bar-stool.png` | 1439×1093 for the three counter layers on the same registered canvas; 1086×1448 for stool | Rear shelf; counter top and fascia in front of the behind-counter fixture; independent stool sprite |
| VIP sofa | `sofa-back-seat.png`, `sofa-front.png` | 1536×1024 each | Back and seat behind the seated fixture; near/front arm in front |

`bar-counter-front.png` and `sofa-complete-source.png` are retained intermediate reconstruction sources. They are not drawn in the proof. All active layers are RGBA PNGs. The image validator confirms transparent corners and an internal alpha≥32 bounding box. This is a basic edge check, not proof that every low-opacity fringe is clean or that hidden faces are complete.

The PNGs were independently reconstructed from the existing approved-direction bar and VIP artwork so the required layers could be separated. They are not simple crops of the flattened objects. Independent reconstruction can alter details and registration, however; no editable layered source was produced, and exact alignment, seams, hidden surfaces, and fidelity have not passed visual review.

## Inventory and metadata

- [Full scene inventory and remaining component work](./SCENE_ASSET_INVENTORY.md)
- [Layer, projection, anchor, approach, and candidate collision metadata](./asset-manifest.json)
- [PNG alpha and bounds report](./evidence/alpha-report.json)

The bar and sofa anchor coordinates and collision polygons in the manifest are **illustrative candidates**, not calibrated measurements or runtime collision geometry. Stools have fixture-only screen placements. The proof uses a 2:1 projection in a separate canvas and does not establish compatibility with the authoritative game world. Recalibration and validation against the silhouettes and existing director projection are still required.

## Browser evidence

Captured from the local browser renderer at the stated physical image sizes:

- Bar actor behind: [1080×1920](./evidence/behind-1080.jpg)
- Bar actor in front: [1080×1920](./evidence/front-1080.jpg)
- Seated actor and sofa occlusion: [1080×1920](./evidence/seated-1080.jpg)
- Seated actor and sofa occlusion: [360×640](./evidence/seated-360.jpg)
- Phase sequence: [fixture replay GIF](./evidence/fixture-replay.gif)

No browser console warnings or errors were observed during the preview. These images demonstrate layer order in the proof renderer only; they are not a full-club composition or director-driven gameplay replay.

## Checks

- Asset validator: six active layers passed RGBA, transparent-corner, and alpha≥32 internal-bounds checks.
- New geometry tests: 2 passed; they cover the fixture's 2:1 anchor projection and candidate anchor placement relative to candidate rectangles. They do not validate silhouettes or runtime collision.
- Existing selected regression suite plus new tests: **59 passed, 0 failed** across director/bar, runtime, LIVE MVP, Studio, party canvas, loopback, TikFinity, and existing 2D geometry/avatar tests.
- Browser preview: HTTP 200; screenshots verified at exactly 360×640 and 1080×1920 physical pixels.

## Why this is REVISE

The layer split and browser depth proof are present, but production acceptance is not established. The scene uses a floor-only test bench; the bar/sofa layers have not been calibrated against the master geometry; the candidate collision and anchors are not authoritative; independent reconstruction may leave seams or inconsistent hidden surfaces; alpha checks do not exhaustively find faint edge leftovers; and the fixture does not exercise the existing director's real movement or seating contract. Review and correction of these two asset sets should happen before decomposing or producing more assets.
