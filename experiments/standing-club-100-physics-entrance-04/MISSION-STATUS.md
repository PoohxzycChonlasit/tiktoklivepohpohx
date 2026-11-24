## 04F-BALCONY-ART-INTEGRATION-06 — latest verification

Updated: 2026-11-18 (Asia/Bangkok)

- **OWNER RESULT:** The preceding visual review was REVISE. This update repairs a proven render-scale mismatch; it does not claim visual acceptance.
- **SOURCE:** `local-c1ae6f05c0d2acdfcbf17a2d6ccc213cbf07851958fa7ba89ab0df4e6508e3f7`, Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. Identity manifest: `preview/balcony-art-integration-06-source-identity.json` (62 source files, 59 runtime assets).
- **ROOT CAUSE / FIX:** The 941×1670 composite was rendered at native size while scene layers and actor anchors used reference scaling. Integrated art now receives the same `refScale.x/y`; source patch, actor and rail coordinates align. Foreground rail pixels come from the replacement art, not a second shifted geometry.
- **PRESERVED:** The 8 Director-owned balcony actors remain fixed at assigned positions and elevations; no shared Director, physics, navigation, doors, guards, BAR, lighting or camera contracts changed.
- **TESTED:** Focused suite **5/5**; full preview suite **87/87**, 0 skipped. Fresh 100-actor browser capture: all 100 visible/drawn, all 8 balcony anchors fixed, 0 collision/ground/support violations, 0 runtime diagnostics and 0 console errors. The 60.07 s wall capture advanced 55.47 simulated seconds.
- **EVIDENCE:** `preview/evidence/ncc-04f-balcony-art-integration-06-100-after-360x640.png`, `...-100-after-1080x1920.png`, `...-100-debug-on-360x640.png`, `...-100-debug-on-1080x1920.png`, `...-100-corrected-four-balconies-before-after.png`, `...-100-balcony-art-integrated-debug-off-motion.webm` and its `.json.gz` trace; four composition/debug videos and traces; `ncc-04f-balcony-art-integration-06-focused-test.tap.txt` and `...-full-node-test.tap.txt`.
- **PERFORMANCE / NOT ASSESSED:** Four captured runs measured frame interval p95 **67.0–116.7 ms**; prior 49.6 ms was not reproduced. Maximum scheduling gaps were 1.35–2.08 s and heap peaks ranged from 88 MB to 1183 MB. Variance prevents attributing timing to one setting. No 60-FPS claim.
- **VISUAL / OWNER REVIEW — REVISE:** Corrected crops show one rail per deck and valid fixed foot anchors, but the architecture remains raster replacement art inside a flattened master and the before/after visual difference is subtle. Owner judgement remains required.
- **NEXT READY:** Owner reviews the running local preview and corrected four-bay comparison. Stop here.

---
# STANDING-CLUB-100-PHYSICS-ENTRANCE-04

## 04D-CONGESTION-RECOVERY-02 — latest verification

Updated: 2026-11-16 (Asia/Bangkok)

