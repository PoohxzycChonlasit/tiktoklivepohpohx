# NPC Art Correction 01

**Status:** IMPLEMENTED / TESTED / OWNER VISUAL REVIEW REQUIRED  
**Visual acceptance:** Not claimed. Owner approval remains open.

## Result

Created five distinct original adult characters and integrated their Idle, Walk, and Dance art with Director actor IDs 1–5 in the isolated environment preview. The approved club environment, World Director, autonomy behavior, viewer event contract, and viewer portrait renderer remain in use.

The reference review used the approved full-club master and the approved character heads-and-poses reference from the 2026-11-14 pack. The new art follows the club's dark formalwear, purple/magenta palette, cyan and gold accents, and isometric crowd scale. No environment art was regenerated.

## Character set

| Director ID | Character | Distinguishing design |
|---:|---|---|
| 1 | Maya Vale | Deep-brown skin, curly high ponytail with magenta braid, plum satin jacket and tailored trousers |
| 2 | Kenji Mori | East Asian man, side-parted undercut, midnight-indigo suit, cyan satin lapels |
| 3 | Zuri Kade | Deep espresso skin, silver-lavender swept braids, teal asymmetric jacket and violet wide-leg trousers |
| 4 | Malcolm Rey | Broad build, short coiled high-top and beard, champagne satin bomber with violet panel |
| 5 | Iris Sol | Light olive skin, copper bob and freckles, asymmetric plum dress, violet tights and gold-accented boots |

Each character has one transparent RGBA frame for each state. Frames are 512×896 px, normalized to 840 visible pixels with a common foot anchor at (256, 875). The preview renders them at 100 px height. The manifest preserves source bounds, visible bounds, atlas-cell references, and anchors.

## Integration and behavior

- The preview loads the manifest and all 15 sprites at startup and fails fast if any Director ID 1–5 is missing or mapped more than once.
- Existing Director projections remain authoritative. `navigating` selects Walk, `dancing` selects Dance, and other states select Idle. Foot anchors position the sprites at projected world points; existing depth ordering is retained.
- Viewer actors continue through the existing renderer with the circular mock profile photo as the head. The viewer remains separate from the five NPC identities.
- No shared Director or event contract was changed; no second simulation was added.

## Verification

- `node --test`: **79 passed, 0 failed** (5.63 s test duration).
- The suite includes the 180-simulated-second, zero-viewer autonomy case; viewer JOIN→BAR completion and release; spacing and blocked-path checks; and four NPC-art checks covering identity mapping, transparent PNG bounds, foot anchors, and preview projection.
- Browser replay trace: 509 samples, 51.22 simulated seconds, five autonomous NPCs, and 60 state transitions. Viewer actor 0 moved from world (6, 8) to (12, 3), transitioned requested → navigating → interacting → completed → resumed, retained `assets/mock-portrait-v1.png`, and finished with the BAR free. The trace includes 418 zero-viewer samples.
- Zero-viewer browser trace: 224 samples over 22.65 simulated seconds. All five NPCs showed Idle, navigating, and Dancing states; four actors changed world positions in that interval, while one remained on its dance destination.
- Active embedded-preview metrics: p50 **16.7 ms**, p95 **17.0 ms**, p99 **17.4 ms** (1,200 frame intervals).
- The Edge tab used for file export was background-throttled; its captured trace measured p50 **1,016.4 ms**, p95 **1,016.9 ms**, p99 **5,066.2 ms**. Treat those export-tab metrics as background-tab throttling, not the active preview's frame cadence.
- Browser canvas captures are verified at exactly 1080×1920 and 360×640 physical pixels. The local preview remains open at `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/`.

## Evidence

- Contact sheet: `evidence/npc-art-correction-01/npc-character-contact-sheet.png`
- Zero-viewer captures: `evidence/npc-art-correction-01/npc-art-1080x1920.png`, `evidence/npc-art-correction-01/npc-art-360x640.png`
- Zero-viewer trace: `evidence/npc-art-correction-01/npc-art-motion-trace.json`
- Resumed-viewer captures: `evidence/npc-art-correction-01/viewer-resumed-1080x1920.png`, `evidence/npc-art-correction-01/viewer-resumed-360x640.png`
- JOIN→BAR→RESUME trace: `evidence/npc-art-correction-01/viewer-replay-motion-trace.json`

## Changed files

- `experiments/full-environment-asset-rebuild-01/NPC_ART_CORRECTION_01.md`
- `experiments/full-environment-asset-rebuild-01/scene.mjs`
- `experiments/full-environment-asset-rebuild-01/tests/npc-art-assets.test.mjs`
- `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/NPC_ART_PROMPTS.md`
- `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/manifest.json`
- `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/tools/build-npc-sprites.ps1`
- Source atlases:
  - `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/source-atlases/npc-01-maya-vale-atlas.png`
  - `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/source-atlases/npc-02-kenji-mori-atlas.png`
  - `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/source-atlases/npc-03-zuri-kade-atlas.png`
  - `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/source-atlases/npc-04-malcolm-rey-atlas.png`
  - `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/source-atlases/npc-05-iris-sol-atlas.png`
- Runtime sprites (`experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/sprites/`):
  - `npc-01-idle.png`, `npc-01-walk.png`, `npc-01-dance.png`
  - `npc-02-idle.png`, `npc-02-walk.png`, `npc-02-dance.png`
  - `npc-03-idle.png`, `npc-03-walk.png`, `npc-03-dance.png`
  - `npc-04-idle.png`, `npc-04-walk.png`, `npc-04-dance.png`
  - `npc-05-idle.png`, `npc-05-walk.png`, `npc-05-dance.png`
- Evidence files listed above, under `experiments/full-environment-asset-rebuild-01/evidence/npc-art-correction-01/`.

## Remaining visual gaps

- The five NPCs are cohesive and distinct, but their smoother illustration finish is still less pixel-detailed than the approved crowd characters; facial detail is small at 360×640.
- Five simulated NPCs leave the approved full-club floor much sparser than the master crowd. Crowd expansion was outside this correction.
- Each state uses one authored pose image. This implements the required Idle, Walk, and Dance poses, but it does not provide a multi-frame loop within each state.
- Owner review of the contact sheet and both runtime captures is still required before visual acceptance.
