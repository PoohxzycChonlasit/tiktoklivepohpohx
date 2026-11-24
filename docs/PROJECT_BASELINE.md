# NO CHILL CLUB — Project Baseline

**Canonical baseline date:** 2026-11-15
**Code checkpoint:** `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` (`codex/full-project-recovery-and-github-sync-01`)
**Authority:** current owner decisions and the approved 2026-11-14 reference pack, then source and reproducible evidence. Historical docs and screenshots are not current authority.

## Product and design lock

NO CHILL CLUB is a true 2D isometric social life simulation for an interactive portrait 9:16 feed. TikTok comments and Gifts should drive a noncombat social show. Adult NPCs act autonomously even with no viewers; viewer actors use a circular profile-photo head. One World Director owns actor identity, positions, autonomy, interaction reservations and action states. The approved nightclub art and five distinct original adult NPC designs are owner-approved. The approval does not extend to every animation, seated pose, renderer integration, or runtime screenshot.

Do not reintroduce 3D/2.5D, Orange Buddy/blob characters, the legacy SOCIAL LOUNGE look, or Battle/VS/PvP. The latest master is the owner-supplied archive `C:\Users\POOHXYZ\Downloads\NO_CHILL_CLUB_APPROVED_MASTER_REFERENCE_AND_GAMEPLAY_PACK_2026-11-14.zip`; it is outside the repository and must remain unmodified.

## Canonical runtime architecture

```mermaid
flowchart LR
  Console[Owner Console] -->|Mock or optional local adapter| Director[WorldDirector]
  Director -->|stage projection| Publisher[Loopback Publisher]
  Publisher --> Bridge[127.0.0.1 snapshot bridge]
  Bridge --> Subscriber[Overlay Subscriber]
  Subscriber --> Renderer[Public 9:16 canvas]
  TestPage[Isolated living-club preview] --> Mock[MockEventSource]
  Mock --> TestDirector[Same WorldDirector class, separate test-page instance]
  TestDirector --> Preview[Isolated 2D canvas]
```

The production console constructs one `WorldDirector` in `public/src/console-app.mjs`. It consumes mock events and can optionally start the local `TikFinityAdapter`; its projections go through `public/src/loopback-client.mjs`, `server/loopback_server.py`, and the overlay subscriber. The overlay renders the projection; it does not own the product world state.

The living-club page uses that same Director implementation but constructs a separate instance in an isolated mock session. It is a proof page, not a second in-product authority. Its renderer is separate from `public/src/stage-renderer.mjs`; public Studio integration is unfinished.

## Active entry points and dependencies

| Entry | Role | Status |
|---|---|---|
| `public/console/index.html` → `public/src/console-app.mjs` | Owner console, event controls, single production Director, audio routing, snapshot publishing | Active DEMO path |
| `public/studio/index.html` | Local test Studio; embeds the public overlay and console app | Active entry, legacy lounge artwork |
| `public/overlay/index.html` → `public/src/stage-renderer.mjs` | Read-only 9:16 overlay renderer and loopback subscriber | Active entry, legacy lounge artwork |
| `server/loopback_server.py` | Loopback-only static server and latest-snapshot bridge; binds `127.0.0.1`, default port 4173, default static root `public/` | Active local transport; no external server |
| `experiments/full-environment-asset-rebuild-01/index.html` → `scene.mjs` | Living-club mock with five autonomous NPCs, viewer, BAR and VIP controls | Best integrated isolated preview; not the public renderer |
| `public/src/world-director.mjs` | Event scheduling, actor/world/action state, projection | Protected shared contract |

The preview's direct file dependencies are material: `scene.mjs` imports the shared Director and mock source, plus `autonomy-config.mjs`, `avatar-renderer.mjs`, and `scene-geometry.mjs`. It fetches environment/NPC manifests and uses registration data and bar/sofa layers from `experiments/asset-registration-02/`; `autonomy-config.mjs` and the renderer reuse `experiments/full-2d-isometric-club-01/scene-geometry.mjs`. Do not move those three experiment roots without first updating all imports/fetches and tests.

The optional adapter is a local WebSocket client at `127.0.0.1:21213`, off by default. It is not a direct TikTok integration and does not establish provider access or permission. `node --test` is the root regression command; there is no root `package.json` or build script.

## Verified capabilities and evidence status

**Source/test verified:** the Director and normalizer preserve the JOIN/CHAT/GIFT contracts, bounded queue and dedupe behavior. BAR and single-seat VIP actions, identity projection, five-NPC autonomy, and mock portrait fallback have tests. `node --test` was rerun for this consolidation on 2026-11-15: **87 passed, 0 failed, 0 skipped**. The integrated preview has stored mock replay traces and 360×640 / 1080×1920 captures; the latest trace records viewer sofa navigation, sitting, standing, exit, resume, and released occupancy. A browser sample reported p50/p95/p99 frame intervals of 16.7/16.8/16.8 ms over 1,200 intervals; this is not a streaming benchmark.

**Still a gap:** public Studio/overlay uses the older SOCIAL LOUNGE renderer while the living club is an isolated canvas. The environment screenshot remains sparse versus the master. Seated actor head/body/cushion/table registration is not visually accepted. Actual TikTok LIVE, OBS/browser-source rehearsal, licensed audio, and real-provider identity/event behavior are not verified. Passing tests do not establish visual approval.

## Protected components

- The single `public/src/world-director.mjs`, event normalization, identity semantics, and event/action contracts.
- Public console/overlay transport and current regression tests until the replacement path proves compatibility.
- The owner-approved master pack and five approved NPC designs.
- Current BAR/VIP interaction source, registered asset anchors/manifests, mock avatar assets, and their evidence.
- Historical source and screenshots: no deletion, bulk move, overwrite, or cleanup by filename alone.

## Git checkpoint

The recovery commit is the current HEAD on `codex/full-project-recovery-and-github-sync-01`, pushed to the private repository. `main` remains at `70f8202e547fc17e3fdd58ae1867763786ce9d4b`; the recovery branch is one commit ahead. At consolidation start, no tracked file had a local change; the repository had 823 untracked files and 7,260 ignored local items when fully enumerated. This mission's documentation edits are intentionally left uncommitted and unstaged. No source or asset cleanup has been run.

## Next READY mission

**`PUBLIC-2D-VERTICAL-SLICE-INTEGRATION-01`** — use the existing public console Director and event path to render the approved living-club scene in the public 9:16 Studio/overlay. Keep the isolated page as a fixture, not a second runtime owner. Include only the necessary correction/registration of the rejected sofa composition. Acceptance needs real browser captures at 360×640 and 1080×1920, mock JOIN→BAR and JOIN→VIP→SIT→STAND→RESUME replays, one stable actor per viewer, no duplicate/blocked movement, regression tests, and an owner-reviewable sofa/table close-up. Do not connect real LIVE as part of that mission.
