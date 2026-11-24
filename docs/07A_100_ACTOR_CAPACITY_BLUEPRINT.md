# 07A — 100-Actor Capacity Blueprint

**Status:** Design proposal; runtime implementation not authorized by this mission  
**Date:** 2026-11-22 (Asia/Bangkok)  
**Decision owner:** Project owner  
**Scope:** Read-only source/evidence inspection; this note and the checkpoint are the only intended changes

## Decision summary

Recommend the first 100-slot multi-viewer experiment use **98 autonomous NPC registrations plus two physical viewer slots**, with explicit viewer actor IDs `[0, 99]`. Keep the normal preview at its current 99-NPC/one-viewer configuration. Make the two-viewer 100-slot setup an opt-in scenario only.

This is the smallest capacity experiment that reuses the already exercised two-viewer contract. It changes the population scale from the verified 18 NPCs plus two viewers at capacity 20 to 98 NPCs plus two viewers at capacity 100. Reset begins with 98 active NPCs; Viewer A JOIN raises the active count to 99; Viewer B JOIN raises it to 100. A third distinct physical viewer must receive the Director's truthful `viewer-capacity-full` rejection. No slot is reserved by deleting, replacing, or silently reassigning an NPC.

The 100 value is a **hard upper bound**, not a promise that 100 actors are active before viewers join. Keeping 99 NPCs active after Reset and admitting two additional physical viewers would require 101 bodies and violate the existing physical cap. If exactly 100 visible actors must be present at all times, the owner must choose either one physical viewer slot, actorless participation, or a different product rule.

Do not implement until the owner confirms the physical viewer policy, Reset count, JOIN admission rule, and full-capacity rejection policy listed below.

## Current source and evidence

### Source identity

- Current checkout Git HEAD: `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`.
- Working tree: dirty; unrelated edits and experiments are present and were preserved.
- Latest verified 06K source pin: `local-7c43325ee8087b38d54a8a6dc07dda1667fb46ee650deeac17152e44089da5a0`; its 19 pinned source rows were served byte-identically in the two-viewer Edge run. This was a 20-slot opt-in scenario, not a 100-actor run.
- Current relevant file hashes at this design audit:

| File | SHA-256 |
|---|---|
| `public/src/world-director.mjs` | `99865A211CB250AB5311593FA6B355BABF17C9F32B002234573A2118D40E0A25` |
| `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` | `1D3E19D148867D8AC36FF8422BAFE3C39A63D32527D218A1C6ED5D6719579DF9` |
| `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs` | `8A1B2AA2BF6F43CAEE026053F8AF4CF9E8C509FB2F71943F07F1555B4B6630F9` |
| `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs` | `9AC804A8D74D58D76F561C990077526C44A93C685C90C33BB474AAEEE3BDB447` |
| `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs` | `D793348383121D10CA815CA94B53FF920A93A94B7BB8B0F00E1D8A742C87E68D` |

### Verified design constraints

- `WorldDirector` creates one character record per configured capacity. Its physical capacity is 100; `MAX_CHARACTER_CAPACITY` retains a legacy bound of 101, which must not be used for this product scenario.
- The normal preview selects 100 physical slots, registers 99 NPCs, and leaves one viewer slot. It does not enable strict multi-viewer slot allocation by default. The legacy allocation path can reuse/overwrite an occupied actor, so the normal path must remain unchanged and must not be used to claim safe concurrent viewers.
- The opt-in two-viewer scenario currently requires `owner-test=06h-two-viewer-prototype-01`, `viewer-scenario=two`, and `physical-actors=20`; it registers 18 NPCs, reserves `[0, 19]`, requires provider IDs, and uses the 06K safe-exit/reuse option. This path already rejects a third identity without overwriting either admitted viewer.
- `physics-config.mjs` generates NPC actor IDs sequentially from 1. Therefore 98 NPCs occupy IDs 1–98 and leave IDs 0 and 99 available for explicit viewer slots. Its existing `viewerActorIds` and `viewerEntryTargets` configuration can express this mapping. Scene configuration currently hardcodes the two-viewer mode to 20 slots and `[0, 19]`.
- Viewer DANCE/GIFT/BAR actions use Director-owned identity-to-actor resolution and the existing serialized event queue. They do not execute concurrently. BAR remains one globally exclusive resource. Door occupancy, static-world collision, floor support, actor pass-through, and safe exit/re-entry rules remain Director/world invariants.
- The current strict viewer configuration resolves a viewer slot for valid viewer events; a separate actorless spectator identity/event model was not found. Whether non-JOIN events may claim a physical slot before JOIN, or must be rejected until JOIN, is not established as an owner-approved product rule.

