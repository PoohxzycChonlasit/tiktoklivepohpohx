# PROCEDURAL-CLUB-POC-01 — owner review

Status: stop for owner review. This is not a visual lock. The Studio, World Director, `public/`, and LIVE overlay were not changed.

## Recommendation

Do not adopt this method as the replacement for the Studio, and do not switch visual production onto procedural capsules.

Keep the experiment as a projection sandbox only. The orthographic camera matched the existing 32×16 ground step in a real browser. The picture itself is still a lighted prototype: one room corner, one booth, one adult. It is readable enough to judge the method. It is not the booth finish, and it is not a reason to retire painted stills.

Do not claim support for 50–70 characters. One character was measured.

The open painted-adult review is unchanged. No image was generated for it in this mission.

## What the browser showed

Headless Chrome, device pixels, 13 Nov 2026. Hardware already on this machine: Windows 11, i7-8700, RTX 5060. The page was served from `http://127.0.0.1:4183/experiments/procedural-club-poc-01/`. Console exceptions: none.

| Check | 1080×1920 | 360×640 |
| --- | --- | --- |
| Zoom | 3 | 1 |
| Ground +X step | (96.0, 48.0) px | (32.0, 16.0) px |
| Ground +Z step | (−96.0, 48.0) px | (−32.0, 16.0) px |
| Step error | under 0.001 px | pass |
| Head span of a point at 74.24 game px | 222.72 px | 74.24 px |
| Projection | pass | pass |

The head span is the camera mapping of that height. It is not a certified measurement of the skull mesh, and it is not painted into the picture as a lock. The readout on the screenshot is the test overlay.

Walk check, after the projection sample: 0.40 s of input along (1, −1) moved 0.50 world units, movement alignment 1.00, nose-versus-travel 0.99995. Idle is the large and the mobile plate. Dance is the extra 1080 plate; the pose is a capsule swing with one arm out.

Plates:

- `evidence/LOOK_1080x1920.png` — idle, pixel size 2
- `evidence/LOOK_360x640.png` — idle, pixel size 1
- `evidence/LOOK_DANCE_1080x1920.png` — dance, pixel size 2

At 360, pixel size 2 had already collapsed the figure into a dark block, so the delivered mobile plate uses the smooth setting. Jacket, shirt, navy legs, gold shoes, floor tiles, and the booth neon can be told apart. The face is only a few pixels. At 1080 the same clothes and the booth (speakers, deck, jog wheels, magenta lip) read. A 6×4 section is a wide diamond, so a tall 9:16 frame keeps a large dark field above and below it.

## Performance

One character, one room, headless Chrome, 72 frames. `gpuFrameMs` is one `EXT_disjoint_timer_query_webgl2` sample around a single world-plus-present pass. Draw calls and triangles are the world pass, taken before the fullscreen quad.

| | POC 1080 | POC 360 | Studio, historical, not remeasured |
| --- | --- | --- | --- |
| Frame p50 | 16.7 ms | 16.7 ms | 16.7 ms |
| Frame p95 | 16.9 ms | 16.8 ms | 16.8 ms |
| GPU | 0.159 ms | 0.054 ms | 2D paint p50 2 ms, p95 2.9 ms, n=40 |
| World draws | 86 | 86 | not this scene |
| Triangles | 12,294 | 12,294 | sprite renderer |
| Geometries / textures | 67 / 5 | 67 / 5 | |
| JS heap | 7.1 MB | 10.8 MB | |

Both frame times are the display interval. They say this one scene did not miss 60 Hz in that Chrome. They do not say the procedural scene is cheaper or more expensive than the Studio. The Studio number is an older 2D paint sample. An earlier POC note that reported about 1,078 ms of GPU time was one query wrapped around the whole sample and is discarded.

World Director’s character cap remains 20. This test does not move it.

## Inventory

`MANIFEST.json` lists the modules, the 27 shared materials, the two runtime canvases, the three procedural poses, three r160 (MIT, 1,272,972 bytes, vendored), and the evidence files. No paid API. No third-party scene or source was copied.

## What this does not authorize

No change to `public/`, live manifests, the historical visual lock, or Git. No deploy and no LIVE connection. Passing this review would still only be a decision about the method. It would not be a sprite and it would not be a visual lock.