- **IMPLEMENTED:** Same-source A/B/C diagnosed the 0.62 activity-target spacing as the main congestion change: it cut registered targets from 425 to 218 and increased destination skips from 114 to 248, with actor spacing still 0.62. C restores 0.50 target spacing and balances stage/cocktail/bar/entrance/dance starts at 0.16/0.22/0.14/0.06/0.42. No shared WorldDirector implementation or physics contract changed.
- **TESTED:** Same seed 409, 100 physical actors, 60 seconds, same `local-7bcba8203ba5f6f209ba8f7452efd4a53b2d56b327dac2fcc49cb890fce33ca3` source. A/B/C: meaningful walks **54/87/61**; movers **93/96/96**; dancers **91/92/95**; mean/peak close pairs **37.593/58**, **63.767/77**, **34.997/48**; blocked actor time **11.0/28.0/7.2 s**; route failures **1,351/1,846 (73.19%)**, **899/1,403 (64.08%)**, **1,332/1,821 (73.15%)**. C fails mostly from actor occupancy (1,301) with 31 BAR-slot failures; static-unreachable and solid/door blocks are zero. Movement-block attempts A/B/C were 120/296/84; replan failures 4/14/8; route-search expanded nodes 12,584/26,848/17,042. C maintained 100 actors through all samples, zero collision/grounding violations and 0.627 minimum separation. No actor was blocked in the final sample; maximum sampled per-actor blockedFor was 0.6 s. Two of C’s four non-moving actors danced/returned to idle in place; the other two were station-bound guards.
- **ZONE / FLOW:** Zone actor-seconds (stage/cocktail/bar/entrance/dance) were A 1508.6/1301.1/591.2/168.2/2370.9; B 1636.9/1389.2/590.2/143.8/2179.9; C 1322.0/1328.7/724.7/160.3/2404.3. Average concurrent walkers after the initial dispatch were below 1 per zone in A and C, except C dance-floor 0.89; B averaged 2.02 dance-floor, 1.50 stage, 0.71 cocktail, 1.66 bar, and 0.45 entrance walkers. Largest per-zone peaks occur at 0.1 s during initial dispatch, not as sustained occupancy.
- **BROWSER:** Fresh 99-NPC + one mock viewer browser captures each maintained 100/100 actors. Capture windows: A 60.033 s, B 60.000 s, C 59.933 s, all aligned to trace windows. Captured browser frame p50/p95/p99 (ms): A 16.7/33.4/50.1; B 16.7/33.4/66.7; C 16.7/33.5/66.8. Browser Director step p50/p95/p99: A 0.3/0.9/7.0 ms; B 0.3/3.4/11.8 ms; C 0.3/1.0/5.5 ms. Browser traces have zero runtime diagnostics, asset failures, collision/grounding violations and end-of-capture route stalls. C console warnings/errors: zero; A/B console harvesting: not assessed. Uncaptured timing was not run for this mission.
- **REGRESSION:** `node --test --test-reporter=tap` — **140 passed, 0 failed, 0 skipped** in 8.04 s; focused profile tests and syntax checks passed. Full-suite TAP log: `04D-congestion-recovery-02-full-node-test.tap.txt`; the 100-actor default capacity artifact is `04D-congestion-recovery-02-default-results.json`.
- **SOURCE:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local tree. Identity `preview/congestion-source-identity.json` covers 21 source files and 16 assets; all hashes and revision recomputation match. The shared WorldDirector is hash-pinned but was not edited in this mission.
- **EVIDENCE:** Director A/B/C reports and 600-sample traces are `04D-congestion-recovery-02-{A,B,C}-director{,-trace}.json`. Fresh browser screenshots, videos and aligned traces are `preview/evidence/standing-club-100-physics-04d-congestion-{a,b,c}-{360x640,1080x1920,motion,trace}.*`; the PNG headers confirm exact requested dimensions. C still shows a dense central cluster.
- **FILES:** Mission source edits are `preview/physics-config.mjs`, `preview/capacity-g3.test.mjs`, `preview/scene.mjs`, `preview/index.html`, and `preview/capture-server.py`; new identity is `preview/congestion-source-identity.json`. Full-suite test log is `04D-congestion-recovery-02-full-node-test.tap.txt`. Preserved `04D-congestion-recovery-02-C1.json` is an intermediate from an earlier source revision and is superseded by C.
- **OWNER-REVIEW:** Pending. Visual acceptance is not claimed.
- **REVISE / REMAINING GAP:** C reduces congestion toward the historical baseline and retains 61 walks, but misses the preferred 70, leaves mean/peak pairs slightly above baseline (35.0/48 vs 32.8/46), and route failure remains 73.15%. The report’s `maximumBlockedForSeconds` is summed across actors; the per-actor figure above comes from trace samples. Do not begin 04E or Mission 05.
- **NEXT READY:** Owner reviews the new screenshots and videos and decides whether to accept the bounded repair or authorize another pass.

