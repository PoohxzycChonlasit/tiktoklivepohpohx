# NO CHILL CLUB — ISO-PAINTED-RENDER-PERF-05

**Updated:** 2026-11-13 (Asia/Bangkok)
**Status:** Painted-avatar paint time is back under the provisional target. Awaiting owner review. Visual acceptance is not claimed.

## VERIFIED

- Same painted avatars, three poses, tinted identity, chest badge, and name. DJ console, neon floor, vines, wordmark, World Director, Studio events, and 120 BPM were not rebuilt.
- The reported 22.4 / 36.6 ms paint sample was a software canvas (`--disable-gpu`) full-frame sync charged to the rope blit. `rope.png` is 1024×1024, drawn four times at scale 0.18 with high-quality smoothing. In one software session at 1080×1920 with 20 avatars, the direct rope path measured paint p50 33.4 ms / p95 44.1 ms, of which rope was 31.26 ms. People were 0.99 ms and the sprite blit was 0.12 ms. Tint was already a cache hit. DOM chrome stayed about 0.1 ms.
- A forced 1-pixel readback costs about 17–19 ms at 5, 10, and 20 avatars, and on the vector path as well. That readback is a fixed software-frame cost. It is not the crowd cliff. The cliff appears only when the large rope resample runs after enough tinted sprite canvases: 5 and 10 avatars stayed near 1 ms before the fix, and 20 did not.
- Fix: one high-quality 184×184 copy of the rope, then four 1:1 blits per frame. Same session, cached rope, 20 avatars: paint p50 1.5 ms / p95 2.4 ms, rope 0.02 ms. Screenshots `before-rope.png` and `club-wide.png` keep the ropes, the three poses, and the room.
- Software canvas, cached rope, paint p95: 5 avatars 2.0 ms, 10 avatars 2.1 ms, 20 avatars 3.9 ms, 360×640 2.5 ms, Gift Focus 2.8 ms at camera scale 1.85. Return landed on `CLUB: GROOVING` at scale about 1.02. GPU headless, 20 avatars, 1080×1920, no capture: paint p50 2.0 / p95 2.9, frame interval p50 16.7 / p95 16.8, renderer task time about 5.3 ms per frame, JS heap about 13 MB. GPU 360 p95 3.1. GPU Gift Focus p95 2.6 at scale 1.85.
- Screenshot capture is separate from canvas paint. Sixteen iframe captures took 6.8 s (about 427 ms each). The following grooving sample was still paint p50 1.6 / p95 2.3.
- Software headless frame interval stayed near p50 33.3 ms / p95 50 ms for 5, 10, and 20 avatars after the fix. That cadence is the headless software present, including the 5-avatar run whose paint was 1.3 ms. GPU headless held 16.7 ms.
- JOIN shows “มาแล้ว” for คุณพลอย. COMMENT and GIFT FOCUS name คุณพลอย, the card stays on the right, and her body stays in frame. Wide, 360, walk, and the 16-frame playback are in the evidence pack. `playback.webm` is 1080×1920, 8 fps, 2.0 s, 524,812 bytes.
- `node --test` on the iso, party, studio, live, runtime, loopback, and tikfinity suites — 52 passed.
- Evidence: `evidence/iso-painted-render-perf-05/` (`results.json`, `before-rope.png`, `club-wide.png`, `club-walk.png`, `club-join.png`, `club-comment.png`, `club-gift.png`, `club-return.png`, `club-360.png`, `play/p00.png`–`p15.png`, `playback.webm`).

## REMAINING

- Visual acceptance of the painted avatar is still pending. This pass did not change pose art, identity, or the room layout.
- World-event speech bubbles can still stack over the floor. That was already true before this pass.
- Software headless does not hold a 16.7 ms frame interval. Paint does. The provisional paint target, p95 ≤ 8 ms at 20 avatars and 1080×1920, is met on both the GPU and the software canvas.

## NEXT READY ACTION

Stop for owner review. Do not treat these timings or screenshots as visual acceptance.

## PRESERVED — ISO-LIVE-CHARACTER-COHERENCE-04

# NO CHILL CLUB — ISO-LIVE-CHARACTER-COHERENCE-04

**Updated:** 2026-11-13 (Asia/Bangkok)
**Status:** One shared painted avatar is on the playable overlay. Awaiting owner visual review. Not approved.

## VERIFIED

- Same overlay, same 24×16 club, same homes, and one World Director. The approved plate was not pasted onto the stage. DJ console, neon floor, wordmark, 120 BPM loop, and the JOIN / COMMENT / GIFT path stayed.
- One avatar set, three poses: `public/assets/iso-club/avatar/pose-up.png`, `pose-dance.png`, `pose-walk.png`. The beat selects a frame. Shirt, skin, and hair are tinted from the existing look. The chest badge and name pill stay. This is not a skeleton.
- Browser, studio iframe: 20 drawn, `CLUB: GROOVING` on the wide shot. JOIN shows “มาแล้ว” for คุณพลอย. COMMENT shows “เพลงเพราะมาก”. GIFT FOCUS names คุณพลอย, the card stays on the right, and her body is still in frame. The wide camera returns (scale about 1). The 360×640 frame still shows the floor, the wordmark, and the roster line.
- Evidence: `evidence/iso-live-character-coherence-04/` (`before-wide.png`, `club-wide.png`, `dancers.png`, `club-join.png`, `club-comment.png`, `club-gift.png`, `club-return.png`, `club-1080.png`, `club-360.png`, `comparison.png`, `concept-comparison.png`, `play/p00.jpg`–`p19.jpg`, `playback.webm`, `capture.json`). `playback.webm` is those 20 iframe frames at 8 fps (629,018 bytes, 1080×1920, 2.5 s).
- Headless frame intervals, n 89: p50 33.3 ms, p95 50 ms. Paint inside that run, n 90: p50 22.4 ms, p95 36.6 ms. Slower than the vector pass.
- `node --test` on the iso, party, studio, live, runtime, loopback, and tikfinity suites — 52 passed.

## REMAINING

- Not the approved plate. All 20 share one face and one tank-top body. Color, badge, and name change. Haircut and garment cut do not.
- The three poses are whole frames plus a small bob. Arms and legs do not bend on their own.
- Windows and hanging vines are in the room. It is still less dense than the concept: fewer seats filled, no hanging lamps, and the crowd does not sit in the sofas.
- The gift frame in this pack was taken during the glide (scale about 1.38). The aim is still 1.85. The return frame is the wide club, then the existing autopilot world event.
- World-event bubbles can still pile up in the middle of the floor.

## NEXT READY ACTION

Stop for owner visual review. Do not treat the passing tests or the screenshots as visual acceptance.

## PRESERVED — ISO-LIVE-VISUAL-03

# NO CHILL CLUB — ISO-LIVE-VISUAL-03

**Updated:** 2026-11-13 (Asia/Bangkok)
**Status:** The playable overlay’s DJ and dance floor are closer to the approved concept. Awaiting owner visual review. Not approved.

## VERIFIED

