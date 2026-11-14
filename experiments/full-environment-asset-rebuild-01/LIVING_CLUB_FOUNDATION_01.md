# Living Club Foundation 01

**Status:** Implemented and regression-tested. Visual review: **REVISE / owner review required**.

## Preview and source flow

Preview: `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/`

Mock comments enter through the existing `MockEventSource`, then the existing `WorldDirector` normalizes and schedules JOIN/BAR events. Its `advance()` owns all five NPC positions, activity timers, cooldowns, viewer navigation, bar reservation and completion. The scene reads `project()` and depth-sorts those projected actors with the registered environment layers; it does not maintain a second position or behavior loop.

The preview configures roster slots 1–5 as autonomous dancers before start. Each has three walkable, distinct activity destinations and uses bounded idle, dance and cooldown ranges. Slot 0 remains available for the mock viewer, whose provider identity and portrait are projected from the Director. The registered BAR approach remains `(12, 3)`; the viewer ends the replay there with the bar reservation released.

The Director's screen-space movement checks now use the configured visible actor bounds without an additional 10–14 px padding. That padding made valid neighboring floor routes unreachable. A blocked autonomous target now gets one bounded replan window; after two seconds without progress the Director releases that target, keeps the current world position, and retries after cooldown. Event normalization, JOIN/BAR fields and the existing interaction lifecycle remain unchanged.

## Verification evidence

- `node --test`: **75 passed, 0 failed**.
- Additional deterministic stress replay: **24/24** three-minute autonomous runs completed JOIN → BAR → INTERACT → RESUME; all five NPCs moved and visited all three registered destinations in every run. The longest stationary navigation wait was 1.9 s.
- Actual post-fix browser preview: five autonomous NPCs ran with zero viewers through scene time **190.181 s** (190.1 seconds). The mock viewer then joined and the Director-owned actor reached and completed BAR, resumed at world `(12, 3)`, and released the slot.
- Motion trace: `evidence/living-club-foundation-01/motion-trace.json` contains **2081** samples at approximately 10 Hz from scene time **0.116–222.814 s**. It records **1778 zero-viewer samples** through 190.181 s and all viewer action transitions. Each NPC had 60–131 distinct recorded coordinates and visited three unique destinations in this browser run.
- Viewer transition samples: idle → navigating at **191.031 s**; navigating → interacting at **194.698 s**; interacting → resumed at **196.698 s**. Final Director projection reports `lastBarResult.state = completed`, no occupant, and `barFrontOcclusion = viewer foreground of fascia`.
- Frame interval from the final trace: p50 **16.7 ms**, p95 **16.8 ms**, p99 **16.9 ms**, over 1200 recent frame intervals. The exported runtime diagnostics array is empty. The final CUA surface did not expose a separate browser-console log collector.
- PNG captures are exact canvas renders at **360×640** and **1080×1920** in the same evidence directory. They show the registered scene and five actors. These were captured before the bounded-stall recovery correction; that final correction changed Director route recovery only, not scene data or drawing.

## Files in this mission scope

- `public/src/world-director.mjs` — uses calibrated visible bounds for Director-owned NPC and BAR route collision checks; existing event contract preserved.
- `experiments/full-environment-asset-rebuild-01/autonomy-config.mjs` — five actor registrations, activity destinations, spacing and sprite collision bounds.
- `experiments/full-environment-asset-rebuild-01/scene.mjs` and `index.html` — Director projections, shared actor renderer, browser captures and motion/state trace export.
- `tests/director-autonomy.test.mjs` — three-minute zero-viewer movement, spacing, activity, JOIN identity and BAR lifecycle regressions.
- `experiments/full-environment-asset-rebuild-01/LIVING_CLUB_FOUNDATION_01.md` — this mission's verification and visual-gap record.
- `experiments/full-environment-asset-rebuild-01/evidence/living-club-foundation-01/scene-360x640.png` — exact 360×640 browser canvas capture.
- `experiments/full-environment-asset-rebuild-01/evidence/living-club-foundation-01/scene-1080x1920.png` — exact 1080×1920 browser canvas capture.
- `experiments/full-environment-asset-rebuild-01/evidence/living-club-foundation-01/motion-trace.json` — post-fix browser motion and Director state trace.

The approved environment artwork and registered bar/sofa source images were not regenerated or edited.

## Remaining visual gaps

- Five simulated actors are intentionally much sparser than the full-club master crowd; the master crowd was not presented as simulated.
- The reused dancer bodies are visibly simpler than the approved master characters. This slice does not establish character-art fidelity or owner visual acceptance.
- The BAR depth result is verified at the registered approach and replay end pose. This does not validate every possible body pose against every fascia segment.

Do not treat passing tests or the screenshots as owner visual approval.
