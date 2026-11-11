# NO CHILL CLUB — LIVE-MVP-02

**Updated:** 2026-11-11 (Asia/Bangkok)
**Status:** **OWNER-REVIEW.** The public loop and the stage label are recorded. The sleeve measurement improved on a controlled lead-22 render. Visual acceptance is open. Public LIVE is blocked.

## IMPLEMENTED

The public overlay still draws one planted dancer from `public/assets/club/tee/frame-01.png`. No new character, outfit, or mode. The renderer and the groove math are the same 4-second phrase: lead 22°, follow 10°, angle and speed 0 at both seams, warp stopped at y = 1160, feet at y = 1360.

The stage count now says **1 ON STAGE**. One body is drawn. The director roster stays 20. The console intro says the same thing. The hoodie manifest and hoodie files are unchanged.

The sleeve pass is local to `public/src/tee-groove.mjs`. The forearm and cuff from y = 980 down rotate as one rigid piece, so the hem no longer shears into a separate trail. A shirt-colored liner fills only the medial armpit that the raised arm uncovers, including the orange pixels next to the seam. The outer cuff edge is not repainted. The portrait painter is unchanged: the same disc is used for the idle name, JOIN, SOLO, and the return.

## TESTED

`node --test tests/runtime.test.mjs tests/loopback.test.mjs tests/tikfinity.test.mjs tests/live-mvp.test.mjs` — **32 passed, 0 failed**.

Two Chrome processes, loopback on `127.0.0.1:4173`. Console START, mock JOIN for คุณพลอย, mock Gift SOLO. TikFinity stayed off.

Playback and timing:

- `evidence/live-mvp-02/playback.webm` — 1,379,753 bytes, EBML `1A 45 DF A3`, VP8 and Opus
- `evidence/live-mvp-02/timing.json`
- Paint on 360 frames: p50 7.1 ms, p95 9.6 ms, max 20.0 ms
- Real rAF spacing, 180 frames, taken before any clock hold: p50 16.7 ms, p95 33.5 ms, max 47.9 ms
- Audio `running`, bpm 120, program output on the overlay
- Tee status: sleeves ready, warp below y 1160, liner 39727 px

Public stills:

- `s-groove.png` — club wide, scale 1, **1 ON STAGE**, roster still 20
- `s-join.png` — `คุณพลอย JOINED`, welcome line, camera scale 1.14, **1 ON STAGE**, badge คุณพลอย
- `s-peak.png` — SOLO, scale 1.85, DEMO, special-show count 1, **1 ON STAGE**. The clock log after this grab reads lead 0.51, so this still is the solo close-up near the bottom of the phrase, not the top
- `s-return.png` — still inside SOLO (scale 1.85, lead 14.8). It does not show the club-wide return
- `mobile-live.png` — 780×1688 after the solo, scale 1, lead 19.6, current event cleared, name คุณพลอย. This is the club-wide recovery

Sleeve measurement, magenta ground, exact groove time, not the public screenshot:

- Rest, lead 0: enclosed armpit hole 142 px. Same count as before this fill. `sleeve-rest.png`
- Peak, lead 22: enclosed hole 57 px, down from 1174 px on the previous liner. Detached white cuff pixels: 2. `sleeve-peak.png`
- `before-after-sleeve.png` — the fixed dancer at lead 0 beside lead 22
- Public before remains `evidence/live-mvp-01/s-peak.png`
- Thin white-pixel count on the public solo stills: 15 before, 15 after. This pass did not add a new fringe on that frame

Portrait measurement on the solo badge: gold ring center about (544, 1015). The face sits above that center and the two initials sit below it, on the same x. JOIN, SOLO, and recovery call the same painter.

## BLOCKED

Visual approval is open. The saved public solo still is not the top of the phrase, and review of that frame still sees a light edge at the cuff and a small opening under the sleeve. The controlled lead-22 render is the measurement, not a substitute for owner acceptance.

Public LIVE, a live TikTok account, real Gifts, and broadcasting are blocked. TikFinity was not connected. OBS was not launched. The frozen v0.3 baseline HTML was not edited. The hoodie files stay on disk as the rollback.

Passing tests do not establish visual approval or public LIVE readiness.

## OWNER-REVIEW

Watch the live screen, then the recording.

1. The loopback server is the one on `127.0.0.1:4173`. Console: `http://127.0.0.1:4173/console/` . Overlay: `http://127.0.0.1:4173/overlay/` .
2. Press START PARTY. The score reads 1 ON STAGE. The roster in the console stays 20.
3. Press JOIN. The spotlight and the ring use the viewer name (default คุณพลอย).
4. Press SOLO DANCE. The camera moves in, the DEMO mark shows, then it glides back to the wide club.

Recording: `evidence/live-mvp-02/playback.webm`. Public solo still: `evidence/live-mvp-02/s-peak.png`. Phone still: `evidence/live-mvp-02/mobile-live.png`. Sleeve measurement: `evidence/live-mvp-02/before-after-sleeve.png`.

Stop here for owner review.