- Same overlay, same 24×16 club, same homes, blocks, and one World Director. No new engine. The approved plate `design/reference/approved-live-concept.png` was not pasted onto the stage.
- DJ area: cropped painted `dj-booth.png` plus original deck (two jog wheels, neon lip), two speakers, and a 12-bar equalizer. The neon wordmark `NO CHILL CLUB` sits on the deck front (`gx 4.9, gy 4.95, z 12`) and is depth-sorted in front of the console. It is no longer under the score line. `crop-dj.png` shows the full words.
- Dance floor: inset magenta and violet diamonds, neon grout, and a light sheen drawn before people. Floor cells and walk edges were not moved.
- Five nearest avatars (ids 14, 16, 17, 18, 19) use five limb poses: both arms up, one arm pointing, a kick lean, both arms to one side, and the shared beat pose. Arms and legs move on those poses. This is not a skeleton. The other 15 stay on the lounge FSM. All 20 remain drawn. Looks stay on identity, not display name.
- JOIN shows “มาแล้ว” on คุณพลอย. COMMENT shows “เพลงเพราะมาก” on คุณพลอย and in the ticker. GIFT FOCUS names คุณพลอย, camera scale about 1.85, gift card on the right, body still visible. Return reaches `CLUB: GROOVING` at camera scale about 1.01. The 360×640 frame still shows the deck, the floor, the wordmark, and the 20-person roster line.
- Evidence: `evidence/iso-live-visual-03/` (`before-wide.png`, `club-wide.png`, `dj-floor.png`, `crop-dj.png`, `dancers.png`, `club-join.png`, `club-comment.png`, `club-gift.png`, `club-return.png`, `club-1080.png`, `club-360.png`, `comparison.png`, `concept-comparison.png`, `play/p00.png`–`p19.png`, `playback.webm`, `capture.json`). `playback.webm` is those 20 iframe screenshots at 8 fps (514,319 bytes, 1080×1920, 2.5 s). Canvas MediaRecorder returned 0 bytes in headless Chrome.
- Paint inside the overlay, n 360: p50 2.4 ms, p95 5 ms. Headless requestAnimationFrame intervals, n 89: p50 33.3 ms, p95 50 ms. Those intervals include capture cost.
- `node --test` on the iso, party, studio, live, runtime, loopback, and tikfinity suites — 51 passed.

## REMAINING

- Not the approved plate. The crowd is still the vector hoodie cast at the existing scale. There is no painted isometric person with separate limb art. Do not read the five poses as skeletal animation.
- The room is still a checker, carpet, and props. It does not have the concept’s windows, hanging plants, packed floor, or a fully illustrated DJ. The procedural console sits with the painted booth.
- Speech bubbles can cover a dancer or the edge of the deck. The HUD still covers the back of the room. Character scale was left alone so the 36 px foot spacing stays.
- Headless frame p95 is 50 ms. Paint stays at or under 5 ms.

## NEXT READY ACTION

Stop for owner visual review. Do not treat the passing tests or the screenshots as visual acceptance.

## PRESERVED — ISO-LIVE-SCENE-COMPOSITION-02

# NO CHILL CLUB — ISO-LIVE-SCENE-COMPOSITION-02

**Updated:** 2026-11-13 (Asia/Bangkok)
**Status:** The sparse diamond was rejected. The same overlay now draws a wider nightclub that fills the 9:16 gameplay view. Awaiting owner visual review. Not approved.

## VERIFIED

- The floor is a continuous 24×16 isometric grid. Its side corners sit off the screen, so the visible band is the club rather than a small diamond in empty space. DJ booth, VIP sofas, BAR and stools, central dance floor, foreground seating, and a carpet aisle with ropes are in that band.
- New reusable sprites: `public/assets/iso-club/plant.png` and `rope.png`. Sofa, chair, table, booth, bar, and stool stay shared definitions. The neon wordmark is drawn type, not a pasted concept plate.
- Twenty DEMO identities still use the lounge FSM and the one console World Director. Wide: 20 drawn, `CLUB: GROOVING`. JOIN shows “มาแล้ว”. COMMENT shows “เพลงเพราะมาก” on คุณพลอย. GIFT FOCUS names คุณพลอย at camera scale about 1.85, then the view returns near scale 1.
- Evidence: `evidence/iso-live-scene-composition-02/` (`before-wide.png`, `club-wide.png`, `club-join.png`, `club-comment.png`, `club-gift.png`, `club-return.png`, `club-360.png`, `comparison.png`, `concept-comparison.png`, `playback.webm`).
- Paint, n 360: p50 2.9 ms, p95 6.3 ms. Twenty-four frame intervals in that headless run: 33 ms to 183 ms, middle near 50 ms.
- `node --test` on the studio, world, party, and iso suites — 51 passed.

## REMAINING

- Not the approved plate. The crowd is still the vector hoodie cast. They stand beside the sofas. The floor is a painted checker and carpet, not a full illustrated room with windows, hanging plants, and a packed dance floor. The wordmark sits under the score line. The gift card still covers the focused body.
- Headless frame gaps reach 183 ms. Paint time stays under 7 ms.

## NEXT READY ACTION

Stop for owner visual review. Do not treat the passing tests as visual acceptance.

## PRESERVED — ISO-NIGHTCLUB-VERTICAL-SLICE-01

# NO CHILL CLUB — ISO-NIGHTCLUB-VERTICAL-SLICE-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** One playable 9:16 isometric nightclub is on the public overlay. Awaiting owner visual review. Not approved. Tests passing does not accept the art.

## VERIFIED

- Approved composition reference is `design/reference/approved-live-concept.png` (the neon nightlife plate). It is not flattened onto the stage. The older blob poster stays unused for this composition.
- The overlay draws one 8×6 isometric club: DJ booth, purple dance floor, BAR, VIP sofas, social tables and chairs, WELCOME entrance. Shared definitions: one `chair`, one `stool`, one `stanchion`. Floor and walls are generated modules. Painted props are `public/assets/iso-club/` plus the existing sofa, chair, and table. `/iso/` remains the modular corner. `shell.png` was not sliced.
- The existing lounge FSM and the one console World Director place the 20 DEMO identities. Wide shot: 20 drawn, `CLUB: GROOVING`. JOIN shows the “มาแล้ว” bubble on คุณพลอย. COMMENT shows “เพลงเพราะมาก” on that avatar. GIFT FOCUS names คุณพลอย, camera scale about 1.85, then the wide club returns (scale about 1) on the next world event. No second director. No live viewer or gift prices.
- Evidence: `evidence/iso-nightclub-vertical-slice-01/` (`club-wide.png`, `club-join.png`, `club-comment.png`, `club-gift.png`, `club-return.png`, `club-360.png`, `comparison.png`, `playback.webm`, `capture.json`).
- Paint inside the running overlay, n 360: p50 2.1 ms, p95 3.8 ms. Last frame interval 33.4 ms. An earlier sample in the same run was 50 ms. That is blit and pacing, not a claimed frame rate.
- `node --test` on the studio, world, party, and iso suites — 51 passed.