The no-query preview default remains B for direct comparison. To load repaired profile C use `?flow=C&seed=409&target-spacing=0.5&zone-profile=balanced&revision=7bcba820`.

## Historical report — 04D-FLOW-FINISH-01

Updated: 2026-11-16 (Asia/Bangkok)

- **IMPLEMENTED:** Added WorldDirector route/movement diagnostics and normalized the 04D counters. Activity targets are now at least 0.7071 world units apart; deterministic starting shares shift some occupancy from the dance floor toward the DJ and cocktail zones, and starts avoid the single BAR anchor. Physical collision spacing remains 0.62; the existing Director, sliding door, guards, eight walking phases and twelve dance routines remain. No retry throttle was kept because baseline evidence showed zero duplicate no-progress replans.
- **TESTED:** `node --test --test-reporter=tap` — **140 passed, 0 failed, 0 skipped**. Same seed 409, 100 actors, 60 simulated seconds, existing Director harness: ordinary NPCs completing meaningful walks **48→87**; route searches **1,911→1,403**; route-search failures **1,398/1,911 (73.2%)→899/1,403 (64.1%)**; movement block rate **9.71%→6.59%**. Collision, grounding, solid and door violations: zero. Counter-tradeoff: mean close actor pairs under one world unit **32.8→63.8**, peak **46→77**; blocked actor time **18.2→28.0 seconds**. Zone actor-seconds: dance **41.4%→36.7%**, stage audience **22.5%→27.6%**, cocktail **22.4%→23.4%**, bar **11.2%→9.9%**, entrance **2.6%→2.4%**. Candidate browser trace aligned to the 60.0005-second capture: 100 actors throughout, 96 position-changing actors, 92 NPCs danced, 1,194 transitions, 15 counterflow passes, zero sampled grounding/collision faults. Captured frame p50/p95/p99 **16.7/16.8/16.9 ms**; Director step **0.5/7.3/20.8 ms**; heap p50/peak **60.9/79.4 MB**. Uncaptured 30-second frame p50/p95/p99 **16.7/16.8/16.9 ms**; Director step **0.3/3.6/20.0 ms**. No 60 FPS guarantee is inferred.
- **EVIDENCE:** Source revision `local-2476cd61da7c4244920d96fe394df732f6c67d9bcbb1f18039ef2b2223de7ef5`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`, dirty local tree. Source identity covers 21 source files plus 16 runtime assets; all hashes and revision recomputation match. Fresh baseline/candidate 360×640 and 1080×1920 screenshots, 60-second browser recordings and traces are in `preview/evidence/standing-club-100-physics-04d-flow-{baseline,candidate}-{360x640,1080x1920,motion,trace}.*`. Seeded harness A/B: `04D-flow-finish-01-baseline-instrumented.json` and `04D-flow-finish-01-candidate-capacity.json`.
- **NOT ASSESSED:** Baseline browser trace was exported after its recording and covers scene time 184.1–303.9, not the recorded interval 13.7–73.7. Baseline browser-trace movement/zone metrics are therefore not comparable; the reported movement A/B uses the matched deterministic Director harness. Browser console-log harvesting and independent media-file duration probing were not completed.
- **OWNER-REVIEW:** Pending; candidate visuals are not approved, and the screenshot still shows high central/cocktail crowd density.
- **BLOCKED / REVISE:** Close-pair congestion and blocked actor time worsened despite more successful walking and fewer route failures. Continue only with a congestion-focused, occupancy-aware scheduler/destination change that preserves actor spacing, solid collisions and the approved scene.
- **NEXT READY:** Owner review of the fresh candidate screenshots and video, then decide whether to authorize the bounded congestion iteration.

## Historical — 04D-LIVING-CROWD-RECOVERY report

Updated: 2026-11-16 (Asia/Bangkok)

- **IMPLEMENTED:** Replaced row/grid starts with deterministic zone-centered golden-angle groups, occupancy spacing and entrance/stage/bar circulation lanes. NPC activities remain Director-owned and staggered across walking, dancing, socializing, watching and short reactions; the two guards stay at their stations. The observed BAR stall was caused by a reservation staying held while the actor made no route progress. BAR now reuses the existing Director half-grid swept-collision route/replan logic, releases a no-progress reservation after 6 simulated seconds, and bounds crowd waiting at 30 seconds. No second simulation or navigation loop was introduced; standing-only behavior, 8 walking phases, 12 dance routines, physical collisions, floor support and automatic door behavior remain.
- **TESTED:** `node --test --test-reporter=tap` — **139 passed, 0 failed, 0 skipped** (10.03 s). Deterministic 5/20/50/100-actor cases passed. 04C reported six actors moving in 30 seconds; at 100 actors over 60 simulated seconds, the new replay recorded 95 actors moving, 48 ordinary NPCs completing meaningful walks, 95 NPCs dancing and three autonomous BAR visits completing. Replay durations differ, so these are not a rate-normalized benchmark. There were zero collision/grounding violations. Path diagnostics: 1,393 failures, 1,398 crowd-blocked outcomes, 0 statically unreachable paths, 189 actor-blocked movement attempts, 0 solid/door blocks, 22 recovered requests, 0 route-invariant recoveries. Minimum pair spacing was 0.622 units; mean/peak actor pairs within one world unit was 32.8/46. Maximum BAR reservation was 4 seconds; 30 other requests were cancelled as `occupied` under the existing one-slot rule. Director advance p50/p95/p99: 0.293/7.759/21.442 ms (max 127.225 ms).
- **Browser evidence:** Actual 60.01-second gameplay video with 100 physical actors (99 NPCs plus one mock viewer), fresh 360×640 and 1080×1920 captures, 04D trace, doorway/guard image and both entrance close-ups are in `preview/evidence/`. The browser trace records 97 unique ordinary NPC walkers, 97 unique dancers, 4,890 activity transitions and 13 two-way counterflow passes. It sampled 714,325 grounding checks and 7,148 collisions with zero support, grounding or collision violations. Door panel/collider edge error was 0 px; both guards remained at their stations. Browser console warnings/errors: 0. The mock viewer JOIN completed; its BAR request was cancelled because an NPC already held the single slot. The deterministic viewer JOIN→BAR regression passes with the slot available.
- **Activity diagnosis:** At the latest browser report, 2 actors were deliberately guarding, 46 dancing in place, 2 socializing, 6 watching the DJ, 3 reacting and 3 walking; reservation waiters and persistent stuck actors were both 0. Over the full motion trace, 97 ordinary NPCs completed meaningful walks. Browser totals include 1,130 actor-blocked movement attempts, 0 static unreachable destinations, 6,247 failed path attempts and 6,269 crowd-blocked path outcomes; 2,693.1 actor-seconds of scheduler waits and 6,745.6 actor-seconds of cooldown were measured separately. High totals indicate crowd delay, not that every stationary snapshot represents a stuck actor.
- **Performance:** At 1080×1920 with 100 actors, uncaptured 30-second frame interval p50/p95/p99 was 16.7/16.8/16.9 ms; Director step was 0.3/1.6/7.2 ms; heap p50/peak 61,294,465/82,220,461 bytes. Captured frame interval was 16.7/33.4/50.2 ms; Director step was 0.4/2.2/10.7 ms; heap p50/peak 63,939,812/80,932,276 bytes. No 60 FPS claim is made.
- **OWNER-REVIEW:** Pending. Grouping is materially less grid-like than the 04C capture, but the floor remains dense and the runtime art differs from the approved pixel-art master. The owner must assess the actual captures; tests do not establish visual acceptance.
- **BLOCKED:** No engineering dependency blocks the replay. High actor-to-actor path blockage and central crowd density remain limitations. The viewer’s browser BAR request was correctly rejected as occupied; autonomous BAR traffic and deterministic viewer BAR completion were verified. Background DJ and bar-service figures are decorative art, not simulated actors.

**Source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot, source revision `local-9e93a5ba96075a00d89791e4ba3c810a76fb7f4ca0e90120053185aae870d6a9`. Source identity covers 21 source and 16 runtime-asset hashes; all entries and revision formula verified with zero mismatches.

**Evidence files:**

- `preview/evidence/standing-club-100-physics-04d-living-crowd-360x640.png` — 360×640.
- `preview/evidence/standing-club-100-physics-04d-living-crowd-1080x1920.png` — 1080×1920.
- `preview/evidence/standing-club-100-physics-04d-living-crowd-motion.webm` — 60.01-second browser gameplay recording.
- `preview/evidence/standing-club-100-physics-04d-living-crowd-trace.json` — movement, state transitions, grounding/collision, door and timing trace.
- `preview/evidence/standing-club-100-physics-04d-living-crowd-doorway-guards.png`, `...left-entrance-closeup.png`, `...right-entrance-closeup.png`.
- Door-state evidence: `preview/evidence/standing-club-100-physics-04d-living-crowd-door-{closed,opening,open,closing}-{360x640,1080x1920}.png`.
- `04D-living-crowd-results.json` — deterministic 5/20/50/100-actor report.

**Mission-scoped source changes:** `public/src/world-director.mjs`; `preview/physics-config.mjs`, `preview/scene.mjs`, `preview/capacity-g3.test.mjs`, `preview/entrance-g2.test.mjs`, `preview/index.html`, `preview/capture-server.py`, `preview/source-identity.json`; `04D-living-crowd-results.json`; fresh evidence files; `CHECKPOINT.md` and this status file. The shared Director change is limited to reusing its swept-collision route for BAR and releasing stalled reservations. Existing dirty work outside this mission was preserved. No Git stage, commit, push, PR, merge or deployment was performed.

**NEXT READY:** Owner review of the fresh 04D full-scene captures, entrance details, 04C/04D comparison and gameplay recording. Stop here pending that review.

---

## Historical verification — 04B-FINAL-DOOR-PROOF

Updated: 2026-11-16 (Asia/Bangkok)

- **IMPLEMENTED:** The isolated proof mode retains the existing `WorldDirector` and 99 NPCs plus one mock viewer. An existing Director NPC entrance action naturally primes the door; once CLOSING begins with the sensor clear, the fixture immediately requests the viewer's ordinary Director entrance action. The viewer moves through real world coordinates, and the production proximity sensor reverses the panels. No door state, actor position during movement, or animation phase is assigned. The viewer completes EXIT, then mock BAR, releases the slot, and the door closes after the sensor clears. The EXIT is issued through `WorldDirector.requestEntrance()` for this timing proof because chat-event queueing delayed movement in the first browser attempt until after the door had closed; the reversal itself remains sensor-driven. Mock BAR still uses the existing event gateway.
- **TESTED:** Focused `entrance-g2.test.mjs`: 11 passed, 0 failed. Full `node --test --test-reporter=tap`: 128 passed, 0 failed, 0 cancelled, 0 skipped (14.80 s). Actual browser run: 461 fixed-step samples at 100 physical actors. At sample 114, `CLOSING → OPENING` occurred with actor 0 in the sensor at `(15.6, 16)` and open fraction increasing `0.861111 → 0.907407`. No actor-panel sweep, grounding, or peer-separation violations were recorded. EXIT completed at `(17,19)`, BAR completed and released, and the final door was CLOSED with the sensor clear. Visual/collider edge error stayed below `1e-5 px`.
- **OWNER-REVIEW:** Pending. See the actual video, frame trace and doorway/guard image below. This is runtime evidence, not owner visual approval.
- **BLOCKED:** None for the anti-crush browser-evidence gap. Overall 04B product/visual sign-off remains pending; older visual/performance statements below are historical and were not reverified in this proof run. Mission 05 has not started.

**Current source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, local source revision `local-74e99e7cb2f8a48d426ed0637359208b1e17b5082a02068261ea16f7d99bac97`. All 34 hashes in `preview/source-identity.json` and its revision formula verified with zero mismatches.

**Current evidence:**

- `preview/evidence/standing-club-100-physics-04b-final-door-proof-video.webm` — 6,502,722 bytes, 15.91 s.
- `preview/evidence/standing-club-100-physics-04b-final-door-proof-trace.json` — 1,049,567 bytes, 461 fixed-step records, including actor positions, sensor occupancy, door state/open fraction, panel/collider geometry, grounding and collision assertions.
- `preview/evidence/standing-club-100-physics-04b-final-door-proof-guards.png` — 720×820, 1,198,220 bytes, doorway and both guards.

**Current mission-scoped changes:** `preview/scene.mjs`, `preview/index.html`, `preview/capture-server.py`, `preview/entrance-g2.test.mjs`, `preview/source-identity.json`, plus the three evidence files above. `CHECKPOINT.md` records this verification. No shared Director implementation changed. The local preview remains at `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/?proof=anti-crush`.

**NEXT READY:** Owner reviews the recorded sequence, trace and guard screenshot. Do not start Mission 05 automatically.

---

## Historical baseline — 04B-postfix (2026-11-15; pre-final-proof)

The following status and measurements are retained as the earlier baseline. Its anti-crush browser-evidence blocker was real then and is superseded by the current verification above.

Updated: 2026-11-15 (Asia/Bangkok)

### Historical status

- **IMPLEMENTED:** The isolated standing-only preview uses the existing `WorldDirector` as the sole simulation authority for 99 autonomous NPCs and one mock viewer. It includes 2D swept body collision against actors, registered props, walls and a Director-owned two-panel sliding entrance. The mock viewer completes JOIN/ENTER, waits and reroutes through the full crowd for BAR, completes the interaction, resumes, and releases the bar reservation. The scene keeps the existing circular viewer portrait and contains no seated actors or seating action.
- **TESTED:** The final full `node --test` run passed **115/115 tests** (0 failed, 0 skipped; 10.29 s). Actual browser replay reached 100/100 physical actors, completed JOIN → ENTER → BAR → RESUME, closed the door, and released the bar. The browser recorded 2,749 collision samples and zero collision violations; runtime diagnostics and asset failures were empty and the sampled browser console had no errors.
- **OWNER-REVIEW:** Pending. The reference-to-runtime comparison is **REVISE** for visual fidelity. The runtime reuses the current painted environment and five approved NPC designs across 99 NPC instances; it does not reproduce the master’s pixel-art treatment or provide 99 distinct character designs. No owner visual acceptance is claimed.
- **BLOCKED:** No missing external dependency blocks the slice, but final product acceptance is still blocked by the one autonomous actor (Director ID 75) in a repeated blocked-route retry at trace end and the 20–30 FPS browser cadence under 100 actors. Dense-room navigation and render performance need another pass; owner visual review is also pending.

## Source and preservation

- Source checkpoint: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`.
- G0 recorded **882 pre-existing changed/untracked paths**. The shared Director, its tests, and the bar layout already contained local changes at intake; the new `public/src/world-physics.mjs` module was not present in the G0 status. See `G0-preexisting-status.txt` and `G0-preexisting-diff-stat.txt` before attributing changes. No unrelated work was reverted.
- The old preview listener on port 8792 was left untouched. This preview runs locally at `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/`.
- No Git stage, commit, push, PR, merge, deployment, real LIVE connection, paid service or external download was used.