### Prior evidence, with limits

| Evidence | Observed result | What it does and does not establish |
|---|---|---|
| 06G contract note, `docs/06G_MULTIVIEWER_CONTRACT_DESIGN.md` | Proposed 18 NPCs + slots `[0,19]`, explicit capacity rejection, stable provider IDs, one Director queue, exclusive BAR. | Design baseline; not a runtime result. Its early EXIT-retain recommendation is superseded by the later opt-in safe-release behavior exercised in 06J/06K. |
| 06K browser result, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06k-continuous-turnover-safety-20261122T120513446Z/ncc-06k-continuous-turnover-safety-browser-results.json` | At cap 20, 18 NPCs plus viewer slots `[0,19]`; three A→C→A turnover cycles without Reset; two Edge viewports; 78 exact-size screenshots; zero sampled collision, grounding, floor-support, and door-panel mismatch violations. 37/37 focused and 226/226 full tests reported in `CHECKPOINT.md`. | Latest source-pinned proof of two-viewer identity and safe turnover at 20. It does not test 100 actors or performance at that scale. |
| Canonical 05-03 capacity result, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-03-current-source-capacity-results.json` | Source `local-c50e612bffe28455b355752cb6e0b2a4a3819fbe34a3dc905a41873996cb5073`; seed 409; 100 actors = 99 NPCs + one viewer; 60 simulated seconds; 95 ordinary NPC meaningful walks; 93 unique NPCs danced; zero collision/grounding violations. | Deterministic capacity result for its pinned 05-03 source. It is not a two-viewer test and predates the 06K source. The similarly named `...attempt3-results.json` has a different source pin and is not substituted for the canonical result. |
| 05-04 matched browser capture pair, `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-05-04-capture-path-diagnosis-ab-results.json` | Source `local-a97bc791ed77e8235c4187763746c38d57fbdd5afe46c73939eca9904406b59`; 100 actors = 99 NPCs + one viewer; seed 409; 1080×1920; 60 seconds. Uncaptured frame p50/p95/p99 16.7/16.8/16.9 ms; VP9 captured 16.7/33.2/49.5 ms. Canvas render p95 changed 9.1→13.7 ms; Director p95 1.7→2.1 ms. Captured run recorded 9 long tasks totaling 715 ms. | Recording-path association was supported by one matched pair; encoder CPU versus compositor/scheduling contribution remained unassessed. This source is not the 06K source, and the result is not a current 100-actor two-viewer performance baseline. |

The 05-03 evidence audit rejected the historical 04D artifact as stale. The current-source 05-03 canonical paths above are used instead. The freshest 06K run validates two-viewer behavior at 20 only. **Current-source 100-actor multi-viewer performance is NOT VERIFIED.**

## Capacity options

All options use `actorCapacity=100`, fixed NPC IDs starting at 1, explicit non-overlapping viewer IDs, and an active-actor count no greater than 100. Viewer slots are capacity reservations; an unclaimed slot is not a hidden or simulated actor.

| Candidate | NPC registrations | Viewer slots | Clean Reset active actors | Active count with all viewer slots claimed | Strength | Cost / risk |
|---|---:|---|---:|---:|---|---|
| **98 + 2 — recommended first** | 98 (IDs 1–98) | `[0, 99]` | 98 | 100 | Direct scale-up of the proven 18+2 policy; only two viewer identities and existing A/B/C owner-panel test controls are needed; preserves 98 autonomous NPCs at zero viewers. | Two fewer NPCs than the current single-viewer 100-actor composition at Reset; concurrent physical viewer cap is two. |
| 90 + 10 | 90 (IDs 1–90) | `[0, 91, 92, 93, 94, 95, 96, 97, 98, 99]` | 90 | 100 | Supports a larger physical viewer audience while respecting the same hard cap. | Nine fewer NPCs than 98+2 at Reset; more identity, event-routing, re-entry, UI, and BAR contention cases; no 10-viewer evidence exists. |
| 80 + 20 | 80 (IDs 1–80) | `[0, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99]` | 80 | 100 | Highest physical viewer allowance while staying within the actor cap. | Nineteen fewer NPCs than 98+2 at Reset; requires a larger identity/control matrix and stresses shared event/entrance/BAR contention without prior evidence. |

More reserved slots do not automatically create more realism. Under the current physical model, slots become visible bodies when claimed. A separate virtual spectator count could preserve a full NPC crowd, but it must not be reported as physical actors.

