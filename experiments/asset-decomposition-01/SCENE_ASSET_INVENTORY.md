# Scene asset inventory — 2026-11-14

Basis: owner-approved full-club master and all eight PNGs in `experiments/full-environment-asset-rebuild-01/assets/`. Classification describes intended runtime use, not a claim that a clean asset exists. Items may have more than one classification where a foreground split is needed. The master and asset sheets are visual references, not production atlases.

| Component | Classification | Existing source / status | Remaining production work |
|---|---|---|---|
| Dark backing and continuous isometric floor | Static background | `floor-base.png`, including baked lights and crown | Calibrate ground geometry; separate animated light effects if needed |
| Left and right three-level wings, windows, roof trim and structural columns | Static background | Grouped in `architecture-layer.png` | Split modules/levels and reconstruct hidden surfaces |
| Balcony railing fronts | Foreground occluder | Baked into architecture | Independent alpha fronts, elevation and validated actor layering |
| Rear stage, stairs, DJ booth, truss, loudspeakers and neon wordmark/crown | Static background; independent sprite | Grouped in architecture | Separate booth, lights, speakers and stage edges as needed |
| Hanging ring, beams, LED panels, neon edge lighting, floor highlights and shadows | Lighting or animation layer | Baked into architecture and floor | Independent masks, loops, blend and light consistency |
| Three VIP curved sofas, gold arches, seat cushions and trim | Interactive object; independent sprite; foreground occluder | Grouped in `vip-layer.png` with tables and signs | Separate one sofa into seat/back and front; establish collision/anchors; repeat only after proof |
| Cocktail tables, bottles, glasses and lamps at each lounge | Independent sprite; decorative non-interactive artwork | Grouped with VIP sofas | Independently bounded sprites, optional interaction semantics later |
| VIP sign, separate couch, stanchions and ropes | Decorative non-interactive artwork; foreground occluder | Grouped with VIP layer | Separate sign, ropes and front masks |
| Long bar countertop, back shelves, bottles and lights | Interactive object; independent sprite | Combined in `continuous-bar.png` | Back shelves/counter and hidden surfaces must be separated and reconstructed |
| Bar fascia/counter front | Foreground occluder | Baked into bar | Separate aligned front mask/layer |
| Bar stools and stool shadows | Independent sprite; interactive object | Baked into bar | Independent stool, ground anchor, approach and collision |
| Palms, hanging vines, planters and flowers | Decorative non-interactive artwork; foreground occluder | Grouped in `vegetation-layer.png` and entrance | Separate per plant and split foreground overlaps |
| Entrance arch, crown, doors, side facade, lamps and carpet | Static background; foreground occluder | Grouped in `entrance-foreground.png` | Separate doorway/backdrop/front walls, carpet, lamps and door state |
| Exterior floor, runway, border lights and plants | Static background; lighting or animation layer | Partly baked into floor and entrance | Split walkway lights and exterior props |
| DJ, bartenders, doormen and lounge patrons | Independent sprite | No staff in the empty scene | Existing approved visual sheet is reference; future character production out of scope |
| Viewer-linked characters and profile heads | Independent sprite | Existing earlier experiment has a candidate body/head | Use existing sprite only as test fixture; no new characters in this mission |
| Background balcony silhouettes | Decorative non-interactive artwork | Master depicts people; current empty layers contain none | Add only under later authorized mission; never count as simulated actors |
| Spotlight, gift, confetti, other show effects | Lighting or animation layer | No extracted runtime effect | Separate future FX assets; not in this proof |
| Collision shapes, floor level, bar/sofa approach and seat/service anchors | Interactive object metadata | Prior experiment uses different geometry; not calibrated for this scene | Define candidate world transform, anchors and conservative footprints; test with fixtures |

`empty-source.png` and `shell-floor.png` are intermediate composite sources, not runtime-ready components. Existing extracted layers have at most a transparent-channel check, not full alpha edge or hidden-surface validation. No new feature or LIVE integration is authorized by this inventory.
