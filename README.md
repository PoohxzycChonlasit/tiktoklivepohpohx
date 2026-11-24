# NO CHILL CLUB

Mock-first **2D isometric social life simulation** for a portrait 9:16 broadcast feed. The current recovery baseline is the pushed commit `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0` on `codex/full-project-recovery-and-github-sync-01`.

The project preserves one `WorldDirector`, five owner-approved original NPC designs, circular mock profile-photo heads for viewer actors, and Director-owned BAR and VIP sofa actions. The approved 2026-11-14 reference pack is the visual authority. The public Studio still displays the older demo scene; the newer living-club preview remains isolated. Overall runtime visual acceptance is **REVISE**. No real TikTok LIVE connection has been tested.

## Quick start

Requirements already available on the project machine: Node.js and Python 3. No package installation is needed.

Run the project tests:

```powershell
node --test
```

Run the public Studio and loopback snapshot bridge (the server defaults its web root to `public/`):

```powershell
python server/loopback_server.py --port 4173
```

Open `http://127.0.0.1:4173/studio/` for the local DEMO Studio, `http://127.0.0.1:4173/console/` for the owner console, or `http://127.0.0.1:4173/overlay/` for the public 9:16 canvas.

Run the isolated living-club mock preview in a separate terminal from the repository root:

```powershell
python -m http.server 8789 --bind 127.0.0.1
```

Open `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/`. It directly instantiates the existing `WorldDirector` with mock events for local testing; it is not yet the public Studio renderer.

## Start here

- [Project baseline](docs/PROJECT_BASELINE.md) — current source of truth and next READY mission.
- [Repository cleanup plan](docs/REPO_CLEANUP_PLAN.md) — inventory, dependencies, local material, and safe migration batches.
- [LIVE MVP roadmap](docs/LIVE_MVP_ROADMAP.md) — gated mock, rehearsal, and separately authorized LIVE path.
- [Checkpoint](CHECKPOINT.md) — latest verified checkpoint and preserved historical log.
- [Recovery audit](docs/NO_CHILL_CLUB_PROJECT_RECOVERY_AUDIT.md) — 2026-11-15 evidence snapshot before this documentation consolidation.

The owner-supplied master pack is stored outside the repository. Do not replace it with historical `design/reference/` images or promote an experiment screenshot as visual acceptance. All browser buttons and current event sources are local DEMO/mock paths; do not connect an account or broadcast as part of routine preview.
