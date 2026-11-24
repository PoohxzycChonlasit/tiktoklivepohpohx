# 07M — Gift lifecycle reconciliation

**Updated:** 2026-11-24 (Asia/Bangkok)  
**Result:** ROOT CAUSE CONFIRMED · LIFECYCLE PASS · 07L AUDIO REGRESSION PASS · MULTI-FRAME VIDEO PASS · BROWSER DIAGNOSTICS REVISE

## Root cause and repair

The 07L discrepancy was a clock-boundary/observer-state defect, not evidence that audio broke the WorldDirector. The owner panel's 30-second observation deadline used monotonic elapsed time; Gift completion is authoritative only when the Director's `sceneTime` reaches the action end and the matching action is no longer current. The old observer treated `TIMEOUT` as terminal, so it stopped polling while a valid Director action could still be active.

The observer now keeps `TIMEOUT` nonterminal, continues observing, and reconciles to `COMPLETED` only from matching Director evidence. Gateway admission remains `QUEUED`; playback must match event ID, viewer identity, and action; genuine rejection remains terminal; completion still uses Director simulation time. The observation deadline uses monotonic time, with wall clock and Director scene time recorded separately. No WorldDirector gameplay contract changed.

## Event timeline

- **07L historical report:** `mock:standing:gift:3`, Viewer B, actor slot 99. Gateway and Director accepted it; the Director showed Gift ACTIVE while the panel later showed TIMEOUT. The 07L persisted receipt did not contain the transition timeline or clock samples, so historical timestamps remain unavailable.
- **07M candidate:** same event ID and identity. RECEIVED at wall `1795503596304` / monotonic `17858.8 ms` / scene `15.4667 s`; QUEUED at wall `1795503596307`; ACTIVE at wall `1795503596394` / scene `15.5 s`; COMPLETED at wall `1795503603570` / scene `22.3 s`. The Director action was `GIFT FOCUS`, type `solo`, actor 99, interval `15.5–22.3` scene seconds. The saved receipt includes all clock fields.
- Deterministic tests verified timeout while active, continued observation, later authoritative completion, queued work, normal completion, genuine rejection, identity mismatch, and stale event ID mismatch.
- The successful candidate browser Gift completed before the 30-second observer deadline, so the timeout branch was not observed in that browser run; the active-timeout and reconciliation sequence was reproduced with deterministic clocks in the focused tests.

## Browser and AV evidence

- A/B used seed 409, 98 NPCs plus viewer slots `[0,99]`, 100 actors, 07F/07G opt-in visuals, and the same local preview URL. Control used audio disabled/recording off; candidate used local audio and a 12-second AV recording at 360×640 browser viewport. The candidate source identity is `local-d4bd2ae4b5843d46618308a6ce6628f4baa0f048f846869b977a1c84bda3a297`; all 10 declared browser resource hashes matched local files. The saved control PNGs do not carry their own resource-manifest receipt, so source matching is procedural rather than independently pinned.
- Candidate WebM: [audio + video repeat](ncc-07m-gift-lifecycle-reconciliation-01-candidate-audio-video-repeat.webm), SHA-256 `62cfba79efaa3c911c0f1dc34d6821786bdf445ce549e21a318be184658e8852`. VP9+Opus, one video and one audio track, 1080×1920. Audio decoded via `AudioContext.decodeAudioData`: 2 channels, 48 kHz, 11.94 s, RMS 0.00464021, peak 0.06292658, non-silent. Twelve video frames decoded with advancing timestamps through 1.073 s. This proves multi-frame decode, not full-stream smoothness.
- Recorder-owned cloned tracks ended at recording completion. The shared AudioDirector track stayed live while local audio was enabled; a separate active-Gift Reset run confirmed Reset returned AudioContext to `none`. Human audio quality remains owner review.
- Actual 360×640 PNGs: [control before](ncc-07m-gift-lifecycle-reconciliation-01-control-before-360x640.png), [control during](ncc-07m-gift-lifecycle-reconciliation-01-control-during-360x640.png), [control after](ncc-07m-gift-lifecycle-reconciliation-01-control-after-360x640.png), [candidate before](ncc-07m-gift-lifecycle-reconciliation-01-candidate-before-360x640.png), [candidate during Gift](ncc-07m-gift-lifecycle-reconciliation-01-candidate-during-360x640.png), [candidate after completion](ncc-07m-gift-lifecycle-reconciliation-01-candidate-after-360x640.png). The cue is visible during the matching Director action and absent after completion.
- A fresh Edge 360×640 run enabled audio, JOINed A and B, started B's Gift, then clicked Reset while the actual Director action was ACTIVE. Before Reset: `mock:standing:gift:3`, Viewer B/slot 99, sequence 4, queue depth 0, scene time 12.6. After reload: 98 NPCs, no joined viewer, empty event panel, AudioContext `none`. The post-reset door sample was OPEN with no lease because autonomous activity resumed; this was not a door-safety test. [Compact trace](ncc-07m-gift-lifecycle-reconciliation-01-reset-active-browser-trace.json), REA evidence ID `ev_5bdf2e45276097c1fd01f49e323e44b16cc0120fcb2ab34fb7adcc77cc886123`, final screenshot SHA-256 `4ffe04ca074b8b74ee191a5b5164850f8d92228ec77f8e22372783af5c75ff0b`.
- **Browser diagnostics: REVISE.** Two `favicon.ico` 404 console errors occurred across initial load/reload; no page-error events were recorded. These are unrelated to lifecycle behavior and were not changed.
- Candidate completed-Gift runtime receipt: 100 actors retained; diagnostics empty; collision, grounding, and floor-support violations all 0; door CLOSED without lease; BAR unoccupied. Performance was not benchmarked.