## REMAINING

- Visual blocker. The playable room is a sparse diamond with flat gray walls, a checker floor, and a few painted props. The approved plate is a dense full-frame pixel nightclub: neon wordmark, windows, plants, carpet aisle, velvet ropes, and a painted crowd sitting and dancing in the furniture. This slice does not match that density, lighting, or material.
- Avatars are the existing vector hoodie cast. They stand beside the sofas and stools. They do not sit in the furniture, and they are not painted isometric people.
- The gift card covers the focused body. The camera does move to that avatar, and the card is the existing recognition UI.
- Entrance ropes are in the prop list and do not read as the concept’s carpet aisle.

## NEXT READY ACTION

Stop for owner visual review of the playable nightclub. Do not treat the passing tests as visual acceptance.

## PRESERVED — ISO-ASSET-FOUNDATION-02

# NO CHILL CLUB — ISO-ASSET-FOUNDATION-02

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Modular painted lounge corner is in `/iso/`. Awaiting owner visual review. Not approved.

## VERIFIED

- Floor and wall are separate painted modules from `design/iso-pipeline/BuildModularRoom.cs`. `shell.png` was not sliced. The failed shell splits stay as evidence. One `floor-light` and one `floor-dark` tile fill the 6×5 checker. Left wall, right wall, inner corner, and baseboard trims are separate sprites and can be placed again by `wallPlacements`.
- Sofa, table, and one shared `chair` definition are unchanged furniture. Headless Chrome requested `chair.png` once and the two floor files once each. The seated pose is the existing avatar. At about 6.13s the state was SITTING at (1.25, 0.33), on the cushion, with the head, torso, and legs visible in `corner-zoom.png`. The backrest draws behind the sitter and the apron draws in front.
- Default camera frames 1080×1920, 360×640, and 1920×1080. Zoom ×1.2 still works. Pan controls were not removed.
- Evidence: `evidence/iso-asset-foundation-02/` (`corner-walk.png`, `corner-sit.png`, `corner-zoom.png`, `corner-360.png`, `corner-landscape.png`, `floor-seam.png`, `wall-join.png`, `wall-shifted.png`, `comparison.png`, `playback.webm`).
- Settled paint sample, n 173: p50 0.5 ms, p95 1.5 ms. That is blit time, not a claimed frame rate.
- `node --test` on the studio, world, and iso suites — 49 passed. Studio and World Director were not edited.

## REMAINING

- Not a visual match to the Sims 3 Mobile reference. Wall tops are generated quads with a short overlap, not a hand-painted run. A few cyan pixels can still read as a thin edge under the sofa. The walk pose is still the standing sprite.
- This is one corner. The rejected Blender sprites remain in `public/assets/iso/` and are not the page.

## NEXT READY ACTION

Stop for owner visual review of the modular painted lounge corner.

## PRESERVED — ISO-PAINTED-ASSET-01

# NO CHILL CLUB — ISO-PAINTED-ASSET-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Method A is the selected isometric art method. Method B is rejected for this direction. One painted lounge corner is in `/iso/`. Awaiting owner visual review. Not approved.

## VERIFIED

- The painted set is built from the Method A lineup by `design/iso-pipeline/BuildPaintedAssets.cs`. Runtime sprites are `public/assets/iso-painted/`. The lineup file is not the editable master.
- Sofa, chair, table, standing avatar, seated avatar, and a separate contact shadow are independent sprites. The sofa is three aligned layers (back, base, front) that share one ground anchor. Two chairs use the asset id `chair`. The walk pose reuses the standing sprite. Headless Chrome requested `chair.png` once.
- Floor and wall separation is a source-art blocker. A color split holes the checker and the plaster. A horizontal cut leaves the rear floor on the wall. The cleaned swatch stays whole as `shell.png`. The failed splits are `design/iso-pipeline/method-a/split-failed-floor.png` and `split-failed-wall.png`.
- `/iso/` draws this corner with the existing 2:1 projection, nearest-neighbor blit, and the same walk-then-sit clock. At about 1.29s the state was WALKING near (0.24, 3.20). At about 6.04s the state was SITTING at (-1.81, 1.21), on the left cushion. Zoom ×1.2 was exercised.
- Headless Chrome: `evidence/iso-painted-asset-01/corner-walk.png`, `corner-sit.png`, `corner-zoom.png`, `corner-360.png`, `comparison.png`, `playback.webm`, `results.json`.
- Paint inside the frame, 1080×1920, n 227: p50 0.2 ms, p95 0.6 ms. That is blit time, not a claimed frame rate.
- `node --test` on the existing suite plus `tests/iso-room.test.mjs` and `tests/iso-corner.test.mjs` — 49 passed. Studio, World Director, and the event adapters were not changed.

## REMAINING

- Not a visual match to the Sims 3 Mobile reference. The shell is one corner sample, so floor and wall are not separate reusable tiles. A thin blue edge remains on the shell. The seated figure is on the left cushion. The walk has no distinct stride.
- This is one corner. The rejected Blender sprites remain in `public/assets/iso/` and are not the page.

## NEXT READY ACTION

Stop for owner visual review of the painted lounge corner.

## PRESERVED — ISO-ART-PIPELINE-RESET-01

# NO CHILL CLUB — ISO-ART-PIPELINE-RESET-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Art-method test. Awaiting owner selection. Not approved. The Blender lounge corner is visually rejected.

## VERIFIED

- Reference on disk is `C:\Users\POOHXYZ\Downloads\visual_comparison.png`. No Sims 3 Mobile JAR or JAD was available. No EA art was copied.
- The rejected corner differs in texture, silhouette, shading, and outline. Its surfaces are flat color on simple meshes. The reference is a painted isometric sprite with patterned cloth, a slatted chair, a checker floor, inked edges, and a small figured person.
- Method A, painted 2D sprites, shares one isometric lineup: sofa, chair, floor/wall swatch, and a person. Sources are `design/iso-pipeline/method-a/`.
- Method B, textured Blender pre-renders, uses the same 2:1 camera and original texture swatches. Sources are `design/iso-pipeline/render_textured_samples.py` and `design/iso-pipeline/textures/`. The cloth tile shows a seam in a 2×2 repeat. The rendered samples stay simple meshes.
- Side-by-side board: `evidence/iso-art-pipeline-reset-01/ab-comparison.png`.
- Studio, NPC simulation, and World Director were not changed. No new room was built.

## RECOMMENDATION

Use method A, detailed 2D isometric sprite artwork. Method B is not visibly closer to the reference. This is not ART_PIPELINE_BLOCKED.

## REMAINING

- Method A is still cleaner and simpler than the reference: diamond quilting rather than a dense pattern, a plain gray wall, a more illustrated face, and baked contact shadows.
- The A source is a raster lineup, not a layered pixel file.

## NEXT READY ACTION

Stop for the owner to select the art method.

## PRESERVED — ISO-ART-FIDELITY-02

# NO CHILL CLUB — ISO-ART-FIDELITY-02

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Visually rejected by the owner during ISO-ART-PIPELINE-RESET-01. Not approved.

