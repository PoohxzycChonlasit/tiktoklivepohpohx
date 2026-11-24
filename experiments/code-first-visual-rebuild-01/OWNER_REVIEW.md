# CODE-FIRST-VISUAL-REVISE-01 — owner visual review

The previous owner verdict on this preview remains **REVISE**. These plates close that repair round. They are not a visual acceptance. Tests do not decide the picture.

Look here:

`http://127.0.0.1:4183/experiments/code-first-visual-rebuild-01/`

Studio stays the Monday baseline. This page does not replace it.

## Plates

Newest, for the six-point look:

- `evidence/LOOK_IDLE_1080x1920.png`
- `evidence/LOOK_DANCE_1080x1920.png`
- `evidence/LOOK_WALK_1080x1920.png`
- `evidence/LOOK_DANCE_360x640.png`
- `evidence/MEASUREMENTS.json`

Comparison copies, not the review set:

- `evidence/before/` — the plates behind the original REVISE. Block bodies, empty aisle, five neon pads.
- `evidence/mid/` — the interrupted repair. The DJ was hidden behind the booth wall, the gold belt read as a floating ring, the guest's feet were off the floor, and the bar ran off the right edge.

## What changed in this round

The same preview folder. The same camera, the same three demo people, the same read-only snapshot.

1. The DJ stands behind the decks again. Headphones and both arms are in the booth at 1080 and at 360.
2. The gold belt is a band on the jacket, with a small buckle. The wide ring is gone.
3. The seated guest's shoes meet the floor. Measured sole height is 0.021 world units. The hero's idle sole is 0.044 and the DJ's is 0.030. The pass band is 0.05. None of the three soles are below 0.
4. The bar, both stools, and the bottle shelf sit inside the 1080 and 360 frames.
5. The dance floor runs from the dancer toward the caption. The five neon pads are gone. Booth, chair, bar, and floor read as one cluster.
6. At 360 the dancer still reads as hair, jacket, two arms, two legs, and two feet. The face is only a few pixels.

Idle, dance, and the labeled walk are still local demonstrations. The walk caption still says it is not world navigation.

## Six-point evidence

| Point | What the plates show | What is still wrong |
| --- | --- | --- |
| DJ in the booth | Head, headphones, and torso are behind the decks in all four plates | The console hides the legs. The hands are near the platters, not a finished performance pose |
| Waist and belt | Buckle sits on the jacket. No floating ring | The waist is still a simple band, not tailored clothing |
| Seated feet | Guest shoes are on the floor in the idle, dance, and walk plates | The sit is a posed rig on a chair, not a director seat assignment |
| Bar in frame | Counter, gold top, stools, bottles, and lamp are inside both frame sizes | The bar is a short counter. It does not continue off-screen by design |
| Empty dark space | The lower portrait is the dance floor and the caption, not a blank aisle | Dark checker still surrounds the cluster. Black remains above the corner neon. The locked 32×16 zoom keeps the adults small |
| Adult at 360×640 | Hair, shoulders, jacket, arms, legs, and shoes separate the dancer from the chair and the DJ | The body is still cylinders and spheres. It is readable. It is not a polished illustration |

## Measurements

Chrome, device scale 1, this machine. Three figures. n=72 frames after warmup.

| Check | Judged REVISE plates | This round |
| --- | --- | --- |
| Ground step at 1080×1920 | (96, 48) and (−96, 48) | Same, error under 0.001 px |
| Ground step at 360×640 | (32, 16) and (−32, 16) | Same, error under 0.001 px |
| Head span | 222.72 px and 74.24 px | Same. This is the camera mapping of the 74.24 design point |
| Walk travel / facing | 0.475 / 1.0 | 0.475 / 1.0 |
| Hero sole | 0.004 | 0.044, lifted to clear the floor tiles |
| Guest sole | not separately recorded | 0.021 |
| DJ sole | not separately recorded | 0.030 |
| Frame p50 / p95 | 16.7 ms / 16.8 ms | 16.7 ms / 16.8 ms on every plate |
| Draw calls / triangles | 178 / 5,790 | 238 / 16,762 |
| Meshes / geometries / reuse | 178 / 92 / 86 | 242 / 98 / 144 |
| Shared character geometries | 24 | 34 |
| Instanced meshes | 2 | 5 |
| One-frame GPU query | 0.69 ms, then 3.2 ms | 0.26 ms to 3.99 ms across the four captures |

Reuse went up. Draw calls and triangles also went up, because the booth, chair, bar, and floor have more pieces. The frame time stayed on the 60 Hz cadence for this three-person scene. That does not say what twenty people would cost. The GPU query is not a steady average.

The live caption on these plates is `AUTOPILOT: STANDBY`, clock `00:06`, focus `ไอ้ส้มจี๊ด`, roster 20. The preview did not start or stop the show. The hero jacket mixes a small amount of that focus color into plum (`heroJacketMix` 0.18). The earlier 0.4 mix pushed the jacket out of the plum family.

## Limits

- The finish is still procedural primitives. A PASS on readability would not be a Visual Lock.
- Floor positions for the twenty roster characters are not in `no-chill-world/v1`. These three people stay on authored demo anchors.
- Pixel mode exists and is off.
- Pause, music, voice, and LIVE were not part of this repair.
- Nothing under `public/`, `server/`, or the historical proofs was edited. Nothing was committed or deployed.

## Decision asked

PASS, REVISE, or REJECT from these four plates.

A PASS would still leave the Studio overlay as the show. A REVISE should name which of the six rows still fails. The component hierarchy is the same one: `theme.js`, `materials.js`, `room.js`, `character.js`, `snapshot.js`, `main.js`.