## Event and state flow

Local mock event source → existing normalizer/event queue → the existing `WorldDirector` → stable provider identity (`mock:viewer:minoz`) → Director entrance reservation, door state and world-coordinate route → sliding door opens, actor crosses, door closes → Director-owned BAR reservation/navigation/wait/retry/interact/resume → slot release → isolated 2D canvas projection.

The entrance, physics collision index and actor positions are owned by the existing Director contract. The preview does not run a second simulation clock or a presentation-only movement loop. The 99 NPCs plus one viewer are distinct Director actors, while art cycles through five existing approved NPC identities.

## Verification evidence

- Baseline before edits: `G0-baseline-node-test.txt` — 102 tests passed.
- Final suite: `node --test` — 115 passed, 0 failed, 0 skipped.
- Focused contract coverage includes door open/close and two-way crossing, actor and static collision sweeps, five/20/50/100 capacity, no seating state, and a full 100-actor mock JOIN → BAR flow with wait, reroute, interaction, resume and reservation release.
- Deterministic 30-second capacity results: `G3-capacity-results.json`. At 100 actors it recorded 76 moved actors, zero collision violations, minimum pair distance 0.625 world units, minimum solid clearance 0.0506 units, and Director advance p50/p95/p99 of 2.87/16.50/25.56 ms in the final full-suite run.
- Browser report in `preview/evidence/standing-club-100-physics-motion-trace.json`: 100 actors (99 NPCs plus one viewer), 1200 frame intervals, p50/p95/p99 33.3/49.9/50.1 ms, 46,259,614 bytes reported JS heap, 2,749 collision samples, zero violations, minimum pair distance 0.625, zero seated actors, 132 zero-viewer samples, and no runtime diagnostics or failed assets. The frame sample includes the evidence capture session and is not a clean steady-state benchmark.
- The real browser recording is 30 seconds. Actual browser captures are 360×640 and 1080×1920 physical pixels. The saved browser recording and evidence trace include the viewer’s world-position movement and Director state transitions.
- Approved reference inspected: `experiments/standing-club-real-motion-02/preview/evidence/approved-visual-master-2026-11-14.png`.

