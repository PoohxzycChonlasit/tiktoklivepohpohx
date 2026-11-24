# CODE-FIRST-VISUAL-REBUILD-01

Isolated visual preview for NO CHILL CLUB. The Studio renderer, World Director, and loopback server are unchanged. This page does not become the show until the owner accepts the picture.

Open:

`http://127.0.0.1:4183/experiments/code-first-visual-rebuild-01/`

The static server on port 4183 and the Studio on port 4173 were already running. A read-only snapshot proxy is also required on `127.0.0.1:4184`:

```
python experiments/code-first-visual-rebuild-01/snapshot-proxy.py
```

Port 4173 does not send CORS headers. Editing it would touch the verified demo. The proxy forwards only the `after` query key. It never POSTs, never sends `role=overlay`, and never sets `audio=1`.

## Modules

- `src/theme.js` — global plum, gold, navy, and magenta tokens, plus local overrides for the booth neon, the bar lamp, the lounge jacket, and the hero tint mix.
- `src/materials.js` — shared material cache. Each character jacket is a unique material so a tint does not recolor the DJ.
- `src/room.js` — procedural DJ booth, bar, lounge, dance floor, and room shell.
- `src/character.js` — one miniature adult rig. The preview places three instances: DJ, lounge guest, and dance-floor hero.
- `src/snapshot.js` — read-only adapter. It uses `public/src/snapshot-apply.mjs` and does not construct a World Director.
- `src/main.js` — portrait frame, lights, routine buttons, and the render loop.
- `src/prove.js` — projection, walk, and reuse checks recorded on `window.__rebuild`.

The orthographic camera is imported from `experiments/procedural-club-poc-01/src/projection.js`. That file was not edited. Three.js r160 is the existing vendored module, loaded with an import map. No package, Vite, or TypeScript install was added. The vendor was already in the repo, and a second copy would not improve the workflow.

Buttons on the page: Idle, Dance, Walk demo, and Pixel. Pixel starts off. `?routine=dance&plate=1` hides the buttons for a plate.

Walk moves the hero along a fixed path on the dance floor and turns the face toward that travel. It is a demonstration. It is not world navigation, and the three figures are not the roster's floor positions.

## Evidence

Plates and `MEASUREMENTS.json` are in `evidence/`. Owner review is `OWNER_REVIEW.md`.