## Participation and capacity policy

| Model | Physical-slot use | Existing support | Recommendation for first 100-slot slice |
|---|---|---|---|
| Physical viewer actor | One reserved Director actor slot per admitted viewer; JOIN walks through the real door and the actor participates in the world. | Supported by the current Director and 06K opt-in configuration. | Use this for two viewers only: A→slot 0, B→slot 99. Keep the stable provider ID attached to its slot/return lock. |
| Nonphysical spectator | Viewer identity can send event-only COMMENT/GIFT inputs without a rendered actor. | No actorless spectator contract was found; strict viewer events currently resolve a physical viewer slot. Gift effects also have actor attribution semantics. | Do not count or implement this as part of the first slice. If desired later, specify separate virtual audience counts and which event types are actorless, log-only, or actor-targeted. |
| Explicit capacity rejection | No free reserved physical viewer slot; Gateway receipt may be recorded, but Director returns `viewer-capacity-full` and does not mutate actors/actions/door/BAR. | Proven as the strict-slot policy in the 20-slot prototype. | Use for Viewer C when both physical viewer slots are owned. Do not queue, evict, or silently reuse an actor. |

**JOIN admission rule still needs owner confirmation.** For clear physical counts, the proposed 07B contract is that JOIN claims/activates a viewer slot; actor-targeted DANCE, GIFT, and BAR require that identity to have a viewer slot/session, otherwise they receive a truthful `viewer-not-joined`/capacity outcome. The current strict resolver can resolve a slot for non-JOIN events, so this rule must not be assumed to exist until explicitly implemented and tested. A log-only COMMENT may be permitted without a physical slot only if its actorless semantics are defined; this blueprint does not authorize it.

Preserve the 06K opt-in safe EXIT behavior: stop accepting new non-JOIN actions after EXIT is accepted, let existing work and the physical exit finish, release the slot only after safe outside/floor/door checks, and keep same-identity return affinity according to the verified 06K contract. Reset clears all viewer identity ownership. Confirm that exact policy before reusing it at 100; 06G's earlier retain-until-Reset proposal is historical.

## Recommended first implementation slice (future authorization required)

### Invariants

1. `actorCapacity` and the maximum active physical actor count are exactly 100; never use the legacy 101-record allowance for active actors.
2. Opt-in configuration has 98 autonomous registrations, viewer slots `[0, 99]`, stable non-empty provider IDs, and no actor ID appears in both sets.
3. After Reset, active count is 98; after A JOIN, 99; after B JOIN, 100; no stage exceeds 100. No viewer overwrites another viewer or an NPC.
4. A third distinct identity is rejected by the WorldDirector as `viewer-capacity-full`. Rejection leaves actor identities, actions, reservations, door state, and capacity unchanged.
5. Event ID deduplication, queue ordering, per-event viewerActorId binding, correct DANCE/GIFT attribution, single BAR ownership, and safe door/EXIT lifecycle remain Director-owned.
6. Existing 06K safe exit/reuse behavior is preserved. No Reset is inserted between the turnover steps under test.
7. Actor pass-through remains; all static solids, door panels, floor support, grounding, and world collision checks remain unchanged.
8. The normal 99-NPC/one-viewer default is byte-for-byte/configuration-equivalent in behavior unless the owner separately authorizes a product default change.
9. Lifecycle state is based on actual Director results; a Gateway receipt or queued event is never labelled completed.

### Deterministic test matrix

1. Construct cap 100 with NPCs 1–98 and strict viewer slots 0/99. Assert clean baseline 98 active NPCs and two unclaimed viewer slots.
2. JOIN A and B through the existing Mock Event Gateway. Assert A→0 and B→99, each present once, with stable distinct provider IDs. Assert count transitions 98→99→100.
3. Repeat JOIN and event delivery IDs. Assert same identity/slot is reused, duplicate IDs do no work, and no actor count changes unexpectedly.
4. Dispatch A DANCE and B's existing viewer-focused GIFT close together. Assert the existing Director queue preserves attribution; neither changes the other's identity or actor target.
5. Have A and B contend for the single BAR. Assert exactly one Director-owned reservation at a time, truthful occupied/rejected/waiting result per existing contract, and clean release before transfer.
6. EXIT A while B remains. Verify door sensor, safe outside position, support/collision, 06K slot release/return behavior, and no duplicate or orphaned actor. Re-enter A without Reset and confirm affinity semantics.
7. With both slots owned, JOIN C. Assert a terminal `REJECTED · viewer-capacity-full` receipt and an unchanged Director snapshot for all world/resource fields.
8. Reset. Assert 98 NPCs, no viewer identities/actions/leases, empty event work, and a safe door/sensor state.
9. Run the same checks at physical count 20 as a control. Keep 5/20/50/100 single-viewer capacity checks intact.
10. Sample actor count, support, collision, grounding, door panel/sensor agreement, BAR owner, viewer ID→slot mapping, and queue receipts throughout a real browser replay at 360×640 and 1080×1920.