## Evidence files

- `preview/evidence/standing-club-100-physics-runtime-360x640.png` — 360×640, 602,803 bytes.
- `preview/evidence/standing-club-100-physics-runtime-1080x1920.png` — 1080×1920, 4,715,019 bytes.
- `preview/evidence/standing-club-100-physics-motion.webm` — 10,618,747 bytes, browser-recorded motion.
- `preview/evidence/standing-club-100-physics-motion-trace.json` — 40,859,864 bytes, browser state, transitions, frame intervals and capacity metrics.

## Mission-scoped files

Shared contract and regression additions (the Director/test paths were already dirty at G0; the physics module is new in this mission):

- `public/src/world-director.mjs`
- `public/src/world-physics.mjs`
- `tests/director-autonomy.test.mjs`
- `tests/director-bar.test.mjs`

Isolated experiment and evidence:

- `experiments/standing-club-100-physics-entrance-04/G0-INVENTORY.md`
- `experiments/standing-club-100-physics-entrance-04/G0-baseline-node-test.txt`
- `experiments/standing-club-100-physics-entrance-04/G0-preexisting-diff-stat.txt`
- `experiments/standing-club-100-physics-entrance-04/G0-preexisting-status.txt`
- `experiments/standing-club-100-physics-entrance-04/G3-capacity-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/build-entrance-cutout.ps1`
- `experiments/standing-club-100-physics-entrance-04/preview/capacity-g3.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/capture-server.py`
- `experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/entrance-source-inspection.png`
- `experiments/standing-club-100-physics-entrance-04/preview/index.html`
- `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/physics-g1.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/scene-solid-manifest.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/assets/entrance-foreground-sliding-cutout.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-runtime-360x640.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-runtime-1080x1920.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-motion.webm`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-motion-trace.json`
- `experiments/standing-club-100-physics-entrance-04/MISSION-STATUS.md`

## Remaining gaps

1. The 100-actor browser frame interval is roughly 20–30 FPS during this capture session; the p95/p99 near 50 ms is too slow for consistently smooth 60 FPS presentation.
2. One autonomous actor had a repeated blocked-route retry at the end of the trace. Physical separation remained valid, but dense-room navigation is not yet stall-free.
3. The environment and the five existing character identities remain visually different from the approved pixel-art master; 99 instances are not 99 separately authored designs. Standing-only constraints intentionally remove seating and bar stools shown in the reference.
4. Visual owner review remains necessary. Passing simulation tests do not establish visual acceptance.
