# NO CHILL CLUB — Project Recovery Audit

**Mission:** `FULL-PROJECT-RECOVERY-AND-GITHUB-SYNC-01`\
**Audit date:** 2026-11-15\
**Scope:** recovery and safe checkpoint only; no new gameplay, LIVE connection, PR, merge, or deployment.

## Evidence labels

- **VERIFIED** — inspected or executed in the current checkout during this audit.
- **REPORTED** — stated in existing checkpoint/evidence documents, not independently reproduced unless noted.
- **IMPLEMENTED / UNTESTED** — source is present, but current evidence does not establish the behavior.
- **BROKEN / GAP** — current runtime or evidence contradicts the desired product state.
- **NOT IMPLEMENTED** — no current source/evidence establishes the capability.
- **UNKNOWN** — the available local evidence is insufficient.

## 1. Actual project goal

Build a mock-first, portrait 9:16, true 2D isometric social nightclub with autonomous adult NPCs and viewer-linked actors. One `WorldDirector` owns actor identity, world coordinates, autonomy, object reservations, and action lifecycles. The approved 2026-11-14 master pack is the visual authority. The existing bar and VIP sofa interactions, five owner-approved NPC designs, and circular photo heads for viewer actors must be preserved. The mock path must work before any authorized LIVE adapter is considered.

## 2. Current verified milestone

**VERIFIED:** the current source has one shared `public/src/world-director.mjs`; `node --test` passes 87 tests. The isolated living-club preview at `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/` imports that Director and the existing mock event source. Its browser controls expose JOIN, BAR, and VIP replays. A manual VIP replay showed one viewer identity, movement through a Director world coordinate, a sitting state, and return to `resumed`; the page reported five autonomous NPCs and one matching viewer actor. A saved trace records a completed sofa lifecycle and a free seat, plus five autonomous actors. A separate UI check confirmed that `public/studio/` still shows the older “SOCIAL LOUNGE” demo and 20-person roster. The public Studio and isolated living-club preview are not yet one user-facing scene.

This is a working local interaction slice, not an integrated LIVE product or an owner-accepted scene. Visual review remains **REVISE**.

## 3. Repository and branch information