## VERIFIED

- RE_SOURCE_UNAVAILABLE. No owner-authorized Sims 3 Mobile JAR or JAD was in Downloads, Documents, this repo, or `F:\Projects\_tools`. No dump was sought. The visual grammar comes from `C:\Users\POOHXYZ\Downloads\visual_comparison.png` and the existing blueprint. No EA art or code was copied.
- Production path is original Blender meshes in `design/iso-corner/render_lounge_corner.py`, rendered with portable Blender 5.2.4 through an orthographic 30° / 45° camera that matches the existing 2:1 projection. Kenney furniture was inspected and not used. Sprites and anchors are in `public/assets/iso/`.
- `/iso/` now shows this corner. The old room module and its tests remain. Studio, the overlay, event adapters, and the one World Director are unchanged. The corner clock is page-local.
- One sofa definition is split into back, base, and front so the sitter sorts between the backrest and the front rail. Two chairs share the `chair` asset. The avatar walks from the threshold and sits. At 0.67s the state was WALKING at about (4.44, 3.37). At 5.42s the state was SITTING at (1.95, 1.48), with the backrest behind the body and the front rail in front.
- Headless Chrome: `evidence/iso-art-fidelity-02/corner-walk.png`, `corner-sit.png`, `corner-zoom.png`, `corner-pan.png`, `corner-360.png`, `comparison.png`, `playback.webm`, `results.json`.
- Paint inside the frame, 1080×1920, n 240: p50 0.2 ms, p95 0.3 ms. That is blit time, not a claimed frame rate.
- `node --test` on the existing suite plus `tests/iso-room.test.mjs` and `tests/iso-corner.test.mjs` — 49 passed.

## REMAINING

- Not a Sims pixel match. Upholstery is plain cloth, walls are flat panels, and the avatar is a low-poly person. The reference has patterned fabric, brick, and a higher object density.
- The seated legs are small and partly lost against the sofa rail. The standing figure is still simpler than the reference character.
- This is one corner. The full club, the old prism room, and the Social Lounge are not replaced.

## NEXT READY ACTION

Stop for owner visual approval of the lounge corner.

## PRESERVED — ISO-ROOM-SCALE-PROOF-01

# NO CHILL CLUB — ISO-ROOM-SCALE-PROOF-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Isolated isometric room proof. Awaiting owner visual approval. Not approved.

## VERIFIED

- Separate page at `/iso/`. The Studio, overlay, and the one World Director are unchanged. The iso modules do not construct a director.
- Projection is 2:1. One tile step east is +32 x and +16 y. A raised point moves up by its height. Zoom multiplies that span. Fit, zoom, and pan were exercised in the browser.
- The room is one connected floor with two cutaway walls, a front porch, a bar, a DJ deck, one sofa, two tables, and a walkway. Five avatars use the shared look catalog and stay smaller than the wall and the door. Avatar height is 62 world pixels. The wall is 118. The door posts are 74.
- `คุณพลอย` walks from the porch to the sofa and sits. At show time 5.5s the label read `คุณพลอย · นั่ง` and the avatar was on the sofa, in front of the backrest. The sofa lip sorts in front of the sitter. The other four stay at the bar, the DJ, and a table.
- Headless Chrome: `evidence/iso-room-scale-proof-01/room-1080.png`, `room-walk.png`, `room-zoom.png`, `room-pan.png`, `room-360.png`, `playback.webm`, `results.json`.
- `node --test` on the existing suite plus `tests/iso-room.test.mjs` — 47 passed.

## REMAINING

- No owner Sims screenshot was in the repo. The comparison is the written 2:1 scale spec, not a pixel match to EA art. Props are original flat prisms.
- The sit pose is a shortened stance on the cushion. The DJ deck still reads as a simple block. This proof does not replace the Social Lounge.

## NEXT READY ACTION

Stop for owner visual approval of the isometric room.

## PRESERVED — SOCIAL-NPC-LIFE-01

# NO CHILL CLUB — SOCIAL-NPC-LIFE-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Playable moving Social Lounge. Awaiting owner visual and gameplay review. Not approved.

## VERIFIED

- Portrait heads are the shared face badge. Diameter is 28 local pixels (`portraitRadius` 14). Torso height is 72. The old world-space disc is gone. Each avatar keeps its own circular portrait, sanitized name, and outfit on the one dancer component.
- Walking uses `poseFor`: opposite arm and leg, weight shift, facing flip, and a step rate that follows speed. `DANCING` still uses the 120 BPM pose. Other holds breathe, rest, or react.
- `loungeLife` is a pure function of the roster record and scene time. States are ENTERING, WALKING, IDLE, SOCIALIZING, DANCING, RESTING, and REACTING. There is no second director and no second clock. Pause freezes scene time, so a paused sample kept the same foot positions and resume started them again.
- The walk graph is scene-owned aisle nodes. Edges were checked clear of the VIP couch, BAR, DJ desk, sofas, and table ellipses. DEMO JOIN for `คุณพลอย` spawned at the IN door, about (73, 1588), state ENTERING, and was later at (191, 1588), still ENTERING, still one of 20. The cast stayed 20.
- Homes cover DJ, VIP, BAR, sofa, and front. Nearby hops replace the old cross-club convoy. At a mid-show sample the states present were DANCING, RESTING, SOCIALIZING, and WALKING. From show time 1.62s to 9.78s, 9 of 20 feet moved more than 12px. The others were still inside their own hold. Holds are staggered by roster id.
- DEMO comment `เพลงเพราะมาก` stayed on `คุณพลอย` in the announcement line and in `demo-comment.png`. DEMO Gift opened the existing card for `คุณพลอย` with the lounge still drawing behind it. One other avatar moved during that early gift window. The card does not stop the life function.
- Counts stayed truthful: `20 / 20 DEMO ON STAGE`, `0 waiting · 20 roster`.
- Headless Chrome at 1080×1920. Paint p50 2.1 ms, p95 4.0 ms, n 360. A sampled frame interval during DevTools polling was p50 50 ms, p95 83.3 ms, n 20. That interval includes the capture script. `lounge-360.png` is the 360×640 pass and still shows the gift card over the room.
- `node --test tests/live-mvp.test.mjs tests/loopback.test.mjs tests/runtime.test.mjs tests/tikfinity.test.mjs tests/studio.test.mjs tests/party-canvas.test.mjs` — 44 passed.
- Evidence: `evidence/social-npc-life-01/lounge-settled.png`, `lounge-moving.png`, `join-entry.png`, `join-walk.png`, `demo-comment.png`, `gift-card.png`, `lounge-360.png`, `playback.webm`, `results.json`. Nothing was staged.

## REMAINING ENVIRONMENT GAPS

- Portraits are still generated initials. Bodies are the existing flat shapes.
- The aisle graph is narrow. Feet spread to about 48px when the floor allows, and several avatars still meet at the door and the center spine. Nameplates overlap there. The SOFA label sits on the left cushion so it is off the center aisle.
- Activities are short nearby hops plus a multi-second hold. The room is not a continuous crowd of 20 walkers, and dancing is only while an avatar is holding a DJ node.
- One DEMO gift treatment. No rank, no crowd above 20, no camera follow, no real TikTok.
- If the console snapshot pauses for more than 1.5s, the overlay still drops to READY TO PLAY. That stale rule is unchanged.

