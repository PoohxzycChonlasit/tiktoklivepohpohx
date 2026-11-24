# 12 — Next ready implementation mission

## PUBLIC-2D-VERTICAL-SLICE-INTEGRATION-01

**Goal:** let the owner see the actual living 2D nightclub respond to supported mock viewer events in the existing public 9:16 Studio, using one authoritative Director.

### Why this is next

The public studio currently renders the older SOCIAL LOUNGE projection. The better evidenced 100-actor living scene is an isolated page with its own Director, renderer and mock source. Another content/visual feature in that isolated page will not close the product gap. The first implementation should connect the established renderer to the product output path without copying world state.

### Scope

- Map the current production Director projection and event/loopback path into the living-club renderer.
- Preserve the existing public Director as the sole source of actor/action/event truth; if its contract cannot support required projection fields, document and test the smallest additive compatible change before implementing it.
- Keep the 07M isolated preview as a regression fixture, not a second in-product simulation.
- Keep mock-only events, 100-actor capacity and latest standing-only/static-balcony decisions.
- Keep owner diagnostics separate from the audience canvas. Do not enable 07D/07E, 07F/07G or local audio by default.
- No art redesign, Live provider, new gameplay, or whole Studio rewrite.

### Acceptance

1. Clean browser start shows the approved club scene, not the legacy SOCIAL LOUNGE canvas.
2. Existing Director identity/actor state is the one rendered; no second Director, mirrored actor map or shadow simulation exists.
3. With a mock viewer, demonstrate Gateway RECEIVED/QUEUED, Director ACTIVE/COMPLETED, physical JOIN through the safe door, supported floor position, one visible DANCE or Solo GIFT, one BAR visit/release and clean EXIT/reset.
4. Show truthful rejection at capacity or on one existing genuine rejection condition.
5. Capture current-source browser evidence at 360×640 and 1080×1920 plus one short motion clip and event/actor trace.
6. Verify actor count, identity, static collision/floor support, door safety, no duplicate actions and no errors/warnings. Run focused tests and full discovered Node suite.
7. Compare against the approved full master and state remaining visual mismatches. Owner visual review remains pending until the owner sees the actual product output.

### Stop conditions and dependencies

Stop if integration requires a second in-product Director, false event completion, replacing the approved composition, bypassing the door/solid/support rules, enabling rejected balcony work or changing the provider/LIVE boundary. Current current-source modules, mock gateway, environment manifest/assets and event tests are available locally; exact projection contract and transitive asset packaging must be inspected before the edit.

### Status

**READY FOR A SEPARATE OWNER-AUTHORIZED IMPLEMENTATION MISSION.** This product review does not start that implementation. The only review-session runtime defect noted is the 07M favicon 404; it remains a low-priority follow-up because it requires fresh browser validation and does not block the product integration decision.