### Browser and performance evidence for that future slice

- Use the normal WorldDirector, existing Mock Gateway, and an opt-in query/config profile; do not add a second Director or event queue.
- Capture before, during, and after A/B JOIN, event isolation, BAR contention, EXIT/re-entry, C rejection, and Reset. Preserve actor-ID and provider-ID traces with the screenshots.
- Run a matched 100-actor 60-second uncaptured versus VP9-captured comparison at seed 409, identical source/config/presentation, and isolated sequential browser profiles. Record frame interval, render, Director, scheduling gaps, long tasks, heap/cache, visible/active actor counts, simulation/wall ratio, errors, and violations separately. Compare with the historical 05-04 association but do not claim that its numbers are current.
- Do not claim sustained 60 FPS. The prior 05-04 pair showed recorded frame p95/p99 of 33.2/49.5 ms and only established association with the recording path; attribution within capture/compositor/scheduling remains open.

## Proposed implementation file inventory

No runtime or test files were changed by 07A. If the owner approves 07B, keep edits to this inventory unless a demonstrated blocker requires one additional file:

| File | Proposed responsibility |
|---|---|
| `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` | Add a gated opt-in 100-slot two-viewer profile; use 98 NPCs, viewer IDs `[0,99]`, explicit entry target for slot 99, and three mock profiles A/B/C. Keep default path unchanged. |
| `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs` | Reuse current generic actor/viewer-slot options. Change only if a focused test proves a required target/role cannot be expressed. |
| `public/src/world-director.mjs` | Prefer no change. Change only if 100-slot reproduction exposes a defect in current 06K allocation, safe release, identity binding, queue, or capacity rejection. |
| `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs` | Prefer no change; existing panel accepts viewer profiles. Modify only if the opt-in profile cannot select A/B/C and show truthful actor outcomes. |
| `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-event-lifecycle.mjs` | Prefer no change; add lifecycle representation only if actual Director capacity rejection/session admission cannot be shown truthfully. |
| `tests/director-multi-viewer.test.mjs` | Extend with 100-capacity composition, A/B/C, attribution, turnover, BAR, door, Reset, and invariants. |
| `tests/thai-mock-live-test-panel.test.mjs` | Extend only for opt-in identity selection/lifecycle outcomes if panel integration changes. |
| `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-07b-100-actor-two-viewer-proof.mjs` | Add one bounded Edge proof runner for exact source pin, 20/100 comparison, two viewports, and lifecycle/physics evidence. |

No architecture, art, normal defaults, LIVE integration, new queue, actorless spectator system, or 10/20-viewer controls are in this first implementation inventory.

## Owner decisions and next bounded action

1. Approve 98 NPCs + two physical viewers as an opt-in 100-slot maximum, accepting 98 active actors after Reset and up to 100 after both viewers join.
2. Confirm the physical JOIN-first rule for DANCE/GIFT/BAR, and whether ordinary log-only COMMENT is allowed without a physical viewer slot.
3. Confirm full-slot behavior is explicit rejection, not queueing or eviction.
4. Confirm the 06K safe EXIT/re-entry affinity policy for 100 slots.
5. Defer 90+10 and 80+20 until the 98+2 proof passes and a larger viewer count is explicitly needed.

**Next ready:** after owner authorization, implement only the opt-in 98+2 profile and prove the existing two-viewer lifecycle at capacity 100. Do not change default capacity, start 10/20-viewer work, or claim 100-actor multi-viewer support before that evidence exists.

## 07A result

- **IMPLEMENTED:** capacity comparison, source-backed contract analysis, and future acceptance blueprint documented.
- **TESTED:** not run; this is a design-only mission and no runtime/test-source files changed.
- **OWNER-REVIEW:** required for the capacity and participation choices above.
- **BLOCKED:** no implementation blocker; runtime authorization and owner decisions are the dependency.
- **NEXT READY:** owner review, then a bounded opt-in 98+2 implementation mission if approved.