## NEXT READY ACTION

Stop for owner visual and gameplay review.

## PRESERVED — SOCIAL-LOUNGE-01

# NO CHILL CLUB — SOCIAL-LOUNGE-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Playable local Social Lounge. Awaiting owner visual and gameplay review. Not approved.

## VERIFIED

- Both reference recordings were seeked in headless Chrome, not judged from the contact sheets alone. Each file is 576×1024, duration 63 seconds. Sampled times: A at 0, 10, 21, 33, 42, 50, 57 and B at 0, 6, 12, 24, 36, 48, 57. The room stays one lounge. People, bubbles, and the announcement line change. Around A 42s a large featured-participant card sits over the crowd, then the lounge continues. The recordings do not prove a live TikTok connection, gift prices, a viewer cap, frame rate, or income.
- The circular stage plate is no longer the crowd layout. One Canvas scene draws an original DJ booth, VIP couch, BAR shelves, social sofas, and front tables. Depth order is room, then avatars by foot line, then portrait circles and speech bubbles, then footlights.
- Twenty DEMO avatars are the default. Zones at that limit are DJ 2, VIP 4, BAR 4, couch 5, front 5. Limits 5 and 10 still use several zones and rotate the rest every 4 seconds. ON STAGE, waiting, and roster stay separate. At the default, the overlay read `20 / 20 DEMO ON STAGE` and `0 waiting · 20 roster`.
- DEMO JOIN placed `คุณพลอย` on a front table with the DEMO pill. DEMO comment `เพลงเพราะมาก` opened a bubble on that avatar and the announcement line `คุณพลอย บอกว่า เพลงเพราะมาก`. DEMO Gift opened a center card labeled DEMO, `คุณพลอย`, and `GIFT FOCUS`, while the lounge kept drawing 20 avatars. After the card closed, `คุณพลอย` was still in the roster. The existing autopilot then started a world line, so the sampled return mode was a world event rather than a long `CLUB: GROOVING` hold.
- The HUD uses real director counts only. Show progress is the drawn/roster ratio and the session's own gift count. Gift copy says there is no price. Idle bubbles are prefixed `DEMO`. Names are sanitized.
- Studio Start, Pause, Resume, and Stop still drive the one World Director. Overlay audio was `running` at 120 BPM. Headless Chrome at 1080×1920: paint p50 3.7 ms, p95 7.4 ms, n 360. Frame interval p50 50 ms, p95 66.6 ms, n 16. Overlay JS heap used about 7.5 MB. A 360×640 capture still shows the zones, portraits, and front row.
- `node --test tests/live-mvp.test.mjs tests/loopback.test.mjs tests/runtime.test.mjs tests/tikfinity.test.mjs tests/studio.test.mjs tests/party-canvas.test.mjs` — 43 passed.
- Evidence: `evidence/social-lounge-01/lounge-20.png`, `lounge-360.png`, `demo-join.png`, `demo-comment.png`, `gift-card.png`, `lounge-return.png`, `playback.webm`, `results.json`, plus `ref-A-*.png` and `ref-B-*.png` for comparison. Nothing was staged.

## OBSERVED VERSUS NOT PROVED

Seen in the recordings: one persistent lounge, dashboard hierarchy, local bubbles, portrait heads, a temporary featured card, and a crowd that continues afterward. Not proved, and not claimed here: real TikTok connectivity, coin prices, rank thresholds, the exact gift catalog, more than 20 readable avatars, camera cuts, or source performance.

## REMAINING FULL-PARITY CHECKLIST

- SOCIAL-LOUNGE-02: map more than one DEMO gift to a distinct recognition, still without prices or a live account.
- SOCIAL-LOUNGE-03: rank and VIP activity that uses real participation, not a copied goal meter.
- SOCIAL-LOUNGE-04: a crowd above 20, camera follow, or another venue, only after this room stays readable.
- Profile photos are still the generated initials fallback. A real portrait can replace that canvas later. This slice does not connect TikTok.
- The reference crowd is denser than 20. This slice stops at the roster cap.

## NEXT READY ACTION

Stop for owner visual and gameplay review.

## PRESERVED — PARTY-CROWD-V2-01

# NO CHILL CLUB — PARTY-CROWD-V2-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Playable crowd demo. Highest verified usable density is 20 dancers. Awaiting owner visual and gameplay review. Not approved.

## VERIFIED

- The five-dancer renderer, World Director, camera, and 120 BPM soundtrack stay in place. Nothing was staged.
- Visible crowd limits are 5, 10, and 20. The default floor is 20. Studio buttons `CROWD 5`, `CROWD 10`, and `CROWD 20` switch the overlay. The roster stays 20.
- Rear, middle, and front rows use perspective scale and back-to-front drawing. Footlights draw in front of the dancers. Body cores do not overlap at any of the three densities. The five-dancer full silhouettes stay separated.
- One shared body draws hair, shirt or jacket, pants, and accessories from `public/src/party-look.mjs`. The choice uses the roster id, not the display name. The 20-person floor shows 6 hairstyles, 4 tops, 3 pants, and 5 accessories.
- `ON STAGE` is the drawn count. The line under it reads waiting and roster, for example `15 waiting · 20 roster` at crowd 5 and `0 waiting · 20 roster` at crowd 20. Studio reads `20 drawn · 0 waiting · 20 roster`.
- When the floor is smaller than the roster, dancers rotate in every 4 seconds. The spotlight stays on stage. A full cycle of the 5-dancer floor includes all 20 roster ids. Nobody is dropped from the roster.
- DEMO JOIN places `คุณพลอย` on the front row. DEMO Gift Focus still uses the existing solo camera, then returns to `CLUB: GROOVING` and `THE FLOOR IS YOURS`.
- Headless Chrome at 1080×1920, paint time: 5 dancers p50 1.1 ms / p95 3.5 ms; 10 dancers p50 1.2 / p95 3.5; 20 dancers p50 1.4 / p95 3.5. Frame interval stayed about 50 ms p50 at all three densities, so the extra dancers are not the frame bottleneck.
- `node --test tests/live-mvp.test.mjs tests/loopback.test.mjs tests/runtime.test.mjs tests/tikfinity.test.mjs tests/studio.test.mjs tests/party-canvas.test.mjs` — 42 passed.
- Evidence: `evidence/party-crowd-v2-01/crowd-5.png`, `crowd-10.png`, `crowd-20.png`, `demo-join.png`, `gift-focus.png`, `club-return.png`, `studio-crowd.png`, `playback.webm`, `results.json`.

## NOTES

Gift Focus still aims the existing solo camera at the center of the floor, so dancers at the side edges leave that close view until the shot eases back. The roster cap remains 20, which is the same as the fullest floor, so the waiting rotation is visible at crowd 5 and crowd 10.

