# Standing Club Real Motion 02

## Status

- **Implemented:** Isolated standing-only preview, using the existing `WorldDirector` and `MockEventSource`.
- **Tested:** 102 passed, 0 failed, 0 skipped with `node --test`.
- **Owner review:** Pending. No visual approval is claimed.
- **Visual result:** **REVISE** against the approved master. The inherited environment is spacious painted artwork with five floor actors, while the approved master is denser pixel-art with balcony activity. The Nov. 15 all-standing override intentionally removes the master’s sofas and bar stools.
- **Blocked:** No functional blocker for movement, NPC crossing, mock Gifts or BAR. The remaining style and crowd-density gap would require a separately scoped environment/crowd art pass.

## Run locally

From the repository root:

```powershell
python experiments/standing-club-real-motion-02/preview/capture-server.py
```

Open `http://127.0.0.1:8792/experiments/standing-club-real-motion-02/preview/`. The page is mock-only and uses the local evidence receiver. It does not connect to TikTok LIVE.

## Input review

All files in the supplied mission pack were read, including `00_READ_FIRST.md`, `01_MASTER_AGENT_PROMPT.txt`, `02_ARCHIVE_AUDIT.md`, `03_ACCEPTANCE_MATRIX.md`, and both image references. The written November 15 standing-only override controls this preview. The November 14 visual master still depicts sofas and bar stools; those elements are intentionally absent here, while its neon palette, club zones and existing environment source remain the visual comparison authority. No conflict remains for this mission's furniture rule.

## Implementation

- Five NPCs reuse their existing approved identity sprites and Director registrations. The viewer uses the existing body atlas and the circular mock portrait as its head.
- `WorldDirector.configureAutonomy` defaults to and requires `actorContact: 'soft'`. Actors may overlap and cross; registered static furniture, door panels, and wall/floor bounds remain solid.
- The registered standing layout contains one stool-free bar and three cocktail-table sprites. Table visual anchors, interaction points, four approach points and collision cells share the existing isometric world projection. All table anchors are inside the walkable floor.
- Walking phase advances with Director-owned world distance and alternates eight articulated poses. Twelve distinct dance clips each have a multi-pose joint sequence. NPCs and viewer actors share the motion renderer.
- Gift Solo, Party and Chaos use the existing mock event path. No Gift contract or real LIVE adapter changed.

## Verification evidence

- Full suite: `node --test` — **102 passed, 0 failed, 0 skipped**.
- Focused suite: `node --test experiments/standing-club-real-motion-02/preview/standing-preview.test.mjs tests/director-autonomy.test.mjs tests/director-bar.test.mjs` — **19 passed, 0 failed**.
- Browser replay: mock JOIN created viewer actor `0`; BAR moved it from `(6,8)` to `(12,3)`, completed the interaction and released the slot. The final state was `resumed`; the profile head remained attached.
- Trace covers 198.63 Director seconds and 1,848 samples. It records 786 zero-viewer samples, one head-on NPC crossing, no rounded actor sample in a blocked cell, no seat state, and no runtime error/unhandled-rejection diagnostics.
- Each of the five NPCs recorded all eight walk keys and all twelve dance routines. The viewer recorded all eight walk keys and three dance routines during the captured interval.
- Steady browser frame intervals: p50/p95/p99 **16.7/16.9/17.5 ms** over 1,200 frames. Screen capture and recording briefly raised p99 to about 33 ms.
- Browser-created images are exact canvas rasters at **360×640** and **1080×1920**. The 30-second `MediaRecorder` output includes JOIN→BAR→RESUME and a Party Gift. Solo, Party and Chaos mock Gift events were each accepted in the browser feed.
- `preview/evidence/standing-club-master-runtime-comparison.png` compares the approved full-club master against the viewer-active runtime. The two zero-viewer captures are retained separately from the viewer-active pair.

## Mission changes

- Source checkpoint: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`; the repository already had unrelated dirty/untracked work at intake.
- `CHECKPOINT.md`
- `public/src/world-director.mjs` — opt-in soft actor contact; prior BAR route-recovery work already in the dirty tree was preserved.
- `tests/director-autonomy.test.mjs` — head-on crossing regression.
- This experiment: `preview/index.html`, `scene.mjs`, `standing-config.mjs`, `motion-library.mjs`, `scene-manifest.json`, `standing-preview.test.mjs`, and `capture-server.py`.
- New assets: `assets/standing-cocktail-tables-source-sheet.png`, `assets/cocktail-table-round.png`, `assets/cocktail-table-hex.png`, `assets/cocktail-table-square.png`, and `assets/bar-counter-front-standing.png`.
- Evidence: the copied approved reference, two viewer-active captures, two zero-viewer captures, motion trace, 30-second WebM, contact sheet and master/runtime comparison under `preview/evidence/`.

The checkout was already dirty at intake. Existing Studio work, older experiments, tests and artifacts were left in place. No Git staging, commit, push, PR, merge or deployment was performed.