- Repository: `F:\Projects\tiktoklivepohpohx`
- Existing remote: [PoohxzycChonlasit/tiktoklivepohpohx](https://github.com/PoohxzycChonlasit/tiktoklivepohpohx), verified **private**, not archived; connected account reports push/admin permission.
- Audit base: local `main` at `70f8202e547fc17e3fdd58ae1867763786ce9d4b`; `origin/main` was the same commit. The repository contained one commit and one worktree at inspection.
- Intended recovery branch: `codex/full-project-recovery-and-github-sync-01`, based on that `main` commit. The final commit SHA and remote result are reported separately after the single commit/push.
- The worktree initially had 17 modified tracked files and 8,429 untracked entries. No existing files were deleted or reverted.
- No `.gitignore` or `.gitattributes` existed at inspection. Git LFS is installed, but no tracked files use LFS and no LFS attributes are configured. The recovery adds a narrow `.gitignore`; it does not add LFS.
- GitHub’s branch-protection/ruleset read endpoint returned 403 to the connected integration. Only `main` was listed remotely. A normal push to a new branch is the authorized check; no force push or protection bypass is permitted.

## 4. Complete system inventory

| Area | Current source and role | Audit status |
|---|---|---|
| Owner console | `public/console/index.html`, `public/src/console-app.mjs`; mock controls, transport, local adapter toggles, and preview wiring | Present; still drives legacy public scene |
| Public output | `public/overlay/index.html`, `public/src/stage-renderer.mjs`, `public/styles.css` | 9:16 canvas and loopback subscriber exist; visible scene is the older social-lounge presentation |
| Test Studio | `public/studio/index.html` | Loaded in browser; says DEMO and displays old 20-person lounge, not the new environment |
| World state | `public/src/world-director.mjs`, `public/src/bar-layout.mjs` | Shared event queue, projections, identity, BAR/VIP actions, reservations, and autonomy are in source and regression tests |
| Events | `event-normalizer.mjs`, `mock-event-source.mjs`, `tikfinity-adapter.mjs`, `loopback-client.mjs`, `snapshot-apply.mjs`, `server/loopback_server.py` | Local mock/loopback paths present; TikFinity adapter is optional and off by default |
| Isolated integrated 2D scene | `experiments/full-environment-asset-rebuild-01/{index.html,scene.mjs,autonomy-config.mjs}` | Imports the shared Director and mock source; separate canvas renderer, not yet public Studio’s renderer |
| Earlier viewer/BAR preview | `experiments/full-2d-isometric-club-01/` | Director-owned viewer body/photo head and BAR preview; README records known collisions and visual limitations |
| Registered furniture | `experiments/asset-registration-02/` | Calibrated bar/sofa layers, anchors, masks, collision and browser fixtures; explicitly not production approved |
| NPC art | `experiments/full-environment-asset-rebuild-01/assets/npc-art-correction-01/` | Five distinct owner-approved designs; Idle/Walk/Dance transparent frames, common foot anchors, one Maya sofa pose |
| Existing public artwork | `public/assets/{club,iso,iso-club,iso-painted}/`, `public/iso/` | Active legacy art and prior 2D experiments; not the latest approved master artwork |
| Tests | `tests/` plus experiment-local test files | `node --test` currently passes 87/87 |
| Audio | `public/src/audio-director.mjs`, `public/src/audio-routing.mjs` | Local synthesized loop and optional local speech/audio routing; music rights and OBS output are not verified |
| Design and evidence | `design/`, `evidence/` | 242 design files / ~110 MiB and 634 top-level evidence files / ~391 MiB; largely historical, repetitive, or separate review rounds |
| Handoff/tool material | `_handoff/`, `.agents/`, root ZIP/RAR exports | 7,227 files / ~1.5 GiB in `_handoff`; includes duplicate packs and a bundled Blender distribution. Not required by the runtime |

The six experiment roots account for 479 files / ~169.6 MB: `asset-decomposition-01` (70 / 19.4 MB), `asset-registration-02` (36 / 32.7 MB), `full-2d-isometric-club-01` (184 / 37.4 MB), `full-environment-asset-rebuild-01` (61 / 62.2 MB), `code-first-visual-rebuild-01` (112 / 16.0 MB), and `procedural-club-poc-01` (16 / 1.6 MB). Only the middle three 2D previews and their tests/assets are included in this sync; the others are classified in section 10 and retained locally.

The full approved reference archive supplied by the owner is `C:\Users\POOHXYZ\Downloads\NO_CHILL_CLUB_APPROVED_MASTER_REFERENCE_AND_GAMEPLAY_PACK_2026-11-14.zip`. Its five authoritative images are `01_FULL_CLUB_VISUAL_MASTER.png`, `02_ARCHITECTURE_STAGE_BALCONIES.png`, `03_LOUNGE_BAR_FURNITURE_PROPS.png`, `04_VIEWER_CHARACTER_HEADS_AND_POSES.png`, and `05_STAFF_SHOW_EFFECTS_AND_CROWD.png` in the archive’s `01_APPROVED_VISUAL_MASTER/` folder. The pack is external to this checkout; it was inspected but not copied or altered.

## 5. Authoritative runtime entry points

- Public local run: serve the repository root and open `public/studio/`; the Studio embeds `public/overlay/`. The dedicated loopback server is `server/loopback_server.py`, binding to `127.0.0.1` by default, with `/loopback/v1/health` and `/loopback/v1/snapshot` routes. Port 4173 is its default; the observed 8789 preview server was a separate static server.
- Product world authority: `public/src/world-director.mjs`. The integrated experiment imports it directly (`../../public/src/world-director.mjs`); no second `WorldDirector` class or second world-state owner was found in that flow.
- Mock gateway: `MockEventSource` feeds normalized events into the Director. `TikFinityAdapter` is an optional local WebSocket adapter; it does not constitute a TikTok LIVE connection.
- Local preview event flow: mock button → `MockEventSource` → event normalizer/Director queue → Director-owned actor/action projection → isolated scene renderer. Public-console output separately travels through the loopback snapshot server/client into the public overlay.
- Renderer status: the public stage renderer and isolated isometric scene are separate canvas renderers. The isolated preview projects the shared Director state; the public Studio remains on its older renderer/art path. Thus one world-state owner is verified, but the intended single production 2D renderer is not yet achieved.

## 6. Current assets and source locations

- The 2026-11-14 pack contains five approved full-scene and component references. They are visual masters/concept sheets, not transparent, independently registered production sprites.
- `experiments/full-environment-asset-rebuild-01/assets/` contains floor, architecture, vegetation, entrance, environment-source composites, five NPC source atlases/15 transparent state sprites, and one Maya sofa pose. `asset-manifest.json` uses 941×1672 reference pixels for most environment layers; those screen placements are not a calibrated reusable world-space art source.
- `experiments/asset-registration-02/assets/` separates the bar into shelves, top, fascia, and ten stools, and separates VIP sofa back/seat from the foreground occluder. Its manifest records a 16×16 isometric grid, a bar approach at `(12,3)`, sofa seat `(0,8)`, and approach `(3,7)`. Recomposition checks are exact for the source pixels; missing hidden pixels are not reconstructed.
- `experiments/full-2d-isometric-club-01/assets/` contains the viewer body sheet, generated fictional portrait, fallback portrait, environment/furniture parts, and renderer metadata. Viewer photos are loaded from local mock assets; no external profile fetch is implemented.
- The integrated renderer loads the registered furniture layers and uses foot anchors to sort sprites. The Maya sit image is a standalone pose; the evidence does not establish natural hip-to-cushion registration in the complete sofa/table composition.

## 7. Working versus incomplete features

| Feature | Current result |
|---|---|
| JOIN/CHAT/GIFT normalization, dedupe, queue and projection | **VERIFIED by tests**; current contracts remain in the existing Director |
| Viewer identity/avatar | **VERIFIED in source/tests**: provider ID if present, session/name fallback otherwise, optional local avatar reference, illustrated fallback |
| BAR | **VERIFIED by current 87-test suite and browser evidence**: Director navigation, reservation, interaction, release, resume; preview uses `(12,3)` |
| VIP sofa | **VERIFIED as action lifecycle**: seat reservation, navigate, sit, stand, exit, resume; browser trace reports one seat released and no duplicate viewer actor |
| Autonomous zero-viewer activity | **VERIFIED by regression suite; reported in traces** for five Director-owned NPCs and distinct destinations |
| Five approved NPC identities | **VERIFIED in manifest/render mapping** for Director actors 1–5; owner’s prior design approval is preserved. One authored pose per state is not a multi-frame animation loop |
| Portrait head | **VERIFIED for the generated mock viewer portrait** in the isolated renderer; real user profile data is neither fetched nor stored in this mock path |
| Integrated public 9:16 scene | **GAP**: public Studio still displays the old SOCIAL LOUNGE/20-person art. Living-scene controls live on a separate experiment page |
| Owner-approved visual composition | **NOT ACCEPTED**: runtime differs in style, density, environment placement and seated composition; tests do not change this status |
| Actual TikTok LIVE events, OBS broadcast, voice service or licensed music | **NOT IMPLEMENTED / UNKNOWN** as production integrations; no live account was connected |

## 8. Current test/build results

- **VERIFIED:** `node --test` — 87 tests passed, 0 failed, 0 skipped/cancelled; final run duration about 5.72 seconds in this checkout.
- **VERIFIED:** syntax checks passed for 47 `.mjs` files and `server/loopback_server.py`. The staged whitespace check found one pre-existing Markdown hard-break (trailing spaces) in `NPC_ART_CORRECTION_01.md`; the scoped check excluding that unchanged line passed.
- **VERIFIED:** local browser loaded the living-club page at 9:16 and showed `resumed`, one matching viewer actor, five autonomous NPCs, and a free bar status. During the replay the actor’s world coordinate changed and the page reported `sitting`; the saved trace contains `navigating → sitting → standing → navigating → resumed` for `vip-sofa`.
- **VERIFIED sample, not benchmark:** browser displayed frame intervals p50 16.7 ms / p95 16.8 ms / p99 16.8 ms over 1,200 recent intervals. This is a local preview sample, not a sustained-stream or target-device benchmark.
- **UNKNOWN:** no package manager manifest or build script is present at the root. `node --test` is the existing project-wide check. The Python gateway was source-inspected; this report does not claim deployment or external adapter verification.
- Older mission reports cite 57, 69, 75, 79, or 87 passing cases at different points. Those are historical snapshots. The 87 result above is the current run.

## 9. Visual acceptance versus visual debt

The approved 2026-11-14 master is a dense, hand-detailed pixel/isometric club composition. The current browser runtime is a smoother, glossy raster environment with a largely empty floor, fewer figures, grouped furniture, and differences in bar/facade/light treatment. The scene screenshot and reference comparison are not an owner acceptance.

The latest seating evidence is also incomplete for the owner’s requested visual gate. The Maya pose contact sheet shows a character pose without a sofa or table; the full-scene capture is too wide to establish hip-to-cushion contact or table clearance. It therefore does not resolve the rejected seated composition. A correctly scaled and registered body/hip-to-seat pose, actual sofa/table close-up, stable photo-head anchor and explicit back-seat/foreground occlusion still need visual review. No claim of seating-art acceptance is made.

## 10. Duplicate and obsolete experiments

- `experiments/asset-decomposition-01/`: early transparent-layer and fixture proof; superseded by `asset-registration-02` and current Director preview.
- `experiments/full-2d-isometric-club-01/`: valuable earlier viewer/BAR implementation and source art; keep as a runnable predecessor, not as current public scene authority.
- `experiments/full-environment-asset-rebuild-01/`: current best integration evidence. Its `README.md` is stale: it describes an empty environment with no Director/actors, contradicting `index.html`, `scene.mjs`, `LIVING_CLUB_FOUNDATION_01.md`, `NPC_ART_CORRECTION_01.md`, and the current browser page. Use those newer source/evidence files for status; the stale README is left unedited under this mission’s scope.
- `experiments/code-first-visual-rebuild-01/`: independent REVISE art/renderer prototype; not adopted.
- `experiments/procedural-club-poc-01/`: owner-review projection sandbox using 3D/WebGL. Its own review says not to adopt; it conflicts with the 2D product and is excluded from the recovery sync.
- Old orange/blob, Rive, Blender, Golden Look candidate, old LIVE concept and chat/handoff packages are historical or superseded. They remain on disk but are not current visual authority.
- `README.md`, `docs/M5_CODEX_MISSION.txt`, and `docs/VISUAL_LOCK.md` carry earlier product/art assumptions; treat them as historical because they conflict with the current 2026-11-14 pack and later owner decisions. `CHECKPOINT.md` is useful history but its latest recorded checkpoint predates those decisions.
- `docs/tooling.md` records local absolute paths and tools that are not part of the runtime; it is kept local rather than synced.
- `public.rar` duplicates source exports; the 128.8 MB root master-agent handoff archive duplicates extracted handoff files. Neither is needed for a runnable checkpoint.

## 11. Architecture and asset-pipeline risks

1. State and rendering are decoupled inconsistently: the Director is shared, but multiple canvases and scene data implementations remain. The isolated proof is not what the public Studio displays.
2. Scene/environment art mixes reference-pixel placement with world-grid interaction anchors. A mapping exists for the registered bar/sofa but is not a general, source-authored scene coordinate and depth convention.
3. The environment master is flattened raster concept art; extracted layers group several objects and require guessed/hand-drawn masks. Hidden artwork absent from flattened layers cannot be recovered by alpha tests.
4. Furniture collision, standing/seat anchors, sprite foot/head anchors and front/back occlusion are mission-local metadata, not yet a complete shared scene asset contract.
5. The current sofa pose is technically loaded and its Director state completes, but the whole sofa/body/table composition remains visually rejected or unverified. This is the concrete current art blocker.
6. Older docs and the full-environment README contradict newer source and evidence. No source code was changed in this recovery audit to hide that documentation drift.

## 12. TikTok LIVE integration blockers

- Only local mock comments and a loopback snapshot gateway were exercised. No TikTok API or account was connected.
- The optional TikFinity WebSocket client expects a local service at `127.0.0.1:21213` and is off by default. Provider availability, event permissions, identity namespace stability, gifts, reconnect behavior and legal/data rights are not established here.
- There is no verified OBS/browser-source broadcast, stream output capture, audio rights approval, real event replay, or operator runbook. Therefore “LIVE MVP” remains a future gate, not a status claim.
- No paid services, account credentials, or raw viewer profile data are included in the selected checkpoint.

## 13. Reusable components and assets

- **Keep:** `WorldDirector`, existing normalizer, `MockEventSource`, loopback client/server, bar layout and queue contract.
- **Keep:** `experiments/full-environment-asset-rebuild-01` integrated page as the most complete reproducible mock scene; it imports the existing Director rather than introducing a second one.
- **Keep:** five NPC identity mappings, transparent state sprites, shared foot anchors and the viewer’s circular generated mock portrait/fallback.
- **Keep for calibration:** bar/sofa depth layers and `asset-registration-02/asset-manifest.json`; they are useful calibrated candidates, not production-approved art.
- **Keep:** current 87-test suite and selected experiment manifests, browser captures and motion traces.
- **Do not promote as approved art:** old `public/assets/club` bean artwork, historical orange characters, screen-registered full-club compositions, or the 3D sandbox.

## 14. KEEP / FIX / REPLACE / ARCHIVE

| Decision | Scope | Reason |
|---|---|---|
| KEEP | Existing World Director, event contracts, mock/local gateway, 87 tests, approved five NPC identities | Working and compatible with the product constraints |
| KEEP | Registered bar/sofa layers and isolated living-club replay | Reusable source and evidence already exercise the shared Director |
| FIX | Public Studio/overlay scene integration and stale documentation | The user-facing public path still shows the old lounge; scene README is contradicted by runtime |
| FIX | Sofa seated-body registration, head/neck anchor, table clearance and occlusion | Owner explicitly rejected the visible seated composition; current captures do not prove cushion contact |
| REPLACE selectively | Legacy public visual presentation and incompatible environment cutouts | It does not match the latest master; replace only after integrating the current mock scene and owner review |
| ARCHIVE locally / exclude from checkpoint | `_handoff`, large top-level evidence, duplicate archives, `.agents` tool snapshot, superseded 3D and old mascot prototypes | Heavy, duplicated, historical, conflicting or not required to run the current 2D slice |

No excluded file was deleted.

## 15. Continue vs partial rebuild vs restart

**Recommendation: CONTINUE, with a partial 2D renderer/art integration repair. Do not restart.** The existing Director contract, mock event path, BAR/VIP lifecycles, autonomy, avatar mapping, tests and local preview provide a usable base. The material defect is that the public Studio is not wired to the current scene renderer, and the environment/seated art still fails visual review. Rewriting the simulation or changing engines would discard verified work without evidence that the Director or canvas rendering blocks the MVP.

## 16. Evidence supporting the decision

- Current `node --test`: 87/87 passed.
- Current browser DOM and screenshot: `public/studio/` displays “SOCIAL LOUNGE”, 20/20 demo roster, and legacy scene; isolated living preview displays the mock 2D environment and existing replay controls.
- Saved `experiments/full-environment-asset-rebuild-01/evidence/sofa-interaction-01/browser-motion-trace.json`: five autonomous actors; one viewer with `assets/mock-portrait-v1.png`; `vip-sofa` state transitions through approach, sit, stand and exit; slot ends unoccupied. This is mock data.
- Saved 360×640 and 1080×1920 captures and frame traces under the same experiment demonstrate the isolated canvas output and local pacing sample.
- `asset-registration-02/README.md` and manifest record layer recomposition checks, coordinates, masks and explicit limits: hidden pixels, broader occlusion and owner approval are still open.
- The current screenshots show substantial style, crowd-density and seating-composition debt relative to the approved master. Passing tests do not prove a visual match.

## 17. Shortest path to a usable LIVE MVP

1. Make the current living-club scene the public Studio/overlay preview while keeping the same `WorldDirector`, event normalizer and loopback mock path.
2. Resolve the rejected sofa composition and obtain owner visual review of the real 9:16 browser rendering, including JOIN→BAR and JOIN→VIP→SIT→STAND→RESUME.
3. After mock acceptance, perform a separately authorized adapter/identity/rights preflight. Validate the local adapter with synthetic input; do not connect real LIVE without explicit scope.
4. Verify OBS/browser-source video and audio locally with approved audio, then request a bounded real-LIVE smoke only if the owner separately authorizes it.

This audit stops before those follow-on missions.

## 18. One smallest recommended next mission

**`PUBLIC-2D-VERTICAL-SLICE-INTEGRATION-01`** — promote the existing isolated 9:16 scene into `public/studio/`/`public/overlay/`, reusing the existing Director and local mock gateway. Keep the scope to renderer/event wiring and the already rejected sofa composition; do not change the TikFinity adapter or add features. Acceptance should be the actual public browser page at 360×640 and 1080×1920, a mock JOIN→BAR replay and a mock VIP seat lifecycle with a close-up proving body-to-cushion contact, no duplicate actors, and no regressions. **Do not begin this mission as part of this recovery checkpoint.**

## Sync safety record

The repository was confirmed private and the connected GitHub account has push access. The staged source, assets and experiment evidence were screened across 75 text files for common credential and email patterns; no matches were found. `_handoff`, broad top-level `evidence`, duplicate archives, local tool snapshots, the local tooling note, old design systems and superseded prototypes are intentionally excluded from the sync, retained locally, and identified above. No public visibility change, LFS installation, PR, merge, force push or deployment was performed.