## NEXT READY ACTION

Stop for owner visual and gameplay review.

## PRESERVED — PARTY-CANVAS-MVP-01

# NO CHILL CLUB — PARTY-CANVAS-MVP-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Playable local preview. Awaiting owner visual and gameplay review. Not approved.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. Nothing was staged. The loopback on `127.0.0.1:4173` was left running.
- Five code-drawn dancers share one geometry definition in `public/src/party-dancer.mjs`. Each instance owns color, name, portrait, floor slot, and phase. Poses are a 120 BPM loop with opposite arms, opposite legs, and a weight shift.
- Club Wide at 1080×1920 shows all five on the existing nightclub floor. `ON STAGE` reads `5`. The roster stays 20. Studio reads `5 drawn · 20 roster`.
- DEMO JOIN shows the DEMO pill. DEMO Gift Focus uses the existing solo camera, then returns to `CLUB: GROOVING`, focus `THE FLOOR IS YOURS`, and camera scale 1. The five dancers keep the same party dance through that zoom.
- Start, pause, resume, and stop stay on the one World Director. Overlay audio was `running` at 120 BPM.
- Headless Chrome frame interval during capture: p50 33.3 ms, p95 49.9 ms. Paint time: p50 0.5 ms, p95 1.0 ms. Drawing five dancers is not the bottleneck.
- `node --test tests/live-mvp.test.mjs tests/loopback.test.mjs tests/runtime.test.mjs tests/tikfinity.test.mjs tests/studio.test.mjs tests/party-canvas.test.mjs` — 39 passed.
- Evidence: `evidence/party-canvas-mvp-01/club-wide.png`, `demo-join.png`, `gift-focus.png`, `club-return.png`, `studio-controls.png`, `playback.webm`, `results.json`.

## NOTES

A full-frame offscreen copy of the club drew black in this Chrome, so the backdrop, beams, and stage are painted on the live context. The disco ball still moves on its own. The old orange hoodie file remains on disk and is not the party animation. Gift Focus still aims the existing solo camera at the center of the floor, so dancers at the side edges are partly out of that frame until the view eases back.

## NEXT READY ACTION

Stop for owner visual and gameplay review.

## PRESERVED — CHARACTER-ART-PRODUCTION-01

# NO CHILL CLUB — CHARACTER-ART-PRODUCTION-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** EDITOR_ACCESS_BLOCKED. The existing master stays visually rejected. No new artwork. No rig. Game files were not edited.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. Nothing was staged.
- Inkscape, Illustrator, and Affinity Designer are not installed. `Figma.exe` is not on disk. The Start Menu shortcut still points at `C:\Users\POOHXYZ\AppData\Local\Figma\app-126.6.12\Figma.exe`, and that folder is gone. `Figma Agent` 126.9.12 remains and does not edit vector paths.
- Adobe on this machine is Acrobat. `agent-svgtools` and portable Blender are present. Neither is a vector-node editor. No editor MCP is connected.
- The rejected source was not copied and its paths were not rewritten.

## BLOCKED

A controllable vector editor is required before any correction pass. Rewriting the SVG from text is out of scope for this mission.

Smallest next action: repair Figma so `Figma.exe` launches, or authorize `winget install -e --id Inkscape.Inkscape`. Then a person opens a copy of `design/characters/orange-buddy/master/orange-buddy.svg`, aligns `evidence/character-source-01/front-neutral-crop.png` under it, and edits the sleeve, shirt hem, mitten, foot, head contour, and soft color nodes. This session cannot drag those nodes.

## NEXT READY ACTION

Stop for that editor session. Do not start Rive.

## PRESERVED — ORANGE BUDDY MASTER

# NO CHILL CLUB — ORANGE BUDDY MASTER

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Awaiting owner visual review. Not approved. No rig. Game files were not edited.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. Nothing was staged.
- The master is `design/characters/orange-buddy/master/orange-buddy.svg`. ViewBox `8 168 460 542` matches the front crop. `agent-svgtools inspect` reports `vector_only: true` and no external references.
- Neutral preview: `evidence/orange-buddy-master/neutral.png`. Aligned comparison: `comparison.png`. Layer sheet: `layers/breakdown.png`.
- A foreground compare against `front-neutral-crop.png` scored combined 53.51. That number is not visual approval. The fills are the labeled swatches, and the painted sheet differs from those flats.

## IMPLEMENTED

Editable paths for the head, a hidden torso that overlaps the chin, a separate shirt, separate sleeves, complete mirrored mittens and feet, the happy eyes, hidden Excited / Surprised / Wink faces, a parts-sheet face library, a clipped portrait slot, a circle ring, a soft shadow, and pivot markers. Right limbs are mirrors of the left paths. Default fills are presentation attributes. `tone-blue` and `tone-purple` recolor only `.fill-body`.

## BLOCKED

Owner visual review of the neutral front. Do not start Rive production.

## NEXT READY ACTION

Stop. The owner compares the neutral render with the Front figure on `concept-mascot.png`.

## PRESERVED — CHARACTER-SOURCE-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** ART_SOURCE_REQUIRED. No new character file. No rig. Game files were not edited in this pass.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. Nothing was staged.
- The three Orange Buddy sheets in `design/reference/orange-buddy/` match the 2026-11-11 Downloads PNGs byte for byte. The proportion source is the Front figure on `concept-mascot.png`, box x 21–452, y 188–673 (432×486).
- No SVG, AI, Figma, or PSD shipped with those sheets. The existing SVG and Rive files are reconstructions. Neutral and fidelity-01 remain unapproved. The rectangle Rive scene remains the rejected construction.
- Public overlay, Studio, and World Director were not modified for this pass.

## IMPLEMENTED

Handoff only: `design/characters/orange-buddy/source-handoff/README.md`.

Pixel extracts: `evidence/character-source-01/front-neutral-crop.png`, `front-silhouette.png`, and `measure.json`.

The handoff records the nine parts to construct, measured pivots and overlaps, labeled fills, and the intended split between one shared master and per-viewer instance fields. That split is not built.

## BLOCKED

ART_SOURCE_REQUIRED. The hidden torso, separate sleeves, full mittens, full feet, expression set, and portrait slot still need artist construction.

## NEXT READY ACTION

Stop. An artist builds the master against the front box in the handoff. Do not auto-trace another SVG, and do not open a Rive joint test before that master exists.

## PRESERVED — LIVE-OVERLAY-POLISH-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Ready for visual review. Local DEMO studio stays accepted. V2 character art stays blocked. No new character, rig, or git staging.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. Nothing was staged, committed, or pushed.
- The public overlay was captured in Chrome at 1080×1920. The frame measured 1080×1920.
- Club Wide, Gift Focus, and the return to Club Wide were recorded. Gift Focus uses the existing solo camera, about scale `1.85`, then the camera returns to scale `1.00`.
- Face, eyes, and the chest portrait stayed clear of the name, the DJ subtitle, the LIVE labels, and the focus chip in all three shots.
- Those labels did not overlap each other.
- After the gift, the show was still `PARTY RUNNING`, the mode returned to `CLUB: GROOVING`, and the focus line returned to `THE FLOOR IS YOURS`.
- Studio controls still start, pause, resume, and stop. Pause held the clock. Audio during the show read `running` at `120 bpm`, routed to the overlay.
- Regression: `node --test` on live-mvp, loopback, runtime, tikfinity, and studio. 36 passed, 0 failed.

