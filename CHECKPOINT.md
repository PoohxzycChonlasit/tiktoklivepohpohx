# Recovery freeze — NCC-FREEZE-GITHUB-RECOVERY-03

**Updated:** 2026-11-24 (Asia/Bangkok)<br>
**State:** DEVELOPMENT FROZEN for independent product and architecture review.<br>
**Recovery repository:** private `PoohxzycChonlasit/tiktoklivepohpohx`.<br>
**Recovery branch:** `codex/ncc-complete-recovery-03`; created from local source HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` (`codex/full-project-recovery-and-github-sync-01`). `main` was observed at `70f8202e547fc17e3fdd58ae1867763786ce9d4b` and left unchanged. The exact recovery snapshot commit is the branch HEAD reported by GitHub and is intentionally not self-recorded in this commit's own file.

- Recovery scope is preservation and documentation only. Runtime, test, asset, simulation, event and gameplay sources were not changed. The unfinished `docs/product-review/ncc-product-review-01/` material is preserved as review work, not represented as complete or approved.
- Repository visibility and target identity were verified as private. A source-text scan of staged project material found no recognized credential/token/private-key patterns; ignored private agent/tool handoffs were excluded without inspection for publishing.
- The current 100-actor preview is `experiments/standing-club-100-physics-entrance-04/preview/index.html`; the public `public/studio/` and `public/overlay/` remain separate older presentation paths. See [`docs/recovery/PROJECT-RECOVERY-INDEX.md`](docs/recovery/PROJECT-RECOVERY-INDEX.md) for ownership and snapshot boundaries.
- The large historical preview capture tree remains local except for the latest 07M source-pinned report, evidence and WebM. Every omitted project-evidence file is inventoried with byte size and SHA-256 in `docs/recovery/EXCLUDED-EXPERIMENT-EVIDENCE.tsv`. Ignored private/tooling material is listed in a local-only metadata manifest that is not pushed.
- No tests or browser runs were repeated for this freeze task. The latest recorded 07M result below remains historical evidence: 31 focused and 256 full Node tests passed; favicon 404s remain; owner audio/visual review is pending; performance and real LIVE are not assessed.
- Local-only copies remain intact. This freeze does not claim product, visual, broadcast, release or runtime acceptance. No PR, merge, deployment or real LIVE connection was made.

---

# 07M — Gift lifecycle reconciliation

**Updated:** 2026-11-24 (Asia/Bangkok)

**ROOT CAUSE: CONFIRMED. LIFECYCLE CORRECTION: PASS. 07L AUDIO/VIDEO REGRESSION: PASS for captured AV and Reset cleanup. MULTI-FRAME VIDEO: PASS. BROWSER DIAGNOSTICS: REVISE (favicon 404 only). OWNER AUDIO QUALITY: PENDING. PERFORMANCE: NOT ASSESSED. REAL LIVE: NOT ASSESSED.** The 07L Gift discrepancy was an observer-clock boundary issue: the panel treated a monotonic observation deadline as a terminal gameplay outcome while the Director's scene-time Gift action could remain active. The observer now keeps TIMEOUT nonterminal and reconciles later only from matching event, viewer, action, and Director completion evidence. No WorldDirector or gameplay contract changed.

- Fresh 07M candidate evidence used seed 409, 98 NPCs + viewer slots [0,99], 100 actors, and audio-off/recording-off control vs local audio + 12-second AV capture at 360x640 browser viewport. Candidate event `mock:standing:gift:3`, Viewer B / actor slot 99: RECEIVED scene 15.4667; QUEUED; ACTIVE scene 15.5; COMPLETED scene 22.3. Full clock timeline and Director receipt are in [the 07M report](experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07m-gift-lifecycle-reconciliation-01-report.md) and [candidate capture receipt](experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07m-gift-lifecycle-reconciliation-01-candidate-capture-repeat.json).
- The candidate browser Gift completed before the 30-second observer deadline; active-TIMEOUT recovery was deterministically reproduced in the focused fake-clock tests, not in the successful browser run.
- A fresh Edge 360x640 run enabled local audio, joined Viewers A and B, started Viewer B Gift, then clicked Reset while the matching Director action was ACTIVE. After reload: 98 NPCs, no joined viewer or event history, AudioContext none. The sampled door was OPEN with no lease because autonomous activity resumed; this was not a door-safety test. Trace: [Reset during active Gift](experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07m-gift-lifecycle-reconciliation-01-reset-active-browser-trace.json), REA evidence `ev_5bdf2e45276097c1fd01f49e323e44b16cc0120fcb2ab34fb7adcc77cc886123`.
- The VP9+Opus WebM has one track each, is 1080x1920, includes non-silent decoded audio (2ch/48kHz/11.94s), and has 12 decoded video frames with advancing timestamps through 1.073s. Recorder-owned tracks ended; the shared AudioDirector remains live until Disable/Reset by design. Audio quality remains owner-pending; full-stream smoothness was not assessed.
- Browser console had two `favicon.ico` 404s across initial load/reload; no page-error events. Browser diagnostics are REVISE for the missing favicon. Candidate completed-Gift diagnostics reported 100 actors, empty Director diagnostics, zero sampled collision/grounding/support violations, and a closed door with no lease.
- Focused: **31 passed, 0 failed**. Full `node --test`: **256 passed, 0 failed, 0 skipped**. Source syntax, Python compile, and `git diff --check` passed. Full report, hashes, image links, media receipt, TAP logs, historical artifact side effects, and source identity are under `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07m-gift-lifecycle-reconciliation-01-report.md`.
- Changed source: lifecycle observer, Thai test panel, preview capture/source manifest, index cache-bust, capture-server allowlist, focused lifecycle tests, root panel timeout test. No Director code changed. Dirty worktree preserved; no Git writes. The old 07L `before-360x640.png` path now contains 07M control data, and preview startup refreshed four fixed-name 04E door-state PNGs; exact old bytes were not recovered.

**IMPLEMENTED:** nonterminal observation TIMEOUT and later authoritative reconciliation; source-pinned AV and active-Gift Reset evidence. **TESTED:** 31 focused, 256 full, actual Edge and media decode. **OWNER-REVIEW:** audio quality and visual review pending. **BLOCKED/OPEN:** browser diagnostics REVISE for favicon; 07L page-hide behavior with active audio and full-stream video smoothness remain NOT ASSESSED; performance concern remains open. **NEXT READY:** owner review of the 07M Gift cue and AV clip. 07L's lifecycle discrepancy is resolved, but 07L is not fully closed.

# 07L — Minimal local audio integration

**Updated:** 2026-11-23 (Asia/Bangkok)

**AUDIO PLAYBACK: PASS. AUDIO+VIDEO CAPTURE: PASS for muxed tracks and first-frame decode. NON-SILENT AUDIO: PASS. CLEANUP/REPEAT: PASS for recorder tracks, disable/reset, and a post-reset recording. GAMEPLAY REGRESSION: REVISE. PERFORMANCE: NOT ASSESSED. REAL LIVE: NOT ASSESSED. OWNER AUDIO QUALITY: PENDING.**

- Added an opt-in `?audio-proof=1` control in the existing 100-actor preview. It starts one existing `AudioDirector` only from the owner's click, keeps voice/TTS disabled, and adds the existing `captureMix()` audio track to the canvas recorder. The normal audio-off default and video-only fallback remain. Recorder-owned cloned tracks are stopped without stopping the reusable AudioDirector destination.
- Fresh Edge evidence used seed 409, 98 NPCs + viewers A/B in slots `[0,99]` (100 actors), 360×640/DPR 1 browser view and a 1080×1920 canvas. Current served-resource source identity: `local-efa3a8615f3afb9a7f54c0ad7d6b54a0e12bd6162a9f4e59a17631169ac05e90`; all eight served hashes matched the local files. Exact resource hashes and evidence inventory are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07l-minimal-local-audio-integration-01-report.md`.
- Saved source-pinned capture `ncc-07l-minimal-local-audio-integration-01-audio-video-repeat.webm` (722,126 bytes, VP9+Opus, 12-second recorder window). The browser decoded 2-channel 48 kHz audio (RMS `0.00462445`, peak `0.05885853`, non-silent) and decoded a 1080×1920 video frame. Video metadata reported no duration and the verifier observed one presented frame; full-stream frame continuity is **NOT ASSESSED**. The actual procedural output's human audibility remains for owner review.
- Recorder-owned audio/video clones ended after capture; the shared AudioDirector audio track remained live. Clicking Disable returned AudioContext to `none`; Reset restored 98 NPCs, zero viewers, and audio disabled. After that reset, audio was enabled again and a second saved recording completed as sequence 3. Page-hide cleanup is wired and asserted by the focused test; active-audio page-hide behavior was not separately browser-tested.
- During the bounded 100-actor run, Viewer A and B JOIN completed and the final receipt showed no collision, grounding, or support violations. A real Viewer B Solo Dance Gift became Director `ACTIVE` (`eventId=mock:standing:gift:3`, actor 99); the owner panel later reported `TIMEOUT` while the matching Director Gift action still appeared active. No false completion was claimed and gameplay code was not changed. Treat this as an open lifecycle/simulation-time discrepancy; the gameplay-regression gate is **REVISE**.
- An early post-reset upload was rejected because the already-running local capture server had an older allowlist. Restarting that mission-local server loaded the updated allowlist; the current WebM and receipt were saved with HTTP 201. The older `audio-video.webm`/`capture.json` and `after` PNG are preserved as historical, not current source-pinned evidence.
- `node --check` passed for `scene.mjs` and `local-audio-session.mjs`; capture-server Python syntax passed. Focused tests: 9/9. Full `node --test`: 249/249. Final `git diff --check` passed; Git emitted the existing LF-to-CRLF working-copy warnings. Browser console diagnostics were not exposed by the used control surface; console errors/warnings are **NOT ASSESSED**. The earlier 07J capture performance concern remains open; this mission ran no performance benchmark.

**IMPLEMENTED:** opt-in local AudioDirector playback, audio/video capture composition, track ownership/cleanup, repeat-safe evidence naming, and focused tests. **TESTED:** 9/9 focused; 249/249 full suite; real 360×640 Edge capture with non-silent audio and decoded video frame. **OWNER-REVIEW:** audio quality and visual review pending. **BLOCKED/OPEN:** Gift lifecycle timed out in the owner panel while Director action remained active; video multi-frame continuity and active-audio page-hide behavior not assessed; performance concern remains open. **NEXT READY:** owner review of the local WebM; separately authorize diagnosis of the observed Gift timeout if desired. No real TikTok LIVE or broadcast was tested.

---

# 07K — Audio pipeline feasibility

**Updated:** 2026-11-23 (Asia/Bangkok)

**RESULT: PARTIAL REUSE FEASIBLE; CURRENT 100-ACTOR PREVIEW AUDIO CAPTURE BLOCKED.** The legacy Studio has a procedural Web Audio AudioDirector, browser TTS cues, routing, and a conditional MediaStream audio mix. The active 100-actor experiment has no audio playback path and records only the canvas video stream. A bounded opt-in local proof is technically feasible using existing browser APIs; it was not implemented here. Real broadcast audio is **NOT ASSESSED**.

- Git HEAD observed read-only: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The tree was already dirty; existing work was preserved. The last full browser source identity remains historical 07J provenance (`local-2ee7b3fe207997b4d5fcc996a885e96411116fea1ee4b7d35a8e06516ce9d899`); this mission recorded focused SHA-256 values for seven inspected source files instead of claiming a new all-resource run identity.
- Findings, paths/line references, test-coverage limits, capture-path diagram, risks, hashes, and the minimal future implementation/test inventory are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07k-audio-pipeline-feasibility-20261123/ncc-07k-audio-pipeline-feasibility.md`.
- `AudioDirector.captureMix()` includes only its Web Audio master track plus an optional canvas video track. `speechSynthesis` is outside that graph. Current 100-actor preview recording passes `canvas.captureStream(30)` directly to `MediaRecorder`; 07I/07J observed zero audio tracks. Legacy Studio capture has source support but was not verified end-to-end in this mission.
- No runtime, event, audio, renderer, or test source changed. No tests, browser recording, or performance run was performed. No package or external media was added.

**IMPLEMENTED:** feasibility report/checkpoint only. **TESTED:** not run (read-only diagnostic). **OWNER-REVIEW:** pending. **BLOCKED:** current 100-actor preview audio playback and audio-bearing capture. **NEXT READY:** separately authorize the opt-in local prototype described in the report. **REAL LIVE:** NOT ASSESSED. Stop here.

---

# 07J — Capture overhead isolation

**Updated:** 2026-11-23 (Asia/Bangkok)

**MEASUREMENT: PASS for one reconciled source-matched A/B repeat pair. CAPTURE ATTRIBUTION: INCONCLUSIVE. RUNTIME PERFORMANCE: CONCERN. LOCAL AUDIO-BEARING REHEARSAL: BLOCKED. REAL LIVE: NOT ASSESSED.** No production/runtime behavior was changed.

- Final A/B was reconstructed from the successful A control at `ncc-07j-capture-overhead-isolation-20261123T104811381Z` and a B-only replacement at `ncc-07j-capture-overhead-isolation-20261123T105342497Z`. Both used source identity `local-2ee7b3fe207997b4d5fcc996a885e96411116fea1ee4b7d35a8e06516ce9d899`, Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, seed 409, 98 NPCs + viewer slots `[0,99]`, 1080×1920/DPR 1, same 60-second window/events, and current crowd profiles. Source files remained stable and served-resource hashes matched local files.
- Initial 07J pair at `ncc-07j-capture-overhead-isolation-20261123T103836530Z` is excluded: both CDP buffers reached 99.94%, `dataLossOccurred=true`, and trace inflation exceeded the 384 MiB runner cap. Its stored `measurementValidity: PASS` was invalid because the original runner did not gate on trace integrity. The 10:48 A raw trace was complete but its runner summary hit the same inflate cap; the combined-run B preflight failed before recording. A was reanalyzed offline; B was captured once as a single-condition replacement. No additional browser run was made.
- Reconciled 60-second timings (A off → B VP9 on): frame p50/p95/p99 `16.7/16.8/17.0 → 16.7/17.0/33.3 ms`; canvas p50/p95/p99 `6.0/9.5/12.6 → 6.3/12.3/14.6 ms`; WorldDirector p50/p95/p99 `0.3/1.3/2.2 → 0.5/1.8/3.0 ms`. Maximum trace-aligned frame gaps were 233.3 ms in A and 216.6 ms in B; one Long Task was observed in each (51/82 ms). The 07I p95 gap did not reproduce. Sustained 60 FPS is not established.
- Complete loss-free traces show B's VP9 encoder and `CopyRGBATextureToVideoFrame` work. B's slowest frame overlaps encode/copy plus render/compositor/scheduling work; A's equally large-or-larger slowest frame has no encode/copy events. The data does not isolate the cause of 07I's earlier p95 difference. No optimization is justified.
- Both visible Edge runs completed A JOIN, B JOIN, A DANCE, and B Solo Dance GIFT with the expected viewer slots/identity. Actor capacity reached 100; sampled collision, grounding, and floor-support violations were zero; console errors, warnings, exceptions, and failed requests were zero. The door began CLOSED/clear and ended measurement OPEN because NPC 3 occupied its proximity sensor; no door occupant/reservation was held. Reset returned to 98 NPCs, zero viewers, and an empty event queue.
- The VP9 WebM is video-only; the preview does not connect the separate Studio AudioDirector to canvas capture. `ffprobe` was unavailable. Local audio-bearing rehearsal remains BLOCKED; real TikTok LIVE is NOT ASSESSED.
- Full report: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07j-capture-overhead-isolation-20261123/ncc-07j-capture-overhead-isolation.md`. It includes matched metrics, run caveats, trace findings, hashes, screenshots, WebM and exact artifact inventory. Inventory: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07j-capture-overhead-isolation-20261123/ncc-07j-evidence-inventory.json` (52 files, SHA-256 `1dd25150b74b3061102fcc543c225d548213c1f9002fefe7d90171fc84440412`). Trace analysis: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07j-capture-overhead-isolation-20261123/trace-event-analysis.json`.
- Mission changed only diagnostic runner/analyzer/capability-probe files and 07J evidence; no WorldDirector, gameplay, event, renderer, artwork, or default-preview code. `node --check` passed for the capture runner and trace analyzer; capability probe completed. Full Node game suite NOT RUN because production/runtime code did not change.

**IMPLEMENTED:** diagnostic trace-integrity correction and source-pinned analysis/report only. **TESTED:** one reconciled A/B pair and runtime checks; helper syntax checks passed. **OWNER-REVIEW:** interpretation available; no performance or visual acceptance claim. **BLOCKED:** audio-bearing local rehearsal. **NEXT READY:** owner review; any additional profiler run requires a separately bounded request. **STOP:** no runtime optimization or follow-on mission started.

---

# 07I — Current-source performance and local rehearsal readiness

**Updated:** 2026-11-23 (Asia/Bangkok)

**MEASUREMENT: PASS for the bounded captures. RUNTIME PERFORMANCE: CONCERN. LOCAL AUDIO-BEARING REHEARSAL: BLOCKED. REAL LIVE: NOT ASSESSED.** No production/gameplay source was changed.

- Reused the opt-in 07B scenario: seed 409, 98 NPCs + viewer slots `[0,99]`, 100-actor cap, flow B, spacing 0.62; 07F/07G enabled only in their opt-in preview, 07D/07E disabled. Edge 158.0.4370.33, Windows 11 Pro, i7-8700, RTX 5060, 31.94 GiB RAM; DPR 1. Each 60-second run used an 8-second warmup and isolated browser profile.
- Source identity `local-2ee7b3fe207997b4d5fcc996a885e96411116fea1ee4b7d35a8e06516ce9d899`; all 59 served-resource SHA-256 values matched local files. Git HEAD observed read-only: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The tree was already dirty; unrelated changes were preserved.
- Matched 360×640 OFF/ON: frame p95 16.8/17.0 ms; repeated OFF/ON was 33.3/33.2 ms, showing run-to-run variance and no repeatable capture-only attribution at this size. Matched 1080×1920 OFF/ON: frame p95 16.9/33.4 ms and p99 33.8/50.0 ms; canvas render p95 12.8/17.1 ms; Director step p95 1.8/2.1 ms; Long Tasks 12/697 ms vs 31/1,720 ms. This is a capture-associated regression in one pair, not proof of VP9-only causality. Stable 60 FPS is not established.
- Across the four primary runs: 100 actors retained; all seven actual JOIN/DANCE/GIFT/COMMENT/EXIT/slot-reuse events completed against the expected identities; sampled collision, grounding and floor-support violations were zero. The door began closed with a clear sensor, ended closed, and briefly opened around event traffic. Post-Reset OPEN samples coincided with NPC 3 occupying the sensor; no door fix was made.
- VP9 recordings are video-only (`audioTrackCount=0`). The preview does not connect Studio AudioDirector to canvas capture. Local audio-bearing broadcast rehearsal is **BLOCKED**; OBS and real LIVE were not tested. Real TikTok LIVE is **NOT ASSESSED**.
- Evidence report: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07i-current-source-performance-final-20261123/ncc-07i-current-source-performance.md`. It links the four source-pinned run folders, full Node log, videos, per-run metrics and limitations. Runner: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07i-current-source-performance-runner.mjs` (SHA-256 `E2F3C324350A650A3DCF76CAFA1E2BE07CE09555A9B78A070BFAD475C538D6D2`).
- `node --check` passed for the runner. `node --test`: **240 passed, 0 failed, 0 skipped**. The first 360×640 recording-on runner failed only after its complete 60-second window while exporting an oversized raw trace; its VP9 and measurements were retained. The bounded runner was corrected and capture-on was repeated successfully with Reset verification; a matching OFF repeat was added for variance assessment.

**IMPLEMENTED:** isolated evidence runner and report only. **TESTED:** 4 primary 60-second windows, 2 bounded 360 repeats, runner syntax and full Node suite. **OWNER-REVIEW:** performance and video evidence available; no product/visual acceptance claim. **BLOCKED:** audio-bearing local broadcast rehearsal. **NEXT READY:** one foreground Edge 1080×1920 OFF/ON trace with compositor/encode categories to isolate capture-associated delay before any optimization.

---

## Latest mission — 07H-GIFT-VIEWER-UX-ACCEPTANCE-01

**Updated:** 2026-11-23 (Asia/Bangkok)

**TECHNICAL PASS for the bounded diagnosis and browser proof; VISUAL OWNER REVIEW PENDING.** Current 07G Gift/nameplate composition shows no specific attribution collision requiring a 07H runtime change. The active `GIFT · Solo Dance` cue is anchored over the matching viewer nameplate; while A is QUEUED behind B, only B's cue is rendered. Screenshot evidence cannot establish first-time human comprehension; mobile readability remains for owner review.

- Fresh normal opt-in 07B browser replays completed at 360×640 and 1080×1920: seed 409, 98 NPCs + viewer slots `[0,99]`, capacity 100, current crowd profile. Each produced 12 state PNGs and a VP9 canvas-motion clip. Two viewer Gift sequences completed on their correct actors; cue samples were B/A `46/45` at 360 and `39/45` at 1080. A queued Gift showed no A cue. A EXIT safely released slot 0; C reused it without stale A marker/cue; final RESET returned to 98 NPCs and zero viewers/markers/cues.
- A real Viewer C Solo Dance Gift through the Thai owner panel was Gateway `ACCEPTED` and Director `REJECTED` (`viewer-not-joined`) at both viewports. Director rejection counter delta was exactly 1; no C actor/marker, queue entry, action or success cue appeared; actor count remained 100. Browser console errors/warnings/exceptions/failed requests and sampled collision, grounding and support violations were zero.
- Source identity `local-085bcd6cdf214a6754e183a1119c66ae629a042396c260942bdf03d88c5ed4e8`; 59 served resource hashes matched the local preview and the prior 07G matched A/B resource set. Git HEAD observed read-only: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. No runtime, Director, event, or test implementation code changed. Existing dirty work was preserved.
- Focused tests **29/29 passed**; full discovered Node suite **240/240 passed**, no skips. Logs and final evidence report are under `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07h-gift-viewer-ux-20261123T074301146Z/`; report: `ncc-07h-gift-viewer-ux.md`; results JSON SHA-256 `7839A256E0B134C6BE3638385FBF94A8A10EE7E9F7207A07B34E1F6C65FDAA1E`.
- One preliminary run at `ncc-07h-gift-viewer-ux-20261123T073901988Z/` is preserved but excluded: capture delay at 1080 missed the brief B-active/A-queued overlap. The final evidence runner queued A before capturing the overlapping state.
- Final 1080×1920 snapshot observed the door OPEN with no occupant/reservation while 360×640 ended CLOSED. Door state at final reset is **NOT ASSESSED** by this mission; existing door regressions passed. Motion files were captured by Edge VP9 MediaRecorder; no performance conclusion is drawn.

**IMPLEMENTED:** renderer/runtime unchanged; diagnosis, source-pinned evidence, and real Director rejection proof recorded. **TESTED:** 2/2 final browser runs, 29 focused and 240 full Node tests. **OWNER-REVIEW:** pending for first-time mobile attribution/readability; no visual acceptance claim. **BLOCKED:** none for 07H. **NEXT READY:** owner review of the 360×640 and 1080×1920 captures; keep 07F/07G opt-in and 07E off-grid disabled.

---

## Latest mission — 07G-VIEWER-GIFT-FEEDBACK-01

**Updated:** 2026-11-23 (Asia/Bangkok)

**RESULT: TECHNICAL PASS for the opt-in Gift feedback candidate; owner visual review pending.** The normal preview remains unchanged and the candidate is not enabled by default. No owner visual approval is claimed.

### Implementation and evidence

- The active Director action projection now includes additive `eventId` and `viewerIdentityKey` fields. The preview renders a warm foot highlight and compact `GIFT · Solo Dance` cue only while the existing Director is actively playing the matching mock Solo Gift for the current viewer-owned actor, within that action's `startedAt`/`endsAt` and actor `specialUntil` window.
- The candidate requires the existing 07B 100-actor/two-viewer scenario, `viewer-markers=on`, and `viewer-gift-feedback=on`. It does not add a gateway or simulation state. Defaults, 07D zone-spread, and 07E off-grid behavior remain unchanged.
- Matched Edge/CDP control and candidate runs completed at 360×640 and 1080×1920. Each used seed 409, 98 NPCs, viewer slots `[0,99]`, capacity 100, the same current profiles and event sequence. Candidate renderer samples tied every active cue to the Director event, provider identity, and actor; control produced no Gift cue. While A's Gift was QUEUED behind B, only B's cue was visible. A's cue began after B's actual action window ended.
- All four runs completed A JOIN (slot 0), B JOIN (slot 99), B GIFT (99), A GIFT (0), A EXIT, C JOIN reusing slot 0, and final RESET. Peak actor count was 100; final state was 98 NPCs, zero viewers/markers/cues. Sampled collision, grounding and support violations were zero. Browser errors, warnings, exceptions and failed requests were zero. Each run contains 12 PNGs and one short VP9 WebM; capture is visual/motion evidence, not a performance result.
- Browser-dispatched REJECTED Gift was not exercised. Queued behavior is browser-verified; rejected, unrelated, wrong-owner and action-window cases are focused-test verified. The earlier failed 1080 cue-observation attempt is preserved and excluded from the acceptance run.
- Focused tests: **29/29 passed**. Full discovered Node suite: **240/240 passed**, no skips. Logs and exact matched screenshot/video paths are in [the 07G evidence report](experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07g-viewer-gift-feedback-20261123T070155679Z/ncc-07g-viewer-gift-feedback.md).
- Source identity: `local-dbc20ae4aa39b3f6c1926d0bc1e217924cafdbe7c35bbebf377eea41e540ba93`; 59 served-resource hashes matched local files. Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` (read-only inspection).

### Changed files

- `public/src/world-director.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/viewer-identification-overlay.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/viewer-identification-overlay.test.mjs`
- `tests/director-multi-viewer.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07g-viewer-gift-feedback-browser-proof.mjs`
- 07G report, source-pinned results, test logs, screenshots and clips in the linked evidence directory; this checkpoint.

**IMPLEMENTED:** one opt-in cue follows the actual Director Gift action and viewer identity. **TESTED:** 29 focused, 240 full Node tests and 4 matched browser runs passed. **OWNER-REVIEW:** pending for mobile readability/clutter; no visual acceptance claimed. **BLOCKED:** none for this bounded technical slice. **NEXT READY:** owner reviews control/candidate evidence; keep the cue opt-in until approved. Stop here.

---

## Latest mission — 07F-VIEWER-IDENTIFICATION-VISUAL-SLICE-01

**Updated:** 2026-11-23 (Asia/Bangkok)

**RESULT: TECHNICAL PASS for the opt-in marker candidate; owner visual review pending.** The default preview remains unchanged and markers are not enabled by default. No owner visual approval is claimed.

### Implementation and source-pinned evidence

- Added a renderer-only identity overlay for physical mock viewers. It resolves only currently owned viewer slots with matching `id:<providerUserId>` identity and registered profile; it follows the actor's projected feet and circular portrait head. A narrow-canvas nameplate offset prevents A/B label collision at 360 CSS pixels. Per-frame marker projection means released identities disappear and a new owner reusing slot 0 receives the new marker.
- The candidate is opt-in only in the existing 07B 100-actor/two-viewer preview with `viewer-markers=on`. Normal preview, crowd profiles, actor capacity, WorldDirector, gateway, event routing, movement, and gameplay behavior are unchanged.
- Final Edge 158/CDP proof used seed 409, 98 NPCs, viewer slots `[0,99]`, capacity 100, DPR 1, flow B, target spacing 0.62, current zone/activity profiles. Matched control/candidate runs completed at 360×640 and 1080×1920 with RESET → A JOIN → B JOIN → A DANCE → B GIFT → A EXIT/release → C JOIN/slot 0 reuse → RESET. All 24 event outcomes completed against the expected actors. A's marker cleared on release, B remained in slot 99, C received slot 0, and reset returned to 98 NPCs / zero viewers / zero markers.
- Marker/portrait attachment was sampled while viewers moved and during active DANCE/GIFT. Browser diagnostics recorded zero errors, warnings, uncaught exceptions, and failed requests; sampled collision, grounding, and support violations were zero. Four actual preview-canvas WebM clips and 36 state screenshots are retained. Clips demonstrate motion; they are not performance measurements.
- Source identity: `local-17d73d213aa83f8f3bce334c0455601ee2c69127b8aace352dbcc0bc77873426`. Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; served resources matched local bytes. Focused tests: **26/26**. Full discovered Node suite: **237/237**, no skips. Syntax checks passed.
- The first two partial evidence attempts remain preserved and excluded. The final source-pinned acceptance set is `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07f-viewer-identification-20261122T191452056Z/`. Report: `ncc-07f-viewer-identification.md`; results JSON SHA-256 `638A0F404C6AB3F49249BFB21F5B67A9029384ED7CE108BBD7BAF4AEC2FEF50C`; full test log SHA-256 `CC468626C3B2D00898C95ED5B28CB82CE42959B62A505BD3913547A1EF34FB04`.

### Changed files

- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/viewer-identification-overlay.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/viewer-identification-overlay.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07f-viewer-identification-browser-proof.mjs`
- Final run artifacts and report in the evidence directory above; this checkpoint.

**IMPLEMENTED:** opt-in dynamic viewer markers, including slot release/reuse and narrow-screen label separation. **TESTED:** matched browser control/candidate at both viewports, full viewer event sequence, identity/attachment checks, physics/browser diagnostics, and 237 Node tests. **OWNER-REVIEW:** pending for readability and visual clutter; no visual acceptance claimed. **BLOCKED:** none. **NEXT READY:** owner reviews the matched screenshots and clips; keep markers opt-in unless approved. Stop here.

---

## Latest mission — 07E-ACTIVITY-LATTICE-ISOLATION-01

**Updated:** 2026-11-23 (Asia/Bangkok)

**RESULT: PASS for the controlled experiment; owner visual review pending.** One deterministic, opt-in `off-lattice-v1` destination profile materially reduced the matched projected row/column alignment proxy at 360×640 and 1080×1920. The normal/default profile remains `current`; the 07D `zone-spread-v1` profile remains disabled. No visual acceptance is claimed.

### Finding and candidate

- The shared 0.5-world-unit activity destination lattice is a confirmed contributor to the repeated projected rows. The off-lattice candidate changed only 126 of 191 eligible ordinary floor targets. Sixty-five remained at baseline because no bounded offset passed all clearance/spacing checks. Actor starts, roles, group assignments, viewer slots `[0,99]`, capacity 100, 0.5 navigation resolution, fixed-purpose anchors, scene geometry, camera, lighting, artwork, and default behavior stayed unchanged.
- Real Director navigation preserved and reached the exact off-lattice endpoints by a swept-clear final movement segment. A first candidate attempt exposed three out-of-bounds offsets; the generator now rejects those. A second incomplete run exposed a harness readiness race; the runner waits for a valid Director report before reading it. These partial attempts remain preserved and are excluded from acceptance evidence.
- Projection-band pair counts at the settled window: 360×640 current→candidate columns/rows `326/164 → 139/101`; 1080×1920 `310/162 → 146/118`. The pair-count proxy uses 12 source-pixel bands and is not a validated perception score. Matched screenshots visibly show reduced row-like placement in both sizes. World-center pairs closer than 0.5 units rose from 4 to 8 at 360 and 3 to 10 at 1080; the candidate trades some local proximity for less band alignment. Owner review must judge mobile readability.

### Verification and evidence

- Final Edge/CDP replay: four successful runs, seed 409, 98 NPCs + two mock viewers, same initial 98 actor positions per viewport and profile, flow B, target spacing 0.62, current zone profile, DPR 1. Candidate registered 126 off-grid targets and observed exact arrivals at 55 targets/53 actors in the 360 settled window and 52 targets/53 actors at 1080. All browser JOIN A / JOIN B / A DANCE / B GIFT outcomes completed; actor slots 0 and 99 remained distinct and active count reached 100.
- Browser route failures, replan failures, movement-block attempts, duration-based stalls, collision violations, grounding violations, floor-support violations, console errors, warnings, exceptions, and failed requests: **0** in all four final runs. Door ended CLOSED. BAR, EXIT and viewer-slot reuse were covered by the existing Node regressions rather than this browser event sequence.
- Focused tests: **41/41 passed**. Full discovered Node suite: **233/233 passed**, no skips. Full log: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07e-activity-lattice-isolation-20261122T181247115Z/ncc-07e-full-node-tests.tap` (SHA-256 `597fcbd8bd8eded306a613b1ba75a1876b1a1228b085a8418d58fca63a401437`).
- Source identity `local-27daa0895e48f1de70633b11cb9f1ecbe6c96fe92d25f355ab135c5f0b02a497` pins 58 served-resource hashes plus the runner; all served resources matched local bytes. Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. No Git write was performed.
- Full report, source-pinned result JSON, exact viewport PNGs, and 12 short preview WebM clips: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07e-activity-lattice-isolation-20261122T181247115Z/`. Report: `ncc-07e-activity-lattice-isolation.md`; results: `ncc-07e-activity-lattice-isolation-results.json` (SHA-256 `9ae741fb4cdefad00d0c282abb1f07c4acca3ae8668be4fe525412d42fc61f89`).
- 07E touched `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`, `scene.mjs`, `public/src/world-director.mjs`, `activity-choice-profile.test.mjs`, new `off-lattice-navigation.test.mjs`, the 07E browser runner, evidence files, and this checkpoint. Other pre-existing dirty work was preserved.

**IMPLEMENTED:** one bounds-checked, deterministic opt-in off-lattice profile with exact endpoint movement; normal default and 07D candidate unchanged. **TESTED:** matched browser A/B and regressions passed. **OWNER-REVIEW:** pending. **BLOCKED:** none. **NEXT READY:** owner reviews the comparison before any enablement or follow-on work. Stop here.

---

## Latest mission — 07D-NATURAL-CROWD-DISTRIBUTION-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: REVISE; owner visual review required.** One opt-in activity-choice candidate was tested against the unchanged `current` baseline. It did not reduce the visible grid-like crowd pattern and was not enabled by default. The normal preview configuration remains unchanged.

### Diagnosis and experiment

- Source and trace evidence point to the shared 0.5-world-unit start/activity lattice combined with isometric projection; rows/bands become more pronounced as actors settle onto activity targets. The Director also considers nearby same-zone targets beyond each actor's preferred list. The candidate only rotated preferred local target IDs within each actor's existing zone/group and a 2.5-unit radius. It left starts, registered target coordinates, roles/groups, world geometry, Director behavior, viewer slots, and defaults unchanged. Because the shared lattice remained, the experiment did not isolate which lattice/projection component dominates; target-choice rotation alone is insufficient.
- Matched Edge/CDP A/B used seed 409, flow B, target spacing 0.62, 98 NPC registrations, two viewer slots `[0,99]`, DPR 1, identical simulation-time windows and A JOIN, B JOIN, A DANCE, B GIFT sequence. Baseline and candidate were serialized at 360×640 and 1080×1920. The candidate still reads as rows at mobile size. Projected band-pair proxy (lower is fewer repeated bands): initial both profiles 144 column / 87 row pairs; stabilized baseline 303/187 versus candidate 308/198 at both viewports; movement end baseline 296/173 (360) and 286/170 (1080), candidate 322/183 and 313/186. This is a diagnostic proxy, not a validated readability score.
- All four browser runs retained 98 NPCs and distinct viewer slots; both JOINs, A DANCE, and B GIFT completed, ending at 100 visible actors. Sampled collision, grounding and support violations were zero; browser errors/warnings/exceptions/request failures were zero. BAR was not dispatched in the browser scenario; its existing lifecycle tests passed. Browser route-failure and duration-based stall counters were not retained and are **NOT ASSESSED**.

### Verification and evidence

- Focused tests: **27/27 passed**. Full discovered Node suite: **230/230 passed**, no failures or skips. This does not pass the visual-improvement gate.
- Source identity: `local-1ec49998fa8bd6327c1d9c9c73a5374cd4c0b496d141fc047e535d669a1d08c3`; Git HEAD unchanged at `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 58 browser-served resource hashes matched local bytes.
- Full report, matched screenshots, 12 VP9 clips, source-pinned trace and test log: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07d-natural-crowd-distribution-20261122T171202603Z/`. Report: `ncc-07d-natural-crowd-distribution.md`; results: `ncc-07d-natural-crowd-distribution-results.json` (SHA-256 `3838a34c976a4e0c31ec754e03f8eebee90bbd45d833e163a54991a9336751d0`); full test log: `ncc-07d-full-node-tests.tap` (SHA-256 `4c8f1af076a3c9fcdbf76c1b5e0950dd38fa8f10d616167a7218576457c6c3a1`).
- Mission changes: `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`, `scene.mjs`, new `activity-choice-profile.test.mjs`, and the evidence runner. Unrelated dirty work was preserved; no Git write performed.

**IMPLEMENTED:** one bounded opt-in candidate; default remains `current`. **TESTED:** focused/full Node suites and actual matched Edge runs at both viewports. **OWNER-REVIEW:** pending; no visual acceptance claimed. **BLOCKED:** no blocker to completing this experiment; acceptance is REVISE. **NEXT READY:** owner review. A future repair needs to test the shared destination lattice/projection mechanism directly; do not enable this candidate by default. Stop here.

---

## Latest mission — 07C-100-ACTOR-VISUAL-DIAGNOSIS-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: DIAGNOSIS COMPLETE; OWNER VISUAL REVIEW REQUIRED.** The actual opt-in 07B preview was captured at 360×640 and 1080×1920 with seed 409, 98 NPC registrations and viewer slots `[0,99]`. No gameplay, renderer, art, camera, or lighting source was changed. This is not visual acceptance.

### Source and capture evidence

- Source identity: `local-5cb87b321103df938a09ac3c41183547b0c2ba52ce11d8ef69f16940cbb5c456`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. Edge/CDP served-resource verification matched all 58 runtime resources to local bytes. The 58 runtime resource path/hash pairs match the 07B capture; 07C adds its diagnostic runner to the source pin. Browser was Edge 158, DPR 1. Preview config: flow B, zone profile current, target spacing 0.62, two-viewer 100-slot scenario. Both viewports began at 98 NPCs; JOINs raised the physical population to 100.
- Evidence and the full trace are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07c-100-actor-visual-diagnosis-20261122T153032311Z/` (53 files: 45 PNGs, 6 WebM clips, results JSON, and readable report). The fresh frames confirm the same row-like crowd pattern visible in prior 07B screenshots. The 360 and 1080 runs each contain three preview-canvas VP9 clips (stabilized scene, autonomous movement/dance, and Viewer A/B JOIN-DANCE-GIFT), timestamped viewport screenshots, and automatically captured door-state frames. The canvas recording uses the preview's existing `canvas.captureStream(30)+MediaRecorder`; it is 1080×1920 canvas video, not proof of live-broadcast frame smoothness. Viewport PNGs are exact 360×640 and 1080×1920.
- Results: `ncc-07c-100-actor-visual-diagnosis-results.json`; runner: `ncc-07c-100-actor-visual-diagnosis-browser-proof.mjs`; readable findings: `ncc-07c-100-actor-visual-diagnosis.md`. All outcome receipts show A JOIN (slot 0), B JOIN (slot 99), A DANCE, and B GIFT as `COMPLETED` at both viewport runs. The sampled door trace cycled CLOSED→OPENING→OPEN→CLOSING→CLOSED at 360; at 1080 it sampled CLOSED→OPEN→CLOSING→CLOSED and the separate saved door frame shows OPENING. Both viewers remained distinct and the active count reached 100. Sampled collision, grounding, and support violations were zero. Both runs recorded zero console errors, warnings, uncaught exceptions, and failed requests.
- Short captured windows show movement and dancing, not a frozen crowd: in the autonomous window, 67–69 distinct NPCs were observed walking and 78–79 moved at least 0.35 world units; peak concurrent walking was 11–13 and peak dancing was 53. These are roughly 11.5 simulated seconds per window, not a sustained-motion or performance benchmark. No full Node test suite was rerun; 07B's earlier 59/59 focused and 227/227 full results remain historical, not 07C test results. The new diagnostic runner passed `node --check`.

### Visual diagnosis and next step

1. **Confirmed — crowd reads as repeated bands/clusters.** Timestamped 360 and 1080 frames before and during autonomous motion show a dense, center-weighted arrangement with repeated vertical/row-like alignments. `physics-config.mjs` defines fixed zone centers, maps candidate starts on a 0.5 world-unit grid, and selects nearby candidates around those centers. This is a plausible source contribution, but this diagnostic did not isolate each placement term, so their causal share is unproven. A later bounded repair should compare candidate distributions against the same seed and preserve solid-world routing and entrance access.
2. **Confirmed — viewer identity/action is not quickly legible in game output; body silhouettes repeat.** 07B renders the legacy five-body-rig mode with costume overlays (`scene.mjs`), and Viewer A/B use the same `avatarRef`. The game canvas overlay reports only the mock-viewer count. At 360×640 the viewers cannot be reliably identified in the crowd or their actions understood without the owner panel; the 1080 owner panel identifies events, while the game itself remains crowded. 07B's specific original twelve-body presentation mode is not active in this capture. A/B avatar uniqueness and per-viewer game-output visibility need an owner-approved bounded design decision before implementation.
3. **Confirmed — the 1080 owner preview compromises scene review scale.** Desktop CSS allocates the broadcast `min(viewport width − 360px, viewport height × 9/16)` beside the owner panel; the actual screenshot shows the game and panel top-aligned with substantial unused lower space. At 360×640 the scene is full-screen but individual actors are small. This is owner-preview framing/layout evidence, not proof that the production broadcast camera is wrong.

Other observations: the initial assigned zone/role counts were stage audience 26, cocktail groups 23, bar customers 9, dance floor 33, entrance lobby 6, and DJ 1; these are assignment counts and do not prove per-zone activity visits. Source explicitly marks bar service as not simulated, so an active bartender is not expected. Feet at 360 resolution and DJ pose continuity were not assessed closely enough for visual acceptance. No obvious entrance/world penetration appeared in these short captures, but that does not replace broader geometry validation.

**IMPLEMENTED:** source-pinned visual/motion diagnosis and evidence package only. **TESTED:** both real Edge viewport runs completed; 07B event outcomes, movement/state samples, sampled physics diagnostics, and browser diagnostics are recorded. No production regression suite was run. **OWNER-REVIEW:** required; no game visual acceptance is claimed. **BLOCKED:** none for diagnosis; fixes require a separate bounded authorization. **NEXT READY:** after owner review, consider one controlled 100-actor crowd-readability and viewer-legibility repair, with the 07C seed/viewport clips as the visual baseline. Stop here.

---

## Latest mission — 07B-100-ACTOR-MULTIVIEWER-INTEGRATION-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: PASS for the opt-in local 98+2 scenario; owner review required.** The normal preview remains at 99 NPC registrations with its single viewer slot. No performance-readiness or owner visual-acceptance claim is made.

### Implementation and contract

- The local preview enables 07B only when `owner-test=07b-100-actor-multiviewer-integration-01`, `viewer-scenario=two`, and `physical-actors=100` are all present. That configuration registers 98 NPCs, gives Viewer A slot `0` and Viewer B slot `99`, and uses the existing Thai Mock LIVE panel, event gateway, and WorldDirector. Viewer C is a test identity for capacity rejection; it is not a third slot.
- `requireViewerJoin` is false by default and enabled only in this 07B profile. In that profile, supported actor-dependent events from an identity that has not completed a physical JOIN are rejected `viewer-not-joined`. JOIN eligibility begins only after the entrance action completes and resumes. Existing safe-EXIT locking and release checks continue to protect slot turnover; an occupied slot is never overwritten.
- A valid Thai comment remains the existing Director comment reaction. DANCE, GIFT, BAR, entrance traversal, BAR reservation, and safe EXIT use their existing Director actions. The normal preview and the 06H 20-slot profile do not enable the new JOIN-first admission rule.

### Browser evidence

- Final source-pinned Edge/CDP run used seed `409`, flow `B`, zone profile `current`, target spacing `0.62`, two viewer identities, and the exact requested viewports. Source revision: `local-081f2190808a49557294a60f98847ee2ed329f85d94dbdbd324f751cdc35d731`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The runner locally re-hashed all 58 resources served to Edge and included its own hash in the source pin.
- Each viewport began at 98 active NPCs, then observed A JOIN at 99 actors and B JOIN at 100. Both identities remained distinct at slots 0 and 99. A DANCE, B GIFT, and A Thai COMMENT each completed on the correct slot. B BAR completed and its exclusive reservation released. C JOIN was rejected `viewer-capacity-full` without playback. A EXIT completed and safely released slot 0; C then joined slot 0 while B remained at 99. A's stale DANCE was rejected `viewer-exit-locked` and did not reach C. C EXIT released slot 0; A re-entered the same slot and DANCE completed. Final Reset restored 98 NPCs, zero viewers, an empty queue, and no BAR or entrance reservation.
- The sequence dispatched 13 events per viewport: 11 completed and two truthfully rejected (C at capacity and stale A after turnover). Actor counts were 98 → 99 → 100 → 99 → 100 → 99 → 100 → 98. BAR became available after an observed idle interval; no reservation was cleared manually.
- The final run contains 26 exact `360×640` screenshots and 25 exact `1080×1920` screenshots. Across the saved browser traces, maximum cumulative physics diagnostic samples were 1,771 and 1,821 respectively. Collision, grounding, and floor-support violation counters remained zero; door panel geometry matched its colliders. Both runs observed OPENING, OPEN, CLOSING, and CLOSED door states. Console errors, warnings, exceptions, and failed requests were zero.
- Final browser result and evidence: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07b-100-actor-multiviewer-20261122T150821171Z/ncc-07b-100-actor-multiviewer-browser-results.json` and adjacent screenshots. The 360×640 A/B screenshot is `ncc-07b-05-a-b-joined-100-360x640.png`; the 1080×1920 BAR release and Thai panel screenshot is `ncc-07b-12-b-bar-released-1080x1920.png` in the same directory.
- Earlier diagnostic runs were preserved, not counted as final acceptance. The first run showed a real `BAR rejected · occupied` outcome at 360×640 while NPC actor 50 held the slot; the 1080×1920 run completed. A later runner attempt incorrectly treated completed NPC BAR action records as active assignments and timed out before dispatch. The final runner distinguishes active Director BAR activity from retained action history, waits for a real idle window, and completed both viewports without retry or manual state changes.

### Regressions, source identity and changed files

- Focused: `node --test --test-reporter=tap tests/director-multi-viewer.test.mjs tests/director-bar.test.mjs tests/director-autonomy.test.mjs tests/thai-mock-live-test-panel.test.mjs tests/tikfinity.test.mjs experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs` — **59/59 passed**.
- Full discovered suite: `node --test --test-reporter=tap` — **227/227 passed**, 0 failed, 0 skipped. Logs are adjacent to the final browser result as `ncc-07b-focused-node-tests.tap` and `ncc-07b-full-node-tests.tap`.
- Key SHA-256 values: `public/src/world-director.mjs` `0D47ACFAD6698D0BE7F4EFC9B6471E41DE650E947DB558C0ED7FC02110C268E0`; preview `physics-config.mjs` `3F7F97303A5017C12BA38DC3B9E0D6D204E5B048011D2178C39B598956F7F423`; preview `scene.mjs` `BF1C87816B2CE481F972B32CA0C0228DEE8709891E90AE18E4C0BE85BCDA4D19`; `tests/director-multi-viewer.test.mjs` `8FD5F0EFA131BAD04783419D43F5664ED6213FC614DC00D017FF0C4E6E63A088`.
- Mission source/test changes: `public/src/world-director.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; and `tests/director-multi-viewer.test.mjs`. New proof runner: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07b-100-actor-multiviewer-browser-proof.mjs`. Evidence is in the final and preserved diagnostic run folders named above; this checkpoint is the canonical summary. These files were already part of a dirty worktree or untracked experiment before 07B; their prior contents and unrelated edits were preserved.
- No Git staging, commit, push, PR, merge, deployment, account access, or real LIVE connection occurred.

**IMPLEMENTED:** opt-in 98-NPC/two-viewer experiment with stable slots, JOIN-first gating, safe EXIT release/reuse, and truthful capacity/stale-event rejection. **TESTED:** 59/59 focused and 227/227 full Node tests; actual Edge sequences at both viewports, exact-size captures, source pin, and zero sampled physics or browser diagnostics. **OWNER-REVIEW:** required; no owner acceptance is claimed. **BLOCKED:** none for this bounded local experiment. **NEXT READY:** owner review; stop before a follow-on mission.

---

## Latest mission — 07A-100-ACTOR-CAPACITY-BLUEPRINT-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: DESIGN COMPLETE; OWNER DECISION REQUIRED.** The source-backed proposal recommends an opt-in 100-slot composition of 98 NPCs plus two explicit physical viewer slots `[0, 99]`. It preserves the normal 99-NPC/one-viewer preview configuration and uses truthful `viewer-capacity-full` rejection. This is a maximum physical capacity; Reset begins with 98 active NPCs and A/B joins increase active count to 99 then 100.

- Compared 98+2, 90+10, and 80+20. 98+2 is the smallest scale-up from the 06K-proven 18+2 two-viewer policy. Nonphysical spectators are not a current supported contract; actorless participation needs a separate owner decision. JOIN-first action admission also needs confirmation.
- Verified current 06K source pin `local-7c43325ee8087b38d54a8a6dc07dda1667fb46ee650deeac17152e44089da5a0`, Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, and current relevant source file hashes in `docs/07A_100_ACTOR_CAPACITY_BLUEPRINT.md`.
- Prior evidence is separated by source: 06K validates two viewers at 20 only; canonical 05-03 capacity is 99 NPC + 1 viewer at 100; 05-04 reports a matched capture-path association on an older source. **Current-source 100-actor multi-viewer behavior and performance remain NOT VERIFIED.**
- **Changed files:** `docs/07A_100_ACTOR_CAPACITY_BLUEPRINT.md` (new), `CHECKPOINT.md` (this entry). Runtime and test-source files unchanged. No tests run, per design-only scope.

**IMPLEMENTED:** source-backed capacity blueprint. **TESTED:** not applicable/not run; no runtime changes. **OWNER-REVIEW:** required. **BLOCKED:** owner decisions/implementation authorization. **NEXT READY:** if approved, implement only the opt-in 98+2 profile and verify it before considering larger viewer allocations.

## Latest mission — 06K-CONTINUOUS-TURNOVER-SAFETY-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: PASS for the opt-in 20-slot turnover contract.** Three A → C → A reuse cycles completed without resets between cycles, in both requested Edge viewports. Normal preview defaults and the 100-actor composition were not changed. Owner review remains required.

### Root cause and repair

- The 06K pre-fix Director reproduction admitted a new A DANCE after A's EXIT had been accepted (the action was assigned to viewer slot 0). Safe slot release correctly waited for exit traversal and owned work to drain, but new actions remained admissible in the interval; that could extend the drain and left an identity-reuse hazard.
- In the existing opt-in safe-release mode, the Director now locks an identity as soon as its EXIT request is accepted, including while the EXIT command is still queued. Non-JOIN gameplay events are rejected with `viewer-exit-locked` until that identity completes a real inbound JOIN. A released identity can only reclaim its original slot; if another viewer owns it, JOIN is truthfully rejected as `viewer-capacity-full`. Failed/cancelled EXIT handling clears its lock. Reset clears all locks. No new queue, timeout, eviction, cancellation or capacity policy was added.
- Five A DANCE events dispatched before each EXIT all completed on slot 0; the EXIT completed after them. A newly sent action after EXIT was rejected. C then joined the released slot 0, and C's DANCE was attributed to `id:mock:viewer:c`/actor 0. Stale A actions remained rejected and A could not migrate to another slot. C safely exited; A re-entered slot 0, remained locked until inbound traversal completed, then acted successfully. Viewer B retained slot 19 throughout.

### Browser evidence

- Actual isolated Edge/CDP preview, seed `409`, flow B, 18 NPC registrations, viewer slots `[0,19]`, cap 20, three turnovers with no Reset between cycles. Both `360×640` and `1080×1920` runs completed; each captured 39 exact-size screenshots, for 78 total. The preview's existing door-state capture posts were accepted by a strict test-runner endpoint and saved under unique `preview-upload-*` names in the same evidence directory; 25 such PNGs were recorded.
- Across 530 samples at `360×640` and 511 at `1080×1920`, collision, grounding, floor-support and door-panel mismatch counts were zero. The door trace included `OPENING`, `OPEN`, `CLOSING` and `CLOSED`. Browser console errors/warnings, exceptions and failed requests were zero. Source files served byte-identically to local (`servedHashesMatchLocal=true`, 19 pinned inputs).
- After the final owner-panel Reset, the Director had 18 active NPCs, no linked viewers, an empty event queue and no BAR/entrance reservation. Door state was `OPENING` because NPC 3 occupied the proximity sensor; the sensor remained safe and door panels matched collider geometry. This is a safe sensor response, not a failed cleanup.
- Final browser result and screenshots: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06k-continuous-turnover-safety-20261122T120513446Z/ncc-06k-continuous-turnover-safety-browser-results.json`. A prior run is preserved at `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06k-continuous-turnover-safety-20261122T115601450Z/`; it completed the sequence but is not acceptance evidence because its isolated server lacked the preview's optional `POST /__capture__/` route and produced repeated 405 diagnostics. The final runner handles only the four fixed 04E door-state filename patterns and saves them in the run folder; no production preview code was changed for this harness issue.

### Regressions, source identity and status

- Focused: `node --test --test-reporter=tap tests/director-multi-viewer.test.mjs tests/thai-mock-live-test-panel.test.mjs experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs tests/director-bar.test.mjs` — **37/37 passed**.
- Full discovered suite: `node --test --test-reporter=tap` — **226/226 passed**, 0 failed, 0 skipped. Logs are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06k-verification-20261122/`.
- Source identity: `local-7c43325ee8087b38d54a8a6dc07dda1667fb46ee650deeac17152e44089da5a0`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`.
- Mission-owned edits: `public/src/world-director.mjs` (incremental opt-in admission lock in an already-dirty shared file); `tests/director-multi-viewer.test.mjs` (three-cycle regression); `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06k-continuous-turnover-runtime-proof.mjs` (isolated browser runner and capture endpoint); this checkpoint; and the two evidence directories named above. Other pre-existing dirty work was preserved.

**STATUS:** **IMPLEMENTED** — accepted EXIT blocks new actions until successful re-entry and safe release/reuse remains slot-bound. **TESTED** — three actual browser cycles at both viewports; 37/37 focused and 226/226 full tests. **OWNER-REVIEW: REQUIRED** — no owner acceptance is claimed. **BLOCKED:** NONE for the opt-in scenario. **NEXT READY:** stop for owner review; no default or 100-actor multi-viewer behavior was changed.

---

## Latest mission — 06J-SAFE-VIEWER-SLOT-LIFECYCLE-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: PASS — safe slot turnover verified in the opt-in 20-slot preview.** This change remains opt-in to the existing 06H two-viewer scenario. The normal preview, default capacity, and 100-actor composition are unchanged. Owner review is still required.

### Root cause and bounded repair

- The 06J baseline browser proof showed that A's EXIT action ended at `(17,19)`, still within the entrance sensor. After waiting 2.5 seconds, actor 0 remained sensor-occupied and bound to A, so a new viewer C was correctly rejected `viewer-capacity-full`. Historical baseline evidence is preserved at `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06j-safe-viewer-slot-lifecycle-baseline-20261122T071614076Z/`.
- In the opt-in scenario only, the Director now walks an exiting viewer to validated clear target `(18,20)`. Configuration rejects a target without full-footprint floor support, static and closed-panel clearance, sensor/threshold clearance, or safe routes from both entrance approaches. Slot ownership is released only after the EXIT action is completed and resumed, the actor reaches this target, the sensor and entrance leases are clear, no BAR/sofa lease remains, and all pending/current events owned by that actor slot have finished. The actor record remains in the fixed slot; identity, user and avatar bindings are cleared. Reuse resets old action/result/presentation fields before binding the next identity.
- A first post-fix browser attempt exposed a test-fixture mismatch: C's mock display name exceeded the existing event normalizer's 22-character limit, causing the owner lifecycle observer to compare a normalized Director name with the unnormalized panel name. The opt-in mock fixture now uses `Viewer C`. No normalizer or shared event contract changed. That diagnostic run is preserved at `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06j-safe-viewer-slot-lifecycle-final-20261122T074936375Z/`; it is not counted as acceptance evidence.

### Final browser evidence

- Actual isolated Microsoft Edge/CDP run against the final source at `360×640` and `1080×1920`, DPR 1, seed `409`, 18 NPC registrations, slots `[0,19]`, total cap 20. Source pin: `local-73cbf190b76c41613fbe60eee16bd0124a4fe64b9aaa1f769627e1deff73912e`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 20 pinned source rows matched local bytes served to Edge.
- Final result and 42 exact-size screenshots: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06j-safe-viewer-slot-lifecycle-final-20261122T075227414Z/ncc-06j-safe-viewer-slot-lifecycle-final-browser-results.json` and the adjacent PNGs. The run has 21 screenshots per viewport and 818 sampled Director/browser states across both viewports.
- In both viewport runs A and B joined distinct slots 0 and 19. A EXIT plus five queued A DANCE events all completed against slot 0. A remained bound while those events drained; then the Director observed A at `(18,20)`, outside the sensor, with support/world/panel clearance and no pending or active slot work, and released slot 0. B remained bound to slot 19. C then joined on slot 0. A's JOIN while B and C filled capacity was truthfully rejected by the Director as `viewer-capacity-full`, with no actor start or ownership mutation. C exited and released slot 0; A re-entered on slot 0 while B remained unchanged. A's DANCE/GIFT and BAR were attributed to slot 0; the exclusive BAR reservation returned to null. Reset returned to 18 NPCs, zero viewers, an empty event queue, and no BAR/entrance reservation.
- Both runs sampled zero collision, grounding, and floor-support violations. Door trace included `OPENING`, `OPEN`, `CLOSING`, and `CLOSED`; after final Reset, NPC 3 occupied the sensor and the door was `OPENING` with matching panel geometry. No viewer or door reservation remained; this is the expected safe sensor response, not a failed reset. Browser console errors/warnings, uncaught exceptions, and failed requests were all zero. No 100-actor or normal-preview multi-viewer behavior was tested or changed.
- The EXIT event receipt reports physical EXIT completion when its entrance action resumes. In the A case, later queued work delayed slot release; the Director slot diagnostics separately show the subsequent `slotReleased` state. The two outcomes are intentionally recorded separately.

### Regression and changed files

- Focused command: `node --test --test-reporter=tap tests/director-multi-viewer.test.mjs tests/director-bar.test.mjs tests/director-autonomy.test.mjs tests/thai-mock-live-test-panel.test.mjs tests/tikfinity.test.mjs experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs` — **57/57 passed**.
- Full discovered suite: `node --test --test-reporter=tap` — **225/225 passed**, 0 failed, 0 skipped. Logs and hashes are in `ncc-06j-focused-node-tests.tap`, `ncc-06j-full-node-tests.tap`, and `ncc-06j-test-provenance.json` under the final evidence directory.
- Mission edits: `public/src/world-director.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs`; `tests/director-multi-viewer.test.mjs`; and new `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06j-safe-viewer-slot-lifecycle-final-browser-proof.mjs`. Baseline and failed diagnostic runs were preserved. Earlier unrelated dirty work was left in place. No Git write, deployment, account operation, or LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — opt-in safe departure, deferred slot release, clean slot reuse, and truthful full-capacity rejection. **TESTED** — focused 57/57; full 225/225; two actual Edge viewport replays with 42 screenshots, 818 samples, source pin verified, zero sampled physics violations and zero browser diagnostics. **OWNER-REVIEW: REQUIRED** — no product approval is claimed. **BLOCKED: NONE** for this mission. **NEXT READY:** owner review; stop here. No normal-preview or 100-actor multi-viewer change was made.

---

## Latest mission — 06I-MULTIVIEWER-EVENT-ISOLATION-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: PASS — two-viewer event routing, existing queue ordering, exclusive BAR ownership, and six-event burst verified in the opt-in 20-slot scenario.** This validates the 06H prototype only; it does not change or authorize normal-preview multi-viewer behavior or the 100-actor composition. Owner review remains required.

### Baseline and source

- The 06H successful result at `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06h-two-viewer-prototype-20261121T214119979Z/` contains **20** source rows (the 06H text below incorrectly said 19; corrected here). It pins `local-1f5862b91c57488b99aebb3943c69297161f4071e228271a809add27d6e85e7e`. The separate 2026-11-22 rerun exposed a sampling-sensitive 1080×1920 A-DANCE assertion although the lifecycle record reached COMPLETED. The 06I proof now captures the actual Director started-action and actor receipt, removing reliance on catching one transient current-action frame.
- The test used the existing 06H opt-in preview: seed `409`, flow `B`, current zone profile, spacing `0.62`, 20 slots, 18 NPC registrations, viewer A in slot `0`, viewer B in slot `19`; C was only a capacity-rejection probe. Default preview settings were unchanged.
- Fresh Edge/CDP source identity: `local-f6218371132397bfe2fbbd85bd03f03816b85daea82c9a49cbc6f5b28ac1710b`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 20 pinned source rows matched served/local bytes. The final browser result also verifies screenshot and preview-upload hashes.

### Event isolation and queue results

- In both viewports, A and B joined as distinct identities on slots `0` and `19`, with valid supported floor positions. A DANCE + B Solo GIFT completed on their respective slots; then B DANCE + A COMMENT did the same. The same pairing was repeated after B's exit/re-entry.
- Concurrent A/B BAR requests retained the existing exclusive reservation: A completed and released slot `0`; B's Gateway and Director admission were accepted, then the actual BAR action was truthfully **REJECTED: occupied**. B remained on slot `19`. B EXIT completed while A remained present; B re-entered without Reset on slot `19`.
- Viewer C's Gateway received JOIN, while the Director rejected it as `viewer-capacity-full` with no sequence or actor allocation. This is the second lifecycle rejection; neither event was labeled COMPLETED.
- The bounded burst had exactly six supported events. The same-turn admission snapshot recorded all six; gifts kept priority over chat, with admission sequence preserved within equal priorities. All six reached COMPLETED on the correct slots, the queue drained, and `duplicates=0`, `displaced=0`, `overflowRejected=0`, and `dropped=0`. No queue policy or Director behavior changed.
- Each viewport recorded 19 test event receipts: 17 COMPLETED and 2 REJECTED (B's occupied BAR and C's full capacity). There were zero identity-to-slot mismatches. Across 753 sampled browser states, collision, grounding, and floor-support violations were all zero. Door trace included OPENING/OPEN/CLOSING/CLOSED; B EXIT remained in sensor occupancy `[19]` and kept the door sensor-safe. After Reset, 18 NPCs remained, viewer count and queue were zero, BAR occupant and entrance reservation were null. Door was OPENING because normal NPC 3 occupied its proximity sensor; panels matched geometry. Browser errors, warnings, exceptions, and failed requests were zero.

### Browser and regression evidence

- Final actual Edge `158.0.4370.33` run: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06i-multiviewer-event-isolation-20261122T063359824Z/`. It contains 32 exact-size screenshots (16 each at 360×640 and 1080×1920), 23 preview-generated captures, the full per-event/queue/actor/door trace, source pins, and test logs. Authoritative result: `ncc-06i-multiviewer-event-isolation-browser-results.json`.
- The earlier 06I attempt at `...20261122T062945018Z/` is preserved but not counted: its temporary runner lacked the preview's POST evidence-capture endpoint and read the queue in a later CDP turn, allowing the first queued event to start before the queue sample. The final runner fixes both evidence-harness issues; no gameplay fix was needed.
- Focused suite: `node --test --test-reporter=tap tests/director-multi-viewer.test.mjs tests/director-bar.test.mjs tests/director-autonomy.test.mjs tests/thai-mock-live-test-panel.test.mjs tests/tikfinity.test.mjs experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs` — **55/55 passed**. Full discovered Node suite: `node --test --test-reporter=tap` — **223/223 passed**, 0 failed, 0 skipped. Logs: `ncc-06i-focused-node-tests.tap`, `ncc-06i-full-node-tests.tap`; provenance: `ncc-06i-test-provenance.json`.

### Mission changes

- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` — read-only queue snapshot and queue counters added to the existing diagnostics hook.
- `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs` — event evidence now preserves the actual Director-started action and actor-slot identity.
- `tests/director-multi-viewer.test.mjs` — concurrent pair, queue-priority/sequence, BAR contention/release, and six-event burst regression.
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06i-multiviewer-event-isolation-browser-proof.mjs` — source-pinned actual Edge proof.
- This checkpoint and the evidence directory above. `public/src/world-director.mjs`, event contracts, queue policy, normal preview defaults, and 100-actor composition were not changed. Other dirty work was preserved; no Git write, deployment, account action, or LIVE connection occurred.

**STATUS:** **PASS / IMPLEMENTED** — 06H opt-in event isolation and bounded burst verified with evidence-only instrumentation. **TESTED** — 55/55 focused, 223/223 full, both actual browser viewports, zero sampled physics/identity violations. **OWNER-REVIEW: REQUIRED** — this does not constitute owner product acceptance. **BLOCKED: NONE** for this bounded mission. **NEXT READY:** owner review; stop here. No 100-actor or third-viewer implementation was performed.

---

## Latest mission — 06H-TWO-VIEWER-PROTOTYPE-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: OPT-IN 20-ACTOR TWO-VIEWER PROTOTYPE IMPLEMENTED AND VERIFIED; OWNER REVIEW REQUIRED.** The normal preview/default capacity remains unchanged. The prototype is selected only through the local preview scenario query parameters and reuses the existing MockEventSource, WorldDirector, queue, door and BAR contracts.

### Implementation and contract

- The 06F slot-0 overwrite reproduction was confirmed by the 06G source review: an unassigned non-autonomous slot was preferred, then the fallback could replace an occupied viewer. In explicit strict mode, each provider identity now resolves to a configured viewer slot; events carry that actor-slot binding through Director playback; occupied slots are not reassigned; and a third identity receives `viewer-capacity-full`. EXIT retains identity/slot ownership through the prototype's Reset boundary so re-entry reuses the same slot.
- The local scenario is capped at 20 actors: 18 registered NPCs plus viewer slots 0 and 19. The standard scene/capacity defaults are unchanged. Legacy actor allocation stays on its previous path unless `viewerActorIds` or `requireViewerId` is explicitly configured. The entry path and Director queue remain authoritative. BAR remains one exclusive reservation; it is released on B's real completed BAR lifecycle. Door panels remain sensor/collider synchronized; after EXIT, the outside actor safely holds the door open while inside the sensor, and the door closes only after the actor clears on re-entry.
- A full-suite regression also exposed an existing ENTER-first ownership check that was observed after slot allocation. The Director now captures whether a viewer was previously assigned before the legacy allocator runs, preserving the correct outside entry spawn. No test-only entrance bypass was added.

### Fresh browser evidence

- Actual isolated Microsoft Edge/CDP preview run, DPR 1, seed 409, 20 actor capacity, 18 NPC registrations, viewer slots `[0,19]`, at 360x640 and 1080x1920. Each viewport started with 18 NPCs, then exercised: A JOIN; B JOIN; A DANCE with B unchanged; B Solo Dance GIFT; B BAR with reservation and release; B EXIT while A remains; B re-JOIN in slot 19; C JOIN rejected by the Director as `viewer-capacity-full`; Reset restoring 18 NPCs and clearing viewers/events/reservations.
- A and B each retained one distinct identity and actor slot, and their positions were distinct after entry. All accepted lifecycle traces reached `RECEIVED → QUEUED → ACTIVE → COMPLETED`; C reached `RECEIVED → REJECTED` after Gateway acceptance but Director rejection. The BAR occupant was actor 19 and returned to null after completion. B's EXIT did not change A's identity or position. No actor/world/door collision, grounding or floor-support violations were recorded. Browser errors, warnings, exceptions and failed requests were all zero.
- The browser runner checked exact screenshot dimensions and byte-identical local/served source hashes (`servedHashesMatchLocal=true`). It produced 26 exact-size viewport screenshots (13 per viewport) and per-step actor/event/door/BAR/sensor traces.
- Browser result and screenshot directory: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06h-two-viewer-prototype-20261121T214119979Z/`. The result is `ncc-06h-two-viewer-prototype-browser-results.json`; the isolated Edge runner is `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06h-two-viewer-prototype-browser-proof.mjs`.
- Source identity across the 20 pinned runtime, test and contract inputs: `local-1f5862b91c57488b99aebb3943c69297161f4071e228271a809add27d6e85e7e`. Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`.

### Regression and changed files

- Focused suite: `node --test --test-reporter=tap tests/director-multi-viewer.test.mjs tests/director-bar.test.mjs tests/director-autonomy.test.mjs tests/thai-mock-live-test-panel.test.mjs tests/tikfinity.test.mjs` — **43/43 passed**. Additional focused entrance + multi-viewer run — **13/13 passed**.
- Complete discovered suite: `node --test --test-reporter=tap` — **222/222 passed**, 0 failed, 0 skipped. Final TAP output: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06h-full-node-tests-20261122T001000Z.tap`. An earlier run exposed the first-ENTER ownership regression described above; it was repaired and the complete suite then passed.
- Mission-specific source/test changes: `public/src/world-director.mjs` (existing dirty file; strict slot allocation and event binding only when explicit viewer slots are configured, plus pre-allocation viewer-state capture); `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.css`; new `tests/director-multi-viewer.test.mjs`; new browser proof runner above; this checkpoint; and the result directory (JSON, 26 PNGs, and page-generated captures). Existing unrelated dirty work was preserved. No Git writes or deployment occurred.

**STATUS:** **IMPLEMENTED** — opt-in 18 NPC + 2 viewer-slot contract uses the existing Gateway and sole WorldDirector; stable identity, action attribution, same-slot re-entry, safe capacity rejection, BAR release and Reset ownership clearing are in place. **TESTED** — 222/222 full suite; 43/43 focused set; actual Edge proof at both requested viewports with source-pin and zero diagnostic errors/physics violations. **OWNER-REVIEW: REQUIRED** — evidence is ready; no visual acceptance is claimed. **BLOCKED:** NONE for the bounded 20-actor prototype. **NEXT READY:** stop for owner review. No 100-actor multi-viewer test or production capacity change was performed.

---

## Latest mission — 06G-MULTI-VIEWER-CONTRACT-DESIGN-01

**Updated:** 2026-11-22 (Asia/Bangkok)

**RESULT: DESIGN COMPLETE; IMPLEMENTATION NOT AUTHORIZED.** The verified 06F failure is that a second distinct viewer JOIN reuses actor slot 0 and replaces Viewer A. The smallest safe candidate is an explicit two-viewer slot pool within the same Director and the existing 20-slot cap: 18 NPCs plus viewer slots 0 and 19. The clean reset has 18 active NPCs; occupancy rises to 19/20 as viewers A/B join. No gameplay/runtime source was changed.

### Verified source and decision

- Current local hashes for all 19 inputs pinned by 06F still match. The verified run is local-72ca9352ce7226b957a2883a6bf8600a094fe8fed34b795e4a642b7377720ef6 at Git HEAD 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0. The saved probe reports one free viewer slot [0]; Viewer B is accepted/completed by reassigning it, leaving zero Viewer A records. The 06F logs remain 26/26 focused and 220/220 full tests.
- Source cause: world-director.mjs:1972-1991 searches for an unassigned non-autonomous character, then falls back to an occupied non-autonomous record or any character and overwrites its identity. Event-normalizer already accepts providerUserId; the scene/test panel currently configures one fixed mock identity. EXIT retains the actor outside for re-entry; preview Reset reloads a fresh Director. BAR is one exclusive actor-ID reservation.
- Candidate: configure exactly two explicit viewer actor IDs; never evict an NPC or viewer; bind each queued event to the resolved actor; return a truthful Director REJECTED capacity-full result with no actor/action/resource mutation if no slot is free. Prefer retaining EXIT ownership until Reset to preserve 06F re-entry. Capacity rejection is recommended over a new waiting queue.
- With physics-config's existing actor IDs starting at 1, 18 NPC registrations use IDs 1–18 and leave IDs 0 and 19 for the candidate viewer slots. This is design-only; do not change the normal 20/100 actor defaults. A possible 100-actor layout of 98 NPCs plus 2 viewer slots needs a separate owner decision.

### Design and acceptance plan

- ADR and 14 acceptance assertions: docs/06G_MULTIVIEWER_CONTRACT_DESIGN.md. It records the actual source references, slot/identity contract, capacity and EXIT trade-offs, door/BAR policies, lifecycle semantics, compatibility risks, exact future source/test inventory, and owner decisions.
- No new runtime test was run or required in this design-only mission. The previous 06F test logs and browser artifacts were read and their 19 source pins were verified against current local files. Git status remains dirty with prior unrelated files; those files were preserved.

**STATUS:** **IMPLEMENTED: NONE** — design/documentation only. **TESTED: SOURCE VERIFIED** — all 19 06F pins match; historical 06F focused/full test outcomes verified from logs. **OWNER-REVIEW: REQUIRED** — approve or revise 18 NPC + 2 viewer slots, EXIT retention, full-cap rejection, provider-ID requirement, and whether 100-actor composition changes. **BLOCKED:** Runtime implementation waits on those product decisions and a separate authorization. **NEXT READY:** owner design review; then one bounded 20-actor implementation-and-browser-proof mission if authorized.

---

## Latest mission — 06F-CONTINUOUS-VIEWER-LIFECYCLE-01

**Updated:** 2026-11-21 (Asia/Bangkok)

**RESULT: SAME-VIEWER EXIT/RE-ENTRY PASSED IN THE NORMAL PREVIEW AT 20 ACTORS; CONCURRENT DISTINCT VIEWERS ARE UNSUPPORTED BY THE CURRENT DIRECTOR SLOT CONTRACT. OWNER REVIEW REQUIRED.** No production WorldDirector, preview behavior, gateway, or panel code was changed.

### Contract assessment

- WorldDirector matches a returning viewer by provider ID (falling back to normalized display name) and reuses the existing actor record. EXIT deliberately retains that record at the outside approach so the same identity can re-enter.
- The current 20-actor setup has 19 autonomous actors and one non-autonomous viewer slot, actor 0. #getPlayer only allocates an unassigned non-autonomous slot for a new identity; after it is occupied, the selection fallback can reuse that occupied slot. The actual probe showed a second distinct JOIN accepted/completed on slot 0, replacing Viewer A's identity with Viewer B. The Director projection then had zero Viewer A records and one Viewer B record; no second viewer actor was allocated.
- The owner panel is also configured around one fixed mock identity. Independent concurrent viewer event routing is therefore not established. Two-viewer DANCE/GIFT/BAR/EXIT routing was stopped at the identity replacement, as required; no speculative multi-viewer changes were made.
- The mission did not run a 100-actor viewer smoke because concurrent viewers are unsupported and the instruction forbids faking that case.

### Same-viewer browser proof

- Normal owner preview, no mission query flag; existing Thai test panel, 20 physical actors, seed 409, flow B, spacing 0.62, current zone profile, DPR 1. Both Microsoft Edge viewports completed JOIN → EXIT → JOIN without an intervening Reset. All three events reached actual RECEIVED → QUEUED → ACTIVE → COMPLETED lifecycle states.
- MinoZ retained identity id:mock:viewer:minoz and reused actor slot 0. EXIT reached outside approach (17,19) and kept the actor linked and supported; the proximity sensor kept the door safely OPEN while the viewer occupied it. Re-entry returned to supported main club floor (10,16), retained one actor, and the door cleared/closed after passage. No force-close was used.
- Final Reset returned to 20 actors, zero linked viewers, zero dashboard events, and no BAR/entrance reservation. At the immediate post-Reset sample, the automatic sensor saw ordinary NPC 3 and the door was OPENING; this is the configured normal NPC proximity response, not a viewer or reservation leak.
- The run recorded 290 actor/world/door samples across the two viewport runs: actor count stayed 20; collision, grounding and floor-support violation maxima were zero; all sampled door panel/collider comparisons matched (maximum edge error 0 px); all viewer samples were supported and clear; browser errors, warnings, exceptions and failed requests were zero.
- Actual Edge captures: 18 exact-size PNGs, 9 at 360x640 and 9 at 1080x1920. The browser result includes JOIN/EXIT/re-entry timeline receipts, identity, actor, door/sensor, BAR, support and collision traces. Nineteen preview-generated captures were saved under unique filenames. PNG dimensions, byte counts and hashes were checked against the manifest.
- Browser result: experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06f-continuous-viewer-lifecycle-20261121T155326630Z/ncc-06f-continuous-viewer-lifecycle-browser-results.json. Evidence provenance: experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06f-continuous-viewer-lifecycle-20261121T155326630Z/ncc-06f-evidence-provenance.json. Source files served byte-identically to local; source rows, PNGs and preview captures verified.

### Regression and source identity

- Focused: node --test --test-reporter=tap experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs tests/thai-mock-live-test-panel.test.mjs — 26/26 passed. This includes the added same-viewer EXIT → re-JOIN contract regression.
- Full discovered Node suite: node --test --test-reporter=tap — 220/220 passed, 0 failed, 0 skipped. TAP logs and hashes are in the 06F run directory.
- Browser source identity: local-72ca9352ce7226b957a2883a6bf8600a094fe8fed34b795e4a642b7377720ef6 across 19 pinned runtime/test/evidence inputs. Two-viewer probe identity: local-c44425a3568c0d8a6557b743ad04ba40bbe456985ef250eb437c0e20483a7bd9 for its five pinned contract/config inputs. Git HEAD was 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0; no Git write occurred.
- Mission-specific changes: added one regression in tests/thai-mock-live-test-panel.test.mjs; added the read-only contract probe experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06f-two-viewer-contract-probe.mjs; added the browser evidence runner experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06f-viewer-reentry-browser-proof.mjs; generated the source-pinned results, PNGs, preview captures, TAP logs and provenance file in the run directory. This checkpoint section records the outcome. Existing unrelated dirty files were preserved.

**STATUS:** **IMPLEMENTED** — same-viewer re-entry uses the existing actor and gateway without a reset. **TESTED** — both requested viewports, 20-actor lifecycle, 290 physical samples, 26/26 focused and 220/220 full tests. **OWNER-REVIEW: REQUIRED** — evidence is ready; no owner acceptance is claimed. **BLOCKED** — two distinct simultaneous viewers are not safely supported; a second JOIN silently replaces the only viewer identity. 100-actor smoke was not run. **NEXT READY:** stop here; multi-viewer capacity/routing needs a separately authorized contract decision before another experiment.

---

## Latest mission — 06E-COMPLETE-MOCK-VIEWER-JOURNEY-01

**Updated:** 2026-11-21 (Asia/Bangkok)

**RESULT: COMPLETE MOCK VIEWER JOURNEY PASSED AT 20 ACTORS IN BOTH VIEWPORTS AND AS A BOUNDED 100-ACTOR SMOKE; OWNER REVIEW REQUIRED.** The normal preview URL had no `mission` flag. The existing owner panel used `owner-test=06c-join-entrance-reliability-01`, the existing MockEventSource, and the sole WorldDirector.

### Journey and event outcomes

- Each run first clicked the panel Reset and verified the deterministic actor baseline. One viewer (`id:mock:viewer:minoz`, MinoZ; actor slot 0) then completed, in order: JOIN, DANCE, Thai COMMENT `คืนนี้สนุกมาก`, Solo Dance GIFT, BAR, EXIT, and Reset. Each accepted event's dashboard timeline reached `RECEIVED → QUEUED → ACTIVE → COMPLETED` from the actual Director projection.
- JOIN moved the viewer from the entry to supported club floor `(10,16)` and resumed. BAR moved the same actor to `(11,3)`; the Director reported `lastBarResult=completed`, resumed the actor, and released `bar.occupantId` to null. EXIT moved the same identity to outside approach `(17,19)` and completed/resumed. No duplicate viewer actor or capacity loss occurred.
- The Thai COMMENT produced the existing Director speech-bubble/subtitle reaction (`GAMEPLAY REACTION · speech bubble/subtitle`); no new gameplay effect was inferred. GIFT used the existing `mock:solo` contract.
- After EXIT, the outside actor remains linked as the same mock viewer until Reset. Its outside-approach point is within the real door proximity sensor, so the automatic door remains safely `OPEN` while sensor actor `[0]` is present; door reservation and door occupant are null and visual panels match colliders. The mission did not force-close the door or delete the viewer. Reset removed the viewer link and event history and restored actor capacity. On the reset frame the door can be `OPENING` because normal NPC 3 proximity is still active; reservation remains null, consistent with 06D normal startup behavior.

### Browser verification and evidence

- Actual isolated Microsoft Edge browser run, seed `409`, flow `B`, spacing `0.62`, current zone profile, DPR 1. 20 actors passed at `360x640` and `1080x1920`. After both passed, the identical event sequence passed once at 100 actors / `360x640`.
- Across all three journeys, actor count remained exactly 20/100, exactly one viewer was linked after JOIN/EXIT, and final Reset returned 20/100 actors, zero viewers, zero dashboard events, and no BAR or entrance reservation. Sampled world collision, grounding, floor support, viewer support, world clearance, and door-panel clearance violations were zero. Edge console errors/warnings, exceptions, and failed requests were all zero. This is a functional smoke, not a performance benchmark.
- The six event records preserve before/after dashboard summaries, event IDs, actor identity, gateway/Director acceptance, lifecycle timestamps, actual action results, COMMENT reaction classification, actor/door/BAR/sensor traces, and physics samples. Fifteen exact-size screenshots cover before, JOIN motion, BAR motion, post-EXIT, and post-Reset across the two 20-actor viewports and the 100-actor viewport.
- Browser result: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06e-complete-mock-viewer-journey-20261121T142619983Z/ncc-06e-complete-mock-viewer-journey-browser-results.json`. Screenshot PNGs and trace are in the same directory. Source rows served byte-identically to local (`servedHashesMatchLocal=true`).
- Focused tests: `node --test --test-reporter=tap tests/thai-mock-live-test-panel.test.mjs` — **14/14 passed**. Full Node suite: `node --test --test-reporter=tap` — **219/219 passed**. Logs: `ncc-06e-focused-node-tests.tap.txt` and `ncc-06e-full-node-tests.tap.txt` in the evidence run directory.

### Source and changes

- Source identity: `local-750fcc0d9c14aace2fc8d948f542ca0eabbf6b90344928307964802e708c8ae9`; Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. No Git write or deployment occurred.
- Mission-owned code/test paths: `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs`; `tests/thai-mock-live-test-panel.test.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06e-complete-mock-viewer-journey-scenario.mjs`; and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06e-complete-mock-viewer-journey-browser-proof.mjs`. The run directory contains the source-pinned browser results, 15 screenshots, and test logs.
- The panel added tracked BAR and EXIT actions to the existing UI. Lifecycle completion now requires Director-projected BAR completion plus slot release, or completed EXIT traversal and resume. `scene.mjs` supplies current BAR/door state and guarded dispatch for the existing commands. No WorldDirector or event-normalizer behavior changed.

**STATUS:** **IMPLEMENTED** — the current Thai owner panel can exercise and report the full mock journey through existing contracts. **TESTED** — 20-actor journeys at both viewports, 100-actor journey smoke, 14/14 focused and 219/219 full tests, zero sampled physical/runtime violations. **OWNER-REVIEW: REQUIRED** — captures are evidence, not visual approval. **BLOCKED: NONE** for the requested journey. **NEXT READY:** owner review; stop here.

---

## Latest mission — 06D-DEFAULT-JOIN-INTEGRATION-02

**Updated:** 2026-11-21 (Asia/Bangkok)

**RESULT: NORMAL OWNER PREVIEW FIRST JOIN COMPLETES WITH ONE CLICK; OWNER REVIEW REQUIRED.** The successful replay used the normal scene URL with no `mission` query flag and the existing Thai owner panel. Actor 3 remains in the physical crowd and keeps its entry-guest autonomy. No WorldDirector or event contract changed.

### Reproduction and minimal repair

- Before the repair, a fresh normal-preview Reset at seed `409` / 20 actors produced `reservedBy=3`, door `OPENING`, and sensor occupant `[3]`. The actual owner JOIN button returned `REJECTED / NOT SENT`; the Gateway and Director counters did not change. A supported `join` command then reached the Gateway and Director and was genuinely rejected as `entrance occupied`. This confirmed the reported failure in the normal route, not only in the 06D test route.
- Baseline evidence: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-default-join-integration-baseline-20261121T134252794Z/ncc-06d-first-join-browser-results.json`. Source identity `local-9f69e9d7de56a816e1d7ff023989b187fd87db91e38493842ba12782af7dcecd`; URL had no mission flag and used the existing 06C Thai owner panel.
- Root cause: the normal preview set actor 3's autonomy timer to zero and then explicitly called `requestEntrance(3,'in','npc:preview-opening-entry')` at startup. That synthetic entry request acquired the exclusive entrance reservation before an owner could click JOIN. Actor 3 is already registered as the entry guest with an autonomous entrance-clear activity.
- Repair: remove the scripted startup entrance request and retain actor 3's configured spawn, role, autonomy, and immediate activity scheduling. Actor proximity may still trigger the real automatic sensor and put the door in `OPENING` after Reset, but `reservedBy` remains null and the owner JOIN is dispatched. The door panels and static collision remain authoritative. The old 06D-only startup branch was removed, so no hidden mission flag is needed for the game behavior.

### Normal-preview browser acceptance

- Fresh isolated Edge evidence used Microsoft Edge `158.0.4370.33`, seed `409`, flow `B`, target spacing `0.62`, zone profile `current`, DPR `1`. The game URL omitted `mission`; the existing owner panel was exposed with `owner-test=06c-join-entrance-reliability-01`. Source identity `local-ece69921ce041537cac2c97967de7d4568cfc12c6ac6ec8a93f4dfc6271d6f75`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 19 source rows served byte-identically to local (`servedHashesMatchLocal=true`); the current `scene.mjs` hash still matches the run.
- In normal preview, both 20-actor viewports passed: immediate first JOIN after Reset and first JOIN after a 2.5-second idle each completed with exactly one owner-button click. Each event reached `RECEIVED → QUEUED → ACTIVE → COMPLETED`; the viewer retained `id:mock:viewer:minoz`, reached `(10,16)` on `main-club-floor`, and ended supported, world-clear, panel-clear, and resumed. The door closed after the viewer cleared the sensor. At 360x640 sampled door states were `OPENING → OPEN → CLOSING → CLOSED`; at 1080x1920 sampling first observed `OPEN → CLOSING → CLOSED` because the door was already opening from actor 3's proximity before the first sample.
- The actual occupied negative case remains truthful: actor 3 was started through the existing Director entrance-cycle fixture; JOIN reached Gateway and Director and was `REJECTED · entrance occupied`. After actor 3 released its lease, the owner JOIN button retried successfully with the same viewer identity and actor slot (`id:mock:viewer:minoz`, actor `0`). A second Reset followed by one-click JOIN also completed.
- DANCE button, English `dance`, Thai `เต้นหน่อย`, COMMENT, and GIFT completed. `moonwalk` was `UNSUPPORTED / NOT SENT`. Reset returned 20 actors, zero viewers and zero events, with no entrance reservation or active actor-3 entrance action. The door may begin `OPENING` and sensor `[3]` may appear immediately after Reset because actor 3 starts at the configured outside approach; this is a real proximity-triggered state, not a reservation or blocked JOIN.
- One 100-actor normal-preview smoke at 360x640 also completed on one click. All 100 actors remained; the viewer reached supported `(10,16)`; the door closed. Across both 20-actor runs and the 100-actor smoke, sampled world-collision, grounding, and floor-support violations were zero; door visual/collider error was `0 px`; browser console errors, warnings, exceptions, and failed requests were all zero.
- Owner-test comparison: the earlier 06D test-only run also completed after its test setup skipped the scripted entrant and waited for a clear entrance. Its source was `local-9f69e9d7de56a816e1d7ff023989b187fd87db91e38493842ba12782af7dcecd`. The current normal run uses a different, source-pinned revision and succeeds without a `mission` flag or entrance-clear wait. Both report the same Director-owned completion, supported final floor position, and safe close; only the old test run's startup setup differed.
- Fresh screenshots and complete Gateway/Director, actor, door, sensor, support, and collision traces are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-default-join-integration-20261121T135417817Z/`. The browser results JSON records the six exact-size before/during/after PNGs, both viewport scenarios, occupied rejection and retry, action results, final reset, 100-actor smoke, and source hashes. `ncc-06d-default-join-test-provenance.json` pins the test commands and log hashes.

### Regression and changed paths

- Focused: `node --test --test-reporter=tap experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs tests/thai-mock-live-test-panel.test.mjs` — **24/24 passed**, 0 failed. Full discovered Node suite: `node --test --test-reporter=tap` — **218/218 passed**, 0 failed. `node --check` passed for `scene.mjs` and both new browser evidence modules.
- Mission-owned source changes: `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-default-join-scenario.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-default-join-integration-browser-proof.mjs`. Evidence files are under the run directory above; the pre-fix baseline runner and results remain preserved. This checkpoint section was added. Unrelated dirty work was preserved; no Git write, deployment, account change, or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — normal preview startup no longer reserves the only door for a scripted NPC arrival; the existing actor autonomy and automatic door remain active. **TESTED** — normal URL first-click and idle JOIN in both viewports, genuine occupied rejection and same-viewer retry, second Reset/JOIN, existing owner-panel actions, 100-actor smoke, focused 24/24, full 218/218, and zero sampled collision/support violations. **OWNER-REVIEW: REQUIRED** — fresh runtime captures are evidence, not visual acceptance. **BLOCKED: NONE** for this mission. **NEXT READY:** owner review; stop here as requested.

---

## Previous mission — 06D-FIRST-JOIN-EXPERIENCE-01

**Updated:** 2026-11-21 (Asia/Bangkok)

**RESULT: FIRST MOCK JOIN AFTER RESET NOW COMPLETES WITH ONE OWNER ACTION IN THE 06D PREVIEW; OWNER REVIEW REQUIRED.** The repair is isolated to the mission-gated preview startup configuration. The shared WorldDirector, event gateway, door safety, floor support, and the normal preview's opening sequence are unchanged.

### Reproduction and root cause

- Before the 06D change, a clean Reset at 20 actors / seed 409 immediately scheduled NPC actor `3` (`npc:preview-opening-entry`) to enter through the only door. The Director reserved the entrance and actor 3 occupied the proximity sensor. The owner-panel JOIN preflight correctly reported `entrance-occupied` and did not send the event. This was deterministic preview-start contention, not a JOIN lifecycle or door-safety failure.
- Historical reproduction: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-first-join-reliability-20261121T125636046Z/ncc-06c-join-entrance-reliability-browser-results.json`, source `local-f1f254142dc92dbc3565f68c4819c9a84c79e1965976f85c22413d0226937ed0`. It is retained as pre-fix evidence and is not counted as current proof.
- Minimal repair: `scene.mjs` recognizes `mission=06d-first-join-experience-01` and skips only the scripted startup entrance request for NPC 3. The NPC retains its configured ground-floor spawn and autonomous behavior. The existing opening-entry setup remains in the normal preview. No shared Director code or JOIN contract changed.

### Fresh browser verification

- Actual isolated Microsoft Edge replay: `Edg/158.0.4370.33`, seed `409`, flow `B`, target spacing `0.62`, zone profile `current`, DPR `1`. Mission source identity: `local-9f69e9d7de56a816e1d7ff023989b187fd87db91e38493842ba12782af7dcecd`; Git HEAD observed: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The runner pins 19 runtime/test inputs; served bytes matched local source (`servedHashesMatchLocal=true`).
- After explicit Reset, the owner panel made exactly one JOIN click in each of three 20-actor / 360x640 trials. All three reached `RECEIVED → QUEUED → ACTIVE → COMPLETED`. A separate 20-actor / 1080x1920 run also completed on its first click. The viewer retained identity `id:mock:viewer:minoz`, walked to `(10,16)` on `main-club-floor`, and ended supported with world and door-panel clearance. The actual door trace was `CLOSED → OPENING → OPEN → CLOSING → CLOSED`; it opened before crossing and closed after the sensor cleared.
- The occupied-entrance negative case remains truthful: a real NPC entrance reservation led to `REJECTED · entrance occupied`. The same viewer identity and actor slot were retained; after the NPC released its reservation, retry completed. While the rejected viewer occupied the sensor the door stayed safely open; it closed after clearance.
- The 20-actor flow also verified second Reset → one-click JOIN, DANCE button, English `dance`, Thai `เต้นหน่อย`, COMMENT and GIFT completion, unsupported `moonwalk` as `UNSUPPORTED / NOT SENT`, and final Reset to 20 actors, zero viewers, no events, no reservation, no sensor occupants, and a closed door. One conditional 100-actor / 360x640 smoke JOIN completed with 100 actors retained.
- Across the 20- and 100-actor browser runs: zero sampled world-collision, grounding, or floor-support violations; door visual/collider panel edge error `0 px`; zero console errors/warnings, uncaught exceptions, or failed requests. This is a functional smoke test, not a performance claim.
- Fresh actual-dimension screenshots and complete event/actor/door traces are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-first-join-reliability-20261121T131848248Z/`. The 360x640 before/during/after set is `ncc-06d-20-actor-repeat-1-first-join-{before,trial-1-during,after}-360x640.png`; the 1080x1920 set is `ncc-06d-20-actor-1080-first-join-{before,trial-1-during,after}-1080x1920.png`. `ncc-06d-first-join-browser-results.json` contains event lifecycle, door, sensor, position, collision, support, viewport and screenshot hashes. `ncc-06d-test-provenance.json` pins source inputs, browser output, Node version, and regression logs.

### Regression and exact mission changes

- Focused: `node --test --test-reporter=tap experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs tests/thai-mock-live-test-panel.test.mjs` — **24/24 passed**, 0 failed. Full discovered suite: `node --test --test-reporter=tap` — **218/218 passed**, 0 failed. `node --check` passed for the modified scene and both 06D browser runner modules. TAP logs and hashes are in the evidence directory.
- Mission-owned source additions: `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-first-join-browser-proof.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06d-first-join-scenario.mjs`. Mission evidence: the six screenshots listed above, `ncc-06d-first-join-browser-results.json`, focused/full TAP logs, and `ncc-06d-test-provenance.json`. This checkpoint section was added. Other pre-existing dirty work was preserved; no Git write, deployment, account change, or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — the 06D clean owner preview no longer starts with the entrance reserved by its scripted opening NPC. **TESTED** — three 20-actor first-click repeats, both requested viewports, occupied rejection and same-identity retry, owner-panel event coverage, clean second Reset/JOIN, 100-actor smoke, focused 24/24 and full 218/218. **OWNER-REVIEW: REQUIRED** — runtime screenshots and traces are ready; visual/product approval is not claimed. **BLOCKED: NONE** for this bounded mission. **NEXT READY:** owner review; stop here as requested.

---

## Previous mission — 06C-JOIN-ENTRANCE-RELIABILITY-01

**Updated:** 2026-11-21 (Asia/Bangkok)

**RESULT: MOCK VIEWER JOIN NOW COMPLETES THROUGH THE REAL DIRECTOR AND AUTOMATIC DOOR; OWNER REVIEW REQUIRED.** A fresh, source-pinned Edge replay showed both the true occupied rejection and a later successful entrance. The Director, door panels, sensor, world solids, and floor-support checks remain authoritative.

### Diagnosis and bounded repair

- On a clean 20-actor preview reset, startup entrant NPC actor `3` (`npc:preview-opening-entry`) holds the Director's exclusive entrance lease (`reservedBy=3`). Its opening action also places actor `3` in the door sensor. A normal panel JOIN is correctly preflight-rejected as **NOT SENT** while this lease is active. The earlier direct mock command bypassed that UI preflight, reached the gateway and Director, and was correctly rejected with `occupied`; this was not a panel/collider failure or stale actor state.
- A Director defect made retrying that real rejection fail: JOIN created the stable viewer outside, but the existing-viewer branch treated that actor as already inside. JOIN now retries unless the same actor has a completed inward entrance result. Rejection text remains **REJECTED**; gateway acceptance alone never becomes completion.
- The original inside approach `(15,17)` is within the automatic sensor zone. Leaving a viewer there keeps the door open. The scene already registers the walkable entrance-clear target `(10,16)`, used by its existing entry-clear activity. The JOIN request alone opts into that configured target. `requestEntrance` defaults, NPC entrances, and explicit ENTER/EXIT retain their prior inside/outside approach endpoints; focused regressions verify this compatibility. No door collision, safety, or support check is bypassed.
- The owner-panel JOIN button checks the Director reservation and active entrance action before dispatch. Its blocked receipt says **NOT SENT** and does not increment gateway counters. The separate raw mock `join` command was used to verify a genuine Director-side `occupied` rejection. Reset then waited for the startup NPC to release the entrance before the clean JOIN.

### Fresh browser proof

- Re-verified **2026-11-21** against unchanged runtime source. Source identity remains `local-f1f254142dc92dbc3565f68c4819c9a84c79e1965976f85c22413d0226937ed0`; Git HEAD: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 18 runtime/test inputs were rehashed locally and served from identical bytes (`servedHashesMatchLocal=true`). Fresh browser: Microsoft Edge `158.0.4370.33`, isolated profile, seed `409`, DPR `1`.
- At both 360×640 and 1080×1920, the occupied case reached the Director and reported **REJECTED · entrance occupied** with the viewer still supported at `(17,19)`. After reset and entrance release, JOIN followed `RECEIVED → QUEUED → ACTIVE → COMPLETED`, retained identity `id:mock:viewer:minoz`, walked to `(10,16)`, and left the door `CLOSED`, `openFraction=0`, with no reservation or sensor occupant. The trace shows the first movement only after the door reached `OPEN`/`openFraction=1`; the door then entered `CLOSING` after the viewer cleared the sensor and reached `CLOSED`. Visual panel and physical panel edge error were `0 px` in samples.
- Both 20-actor runs had zero world-collision, grounding, and ground-support violations, zero console errors/warnings, zero uncaught exceptions, and zero failed requests. The bounded 100-actor 360×640 JOIN smoke also completed to `(10,16)`, closed safely, retained all 100 actors, and recorded zero collision/grounding/support violations and zero browser diagnostics. This is a JOIN smoke test, not a 100-actor performance benchmark.
- Fresh PNGs (actual dimensions checked) and two motion videos are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06c-join-entrance-reliability-20261121T103845838Z/`. The results JSON records event receipts, per-sample actor positions/action/door/open fraction/sensor IDs, panel geometry, floor support, diagnostics, artifact hashes, and source hashes. Its SHA-256 is `bcb3e475d98d3fa703668f80e64d43a110d5f7bf5dbae055d341456acfabcb81`; browser runner SHA-256 is `b8d565750cb06af480c05c14e051f1c27d3f4c81f678c4425685b82487bb5e87`.
- Viewport capture pairs: `ncc-06c-20-actor-before-{360x640,1080x1920}.png`, `ncc-06c-20-actor-during-crossing-{360x640,1080x1920}.png`, `ncc-06c-20-actor-after-{360x640,1080x1920}.png`; the same directory also contains preflight-rejected and Director-rejected captures at both sizes. Motion recordings: `page-captures/join-motion-360x640.webm` and `page-captures/join-motion-1080x1920.webm`. Unique automatic local door captures are also indexed in the JSON.

### Regression and changed paths

- Focused command: `node --test --test-reporter=tap experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs tests/thai-mock-live-test-panel.test.mjs` — **24/24 passed**, 1.35 seconds. Full discovered Node suite: `node --test --test-reporter=tap` — **218/218 passed**, 0 failed, 14.51 seconds. The focused tests cover Thai/English DANCE, COMMENT, GIFT, and unsupported input; RESET was also exercised in Edge after the rejected JOIN.
- Mission-owned source/test edits: `public/src/world-director.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs`; `tests/thai-mock-live-test-panel.test.mjs`; and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06c-join-entrance-reliability-browser-proof.mjs`.
- Evidence-owned paths: the results JSON and 10 viewport PNGs listed above, two `page-captures/join-motion-*.webm` recordings, 34 uniquely named automatic door-state PNGs under `page-captures/`, `ncc-06c-test-provenance.json`, and the focused/full TAP logs in the same run directory. The test manifest pins Node version, source revision, test commands, outcomes, and log hashes. Earlier failed runner attempts remain preserved as historical diagnostics and are not used as final proof.

**STATUS:** **IMPLEMENTED** — stable viewer retry and truthful JOIN preflight/outcomes, with a JOIN-only foyer-clear target. **TESTED** — focused 24/24, full 218/218, fresh Edge proof at both viewports, plus the bounded 100-actor smoke. **OWNER-REVIEW: REQUIRED** — visual review is pending; no owner acceptance is claimed. **BLOCKED: NONE** for this mission. **NEXT READY:** owner review; stop here as requested.

---

## Latest mission — 06B-OWNER-EVENT-OUTCOME-AND-UX-01

**Updated:** 2026-11-20 (Asia/Bangkok)

**RESULT: DIRECTOR-BACKED EVENT OUTCOMES AND THAI OWNER UX IMPLEMENTED; OWNER REVIEW REQUIRED.** The owner panel now distinguishes gateway admission from actual Director playback and terminal results. It reuses the existing MockEventSource and the one WorldDirector; lifecycle records are event receipts, not a second simulation. The recovered preview outside the explicit owner-test query remains unchanged.

### Event flow and receipts

- Supported owner inputs remain JOIN, DANCE button, English `dance`, Thai `เต้นหน่อย`, ordinary COMMENT, and mock Solo Dance GIFT. `moonwalk` is recorded as **UNSUPPORTED** and is not sent to the gateway or Director.
- Each receipt records state-before, received time, stable viewer identity, event ID/sequence where one exists, gateway and Director acceptance, observed Director action, lifecycle timeline, terminal result, and state-after. `QUEUED` is admission, not completion. DANCE and GIFT complete only after the projected Director effect window ends. COMMENT distinguishes a completed speech-bubble reaction from Director-skipped/log-only behavior. JOIN waits for its actual entrance outcome and actor recovery.
- The browser observed JOIN as **REJECTED** in both runs: gateway and Director receipts were accepted and playback became active, then the Director reported `entrance occupied`. The viewer identity remained `id:mock:viewer:minoz`; this was recorded as a real rejection, not marked complete. Successful entrance traversal is **NOT DEMONSTRATED** in this mission; changing simulation/entrance behavior was outside scope.
- DANCE button, English DANCE, Thai DANCE, COMMENT speech reaction and GIFT show each reached **COMPLETED** in both browser runs. Unsupported `moonwalk` produced **UNSUPPORTED**, `gatewayAcceptance=NOT SENT`, `directorAcceptance=NOT SENT`, and no change to Director event counters. Reset restored 20 actors, 0 viewer actors, and empty panel history.
- The panel has one primary event area, latest action/result, before/after text, readable history, accessible reset, and an optional advanced Director/performance section. Mobile screenshots show the separate panel and the scrollable command/history controls; the game output is not decorated with imitation LIVE UI.

### Source and browser evidence

- Source revision: `local-f2c865a473793d6af485a158e11610e7c5152690b654226f3e114002b30caece`; Git HEAD observed: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The browser runner pinned 14 runtime inputs; served hashes matched the corresponding local files.
- Actual isolated Edge `157.0.4341.60` browser runs used seed 409, 20 physical actors, no balcony guest roles, and DPR 1 at both 360×640 and 1080×1920. Both conditions ended with 20 actors, including one mock viewer before reset. Sampled collision, grounding, ground-support and route-stall counts were all 0. Browser console errors/warnings, uncaught exceptions and failed requests were 0 in both runs.
- Fresh evidence is recorded in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-browser-results.json` (SHA-256 `1e683b3e571f28816cf3b5d980cb4635c68fa411a93d43d4ce281930816f3bf8`). It contains full state timelines, actor/event receipts, reset evidence, diagnostics, 360×640 and 1080×1920 PNG dimensions and per-file SHA-256 values. Runner SHA-256: `230c7accefd98abdb6be18bc45fc63415ac3616f71d974af79d8649d9f727fe9`; focused test SHA-256: `a392bfc7ccf7478cccc31de065f0264419b97534406ce0d3cb8b8d17ef953b77`.
- Four full-scene captures: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-before-360x640.png`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-after-360x640.png`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-before-1080x1920.png`, and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-after-1080x1920.png`. Mobile panel/control and history captures: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-panel-360x640.png` and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-history-360x640.png`. Twelve automatic preview-generated page captures are separately listed and hashed in the results file under `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-page-captures/`.
- Local preview URL: `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/?mission=06b-owner-event-outcome-and-ux-01&physical-actors=20&seed=409&flow=B&target-spacing=0.62&zone-profile=current&owner-test=06b-owner-event-outcome-and-ux-01` (HTTP 200 verified).

### Regression and status

- Focused: `node --test --test-reporter=tap tests/thai-mock-live-test-panel.test.mjs` — **11/11 passed**, including queue-vs-completion, JOIN action completion, COMMENT reaction/log-only, GIFT duration, timeout, and unsupported-undispatched cases.
- Full current discovered Node suite: `node --test --test-reporter=tap` — **216/216 passed**, 0 failed, 14.9 seconds. This is six more discovered cases than the prior 210-test run; it does not restore or claim the older historical test coverage.
- The 05-04 VP9 measurement remains historical context only: frame interval p95 16.8 ms recording OFF vs 33.2 ms VP9 ON; canvas render 9.1 vs 13.7 ms; Director step 1.7 vs 2.1 ms. Encoder versus compositor/browser scheduling is still **NOT ASSESSED**. This mission neither repeated that benchmark nor optimized performance.
- Mission source changes: `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.css`, `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs`, and `tests/thai-mock-live-test-panel.test.mjs`. Evidence changes: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-browser-proof.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-browser-results.json`, the four full-scene PNGs and two mobile panel/history PNGs named above, and the twelve PNGs under `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06b-owner-event-outcome-page-captures/`. This checkpoint section was added; existing unrelated dirty files and earlier 06 evidence were preserved. No Git write, deployment, account connection, or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — lifecycle receipts and simplified Thai owner panel use the existing gateway/Director. **TESTED** — focused 11/11, full suite 216/216, and actual 20-actor browser runs at both sizes; five gameplay actions completed, unsupported was not dispatched, and JOIN's real Director rejection was surfaced. **OWNER-REVIEW: REQUIRED** — screenshots are review evidence; visual/product approval is not claimed. **REVISE / NOT DEMONSTRATED** — successful JOIN traversal was not achieved because the Director reported an occupied entrance. **NOT ASSESSED** — 100-actor browser behavior and any fresh performance measurement. **NEXT READY** — owner review; resolve the entrance condition only through a separately authorized simulation task if successful JOIN traversal is required.

---

## Latest mission — 06-THAI-MOCK-LIVE-TEST-LAB-01

**Updated:** 2026-11-20 (Asia/Bangkok)

**RESULT: LOCAL THAI/ENGLISH MOCK EVENT TEST PANEL IMPLEMENTED AND BROWSER-VERIFIED. OWNER REVIEW REQUIRED.** The panel is a query-gated owner tool and uses the existing MockEventSource and single WorldDirector. No real LIVE connection, external viewer data, paid gift, performance optimization, or gameplay system was added.

### Source and event flow

- Browser source identity: `local-e632da8615e954763dfeb852f7a6c5197437f22fd86934e3bc92ab33872c0042`; Git HEAD observed by the runner: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The evidence JSON pins 13 runtime inputs by SHA-256 and records `servedHashesMatchLocal: true`.
- Event flow: owner panel → existing mock event gateway → existing `WorldDirector.ingest` → existing actor/event projection → owner panel reads `director.project()`. No shadow actor state is kept by the panel.
- Controls use existing contracts: JOIN sends `JOIN`; DANCE button and exact text `dance` / `เต้นหน่อย` send the existing `DANCE` chat command; ordinary COMMENT stays chat; GIFT sends the existing mock `solo` gift. `moonwalk` displays `NOT SUPPORTED` locally and is not dispatched. Reset reloads the same deterministic preview URL to reconstruct the 20-NPC baseline, clearing the viewer and event history.
- Panel appears only with `owner-test=06-thai-mock-live-test-lab-01`; default preview output is unchanged. It uses a separate owner panel and contains no imitation TikTok LIVE interface.
- Working local preview: `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/?mission=06-thai-mock-live-test-lab-01&physical-actors=20&seed=409&flow=B&target-spacing=0.62&zone-profile=current&owner-test=06-thai-mock-live-test-lab-01`.

### Verification and evidence

- Focused tests: `node --test --test-reporter=tap tests/thai-mock-live-test-panel.test.mjs` — **5/5 passed**.
- Full existing Node suite: `node --test --test-reporter=tap` — **210/210 passed**, 0 failed, 14.4 seconds. This is the current discovered suite, not a claim that historical test coverage has been restored.
- Actual isolated Edge browser runs used seed 409, 20 physical actors (19 NPCs plus one mock viewer after JOIN), no balcony guest roles, and DPR 1. Both 360×640 and 1080×1920 browser viewports accepted JOIN, DANCE, English `dance`, Thai `เต้นหน่อย`, ordinary COMMENT, and mock Solo Dance GIFT. Unsupported `moonwalk` did not change Director event counters or state. Viewer identity remained `id:mock:viewer:minoz`; reset returned actor count to 20, viewer count to 0, and event history to empty.
- Runtime diagnostics in both viewports: 0 console errors, 0 warnings, 0 exceptions, 0 failed requests. Sampled collision, grounding, ground-support, and route-stall counts were all 0 during the interaction replay. This short test is not a 100-actor or performance benchmark.
- Fresh screenshots (actual PNG dimensions are recorded in results): `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-before-360x640.png`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-after-360x640.png`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-panel-360x640.png`, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-before-1080x1920.png`, and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-after-1080x1920.png`. Browser results, per-file hashes, event receipts, reset state, diagnostics, and the 12 preview-generated door-state captures are recorded in `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-browser-results.json` and `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-page-captures/`.
- 05-04 finding rechecked against its current checkpoint record: recording-path-associated frame p95 was 16.8 ms OFF versus 33.2 ms VP9 ON; canvas render p95 9.1 vs 13.7 ms; Director step p95 1.7 vs 2.1 ms. Encoder versus compositor/browser scheduling remains **NOT ASSESSED**. This mission did not rerun that benchmark or optimize performance.

### Changed paths and status

- `experiments/standing-club-100-physics-entrance-04/preview/index.html`
- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.css`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-browser-proof.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06-thai-mock-live-test-lab-browser-results.json`
- Five browser screenshots listed above, 12 automatic preview captures in the evidence subdirectory, `tests/thai-mock-live-test-panel.test.mjs`, and this checkpoint section.

**STATUS:** **IMPLEMENTED** — owner panel and supported mock event mappings. **TESTED** — 5 focused tests, full current suite 210/210, plus real browser replays at both requested viewports with reset verification. **OWNER-REVIEW: REQUIRED** — screenshots are evidence for review; visual/product acceptance is not claimed. **BLOCKED / NOT ASSESSED** — no 100-actor browser interaction was run; 05-04's internal encoder/compositor/scheduling split remains unresolved. **NEXT READY** — owner reviews the panel and captures before any separate mission.

---

## Latest mission — 05-04-CAPTURE-PATH-DIAGNOSIS

**Updated:** 2026-11-20 (Asia/Bangkok)

**RESULT: RECORDING-PATH-ASSOCIATED FRAME REGRESSION OBSERVED; VP9 ENCODER VS. BROWSER/COMPOSITOR CONTRIBUTION NOT ISOLATED.** This is one accepted, matched 60-second OFF/ON pair at 100 physical actors. It is diagnostic evidence only; no runtime, gameplay, presentation, WorldDirector, or event-contract code was changed.

### Source and pair provenance

- Git HEAD remained `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`; unrelated dirty work was preserved.
- The current 10-file runtime pin is `local-5b2ae22ebc1ec661eeebe2efe4e8c906bc540244725df49c991b02a3b91a899d`. The pair's 56 hashed local inputs share `local-a97bc791ed77e8235c4187763746c38d57fbdd5afe46c739e39eca9904406b59`; every hash was rechecked against the current local file.
- The 05-03 correction was verified before capture: canonical browser source `local-d26f0b2b40b97554122d6c213d39830247a10963e0af7bd9c388fbbc718e0148`; canonical capacity source `local-c50e612bffe28455b355752cb6e0b2a4a3819fbe34a3dc905a41873996cb5073`; static balcony policy false. Stale 04D capacity evidence was not used.
- A/B IDs: `100-1080x1920-uncaptured-60000ms-mwohwxba-k18aax` and `100-1080x1920-captured-60000ms-mwoifikg-1mzrtu`. They ran sequentially in separate temporary Edge profiles, Edge `157.0.4341.60`, with the same seed `409`, flow B, current zone profile, spacing `0.62`, static balconies, 99 NPCs plus one mock viewer, 1080×1920 CSS/backing viewport, DPR 1, Wide Club, beat clock/spotlights/beat neon enabled, low-flash enabled, no camera transition, and 60 simulated seconds.
- The initial comparator counted CDP's `blob:http://127.0.0.1:8793/<uuid>` WebM URL as a missing local path. The 56 hashed source inputs and their revision are identical across conditions. The runner now ignores `blob:` URLs as files and compares the hashed source inputs. The raw request difference remains preserved in the results as a non-file capture artifact.
- The motion trace's embedded application `sourceIdentity` is historical (`local-d4ad27625cc2f97803504d8774d579a7750b619e80c65d95b79668b618cddfe2`, generated 2026-11-17) and 12 embedded file hashes differ from the current tree. The trace is externally bound to this run by the fresh 56-file hash set and browser condition receipt; its embedded identity is not represented as fresh.

### Matched browser measurements

Milliseconds, p50 / p95 / p99. Counts are samples in the 60-second measurement window.

| Measurement | Recording OFF | VP9 recording ON | ON − OFF, p95 |
|---|---:|---:|---:|
| Frame interval | 16.7 / 16.8 / 16.9 (n=3592) | 16.7 / 33.2 / 49.5 (n=3346) | +16.4 |
| Canvas render | 6.0 / 9.1 / 11.5 (n=3592) | 6.7 / 13.7 / 19.8 (n=3346) | +4.6 |
| Whole frame work | 11.2 / 18.8 / 24.0 (n=3592) | 12.3 / 26.1 / 39.0 (n=3346) | +7.3 |
| Browser scheduling gap | 5.5 / 10.7 / 11.5 (n=3592) | 4.7 / 11.3 / 19.6 (n=3346) | +0.6 |
| WorldDirector step | 0.4 / 1.7 / 2.7 (n=1800) | 0.5 / 2.1 / 3.6 (n=1799) | +0.4 |

The recorded condition had 9 main-thread long tasks totaling 715 ms (maximum 126 ms) and 11 long-animation frames totaling 824.6 ms (maximum 124.6 ms); OFF had none. Director cost remained small relative to frame intervals. Capture ON also raised measured canvas-render p95 by 4.6 ms, so render/compositor contention may contribute. These measurements associate the regression with the recording path, but cannot split VP9 encoder work from browser/compositor scheduling. MediaRecorder exposes no encoder CPU-time metric. **Primary classification: B — recording-path-associated. Internal B/C attribution: NOT ASSESSED.**

Simulation advanced 60.000 s in 60.011 s OFF (0.9998×) and 59.967 s in 60.013 s ON (0.9992×). Both conditions retained 100/100 visible actors, no balcony guest roles, and zero collision, grounding, ground-support, or route-stall violations. At the app timing boundary, 83 actors changed world position by at least 0.1 units OFF and 82 ON. Console API errors, warnings, and exceptions were zero. Both runs saw the same favicon 404; the captured run also logged that 404. The blob-path “missing file” record was the runner's URL classification error, not a failed runtime asset request.

OFF heap p50/peak was 47,799,831 / 76,376,447 bytes; ON was 42,415,809 / 67,036,133 bytes. Sprite-cache estimated canvas memory was 70.24 / 74.04 MiB respectively, with zero evictions in both. These are JS-heap and cache estimates, not total browser or GPU memory.

### Recording and trace limits

- Saved VP9: `preview/evidence/ncc-05-04-capture-path-diagnosis-vp9-1080x1920.webm`, 21,874,119 bytes, SHA-256 `e57f9ca8559c7291875d61c57a5bec4a53f1872f77bbf374e763ac9a60d7dafa`; browser metadata verified 1080×1920. Requested track rate was 30 fps. MediaRecorder active time was 59,459.6 ms; 220 data chunks totaled the WebM size. Chunk-event interval p50/p95/p99 was 267.9/312.5/329.9 ms (maximum 375.3 ms). Decoded video duration metadata was unavailable, so exact video-to-trace frame synchronization is **NOT ASSESSED**.
- Aligned app motion trace: `preview/evidence/ncc-05-04-capture-path-diagnosis-vp9-motion-trace.json.gz`, 7,385,273 bytes, SHA-256 `f90d37b62025b13fca0b252fa4872e35b3e2c88e184b90d88c5c5f1353d4235b`. It contains 600/600 expected motion samples over 59.967 simulated seconds, 100 unique actor IDs, seed 409 and 1080×1920; this alignment is to the app measurement window, not a claim of decoded-frame synchronization.
- Three captured runs that ended with CDP closure before a complete receipt, plus one preflight failure, remain preserved as incomplete and are not counted as the accepted pair. The final accepted VP9 and trace were produced by the recovery path.

### Root-cause assessment and next action

Recording ON is the only changed treatment in the accepted pair. Frame p95/p99 increased 16.4/32.6 ms; render p95/p99 increased 4.6/8.3 ms; Director p95/p99 increased only 0.4/0.9 ms. Together with capture-only long tasks, this supports a recording-path bottleneck rather than a Director bottleneck. A single pair does not establish whether encoder, compositor, or scheduling dominates. No production correction is proven. If a later diagnostic is authorized, the smallest useful follow-up is a matched recording-only test at 24 fps against the current 30 fps track, leaving runtime and Director untouched; treat it as a hypothesis test, not an accepted fix.

### Changed paths and status

No production runtime file changed. Mission files are `CHECKPOINT.md` and:

- `preview/evidence/ncc-05-04-capture-path-diagnosis-runner.mjs` — diagnostics only; `node --check` passed. The corrected runner hash is `cf1bc035af1f4b27b978994b5d889bc53268ba2ffe65105a3317e8850b959cd8`.
- `preview/evidence/ncc-05-04-capture-path-diagnosis-ab-results.json`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-vp9-1080x1920.webm`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-vp9-motion-trace.json.gz`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-preflight-failure.json`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-attempt1-incomplete-{results.json,receipt.json,vp9.webm}`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-attempt2-incomplete-{results.json,receipt.json,vp9.webm}`
- `preview/evidence/ncc-05-04-capture-path-diagnosis-attempt3-incomplete-{results.json,receipt.json,vp9.webm}`

No gameplay test suite was run because no runtime code changed and this mission requested a controlled browser diagnostic. No Git operation, deployment, account connection, or LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — source-pinned diagnostics, retained VP9 and trace, and corrected blob-URL handling in the diagnostic runner. **TESTED** — one matched 60-second pair validated; runner syntax check passed. **OWNER-REVIEW: REQUIRED** — review the actual VP9 evidence; no visual/product approval claimed. **BLOCKED / NOT ASSESSED** — direct encoder CPU time and decoded video duration are unavailable; internal encoder/compositor/scheduler attribution and exact video-to-trace frame sync remain open. **NEXT READY** — review the diagnosis; only then consider a separately authorized capture-rate experiment.

---

## Latest mission — 05-03-EVIDENCE-FRESHNESS-REPAIR

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: CAPACITY PROVENANCE CORRECTED; BROWSER PERFORMANCE EVIDENCE VERIFIED AGAINST CURRENT RUNTIME SOURCE.** The previous capacity artifacts named for 05-03 were not valid evidence of the owner preview's static-balcony configuration. They are preserved unchanged as historical artifacts. No gameplay, presentation, WorldDirector, or renderer code changed.

### Provenance correction

The capacity runner in `preview/capacity-g3.test.mjs` hard-coded mission `04D-ACTOR-PASSTHROUGH-STATIC-SOLIDS-03`, read the 2026-11-16 `actor-passthrough-source-identity.json`, and called `createPhysicsStandingClubConfig` with its default `balconyGuestsEnabled: true`. The owner preview passes `BALCONY_GUESTS_ENABLED=false`. Thus both `ncc-05-03-isolated-capacity-results.json` and `ncc-05-03-full-suite-capacity-results.json` recorded eight balcony guests and the stale `local-1aacba...` identity; the latter file was written during the prior 05-03 run but still used the wrong configuration and provenance. Their associated 100-actor traces have the same limitation. These files were **not relabeled or overwritten**.

`capacity-g3.test.mjs` is now a diagnostic runner that can use the preview's existing balcony flag, records an explicit per-run policy audit, and computes its source identity from hashes of the exact inputs rather than the old 04D identity file. This is test/evidence plumbing only. The verification command set `NCC_FLOW_BALCONY_GUESTS_ENABLED=false` and `NCC_FLOW_MISSION=05-03-EVIDENCE-FRESHNESS-REPAIR`.

### Fresh current-source capacity result

The fresh report and trace are `preview/evidence/ncc-05-03-current-source-capacity-results.json` and `ncc-05-03-current-source-capacity-100-trace.json`. The report records seeds, 30/60-second simulation durations, 0.1-second Director steps, the static-balcony option, the full source identity, and per-result mission/revision/source-count/input provenance. Source revision: `local-c50e612bffe28455b355752cb6e0b2a4a3819fbe34a3dc905a41873996cb5073`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; branch `codex/full-project-recovery-and-github-sync-01`; 14 input files hash-verified against the local tree.

| Actors | Seed | Replay | Active actors | Moved | Meaningful NPC walks | NPCs seen dancing | Director p50/p95/p99 (ms) | World collision / grounding | Movement blocks / route failures |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 261 | 30 s | 5 | 2 | 1 | 2 | 0.024 / 0.132 / 0.565 | 0 / 0 / 0 | 0 / 0 |
| 20 | 288 | 30 s | 20 | 17 | 12 | 9 | 0.080 / 0.512 / 1.853 | 0 / 0 / 0 | 0 / 0 |
| 50 | 336 | 30 s | 50 | 47 | 35 | 42 | 0.158 / 1.131 / 1.683 | 0 / 0 / 0 | 0 / 0 |
| 100 | 409 | 60 s | 100 | 97 | 95 | 93 | 0.267 / 1.830 / 2.363 | 0 / 0 / 0 | 0 / 0 |

The physical-invariant column is collision / grounding / ground-support; the final column is movement blocks / route failures.

At 100 actors the configuration is 99 NPCs plus one mock viewer. It contains zero `balcony-guest` roles and zero balcony-zone assignments. Former slots 5–12 retain normal activities and start on `main-club-floor` at: 5 `(6, 6.5)`, 6 `(7.5, 6.5)`, 7 `(8.5, 6)`, 8 `(5, 7)`, 9 `(6.5, 5.5)`, 10 `(9, 4.5)`, 11 `(5.5, 5.5)`, 12 `(8, 5)`. The full per-capacity role/position audit is in the report. Collision, grounding, movement-block and route-failure counts are zero for all four capacity cases.

Focused command: capacity, static-balcony, and club-role regressions — **11/11 passed**. The 205/205 full-repository result in the prior 05-03 section was not rerun for this evidence correction and is not reasserted as a fresh result. Three intermediate diagnostic attempts are preserved as `ncc-05-03-current-source-capacity-attempt1-*`, `attempt2-*`, and `attempt3-*`; the canonical current report is the `current-source-capacity-*` set above.

### Browser performance evidence freshness

The existing 11 conditions in `ncc-05-03-fresh-process-results.json` were **VERIFIED** against all current local runtime hashes: the preview source, scene/configuration modules, Director, physics, bar layout, manifests, architecture asset, and capture server all match. All conditions share one source set and current HEAD. A separate browser provenance receipt is `ncc-05-03-browser-provenance-audit.json`, with computed source revision `local-d26f0b2b40b97554122d6c213d39830247a10963e0af7bd9c388fbbc718e0148`.

Each browser condition's telemetry shows 20/20 or 100/100 visible actors, zero `balcony-guest` roles, zero collision/grounding/support violations, and zero route failures. The 100-actor role count is 99 NPCs and one mock viewer; 100-actor collision/support and zero-balcony-role results are recorded for both viewports and capture modes. The browser performance records therefore remain valid for their measured current renderer/source; they were preserved without rerunning the browser because this repair changed only test/evidence plumbing. The earlier caveat still applies: the VP9 captured-mode timing was recorded but its WebM output was discarded by the harness.

### Evidence classifications and remaining status

- **VERIFIED:** new deterministic result is source-pinned; all source hashes match local files; static policy is disabled for the capacity cases; former slots 5–12 have valid main-floor support; the 100-actor case retains all 100 actors and has zero recorded physical violations.
- **VERIFIED:** all 11 browser performance conditions use the current runtime source hashes and show zero balcony roles; existing browser performance metrics are retained as valid for that source.
- **REPORTED / HISTORICAL ONLY:** the two old capacity result JSON files and their traces retain their original 04D label/identity and eight balcony roles. The `ncc-05-03-pre-isolation-contaminated-results.json` and `ncc-05-03-sequential-process-order-effects.json` remain diagnostic-only, not baseline results.
- **NOT ASSESSED:** a fresh browser recording/video; the browser metrics are source-verified, but this repair did not recapture motion. The full 205-test suite after diagnostic-runner edits; historical 04F-05 coverage equivalence remains open.

**CHANGED PATHS:** `CHECKPOINT.md`; `experiments/standing-club-100-physics-entrance-04/preview/capacity-g3.test.mjs` (diagnostic/evidence writer only); and these evidence paths:

- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-100-trace.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity.tap.txt`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-browser-provenance-audit.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt1-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt1-100-trace.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt1.tap.txt`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt2-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt2-100-trace.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt2.tap.txt`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt3-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt3-100-trace.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-attempt3.tap.txt`

The old 05-03 capacity files were left unchanged. No gameplay/presentation source changed; no Git stage/commit/push/PR/merge, deployment or LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — corrected source-pinned capacity evidence and browser provenance audit. **TESTED** — 11/11 focused capacity/static-policy/role tests. **OWNER-REVIEW: REQUIRED / PENDING** — performance evidence is ready for review; no visual approval claimed. **BLOCKED** — static balcony architecture remains visible and unresolved because it is baked into the flattened image; visual acceptance and release readiness are not PASS. **NEXT READY** — review the corrected results; do not optimize from the previous mislabeled capacity files.

---

## Historical 05-03 — ISOLATED-PERFORMANCE-VERIFICATION (CAPACITY RECEIPT SUPERSEDED)

**EVIDENCE CORRECTION:** The capacity and Director trace artifacts listed below used the old 04D mission label, stale Nov 16 source identity, and eight balcony roles. They are retained for history only. Use the source-pinned `05-03-EVIDENCE-FRESHNESS-REPAIR` report above. The browser performance records in that section were separately source-verified and remain valid.

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: PERFORMANCE BASELINE RECORDED; VISUAL ACCEPTANCE AND RELEASE READINESS ARE NOT PASS.** The owner decision remains that balcony removal is blocked by the flattened architecture image. All six visible balcony tiers remain an unresolved visual defect. This mission made no architecture, renderer, WorldDirector, game-rule, lighting, camera, customer-art, or DJ-art changes.

### Isolation and reproducibility

- Reused the existing owner preview at `127.0.0.1:8793`; source and locally served files matched by SHA-256. The unrelated design mockup server at `8799` was left running. Ports `8789` and `9334` were not listening at final inspection.
- Browser measurements used a separate, uniquely named temporary Edge profile for each condition. Each 05-03 profile was closed after its sample; no 05-03 browser process remained. No unrelated Edge process or user tab was terminated. Earlier 05-01 capture activity on the stale `8789` page was identified as a source of contaminated historical measurements; it was not reused.
- Matched browser conditions used seed `409`, flow B, current zone profile, target spacing `0.62`, DPR 1, 11-second warmup, a mock JOIN, then a 30-second measurement. The UI supports browser actor counts 20 and 100; browser runs at 5 and 50 are **NOT ASSESSED**. The existing deterministic Director capacity suite covers 5/20/50/100. A supplemental 60-second 20-actor 360×640 uncaptured smoke run is retained in the JSON but excluded from the matched matrix.
- Viewports were CSS 360×640 and 1080×1920. The scene canvas backing remains 1080×1920; the production recorder produced 360×640 output for the 360 viewport and 1080×1920 for the 1080 viewport. Captured rows invoked the preview’s actual VP9 `MediaRecorder` path. To avoid overwriting existing evidence and prevent the known screenshot POST retry loop, the harness intercepted screenshot blob/upload outputs; **no WebM was retained**. Thus these are captured-mode timing measurements, not deliverable motion-video evidence.
- The harness recorded per-sample frame/render/Director timing, rAF gaps, actor counts/activity, heap/cache, collision/support diagnostics, console messages, exceptions and failed requests. Every matched sample had 20/20 or 100/100 visible actors, zero world-collision/grounding/support violations, zero stuck actors and zero route failures, with zero browser errors/warnings/exceptions/failed requests. Simulation advanced at approximately 1× wall time.

### Browser measurements

Times are milliseconds; each triple is p50/p95/p99. `rAF >50/>100` counts are per 30-second sample.

| Actors / CSS viewport | Mode | Frame interval | Render | Director step | rAF gaps >50/>100 ms |
|---|---|---:|---:|---:|---:|
| 20 / 360×640 | Uncaptured | 16.7 / 16.8 / 16.9 | 2.3 / 3.8 / 5.1 | 0.2 / 0.4 / 1.4 | 0 / 0 |
| 20 / 360×640 | Captured | 16.7 / 16.8 / 17.0 | 2.7 / 5.2 / 6.4 | 0.2 / 0.5 / 1.4 | 0 / 0 |
| 20 / 1080×1920 | Uncaptured | 16.7 / 16.8 / 16.9 | 2.7 / 4.5 / 5.4 | 0.2 / 0.5 / 1.3 | 0 / 0 |
| 20 / 1080×1920 | Captured | 16.7 / 17.0 / 32.7 | 3.6 / 8.1 / 12.8 | 0.3 / 1.0 / 3.2 | 1 / 0 |
| 100 / 360×640 | Uncaptured | 16.7 / 33.4 / 50.0 | 8.4 / 17.2 / 22.0 | 0.5 / 2.1 / 4.6 | 15 / 0 |
| 100 / 360×640 | Captured | 16.7 / 33.2 / 42.1 | 7.4 / 14.0 / 17.5 | 0.5 / 2.0 / 3.2 | 8 / 0 |
| 100 / 1080×1920 | Uncaptured | 16.7 / 16.9 / 33.4 | 7.2 / 13.3 / 16.5 | 0.5 / 1.9 / 3.8 | 4 / 1 |
| 100 / 1080×1920 | Captured | 16.7 / 33.4 / 50.0 | 8.6 / 17.0 / 20.8 | 0.6 / 2.3 / 5.2 | 11 / 0 |
| 100 / 1080×1920 | Uncaptured repeat 2 | 16.7 / 16.8 / 33.3 | 7.0 / 12.2 / 15.4 | 0.5 / 2.0 / 3.8 | 1 / 0 |
| 100 / 1080×1920 | Captured repeat 2 | 16.7 / 33.4 / 49.9 | 8.8 / 17.4 / 21.8 | 0.6 / 2.3 / 3.7 | 6 / 0 |

No matched sample had an rAF gap above 250 ms. Frame interval p95 at 100 actors was about 33 ms in both 360×640 modes, while the 1080×1920 uncaptured repeats were 16.8–16.9 ms and captured repeats were 33.4 ms. Treat viewport scheduling as variable; do not infer a universal resolution-only effect from these headless runs.

At 20 actors, each 30-second browser sample recorded 17 actors moved, 15 ordinary NPC walkers, 13 dancers and 0 route failures. At 100 actors, each sample recorded 97 actors moved, 85 ordinary NPC walkers, 90–91 dancers and 0 route failures. The 100-actor sprite cache used 1,410–1,465 of 1,800 entries and recorded zero evictions. JavaScript heap peak was 45.7–62.7 MiB at 100 actors and 21.8–23.4 MiB at 20 actors; this is `performance.memory` heap, not total browser/GPU memory. Estimated cache canvas memory at 100 actors was 68.78–71.47 MiB.

### Deterministic capacity and regression results

`capacity-g3.test.mjs` passed **5/5** cases. Its reproducible replay results were:

| Actors | Seed | Measured replay | Moved actors | Meaningful NPC walks | NPCs seen dancing | Director advance p50/p95/p99 (ms) | Collision / grounding violations |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 261 | 30 s | 2 | 1 | 2 | 0.039 / 0.302 / 0.903 | 0 / 0 |
| 20 | 288 | 30 s | 15 | 10 | 8 | 0.087 / 0.453 / 0.965 | 0 / 0 |
| 50 | 336 | 30 s | 43 | 34 | 37 | 0.158 / 0.976 / 2.041 | 0 / 0 |
| 100 | 409 | 60 s | 89 | 87 | 88 | 0.351 / 2.395 / 5.442 | 0 / 0 |

The existing deterministic cases also reported zero movement blocks and route failures. Full repository suite: `node --test --test-reporter=tap` — **205/205 passed**, 0 failed/skipped, 28.3 s. Focused static balcony/club-role regressions — **6/6 passed**. These results do not establish equivalence to the historical 04F-05 suite: 04F-07 found 82 matching titles and 103 historical titles absent from that discovery. Historical coverage equivalence remains **NOT ASSESSED**.

### Bottleneck assessment

**Confirmed measurement:** rendering is the dominant sampled cost at 100 actors. Render p95 was 12.2–17.4 ms across matched 100-actor samples, versus 3.8–8.1 ms at 20 actors. Director p95 stayed 1.9–2.3 ms in the repeated 100-actor 1080 comparison. The two 1080 capture repeats reproduced a frame p95 of 33.4 ms and render p95 of 17.0–17.4 ms, compared with uncaptured frame p95 of 16.8–16.9 ms and render p95 of 12.2–13.3 ms. This supports a renderer/capture-path scheduling cost; the current measurements do not isolate a specific draw subpass or CPU/GPU component. Cache eviction is not a confirmed cause (zero evictions).

**NEXT READY:** if a code repair is separately authorized, profile per-layer/per-actor render work under the same 100-actor 1080 captured/uncaptured pair, then target the measured dominant render subpass. Do not change WorldDirector based on these results. No 60 FPS claim is made.

### Historical evidence, source identity and artifacts

05-01’s saved browser measurements are contaminated by stale preview/capture activity and are not a valid A/B baseline. 05-02 evidence addressed the static balcony blocker and was not an isolated performance benchmark. No improvement claim is made against either historical set.

Source: HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`; working tree was already dirty. Served and local sample source hashes matched. Key identities: preview `index.html` `64ea58ccb43022ec6819c104794c155bce2f683de8d6da6a9a4e5bfe398dd661`; `scene.mjs` `e055d8c063bef8bacf1bdd74844e2b27aa98a26e9994ca74e614a129872a34cc`; `world-director.mjs` `63f6ee3c55898f372971624e87e4e700799ea49e0af3d383b30477482d35a1c6`; `world-physics.mjs` `3a67552f5d84afd43aae6b324ca34eecaea7d8007d38ebe1ca210357db5e222f`; architecture raster `fb4773a43d7ad1ca89b775509e224858f52ed81458697de2647e3226b07195cc`.

Mission evidence is under `experiments/standing-club-100-physics-entrance-04/preview/evidence/`: `ncc-05-03-fresh-process-results.json` (matched browser samples and 60-second smoke), `ncc-05-03-isolated-capacity-results.json`, `ncc-05-03-isolated-capacity-100-trace.json`, `ncc-05-03-full-suite-capacity-results.json`, `ncc-05-03-full-suite-capacity-100-trace.json`, `ncc-05-03-node-full-suite.tap.txt`, `ncc-05-03-focused-regressions.tap.txt`, `ncc-05-03-pre-isolation-contaminated-results.json`, `ncc-05-03-sequential-process-order-effects.json`, `ncc-05-03-network-error-diagnostic.json`, and the two `ncc-05-03-*-runner.mjs` evidence harnesses. The initial contaminated sample and order-effect diagnostic were retained and excluded from the baseline.

**CHANGED PATHS FOR THIS MISSION:** `CHECKPOINT.md` and the listed 05-03 evidence artifacts only. No production/runtime source was edited. No Git stage/commit/push/PR/merge, deployment or LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — isolated performance evidence and checkpoint recorded. **TESTED** — capacity 5/5, focused 6/6 and repository 205/205. **OWNER-REVIEW: REQUIRED / PENDING** — no visual approval claimed. **BLOCKED** — six balcony tiers remain visible because they are baked into the flattened architecture plate; visual acceptance and release readiness are not PASS. **NEXT READY** — owner reviews the performance baseline; any render optimization requires a separately authorized, subpass-profiled repair.

---

## Latest mission — 05-REMOVE-REJECTED-BALCONIES-02

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: BLOCKED — THE REJECTED TIERS ARE BAKED INTO THE ONLY RUNTIME ARCHITECTURE PLATE.** No balcony structures were removed or masked. Clean removal from the current raster would erase or repaint shared wall, window, trim, and lighting pixels; replacement artwork or patching is explicitly outside this mission. The safe owner preview remains unchanged.

**RUNTIME COMPONENT AUDIT:** In the owner preview URL used by 05-01, `BALCONY_GUESTS_ENABLED` is false. The normal `buildStaticBaseLayer()` path draws the floor, then the architecture image, then vegetation; it does not draw balcony deck or foreground-rail overlays. `drawDepthComposition()` receives no balcony render surfaces, and the former balcony actor slots are ground-floor roles. The 05-01 browser evidence reports 100/100 physical actors (99 NPCs plus one mock viewer), zero Director balcony actors, and the six visible static tiers. On a direct fresh open for this assessment, before mock JOIN, the live status was 99 NPCs / 100 capacity and zero viewers; this is the configured pre-JOIN state, not actor loss. Historical balcony-proof compositions remain gated behind their explicit old mission query parameters; they are not active in the owner preview. No runtime source file was changed in this mission.

**BAKED GEOMETRY / SOURCE LIMITATION:** `experiments/full-environment-asset-rebuild-01/asset-manifest.json` defines `architecture-layer.png` as the connected DJ stage and balcony wings and explicitly says the balcony rails are not independently split and the asset is flattened raster artwork. The 941×1670 RGBA image (SHA-256 `fb4773a43d7ad1ca89b775509e224858f52ed81458697de2647e3226b07195cc`) visibly contains all six wing tiers: their railings, ledges/fascia, wall, windows, illumination, and trim are fused. `scene.mjs` loads this manifest asset and draws it as one image. `empty-source.png` is a generated flattened source, not the runtime layer or a clean balcony-free backplate (941×1672; SHA-256 `570457b1e9f674f0e3210f3501f1fcd483b41a4939ac95b200c98274517ecf2a`). The approved master is also fused and includes scene elements and people (941×1672; SHA-256 `a27e4a765da97f78a65866d6d59aee4e6c064b9327a3034ebc1e7285e4e7c608`), so compositing/cropping it is not a safe removal method. The current architecture plate itself is the only active source for these structures.

**VISUAL EVIDENCE:** The last actual browser captures were produced for 05-01 and match the current preview source and image hashes; they show the remaining tiers and no balcony actor sprites. They were inspected again for this blocked assessment, not recaptured as a new gameplay run. Full-frame evidence: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-during-360x640.png` (360×640) and `...-100-during-1080x1920.png` (1080×1920). Derived close-up crops from the latter are `ncc-05-remove-rejected-balconies-02-left-wing-evidence-crop.png` and `ncc-05-remove-rejected-balconies-02-right-wing-evidence-crop.png` (each 360×720). These crops are evidence only; they are not replacement artwork or new runtime captures. All six tiers remain visibly present in both wings.

**TESTED:** Re-ran `node --test --test-reporter=tap experiments/standing-club-100-physics-entrance-04/preview/static-balcony-baseline.test.mjs experiments/standing-club-100-physics-entrance-04/preview/club-space-roles.test.mjs`: **6/6 passed**. Coverage verifies former balcony slots return to supported floor roles and capacity configurations; it does not prove balcony-pixel removal. Existing prior 05-01 repository result was 205/205, but was not rerun for this no-code-change blocker.

**SOURCE IDENTITY:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`; the working tree remains dirty and unrelated edits were preserved. Current `preview/scene.mjs` SHA-256 `e055d8c063bef8bacf1bdd74844e2b27aa98a26e9994ca74e614a129872a34cc`; `preview/physics-config.mjs` SHA-256 `c274f545dc8a29b1564f6024053c67420b931b4f77562727cbacb9cd380d1304`. No source asset, renderer, WorldDirector, or physics configuration was edited. No Git write, deployment, or LIVE connection occurred.

**CHANGED PATHS:** `CHECKPOINT.md`; two derived evidence crops under `experiments/standing-club-100-physics-entrance-04/preview/evidence/` listed above. No runtime files changed.

**STATUS:** **IMPLEMENTED** — evidence-only left/right wing crops; the requested structure removal is not implemented. **TESTED** — focused regression 6/6 passed; existing current-source browser evidence was inspected. **OWNER-REVIEW: REQUIRED / PENDING.** **BLOCKED** — the rejected rails and ledges are fused to the only active architecture plate. A clean outcome requires a separate owner-approved balcony-free architectural source preserving the walls/windows/roof, which is not present and cannot be generated within this mission. **NEXT READY: NONE IN SCOPE.** Stop here; no further balcony repair or art experiment is authorized.

---

## Latest mission — 05-STATIC-BALCONY-AND-STABILITY-BASELINE-01

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: SAFE STATIC FALLBACK IMPLEMENTED; APPROVED-MASTER COMPOSITION BLOCKED.** The recovered owner preview now has no live balcony guests and no generated deck/rail overlays; its existing architecture plate shows six static balcony tiers. The approved full-club master is not composited into the live scene. It is flattened, contains baked-in people and other scene elements, and is not pixel-compatible with the runtime architecture. Cropping or overlaying it would risk duplicate figures and architectural seams. This closes interactive balcony work for this preview, but it does **not** satisfy exact use of the approved master balcony pixels. No new balcony artwork was created.

**SOURCE FINDINGS:** Approved master `experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png` is 941×1672, SHA-256 `a27e4a765da97f78a65866d6d59aee4e6c064b9327a3034ebc1e7285e4e7c608`; its building, windows, rails, floors, trim and people are fused. The runtime uses `experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png` (941×1670; SHA-256 `fb4773a43d7ad1ca89b775509e224858f52ed81458697de2647e3226b07195cc`), a separate flattened generated plate. The generated `empty-source.png` is 941×1672 (SHA-256 `570457b1e9f674f0e3210f3501f1fcd483b41a4939ac95b200c98274517ecf2a`) and is also not a pixel-faithful derivative. No master crop, generated overlay, replacement rail, or architecture edit was made. The exact source-art limitation already documented in 04F-12/13 remains.

**STATIC ACTOR POLICY:** The isolated preview passes `balconyGuestsEnabled:false` into the existing physics configuration. Former role slots 5–12 are assigned ordinary supported main-floor activities; no actor has role `balcony-guest`. The runtime report identifies `balconyPresentation.mode=static`, six visible tiers, `liveGuestActors=0`, and `approvedMasterComposited=false`. The test capacity cases retain their configured NPC counts at 5/20/50/100; the browser's 100-actor case is 99 NPCs plus one mock viewer. Its trace recorded 100/100 actors at the beginning and end, 100 visible and drawn in each captured visibility frame, 96 unique actors changing position, 97 actors observed walking, and zero live balcony guests. Decorative people from the approved master are not used or counted as simulated actors.

**BROWSER EVIDENCE:** Final-source page: `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/?mission=05-static-balcony-and-stability-baseline-01&physical-actors=100&seed=409`. The local loopback preview remains available. CUA verified browser CSS viewports of 360×640 and 1080×1920; all six saved PNGs were decoded and confirmed at exactly those physical pixel dimensions. Each viewport has before/during/after screenshots and one MediaRecorder WebM. The matching gzip traces contain aligned captured motion windows, 100 actor records per sample, timing, render visibility, cache, heap and diagnostics. The 360×640 trace's `videoCaptureResolution` is 360×640; its separate `viewport` field records the 1080×1920 backing canvas, so use the filename, video resolution and browser viewport above to distinguish CSS viewport from canvas resolution. Trace source identity includes the older generated `sourceRevision` `local-d4ad27625cc2f97803504d8774d579a7750b619e80c65d95b79668b618cddfe2`; the final local source is identified below by Git HEAD and per-file hashes.

| Browser viewport / mode | Frame interval p50/p95/p99 ms | Renderer p50/p95/p99 ms | Director step p50/p95/p99 ms | Wall / simulated seconds | Heap peak |
|---|---:|---:|---:|---:|---:|
| 360×640 uncaptured | 83.3 / 233.3 / 349.9 | 15.3 / 156.1 / 214.9 | 0.5 / 2.7 / 5.7 | 60.1 / 44.2 | 77.3 MB |
| 360×640 captured | 66.8 / 200.4 / 283.4 | 13.5 / 154.8 / 228.4 | 0.5 / 2.1 / 4.6 | 60.1 / 45.7 | 92.8 MB |
| 1080×1920 uncaptured | 83.3 / 166.5 / 216.8 | 11.1 / 18.0 / 23.0 | 0.4 / 1.8 / 3.9 | 60.0 / 52.5 | 397.3 MB |
| 1080×1920 captured | 66.8 / 150.0 / 183.3 | 10.3 / 15.4 / 18.1 | 0.4 / 1.9 / 3.6 | 60.1 / 54.2 | 444.7 MB |

Frame-work p95 was 201.6/180.5 ms at 360×640 (uncaptured/captured) and 96.1/68.7 ms at 1080×1920. Captured replay flagged 186 long-gap frames at 360×640 (maximum 1,383.4 ms) and 177 at 1080×1920 (maximum 266.7 ms). Thus neither run supports a 60 FPS claim; the measured performance remains a material gap. Sprite cache held 1,535 of 1,800 entries (about 75 MiB estimated canvas memory) with zero evictions in both captures. Heap peaks ranged from 77.3 to 444.7 MB. At capture end, collision, grounding and ground-support violations were all zero; route stalls, runtime diagnostics and asset failures were empty. Door-panel/collider matching and guard stations remain covered by existing regressions, not claimed from these screenshots alone.

**PERFORMANCE VALIDITY LIMITATION:** After capture, the stopped port-8789 server log showed an older 04E preview tab repeatedly POSTing door-state images to a plain static server; those requests returned 501 `Unsupported method`. That stale-tab activity overlapped the measured windows. The table above preserves the actual raw values, but they are **not an isolated performance baseline** and must not be used to characterize the preview's uncontended frame rate. Port 8789 was stopped after discovery; the mission's capture server remains on port 8793. The target page's own runtime diagnostic and asset-failure arrays were empty.

**TESTED:** `node --test --test-reporter=tap` passed **205/205** (0 failed, 0 skipped; 24.2 s). Focused `node --test --test-reporter=tap static-balcony-baseline.test.mjs club-space-roles.test.mjs` passed **6/6**; this includes 5/20/50/100-capacity coverage. Node syntax checks and `python -m py_compile capture-server.py` passed; the generated `__pycache__` was removed. Historical coverage is still **NOT ASSESSED for equivalence**: 04F-05 recorded 185 test titles; 04F-07 found 82 title matches and 103 historical titles absent from that preview discovery. Current discovery is 102 isolated-preview titles and 205 repository-wide; counts and title matches do not establish coverage equivalence for those 103 cases.

**SOURCE IDENTITY:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`; working tree remains dirty and existing unrelated edits were preserved. Final mission-source SHA-256: `preview/scene.mjs` `e055d8c063bef8bacf1bdd74844e2b27aa98a26e9994ca74e614a129872a34cc`; `preview/physics-config.mjs` `c274f545dc8a29b1564f6024053c67420b931b4f77562727cbacb9cd380d1304`; `preview/index.html` `64ea58ccb43022ec6819c104794c155bce2f683de8d6da6a9a4e5bfe398dd661`; `preview/capture-server.py` `5fce29a9c093b835ca3ffc29de7322639484ee3d63c5e492e97673a185de02c2`; new `preview/static-balcony-baseline.test.mjs` `c68f9129d477ea53c460a0aa3de40fd6602938c658db82bdfe7ded1c04df85cc`. No Git stage, commit, push, PR, merge, deployment or LIVE connection occurred.

**CHANGED PATHS:**

- `CHECKPOINT.md`
- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/index.html`
- `experiments/standing-club-100-physics-entrance-04/preview/capture-server.py`
- `experiments/standing-club-100-physics-entrance-04/preview/static-balcony-baseline.test.mjs`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-before-360x640.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-before-1080x1920.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-during-360x640.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-during-1080x1920.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-after-360x640.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-after-1080x1920.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-360x640-motion.webm`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-1080x1920-motion.webm`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-360x640-trace.json.gz`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-1080x1920-trace.json.gz`

One earlier generic-name probe, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-static-balcony-and-stability-baseline-01-100-motion.webm`, used a pre-refresh page and is stale; it is not final evidence.

**STATUS:** **IMPLEMENTED** — interactive balcony roles and experimental overlays are off in the owner preview; existing static runtime tiers remain. **TESTED** — 205/205 repository tests, 6/6 focused checks, deterministic 5/20/50/100 configuration coverage, and 60-second captured/uncaptured browser recordings at both viewports. **OWNER-REVIEW: REQUIRED / PENDING** — no visual approval is claimed. **BLOCKED** — the current assets cannot produce a seamless use of the approved flattened master without introducing seams or duplicated scene content; exact approved-master balcony pixels remain unused. A clean isolated performance baseline is also NOT ASSESSED because of the stale-tab overlap. **NEXT READY** — owner reviews the safe static fallback and evidence; if performance acceptance is needed, rerun the existing 60-second measurements after isolating the preview. No second mission or art experiment has started.

---

## Latest mission — 04F-16-PRODUCTION-BALCONY-ART-GATE

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: NOT FEASIBLE WITH CURRENT ART TOOLS — STOP.** One E3 composite concept was produced, plus a rear-wall draft and a single revised window/illumination layer. The composite is a flattened image. The separate window output retains a broad glow/halo and its seven-pane grouping does not register to the wall/composite. The layer gate therefore failed. No further components or variants were generated, and no runtime integration is authorized.

**SOURCE IDENTITY:** local-04f16-production-balcony-art-gate-4adaaba0ff1962d91b30139ee48955e9c2ad1fa4ff19dbfce28b287244f49ba8; Git HEAD 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0. Git status showed 67 entries at task start before this mission’s folder was created and 68 at the receipt; the final count includes the new design folder. The shared dirty tree was preserved. No Git writes, package installs, paid services, runtime edits, director edits or anchor edits occurred. Per-file hashes and inputs are in design/04f-16-production-balcony-art-gate/source-identity.json.

**VISUAL CONTRACT / INPUTS:** The approved master, experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png (941×1672; SHA-256 a27e4a765da97f78a65866d6d59aee4e6c064b9327a3034ebc1e7285e4e7c608), was treated as visual authority. The 04F-15 geometry map was used only to frame the E3 crop, not as runtime geometry authority. The prior 04F-14 generated study was inspected and remains REVISE: its broad wall/window treatment, rail proportions and assembled layer joins differ from the master. The actual actor 8 and actor 12 body/portrait inputs were inspected; they were not composited onto an unvalidated generated deck.

**CANDIDATE 01:** Built with the built-in image_gen tool from the approved E3 master crop. Candidate composite is design/04f-16-production-balcony-art-gate/evidence/e3-architectural-candidate-composite-01.png (1774×887, transparent exterior). Its purple/magenta material and ornamental gold vocabulary are directionally related, but the module’s wall/window cadence, scale and repeated rail panel rhythm do not establish a pixel-registered continuation of the original facade. The art is a concept composite, not a clean source layer.

**LAYER GATE / ONE REVISION:** Partial drafts are in assets/candidate-01/. The initial window layer had a broad wall-shaped backing. One targeted revision reduced that backing but still has a broad glow and seven separated panes; the wall draft has a different repeated-panel rhythm. These exports cannot be composed as six aligned, independently editable E3 layers. Deck, fascia, original-style foreground rail and foreground occlusion layers were not generated after the failed alignment gate. The four-panel evidence board is evidence/e3-candidate-01-review-board.png; prompts and the layer inventory are recorded in authoring-prompts.md and asset-manifest.json.

**NOT PRODUCED AFTER GATE FAILURE:** No full-club 1080×1920 or 360×640 mockup was made, because fitting the failed module to the provisional E3 region would distort its scale or overwrite neighboring master architecture. No actor-on-deck proof was made: current projected anchors are not validated against the approved master, and using them on this generated deck would imply support that is not established. These gates are NOT ASSESSED, not passed.

**MINIMUM EXTERNAL ART INPUT:** One owner-approved editable E3 source package in the approved 941×1672 master coordinate frame, as native layered PSD/PSB, ORA, KRA, or layered SVG. It must include six genuinely separate aligned components: rear wall; windows/illumination; standing deck; structural fascia; ornate foreground railing; foreground architectural occlusion. The E3 source must be empty of baked people, retain the original facade/window/rail language, include calibrated joins to neighboring master pixels, and supply transparent exports plus registration bounds. A clean owner-approved E3 replacement plate with matching separate deck/rail/occlusion layers is the minimum alternative if semantic source layers do not exist. This request does not authorize runtime integration.

**VERIFICATION:** Source/reference files and actual customer assets were inspected. The candidate and partial layer PNGs were checked for dimensions, alpha bounds and hashes; the visual comparison was inspected at enlarged crop scale. Technical alpha validity does not establish visual acceptance. No full scene mockup, runtime test, browser test or gameplay test was run because the asset gate failed. Exact candidate hashes and dimensions are in asset-manifest.json and source-identity.json.

**CHANGED PATHS:** CHECKPOINT.md and new design/04f-16-production-balcony-art-gate/ documentation, crop input, candidate composite, partial rejected layers and review evidence only. The original approved master, default preview, WorldDirector, actors, anchors, other tiers and runtime remain untouched.

**STATUS:** **IMPLEMENTED** — one concept composite and partial layer feasibility attempt. **TESTED** — source inspections plus PNG dimension/alpha/hash checks; no runtime tests. **ASSESSMENT: REVISE / NOT FEASIBLE WITH CURRENT ART TOOLS.** **OWNER-REVIEW: PENDING** — no visual approval is claimed. **BLOCKED** — the current generator did not produce aligned independently editable source layers; the approved raster is flattened. **NEXT READY** — obtain the minimum owner-approved layered E3 source package above; review that art before any runtime integration.

---
## Latest mission — 04F-15-ARCHITECTURE-GEOMETRY-MAP

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: GEOMETRY BASELINE DOCUMENTED — STOP FOR OWNER REVIEW.** Direct inspection of the approved master shows three visible balcony/gallery tiers on each wing (six total). This corrects the older 04F-13 checkpoint sentence that described two levels per wing. The master raster itself is the visual authority; the correction is a visual count, not newly authored geometry.

**SOURCE IDENTITY:** local-04f15-geometry-map-03c133d32f2893884bd0836e4039d37c04f84998c3962526f1d66e31d827b7f0; Git HEAD 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0. 67 status entries were observed during inspection, including this mission’s new design artifacts; the exact pre-mission count was not captured, so this is not described as a baseline count. No Git commands that write state were run. Full per-file SHA-256 inventory: design/04f-15-architecture-geometry-map/source-identity.json.

**VISUAL MAP:** The approved 941×1672 image is experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png (SHA-256 A27E4A765DA97F78A65866D6D59AEE4E6C064B9327A3034EBC1E7285E4E7C608). The visual tiers are West W1/W2/W3 and East E1/E2/E3. Approximate front-rail centerline traces, in reference pixels, are W1 (0,270)→(205,195), W2 (0,371)→(251,279), W3 (20,495)→(219,421), E1 (746,195)→(941,270), E2 (690,280)→(941,370), E3 (719,421)→(919,495). These are manually traced visual guides with roughly ±8 px uncertainty, not authored deck boundaries. The raster fuses guests, railings, deck, facade, windows, lighting, foliage and trim; exact hidden deck edges cannot be recovered from it.

**CURRENT GEOMETRY COMPARISON:** The active scene source defines four Director role support surfaces: West/East upper at elevation 2 and West/East lower at elevation 1. Their support screen quads, current generated-art front-rail lines and world bounds are captured from scene-support.mjs in geometry-map.json. They approximately map to visual master tiers W2/E2 and W3/E3; W1/E1 have no role support surfaces. This means the runtime has four registered standing bays, not six. The recovered baseline scene image is a saved 360×640 static capture from 2026-11-19 02:24 local, not a fresh browser run. The older 04F-09 1080×1920 capture is retained only as a historical role-actor cross-check. The side-by-side evidence is a visual comparison of those saved images, not a matched-time runtime capture.

Current rail datum minus corresponding approximate master trace, measured at the shared endpoint/overlap coordinates: West upper vs W2 +13.94 to +55.57 px; East upper vs E2 +61.94 to +21.94 px; West lower vs W3 −7.06 to +27.14 px; East lower vs E3 +26.72 to −7.40 px. Trace uncertainty is ±8 px. These deltas show current geometry is not calibrated to the approved master; they do not establish exact deck or actor support there.

**ACTOR COMPATIBILITY:** The eight fixed role actors are #5/#9 West upper, #6/#10 East upper, #7/#11 West lower, #8/#12 East lower. Their current world anchors and projected foot points are listed individually in geometry-map.json. All feet are 11.26 reference pixels upstage of the current generated front-rail datum by construction; this is not proof of support on the master. The approved master’s decorative guests are fused into the source, so their independent scale/anchors cannot be measured. Design-only distribution proposal: one / two / one across each wing’s top / middle / lower tiers. Candidate IDs: W1 #5, W2 #7/#9, W3 #11; E1 #6, E2 #8/#10, E3 #12. This allocation requires later anchor, elevation, scale, deck, rail-occlusion and foliage-clearance calibration; no actor assignments or anchors changed here.

**MINIMUM SOURCE ART REQUIRED:** An owner-approved empty, pixel-aligned 941×1672 backplate preserving the original facade, windows, lights, materials and ornate rails; six separately authored deck/fascia planes with clean joins; six corresponding original-style foreground rail/occlusion layers; foliage/facade occlusion masks; and per-tier authored deck polygons, front-edge lines, elevations, safe standing anchors and scale references. Current architecture-layer.png is generated and flattened at 941×1670, so it is neither a layer source nor a pixel-aligned replacement.

**EVIDENCE / VERIFICATION:** Six-tier annotated master map: design/04f-15-architecture-geometry-map/evidence/ncc-04f-15-approved-master-six-level-map-941x1672.png. Approved-vs-recovered-runtime comparison: design/04f-15-architecture-geometry-map/evidence/ncc-04f-15-approved-vs-current-runtime-annotated-720x684.png. Three source crops/grid are under inputs/. Geometry and source inventory are in geometry-map.json and source-identity.json. JSON parsed; PNG dimensions verified (master map 941×1672, comparison 720×684, input crops/grid 753×1320); source hashes recorded. No browser run, runtime test suite, or renderer measurement was performed because this task was read-only investigation/design documentation.

**CHANGED PATHS:** CHECKPOINT.md and new design/04f-15-architecture-geometry-map/ documentation/evidence only. No runtime, renderer, WorldDirector, source art, actor anchor, or behavior changed.

**STATUS:** **IMPLEMENTED** — six-tier geometry map, comparison and design-only distribution. **TESTED** — source inspection, JSON parse, image dimensions and hash receipt; runtime behavior not tested. **OWNER-REVIEW: PENDING** — geometry baseline awaits owner review; no visual approval is claimed. **BLOCKED FOR ART IMPLEMENTATION** — exact deck geometry and clean reusable architecture source are absent from the flattened master. **NEXT READY** — owner reviews the geometry baseline and supplies or approves the minimum clean source-art inputs before any additional balcony art or integration.

---
## Latest mission — 04F-14-EAST-LOWER-LAYERED-ART

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: REVISE — STOP FOR OWNER VISUAL REVIEW.** Six separately compositable transparent raster layers and browser design comparisons were produced, but the East Lower structure does not match the approved original facade closely enough. Do not integrate this proposal or extend it to other bays. No owner approval is claimed.

**SOURCE IDENTITY:** local-04f-14-east-lower-layered-art-d82026bbd668d76f861a67a014ef2fa2455e19d0f39003faa7d3e34d40758410; Git HEAD 89865f97f9bd0be32cd9986671cb99bb5ad5a0a0. The working tree was already dirty with 65 status entries at mission start; those unrelated edits were preserved. The full hash receipt and file list are in design/04f-14-east-lower-layered-art/source-identity.json.

**IMPLEMENTED:** Six independently compositable RGBA raster components (rear wall, windows/illumination, standing deck, structural fascia, ornamental foreground rail, foreground trim), per-layer prompts, aligned transparent PNG exports, a guest-free transparent composite, actor 8/12 design comps, mobile/full-club comparisons, and a source/layer manifest. These are new generated study assets, not extracted original pixels or vector source art. The source files and hashes are in design/04f-14-east-lower-layered-art/.

**VISUAL GATE — REVISE:** The matched close-up reveals a broad-pane three-window treatment, recessed wall panels and lantern-ended rail that differ from the original facade’s denser window rhythm and rail pattern. The layer-only composite also has visible gaps between the wall, deck and rail planes. The in-context mockup overlays the proposal on flattened source art, so original facade details and baked-in guests remain and conflict with it; hiding added actors does not produce an empty source. At 360×640 the proposal does not establish a convincing integrated balcony. Actor sprites are the actual customer body/portrait files, but their existing anchors are illustrative and unvalidated against this artwork; the comparison does not prove natural deck support or correct rail occlusion.

**TESTED:** Node syntax checks passed for mockup.mjs and capture-server.mjs. The local static browser board loaded the approved master and actual actor body/portrait inputs and exported 19 named PNGs; a guest-free transparent composite and close-up were separately assembled from the six aligned exports. Source layers and exports are RGBA with transparent origin and non-empty alpha bounds. PNGs were decoded for dimensions and hashes; source files, actor inputs, board files and evidence hashes are recorded in the identity receipt. No simulation/regression tests or runtime preview were run because this is a design-only art task. No motion video was produced.

**CHANGED FILES:** CHECKPOINT.md; new design/04f-14-east-lower-layered-art/ containing README.md, prompts-and-layers.md, mockup.html, mockup.mjs, capture-server.mjs, layer-manifest.json, source-identity.json, six assets/generated PNGs, exports/assembled-east-lower-architecture-transparent-941x1672.png, and design exports/evidence under evidence/ (including six per-layer alpha PNGs, 19 static browser outputs, and ncc14-assembled-east-lower-without-guests-873x660.png). Exact paths and hashes are enumerated in the manifest/receipt.

**STATUS:** **IMPLEMENTED** — separate raster layers, composition board and comparison artifacts. **TESTED** — static browser asset loading, syntax checks, PNG dimension/alpha and hash inspection. **OWNER-REVIEW: PENDING / REVISE** — visual approval required; proposal not accepted. **BLOCKED** — original flattened pixels and generated replacements cannot be reconciled into a visually coherent empty balcony with this result. **NEXT READY** — owner review; any further art requires a revised design direction or compatible approved source, and runtime integration remains out of scope.

---
Latest mission — 04F-BALCONY-SOURCE-RECOVERY-13

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: NO SUITABLE ORIGINAL LAYER SOURCE OR APPROVED EMPTY BACKPLATE FOUND. STOP.** This was a local read-only source audit plus this checkpoint entry. No runtime, art asset, actor anchor, geometry, package, or Git state was changed. Do not start a balcony integration experiment or commission replacement art from these findings alone.

**SOURCE IDENTITY:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; working tree was already dirty with 65 `git status --short` entries before this checkpoint edit. Latest prior source receipt: 04F-12 identity `local-04f-original-balcony-integration-proof-12-87aad5d3f2b50c774bf14c1658e2c21e09ed73bffd21b70db5c83c2f202a3c8e` (receipt SHA-256 `33d27943296416c5eeccf45d050a58e40f707bbd9e2454da12ccaadff41abcb8`). Approval-pack SHA-256 `3a11e12efe0d318ba268c16711dcf36fd4ac8d015419ac8c6575de98e756b315`.

**APPROVED SOURCE AND PROVENANCE:** The ZIP `C:/Users/POOHXYZ/Downloads/NO_CHILL_CLUB_APPROVED_MASTER_REFERENCE_AND_GAMEPLAY_PACK_2026-11-14.zip` contains the approved `01_FULL_CLUB_VISUAL_MASTER.png` at 941×1672, SHA-256 `a27e4a765da97f78a65866d6d59aee4e6c064b9327a3034ebc1e7285e4e7c608`. The local `experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png` has the same size and hash, so it is byte-identical to that approved image. Its wall, windows, lights, visible balcony floor/deck, gold railings, facade trim, and balcony guests are fused in one raster. It is a visual authority, not an editable source file.

**SOURCE INVENTORY / ASSESSMENT:**

| Candidate | Provenance and geometry | Independent layer status |
|---|---|---|
| Approved full-club master (`01_FULL_CLUB_VISUAL_MASTER.png`) | Owner-approved 941×1672 composite. Visually shows two balcony levels on each wing. | **MISSING.** Rear wall/windows, deck, front rail, foreground trim/occlusion, and people are fused. |
| Approved `02_ARCHITECTURE_STAGE_BALCONIES.png` | 1122×1402 labeled concept sheet containing wing/stage examples on one sheet; manifest marks `production_ready_sprite:false`. It is not the full-master pixel frame. ZIP-entry SHA-256 `583f7665d582619c77524583aacb98d9a24d188ebe8738b09af28debdd831bd4`. | **MISSING.** Not transparent, isolated source layers or a calibrated backplate. |
| Supplement `04_EMPTY_CLUB_LAYOUT_STUDY.png` | 941×1672 full-scene raster, SHA-256 `1923a59264921ed0fb77d440177dec4f613dc0675e67846ff24bc74648933d69`. It has two balcony levels, but facade/window treatment, railing/deck details, illumination and scene details differ from the approved master. The pack marks it support-only, not final geometry. | **MISSING.** Empty of people but flattened; not owner-approved as a replacement backplate. |
| Supplement `05_MODULAR_ENVIRONMENT_STUDY.png` | 1536×1024 support-only sheet of modular-looking examples, SHA-256 `8f4c0932557d557fad0dfcb3a64f8f74991fa4062db9d119708bed1b724986b7`. Items remain on a common sheet/background and are not aligned to the 941×1672 master. | **MISSING.** Not alpha-ready, separately authored balcony layers, or calibrated source geometry. |
| `experiments/full-environment-asset-rebuild-01/assets/empty-source.png` | 941×1672, SHA-256 `570457b1e9f674f0e3210f3501f1fcd483b41a4939ac95b200c98274517ecf2a`. Its asset manifest says it is a built-in image-generator edit of the approved reference, flattened raster only. The generated image has three gallery/rail bands per wing rather than the master’s two balcony levels. | **MISSING / INCOMPATIBLE.** Not an approved empty derivative and not geometrically interchangeable with the master. |
| `experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png` | 941×1670, SHA-256 `fb4773a43d7ad1ca89b775509e224858f52ed81458697de2647e3226b07195cc`. Manifest says generator extraction from the generated shell/floor; flattened raster and balcony rails are not split. | **MISSING.** Two-pixel height mismatch and generated-art geometry; wall/window/deck/rail/occluder are not independent. |
| 04F-10B / 04F-11 SVGs | Existing editable proposal files include 04F-10B `assets/east-lower/{00-bay-replacement-substrate,01-rear-wall-windows,02-deck-plane,03-structural-fascia,04-single-front-railing}.svg` and 04F-11 `assets/east-lower/{00-rear-wall,01-windows,02-deck-surface,03-architectural-trim,04-foreground-railing,05-structural-fascia}.svg`. Their own manifests/checkpoints identify them as replacement/design prototypes; previous owner reviews rejected their visual integration. | **AVAILABLE AS EDITABLE EXPERIMENTS ONLY.** They are not recovered original layers and must not be represented as pixel-faithful art. |
| 04F-12 rail mask and right-wing prototype | 04F-12 has a rough four-point source-band SVG mask; its receipt reports 391 RGB-different selected pixels, so it is not pixel-exact or semantic. The right-wing prototype is a generated RGB raster plus a boundary SVG. | **NOT USABLE AS SOURCE LAYERS.** Neither yields independent original wall, deck, rail, and foreground layers. |

The project asset/archive search found prior proposal SVGs and generated raster art, but no original PSD/PSB/ORA/XCF/KRA/AI/TIFF-equivalent architectural project. Archive candidates were the 04F-10B design RAR (proposal SVGs), the right-wing proof RAR (generated raster), and full-2D/standing-club packages (flattened reference copies). The older handoff ZIP contributes only a favicon SVG for the relevant vector extension; no balcony source. This search does not treat flattened crops or fused pixels as independent layers.

**GEOMETRY COMPATIBILITY:** The owner master and support-only empty study share canvas dimensions and both depict two levels per wing, but visual inspection shows different architecture and neither provides a pixel-aligned empty version of the other. The generated `empty-source.png` has three gallery bands and cannot be aligned to the two-level approved master by canvas size alone. Existing `experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs` uses generated-art screen quads: East Upper `[[690,287],[941,337],[941,404],[690,354]]`; East Lower `[[690,387],[941,437],[941,504],[690,454]]`; it reconstructs a 24 px rail from each front edge while its comments state the source facade has a rail baked in. These are current generated-scene coordinates, not measurements validated against the approved master. No source found here proves that current actor anchors or support polygons fit an empty approved balcony.

**MINIMUM OWNER-APPROVED INPUT TO UNBLOCK ONE EXPERIMENT:** Either provide the original editable project/source for the approved facade with semantic layers, or authorize an East Lower empty backplate authored in the approved art direction and exact 941×1672 reference coordinate system. It must include independently compositable rear wall/windows and lighting, visible usable deck, structural fascia, one original-style front railing, and foreground trim/occlusion; preserve the original master’s proportions and neighboring facade transitions; and be supplied without people over the standing area. The source must map the current actor 8/12 body footprints and feet to the deck at runtime scale. If the art is delivered as a backplate rather than a native project, provide the compatible transparent rail/foreground layer and its alignment origin too. No actor-anchor change is requested or authorized here.

**TESTED / LIMITS:** Read-only inventory of the current project assets and archives; approval-pack manifest/policy and relevant art sheets inspected; pack and source image hashes checked; dimensions, provenance, balcony count and current generated-scene support quads compared. No software tests, browser run, rendering, art authoring, or runtime changes were in scope. The byte-identical master hash and flattened-source constraints are verified; exact per-pixel registration of the support-only empty study to the master was not performed because it is not an approved candidate and is not an independent layer source.

**CHANGED FILES:** `CHECKPOINT.md` only. No source or art asset was added or edited.

**STATUS:** **IMPLEMENTED** — source recovery audit recorded. **TESTED** — source inventory, provenance, dimensions and hashes checked; no software suite run. **OWNER-REVIEW: PENDING** — no new art or runtime visual is presented for approval. **BLOCKED** — no suitable original editable source or approved empty balcony backplate exists in the inspected project/archives. **NEXT READY** — owner supplies the original layered facade source or approves the minimum East Lower source input above; only then consider one bounded design-only integration proof. Stop here.

---

## Latest mission — 04F-ORIGINAL-BALCONY-INTEGRATION-PROOF-12

**Updated:** 2026-11-19 (Asia/Bangkok)

**DECISION: NOT FEASIBLE WITH CURRENT SOURCE ART / REVISE.** This design-only task produced a browser negative-fit diagnostic for East Lower; it did not change the owner runtime preview, WorldDirector, actor roles/anchors, scene geometry, renderer, physics, or other balconies. No owner visual approval is claimed.

**SOURCE IDENTITY:** `local-04f-original-balcony-integration-proof-12-87aad5d3f2b50c774bf14c1658e2c21e09ed73bffd21b70db5c83c2f202a3c8e`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; shared working tree remains dirty and unrelated edits were preserved. The identity receipt hashes the inspected master references, source art, geometry/catalog/rig inputs, proof source, and captures.

**SOURCE LIMITATION — CONFIRMED:** The available full-club reference `experiments/full-2d-isometric-club-01/preview/evidence/approved-full-club-master-copy.png` is a flattened composition with small balcony guests, rail, deck and facade fused. The owner screenshot copy is also flattened. The `empty-source.png` used by the proof board is explicitly described in `asset-manifest.json` as a generator-edited composition, not raw approved-master pixels; `architecture-layer.png` is a flattened extraction and its rails are not separated. The existing role projection is calibrated to generated integrated art, not the approved master. The original semantic rail/deck layer and an empty approved-source backplate are unavailable.

**NEGATIVE FIT TEST:** The isolated browser board loaded real catalog assets for actor 8 (Lumi Starfall) and actor 12 (Juno Slate) with circular portraits at current appearance scale 0.68. The clean close-up shows bodies overlapping the window/facade and left foliage; the source-band cutout places both feet within the 24 px rail band. Current projected feet on the generated test substrate are actor 8 `(715.10, 435.68)` and actor 12 `(865.70, 465.68)`; each has `foot − rail base = -11.26 px` and `foot − rail top = +12.74 px`. These numerical checks do not establish visible support on the approved master. Do not fix this by moving runtime anchors, shrinking actors, masking architecture, or adding platform/rail art.

**PIXEL/MASK CHECK:** The editable SVG is only a rough 4-point source-band mask, not a semantic rail extraction. Browser canvas selected 6,304 nontransparent pixels; 391 selected pixels had RGB differences after masked rendering, so the cutout is not certified pixel-exact. On the generated negative-test substrate, 0 of 1,565,792 checked pixels outside the actor frame bounds changed. This does not make that generated substrate equivalent to the approved original.

**FRESH STATIC BROWSER EVIDENCE:** The local board loaded all candidate assets and its capture receiver accepted exact dimensions: East Lower close-up `873×660`, source comparison `1882×1672`, full composition `1080×1920`, mobile `360×640`, diagnostic `873×660`, and cutout `941×1672`. Evidence is under `design/04f-original-balcony-integration-proof-12/evidence/`. The comparison and full views use `empty-source.png` as a negative-test substrate, not the approved raw master. These are static design captures, not runtime screenshots or continuous motion evidence. Gesture controls were not separately captured. No simulation/performance suite was run because the shared runtime was not changed and is outside this source feasibility gate.

**TESTED:** Browser page reported all source/actor assets loaded; exact-size capture responses were successful. `node --check` passed for the proof ES module; JSON calibration and asset manifest parse; the SVG mask parses as XML; capture-server Python parses as AST; PNG signatures/dimensions and evidence hashes were checked. No shared regression test was run.

**CHANGED FILES:** `CHECKPOINT.md`; isolated proof folder `design/04f-original-balcony-integration-proof-12/` containing `README.md`, `calibration.json`, `mockup.html`, `capture-server.py`, `original-balcony-proof.mjs`, `source-identity.py`, `source-identity.json`, `assets/original-east-lower-rail-band-mask.svg`, four source crop/grid diagnostics under `inputs/`, and six PNG captures under `evidence/`. No runtime/shared source files changed in this mission.

**STATUS:** **IMPLEMENTED** — isolated negative-fit proof and rough editable source-band mask. **TESTED** — browser asset loading, six exact-size static captures, and focused source-format checks. **ASSESSMENT: REVISE / NOT FEASIBLE** — actors do not read as standing inside the original balcony and the proof substrate is not the approved raw master. **OWNER-REVIEW: PENDING** — no owner approval is claimed. **BLOCKED** — source is flattened/busy, no semantic deck/rail layers or approved empty backplate are available, and current anchors are not calibrated to the approved original. **NEXT READY** — owner supplies an editable/layered original East Lower source or approves an empty backplate plus actor scale/anchor remapping before any runtime work. Stop here; do not touch other bays.

---

## Latest mission — 04F-ART-SOURCE-FEASIBILITY-11

**Updated:** 2026-11-19 (Asia/Bangkok)

**SCOPE / AUTHORITY:** Design-only East Lower source-feasibility proof. The recovered owner preview and runtime remain unchanged. No WorldDirector, renderer, actor position, scene manifest, physics, event contract, DJ, crowd, lighting or camera behavior was edited. No packages were installed. No Git writes were performed. Existing dirty work was preserved.

**SOURCE IDENTITY:** `local-04f-art-source-feasibility-11-78c7ff00c41fb40151eaffaa82ed5623fe1223d213a06e79fa3bacf4b81e3491`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; dirty working tree. The deterministic manifest hashes this experiment, its evidence, the three owner-uploaded right-wing images, approved architecture source, 04F-10B SVG inputs, shared projection/role/character/rig modules, actor 8/12 runtime bodies and portraits, and both scene baselines: `design/04f-art-source-feasibility-11/source-identity.json`.

**GATE 1 — AUTHORING PIPELINE: TECHNICALLY FEASIBLE.** No standalone raster/vector desktop authoring executable was available among the inspected commands. Existing browser-native SVG and canvas support was sufficient to author and composite separately editable vector files; no engine or package was installed. The approved architecture source `experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png` is a flattened 941×1672 raster. It does not expose independent right-wing wall, window, deck, rail or light layers; the hidden surfaces and fine source texture cannot be recovered from the PNG as editable originals.

**GATE 2/3 — SOURCE LAYERS: IMPLEMENTED AS AN ISOLATED PROTOTYPE.** Six independently editable transparent SVG sources share the 941×1672 source frame: rear wall, windows, deck surface, architectural trim, foreground railing and structural fascia. Each is separately inspectable and exported to 941×1672 RGBA PNG. The East Upper source art and assigned role anchors remain visible/unchanged in context. This demonstrates the authoring/export pipeline, not recovered original art.

**GATE 4 — VISUAL CONSISTENCY: REVISE / NOT FEASIBLE FOR PRODUCTION IN THIS ATTEMPT.** The actual browser-rendered close-up and full-scene mockup show that the authored layers are editable, but their five simplified arched windows, broad flatter wall/deck treatment, restrained trim texture and replacement railing pattern do not match the approved master's dense illuminated window art, surface detail, neon treatment and existing wing rhythm. At 360×640 the change is visible, but the right-wing module still reads as a substitute composition rather than a naturally continuous part of the original building. Do not integrate or replicate it. This is the hard-stop result: tool capability passed, sufficient approved-quality visual fidelity did not.

**GATE 5 — ACTOR COMPATIBILITY:** The static board uses the actual catalog/runtime bodies and circular portraits for actor 8 (Lumi Starfall) and actor 12 (Juno Slate). Existing actor 8 is W(25,19), projected foot (715.10,435.68), with 3.68 source-pixel inset to the nearest usable deck edge and 11.256 px rail datum clearance. The design-only comparison W(24.5,20) moves actor 8's foot to (765.30,432.28), improves the deck inset to 16.82 px and rail clearance to 24.656 px, and avoids the current wing/palm edge overlap in this static composition. Actor 12 remains W(25,22), foot (865.70,465.68), with 3.68 px deck inset and 11.256 px rail datum clearance. All four East Upper/Lower role positions for actors 6, 10, 8 and 12 report matching `groundSupportAt(world,0)` surfaces in the design diagnostic. This is static support evidence, not runtime visual or grounding acceptance. Actor 12 is now included in the corrected close-up and anchor comparison. The existing actor anchors were not changed.

**EVIDENCE / PROVENANCE:** Local browser board at `http://127.0.0.1:8799/design/04f-art-source-feasibility-11/mockup.html` loaded six SVGs and the four actual actors. Fresh browser-board outputs: East Lower close-up 783×660; actor-8 current/alternative comparison 1566×465; anchor diagnostic 783×750; proposal captures 1080×1920 and 360×640; full comparison 2160×1920; mobile comparison 720×640; six layer exports 941×1672 each. The 1080 scene backdrop is the saved 04F-09 default-facade capture; the mobile backdrop is the fresh 04F-10 recovered default-off capture, so the two full-scene comparisons do not share one capture time. These are static design composites, not runtime screenshots. The first three detail captures had an incorrect crop scale and are preserved as `evidence/iterations/*-source-scale-crop-defect-REVISE.png`; corrected crops use the source-frame transform and include both guests. Each layer PNG has IHDR color type 6 (RGBA) and the transparent origin pixel alpha is zero.

**TESTED:** `node --check design/04f-art-source-feasibility-11/feasibility.mjs` passed; calibration JSON parsed; all six SVGs parsed as XML; `capture-server.py` parsed as Python AST. The live browser board reported all source assets loaded, and the receiver accepted all final captures at their exact allowlisted dimensions. All six PNG exports are 941×1672 RGBA with transparent corners. The capture receiver was corrected to accept the actual 1566×465 anchor-comparison dimensions and semantic layer filenames; the crop function now maps reference coordinates through the 941×1672 basis. No simulation regression, runtime browser test, performance measurement or unrelated suite was run, as the user explicitly scoped this to art-source feasibility only.

**MINIMUM ALTERNATIVE / BLOCKER:** Obtain the original editable facade/balcony source layers (including window, illumination, rail and hidden deck surfaces), or have one right-wing module newly authored as separate vector layers directly against the approved master and reviewed before integration. The flattened master does not provide source detail for faithful extraction. The present prototype is not owner-approved and must remain design-only.

**CHANGED FILES:** `CHECKPOINT.md`; new `design/04f-art-source-feasibility-11/README.md`, `layer-inventory.md`, `calibration.json`, `capture-server.py`, `feasibility.mjs`, `mockup.html`, `source-identity.ps1`, `source-identity.json`; `design/04f-art-source-feasibility-11/assets/east-lower/00-rear-wall.svg`, `01-windows.svg`, `02-deck-surface.svg`, `03-architectural-trim.svg`, `04-foreground-railing.svg`, `05-structural-fascia.svg`; `design/04f-art-source-feasibility-11/evidence/ncc-04f-source-feasibility-1080x1920.png`, `ncc-04f-source-feasibility-360x640.png`, `ncc-04f-source-feasibility-current-vs-proposed-2160x1920.png`, `ncc-04f-source-feasibility-mobile-comparison-720x640.png`, `ncc-04f-source-feasibility-east-lower-closeup.png`, `ncc-04f-source-feasibility-actor8-anchor-comparison.png`, `ncc-04f-source-feasibility-anchors-debug.png`, `ncc-04f-source-feasibility-layer-00-rear-wall.png`, `ncc-04f-source-feasibility-layer-01-windows.png`, `ncc-04f-source-feasibility-layer-02-deck-surface.png`, `ncc-04f-source-feasibility-layer-03-architectural-trim.png`, `ncc-04f-source-feasibility-layer-04-foreground-railing.png`, `ncc-04f-source-feasibility-layer-05-structural-fascia.png`; retained first-pass detail images `design/04f-art-source-feasibility-11/evidence/iterations/ncc-04f-source-feasibility-east-lower-closeup-source-scale-crop-defect-REVISE.png`, `ncc-04f-source-feasibility-actor8-anchor-comparison-source-scale-crop-defect-REVISE.png`, and `ncc-04f-source-feasibility-anchors-debug-source-scale-crop-defect-REVISE.png`.

**STATUS:** **IMPLEMENTED** — design-only authoring pipeline and six editable SVG layers. **TESTED** — source syntax, geometry data, SVG parse, browser composition, exact PNG dimensions, and alpha channel. **OWNER-REVIEW: REVISE / PENDING** — visual fidelity fails the approved-master match; no acceptance is claimed. **BLOCKED** — production-quality coherent art cannot be proven from the flattened source in this attempt; runtime integration remains unauthorized. **NEXT READY** — obtain layered original source art or create a separately reviewed, faithfully authored right-wing module; keep current runtime preview unchanged.

---

## Latest mission — 04F-RIGHT-WING-ART-CONTINUITY-PROOF

**Updated:** 2026-11-19 (Asia/Bangkok)

**SCOPE / AUTHORITY:** Design-only right-wing continuity proof. The recovered default preview remains unchanged. No WorldDirector, runtime renderer, scene manifest, environment source asset, role anchor, physics, event contract or NPC behavior was modified. No runtime integration was performed.

**SOURCE IDENTITY:** `local-04f-right-wing-05908498b397b46c48bfc192d9775ceb967722a9cf293ab8a616968bc2626b0f`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; dirty local tree. The identity manifest hashes the approved architecture/vegetation sources, 04F-10B design source and captures, current actor body/portrait images, relevant projection/role/catalog/rig modules, generated concept inputs and all final captures. Details: `design/04f-right-wing-art-continuity-proof/source-identity.json`.

**ROOT CAUSE — CONFIRMED:** The 04F-10B lower-bay mockup substituted a dark wall and simplified windows under a different, untouched upper facade. The approved 941×1672 architecture master is flattened: its right-wing walls, windows, balcony edges, lighting and trim are not separate source layers. This makes a consistent upper/lower rebuild an artwork task, not a coordinate-only renderer repair.

**IMPLEMENTED — STATIC CONCEPT:** Added a right-wing continuity proposal with connected roof, facade, upper/lower balcony bands, original vegetation restoration, and actual existing customer sprites for actors 8 (Lumi Starfall) and 12 (Juno Slate). The concept is a single generated RGB architecture raster clipped to the approved master alpha, plus an editable SVG wing boundary, separate projected rail masks, actor/vegetation composition, and debug-only geometry. It is not a separately authored wall/window/deck/fascia/rail source-art set; the editable architectural-layer criterion is **PARTIAL / REVISE**. The generated East Upper deck does not align visually with current East Upper role anchors, so its guests are omitted instead of implying correct grounding.

**ACTOR 8 CLEARANCE:** Current design anchor W(25,19): foot (715.10,435.68), frame left 692.44, only 2.44 reference pixels from the art boundary and 3.68 pixels from the nearest usable-deck edge; rail clearance 11.26 pixels. A separate **design-only** alternative W(24.5,20) moves the foot to (765.30,432.28), frame left to 742.64, increases usable-deck edge margin to 16.82 pixels and rail clearance to 24.66 pixels; actor 12 remains W(25,22). The alternative clears the left deck edge better, but actor 8’s wide wings still visually intermingle slightly with foreground palm foliage in the magnified comparison. Neither actor position nor the Director was changed.

**FRESH BROWSER EVIDENCE:** The local static board loaded from `http://127.0.0.1:8798/design/04f-right-wing-art-continuity-proof/mockup.html`. After an initial stale cached-raster failure, a versioned static asset URL was applied; the refreshed board reported all assets loaded, and all nine final captures were saved by the local dimension-checking receiver. Evidence includes 360×640 and 1080×1920 clean proposals, 941×1670 source-scale, full same-view comparison, full right-wing close-up, wing comparison, actor-8 current/alternative comparison, alternative mobile frame, and a separate clearance diagnostic. The 360 baseline is the fresh 04F-10 recovered default-off capture; the 1080 before-image is the saved 04F-09 default-facade browser capture because the prior runtime capture control returned `Failed to fetch`. This source-time mismatch remains a limitation of the comparison.

**TESTED:** `node --check design/04f-right-wing-art-continuity-proof/right-wing-design.mjs` passed. `calibration.json` parsed successfully. The in-browser board reached its loaded state, showed actor 8/12 projection and clearance diagnostics, and the receiver accepted all nine outputs at their exact allowlisted dimensions. No runtime regression suite or performance test was run because runtime code was intentionally untouched; full-suite regression and performance are **NOT ASSESSED** for this design-only mission.

**VISUAL ASSESSMENT: REVISE / OWNER REVIEW REQUIRED.** The right side reads as one connected architectural mass at mobile scale and the proposal is materially distinct from 04F-10B’s isolated dark lower patch. However, its generated material detail, perspective and contrast still differ from the neighboring approved facade; the proposed structure lacks independently editable architectural source layers; the current actor-8 anchor is tight against the left deck edge; the alternative still has slight wing/foliage overlap; and East Upper actors are omitted. This does not meet the requested proof of fully coherent, editable architecture or unambiguous mobile-scale guest integration. Do not integrate it or copy it to other bays without a new owner decision.

**CHANGED PATHS:** `CHECKPOINT.md`; new `design/04f-right-wing-art-continuity-proof/` containing `README.md`, `layer-inventory.md`, `mockup.html`, `right-wing-design.mjs`, `calibration.json`, `capture-server.py`, `source-identity.ps1`, `source-identity.json`, generated raster/SVG concept assets, retained input explorations and nine final plus four labeled REVISE iteration captures. Existing 04F-10B files and all unrelated dirty work were preserved. No Git writes were performed.

**STATUS:** **IMPLEMENTED** — bounded design proposal, actor clearance alternative, evidence and identity records. **TESTED** — source syntax, calibration JSON, browser load and exact-size capture checks passed; runtime/full-suite/performance checks are not applicable and remain not assessed. **OWNER-REVIEW: REVISE / PENDING** — owner review is required and no visual approval is claimed. **BLOCKED** — runtime integration remains outside this design-only mission and awaits owner visual approval. **NEXT READY** — owner reviews the right-wing design board and chooses whether to reject, request art-layer authoring, or approve a later bounded revision. Keep the recovered default preview unchanged.

---

## Latest mission — 04F-10B-IN-CONTEXT-BALCONY-DESIGN

**Updated:** 2026-11-19 (Asia/Bangkok)

**SCOPE / OWNER GATE:** Design-only East Lower review. The recovered default preview remains unchanged; no runtime layer, simulation, actor anchor, event contract, physics or Director source was modified. Runtime integration remains explicitly unapproved.

**SOURCE DIAGNOSIS — CONFIRMED:** The approved architecture master `experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png` is a flattened 941×1672 image: facade, windows, old rail pixels and lighting are fused. It does not expose an editable East Lower deck. The previous 04F-10 SVG and four-bay plan were used as a starting reference, then re-registered to the current source support geometry. Its illustrative human figures were not used.

**IN-CONTEXT DESIGN PROPOSAL:** Added `design/04f-10b-in-context-balcony-design/`. Its static browser page composites a local East Lower replacement over a saved default-facade scene capture. Five editable SVG sources separate the bounded substrate, rear wall/windows, isometric deck, structural fascia and single foreground rail. The proposed bay follows current art polygon `[(690,387),(941,437),(941,504),(690,454)]` in the 941×1672 reference frame, below the neighboring East Upper rail and above the current bar. The visible proposal deck uses the whole existing art polygon (67 reference pixels of projected depth); the runtime support quad and world anchors remain unchanged.

**ACTUAL CUSTOMER SPRITES / ALIGNMENT:** The page imports the existing actor-to-design catalog, motion rig, circular portrait renderer and current role projection. Actor 8 is Lumi Starfall (`fantasy-fairy`) at world `(25,19)`; actor 12 is Juno Slate (`modern-clubwear`) at `(25,22)`. Both use the existing body and portrait PNGs and balcony scale `0.68`. Current projected feet are `(715.10,435.68)` and `(865.70,465.68)` reference pixels; 1080×1920 feet are `(820.73,500.31)` and `(993.58,534.76)`. The current front-rail datum is 11.26 reference pixels in front of each foot. See `calibration.json` and the separately captured geometry diagnostic. No world coordinates were shifted.

**BROWSER EVIDENCE:** Static board URL: `http://127.0.0.1:8797/design/04f-10b-in-context-balcony-design/mockup.html`. Final captures were rendered in the local browser and accepted by the design-only capture endpoint at their declared dimensions: mockups 1080×1920 and 360×640; close-up 1080×909; alignment diagnostic 1080×909; same-view comparisons 2160×1920 and 2160×909. Files are in `design/04f-10b-in-context-balcony-design/evidence/`. The exact source and asset hashes are in `source-identity.json` (`local-04f10b-a3ffd59be93c854890e7658a`).

**CAPTURE PROVENANCE LIMIT:** The recovered runtime preview stayed default-off. Its built-in capture button returned `Failed to fetch`, so the full-view 1080×1920 comparison background is the preserved default-facade 04F-09 “before” browser capture, not a newly saved 1080 capture of the current tab. The 360×640 design background is the fresh 04F-10 recovered default-off capture. This does not change the static design output dimensions, but the 1080 background's source-time difference is material and owner review should account for it.

**VERIFICATION:** The static board loaded the current source modules and all required PNG/SVG inputs in the browser. The local receiver rejected overwrites and checked PNG signature plus exact dimensions before saving each final artifact. Independently checked saved PNG dimensions with System.Drawing. No runtime regression suite or physics test was run because no runtime source changed; performance and full-suite status are **NOT ASSESSED** for this design mission.

**VISUAL SELF-ASSESSMENT: REVISE / OWNER REVIEW REQUIRED.** The design places the actual characters on a visible deck, behind one foreground rail, and ties the deck/fascia to the existing wing datums. At normal 360×640 scene scale, the balcony detail is small and the 1080 comparison base is historical; I do not claim visual acceptance. The source artwork remains a static replacement concept, not decomposed original production source art.

**CHANGED PATHS FOR 04F-10B:** `CHECKPOINT.md` and new `design/04f-10b-in-context-balcony-design/` files only. The directory contains the static mockup, local capture helper, calibration/source-identity data, editable SVG layers, inventory/readme, and evidence captures. Two first-pass screenshots are retained under `evidence/iterations/` and are labeled REVISE; they are not final evidence. All other dirty work was preserved.

**STATUS:** **IMPLEMENTED** — design-only East Lower contextual proposal with actual actors 8/12 and editable layers. **TESTED** — local browser render, alignment output, six exact-dimension PNG captures and hash inventory. **OWNER-REVIEW** — required; not yet approved. **BLOCKED** — runtime integration is gated on the owner's explicit visual approval. **NEXT READY** — owner reviews the static proposal board and close-up; no runtime integration or replication is authorized before approval.

---

## Latest mission — 04F-VISUAL-ARCHITECTURE-RESET-10

**Updated:** 2026-11-19 (Asia/Bangkok)

**OWNER VERDICT ON 04F-09: REJECTED.** The owner found the East Lower deck protruded from the building and did not belong visually. This rejection supersedes the prior 04F-09 pending/self-review status.

**GATE 1 — SAFE RECOVERY: IMPLEMENTED / BROWSER VERIFIED.** The rejected art remains in its isolated experiment and assets. The existing `composition` configuration is now opt-in for this mission (`composition=on`); no parameter and `composition=off` both show the earlier flattened facade. The primary preview was reloaded at `?mission=04f-east-lower-authored-art-proof-09&seed=409&flow=C&zone-profile=balanced&target-spacing=0.5&physical-actors=100&composition=off&run=10`; the 04F-09 toggle was unchecked. Runtime status showed 99 NPCs / 100 capacity and zero sampled world/floor violations. Fresh recovered baseline capture: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png`.

**EVIDENCE HANDLING NOTE.** The first recovery capture used the old 04F-09 `after-360x640` filename. That file was immediately re-created by a second browser run with `composition=on` in a temporary tab. It now contains a new capture of the rejected composition, not the byte-identical pre-reset capture. The new baseline is preserved separately under the reset-specific name above. No experiment sources or assets were deleted.

**GATE 2 — SHARED ARCHITECTURE PLAN: DRAFTED.** `design/balcony-architecture-reset-10/four-bay-architecture-plan.md` defines one recessed, facade-datum-aligned bay system mirrored/repeated across West Upper, West Lower, East Upper and East Lower. Proportions are normalized proposal ratios because the approved source (`experiments/full-environment-asset-rebuild-01/assets/architecture-layer.png`, 941×1672) is flattened and supplies no source dimensions or independent wall/deck/rail surfaces.

**GATE 3/4 — EAST LOWER EDITABLE PROPOSAL: DRAFTED / OWNER REVIEW REQUIRED.** `design/balcony-architecture-reset-10/east-lower-proposal-layers.svg` has separately editable named groups for rear wall, windows, inset deck, fascia, one front railing and foreground trim. `east-lower-integrated-concept.png` is a generated contextual art proposal with two illustrative standing guests; it is not production-ready, not a matched runtime composite and not integrated in the preview. Its guest scale and smoother painted detail are not calibrated to the tiny runtime characters or the master pixel density. The SVG is a geometric editability proof, not final club artwork. `proposal-board.html` places the fresh 360×640 recovered runtime beside the contextual proposal and editable geometry. Mobile readability of the proposed architecture is **NOT ASSESSED**. The live preview remains on the flattened facade.

**VERIFIED:** `node --check experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` passed. `node --test experiments/standing-club-100-physics-entrance-04/preview/east-lower-authored-art-proof-09.test.mjs` passed 5/5; those are historical 04F-09 asset/anchor tests and do not validate the new design proposal. SVG XML parsed and the six required independent group IDs were found. The proposal board loaded in the local browser and its mobile baseline and concept panels were visually inspected. This mission did not run the full regression suite or measure performance.

**OPEN:** The four-bay plan and East Lower art remain owner-review proposals. No art was wired into runtime. The historic 185-test coverage gap and 04F-08 DJ articulation/performance gaps remain open. Do not replicate the proposal, integrate it into the owner preview, or claim visual approval before explicit owner review.

**Source identity:** HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; `preview/scene.mjs` SHA-256 `090AD87989E148801527665FC32077A379ACE3D55C825143019030C224F6E4B5`; proposal SVG SHA-256 `C980FDA03E6EF1B0F010808BDB0CDCA11E84EFC96001C640E337A447B0432C26`; concept PNG SHA-256 `2EF359580ABDDDFD42A8D3ACC42FAD38493C800DB2E068EA32412B3EF6946C6F`. Existing unrelated dirty work was preserved.

**Changed paths for 04F-10:** `CHECKPOINT.md`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` (04F-09 query default now off; explicit `composition=on` remains); `design/balcony-architecture-reset-10/README.md`; `design/balcony-architecture-reset-10/four-bay-architecture-plan.md`; `design/balcony-architecture-reset-10/layer-ownership-map.md`; `design/balcony-architecture-reset-10/east-lower-proposal-layers.svg`; `design/balcony-architecture-reset-10/east-lower-integrated-concept.png`; `design/balcony-architecture-reset-10/proposal-board.html`; `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-visual-architecture-reset-10-recovered-baseline-composition-off-360x640.png`. The old `ncc-04f-east-lower-authored-art-proof-09-100-after-360x640.png` evidence path was regenerated as documented above.

**STATUS:** **IMPLEMENTED** — safe default-off recovery and design-only East Lower/four-bay proposal. **TESTED** — source syntax, existing focused 04F-09 suite (5/5), SVG group/XML check, and browser default-off preview. **OWNER-REVIEW** — required for all proposed art and architecture. **VISUAL SELF-ASSESSMENT: REVISE / PROPOSAL ONLY** — actor scale, pixel density, mobile readability and full-club composition are not proven by this concept. **BLOCKED** — runtime integration and replication are approval-gated. **NEXT READY** — owner reviews the local proposal board and recovered preview; wait for approval before any integration or replication.

---

## Historical mission — 04F-EAST-LOWER-AUTHORED-ART-PROOF-09

**Updated:** 2026-11-19 (Asia/Bangkok)

**OWNER REVIEW: REJECTED (superseded by 04F-10).** The owner determined that the deck protruded and did not belong visually to the building. The prototype remains preserved as experiment history only; it is opt-in and disabled by default in the owner preview.

**ROOT CAUSE — CONFIRMED:** The original 941×1672 architecture source is flattened; East Lower's lower windows/facade and old rail pixels are not independently editable, and no usable deck plane is present. Earlier corrections layered rails over that raster, which preserved conflicting pixels and did not establish a credible guest standing surface.

**IMPLEMENTED — EAST LOWER ONLY:** Added editable source layers under `experiments/standing-club-100-physics-entrance-04/preview/assets/east-lower-authored-art-proof-09/source/`: an SVG cutout/substrate, separate rear wall/windows, isometric deck/fascia and one foreground rail PNG, plus a concept source, manifest and authoring notes. The preview draws substrate → rear wall/windows → deck/fascia → existing guests → one rail. It retains Director actor IDs 8 `(25,19)` and 12 `(25,22)` without changing their world positions, and leaves the other balcony bays, DJ, support physics and simulation unchanged. 04F-08 trace-label precedence was preserved after the first preview-suite run exposed one compatibility assertion.

**RUNTIME EVIDENCE:** Final-source same-camera before/after focus captures and full-scene 360×640 / 1080×1920 captures are in the preview evidence folder. Separate debug-off/on captures show the deck polygon, fixed foot anchors, sill and rail. The 12-second 360×640 browser WebM and trace match source revision `local-18ead47c60c3bea69e9b40df67742b45983dc21cda5b7a045056e086b27e01de`; the motion recording has the geometry guides enabled, while the clean stills have them off. Trace coverage is 119/120 expected samples (`aligned: true`), 99 actual actors / 100 configured capacity (no mock viewer), all 8 balcony roles present, and 0 sampled collision, grounding or support violations. Actors 8 and 12 each had 0 world-position and projected-foot drift; both remained grounded at elevation 1 with valid authored-deck anchors.

**PERFORMANCE — CAPTURED WINDOW ONLY:** The 12-second browser recording measured frame-interval p50/p95/p99 `16.7/16.8/50.0 ms`, render `6.6/10.8/14.1 ms`, and peak sampled heap `79.3 MB`. This is not a sustained-FPS claim; the broader 04F-08 frame-gap, performance and heap investigation remains open.

**TESTED:** Focused `node --test --test-reporter=tap east-lower-authored-art-proof-09.test.mjs`: **5 passed**. Full isolated preview `node --test --test-reporter=tap`: **101 passed, 0 failed**. The initial 100/101 run found a 04F-08 trace-label assertion; the payload label ordering was corrected and the full rerun passed. The prior 185-test discovery is not reproduced by the current 101-test suite; historical coverage equivalence remains **NOT ASSESSED**. Source identity covers 45 inputs; recomputed SHA-256 values had **0 mismatches** and the revision formula matched. Full repository suite was not run for this mission.

**CHANGED FILES:** `CHECKPOINT.md`; preview `scene.mjs`, `index.html`, `capture-server.py`, `east-lower-authored-art-proof-09.mjs`, `east-lower-authored-art-proof-09.test.mjs`, `east-lower-authored-art-proof-09-source-identity.ps1`, `east-lower-authored-art-proof-09-source-identity.json`; new asset manifest/notes and source layers under `preview/assets/east-lower-authored-art-proof-09/`; final-source screenshots, 12-second WebM, trace and TAP receipt under `preview/evidence/`. Unrelated dirty work was preserved. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; no Git write operations were performed.

**STATUS:** **IMPLEMENTED** — separate editable candidate layers and one-bay renderer integration. **TESTED** — focused and full preview tests pass; final-source browser evidence captured. **OWNER-REVIEW: REVISE / PENDING** — the composition materially changes the flattened bay, but rail/fascia weight and left-side plant proximity remain visual review points. **BLOCKED** — owner visual acceptance remains pending; historical test parity and 04F-08 DJ/performance gaps stay open. **NEXT READY** — owner reviews East Lower only; make no changes to other bays or DJ until requested.

---

## Latest mission — 04F-SEMANTIC-LAYER-AND-DJ-PROOF-08

**Updated:** 2026-11-18 (Asia/Bangkok)

**OWNER REVIEW: REVISE / PENDING.** Fresh final-source browser captures are available, but the East Lower guests still read as being too close to the window/rail composition, and the DJ performance still relies on cross-faded whole-body pose images rather than coherent joint articulation. Do not expand the balcony work to the other three bays until the owner reviews this East Lower + DJ proof.

**SOURCE IDENTITY:** `local-99d5bb2ef6d374e4b70f35e66400816ea2987c0d7807c14efeebc290b4cfbb7d`, Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot. The identity manifest covers 23 inputs; recomputed SHA-256 values had 0 mismatches and the revision formula matched. Screenshots and motion trace were recaptured from this source after the capture-trace mission label correction. Existing unrelated dirty work was preserved.

**GATE 1 — ROOT CAUSE CONFIRMED:** The source architecture is a flattened 941×1672 image; the original East Lower wall/windows, floor edge and railing are not independently editable. Valid elevation/support data alone cannot establish that feet visually contact a deck or sit behind its rail. This is an artwork/composition limitation as well as a layer-order issue. The candidate masks and redraws a wall patch and adds named deck/fascia, trim and one rail, but neighboring facade artwork remains flattened and the result still reads as a reconstruction. For DJ, the former stage/console composition was also flattened. The new stage and console are separate layers; the remaining arm/pose issue comes from pose artwork/rigging, not only Z sorting.

**IMPLEMENTED — BOUNDED CANDIDATE:** East Lower only uses the order `rear wall/windows → deck/fascia → building trim → fixed guests → one foreground rail`; its two guests are Director-owned actors 8 and 12 at fixed mission anchors `(24,19)` and `(24,22)`. The original general assignment remains `(25,19)` and `(25,22)` outside this preview override. DJ actor 4 remains fixed at world `(21,21)`; the candidate composes `rear-stage background → stage floor → mixer equipment → DJ → console front`. Five authored pose states (neutral, mixer hand, adjust controls, audience gesture, return neutral) cross-fade on one foot line. No shared WorldDirector contract or simulation authority was added. The frames are full-body images, not shoulder/elbow/wrist rig parts; true anatomical articulation is **NOT IMPLEMENTED / NOT ASSESSED**.

**VISUAL RESULT — REVISE:** Matched BEFORE/AFTER screenshots use the same paused 100-actor state, camera, crop and scale with only the candidate composition toggle changed. The after DJ booth is more layered, but the still image does not prove natural arm articulation. East Lower remains visually unacceptable: the guests still appear too close to facade/window/rail elements and the replacement reads as a patch over flattened architecture. Numerical grounding is not treated as visual acceptance. No owner approval is claimed.

**BROWSER EVIDENCE:** Source-matched 360×640 and 1080×1920 captures, East Lower and DJ-focus pairs, separate East Lower debug-off/on images, a continuous 60-second 360×640 WebM and aligned trace are in `experiments/standing-club-100-physics-entrance-04/preview/evidence/`. PNG headers verify requested physical dimensions. The final video trace reports seed 409 / flow C, 100 actors (99 NPC + 1 mock viewer), 600/600 aligned motion samples over 60.000 simulated seconds, 1,263 activity transitions, 78 counterflow events, 100/100 actors rendered in every recorded frame, 0 missing-asset frames, 0 hidden frames, 0 sampled collision violations, 0 grounding violations and 0 ground-support violations. Maximum observed frame interval was 66.8 ms. These runtime diagnostics do not establish visual correctness.

**PERFORMANCE — MEASURED, NOT A SUSTAINED-FPS CLAIM:** Separate uncaptured 30.017 s window (1,744 intervals): interval p50/p95/p99 `16.7/16.8/33.4 ms`; render `5.8/8.2/10.6 ms`; frame work `11.5/24.6/35.3 ms`; Director step `0.5/1.9/3.3 ms`; heap p50/peak `128.6/155.8 MB` (29 samples). Captured 60.007 s window (3,563 intervals): interval `16.7/16.8/16.9 ms`; render `5.9/8.5/10.2 ms`; frame work `11.7/21.0/27.6 ms`; Director step `0.4/1.9/3.2 ms`; heap p50/peak `74.1/146.8 MB` (59 samples). Captured maximum frame gap was 66.8 ms. The sprite-frame cache recorded 1,633 evictions (1,590 dance, 43 walk) with capacity 2,400. These single matched-workload windows do not close the previously open frame-gap, simulation-lag or heap-spike investigation; no sustained 60 FPS claim is made.

**TESTED:** Focused mission tests: 5/5 passed. Full isolated-preview suite: 96/96 passed. Full available repository suite: 199/199 passed. Historical 04F-05 discovery listed 185 test titles; 82 titles match the current preview discovery, 103 historical titles are absent, and 14 current titles are additional. Title overlap does not prove equivalent coverage; those 103 historical cases remain **NOT ASSESSED** by current discovery. TAP receipts are retained in the preview evidence directory.

**CHANGED FILES:** `CHECKPOINT.md`; preview `scene.mjs`, `index.html`, `capture-server.py`, `semantic-layer-and-dj-proof-08.mjs`, `semantic-layer-and-dj-proof-08.test.mjs`, `semantic-layer-and-dj-proof-08-source-identity.ps1`, `semantic-layer-and-dj-proof-08-source-identity.json`; isolated preview support updates to `physics-config.mjs` and `club-space-roles.mjs`; assets `assets/semantic-layer-and-dj-proof-08/east-lower-backwall.png`, `east-lower-deck.svg`, `east-lower-front-rail.svg`, `east-lower-building-trim.svg`, `dj-stage-floor.svg`, `dj-mixer-deck.svg`, `dj-console-front.svg`, `dj-mixer-hand.png`, `dj-adjust-controls.png`, `dj-audience-gesture.png`. Evidence files include `ncc-04f-semantic-layer-and-dj-proof-08-100-{before,after}-{360x640,1080x1920}.png`, matched East Lower and DJ-focus pairs at both sizes, East Lower debug-on/off pairs, `ncc-04f-semantic-layer-and-dj-proof-08-100-semantic-layer-and-dj-proof-08-motion.webm`, its `.trace.json.gz`, and the focused/preview/repository TAP receipts.

**STATUS:** **IMPLEMENTED** — candidate semantic layers and bounded DJ pose playback exist. **TESTED** — 5 focused + 96 preview + 199 repository tests pass; final-source browser evidence is captured. **OWNER-REVIEW: REVISE / PENDING** — East Lower integration and DJ anatomy are not visually accepted. **BLOCKED:** no external dependency; the current candidate does not meet visual acceptance. **NEXT READY:** owner reviews only East Lower and DJ evidence; revise within this one-bay/booth scope if directed. Do not expand the other balconies.

---

## Latest mission — 04F-BALCONY-REAL-DECK-PROOF-07

**Updated:** 2026-11-18 (Asia/Bangkok)

**OWNER REVIEW:** Pending. The previous owner result for 04F-06 was **REVISE**. This mission builds one East Lower prototype and presents new evidence; it does not claim owner visual acceptance or authorize work on the other three bays.

**SOURCE IDENTITY:** `local-fd18abefe2ff0f08087efb4702ff4cde76ab07e54c2ef95570868cd5b624209a`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot. The identity covers 68 source files and 61 runtime assets. Recomputed source and asset SHA-256 values had **0 mismatches**, and the revision formula matched. The existing local 04E owner-visible defect r9 image was reviewed as historical evidence; no new owner markup was attached to this mission.

**ROOT CAUSE — CONFIRMED:** The 04F-06 facade source (`architecture-integrated.png`, 941×1670) is flattened; East Lower had no independent walking surface or structural deck edge. Its registered rail base was at `v=0.82`, approximately 12 source pixels behind the visible outer edge at `v=1.0`. Director-owned guest feet were only 6–12 source pixels behind that old rail base, so they read as standing on the railing. The scene had no authored deck plane to show the guests standing between rear wall and front edge. The original rear wall/windows remain flattened source art.

**IMPLEMENTED — EAST LOWER ONLY:** Added editable `assets/balcony-real-deck-proof-07/east-lower-deck.svg` (opaque isometric floor, tiles, rear joint and structural fascia) and `east-lower-front-rail.svg` (one open-baluster foreground railing aligned to the deck's actual outer edge). Added the layer/geometry/anchor manifest and `balcony-real-deck-proof-07.mjs`. `scene.mjs` draws the deck below actors and restores one target-bay rail after them; its presentation geometry is cloned so the authoritative support surface is unchanged. The other three bays, Director state, actor assignments, world physics, doors, guards, BAR reservations, lighting and camera were not changed. Existing East Lower Director guests remain IDs 8 `(25,19)` and 12 `(25,22)`.

**TESTED — FOCUSED, REGRESSION AND RUNTIME:** Focused `node --test --test-reporter=tap balcony-real-deck-proof-07.test.mjs`: **4 passed, 0 failed**. Established preview command `node --test --test-reporter=tap`: **91 passed, 0 failed, 0 skipped** (29.10 s). Historical suite reconciliation: 04F-05 recorded 185 titles; 04F-06 discovered 87, of which 82 title-match 04F-05, 103 historical titles are absent, and 5 are new. 04F-07 discovers 91: the same 82 historical titles plus 9 titles absent from 04F-05 (the prior 5 and 4 new focused tests). The 103 absent historical cases are **NOT ASSESSED** by current test discovery; the historical 185 result is not represented as a current pass.

Fresh final-source browser trace: 100/100 physical actors, all 8 balcony roles present, 121/121 aligned motion samples over the 12-second recording, 360×640 video output, no asset failures or browser console errors, and zero sampled collision, grounding or runtime-diagnostic violations. The 8 balcony actors' XY positions had **0 drift** across the trace; all remained grounded with valid deck anchors. East Lower guests IDs 8 and 12 were at elevation 1 with fixed anchors. Debug guides were off in the final motion recording.

**MATCHED VISUAL EVIDENCE:** Before/after was captured in one paused 100-actor browser state, same wide camera, crop and scale; only the East Lower prototype toggle changed. Fresh PNG dimensions were header-verified at 360×640 and 1080×1920. Debug-off and debug-on pairs are separate. See the matched close-up, full-size screenshots, geometry diagnostic, motion video and trace under `experiments/standing-club-100-physics-entrance-04/preview/evidence/`:

- `ncc-04f-balcony-real-deck-proof-07-100-east-lower-matched-before-after.png`
- `ncc-04f-balcony-real-deck-proof-07-100-east-lower-before-closeup.png`, `...-after-closeup.png`, and `...-debug-on-closeup.png`
- `ncc-04f-balcony-real-deck-proof-07-100-before-{360x640,1080x1920}.png` and `...-100-after-{360x640,1080x1920}.png`
- `ncc-04f-balcony-real-deck-proof-07-100-east-lower-debug-{off,on}-{360x640,1080x1920}.png`
- `ncc-04f-balcony-real-deck-proof-07-100-balcony-real-deck-proof-07-motion.webm` and `...-trace.json.gz`
- Four 30-second A/B render traces (`...-perf-{baseline,prototype}-run-{01,02}-trace.json.gz`) and `ncc-04f-balcony-real-deck-proof-07-performance-ab.md`

**PERFORMANCE — REPEATED, UNCOVERED WINDOWS:** Same source, seed 409, wide camera, 100 actors, 1080×1920 canvas, lighting off, debug off. Baseline frame interval p50/p95/p99: A1 `49.9/83.3/97.8 ms`, A2 `66.8/116.5/133.3 ms`; prototype B1 `49.9/83.3/100.0 ms`, B2 `50.0/100.0/116.8 ms`. Render p95 was A `18.9/22.5 ms`, B `18.6/20.7 ms`; Director p95 was `2.6–2.9 ms`. The repeated windows overlap and fluctuate; no performance improvement or regression is attributed to the prototype. The captured 12-second run measured frame interval `50.0/66.9/83.3 ms` p50/p95/p99 and render p95 `19.6 ms`; JS heap start/end/peak was `130.9/142.8/142.8 MB`. **The broader frame-gap and memory regression remains OPEN.** No 60 FPS claim is made.

**VISUAL LIMITATION:** The close-up materially changes East Lower by adding a textured floor plane, structural fascia and one front rail while retaining two guests on the registered deck. Its rear wall/windows are still the flattened 04F-06 facade; the bay is a layered reconstruction, not recovered original editable architecture. Whether the result now reads as integrated is **OWNER-REVIEW / NOT YET ACCEPTED**.

**CHANGED FILES:** Root `CHECKPOINT.md`; preview `scene.mjs`, `index.html`, `capture-server.py`, `balcony-real-deck-proof-07.mjs`, `balcony-real-deck-proof-07.test.mjs`, `balcony-real-deck-proof-07-source-identity.ps1`, `balcony-real-deck-proof-07-source-identity.json`; and the three new East Lower asset files listed above. New screenshots, video, traces, full TAP receipt and performance summary are in preview `evidence/`. Pre-existing unrelated dirty work was preserved; no Git stage, commit, push, PR, merge, deployment or LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — one East Lower art prototype and isolated toggle. **TESTED** — 4 focused + 91 current suite; final-source screenshots, debug views and motion trace. **OWNER-REVIEW:** pending; no visual acceptance claim. **BLOCKED:** no technical blocker; owner review is the stopping gate. **NEXT READY:** owner reviews this single bay only; do not change the other three bays until approved.

---

## Latest mission — 04F-BALCONY-ART-INTEGRATION-06

**Updated:** 2026-11-18 (Asia/Bangkok)

**OWNER REVIEW:** The prior owner result remains **REVISE**. This work closes a verified renderer alignment defect and refreshes evidence; it does not claim owner visual acceptance.

**SOURCE IDENTITY:** `local-c1ae6f05c0d2acdfcbf17a2d6ccc213cbf07851958fa7ba89ab0df4e6508e3f7`. Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot. The actual generated source revision is recorded in `experiments/standing-club-100-physics-entrance-04/preview/balcony-art-integration-06-source-identity.json` (62 source files, 59 runtime assets). No Git write operations were performed.

**ROOT CAUSE — CONFIRMED:** The integrated 941×1670 architecture raster was drawn at native size while the floor, actors, anchors and scene layers used the canvas reference transform (1080×1920: approximately 1.148×). That made the replacement balcony art fail to line up with its registered rails and actors. `drawIntegratedBalconyArchitecture` now applies the same `scaleX/scaleY` transform passed from `scene.mjs`. The four-bay image remains a replacement composition assembled from the approved flattened scene source; original editable architectural layers were not available.

**IMPLEMENTED:** Kept the existing four-bay composition and fixed its renderer transform. The replacement wing art includes rear facade/windows, deck surface and structural edge. Foreground rail pixels are split from that exact replacement image and restored after actors for occlusion; the renderer does not add a second offset rail geometry. The eight existing Director-owned actors remain fixed at their assigned world XY and elevation, with in-place reactions only. No Director, navigation, collision, door, guard, bar, lighting or camera contracts changed.

**TESTED — REGRESSION AND RUNTIME:** Focused `balcony-art-integration-06.test.mjs`: **5 passed, 0 failed**. Full preview suite: **87 passed, 0 failed, 0 skipped** (38.04 s). Fresh 100-actor capture: 99 NPCs plus one mock viewer, 100/100 actors in all 1,541 visibility samples, all 8 balcony roles present at fixed anchors, zero sampled collision, grounding or support violations, zero runtime diagnostics and zero browser console errors. The 60.07-second wall-clock video covered 55.47 simulated seconds; other captures covered 53.53–56.97 simulated seconds because the browser capture fell behind real time. Captured motion traces were aligned to their capture windows.

**EVIDENCE DIRECTORY:** `experiments/standing-club-100-physics-entrance-04/preview/evidence/`.
Screenshots: `ncc-04f-balcony-art-integration-06-100-after-360x640.png` (360×640), `ncc-04f-balcony-art-integration-06-100-after-1080x1920.png` (1080×1920), plus `ncc-04f-balcony-art-integration-06-100-debug-on-360x640.png` and `...-100-debug-on-1080x1920.png`.
Correctly framed debug-off comparison: `ncc-04f-balcony-art-integration-06-100-corrected-four-balconies-before-after.png`. Anchor diagnostics: `ncc-04f-balcony-art-integration-06-100-debug-on-1080x1920.png`.
Integrated debug-off recording and trace: `ncc-04f-balcony-art-integration-06-100-balcony-art-integrated-debug-off-motion.webm` and `ncc-04f-balcony-art-integration-06-100-balcony-art-integrated-debug-off-trace.json.gz`. Four-condition comparison videos/traces and both TAP receipts are in this directory.

**PERFORMANCE — CAPTURED FACTORIAL ATTEMPT:** All four runs used source `local-c1ae6f05c0d2acdfcbf17a2d6ccc213cbf07851958fa7ba89ab0df4e6508e3f7`, seed 409, flow C, 100 actors, 1080×1920 renderer and 360×640 recorded video. Values below are frame interval p50/p95/p99 in ms; p95 render and Director step are included for context.

| Composition / guides | Frame interval p50/p95/p99 | Render p95 | Director p95 | Heap p50 / peak | Long-gap frames; max gap |
|---|---:|---:|---:|---:|---:|---:|
| 05 baseline / off | 33.3 / 83.5 / 116.6 | 76.5 | 2.4 | 58 / 88 MB | 46; 2083.5 ms |
| 05 baseline / on | 33.3 / 83.3 / 116.8 | 20.7 | 2.8 | 51 / 1183 MB | 35; 1666.5 ms |
| Integrated / off | 33.3 / 67.0 / 116.6 | 19.5 | 2.9 | 195 / 234 MB | 22; 1449.9 ms |
| Integrated / on | 33.4 / 116.7 / 166.7 | 34.5 | 2.8 | 727 / 804 MB | 98; 1350.2 ms |

The prior 49.6 ms p95 was not reproduced. Large frame gaps and heap variation across these recordings prevent causal attribution to the debug overlay or composition change; the reason remains **NOT ASSESSED**. These are captured-mode measurements, and no 60-FPS claim is made. Four videos/traces and the focused/full test receipts are retained in the same evidence directory.

**VISUAL STATUS — REVISE:** The corrected crop pairs show a single aligned rail layer per deck and actors’ support points are inside their assigned deck zones, 11.256 px behind the registered rail base; no floating or wall-standing actor was reproduced. The new composition is still raster art patched into a flattened master, and the before/after crops are visually similar at the overall composition scale. Whether that now reads as integrated architecture rather than a reconstructed patch remains an owner visual decision. No claim of acceptance is made.

**CHANGED SCOPE:** `preview/balcony-art-integration-06.mjs`, `preview/scene.mjs`, `preview/balcony-art-integration-06.test.mjs`, `preview/index.html`, the 04F-06 source identity, the balcony asset set/manifest, fresh evidence files, `CHECKPOINT.md` and `MISSION-STATUS.md`. The experiment remains isolated; all unrelated dirty work was preserved.

**STATUS:** **IMPLEMENTED** — shared reference transform and current four-bay layer composition. **TESTED** — 5 focused + 87 full tests, fresh 100-actor browser capture, screenshots, traces and video. **OWNER-REVIEW: REVISE** — visual approval remains pending. **BLOCKED:** no technical dependency; owner review is the stopping gate. **NEXT READY:** owner reviews the open local preview and four-bay close-ups; stop before new missions.

---
# NO CHILL CLUB — Current Checkpoint

## Latest mission — 04F-BALCONY-ARCHITECTURE-AND-PLACEMENT-05

**Updated:** 2026-11-18 (Asia/Bangkok)

**SOURCE IDENTITY:** `local-ec97c00f17ca8c3aa4f6db441dffc51841e7052989bad4e924072151b0f9224b`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local tree. The source-identity manifest includes the changed renderer, geometry, debug, tests and runtime assets; independent SHA-256 recomputation found 0 missing or mismatched entries. The Director, role anchors, actor assignments and shared contracts were not changed.

**ROOT CAUSE — CONFIRMED IN THE RENDERER:** The four balcony sections were a flattened facade image with no independent deck or front-railing layers. Numerical raised-floor support was valid, but the rendered feet were projected over windows/facade. The prior “deck” patch covered the baked original rail, and a clipped replay of the flattened fascia appeared below the guests. Therefore, guests had no visible standing surface or foreground rail crossing their lower bodies. The owner's exact marked-up screenshot was not present in the accessible workspace; the comparison uses the prior 04F runtime screenshot and the requested four facade regions. This visual comparison is not attributed to the unavailable marked-up image.

**IMPLEMENTED — FOUR REALISTIC BALCONY COMPOSITIONS:** Added an inset deck surface and a separate foreground rail for west upper, west lower, east upper and east lower. The new layer order is facade/windows → deck → Director-owned balcony guests → section-specific front rail → foreground trim. Rail drawing is limited to its balcony section; it is not forced above every actor globally. Each section now exposes separate art, deck, usable-area and rail geometry. Guests retain the existing eight fixed Director anchors; no corrective teleport, route, occupancy relocation or root drift was added. Balcony character scale remains `0.68` for these 04F roles. Owner-only geometry debug shows section/deck polygons, usable zones, actor IDs/feet/world coordinates, elevation and rail edges; it is unchecked and hidden by default.

| Actor IDs | Section | Fixed world XY | Elevation | Projected foot at 1080×1920 |
|---|---|---:|---:|---:|
| 5, 9 | West upper | (13,25), (16,25) | 2 | (53.6,353.7), (187.5,310.9) |
| 7, 11 | West lower | (15,23), (17,23) | 1 | (71.4,463.7), (190.5,418.5) |
| 6, 10 | East upper | (25,13), (25,16) | 2 | (740.2,306.9), (890.8,354.9) |
| 8, 12 | East lower | (25,19), (25,22) | 1 | (715.1,405.4), (865.7,462.4) |

Every actor stayed at its assigned surface and anchor. The runtime reports 8/8 valid deck anchors, support surface/elevation agreement, and a 9.24 px foot-to-rail-base offset; the 24 px foreground rail band crosses the lower body. The 60-second browser samples retained fixed balcony XY while in-place gestures continued. Actor pass-through, ground-floor soft occupancy, world collision, entrance, guards, BAR, character catalog, lighting and camera behavior were preserved.

**TESTED — REAL BROWSER / CAPACITY:** Opened the current local renderer and verified the 20-actor case (19 NPCs + mock viewer) and 100-actor case (99 NPCs + mock viewer). All 8 balcony guests remained present in the 100-actor case. A continuous final-source browser capture ran for **60.067 s** at 360×640 output while the main renderer was 1080×1920. The aligned trace contains 600 of 601 expected 0.1 s motion samples, 1,249 activity transitions and 52 counterflow events. It recorded 100/100 Director actors visible/drawn in all 2,414 render samples; zero hidden, offscreen, missing-asset or draw-call-mismatch frames; one scheduling gap with a 100.1 ms maximum. Runtime diagnostics were empty. Collision checks: 10,020 samples, 0 violations. Grounding/support checks: 1,001,569 checks, 0 violations. Door visual/collider panel ranges match in recorded states; the anti-crush sequence was not independently replayed for this balcony-only mission.

Captured 100-actor browser timing, p50/p95/p99: frame interval **16.8/49.6/50.3 ms** (n=2,414); renderer **10.5/14.9/17.9 ms** (n=2,414); frame work **21.4/38.6/52.4 ms** (n=2,414); Director step **0.5/2.4/4.1 ms** (n=1,802). JS heap p50 **67.0 MB**, peak **153.8 MB**. These are captured-mode measurements; no 60-FPS claim is made. The trace identifies the exact source revision above.

**REGRESSIONS:** Focused balcony/space/grounding suite: **25 passed, 0 failed, 0 skipped**. Full available preview suite: **185 passed, 0 failed, 0 skipped**. Full TAP receipt: `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-balcony-architecture-and-placement-05-full-node-test.tap.txt`.

**VISUAL EVIDENCE:** PNG headers were verified at exact 360×640 and 1080×1920. Fresh 100-actor debug-off and debug-on captures are `ncc-04f-balcony-architecture-and-placement-05-100-debug-off-{360x640,1080x1920}.png` and `...-debug-on-{360x640,1080x1920}.png`. The prior-runtime/final-runtime four-section comparison is `ncc-04f-balcony-architecture-and-placement-05-before-after-four-sections.png`; its “before” crops are historical 04F runtime captures, not the unavailable owner-annotated screenshot. Four fresh close-ups are `...-100-after-{west-upper,west-lower,east-upper,east-lower}.png`; four corresponding `...-100-before-...` crops are provided. The 20-actor captures are `...-20-before-{360x640,1080x1920}.png`. Continuous 100-actor gameplay and its trace are `ncc-04f-balcony-architecture-and-placement-05-100-balcony-architecture-and-placement-05-motion.webm` and `...-trace.json.gz`.

**CHANGED SOURCE FILES:** `experiments/standing-club-100-physics-entrance-04/preview/{scene-support.mjs,balcony-composition.mjs,scene.mjs,index.html,capture-server.py,balcony-stationary-visual-fix-04.test.mjs,club-space-roles.test.mjs,balcony-architecture-and-placement-05.test.mjs,balcony-architecture-and-placement-05-source-identity.ps1,balcony-architecture-and-placement-05-source-identity.json}` and this checkpoint. The added evidence files are listed above. Existing unrelated dirty work was preserved; no Git stage, commit, push, PR, merge, deployment or real LIVE connection occurred.

**STATUS BY GATE:** **IMPLEMENTED** — separate deck, usable zones, foreground rails, fixed anchors and opt-in debug overlays across all four balcony sections. **TESTED** — 20/100 browser cases, 60-second 100-actor capture, 25 focused and 185 full tests; no sampled collision or support violations. **OWNER-REVIEW** — pending; this correction substantially improves visible deck/rail grounding, but the owner must judge the actual full scene and character-to-facade fit. The original annotated screenshot was unavailable, and the reconstructed balcony surfaces/rails are a localized visual composition over flattened architecture rather than recovered editable source art. **BLOCKED** — no local implementation blocker; final visual acceptance remains with the owner. **NEXT READY** — owner reviews the four-section before/after, debug overlays and runtime preview; stop here until that review.

## Latest mission — 04F-CUSTOMER-RUNTIME-QUALITY-03

**Updated:** 2026-11-18 (Asia/Bangkok)

**SOURCE IDENTITY:** `local-768808935bf418ab4732514060f8bdfd378f21d41367c0aec4c6b2e33c6aac64`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local tree. The 51 source files and 53 runtime assets were re-hashed: **0 mismatches**, revision formula matches. The identity generator now works with the installed PowerShell/.NET runtime and invariant UTC timestamps. Browser identity fetch bypasses cache; the renderer module URL has a fresh version. Final 20/100 captured traces and the uncaptured trace carry this same revision. The WorldDirector and all 12 customer body/portrait assets remain unchanged.

**GATE 1 — VISIBILITY / STABILITY:** Refreshed the final source and recaptured both actor counts. No unexplained disappearance reproduced: 20/20 actors were drawn and visible in all 3,573 frames; 100/100 were drawn and visible in all 2,674 frames. Both traces report 0 offscreen, hidden, missing-asset, draw-call-mismatch and runtime-diagnostic frames. The final preview's DevTools error query returned **0 errors**. Long scheduling gaps did occur: 2 gaps in the 20-actor clip (maximum **183.4 ms**) and 3 in the 100-actor clip (maximum **166.7 ms**). Their cause remains unknown; frame performance is **REVISE**.

**IMPLEMENTED — PORTRAITS / DEBUG:** Normal audience rendering no longer draws the yellow outline around circular portraits. A ring and neck-center crosshair are available only from the unchecked-by-default **Owner debug mode · portrait attachment** control. Customer portrait centers now use each design's own neck and portrait-center metadata, including facing flips; the viewer and customer heads follow the Director actor's rendered neck transform. Trace samples include neck, portrait-center and foot anchors, source kind, and whether debug guides were enabled. Existing RGBA asset tests still verify the original customer face area is transparent.

**IMPLEMENTED — MOBILE VIDEO / DIAGNOSTICS:** The actual renderer can now be recorded through a secondary, smoothed **360×640** canvas for this mission while retaining the original 1080×1920 world renderer. The 20/100 actor browser videos were recorded from the live scene and existing WorldDirector. Runtime measurements now report sprite-cache hits, misses, evictions by idle/walk/dance mode, entry count, and estimated canvas backing bytes. No cache-limit increase was made.

**TESTED — RENDER / ANIMATION / ATTACHMENT:**

- The 100-actor clip contains 599 aligned 0.1-second Director samples, 1,265 activity transitions and 78 counterflow events. All **12/12 customer designs** and **24/24 dance routines** rendered. The trace expects 97 customer/viewer heads and reports 97 attached, 0 missing, transparent source face openings, and debug guides off. Collision, grounding, ground-support and runtime diagnostic counts were all zero.
- The 20-actor clip contains 599 aligned samples and 214 transitions. All **20/20 actors** remained visible in 3,573 render frames; 17 expected customer/viewer heads were attached, with 0 missing and debug guides off. Collision, grounding, ground-support and runtime diagnostic counts were all zero.
- Screenshots are PNG-header verified at exact **360×640** and **1080×1920** for before, during and after states at both actor counts. “During” shows the mock JOIN at 20/20 or 100/100, and MinoZ's viewer-profile head attached. The video traces report 360×640 output.

**PERFORMANCE / CACHE:**

| Browser measurement | 20 actors, captured 60 s | 100 actors, uncaptured 30 s | 100 actors, captured 60 s |
|---|---:|---:|---:|
| Frame interval p50/p95/p99 | 16.7 / 16.9 / 17.6 ms | 33.2 / 50.1 / 67.8 ms | 16.7 / 33.5 / 50.2 ms |
| Render p50/p95/p99 | 3.7 / 7.3 / 10.0 ms | 10.3 / 15.8 / 19.8 ms | 9.2 / 13.9 / 17.3 ms |
| Frame work p50/p95/p99 | 5.7 / 12.1 / 16.3 ms | 24.3 / 51.9 / 70.6 ms | 18.5 / 37.0 / 52.8 ms |
| Director p50/p95/p99 | 0.2 / 0.5 / 1.5 ms | 0.5 / 2.9 / 5.7 ms | 0.5 / 2.5 / 4.8 ms |
| JS heap p50 / peak | 723.9 / 747.3 MB* | 79.8 / 102.2 MB | 57.3 / 87.4 MB |

The 100-actor sprite cache reached its 2,400-entry cap and estimated **128.25 MiB** canvas backing stores (outside JS heap). Captured: 520,401 hits, 5,633 misses, 98.93% hit rate, 3,233 evictions (3,205 dance, 28 walk). Uncaptured: 315,483 hits, 3,909 misses, 98.78% hit rate, 1,509 evictions (1,508 dance, 1 walk). The 20-actor cache used 1,132 entries (60.49 MiB estimate) with no evictions. *The 20-actor heap sample began unusually high after a prior 100-actor page and fell to 28.1 MB by the end; whether this is retained-context accounting or a real transient is unconfirmed. The 100-actor frame tails, long gaps, cache churn and heap anomaly prevent a performance pass; no sustained 60-FPS claim is made. The uncaptured trace is `ncc-04f-customer-runtime-quality-03-100-uncaptured-trace.json.gz`.

**REGRESSIONS:** Full isolated preview suite `node --test --test-reporter=tap *.test.mjs`: **73 passed, 0 failed, 0 skipped**. Related motion preview suite: **8 passed, 0 failed, 0 skipped**. Syntax checks for the changed module and capture server passed. TAP receipts are `preview/evidence/ncc-04f-customer-runtime-quality-03-node-test.tap.txt` and `preview/evidence/ncc-04f-customer-runtime-quality-03-standing-motion-test.tap.txt`.

**VISUAL / OWNER REVIEW:** The yellow portrait guides are absent from audience rendering; only the explicit, unchecked owner debug option can show them. Browser traces support circular-head replacement, transparent source face openings and per-design neck alignment. Hair/hat occlusion at the cutout boundary was not independently validated and remains **NOT ASSESSED**. At 20 actors the designs are individually readable; at 100 actors they crowd together and clothing/head detail compress at mobile size. The painterly customer illustrations still differ from the nightclub's miniature/isometric scene rendering. No body art was recolored or replaced. These are **OWNER-REVIEW / REVISE** items; no visual acceptance is claimed.

**EVIDENCE:** Final-source artifacts are under `experiments/standing-club-100-physics-entrance-04/preview/evidence/` with prefix `ncc-04f-customer-runtime-quality-03-`. They include before/during/after screenshots for 20/100 actors at both sizes, aligned captured traces, the 100-actor uncaptured trace, and final 60-second `*-motion.webm` recordings. Earlier source-bound capture sets remain preserved in `pre-final-identity-a294/` and `pre-cache-bust-a294/`.

**CHANGED FILES:** `CHECKPOINT.md`; `experiments/standing-club-100-physics-entrance-04/preview/{capture-server.py,index.html,scene.mjs,mobile-video-capture.mjs,customer-runtime-quality-03.test.mjs,customer-runtime-quality-03-source-identity.ps1,customer-runtime-quality-03-source-identity.json}`; `experiments/standing-club-real-motion-02/preview/motion-library.mjs`; and mission screenshots, videos, captured/uncaptured traces, test receipts and preserved earlier evidence under the evidence directory. No customer artwork, WorldDirector, shared event contract or scene layout changed. No Git stage/commit/push/PR/merge, deployment or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — opt-in portrait guides, per-design attachment diagnostics, identity-cache handling and 360×640 recording are integrated with the existing renderer/Director. **TESTED** — 73 preview regressions and 8 motion regressions pass; final 20/100 captures and traces match the verified source revision. **OWNER-REVIEW** — pending; 100-actor mobile readability and art-style consistency remain REVISE. **BLOCKED** — no implementation blocker; frame tails, cache churn and one high 20-actor heap sample remain unresolved. **NEXT READY** — owner reviews final screenshots and motion before any expansion to 30 looks or 80+ variants.

## Latest mission — 04F-CUSTOMER-CHARACTER-REDESIGN-02

**Updated:** 2026-11-17 (Asia/Bangkok)

**SOURCE IDENTITY:** `local-60dbd116e7634c1fd48d48110e7abf86974f08441362577ce8d850c024124629`; Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local tree. Identity covers 48 source files and 53 runtime assets; every file hash and the revision formula were recomputed with **0 mismatches**. Existing unrelated dirty work was preserved.

**WHY THE PREVIOUS 04F DESIGNS WERE REJECTED:** The prior 12-look catalog painted accessory and costume overlays on the same five legacy character bodies. The owner correctly identified them as recolored variants, not twelve new customers. This mission replaces the customer bodies with twelve separately illustrated transparent body assets. It retains legacy bodies for staff/test use and does not count them as new customer designs.

**IMPLEMENTED:** Added twelve original customer designs with different construction and neutral-fill silhouettes: vampire aristocrat (Vesper Vane), layered witch (Mira Moonlace), food costume (Peel Good), astronaut (Nova Orbit), glam disco (Diva Dynamo), cyberpunk streetwear (Kira Voltage), gothic formalwear (Silas Noct), fantasy fairy (Lumi Starfall), plush mascot (Pip Paws), pirate party (Captain Fizz), luxury masquerade (Marquis Morrow), and modern clubwear (Juno Slate). Each has independent source body art, transparent runtime body, per-frame neck anchor, foot anchor, cutout metadata and synthetic circular test portrait. The runtime manifest uses a shared 256×384 foot-anchored frame; the articulated neck position is specific to each design. Alpha regression checks verify the true transparent head opening, not just center pixels. The renderer binds these bodies to the existing eight-phase walk and 24 dance routines; the circular portrait follows the existing rig’s neck transform. The WorldDirector, 100-actor capacity, actor pass-through, solid-world physics, door safety, guards, balcony/DJ roles, BAR service reservation and presentation controls remain the state/behavior owners.

**LEGACY STAFF:** The fresh runtime trace maps guards to Director actors 1 and 2 and the DJ to actor 4. `barService` remains marked non-simulated; no legacy body was assigned as a new customer. The prior body art remains available to staff and isolated tests.

**TESTED — REGRESSIONS:** Full isolated preview suite `node --test --test-reporter=tap *.test.mjs`: **69 passed, 0 failed, 0 skipped** (10.87 s). This includes independent body/silhouette and transparent-head tests; existing 5/20/50/100 capacity, world geometry, grounding, occupancy, BAR, door, presentation, walk and 24-dance tests all pass. Changed JavaScript syntax checks and Python capture-server compilation pass. TAP output is saved as `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-04f-customer-character-redesign-02-node-test.tap.txt`.

**TESTED — BROWSER:** The actual local preview is open at seed 409, flow C / balanced / spacing 0.50, 100 physical actors and 1080×1920 capture viewport. One mock viewer joined, keeping the total at 100 (99 NPCs + viewer) with its circular portrait attached. The fresh 60.003 s captured window contains **3,587 frame intervals and 600/600 aligned Director motion samples**; it records 1,266 actor transitions and 63 counterflow events. All 100 actors were drawn and visible throughout; there were no offscreen/missing-asset frames, long frame gaps, runtime diagnostics, collision violations, grounding violations or ground-support violations. The trace renders all 12 new design IDs, records 12 body rigs/profile heads, preserves eight walking phases and all 24 dance routines. A fresh 20-actor preview capture retained 20/20 physical actors (19 NPCs + one mock viewer) with the attached portrait and zero sampled collision/grounding faults. PNG headers verify both viewports are exactly 360×640 and 1080×1920.

**PERFORMANCE — FRESH FINAL SOURCE:** Matched 100-actor, seed-409, visible-page measurements on the same source and viewport, recorded separately without and with canvas capture:

| Measure | Uncaptured, 30.033 s | Captured, 60.000 s |
|---|---:|---:|
| Frame interval p50/p95/p99 | 16.7 / 16.8 / 16.9 ms | 16.7 / 16.8 / 17.0 ms |
| Render p50/p95/p99 | 4.7 / 6.5 / 9.7 ms | 5.1 / 9.6 / 12.0 ms |
| Director p50/p95/p99 | 0.3 / 1.2 / 2.0 ms | 0.3 / 1.4 / 2.4 ms |
| Animation pose p95/p99 | 0.6 / 0.7 ms | 0.7 / 0.9 ms |
| Browser scheduling gap p95/p99 | 12.0 / 12.2 ms | 11.8 / 12.1 ms |
| Heap p50 / peak | 83.9 / 102.8 MB | 53.7 / 98.7 MB |

The prior 04F checkpoint reported captured frame p95/p99 of 99.9/1,016.5 ms and peak heap 153.4 MB. The new bounded 2,400-entry sprite-frame cache shows 5,502 evictions in the capture, but the fresh run has no frame gaps above 33.5 ms and no missing/hidden frames. The outlier is **not reproduced** in this final run; cache-bound changes correlate with the lower eviction count and recovered timing, but the earlier stalls’ cause is not proven. The 04E checkpoint’s reported 16.8/17.0 ms p95/p99 is close to this final captured result. Render p95 remains higher than that earlier 04E report, so device-specific performance and texture/GPU cost still need owner review. No general 60-FPS guarantee is claimed.

**VISUAL EVIDENCE:** Full design/contact sheet and neutral-fill silhouette sheet show all twelve materially different outlines; companion sheets show portrait crops, eight walking phases and 24 sampled dances. Fresh 20-actor and 100-actor captures are under `experiments/standing-club-100-physics-entrance-04/preview/evidence/` as `ncc-04f-customer-character-redesign-02-{20,100}-before-{360x640,1080x1920}.png`. The 100-actor 60-second WebM and compressed trace are `ncc-04f-customer-character-redesign-02-100-customer-character-redesign-{motion.webm,trace.json.gz}`. Design, silhouette, portrait, walk and dance sheets are `ncc-04f-customer-character-redesign-02-20-{12-designs-motion-sheet,12-silhouettes,12-profile-heads,8-walk-phases,24-dance-motion-sheet}.png`; the source-art sheets are also preserved in `preview/evidence/ncc-04f-customer-character-redesign-02/`.

**REMAINING VISUAL GAPS:** The generated body art is materially distinct and the neutral silhouettes differ, but it is more painterly and detailed than the nightclub’s miniature/pixel-like scene art. At 360×640, the 100-actor scene is crowded and outfit details compress; repeated customer identities are expected because twelve designs populate 99 NPCs. These are owner-review items, not claims of visual approval. The 20-actor final-source video was not recaptured; its final-source screenshots are fresh, and an earlier 20-actor mock JOIN/BAR motion video predates the cache-only source update. The final 100-actor motion video and trace are fresh.

**CHANGED FILES:** `CHECKPOINT.md`; preview modules/configuration `experiments/standing-club-100-physics-entrance-04/preview/{capture-server.py,index.html,scene.mjs,party-life-controller.mjs,party-life-controls.mjs,customer-character-manifest.json,customer-character-catalog.mjs,customer-character-assets.ps1,customer-character-assets.test.mjs,png-rgba.mjs,customer-character-runtime-manifest.json,customer-character-alpha-report.json,customer-character-evidence.mjs,customer-character-static-sheets.ps1,customer-character-source-identity.ps1,customer-redesign-02-source-identity.json,customer-redesign-02-control-source-identity.json}`; `experiments/standing-club-real-motion-02/preview/motion-library.mjs`; and 12 original source PNGs plus 12 transparent body PNGs and 12 circular portrait PNGs under `preview/assets/customer-redesign-02/{source,runtime}/`. Evidence and the test receipt are listed above. No package was installed. No Git stage/commit/push/PR/merge, deployment or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — twelve separate customer bodies and circular portrait bindings are integrated with the existing renderer/Director. **TESTED** — 69/69 tests and fresh 20/100 browser evidence; source hashes verify. **OWNER-REVIEW** — pending; art-style consistency, mobile readability and device performance remain for the owner. **BLOCKED** — no local implementation blocker; visual acceptance remains owner-controlled. **NEXT READY** — owner reviews the twelve designs, neutral silhouettes, portrait/animation sheets and fresh 20/100 captures before any catalog expansion.

## Latest mission — 04E-OWNER-VISIBLE-DEFECT-RECOVERY-02

**Updated:** 2026-11-17 (Asia/Bangkok)

**SOURCE IDENTITY:** Local snapshot `local-d4ad27625cc2f97803504d8774d579a7750b619e80c65d95b79668b618cddfe2` (`89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty tree). Recomputed the manifest revision from 40 sources and 16 runtime assets: **0 hash mismatches**. The working tree was already dirty; unrelated work was preserved.

**IMPLEMENTED:** Reproduced the owner preview on the current 04E renderer. Raised balcony guest visual scale from 0.78 to 1.08 and adjusted Balcony Focus framing so both balcony decks remain in view. Preserved the Director positions, raised support surfaces, rail depth sorting, 100-actor target, world collision, autonomy and presentation-only controls. Re-enabled mock viewer controls after a rejected/cancelled BAR request while keeping them locked during an active action. Added browser-native gzip compression for large traces. No second simulation, world-state change, art replacement or new gameplay system was introduced.

**OWNER-REPORTED DEFECT REVIEW:**

| Report | Result |
|---|---|
| Full-scene flicker / disappearing actors | **NOT REPRODUCED in the 60.033 s capture.** All 100 Director actors were drawn and visible in every one of 3,138 sampled frames; no hidden/offscreen/missing-asset frames or canvas context events. This does not establish behavior on the owner's device. |
| 99 NPCs but an almost empty dance floor | **NOT REPRODUCED as actor loss.** The 100-actor capture retains 99 NPCs plus the viewer, all 100 are visible, and 36 NPCs are assigned to the dance-floor zone. The 360×640 view still has a central crowd concentration; the 20-actor view is sparse by design. Mobile composition remains for owner review. |
| Balcony guests too small | **IMPLEMENTED / TESTED.** Scale is 1.08; eight Director-owned balcony guests have valid raised support and appear larger in the new 1080×1920 evidence. The flat facade behind their bodies can still make them read as close to the windows; visual acceptance is pending. |
| DJ too small | **IMPROVED / TESTED.** DJ performer scale is 1.5 and the actor remains on `dj-stage` behind the booth. New full-scene and DJ-focus captures show the performance role. Owner readability remains to be judged. |
| Actors on railings, architecture or solid objects | **NOT REPRODUCED as a sampled physics/support violation.** The 100-actor trace reports zero collision, grounding and support violations; all eight balcony actors report the correct elevated support; front rails retain foreground ordering. This is sampled evidence, not proof for every possible position. Some balcony sprites overlap the flat facade in projection and need owner visual review. |
| Concert lighting not convincing | **PARTIAL.** Beat phases and moving spotlight targets are present in the actual trace; the 20-actor active-effects capture shows the beams and floor illumination. The environment remains brightly lit with effects off, so the on/off contrast is subtle. The owner decides whether the lighting reads convincingly. |
| Owner Dashboard hard to understand / mostly English | **PARTIAL.** The live accessibility tree confirms Thai-first sections, explanations and controls. A saved dashboard-page screenshot and direct DevTools console log capture were not produced; those are **NOT ASSESSED**. Runtime diagnostics, canvas events and asset failures in the trace are zero. |
| Difficult to test and compare visible features | **IMPLEMENTED / TESTED.** Before / During / After / Reset capture controls and independent effects/camera controls are present. The mock viewer JOIN and BAR flow was exercised in-browser; the comparison captures include 20- and 100-actor scenes. No real LIVE connection was used. |

**BROWSER EVIDENCE:** Refreshed the actual local preview with `preview-build=owner-r9`, seed 409, flow C / balanced / spacing 0.50. The 100-actor `captureStream(30)` + MediaRecorder window ran **60.033 s** with **600/600 aligned Director motion samples**, 1,273 transitions and 71 counterflow events. Counts remained 100 actors (99 NPCs + 1 mock viewer); 100/100 were drawn in every sampled frame; zero draw mismatches, hidden/offscreen/missing-asset frames, collision violations, grounding violations, support violations or runtime diagnostics. All 16 runtime assets were ready. The mock JOIN actor retained its circular profile head. A separate 20-actor browser replay completed mock JOIN → BAR → RESUME; the actor moved from `(15,17)` to the reserved bar point `(11,3)`, completed, and released the BAR slot. PNG headers were checked: every full-scene capture is exactly **360×640** or **1080×1920**. The 100-actor video and captured trace are fresh post-fix evidence; older r8 material was not substituted.

**PERFORMANCE:** Captured 100-actor sample (3,138 frame intervals): frame interval p50/p95/p99 **16.7/33.4/49.9 ms**; render **7.9/14.5/18.6 ms**; Director step **0.5/2.1/4.3 ms**; heap p50/peak **132.0/169.8 MB**. Matched uncaptured repeat (30.076 s wall / 29.5 s scene, 859 intervals): frame interval **33.3/66.8/116.7 ms**; render **12.4/18.4/24.6 ms**; Director **0.5/2.0/3.9 ms**; heap p50/peak **165.4/188.0 MB**. A first uncaptured run had 103 intervals and a p95 gap above 1,000 ms; the anomaly was preserved but not reproduced by the repeat, and its cause is unknown. These are separate browser windows; do not infer a general 60-FPS result. Runtime trace counters are not direct browser-console logs.

**REGRESSIONS:** Full isolated preview suite from `experiments/standing-club-100-physics-entrance-04/preview`: **67 passed, 0 failed, 0 skipped**. JS syntax checks passed for the changed scene, presentation, dashboard and diagnostics modules; `capture-server.py` parsed successfully.

**CHANGED FILES:** `CHECKPOINT.md`; preview source/configuration `experiments/standing-club-100-physics-entrance-04/preview/{scene.mjs,presentation-controller.mjs,presentation-controller.test.mjs,index.html,capture-server.py,club-space-source-identity.json,owner-dashboard.mjs,owner-dashboard.test.mjs,evidence-compression.mjs,evidence-compression.test.mjs}`. Mission evidence is in `experiments/standing-club-100-physics-entrance-04/preview/evidence/` under `ncc-04e-owner-visible-defect-recovery-02-r9-*`, including the 20/100 before-during-after captures, balcony and DJ focus frames, 60-second WebM, captured and uncaptured traces, preserved anomalous trace, and `...-node-test.tap.txt`.

**STATUS:** **IMPLEMENTED** — bounded scale/framing, control recovery and trace compression changes are integrated. **TESTED** — 67/67 tests pass; fresh 20/100 browser captures and 60-second motion evidence are source-bound and hash-verified. **OWNER-REVIEW** — pending; crowd readability, balcony/facade composition and lighting contrast are not visually accepted. **BLOCKED** — no implementation blocker; direct DevTools console review and visual acceptance remain unverified. **NEXT READY** — owner reviews the r9 local preview and evidence before any new feature or art work. No Git stage/commit/push/PR/merge, deployment or real LIVE connection occurred.

## Latest mission — 04F-PARTY-LIFE-VISUAL-SLICE-01

**Updated:** 2026-11-17 (Asia/Bangkok)

**IMPLEMENTED:** Added a modular 04F party-life presentation layer to the existing 04E preview. Twelve data-driven costume looks cover clubwear, luxury, Halloween, fantasy, funny, cyber, gothic and playful styles. Each is rendered as a masked transparent overlay on the existing approved character rigs; the original five NPC designs, viewer portrait head, environment, WorldDirector and simulation remain in place. The 12 foundation dance routines now have 12 additional articulated routines (24 total). Appearance and dance selection controls let an owner choose an actor, look and routine; a showcase exercises the catalog and returns the camera to Wide Club. The presentation controller remains separate from authoritative world state.

**TESTED — REGRESSIONS:** Full preview suite command: `node --test --test-reporter=tap physics-g1.test.mjs entrance-g2.test.mjs capacity-g3.test.mjs grounding-g4.test.mjs settled-occupancy-g4.test.mjs club-space-roles.test.mjs presentation-controller.test.mjs party-life-catalog.test.mjs` — **58 passed, 0 failed, 0 skipped** (10.01 s). This includes tests for 12 distinct appearance definitions, stable roster mapping, actual interpolated motion across all 24 dance routines, and showcase restoration. Existing capacity cases retained 5/20/50/100 physical actors; the 100-actor case reported 97 actors moving, 95 ordinary walk completions, 94 dancers, and zero sampled world collisions. The final browser trace also reports zero collision, grounding, ground-support, route-stall, and runtime-diagnostic violations.

**TESTED — BROWSER REPLAY:** Final local source identity is `local-421b6b22d4d64803652bbb60b0032b4d7beeb5317a029c9fc787586343f05e8c` (34 source files, 16 runtime assets); the declared revision and all manifest file hashes were recomputed with **0 mismatches**. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; the worktree was already dirty. A fresh browser recording ran for **60.092 s wall time** and contains **377/378 aligned Director motion samples** (37.767 s of simulated scene time), exactly 100 physical actors and one mock viewer. Its controller trace contains 24 distinct `dance-start` routine IDs, all 12 look IDs, and `showcase-complete`; the captured look/routine sets each contain 12/24 unique rendered IDs. The viewer actor remained attached to its circular portrait. Trace counters report zero collision, grounding, support and route-stall violations, zero runtime diagnostics, and zero nearby visual-clone pairs. The 5/20/50/100 capacity reports in this run are regression fixtures; the actual continuous browser recording used 100 actors.

**PERFORMANCE COMPARISON:** Compared with the 04E same-workload captured baseline (frame interval p50/p95/p99 16.7/16.8/17.0 ms; draw 1.9/4.6/5.6 ms; Director 0.5/1.8/2.6 ms; peak heap 111.2 MB), the 04F captured run measured **16.8/99.9/1016.5 ms** frame interval, **5.9/14.9/26.4 ms** draw time, **0.6/2.5/6.6 ms** Director step, and **153.4 MB** peak heap. A separate 30.036 s uncaptured sample measured frame interval **33.4/66.7/1049.9 ms**, draw **4.4/7.4/12.3 ms**, Director **0.5/1.8/3.0 ms**, and 168.0 MB peak heap. These runs show a substantial frame-tail and memory regression versus 04E; no 60-FPS claim is made. Timing tails require investigation/review before expansion of the catalog. The uncaptured and captured samples are separate browser windows, not a controlled same-window A/B.

**VISUAL EVIDENCE:** Fresh browser PNGs have verified physical dimensions of **360×640** and **1080×1920** for before, during and after states. The during 1080×1920 capture uses Dance Floor camera focus. Appearance and animation contact sheets show the 12 overlay looks and 24 sampled articulated routines. The 60.092 s browser `captureStream(30)` + MediaRecorder motion video and aligned Director trace are saved. Costumes read as different colors, silhouettes, trim and accessories at full resolution; at 360×640, small garment details remain difficult to distinguish amid the dense 100-actor scene. Visual acceptance is still the owner's decision.

**SOURCE / CHANGED FILES:** Mission code changes: `experiments/standing-club-100-physics-entrance-04/preview/{capture-server.py,index.html,scene.mjs,club-space-source-identity.json,party-appearance-catalog.mjs,party-dance-catalog.mjs,party-life-controller.mjs,party-life-controls.mjs,party-life-evidence.mjs,party-life-catalog.test.mjs}` and `experiments/standing-club-real-motion-02/preview/motion-library.mjs`. Evidence files in `experiments/standing-club-100-physics-entrance-04/preview/evidence/`:

- `ncc-04f-party-life-visual-slice-01-{appearance-contact-sheet.png,dance-animation-contact-sheet.png}`
- `ncc-04f-party-life-visual-slice-01-100-{before,during,after}-{360x640,1080x1920}.png`
- `ncc-04f-party-life-visual-slice-01-100-party-life-showcase-{motion.webm,trace.json}`
- `ncc-04f-party-life-visual-slice-01-100-node-test.tap.txt`

`CHECKPOINT.md` is also updated. No shared Director contract or 04E lighting/camera behavior was changed. No Git stage/commit/push/PR/merge, deployment, or real LIVE connection occurred.

**STATUS:** **IMPLEMENTED** — the 12-look and 24-routine catalogs, owner controls and 100-actor preview playback are integrated. **TESTED** — 58/58 regressions pass and browser evidence covers the full look/routine ID sets at both requested viewport sizes. **OWNER-REVIEW** — pending; the 360×640 view remains crowded and the recorded performance tail is materially worse than the 04E baseline. **BLOCKED** — none for this local slice; performance review remains open. **NEXT READY** — owner reviews the contact sheets, mobile captures and performance evidence before any 30-look/80-variant expansion.

## Latest mission — 04E-LIVE-LIGHT-AND-CAMERA-01

**Updated:** 2026-11-17 (Asia/Bangkok)

**IMPLEMENTED:** Added a modular presentation-only vertical slice to the existing 04E preview. `presentation-controller.mjs` owns a deterministic mock BPM clock, restrained beat envelope, low-flash/reduced-motion flags, and smooth camera presets (Wide Club, DJ Focus, Dance Floor, Balcony Focus) with immediate Wide return. `presentation-renderer.mjs` draws moving spot beams and floor pools plus restrained beat-reactive neon; reduced-motion caps sweep/zoom. `presentation-controls.mjs` exposes independent manual toggles and tempo/camera controls. The controller is ticked and rendered alongside the existing scene; it does not write to or replace WorldDirector state. The 100-actor capacity, both crowd configurations and defaults, actor pass-through, occupancy, world solids, door safety, guards, DJ, balcony actors, and BAR lifecycle were preserved.

**TESTED — SOURCE:** Full isolated preview suite command from `experiments/standing-club-100-physics-entrance-04/preview`: `node --test --test-reporter=tap physics-g1.test.mjs entrance-g2.test.mjs capacity-g3.test.mjs grounding-g4.test.mjs settled-occupancy-g4.test.mjs club-space-roles.test.mjs presentation-controller.test.mjs` — **55 passed, 0 failed, 0 skipped** (11.87 s). This includes deterministic beat progression, pulse cap, presentation/Director separation, low-flash and reduced-motion behavior, camera easing and immediate Wide return, plus existing 5/20/50/100 capacity and world-physics tests. Module syntax checks passed. Source identity `local-58d3be0614b36570bb763db4a512698630bad672ced015386ce63183fa6129f7` covers 28 source files and 16 runtime assets; manifest hashes and the revision formula were independently recomputed with **0 mismatches**. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; the tree was already dirty.

**TESTED — BROWSER:** Refreshed the actual local preview against that source identity. The 20-actor run retained 20/20 actors and a mock viewer; controls were exercised for clock, spotlights, neon, tempo, reduced motion, low flash, all four camera presets, and immediate Wide return. In the 100-actor run, the actual browser recorded a 60.033-second motion window with **600/600 aligned Director samples**, 100/100 physical actors, 99 NPCs and one mock viewer. Captured presentation events include Dance Floor, Balcony Focus, and immediate Wide return; DJ Focus was exercised in the browser preview before capture. There were zero collision, grounding, ground-support, or runtime-diagnostic violations. These are runtime diagnostics reported by the preview, not independently harvested DevTools console logs.

**LIGHTING / CAMERA EVIDENCE:** Before/during/after screenshots are fresh browser captures at exact **360×640** and **1080×1920** physical pixels for both 20- and 100-actor scenarios. The 100-actor active-effects recording is a real 60.033-second canvas `captureStream(30)` + MediaRecorder WebM; its trace contains the effect and camera control events and the aligned motion samples. A repeat Profile B run supplies a separate comparison with effects disabled, same source, seed 409, flow C/balanced/spacing 0.50, viewport, and 100-actor workload.

| 100-actor browser timing | Presentation effects off (repeat Profile B) | Beat/neon/spotlights on |
|---|---:|---:|
| Uncaptured frame interval p50/p95/p99 | 16.7 / 16.8 / 16.8 ms | 16.7 / 16.8 / 16.9 ms |
| Uncaptured draw p50/p95/p99 | 1.9 / 2.8 / 3.4 ms | 1.6 / 2.1 / 2.6 ms |
| Uncaptured Director step p50/p95/p99 | 0.4 / 1.4 / 2.4 ms | 0.3 / 1.4 / 2.2 ms |
| Captured frame interval p50/p95/p99 | 16.7 / 16.8 / 16.9 ms | 16.7 / 16.8 / 17.0 ms |
| Captured draw p50/p95/p99 | 2.1 / 4.7 / 5.5 ms | 1.9 / 4.6 / 5.6 ms |
| Captured Director step p50/p95/p99 | 0.4 / 1.7 / 2.7 ms | 0.5 / 1.8 / 2.6 ms |
| Heap p50 / peak, captured | 38.0 / 62.3 MB | 48.0 / 111.2 MB |

The earlier Profile B capture p95 of 66.1 ms was **not reproduced**: this same-source repeat measured 16.8 ms captured p95. The earlier run included a screenshot during its measurement window; that is a plausible measurement confound, not proven causation. Effects-on and effects-off timing is close in this replay, but this is one browser/device run and not a general performance guarantee. No 60-FPS claim is made.

**VISUAL REVIEW:** The lighting beams and camera transforms are visible and active in the recording. The 360×640 full-club view remains crowded, and this mission did not change crowd composition or approved environment artwork. Mobile readability and owner visual acceptance remain pending; no art approval is claimed.

**SOURCE / CHANGED FILES:** Mission source changes are limited to `CHECKPOINT.md` and `experiments/standing-club-100-physics-entrance-04/preview/{capture-server.py,index.html,scene.mjs,club-space-source-identity.json,presentation-controller.mjs,presentation-controls.mjs,presentation-renderer.mjs,presentation-controller.test.mjs}`. New evidence in `experiments/standing-club-100-physics-entrance-04/preview/evidence/`:

- `standing-club-100-physics-04e-live-light-and-camera-01-20-{before,during,after}-{360x640,1080x1920}.png`
- `standing-club-100-physics-04e-live-light-and-camera-01-100-{before,during,after}-{360x640,1080x1920}.png`
- `standing-club-100-physics-04e-live-light-and-camera-01-100-lighting-camera-vertical-slice-motion.webm` and `...-trace.json`
- `standing-club-100-physics-04e-live-light-and-camera-01-100-profile-b-repeat-motion.webm` and `...-trace.json`
- `standing-club-100-physics-04e-live-light-and-camera-01-{capacity-results.json,capacity-trace.json,node-test.tap.txt}`

**STATUS:** **IMPLEMENTED** — modular lighting, mock beat, camera presets and manual controls are connected to the existing preview. **TESTED** — 55/55 tests; browser exercised with 20 and 100 actors; exact-size captures, aligned 100-actor recording, and timing comparison saved. **OWNER-REVIEW** — pending; crowded mobile composition remains a visible limitation. **BLOCKED** — none for this bounded local slice. No Git stage/commit/push/PR/merge, deployment, paid service, audio, or real LIVE connection occurred. **NEXT READY** — stop for owner review before expanding effects, costumes, dances, audio, or LIVE functionality.

## Latest mission — 04E-VISUAL-ALIGNMENT-02

**Updated:** 2026-11-17 (Asia/Bangkok)

**ROOT CAUSE:** The front balcony rails are diagonal, but `scene.mjs` gave each whole rail an average endpoint depth. On the west wings this placed the rail behind guests whose feet were correctly on the raised deck but whose projected foot Y exceeded that average. World support and positions were valid; the renderer's rail depth was not.

**IMPLEMENTED:** Added balcony front-edge interpolation/depth helpers in `scene-support.mjs`; balcony front rails now sort at their foreground edge depth in `scene.mjs`. Added a regression that checks the diagonal edge, west-wing failure coordinates, and ordering against elevated guests and ground-floor actors. This changes rendering order only: no WorldDirector behavior, movement, actor scale, support surfaces, physics, DJ, tables, or club artwork changed. Added the mission-specific capture filenames to the local capture-server allowlist.

**TESTED:** Focused balcony/raised-floor, grounding, physics, and entrance checks: **40 passed, 0 failed**. Full six-module preview suite: **47 passed, 0 failed, 0 skipped** (9.17 s). The exact TAP is saved below. The 5/20/50/100 capacity cases retain their target counts and report zero collision and grounding violations. Current 24-source/16-runtime-asset manifest was re-hashed: **0 mismatches**.

**BROWSER / BALCONY EVIDENCE:** Fresh actual-browser runs used source revision `local-146d9e6fc0a1bc92a2bbaea230913753edc6fea44bda07b866f9c16e017cdc86`, seed 409, 1080×1920, and 100 physical actors throughout. Run A used flow B/current/spacing 0.62; run B used flow C/balanced/spacing 0.50. Browser console error/warning logs were empty in both tabs. A recorded 60.018 s with 600/600 aligned Director samples; B recorded 60.004 s with 59.9 s of simulation samples (599/599 aligned). Both traces report 100 actors, zero ungrounded actor samples, zero balcony support mismatches, zero collision/grounding/support violations, and zero runtime diagnostics. Across the sampled balcony actors IDs 5–12, all feet remain on their Director-owned surfaces and behind their local front-rail edge: west upper/lower margins are 20 px; east upper ranges 8–32 px and east lower 12–28 px. Start/mid/end world positions, rendered foot anchors, support surface, elevation, and state are in the comparison summary. The DJ remains on `dj-stage` behind the booth; five standing tables remain present.

Both configurations have fresh raw PNG captures whose headers verify exact **360×640** and **1080×1920** dimensions. Full-size mid-run captures and four wing crops are linked below; the continuous browser recordings and aligned Director traces cover the full measurement windows.

Captured timing is not a 60-FPS claim. A frame p50/p95/p99: **16.7/16.9/33.4 ms**; Director step **0.6/1.9/3.2 ms**. B frame **16.8/66.1/83.4 ms**; Director step **0.5/2.0/3.9 ms**. B had a worse captured frame tail, so treat it as a recorded-run diagnostic rather than a performance improvement.

**CROWD CONFIG COMPARISON:** In the 60-second traces, A averaged 44.05 close actor pairs (peak 57) and 300.86 approximate sprite-frame overlaps; B averaged 34.90 (peak 51) and 247.69. B's combined configuration therefore reduced those recorded overlap measures, and its screenshot looks more spread out, but recognizable grid-like rows remain in both. Because both `zoneProfile` and `activityTargetSpacing` changed together, and the screenshots are mid-run rather than identical scene-time frames, this pair cannot isolate which setting caused the difference. No crowd behavior/configuration was changed by this mission. The previous 04D Smart Occupancy trace is from a different source revision and is context, not a matched baseline.

**SOURCE / CHANGED FILES:** Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; the worktree was already dirty. Mission source changes: `experiments/standing-club-100-physics-entrance-04/preview/{scene-support.mjs,scene.mjs,club-space-roles.test.mjs,capture-server.py,club-space-source-identity.json}`, plus this checkpoint and the evidence below. Unrelated dirty files were preserved. No Git stage/commit/push/PR/merge, deployment, or real LIVE connection occurred.

- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-flow-B-current-spacing-062-{360x640.png,mid-1080x1920.png,motion.webm,trace.json}`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-flow-C-balanced-spacing-050-{360x640.png,mid-1080x1920.png,motion.webm,trace.json}`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-scene-ab-comparison.png`, `...-balcony-ab-comparison.png`, and the four source wing crops
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-comparison-summary.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-node-test.tap.txt`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-visual-alignment-02-capacity-results.json`

**STATUS:** Balcony grounding/occlusion implementation and regression evidence **PASS**. Crowd layout still has visible row-like grouping. **OWNER-REVIEW:** Pending; no visual acceptance is claimed. **BLOCKED:** None. **NEXT READY:** Owner reviews the fresh full-scene and balcony crops before any new visual or gameplay mission.

## Latest mission — 04E-CLUB-SPACE-AND-ROLES-01

**Updated:** 2026-11-17 (Asia/Bangkok)

**IMPLEMENTED:** Extended the existing 04D preview configuration while retaining its single WorldDirector, nonblocking actor-to-actor pass-through, soft occupancy, physical door/walls/props, two guards, and logical BAR reservation. Added two standing cocktail-table placements along the left side (five registered tables total) and corresponding circular table solids. Registered the three walkable/deck plant bases from measured vegetation-layer pot-foot anchors; foliage remains non-solid. The DJ is a Director-owned actor on a raised stage support surface behind the mixing booth. Eight balcony guests are real Director actors assigned to four raised support zones and included in the 100-actor capacity; there are no decorative crowd actors. Actor depth remains sorted by projected feet and role-surface projections.

**TESTED:** Full preview Node suite — **46 passed, 0 failed, 0 skipped** (11.1 s), including 5/20/50/100 actor capacity, world-solid and full-footprint grounding, door panels, actor pass-through, soft occupancy, BAR, and raised DJ/balcony support. New geometry checks verify all five table solids, table-to-planter clearance, foliage exclusion, exact plant-foot-to-world-collider projection, role support/elevation, route clearance, and role retention at each capacity. The dense-overlap fixture now keeps the DJ and balcony actors on their assigned elevated surfaces. Per-capacity results are saved in `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-capacity-results.json`: active/moved actors were 5/2, 20/17, 50/47, 100/97; all four cases had zero collision and grounding violations. TAP output: `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-node-test.tap.txt`.

**BROWSER EVIDENCE:** Refreshed the actual local preview at seed 409 against the final source. Mock JOIN → ENTER completed; the viewer reached BAR, interacted, released the reservation, and resumed at `(11,3)` with the circular portrait attached. The fresh 60.033-second MediaRecorder window (`sceneTime 77.667–137.700`) retained 100/100 physical actors (99 NPCs + 1 viewer) throughout. The aligned Director trace has 600/600 expected samples, 1,232 activity transitions and 107 counterflow events in the capture window. The session observed 97 actors move, 96 ordinary NPC walkers and 96 dancing NPCs; eight balcony guests and one DJ were physical roles, with zero decorative crowd actors. Across the report: 457,549 grounding checks, zero unsupported-foot samples, zero static/door collision violations, zero route stalls, and zero runtime diagnostics. Both door leaves remained matched to their colliders (0 px edge error); both guards stayed grounded at their stations with zero drift.

Captured frame p50/p95/p99 was **16.7/16.9/33.4 ms** (3,439 intervals); Director-step p50/p95/p99 was **0.5/1.8/3.1 ms** (1,801 samples). Heap p50/peak was **41,437,231/67,173,450 bytes**. These measurements do not guarantee a frame rate. PNG dimensions verified from file headers: **360×640** and **1080×1920**. Motion file size: 22,243,594 bytes; browser trace timing reports 60.033 seconds.

**SOURCE / CHANGED FILES:** Final local source revision `local-008e14e7b5172394ca3a985066964bbf0032103d389a6d658dc10d6248cd28a3`, SHA-256 over 24 source files and 16 runtime assets. Its manifest matches the captured trace. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; the existing worktree remains dirty. Mission changes are limited to `CHECKPOINT.md`, `experiments/standing-club-100-physics-entrance-04/preview/{club-space-roles.mjs,club-space-roles.test.mjs,club-space-source-identity.json,scene-solid-manifest.mjs,scene-support.mjs,physics-config.mjs,scene.mjs,index.html,capture-server.py,physics-g1.test.mjs,grounding-g4.test.mjs,capacity-g3.test.mjs}` and the mission evidence below. The full capacity test also refreshed the test harness's legacy-named `experiments/standing-club-100-physics-entrance-04/04D-congestion-recovery-02-default-results.json`; its built-in header still identifies the prior 04D source, so use the mission-scoped 04E copy listed below. Existing unrelated dirty work was preserved. No Git stage/commit/push/PR/merge, deployment, or LIVE connection occurred.

- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-360x640.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-1080x1920.png`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-motion.webm`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-trace.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-node-test.tap.txt`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-capacity-results.json`
- `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04e-club-space-and-roles-door-{closed,opening,open,closing}-{360x640,1080x1920}.png` (eight fresh door-state frames; visual and collider extents agree at each captured state)

**STATUS:** Core geometry/role implementation and regressions **PASS**. The 360×640 image still shows a busy central crowd; fine-grained per-pixel overlap and owner visual acceptance are **NOT ASSESSED**. **OWNER-REVIEW:** Pending on the fresh runtime images and motion. **BLOCKED:** None. **NEXT READY:** Stop for owner visual review before lighting, camera, costume catalogs, or dance-content work.

## Latest mission — 04D-SMART-OCCUPANCY-04

**Updated:** 2026-11-17 (Asia/Bangkok)

**OWNER OVERRIDE:** Actor-to-actor pass-through remains nonblocking for every actor. Occupancy is a readability score and recovery signal only; it is not a movement collider, route reservation, or reason to push, hide, delete, fade, or teleport an actor.

**ROOT CAUSE:** The matched prior browser trace assigned the same registered social activity targets to multiple `cocktail-groups` actors. At `(8,13)`, `social-square-crystal-8-13` repeatedly held actors `[21,24,27,30,33,36,39,93]`; at `(3,7)`, `social-round-neon-3-7` repeatedly held `[19,22,25,28,31,34,37,97]`. These were settled social/idle occupants, not only transient walkers crossing. The owner-supplied 10.1-second figure is confirmed as a lower-bound report; recomputing the saved 600-sample trace with the same settled filter (exclude navigation and active actions, round coordinates to 0.001, break dwell gaps above 0.25 s) finds pair occupancy at `(8,13)` for 25.8 s and `(3,7)` for 26.9 s, with stacks reaching eight.

**IMPLEMENTED:** The existing World Director now ranks registered, zone-aware activity destinations using soft local density at settled positions and committed destinations, then favors reachable nearby alternatives. Legacy registrations without zone/group metadata keep their prior activity-cycle order. A settled exact-coordinate stack persisting for two seconds can start an ordinary Director route for its least-constrained movable NPC; guards, viewers, and actors with active actions are excluded. Recovery has a three-second retry interval and records when no alternate exists. The Director still owns actor state, movement, destinations, and recovery. Static-world and door collision, floor support, the logical exclusive BAR reservation, and the owner’s actor pass-through rule remain intact.

**MATCHED BROWSER COMPARISON:** The saved prior pass-through trace and new capture both use seed 409, flow C, balanced zones, 0.50 activity-target spacing, 1080×1920, 100 physical actors, and 600 samples over 60 simulated seconds. The source revisions differ because this mission changes the Director and preview: prior `local-1aacba685dc275624b850922f6822942465e0e83cdf60503d856bb4a002f3c4d`; candidate `local-769678adfcf9ec617e25d8c0d426604106e47039a21dae46134da71cd364bffe`.

| Browser-trace metric | Prior pass-through trace | Smart-occupancy capture |
|---|---:|---:|
| Physical actors retained | 100/100 | 100/100 (99 NPCs + 1 mock viewer) |
| Maximum settled exact-coordinate stack | 8 | 2 |
| Longest settled pair at one coordinate | 25.8 s at `(8,13)`; 26.9 s at `(3,7)` | 1.9 s |
| Longest settled stack of 5+ | 23.0 s | 0 s |
| Actor pairs within 1 world unit, mean / peak | 137.24 / 243 | 40.00 / 56 |
| Actor pairs within 0.62 world units, mean / peak | 99.1 / 187 | 11.8 / 24 |
| Sprite-frame AABB overlap proxy, mean / peak | 418.61 / 624 | 292.35 / 319 |
| Unique actors that changed position / dancers observed | 97 / 96 | 97 / 97 |

The AABB comparison uses the same per-asset frame dimensions and recorded screen-foot coordinates and includes transparent source margins; it is a conservative overlap proxy, not a pixel-alpha silhouette test. The pin-retained candidate trace is aligned (`sceneTime 35.533–95.533`, 600/600 expected samples, first/last at 35.6/95.5). All 100 actors in all 600 samples had valid floor support and were clear of door panels. The trace has zero route-stall actors, zero path failures in the Director diagnostic snapshot, zero actor-caused movement blocks, and zero reported world/ground violations. Actor overlap still occurs by design (minimum observed pair distance 0); 80 counterflow events were recorded in the capture. The browser session diagnostic snapshot reports 81 soft fallback selections and 42/42 recovery starts/completions with zero no-alternate cases; that aggregate is session-wide rather than a capture-window delta.

**RUNTIME / VISUAL REVIEW:** The two guards remained at their stations with zero drift, grounded and clear of door colliders. The 360×640 comparison shows actors distributed across more of the floor, with fewer silhouettes obscuring each other; the center dance-floor crowd is still busy, so mobile readability is **REVISE** pending owner review. The AABB proxy improved, but exact per-pixel silhouette overlap is **NOT ASSESSED**. Captured frame p50/p95/p99 was **16.7/33.2/33.5 ms**; Director-step p50/p95/p99 was **0.6/2.2/3.9 ms**. Heap p50/peak was **41,400,543/68,310,503 bytes**. These captured measurements do not guarantee a frame rate. The 60-second canvas WebM is 21,794,994 bytes; its browser measurement window was 60.000 simulated seconds and 60,021.8 ms wall elapsed.

**TESTED:** `node --test --test-reporter=tap` — **145 passed, 0 failed, 0 skipped** (18.71 s). This includes the 12-actor same-target stress case (at least eight distinct selected anchors, no actor or solid movement blocks) and a forced persistent-stack recovery case (normal-speed walking, no actor blocks, fewer than five actors left at a point). The 5/20/50/100 capacity suite also passed. Full TAP output: `experiments/standing-club-100-physics-entrance-04/04D-smart-occupancy-04-full-node-test.tap.txt`.

**SOURCE / EVIDENCE:** Source identity `local-769678adfcf9ec617e25d8c0d426604106e47039a21dae46134da71cd364bffe` covers 22 source files and 16 runtime assets; all hashes were recomputed with zero mismatches. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; the worktree remains dirty and unrelated work was preserved. New capture files in `experiments/standing-club-100-physics-entrance-04/preview/evidence/`:

- `standing-club-100-physics-04d-smart-occupancy-360x640.png` (360×640)
- `standing-club-100-physics-04d-smart-occupancy-1080x1920.png` (1080×1920)
- `standing-club-100-physics-04d-smart-occupancy-motion.webm`
- `standing-club-100-physics-04d-smart-occupancy-trace.json` (aligned 600-sample trace and metrics)

The actual prior comparison remains `standing-club-100-physics-04d-actor-passthrough-trace.json` and its 360×640 screenshot. Mission-scoped source changes: `public/src/world-director.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`; `preview/capture-server.py`; new `preview/settled-occupancy-g4.test.mjs`; `preview/smart-occupancy-source-identity.json`; the full TAP log above; and this checkpoint. No Git stage/commit/push/PR/merge, deployment, or LIVE connection occurred.

**STATUS:** Technical occupancy, pass-through, floor/door, actor-count, and regression gates **PASS**. Mobile visual density **REVISE**; exact alpha-silhouette testing **NOT ASSESSED**. **OWNER-REVIEW:** Pending; no visual acceptance is claimed. **BLOCKED:** None. **NEXT READY:** Stop for owner review before any additional gameplay, art, lighting, camera, or LIVE work.

## Latest mission — 04D-ACTOR-PASSTHROUGH-STATIC-SOLIDS-03

**Updated:** 2026-11-17 (Asia/Bangkok)

**IMPLEMENTED:** Applied the owner override to the existing World Director and isolated 04D preview. `configureAutonomy` now defaults to `actorContact: 'soft'` and rejects attempts to restore solid actor contact; actors may overlap at starts, during navigation, at activity targets, and at the bar. Actor occupancy no longer contributes route reservations, movement blocking, or BAR retries. The bar's single service slot remains a logical exclusive reservation. Swept static-world and moving-door-panel checks, full-footprint floor support, the current depth ordering, and all scene colliders remain intact. DJ/bar-service and balcony figures remain decorative, nonphysical layers; they do not count toward the 100 Director actors. No geometry or art was changed.

**COLLISION MATRIX:** Actor↔actor: pass-through; actor↔registered static world: solid; actor↔moving door panels: solid; floor support: required; BAR slot: logical exclusive reservation; decorative characters: nonphysical.

**ROOT CAUSE:** The inspected 04D A/B/C reports attribute 1,301 of repaired-C route failures and 84 movement blocks to actor occupancy/contact; static-unreachable, world-solid, and door blocks were zero. That actor-pair rule is the specific source of crowd-caused obstruction this override removes. The 0.50 activity-target spacing remains unchanged.

**TESTED:** `node --test --test-reporter=tap` — **143 passed, 0 failed, 0 skipped** (10.54 s). Focused Director, physics, capacity, entrance and grounding suite — **47 passed, 0 failed**. The former Director tests that rejected overlap or expected actor-caused BAR retries now verify pass-through, overlapping starts, and the required rejection of `actorContact: 'solid'`.

Deterministic 5/20/50/100-actor capacity tests kept every configured actor and retained static-world/panel collision and floor-support assertions. `moved / total`, meaningful NPC walks, dancers, expected actor-overlap pair samples, world-collision violations, Director advance p50/p95/p99 (ms):

| Actors | Moved | Walks | Dancers | Overlap samples | World violations | Director p50/p95/p99 |
|---:|---:|---:|---:|---:|---:|---:|
| 5 | 3/5 | 1 | 2 | 0 | 0 | 0.05/0.24/0.63 |
| 20 | 18/20 | 13 | 10 | 440 | 0 | 0.09/0.39/0.60 |
| 50 | 48/50 | 37 | 27 | 6,846 | 0 | 0.09/0.28/0.41 |
| 100 | 98/100 | 96 | 82 | 66,887 | 0 | 0.14/0.57/1.65 |

The 100-actor tests also exercise a viewer passing a stationary NPC and an actor escaping from a dense overlapping group. Static obstacle routes cover the registered wall, column/pillar, bar, DJ booth, cocktail table, planter, stage/speaker and balcony-rail shapes. Entrance regressions keep both guards station-bound, verify viewer passage by a guard, and exercise the real door proximity sensor; BAR completion releases its logical slot.

**BROWSER EVIDENCE:** Fresh actual-browser run at seed 409 uses the existing Director, 99 NPCs and one mock viewer. The mock JOIN → ENTER → BAR → RESUME completed, the viewer retained `assets/mock-portrait-v1.png`, and the bar slot was free at capture. The aligned MediaRecorder window is 60.000 s with 600 motion samples, 1,256 actor-state transitions, 154 counterflow/crossing events, 97 NPCs observed walking and 96 observed dancing. Across the full browser session, 967 navigation requests produced zero failed routes, zero actor/world/door movement blocks and no persistent stalls; 16 requests correctly waited/skipped the occupied logical BAR slot. Across that session, 401,165 expected actor-overlap pair samples were recorded; 4,072 world/panel collision samples and 407,012 grounding checks recorded zero violations. Both guards were at their stations with zero drift, grounded and clear of panel colliders. Door panels and colliders matched at CLOSED, OPENING, OPEN and CLOSING with 0 px measured edge error. The trace did **not** observe a fresh occupied-sensor `CLOSING → OPENING` reversal (`doorObstructionReopenObserved: false`); the focused sensor-reversal regression passed. Runtime diagnostics and door-capture failures were empty.

Fresh canvas PNGs are exactly **360×640** (601,060 bytes) and **1080×1920** (4,705,208 bytes). The continuous browser recording is 23,998,810 bytes; its trace reports a 60-second recording window. An independent WebM container-duration probe and page-console log harvest were not assessed.

Performance used the same 100 actors and 1080×1920 canvas in separate 30-second uncaptured and 60-second captured windows. Browser frame p50/p95/p99: uncaptured **16.7/16.8/16.9 ms** (1,792 intervals), captured **16.7/16.8/24.8 ms** (3,564 intervals). Director-step p50/p95/p99: uncaptured **0.3/0.5/0.7 ms**, captured **0.4/1.0/2.0 ms**. Browser heap p50/peak: uncaptured **34,047,551/49,890,099 bytes**, captured **53,574,535/74,743,839 bytes**. These measurements do not establish a 60 FPS guarantee.

**SOURCE / EVIDENCE:** Source revision `local-1aacba685dc275624b850922f6822942465e0e83cdf60503d856bb4a002f3c4d`, recomputed from 21 source hashes and 16 runtime-asset hashes with zero mismatches. The browser trace carries the same revision. Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`; the worktree remains dirty. The current evidence is under `experiments/standing-club-100-physics-entrance-04/preview/evidence/`:

- `standing-club-100-physics-04d-actor-passthrough-360x640.png`
- `standing-club-100-physics-04d-actor-passthrough-1080x1920.png`
- `standing-club-100-physics-04d-actor-passthrough-motion.webm`
- `standing-club-100-physics-04d-actor-passthrough-trace.json`

**CHANGED FILES:** `public/src/world-director.mjs` (already dirty at intake; this mission changes the actor-contact default/enforcement), `tests/director-autonomy.test.mjs` (already dirty at intake; removes separation/blocking expectations), `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`, `scene.mjs`, `index.html`, `capture-server.py`, `physics-g1.test.mjs`, `capacity-g3.test.mjs`, `entrance-g2.test.mjs`, new `actor-passthrough-source-identity.json`, `experiments/standing-club-real-motion-02/README.md` (updates the shared contract description), and this checkpoint. Four fresh browser evidence files are listed above. Other dirty and untracked work was preserved. No stage, commit, push, PR, merge, deployment, or LIVE connection occurred.

**OWNER-REVIEW:** Pending. Review the captured scenes and motion for actor overlap/depth ordering and static-obstacle clearance. No visual acceptance is claimed. The crowd remains visibly concentrated in the central floor area; this mission did not redesign its distribution.

**BLOCKED / NOT ASSESSED:** No implementation or regression blocker remains for actor pass-through versus static solids. The fresh 60-second window did not include an occupied-sensor door reversal, and the video container duration and browser console logs were not independently probed. The passing sensor regression is not browser proof of that timing sequence.

**NEXT READY:** Owner reviews the fresh images and motion evidence before authorizing any new scene, lighting, camera, or gameplay mission.

## Latest mission — 04D-CONGESTION-RECOVERY-02

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** A controlled same-source A/B/C diagnostic isolated the main congestion regression to raising activity-target spacing from 0.50 to 0.7071 world units while actor collision spacing stayed 0.62. That reduced registered targets from 425 to 218 and raised reserved-destination skips from 114 to 248. The repaired profile restores target spacing to 0.50 and balances starting shares across stage/cocktail/bar/entrance/dance zones at 0.16/0.22/0.14/0.06/0.42. It does not change the shared WorldDirector, collision rules, actor count, door, guards, scene art, walking phases, dance routines, or event/action contracts.

**TESTED:** Three deterministic Director runs used seed 409, 100 physical actors, 60 simulated seconds and the same source revision. A is the spacing-restored control with the prior shares; B is the current 0.62-spacing candidate; C is the repair. Historical 04D source baseline metrics are shown separately because they were produced by a prior source revision.

| Run | Target spacing / registered targets | Meaningful walks / moved actors / dancers | Close pairs mean / peak | Blocked actor time | Route failures / reasons |
|---|---:|---:|---:|---:|---:|
| Historical 04D baseline | 0.50 / not retained in the same-source report | 48 / not reported / not reported | 32.8 / 46 | 18.2 s | 73.2% |
| A — spacing restored, prior shares | 0.50 / 425 | 54 / 93 / 91 | 37.593 / 58 | 11.0 s | 1,351/1,846 (73.19%); actor 1,327, bar 24 |
| B — current candidate | 0.62 / 218 | 87 / 96 / 92 | 63.767 / 77 | 28.0 s | 899/1,403 (64.08%); actor 882, bar 17 |
| C — repaired | 0.50 / 425 | 61 / 96 / 95 | 34.997 / 48 | 7.2 s | 1,332/1,821 (73.15%); actor 1,301, bar 31 |

C retains 61 meaningful walks: 13 above the historical 48 and 26 below the preferred 70. Against B, C reduces mean/peak close pairs by 45.1%/37.7% and blocked actor time by 74.3%, while the route-failure percentage returns to the historical level rather than improving. C remains slightly above the old congestion counts (mean 35.0 vs 32.8; peak 48 vs 46). This is a substantial repair but not full optimization acceptance.

Destination/traffic diagnosis: route failures were actor-occupancy blocks plus requests for the one occupied BAR slot; static-unreachable paths and solid/door movement blocks were zero in all three runs. Actor-blocked movement attempts were A/B/C 120/296/84; replans were 13/41/10 and failed replans 4/14/8; expanded search nodes were 12,584/26,848/17,042, with 267.9/579.2/354.5 ms aggregate search time. Destination reservation skips were 114/248/103. Zone actor-seconds (stage/cocktail/bar/entrance/dance): A 1508.6/1301.1/591.2/168.2/2370.9; B 1636.9/1389.2/590.2/143.8/2179.9; C 1322.0/1328.7/724.7/160.3/2404.3. C shifts activity away from stage audience and toward the dance floor and standing bar.

Concurrent walkers were averaged across 600 Director samples (average/peak; zone peak occurs during the initial 0.1 s activity dispatch, not as a sustained crowd). Dance floor A/B/C: 0.81/36, 2.00/34, 0.91/40; stage audience 0.56/24, 1.55/24, 0.68/20; cocktail 0.40/23, 0.72/23, 0.47/23; bar 0.99/11, 1.68/7, 0.83/11; entrance 0.23/3, 0.46/3, 0.29/3. C has no blocked actor at the final sample; no sampled individual `blockedFor` exceeded 0.6 s. Four C actors never changed position, but two are station-bound guards and two performed in-place dance/idle activities, not blocked routes. All 600 samples retained 100 actors and had zero collision and grounding violations. C minimum pair distance was 0.627 (minimum spacing 0.62), with zero solid/door movement blocks.

**BROWSER EVIDENCE:** Fresh mock-viewer JOIN browser replays ran at 1080×1920 with 99 NPCs plus one viewer. Aligned MediaRecorder windows were A 60.033 s, B 60.000 s, C 59.933 s; actor counts stayed 100/100. Browser frame p50/p95/p99 (ms): A 16.7/33.4/50.1, B 16.7/33.4/66.7, C 16.7/33.5/66.8. Director step p50/p95/p99 (ms): A 0.3/0.9/7.0, B 0.3/3.4/11.8, C 0.3/1.0/5.5. Captured heap p50/peak (MB): A 44.9/65.5, B 40.1/59.6, C 40.0/58.3. These captured measurements do not establish a 60 FPS guarantee; uncaptured browser timing was not measured for this mission. Every browser trace reports zero runtime diagnostics and asset failures, zero collision/grounding violations, and no route-stall actor at capture end. The C page console had zero warning/error entries; A/B console-log harvest was not separately assessed.

**EVIDENCE / SOURCE:** Source revision `local-7bcba8203ba5f6f209ba8f7452efd4a53b2d56b327dac2fcc49cb890fce33ca3`, recomputed from 21 source hashes and 16 runtime-asset hashes with zero mismatches. Git HEAD remains `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; branch `codex/full-project-recovery-and-github-sync-01`; worktree remains dirty. The shared `public/src/world-director.mjs` is included in the source identity but was not edited by this mission.

- Mission-scoped preview source files: `preview/physics-config.mjs`, `preview/capacity-g3.test.mjs`, `preview/scene.mjs`, `preview/index.html`, `preview/capture-server.py`, and new `preview/congestion-source-identity.json`. These add controllable A/B/C experiment profiles, per-tick Director traces, capture-window-filtered browser traces and evidence allow-list entries. No simulation rule or shared Director source was changed.
- Director A/B/C reports and 600-tick traces: `experiments/standing-club-100-physics-entrance-04/04D-congestion-recovery-02-{A,B,C}-director{,-trace}.json`.
- Browser screenshots, 60-second recordings and capture-aligned traces: `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04d-congestion-{a,b,c}-{360x640,1080x1920,motion,trace}.*`. PNG dimensions were verified from file headers.
- Full-suite TAP log: `experiments/standing-club-100-physics-entrance-04/04D-congestion-recovery-02-full-node-test.tap.txt`; latest `node --test --test-reporter=tap` — **140 passed, 0 failed, 0 skipped** in 8.04 s. Focused profile runs and syntax checks passed. The 100-actor default capacity artifact is `experiments/standing-club-100-physics-entrance-04/04D-congestion-recovery-02-default-results.json`. The intermediate `experiments/standing-club-100-physics-entrance-04/04D-congestion-recovery-02-C1.json` is preserved but superseded because it used a different source revision.

The preview retains B as the no-query default for comparison. Repaired profile C is available at `?flow=C&seed=409&target-spacing=0.5&zone-profile=balanced&revision=7bcba820` pending owner review.

**OWNER-REVIEW:** Pending. The fresh C image shows the dance floor, DJ, cocktail tables, standing bar and entrance, but the central actor cluster remains visually dense. No visual approval is claimed.

**REVISE / REMAINING GAP:** The hard physical invariants passed, and C retains at least 48 walks while returning mean/peak congestion close to the historical baseline. It misses the preferred 70 walks, remains slightly over the baseline pair counts, and has a high 73.15% route-failure rate driven by actor blocks. The aggregate report field `maximumBlockedForSeconds` sums per-actor maxima; per-actor blocked time above was therefore derived from the saved 0.1 s trace rather than treating that summed field as a maximum. Do not begin 04E or Mission 05 in this task.

**NEXT READY:** Owner reviews the new A/B/C captures and decides whether to accept this bounded repair or authorize another congestion iteration.

## Historical report — 04D-FLOW-FINISH-01

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** Added route and movement diagnostics, normalized the seeded 04D capacity counters, spaced activity targets to at least 0.7071 world units (the actors' minimum spacing is 0.62), adjusted deterministic start shares toward stage/cocktail/bar zones, and kept starts clear of the single BAR anchor. The existing WorldDirector, physical actor collisions, support checks, sliding door, two guards, eight walking phases and twelve dance routines remain. No navigation retry throttle was retained: the exact baseline showed zero duplicate no-progress replans.

**TESTED:** Full local suite: `node --test --test-reporter=tap` — **140 passed, 0 failed, 0 skipped**. Same seed 409, 100 actors and 60 simulated seconds in the existing Director capacity harness: meaningful ordinary-NPC walk completions rose **48→87**; route searches fell **1,911→1,403**, with route failures **1,398/1,911 (73.2%)→899/1,403 (64.1%)**. Movement-block rate fell **9.71%→6.59%**. No collision, grounding, solid or door violations were recorded. However, mean actor pairs within one world unit rose **32.8→63.8** (peak **46→77**) and blocked actor time rose **18.2→28.0 actor-seconds**. This is a movement/path-work improvement with a significant crowd-density regression, not an overall acceptance pass.

The zone actor-second shares changed as follows: dance floor **41.4%→36.7%**, DJ stage audience **22.5%→27.6%**, cocktail tables **22.4%→23.4%**, standing bar **11.2%→9.9%**, entrance circulation **2.6%→2.4%**. Browser capture of the candidate recorded 100 actors throughout 60.0005 seconds, 96 actors changing position, 92 NPCs dancing, 1,194 behavior transitions and 15 counterflow passes in the capture-aligned trace. Captured frame p50/p95/p99 was **16.7/16.8/16.9 ms**; Director step p50/p95/p99 was **0.5/7.3/20.8 ms**. Uncaptured 30-second frame p50/p95/p99 was **16.7/16.8/16.9 ms**; Director step p50/p95/p99 was **0.3/3.6/20.0 ms**. Candidate captured heap p50/peak was **60.9/79.4 MB**. These measurements do not establish a 60 FPS guarantee.

**EVIDENCE:** Final candidate source identity is `local-2476cd61da7c4244920d96fe394df732f6c67d9bcbb1f18039ef2b2223de7ef5`, based on Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local tree; identity covers 21 source files and 16 runtime assets with zero hash mismatches. Fresh browser screenshots are `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04d-flow-candidate-360x640.png` and `...candidate-1080x1920.png`; the 60-second recording and aligned candidate trace are `...candidate-motion.webm` and `...candidate-trace.json`. The seeded harness A/B results are `experiments/standing-club-100-physics-entrance-04/04D-flow-finish-01-baseline-instrumented.json` and `...04D-flow-finish-01-candidate-capacity.json`.

**LIMITATIONS / NOT ASSESSED:** The baseline browser timing record is valid, but its motion trace was exported after the capture and covers scene time 184.1–303.9 rather than the recorded interval 13.7–73.7. Therefore baseline browser-trace movement/zone comparisons are **NOT ASSESSED**; movement A/B above uses the same-seed deterministic Director harness. Browser console-log harvesting and independent video-file duration probing were also **NOT ASSESSED**. Owner visual review is pending.

**OWNER-REVIEW:** Pending. The candidate screenshot still shows a dense crowd; no visual acceptance is claimed.

**BLOCKED / REVISE:** Further acceptance is blocked by the candidate's higher close-pair congestion and blocked actor-seconds, despite better walk completion and route success. No external dependency is known. Any next repair should target occupancy-aware destination scheduling and congestion without reducing physical spacing, weakening collisions or changing the approved scene.

**NEXT READY:** Owner reviews the fresh candidate screenshots and motion recording; then decide whether to authorize a bounded congestion-focused iteration.

## Latest mission — 04D-LIVING-CROWD-RECOVERY

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** Replaced repeated row/grid starts with deterministic, zone-centered golden-angle groups, occupancy spacing, and clear circulation lanes around the entrance, stage and bar. Autonomous NPCs now select staggered dances, stage watching, socializing, reactions and walks between zones through the existing `WorldDirector`; security remains station-bound. The low-movement investigation found two different causes: security/watch/social/dance/cooldown states can be intentionally stationary, while dense crowd occupancy blocked many grid-route choices. An observed autonomous BAR customer also held the single reservation while its route made no progress. The existing Director’s half-grid swept-collision navigator is now reused for BAR routing and retries; a route with no progress releases its reservation after 6 simulated seconds, and a crowd-waiting route is bounded at 30 seconds. No second Director or navigation loop was added. The existing 8 walking phases, 12 dance routines, solid actors/props/walls/doors, support polygons, guards and standing-only behavior remain.

**TESTED:** Full `node --test --test-reporter=tap` passed **139/139** (0 failed, 0 skipped; 10.03 s). Seeded 5/20/50/100-actor runs passed. The 04C historical run reported 6 actors moving in 30 seconds; the new 04D 100-actor deterministic replay recorded 95 actors changing position over 60 seconds, including 48 ordinary NPCs completing meaningful walks, with 95 distinct NPCs dancing and three autonomous BAR visits completing. These are different replay durations, so they are not presented as a rate-normalized benchmark. There were no collision or grounding violations. The 100-actor run had 1,393 path failures, 1,398 crowd-blocked path outcomes, 0 statically unreachable paths, 189 movement blocks by an actor, 0 solid/door movement blocks, 22 recovered navigation requests, and no route-invariant recovery. The minimum actor separation was 0.622 world units; close-pair congestion averaged 32.8 and peaked at 46 pairs within one world unit. BAR reservations lasted at most 4 seconds in this run; 30 additional BAR requests were safely cancelled as `occupied` under the existing one-slot rule. Director advance p50/p95/p99 was 0.293/7.759/21.442 ms (max 127.225 ms).

Fresh browser evidence was captured from source revision `local-9e93a5ba96075a00d89791e4ba3c810a76fb7f4ca0e90120053185aae870d6a9`, Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. The source identity contains 21 source and 16 runtime-asset hashes; the manifest and combined revision were verified with zero mismatches. The browser ran 99 NPCs plus one mock viewer. Across its motion samples, 97 unique ordinary NPCs walked, 97 distinct NPCs danced, and 4,890 activity transitions were observed; 13 two-way counterflow passes were recorded. There were 714,325 grounding checks and 7,148 collision samples with zero support, grounding, or collision violations; the entrance panels matched their colliders with 0 px edge error. Both guards remained at their stations. The console had no warnings or errors. The browser’s viewer JOIN completed; its BAR request was cancelled because an autonomous NPC already held the single bar slot. A separate deterministic viewer JOIN→BAR regression passes when the slot is available.

The browser activity diagnosis classified two deliberately stationary guards, 46 actors dancing in place, two socializing, six watching the DJ, three reacting, three currently walking and zero waiting for a reservation; 97 ordinary NPCs completed meaningful walks over the trace. Across that longer browser trace, actor blocks totaled 1,130, statically unreachable destination attempts were zero, path failures were 6,247, crowd-blocked path outcomes were 6,269, and no persistent stuck actor was present at capture. Scheduler waits and cooldowns were separately measured at 2,693.1 and 6,745.6 actor-seconds. These totals show substantial congestion and delay even though the sampled actors eventually recovered; they are not treated as equivalent to actors being permanently stuck.

The actual browser gameplay recording is 60.01 seconds. Fresh captures are exactly 360×640 and 1080×1920 physical pixels. Uncaptured 30-second browser timing at 1080×1920: frame interval p50/p95/p99 16.7/16.8/16.9 ms, Director step 0.3/1.6/7.2 ms, heap p50/peak 61,294,465/82,220,461 bytes. Captured timing: frame interval 16.7/33.4/50.2 ms, Director step 0.4/2.2/10.7 ms, heap p50/peak 63,939,812/80,932,276 bytes. The captured cadence does not support a 60 FPS claim.

**OWNER-REVIEW:** Pending. Compared with the 04C reference capture, starting positions are grouped by club zone rather than arranged in rows, and the runtime shows ongoing movement and dance. The central floor remains visually dense and the current illustrated runtime still differs from the approved pixel-art master. No visual approval is claimed.

**BLOCKED:** No engineering dependency blocks the 04D replay. The crowd still experiences frequent actor-to-actor route blockage and visible clustering; it meets the initial 20-walker experiment threshold but needs owner visual review before acceptance. The runtime’s decorative DJ/bar-service figures are artwork, not simulated staff.

- **Source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot; source revision `local-9e93a5ba96075a00d89791e4ba3c810a76fb7f4ca0e90120053185aae870d6a9`. Existing unrelated dirty work is preserved. No stage, commit, push, PR, merge or deployment was performed.
- **Fresh evidence:** `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04d-living-crowd-360x640.png`, `...04d-living-crowd-1080x1920.png`, `...04d-living-crowd-motion.webm`, `...04d-living-crowd-trace.json`, `...04d-living-crowd-doorway-guards.png`, and left/right entrance close-ups. Four door states were separately captured at both requested resolutions.
- **Capacity report:** `experiments/standing-club-100-physics-entrance-04/04D-living-crowd-results.json` (5/20/50/100 physical actors).
- **Mission-scoped source changes:** `public/src/world-director.mjs`; `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`, `scene.mjs`, `capacity-g3.test.mjs`, `entrance-g2.test.mjs`, `index.html`, `capture-server.py`, `source-identity.json`; capacity report and fresh evidence files; this checkpoint and `experiments/standing-club-100-physics-entrance-04/MISSION-STATUS.md`. The Director change is limited to reusing its existing swept-collision route for BAR and safely releasing stalled reservations.
- **NEXT READY:** Owner reviews the fresh 04D screenshots, comparison and gameplay recording. Do not start a new mission automatically.

---

## Historical mission — 04C-WORLD-GEOMETRY-GROUNDING-FIX

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** The isolated 04 preview now distinguishes the supported main floor and entry threshold from the west/east entrance façade, pilasters, arch crown, collision walls, and elevated balcony dressing. `groundSupportAt` checks the full actor footprint against registered ground and architecture contours; navigation removes cells whose footprints touch the entrance walls; persistent destinations exclude the arch silhouette. The existing depth composition continues to sort actors, the actual foreground entrance artwork, and sliding panels together. The existing World Director and its 100-actor target remain in use; no shared Director source or Studio contract changed.

**TESTED:** The focused G1–G4 set passed 37/37. Full `node --test --test-reporter=tap` passed 139/139 (0 failures, 0 skips, 7.74 s). Regressions cover both entrance walls, both pilasters, the door threshold and its supported route, the front façade wings, the outer boundary, the arch crown, elevated balconies, and a 100-actor boundary replay. The 100-actor test kept 100 supported physical actors with zero solid-collision violations. Its separate 30-second capacity result was 6/100 actors moved, with Director advance frame p50/p95/p99 0.15/33.71/40.11 ms; this crowd-mobility reduction is recorded as a remaining runtime limitation, not hidden by the zero-violation result.

Fresh browser captures were made after loading and verifying source revision `local-d1f0dccb0c626702ec0a8782b29db5c6d08959894ba35376fd093a844d173c7b`; all 37 listed source and asset hashes match. The runtime screenshots are exactly 360×640 (602,678 bytes) and 1080×1920 (4,713,764 bytes), with 100/100 Director-owned actors (99 NPCs plus MinoZ), 0 collision violations, 0 grounding violations, and observed browser frame-interval p50/p95/p99 of 16.7/16.8/16.8 ms. The browser console returned 0 warnings and 0 errors. Separate left/right façade and doorway/guard close-ups were also captured after the mock viewer JOIN completed. A live CLOSED/OPENING/OPEN/CLOSING screenshot set is present at both requested resolutions.

**OWNER-REVIEW:** Pending. The fresh screenshots show the blocked façade wings and grounded doorway traffic for review; no visual approval is claimed.

**BLOCKED:** No focused support, wall-collision, threshold-route, or balcony-elevation regression remains. The 100-actor autonomy replay moved 6/100 actors in its 30-second window, so crowd-flow quality remains an overall acceptance gap. The older 04C motion-trace file predates this final source revision and is not treated as fresh evidence; the requested fresh screenshots and live browser HUD are the current runtime evidence.

- **Source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, dirty local snapshot, source revision `local-d1f0dccb0c626702ec0a8782b29db5c6d08959894ba35376fd093a844d173c7b`. The source identity records 21 source hashes and 16 runtime asset hashes. No Git stage, commit, push, PR, merge, or deployment was performed.
- **Fresh evidence directory:** `experiments/standing-club-100-physics-entrance-04/preview/evidence/`.
- **Full scenes:** `standing-club-100-physics-04c-grounding-runtime-360x640.png`, `standing-club-100-physics-04c-grounding-runtime-1080x1920.png`.
- **Entrance detail:** `standing-club-100-physics-04c-grounding-doorway-guards.png` (1,182,516 bytes), `standing-club-100-physics-04c-grounding-left-entrance-closeup.png` (670,079 bytes), `standing-club-100-physics-04c-grounding-right-entrance-closeup.png` (671,115 bytes).
- **Door states:** `standing-club-100-physics-04c-grounding-door-{closed,opening,open,closing}-{360x640,1080x1920}.png`.
- **Generated capacity report:** `experiments/standing-club-100-physics-entrance-04/G3-capacity-results.json` (updated by the full-capacity replay).
- **Mission-edited files:** `experiments/standing-club-100-physics-entrance-04/preview/scene-support.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/scene-solid-manifest.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/index.html`, `experiments/standing-club-100-physics-entrance-04/preview/capture-server.py`, `experiments/standing-club-100-physics-entrance-04/preview/physics-g1.test.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/capacity-g3.test.mjs`, new `experiments/standing-club-100-physics-entrance-04/preview/grounding-g4.test.mjs`, `experiments/standing-club-100-physics-entrance-04/preview/source-identity.json`, and `CHECKPOINT.md`. Shared `public/src/world-director.mjs` was not changed by this mission.
- **Preview:** `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/`.
- **NEXT READY:** Owner review of the fresh 360×640 and 1080×1920 runtime and entrance captures. If the 100-actor crowd-motion rate is unacceptable, address it as a separately bounded navigation/capacity task; do not start Mission 05 automatically.

---

## Latest mission — 04B-FINAL-DOOR-PROOF

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** Added a proof-only deterministic setup and recording path inside the existing isolated 04B preview. It uses the existing `WorldDirector`, the existing NPC entrance action to prime a natural open/close cycle, then starts the viewer's existing Director entrance action while the door is CLOSING. The viewer moves from its grounded staging position through real world coordinates; the production proximity sensor reverses the door. No door state or actor movement is assigned during the recorded sequence. After EXIT, the same viewer completes mock BAR, releases the slot, and the door closes after the sensor clears. No shared Director contract or unrelated gameplay behavior changed.

**TESTED:** Focused entrance regression: `node --test --test-reporter=spec experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs` — 11 passed, 0 failed. Full repository suite: `node --test --test-reporter=tap` — 128 passed, 0 failed, 0 cancelled, 0 skipped (14.80 s). The fresh browser trace contains 461 fixed-step samples at 100 physical actors (99 NPCs + one viewer). Sample 114 records `CLOSING → OPENING` at scene time 14.9 s: open fraction rises from 0.861111 to 0.907407 with viewer actor 0 in the sensor before and after at `(15.6, 16)`. Every viewer sample is grounded, clear of door-panel sweeps and separated from peers; zero violations were recorded. Rendered panel/collider edge error is below `1e-5 px` in every sample. EXIT completes at `(17, 19)`; mock BAR completes and releases its slot; the final door is CLOSED with an empty sensor and no reservation.

**OWNER-REVIEW:** Pending. The actual browser replay and doorway/guard close-up are available below. No visual acceptance is claimed.

**BLOCKED:** No blocker remains for the requested anti-crush browser-evidence gap. Overall 04B product sign-off remains with owner review. Earlier visual-fidelity and performance observations in the historical 04B record below were not remeasured by this door-proof task. Mission 05 has not started.

- **Source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, local dirty-tree source revision `local-74e99e7cb2f8a48d426ed0637359208b1e17b5082a02068261ea16f7d99bac97`. `source-identity.json` records 34 source/runtime-asset hashes; each hash and the combined revision formula were recomputed with zero mismatches. Existing unrelated dirty work is preserved. No Git stage, commit, push, PR, merge, or deployment was performed.
- **Fresh evidence:** `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04b-final-door-proof-video.webm` — 6,502,722 bytes, 15.91 s browser recording; `...final-door-proof-trace.json` — 1,049,567 bytes, all fixed-step state, actor/sensor positions, panel geometry and assertions; `...final-door-proof-guards.png` — 720×820 doorway and both guards, 1,198,220 bytes.
- **Changed files:** `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` (fixture, sample trace and video/evidence flow), `index.html` (cache version and proof control), `capture-server.py` (three evidence filenames), `entrance-g2.test.mjs` (real-walk anti-crush and proximity regressions), `source-identity.json`, this checkpoint, and the 3 fresh evidence files. No `public/src/world-director.mjs` changes were made.
- **Preview:** `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/?proof=anti-crush`.
- **NEXT READY:** Owner review of the continuous browser recording, trace and doorway/guard screenshot. Do not start Mission 05 automatically.

---

## Historical mission — 04B-POSTFIX-ACCEPTANCE (pre-final-proof)

The following record is retained as the pre-proof snapshot. Its missing browser anti-crush evidence and REVISE/next-action statements were current at that time only; the requested browser evidence is now present in the 04B-FINAL-DOOR-PROOF section above.

**Updated:** 2026-11-16 (Asia/Bangkok)

**IMPLEMENTED:** The isolated preview still uses the existing World Director and mock gateway: 99 autonomous NPCs plus one viewer, standing-only behavior, registered solid geometry, the two-panel automatic sliding entrance, and two fixed guards. A route-reconciliation defect was fixed in the existing Director: its reserved BAR-lane traffic signature now includes NPCs already in or newly routing through that lane, so later NPC traffic is re-evaluated instead of leaving the viewer in an endless navigation retry. A focused regression covers the previously stuck viewer-to-BAR route. No second simulation or gameplay system was added.

**TESTED:** `node --test --test-reporter=dot` — 128 passed, 0 failed, 0 skipped (2026-11-16). The source identity lists 34 source/runtime-asset hashes; all match the current files and reproduce snapshot `local-11caf5a8f5cf7562e8cd9bd6afbd19bc97d132599028b252a8f8adeb5e0c6a73`. Fresh browser captures were made after that source snapshot. Verified PNG headers: runtime screenshots are exactly 360×640 and 1080×1920; all four door states have captures at both sizes. In each door-state record, two rendered panel ranges match two collider ranges with 0 px edge error.

The fresh browser trace records the 100-actor workload (99 NPCs and one viewer), MinoZ JOIN → BAR completion and EXIT completion with stable identity and attached portrait, NPC 3 EXIT → ENTRY completion, accepted mock BAR/GIFT events, and a released BAR slot. It records 35 successful counterflow passes involving 34 distinct actor pairs; all 35 pair events have opposing movement vectors, so the earlier `crossingPasses = 0` result was not reproduced. Collision checks: 5,250 samples, 0 violations, minimum pair distance 0.6286. Grounding checks: 524,010, 0 violations. Both guards had 0 station drift, were grounded, stood in front of the door, and cleared the panel colliders. No route met the 1.5 s persistent-stall threshold; maximum blocked time was 1.167 s. Runtime diagnostics and asset failures were empty. The preview console inspection returned no errors or warnings.

Door entry and exit are visible in the runtime trace, and CLOSED, OPENING, OPEN, and CLOSING are each captured with matching visual/collider geometry. **The saved runtime trace does not show an actor re-entering the sensor during CLOSING**: `doorObstructionReopenObserved` is false, with no `CLOSING → OPENING` transition carrying an occupied sensor. The existing Director regressions `closing door reverses before entering an occupied threshold` and `automatic sensor opens on approach, holds while occupied, closes when clear, and reopens during closing` passed in the 128-test run. This verifies the anti-crush logic in tests, but it is not browser evidence of that timing case.

Performance was measured in separate 30 s phases at 100 actors, one viewer, and 1080×1920. Uncaptured frame interval p50/p95/p99: `16.7/17.5/33.7 ms` over 1,730 intervals; heap p50 50,658,663 bytes and peak 62,790,191 bytes. Captured (`canvas.captureStream(30)` + MediaRecorder): `16.7/33.3/49.9 ms` over 1,613 intervals; heap p50 55,877,472 bytes and peak 73,723,481 bytes. These are measured intervals, not a 60 FPS guarantee.

**OWNER-REVIEW:** Pending. Fresh runtime captures, four two-size door-state pairs, doorway/guard close-up, motion video, and trace are available. The 1080×1920 capture shows both guards at the entrance and the full 100-actor layout. Balcony figures and DJ/bar-service roles remain decorative scene art; simulated NPCs reuse the five approved character designs. No visual acceptance is claimed.

**BLOCKED:** The fresh browser proof for safe reopening during a closing-door obstruction remains missing. The Director unit tests pass, but the recorded runtime replay did not hit that timing window. Mission 04B is therefore **REVISE / not closed** until an actual Director-owned actor produces and records `CLOSING → OPENING` with the sensor occupied. Owner visual review is also pending.

- **Source checkpoint:** Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`, branch `codex/full-project-recovery-and-github-sync-01`, local dirty-tree source snapshot `local-11caf5a8f5cf7562e8cd9bd6afbd19bc97d132599028b252a8f8adeb5e0c6a73`. All 34 recorded source/runtime-asset hashes were recomputed with no mismatches. Existing unrelated dirty work is preserved. No Git stage, commit, push, PR, merge, or deployment was performed.
- **Mission source changes:** `public/src/world-director.mjs` (reserved-lane traffic reconciliation), `experiments/standing-club-100-physics-entrance-04/preview/entrance-g2.test.mjs` (focused regression), `experiments/standing-club-100-physics-entrance-04/preview/source-identity.json` (post-fix source/asset identity), and this checkpoint. The existing 04B preview controls and capture flow are in `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` and `index.html`.
- **Fresh evidence:** `experiments/standing-club-100-physics-entrance-04/preview/evidence/standing-club-100-physics-04b-postfix-runtime-360x640.png`, `...postfix-runtime-1080x1920.png`, `...postfix-door-{closed,opening,open,closing}-{360x640,1080x1920}.png`, `...postfix-doorway-guards-closeup.png`, `...postfix-motion.webm` (12,243,642 bytes), and `...postfix-motion-trace.json` (46,800,259 bytes). PNG dimensions were read from file headers. Preview: `http://127.0.0.1:8793/experiments/standing-club-100-physics-entrance-04/preview/`.
- **NEXT READY:** Use the existing Director-driven preview to capture a real approach that reaches the sensor while the door is CLOSING; add the fresh transition and obstruction frame to evidence, then close 04B for owner review. Mission 05 has not started.

## Latest mission — STANDING-CLUB-REAL-MOTION-02

**Updated:** 2026-11-15 (Asia/Bangkok)

**IMPLEMENTED:** Yes. New standing-only preview uses the existing World Director, mock gateway and approved environment/NPC sources. It has three registered cocktail tables, a stool-free bar art layer, distance-driven 8-key walking, 12 dance routines, profile-head attachment, and soft actor contact with furniture/wall cells still blocked.

**TESTED:** Yes. `node --test` — 102 passed, 0 failed, 0 skipped. Browser replay, runtime trace, two exact-size canvas captures, contact sheet and 30-second video were recorded.

**OWNER-REVIEW:** Pending. The master-to-runtime comparison is **REVISE** for visual density and style; no owner acceptance is claimed.

**BLOCKED:** None for the requested motion, mock Gift and BAR flow. Full visual parity remains outside this motion-only correction because the inherited empty-club art and five-actor roster do not match the approved master’s dense pixel-art crowd.

- **Source checkpoint:** `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`. The checkout already contained unrelated dirty work at intake; all changes remain unstaged and local. No commit, push, PR, merge or deployment was made.
- Read every file in `NO_CHILL_CLUB_STANDING_MOTION_02_MISSION_PACK.zip`; applied its all-standing override only to this isolated scene and retained legacy seating contracts/assets for the older previews and tests.
- Browser trace: 198.63 Director seconds, 1,848 samples, 786 zero-viewer samples, one autonomous crossing, no samples in blocked cells, no seating state, and no runtime diagnostic. Viewer actor 0 moved from `(6,8)` to `(12,3)`, completed BAR, and released the slot. All five NPCs traversed all 8 gait frames and all 12 routines; the viewer also used the gait and dance paths.
- Browser steady frame interval p50/p95/p99: 16.7/16.9/17.5 ms (1,200 frames). Full-resolution capture/recording caused a transient p99 near 33 ms.
- Evidence and run instructions: `experiments/standing-club-real-motion-02/README.md` and `preview/evidence/`. The running local preview is `http://127.0.0.1:8792/experiments/standing-club-real-motion-02/preview/`.
- The side-by-side comparison shows the remaining gap: the runtime preserves a spacious existing painted environment and five simulated floor NPCs; the master shows a much denser pixel-art crowd and balcony activity. The master’s sofas/stools are intentionally excluded under the Nov 15 override.

---

## Previous mission — FULL-2D-ISOMETRIC-CLUB-01

**Updated:** 2026-11-15 (Asia/Bangkok)
**Status:** **IMPLEMENTED / TESTED / OWNER-REVIEW / BLOCKED INPUT**. The isolated local 2D mock slice works; visual/product acceptance is not claimed.

- **Source checkpoint:** `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`. All work remains local and unstaged; no commit, push, PR, merge or deployment was made.
- Reused the existing `WorldDirector`, normalizer, `MockEventSource`, autonomy configuration, approved environment and NPC assets. The viewer completed JOIN → BAR → INTERACT → RESUME; final browser status showed `(12,3)`, `bar free`, one stable provider identity and the actual circular portrait head.
- Five Director NPCs ran with zero viewers. Final trace: 98 distinct sampled viewer positions, 45 zero-viewer samples, 1,200 frame intervals, 42 state transitions and no runtime error/unhandled-rejection diagnostics.
- Regression: `node --test` — 93 passed, 0 failed, 0 skipped. Browser frame interval p50/p95/p99: 16.7/16.8/16.9 ms.
- Evidence and implementation notes: `experiments/full-2d-isometric-club-01/preview/README.md` and its `evidence/` directory. Final captures are 360×640 and 1080×1920; the trace records `requested → navigating → interacting → resumed`.
- The November 15 recovery master ZIP requested by the owner was not found locally. The available November 14 approved pack and its five masters/specifications were inspected. The absent ZIP remains an input blocker for verifying that additional package's instructions.
- Master comparison remains **REVISE** for owner review: the runtime has five floor NPCs and is much less crowded than the approved master. No decorative artwork is represented as simulated actors.
- The one shared-source change is bounded BAR route recovery in `public/src/bar-layout.mjs` / `public/src/world-director.mjs`, covered by focused regression tests. No contract fields or Studio code changed.

---

## Historical pre-mission consolidation snapshot

**Updated:** 2026-11-15 (Asia/Bangkok)
**Status:** Project consolidation in progress; documentation only. No source, asset, runtime, test or shared Director contract has been changed in this mission.

## Pre-mission verified baseline

- Recovery checkpoint: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; the recovery branch matched its remote when inspected. `main` remained at `70f8202e547fc17e3fdd58ae1867763786ce9d4b`.
- Product authority is the owner-approved 2026-11-14 reference pack outside the repository. The product is true 2D isometric, mock-first, portrait 9:16 and noncombat. Keep one World Director and approved NPC identities.
- Public console/overlay remains on the legacy SOCIAL LOUNGE scene. The integrated living-club implementation is at `experiments/full-environment-asset-rebuild-01/`; it reuses the shared Director source in a separate mock-page instance. It is not yet the public renderer.
- Last reported regression result before this documentation mission: `node --test` 87 passed. This must be re-run below before consolidation is complete.
- Latest integrated visual status remains **REVISE**: public scene integration is unfinished and sofa seated body/cushion/table registration lacks owner acceptance. Prior captures and test results do not establish visual approval.
- Initial consolidation inventory: 637 tracked files, 823 untracked files, 7,260 ignored local files; no modified tracked source at intake. The present docs are uncommitted local edits. No files have been moved or deleted.

## Pre-mission next READY mission (superseded by the mission above)

**`PUBLIC-2D-VERTICAL-SLICE-INTEGRATION-01`** — integrate the existing living-club renderer with the public Studio using the existing console-owned Director projection, keep one production world-state authority, preserve JOIN→BAR and JOIN→VIP flows, and correct only the sofa composition needed for visual review. See [the baseline](docs/PROJECT_BASELINE.md) and [the roadmap](docs/LIVE_MVP_ROADMAP.md). This mission is not authorized by project consolidation and must not start automatically.

## Pre-mission consolidation verification

- Tests: `node --test` — 87 passed, 0 failed, 0 skipped (3.79 s).
- Local entry paths: `http://127.0.0.1:4173/studio/`, `/console/`, and `/overlay/` using `python server/loopback_server.py --port 4173`; the isolated preview can be served from repository root on port 8789 as documented in [README.md](README.md).
- Git actions: no staging, commit, push, PR, merge or deployment authorized or performed for this documentation work.

## Historical mission log

The following record is retained as historical evidence from the earlier paint-performance mission. Its old “next action” applies only to that 2026-11-13 mission and is superseded by the current checkpoint above.

---

## ISO-PAINTED-RENDER-PERF-05 — preserved historical record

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
