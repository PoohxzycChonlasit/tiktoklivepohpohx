# 05 — Animation catalog

## Implemented data and runtime behavior

### Movement and general states

The living-scene renderer uses eight walk phase keys driven by Director movement distance, with direction derived from world X/Y delta. It also has idle, walk, generic bar gesture, guard, social, DJ-watch, short reaction and dance presentations. Animation is render-side; authoritative positions/action windows remain Director-owned.

### Dance

The current catalog contains 24 named routines: Side Shuffle, Heel-Toe, Robot, Disco Point, Funky Side-Step, Running Man, Chicken Wing, Playful Spin, Overhead Wave, Big Arm Swing, Cross-Step, Playful Stomp, Bass Bounce, Shoulder Roll, Vogue Frame, Toe Tap, Air Guitar, Electric Slide, Hype Clap, Tiny T-Rex, Lantern Wave, Disco Orbit, Robot Lock and Heel Kick. Each has authored pose data (mostly six poses; Playful Spin has eight), 120 BPM metadata and an 8–12 beat span. The renderer interpolates poses and caches frames; these are not 24 frame-by-frame character sprite sheets.

Contact sheets: [24 routine motion samples](references/24-dance-motion-contact-sheet.png) and [8 walk phases](../../../../experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-customer-character-redesign-02-20-8-walk-phases.png). These are authored pose/visual samples; they do not demonstrate every routine continuously in the public feed.

## Reference comparison

The approved viewer/character reference calls for recognizable idle, walk, dance and cheer poses with a circular actual portrait head. The staff/effects sheet shows four explicit DJ states (idle/groove, mix, raise, hype) and four bartender states (idle, pour, shake, serve). Current code has pose-data variety for ordinary dancing but lacks proof of that distinct DJ sequence and has no active bartender service role. No separately proven turn, drink-handoff, chat exchange, partner dance or crowd-gather sequence exists in the current default preview.

## Quality gaps

- Body and clothing are readable in the high-resolution contact sheet but often compress into repeated silhouettes at 360×640 with 100 actors.
- Distinct routine IDs do not guarantee perceptually distinct movement, especially when viewed in short windows at low scale.
- Shoulder/elbow/wrist anatomy and asset-specific deformation require visual inspection, not just routine counts.
- Foot anchor and circular head attachment must be checked through turns and transitions in the integrated renderer.

## Recommended catalog order

1. Keep and visually validate current idle/walk/dance transitions in the actual 9:16 product output.
2. Add a small set of authored standing talk/cheer/bar-service and DJ gestures, each tied to a real Director state and readable silhouette.
3. Improve transitions and event reactions before expanding routine count. Each new animation should have a continuity clip, foot/head anchor test and low-resolution contact sheet.
4. Keep sitting poses disabled under the standing-only override.