## IMPLEMENTED

- The name now sits in its own row above the DJ subtitle. It is no longer drawn on top of that subtitle.
- LIVE labels stay in a shorter top band. The Gift Focus chip stays under the disco during Club Wide, and drops below the character while the gift camera is in close.
- The gift label and the on-screen mode now say `GIFT FOCUS`. The event type is still `solo`, so the existing camera, queue, and audio route are unchanged. Party Dance is still the one running show. When the gift ends, the director returns to `CLUB: GROOVING`.
- The existing orange hoodie remains the temporary test art.

Evidence: `evidence/live-overlay-polish-01/club-wide.png`, `gift-focus.png`, `club-return.png`, `studio-gift.png`, and `playback.webm`.

## TESTED

Browser sequence above, plus `tests/studio.test.mjs` for Gift Focus starting and returning to Club Wide. The overlay still has no buttons or inputs.

## BLOCKED

- V2 character art remains blocked. No vector generation and no rig.
- No TikTok connection, broadcast, or deploy.
- The DJ still speaks the existing gift line. That line is the current voice cue, not a second game mode.

## NEXT READY ACTION

Stop for visual review of `evidence/live-overlay-polish-01/`.

## PRESERVED — LIVE-TEST-STUDIO-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Local DEMO studio is ready to use. V2-FIDELITY-01 stays ART_FIDELITY_BLOCKED. No character redraw. No git staging, commit, push, or deploy.

## VERIFIED

- `HEAD` remains `70f8202` on `main`. The public overlay document was not edited.
- The studio page loads `console-app.mjs`, which still constructs one `WorldDirector`.
- Chrome playback of `http://127.0.0.1:4173/studio/` completed with no page errors.
- Autonomous groove, DEMO JOIN, DEMO HYPE, DEMO solo gift, duplicate gift, pause, resume, no-viewer hold, and stop all ran on that director.
- Pause held the clock at `00:05`. The duplicate counter reached 1. The no-viewer checkbox held a later JOIN.
- While the show was running, the panel read `1 drawn · 20 roster`, camera scale `1.00` in the club and about `1.80` on the solo gift, audio `running · 120 bpm · route overlay`, and frame time about `16.5 ms` with paint about `6 ms`.
- Regression: `node --test` on studio, live-mvp, loopback, runtime, and tikfinity. 35 passed, 0 failed.

## IMPLEMENTED

- Studio: `public/studio/index.html`. It embeds the existing public overlay at `../overlay/` and uses the existing console director, mock source, audio director, and loopback publisher.
- DEMO controls: JOIN, HYPE, Gift, duplicate gift, no-viewer hold, Start, Pause, Resume, Stop, and a short DEMO sequence.
- `MockEventSource.repeatLast()` resends the last mock event so the director’s existing duplicate rule can be seen.
- The no-viewer checkbox holds viewer events in the console. It does not add a second game mode.
- Evidence: `evidence/live-test-studio-01/` including `playback.webm`, desktop shots, and `mobile-live.png`.

The orange hoodie on stage is the existing temporary test art. V2 visual approval is not claimed.

## TESTED

Browser sequence above, plus unit coverage in `tests/studio.test.mjs` for one director, duplicate gifts, and pause/resume/stop.

## BLOCKED

- V2-FIDELITY-01 remains ART_FIDELITY_BLOCKED. No new vector or rig.
- No TikTok connection, broadcast, or deploy.
- The name plate on the existing overlay still sits on the subtitle. That overlay was left unchanged.

## NEXT READY ACTION

Open `http://127.0.0.1:4173/studio/` and run a DEMO show. The loopback server is listening on `127.0.0.1:4173`.

## PRESERVED — V2-FIDELITY-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** ART_FIDELITY_BLOCKED. The new candidate is an editable vector, and it is not a faithful match. Owner approval is not claimed. No rig, no public overlay edit, no git staging.

## VERIFIED

- `HEAD` is `70f8202` on `main`. `git status -- public` is empty.
- Canonical sheets match the Downloads originals byte for byte. The neutral target is the Front figure on `design/reference/orange-buddy/concept-mascot.png`.
- Rejected V2-VECTOR-01 and V2-VECTOR-02 files were not edited. V2-VECTOR-02 remains rejected.
- `scripts/svg_audit.py` passes the new SVG. `agent-svgtools inspect` reports `vector_only: true` and no external images.
- `scripts/doctor.py` completes on Windows after it catches a missing candidate. Pillow is absent, so the skill's raster scripts stay unused. NumPy is present. Playwright 1.62.1 in the Codex runtime cache can launch Chrome.

## IMPLEMENTED

New candidate only: `design/characters/orange-buddy/fidelity-01/orange-buddy.svg`.

Sheet viewBox `8 176 458 528`. Separate ids: `body`, `shirt`, `arm-left`, `arm-right`, `foot-left`, `foot-right`, `eye-left`, `eye-right`, `ring`, `portrait-disc`, `portrait-head`, `portrait-shoulders`, `shadow`. Fills are flat. The chest icon is vector geometry. No `<image>` and no demo photo.

The kept geometry is correction pass 1. Pass 2 widened the crown by about 13px and cut the mittens short, so it was not kept. Evidence for both passes is in `evidence/v2-fidelity-01/`.

## TESTED

Opaque sheet crop versus the kept render, 458×528, white ground: pixel match 97.65, SSIM 88.82, combined 93.23. That score is the edge match. It is not approval.

Orange silhouette, render minus reference, in pixels:

- Upper crown: inside by 9px, then 4px.
- Cheeks: 0 to 1px.
- Chin: outside by 7px.
- Ring: 0px.
- Mitten middle: 0 to 1px.
- Mitten top: starts about 6px too low.
- Mitten bottom: outside by 8px.
- Feet: 2 to 4px, tops about 2px late.

Previews: `evidence/v2-fidelity-01/preview-300.png` (260×300) and `preview-150.png` (130×150).

## BLOCKED

ART_FIDELITY_BLOCKED. Two correction passes did not clear the crown, chin, mitten tips, or foot tops. The shirt sleeves are still rounder than the sheet. The ground shadow is a hard ellipse over a soft raster shadow. No third redraw.

Animation readiness is separate. The file is layered and editable. It is not a rig. The body path is the visible head and chin, not the hidden torso on the parts sheet. Sleeves are part of the shirt path.

## NEXT READY ACTION

Stop. Do not redraw this candidate again inside this mission. A later mission needs a new owner decision before any further Orange Buddy geometry.

## PRESERVED — TOOLING-SETUP-01

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Setup verified. No character redesign. No git staging, commit, push, or deploy.

## VERIFIED

