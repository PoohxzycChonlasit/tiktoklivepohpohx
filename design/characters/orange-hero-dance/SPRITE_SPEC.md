# Orange hero solo-dance sprite specification

**Status:** PROTOTYPE CYCLE. `frames/frame-01.png` through `frames/frame-12.png` and `profile-track.json` exist for the isolated preview. This file remains the delivery contract. The cycle does not fulfill it: there is no deep squat, the groove is still one-sided, planted feet sit on y=1360, the jump rises more than 36 px, and frame 12 is a near-rest pose rather than a copy of frame 01. Visual acceptance is not claimed.
**Character:** ไอ้ส้มจี๊ด, one hero only.
**Expression:** Cute Happy.
**Outfit:** white short-sleeve T-shirt.
**Do not paint from:** `design/characters/orange-hero-rig/`, `evidence/m5r3/`, or `design/characters/orange-hero-m5r32/`. Those are rejected.

## Identity lock

Every frame is the same person and the same clothes.

- Body: glossy orange, one rounded head nearly as wide as the torso, short neck, closed mitten hands, rounded feet. No fingers, no boots, no mouth.
- Face: the upward black arcs in `design/characters/orange-hoodie-m5r22/cute-happy.png` (337×398). The viewer-left arc is narrower. Do not use the oval eyes in `solo-stage-tee.png`.
- Shirt: the white short-sleeve T-shirt and gold ring in `design/characters/orange-hoodie-m5r22/solo-stage-tee.png` (484×562). Collar, sleeve cuffs, and hem stay smooth curves.
- Light: one soft key from the upper front, a magenta rim on the viewer-left edge, a violet rim on the viewer-right edge. The same light direction in all 12 frames.
- Silhouette at rest: opaque width 600±20 px, head-top to feet 1040±40 px.
- No club background, no floor card, no name, no LIVE chrome, no second character.

The two source PNGs disagree with each other. Cute Happy wears a hoodie. The T-shirt plate has oval eyes. The artist produces one new master that combines Cute Happy with the T-shirt before painting the cycle. Neither source PNG is a finished frame.

## Frames

| Item | Contract |
| --- | --- |
| Count | 12 |
| Rate | 12 fps |
| Loop | Frame 12 cuts back to frame 01 with no pop |
| File | `frames/frame-01.png` … `frames/frame-12.png` |
| Canvas | 1200×1500, every frame, RGBA, straight alpha |
| Origin | Top-left. Body axis x=600 on frame 01 |
| Feet | Frame 01 and frame 12 share the same contact point, y=1380, within 2 px |
| Bounce | The whole figure may rise at most 36 px. It is back on y=1380 at frame 12 |
| Sway | Body axis stays inside x=564–636 |

Alpha rejects a frame when a green or black fringe is visible, when the edge halo is wider than 1 px, or when any corner pixel is opaque.

## Beat sheet

Both arms move together. Hands stay closed mittens. The shirt does not open at the shoulder.

1. Rest. Arms slightly away from the shirt. Weight centered.
2. Small squat. Arms still low.
3. Arms leave the sides.
4. Elbows about shoulder height. Body starts to rise.
5. Hands approach head height. Slight tilt to viewer-left.
6. Peak. Both arms up, body at the top of the bounce.
7. Still raised. Tilt returns to center.
8. Arms descend. Slight tilt to viewer-right.
9. Elbows at shoulder height. Body coming down.
10. Arms pass the hips.
11. Near rest, opposite of the squat in frame 02.
12. Rest again. Matches frame 01 closely enough to loop.

## Profile layer

The portrait is not painted into the frames. The gold ring is part of the body PNG. The inside of the ring is alpha 0.

`profile-track.json` sits next to `frames/` and uses this shape:

```json
{
  "id": "orange-hero-tee-dance",
  "name": "ไอ้ส้มจี๊ด",
  "fps": 12,
  "loop": true,
  "canvas": [1200, 1500],
  "frames": [
    { "file": "frames/frame-01.png", "profile": { "cx": 0, "cy": 0, "r": 0 } }
  ]
}
```

`cx`, `cy`, and `r` are integer pixels on that frame. They describe the transparent hole, not the outer gold ring. The circle and the hole must agree within 2 px. On frame 01, with the 600 px rest width, `r` is 70–90. Later frames move the circle with the chest. The photo is clipped to that circle at playback and drawn behind the ring.

A replacement profile is a square PNG. The runtime crops it to the circle. No frame is repainted.

## Playback proof, after the files exist

A local preview may composite the 12 body frames in order, then the same sample portrait through `profile-track.json`, on a flat dark ground so the alpha is visible. That preview is not the live overlay. It is not owner approval.

## Missing before any proof

1. The combined Cute Happy + white T-shirt master at the rest size above.
2. `frames/frame-01.png` through `frames/frame-12.png`.
3. `profile-track.json` measured on those frames.
