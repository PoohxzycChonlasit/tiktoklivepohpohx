# FULL-ENVIRONMENT-ASSET-REBUILD-01 — Integrated Mock Preview

**Current status:** integrated isolated 2D mock scene; visual status **REVISE**. This is not the public Studio renderer, not proof of owner visual acceptance, and not a production-ready art pack.

## Run

From the repository root:

```powershell
python -m http.server 8789 --bind 127.0.0.1
```

Open `http://127.0.0.1:8789/experiments/full-environment-asset-rebuild-01/`.

## Current scene and ownership

`index.html` loads `scene.mjs`, which imports the existing `WorldDirector` and `MockEventSource` from `public/src/`. The preview constructs a Director instance for its isolated mock page; it does not add a second Director to the public Studio or production event flow. The scene exercises five autonomous NPCs and one mock viewer actor, including the existing BAR and VIP sofa interactions. The Director remains the source of projected actor positions and action states for this page.

The preview has its own canvas renderer. It imports avatar rendering and world geometry from `../full-2d-isometric-club-01/`, and loads environment/NPC assets from this experiment plus registration and sofa layers from `../asset-registration-02/`. These relative import and fetch paths are active dependencies; do not move the three directories without a tested path migration.

## Evidence and limitations

Mission captures and replay traces are retained under `evidence/` at the repository root. Prior browser evidence exercised actor movement, five-NPC autonomy, BAR interaction and VIP SIT/STAND/RESUME; the last reported regression suite had 87 passing tests. Re-run the suite before relying on that count.

The environment is still visually sparse relative to the approved master. The public Studio still renders the legacy SOCIAL LOUNGE scene. The sofa seated actor composition, including cushion contact, body registration, table clearance and occlusion, remains under review. `evidence/master-vs-runtime.jpg` compares an empty-club rendering against a populated master and is not the latest or a like-for-like acceptance comparison. Tests and old captures do not establish visual approval.

## Historical note

The first version of this experiment was an empty-environment asset candidate with six independent layers and visual screen-space estimates. Its original source/provenance, manifests, limitations, and captures remain in the experiment assets and evidence. That earlier description is superseded by the integrated scene documented above; it must not be used to infer calibrated world anchors, production-ready sprites, or current runtime behavior.