## Tests

- Focused: `node --test experiments/standing-club-100-physics-entrance-04/preview/gift-lifecycle-reconciliation.test.mjs experiments/standing-club-100-physics-entrance-04/preview/local-audio-session.test.mjs tests/thai-mock-live-test-panel.test.mjs` — **31 passed, 0 failed**.
- Full `node --test` — **256 passed, 0 failed, 0 skipped**.
- Changed JavaScript passed `node --check`; capture server passed Python compile; `git diff --check` passed with existing LF→CRLF warnings only.
- Logs: [focused](ncc-07m-gift-lifecycle-reconciliation-01-focused-tests.tap.txt), [full suite](ncc-07m-gift-lifecycle-reconciliation-01-full-tests.tap.txt).

## Source identity and changed files

Candidate source identity is `local-d4bd2ae4b5843d46618308a6ce6628f4baa0f048f846869b977a1c84bda3a297`. The manifest has 10 served-resource SHA-256 values and zero resource errors. Its algorithm label says “sorted resource path”; independent reproduction matched the revision using manifest-declared order. The separate historical manifest field says `local-d4ad27625cc2f97803504d8774d579a7750b619e80c65d95b79668b618cddfe2` and is explicitly stale.

Changed source SHA-256 values:

- `thai-mock-live-event-lifecycle.mjs` — `facd57a8193f169f7abfd186c082ecf3077a8a6227952fd0e6d2e69b15d18939`
- `thai-mock-live-test-panel.mjs` — `9302c7ed343ea376b2482c1046b7e3c241351eb746b83749bee0a732b4ee3322`
- `scene.mjs` — `7b3ab942a0f3adeb23767816bb6f46cc6546334e5b5cc242a0d43e2d25179852`
- `index.html` — `729c59df04e16e411e15ec3c59f3e08942b2378e89a978a7fae1fd713b9b3112`
- `capture-server.py` — `b29b346773fbe0d09f6ec0197d7388956168e36fdd59a572ff4efdb012665b2e`
- `gift-lifecycle-reconciliation.test.mjs` — `23c52c9ca6f0660e2d8843a92858047bdce9f1e55f6bdcd750a0201703f0fb54`
- `tests/thai-mock-live-test-panel.test.mjs` — `d2e70000adb843c6922c88ff133b0a2a785007f3647dbcad4cea1e3bd7e18563`

The report, compact Reset trace, two TAP logs, six PNGs, WebM, and capture JSON are in this evidence directory. No Director source or gameplay rules changed. Existing dirty work was preserved; no Git write operation was used.

Two evidence side effects are disclosed: the previous `ncc-07l-minimal-local-audio-integration-01-before-360x640.png` path now contains 07M control capture data, so its exact old bytes are unavailable there; preview startup refreshed four fixed-name 04E door-state 1080×1920 PNGs. Archived door frames exist, but exact pre-overwrite byte matches were not established, so none were substituted.

## Verdicts

- **ROOT CAUSE:** CONFIRMED.
- **LIFECYCLE CORRECTNESS:** PASS.
- **07L AUDIO REGRESSION:** PASS for AV recording/decode and Reset cleanup.
- **MULTI-FRAME VIDEO DECODE:** PASS; full-stream continuity not assessed.
- **BROWSER DIAGNOSTICS:** REVISE (favicon 404 only).
- **OWNER AUDIO QUALITY:** PENDING.
- **PERFORMANCE:** NOT ASSESSED IN 07M; prior concern remains open.
- **REAL TIKTOK LIVE:** NOT ASSESSED.
- **07L closure:** the specific Gift lifecycle defect is resolved; 07L is not fully closed because audio quality remains owner-pending and active-audio page-hide behavior/full-stream smoothness were not assessed.

**IMPLEMENTED:** observer semantics and authoritative reconciliation, source-pinned AV proof, active-Gift Reset proof. **TESTED:** 31 focused and 256 full Node tests plus Edge/browser/media checks. **BLOCKED:** none for the lifecycle repair. **OWNER-REVIEW:** audio quality and visual evidence pending. **NEXT READY:** owner review of the Gift cue and local AV clip; keep performance and real LIVE as separate work.