- `HEAD` is `70f8202` on `main`. `origin/main` is the same commit. Remote: `https://github.com/PoohxzycChonlasit/tiktoklivepohpohx.git`.
- Codex prompt assembly lists `image-to-svg` from `.agents/skills/image-to-svg/SKILL.md`.
- `agent-svgtools 0.2.1` inspects, renders, and scores SVG. `layers/body.svg` is vector-only. The neutral master is not: it links `demo-a.jpg` and `demo-b.jpg`.
- Existing regression tests: 32 passed, 0 failed.
- `git status -- public` is empty. The public overlay was not edited.
- No project files were moved. Historical evidence, including `evidence/vector-01/`, `evidence/vector-02/`, and `evidence/vector-01.rar`, is still present.
- The Orange Buddy flat-vector originals are still in Downloads. Repo copies are `design/reference/orange-buddy/`. The glossy sheet remains `design/reference/no-chill-club-v2-character-sheet.png`.

## IMPLEMENTED

- Project skill: `.agents/skills/image-to-svg/` at commit `a0895312a0f23e97433e90fefee31f7f9dad1d22`.
- Tool binary: `F:\Projects\_tools\agent-svgtools\agent-svgtools.exe`, release 0.2.1, Windows x64. SHA-256 `4646e62f69be89a6070005e813144771c020bb80cb1fda13794a59c4e57cb952`.
- Record: `docs/tooling.md`.
- Smoke evidence: `evidence/tooling-setup-01/`.

Rive CLI 1.9.2 was left as installed.

## TESTED

- `agent-svgtools inspect` on `layers/body.svg`: `vector_only: true`, 12 path commands, fill `#ff8a00`.
- `agent-svgtools inspect` on `orange-buddy.svg`: `vector_only: false`, prohibited tag `image`, two external JPEG references.
- `scripts/svg_audit.py` agrees: the body layer passes; the master fails on the two portrait images.
- `agent-svgtools render` wrote `evidence/tooling-setup-01/body-render.png` (450×540).
- `agent-svgtools judge` against `evidence/vector-02/reference-crop.png`: foreground pixel match 93.19, SSIM 82.99, combined 88.09. Artifacts: `diff.png`, `side-by-side.png`. The renderer did not load the external portrait JPEGs, so the chest disc is flat gray in that render.
- `node --test tests/live-mvp.test.mjs tests/loopback.test.mjs tests/runtime.test.mjs tests/tikfinity.test.mjs`: 32 passed.

## BLOCKED

- `scripts/doctor.py` raises `FileNotFoundError` because it calls `python3`, which is not on this machine.
- `scripts/self_test.py` was not run. It imports Pillow and NumPy, and neither is installed. They were not added.
- Playwright was not installed. Browser QA from the skill remains optional.
- A second agent-svgtools skill was not installed.

## NEXT READY ACTION

Owner visual review of V2-VECTOR-02 remains the open art decision. Tooling setup is complete.

## PRESERVED — V2-VECTOR-02 CHARACTER SHAPE FIDELITY

**Updated:** 2026-11-12 (Asia/Bangkok)
**Status:** Ready for owner visual review. The neutral artwork is a traced flat vector of the Orange Buddy front view. Visual approval is not claimed. V2-VECTOR-01 stays rejected. Nothing was animated or rigged. Public LIVE stays blocked.

## IMPLEMENTED

Neutral master: `design/characters/orange-buddy/neutral/orange-buddy.svg`.

The drawing is aligned to the front figure on `design/reference/orange-buddy/concept-mascot.png` (sheet viewBox `10 170 450 540`). Paths are cubic Beziers. Right arm, sleeve, foot, and eye are mirrors of the left (`x' = 472 - x`). The rejected rounded-rectangle file `design/characters/orange-buddy/orange-buddy.svg` was left in place and was not redrawn.

Reusable layers, same paths, under `design/characters/orange-buddy/neutral/layers/`:

- `body.svg` — wide dome, head and torso
- `shirt.svg` — A-line shirt body
- `sleeve-left.svg`, `sleeve-right.svg`
- `arm-left.svg`, `arm-right.svg` — short mittens
- `foot-left.svg`, `foot-right.svg`
- `eyes.svg`, `ring.svg`, `portrait-disc.svg`

Draw order is shadow, feet, arms, body, shirt, sleeves, portrait disc, portrait, ring, eyes. Sleeves cover the top of each mitten. The shirt hem covers the top of the feet. The head overlaps the collar. Fills are a restrained vertical body gradient (`#FFB15A` to `#FF8A00` to `#F07800`) and a shirt gradient (`#FFFFFF` to `#F7F4FF` to `#E7E0F6`). Ring `#FF3B3B`. Disc `#C5C2DB`. Eyes `#1A1A1A`. No 3D shading.

Portrait A is the default image. Portrait B is in the same clip at opacity 0. Both files are the existing demo photos, not live viewers.

## TESTED

Evidence is in `evidence/vector-02/`. Renders are headless Chrome screenshots of the SVG. No tools were installed.

- `compare-neutral.png` — reference crop beside the vector.
- `silhouette-overlay.png` — reference-only in red, vector-only in blue, overlap in purple.
- `neutral.png` — full neutral with portrait A.
- `portrait-b.png` — same pose with the second demo portrait inside the ring.
- `preview-300.png`, `preview-150.png` — the same neutral scaled to 300px and 150px tall.
- `proportions.txt` — width as a fraction of each figure's height.
- `reference-crop.png` — the measured front figure.

Aligned 450×540 pixel counts: overlap 143,777, reference-only 12,550, vector-only 8,246.

Normalized outer width (fraction of height):

| Sample | Reference | Vector |
| --- | --- | --- |
| Full figure | 0.859 | 0.840 |
| Upper head | 0.503 | 0.500 |
| Cheek | 0.577 | 0.615 |
| Sleeve line | 0.726 | 0.683 |
| Shirt | 0.838 | 0.838 |
| Hem / feet | 0.618 | 0.515 |

The shirt body width matches. The sleeve line is still narrower than the reference. The hem sample is narrower because the vector hem rounds in sooner. The cheek sample is slightly wider than the reference.

V2-VECTOR-01 failed as stacked rounded rectangles: a neck pinch, pill sleeves, hidden mittens, and feet that touched. This pass replaces that construction. The public overlay was not edited. Regression tests were not rerun.

## REMAINING RISKS

- The crown is still rounder than the reference dome, and the sleeve does not reach as far out.
- The hem is rounder than the reference shirt.
- This is not a rig. The Rive scene from V2-VECTOR-01 was not updated.
- LIVE-MVP-02 visual approval is still open.

## OWNER-REVIEW

Stop here. Compare `evidence/vector-02/compare-neutral.png` and `silhouette-overlay.png` with `design/characters/orange-buddy/neutral/orange-buddy.svg`. Approval is a separate decision.

`HEAD` is still `70f8202`. Nothing was staged, committed, or pushed.

## NEXT READY ACTION

Owner visual review of `design/characters/orange-buddy/neutral/` and `evidence/vector-02/`.
