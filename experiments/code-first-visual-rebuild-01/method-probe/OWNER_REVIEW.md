# ART-METHOD-PIVOT-01 — owner visual review

Recommendation: **PIVOT AGAIN**.

This is not a visual pass. The projection test, the foot test, and the frame-time sample do not decide the picture. A later pass would still not swap `public/overlay/`.

## Plates

New method, one adult and one lounge chair:

- `method-probe/evidence/METHOD_IDLE_1080x1920.png`
- `method-probe/evidence/METHOD_DANCE_1080x1920.png`
- `method-probe/evidence/METHOD_IDLE_360x640.png`
- `method-probe/evidence/METHOD_DANCE_360x640.png`
- `method-probe/evidence/MEASUREMENTS.json`

Old method, left untouched:

- `evidence/before/` — the plates behind the original REVISE. Block bodies, empty aisle, five neon pads.
- `evidence/LOOK_IDLE_1080x1920.png`, `LOOK_DANCE_1080x1920.png`, `LOOK_WALK_1080x1920.png`, `LOOK_DANCE_360x640.png` — the closed repair. Cylinder and sphere bodies in the club layout.

Preview: `http://127.0.0.1:4183/experiments/code-first-visual-rebuild-01/method-probe/?routine=dance`

Idle is `?routine=idle`.

## What this method is

The probe stays inside `experiments/code-first-visual-rebuild-01/method-probe/`. It uses the existing Three.js r160 build and the existing `createIsoCamera` / `frameCamera` path. It does not change `projection.js`.

Shared builders in `src/construct.js`:

- `beveledPanel` and `beveledSlab` — extruded rounded rectangles with a bevel, used for the jacket, the shirt, the shoes, the seat, and the plinth
- `jacketShell` — one tailored jacket outline with a neck opening
- `turned` — lathe profiles for the head, hair cap, limbs, hands, and chair legs
- `tube` — gold welt, hair lock, fringe, mouth, brow, stage ring
- `sweep` — chair back and both arms, a rounded profile carried along a curve

`src/materials.js` keeps one material per theme role. `overrideMaterial` makes a second upholstery for the seat only. Global plum is `#6e2448` on the back and arms. The seat is `#c45a86`. The same gold role is on the buckle, the shoe welt, the chair welt, the leg ferrules, and the stage ring.

`src/rig.js` is one pivot set. Idle and dance write rotations on those pivots. Both feet stay on the floor in idle. In dance the left sole stays down and the right foot lifts.

## What the pictures show

At 1080 the adult reads as hair with a side mass, a face, a jacket with a light collar and one gold button, two arms, dark trousers, and shoes with a light sole. The dance pose lifts one knee and opens the arms. The planted sole is at 0.012 world units. The lifted sole is at 0.090. The nose is closer to the camera than the nape.

The chair seat reads as a lighter tufted cushion. The back still reads as a flat dark slab. The arms and legs are small against that slab. It is not yet a premium lounge chair.

At 360 the same pair sits in the middle of the portrait. The hair, jacket, arms, and the pink seat can be named. The face, the gold welt, and the chair legs cannot. The locked camera keeps the crown at 74.24 px tall at zoom 1, so the miniature stays small in the 640 px frame.

## Measurements

| | Old club, judged REVISE | Closed repair | This probe |
| --- | --- | --- | --- |
| Subject | full preview | full preview | 1 adult, 1 chair, 1 plate |
| Draw calls | 178 | 238 | 130 |
| Triangles | 5,790 | 16,762 | 32,900 |
| Geometry reuse | 86 | 144 | 23 |
| Frame p50 / p95 | 16.7 / 16.8 | 16.7 / 16.8 | 16.7 / 16.8 |

Reuse here is 67 meshes on 44 geometries. The builder cache holds 42 geometries, with 5 repeat builds and the rest shared by using the same geometry on both sides. Materials: 16 roles and 1 override.

Projection at 1080: zoom 3, ground step (96, 48) and (−96, 48), head span 222.72. At 360: zoom 1, ground step (32, 16) and (−32, 16), head span 74.24. Both pass.

Frame sample is 72 frames. p50 is 16.7 ms and p95 is 16.8 ms on every plate. The dance 1080 sample has one 150 ms hitch; the p95 stays 16.8 ms.

## Effort

Backup, then this folder only. Wall clock from the backup at 20:57 to the last plates at 21:17, about 20 minutes, plus this note. Nine modules, 1,175 lines: `construct.js` 246, `adult.js` 344, `chair.js` 137, `main.js` 113, `prove.js` 100, `plate.js` 61, `materials.js` 88, `rig.js` 49, `theme.js` 37.

The backup of the preview before this folder existed is `F:\Projects\NO_CHILL_CLUB_CODE_FIRST_PREVIEW_2026-11-13.zip`, 7,288,102 bytes, SHA-256 `A144E7257CDFBAB32FC39E67BC31D57F038B976D4999876F78B9EBAEC3C7FB3B`, 32 entries. It does not contain `method-probe/`. The Monday Studio zip was not opened.

## Why pivot

The seat pattern and the jacket shell are ahead of the cylinder body. The chair back is not. The sweep added a curved profile and a bevel, and at this scale that volume still reads as a flat slab. Triangle count went to 32,900 for two objects, above the whole closed club at 16,762, without a clearer chair.

Keep the calibrated camera, the theme roles, the single rig, and the one local override. Do not promote this sweep as the chair finish, and do not build the club or a crowd from it.

Stop here for a visual judgment.
