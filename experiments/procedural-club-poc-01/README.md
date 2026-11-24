# Procedural club proof

Isolated experiment for PROCEDURAL-CLUB-POC-01. This page is not the Studio, not a visual lock, and it does not connect to LIVE.

The server on port 4183 must be started from the repository root so this folder stays at its subpath. The Studio on port 4173 is a different process. Leave it running.

```
python -m http.server 4183 --bind 127.0.0.1
```

Open `http://127.0.0.1:4183/experiments/procedural-club-poc-01/`.

Keys `1`, `2`, and `3` are idle, walk, and dance. Arrow keys and WASD walk on the screen axes derived from the camera. The Pixel size button cycles 1, 2, and 3. Size 1 is the smooth image. Sizes 2 and 3 render smaller and scale up with nearest filtering.

`?fill=1` uses the whole viewport. `?anim=idle|walk|dance` and `?pixel=1|2|3` set the opening state.

The camera is orthographic. Elevation 30° and azimuth 45° are the pair that matches the project ground step: one world unit of +X is (32, 16) screen pixels at zoom 1, and one world unit of +Z is (−32, 16). Zoom is `3 * viewHeight / 1920`.

See `OWNER_REVIEW.md` before treating any number here as a production decision.
