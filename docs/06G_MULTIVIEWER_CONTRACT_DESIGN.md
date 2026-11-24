# 06G Multi-Viewer Contract Design

**Status:** Proposed — design review only

**Date:** 2026-11-22 (Asia/Bangkok)

**Decider:** Project owner

**Implementation:** Not authorized by this mission

## Decision summary

For a bounded 20-slot physical-actor prototype, reserve two explicit viewer slots and register the other 18 slots as NPCs. After Reset, the active count is 18; it rises to 19 when Viewer A joins and 20 when Viewer B joins. Reuse the existing WorldDirector, normalized event contract, MockEventSource, serialized event queue, actor projection, entrance and BAR resources. A viewer identity owns exactly one reserved actor slot for the life of the reset session. Repeated events and re-entry for that identity resolve to the same slot. A new identity must claim a free viewer slot; if none exists, the Director rejects the event with `viewer-capacity-full` without replacing a viewer or NPC.

The 20-actor candidate can retain the existing physics-config ID convention: the NPC generator assigns IDs `1..actorCount` (`physics-config.mjs:328-333`). With 18 NPC registrations, slots `0` and `19` remain available as the two explicit viewer slots. This is a candidate configuration only. Do not change the normal preview or 100-actor defaults under this design mission. If the same two-slot policy is later approved at 100 physical actors, the corresponding composition would be 98 NPCs plus two viewer slots; that NPC-count change needs owner approval.

Recommended session policy: EXIT moves the viewer outside but retains their identity and slot until Reset. This preserves the verified re-entry behavior and makes ownership unambiguous. It also means two distinct identities can use the session after Reset; EXIT alone does not make room for a third identity. If the product needs ongoing visitor turnover, approve a separate explicit session-release rule later rather than overloading EXIT.

## Verified current behavior and root cause

### Capacity and actor ownership

- `WorldDirector` constructs one character record per configured `actorCapacity` (`public/src/world-director.mjs:170-180`). The preview sets physical count `N`, NPC count `N-1`, and passes `N` as Director capacity (`scene.mjs:50-55, 363-368`). The current 20-actor setup therefore has 19 autonomy registrations and one spare viewer slot. The Director's physical target is at most 100; its legacy character bound of 101 must not be used to exceed the physical-actor cap (`world-director.mjs:7-9, 170-175`).
- Provider IDs are optional in normalization, bounded to 128 characters, and copied into each event (`public/src/event-normalizer.mjs:28-44`). `#findPlayer` keys by provider ID when present, otherwise lowercased display name (`world-director.mjs:1967-1970`). A display-name fallback can collide when two people share a name.
- `#getPlayer` first finds an existing identity, then an unassigned non-autonomous slot. If none is free, it falls back to another non-autonomous actor, then any character, and overwrites that record's name, identity, avatar, and action fields (`world-director.mjs:1972-1991`). In the 20-actor 06F probe, the sole free slot was actor 0. Viewer A used slot 0; Viewer B's distinct JOIN was accepted and completed by reassigning slot 0. The resulting projection contained Viewer B and no Viewer A. This is the slot-0 overwrite defect.
- The current 06F contract probe records 20 physical actors before and after, 19 autonomous registrations, one initially free viewer slot `[0]`, and identity counts after B's JOIN of `{viewerA: 0, viewerB: 1}`. The saved probe conclusion is `UNSUPPORTED_FOR_CONCURRENT_VIEWERS`.

### Event routing and gateway

- `WorldDirector.ingest` normalizes each event, deduplicates by event ID, and puts admitted events into one prioritized queue (`world-director.mjs:502-544`, `1760-1765`). `#startNext` resolves a viewer for an event and binds the current action to actor IDs (`world-director.mjs:1767-1793`). Preserve this one queue and one Director; concurrent viewer records do not imply parallel event playback.
- JOIN, DANCE, and BAR chat commands resolve the actor from the event viewer (`world-director.mjs:1848-1921`). Follow events also resolve their viewer (`1934-1942`). Gift playback resolves the viewer and uses that actor for viewer-focused effects (`1781-1808`); the existing Chaos effect intentionally also targets other actors and should retain its current behavior.
- `MockEventSource.emit` passes normalized events to its subscribers (`public/src/mock-event-source.mjs:35-47`). Its convenience chat/gift helpers currently generate `providerUserId: null` and use display names (`25-32, 54-67`). The owner panel is currently configured with one fixed MinoZ identity (`preview/scene.mjs:50`, `thai-mock-live-test-panel.mjs:65-70, 167-170`). The normalizer already accepts provider IDs, so it does not need a new event shape for multi-viewer tests.

### EXIT, entrance, BAR, and Reset

- EXIT uses the existing Director entrance action. The door has one actor-ID reservation; a conflicting occupant is rejected as `occupied`, and world support/collision remain checked (`world-director.mjs:1994-2021, 2042-2051`). After EXIT completes, the actor record remains at the outside approach with the same identity; 06F proved that identity can re-enter without Reset.
- The BAR has one Director-owned `#barOccupant` actor ID. A second request is cancelled as `occupied`; completion releases the reservation (`world-director.mjs:2164-2197, 2257-2261`). Multi-viewer ownership should keep this existing global exclusivity and expose the owning viewer identity through the actor record/projection.
- The preview Reset reloads the same configured page, which constructs a fresh Director and clears viewer records, event receipts, and autonomy state (`preview/scene.mjs:557-563`). `WorldDirector.stop()` cancels actions and clears BAR/sofa/door leases but does not itself clear `character.user` or `identityKey` (`world-director.mjs:456-484`). Tests must distinguish the UI Reset/reconstruction from `stop()`.

### 06F evidence freshness

The source-pinned 06F run is `local-72ca9352ce7226b957a2883a6bf8600a094fe8fed34b795e4a642b7377720ef6` at Git HEAD `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`. All 19 pinned inputs still match the current local files. Its probe and logs verify the reported outcome: 26/26 focused tests and 220/220 full tests passed; two-viewer admission still overwrites the sole viewer slot. Same-viewer JOIN → EXIT → JOIN passed in the normal preview at both requested viewports. See the 06F run directory `experiments/standing-club-100-physics-entrance-04/preview/evidence/ncc-06f-continuous-viewer-lifecycle-20261121T155326630Z/`.

## Proposed minimal contract

### Identity and slot ownership

1. Treat a provider user ID as the authoritative stable viewer key. For multi-viewer mock cases, require a distinct non-empty `providerUserId` such as `mock:viewer:a` and `mock:viewer:b`. Do not distinguish concurrent viewers by display name alone. Preserve the normalizer's optional ID behavior for legacy single-viewer inputs; if a multi-viewer configuration receives an ID-less new identity, reject it as `viewer-id-required` rather than merging it with another person.
2. Configure an explicit set of viewer actor slot IDs. For the 20-slot candidate use `[0, 19]`; autonomy registrations must be disjoint and together with viewer slots account for all 20 character slots. Actual active physical count is the 18 NPCs plus viewer slots currently assigned. Do not infer viewer ownership from whichever actor happens not to be autonomous at runtime.
3. Store each viewer identity on its reserved Director character record, using the existing identity/avatar/position/action projection. Do not create a second position store or event system. A stable identity resolves to its existing slot; a new identity claims the first free configured viewer slot deterministically.
4. Remove the current eviction fallback from `#getPlayer`. Never reassign an occupied viewer slot and never select an NPC slot for a viewer. If no slot is free, return an explicit capacity rejection with no actor, action, door, or BAR mutation.
5. Bind each admitted event to its resolved `viewerActorId` when it is admitted to the Director queue. The queued item and final action must keep that actor ID; later events must not be able to change the event's target by changing viewer-slot ownership.
6. Preserve event-ID deduplication. A redelivery with an already-seen ID cannot claim another slot or repeat an action. A capacity rejection is terminal for that event ID; a new user attempt uses a new event ID.

### Admission, capacity, and lifecycle

- Keep the total physical actor cap unchanged. At the candidate capacity of 20, exactly 18 actors are autonomy-registered and exactly two slots are reserved for viewers. The clean reset baseline has 18 active actors; viewer records count toward the same physical cap as they join.
- Prefer explicit rejection over queueing when all viewer slots are owned. Queueing would require a separate bounded/fair pending-viewer queue, expiry, cancellation and new lifecycle states. Rejection is immediate and inspectable: the gateway may report that it received the mock event, but the Director outcome is `REJECTED · viewer-capacity-full`; there is no actor mutation, active action, or false `COMPLETED` state.
- Slot claim and event admission must be atomic. If the Director event queue cannot admit the event, do not leave a newly claimed viewer slot behind. Preserve the existing global event queue; this is not a second queue.
- Repeated JOIN for an identity that already owns a slot reuses it. If that identity is inside, JOIN reports the existing presence without creating an actor. If it is outside after EXIT, JOIN requests the same inward door action for the same actor.

### EXIT, entrance, and BAR policies

| Policy | Behavior | Benefits | Costs |
|---|---|---|---|
| Retain on EXIT — **recommended** | Keep the identity and actor slot at the supported outside approach; same ID can re-enter. Reset releases all viewer slots. | Matches 06F, preserves stable actor identity, simple and deterministic. | Slots remain occupied after exit; a third viewer is rejected until Reset. |
| Release on EXIT | Clear identity and slot after safe outside arrival. Re-entry allocates any free slot. | Allows more distinct viewers to cycle through a fixed scene. | Same actor-slot reuse is no longer guaranteed; viewer history/session semantics need a separate identity tombstone or are lost. |
| Timed lease | Retain temporarily, then release after expiry. | Automatic turnover. | Adds hidden time-based state, expiry races, and lifecycle complexity; not recommended for the first implementation. |

For all choices, entrance reservation remains a separate single resource owned by one actor ID. A second JOIN while the door/threshold is genuinely occupied is rejected by the existing door contract; do not force the door closed. The viewer may retain their own slot outside and retry with the same identity. The BAR remains one exclusive logical reservation: if A owns it, B receives an `occupied` outcome; after A completes/releases it, B may retry. BAR actions, cancellation, timeout, and Reset must release the same Director-owned reservation as today.

### Viewer action attribution

- Resolve every viewer event to a reserved actor slot once. JOIN/EXIT use that slot's entrance action; DANCE's action actor list must contain the intended viewer slot; a Solo GIFT must attribute its focused actor to the sending viewer's slot. Do not resolve by display name after admission.
- Preserve existing Gift effect semantics. A group/Chaos gift may include the viewer plus its current group targets, but the event owner remains the originating viewer and must never be replaced by another viewer.
- Keep event playback serialized by the existing Director. Viewer A and B remain distinct in the world while their queued actions execute one at a time. This design does not promise simultaneous Director action playback.
- A first viewer event may claim a free viewer slot in the same way the current Director lazily creates a player record; JOIN remains the only event that owns the entrance transition. If the owner instead wants strict JOIN-before-DANCE/GIFT/BAR, treat that as a separate compatibility decision.

## Options and trade-offs

| Capacity policy | Result at full capacity | Complexity | Assessment |
|---|---|---:|---|
| Explicit Director rejection — **recommended** | Reject new identity with `viewer-capacity-full`; retain existing viewers and NPCs unchanged. | Low | Truthful, deterministic, no actor churn or hidden queue. |
| Queue new viewers | Accept pending identity and allocate after an EXIT/Reset releases a slot. | Medium/high | Requires queue order, limits, timeout, cancellation, and lifecycle UX. Not needed for two mock viewers. |
| Evict/reuse an existing actor | Replace the oldest/least-active actor. | Low code, high product risk | Reproduces the 06F defect: silently loses identity and can evict an NPC. Reject. |

## Acceptance test design

Use a deterministic Director configuration with a 20-actor cap, seed 409, 18 autonomy actors, and viewer slots `[0,19]`. The active count should progress from 18 after Reset to 19 after A joins and 20 after B joins. Route all viewer events through the existing MockEventSource/Gateway and one WorldDirector. Give A and B distinct provider IDs and deliberately use the same display name in one negative identity-collision test.

1. A JOINs; assert its viewer record owns one reserved slot, completes only after actual entrance completion, and remains on supported floor.
2. B JOINs after the doorway is clear; assert both A and B still appear exactly once, with distinct IDs and distinct reserved actor IDs.
3. B JOIN assertion that must fail on the current code: `viewerActors === [{providerUserId:A,id:aSlot},{providerUserId:B,id:bSlot}]`, `aSlot !== bSlot`, and A's `identityKey`/avatar/action are unchanged. Current slot-0 overwrite yields only B and fails this assertion.
4. A DANCE event; assert Director action actors include A's actor ID and B's projected identity, position, pose, and action remain unchanged.
5. B Solo GIFT; assert the effect's viewer actor is B's slot, owner identity is B, and A remains present and unchanged. Verify gateway acceptance alone never marks GIFT complete.
6. A BAR obtains `bar.occupantId === aSlot`. B BAR while occupied receives `REJECTED · occupied` and cannot replace the reservation. After A completes/cancels/times out and the Director clears the reservation, B may retry and become the owner.
7. A EXIT; assert A reaches the supported outside approach, keeps its identity/slot under the recommended policy, and B remains inside and unchanged.
8. A re-enters while B remains present; assert the same A actor slot is reused, both records remain unique, and the real door opens before crossing and closes only after the sensor clears.
9. With A and B owning both viewer slots, C JOIN receives `REJECTED · viewer-capacity-full`. Assert no actor ID, NPC role, A/B identity, action list, BAR reservation, or door lease changes; no `ACTIVE`/`COMPLETED` lifecycle is fabricated.
10. Re-deliver a previously seen event ID; assert duplicate rejection and no second action or actor.
11. Reset/reconstruct the normal scene; assert the candidate baseline is exactly 18 NPCs + 2 free viewer slots, zero viewer identities, no queued viewer actions, and no orphaned BAR/entrance reservations.
12. Verify actor pass-through plus unchanged static-world collision, support surface, elevation, door-panel obstruction, and grounding invariants for both viewers and all NPCs.
13. Verify owner-panel history shows the correct provider ID, actor ID, Gateway receipt, Director receipt, and actual terminal result for every A/B event.
14. Assert the two viewers have distinct stable identities even when their display names are equal; reject an ID-less second identity in the two-viewer configuration.

## Implementation blueprint for a future authorized mission

### Minimal source/test inventory

**Required implementation paths:**

- `public/src/world-director.mjs` — explicit viewer-slot configuration, stable allocation, no eviction, event-to-actor binding, capacity rejection, and projection of viewer identity/slot ownership.
- `experiments/standing-club-100-physics-entrance-04/preview/physics-config.mjs` — produce the candidate 18-NPC configuration without changing the current default.
- `experiments/standing-club-100-physics-entrance-04/preview/scene.mjs` — create the candidate Director configuration and expose two distinct mock viewer IDs in the existing test panel only; preserve normal physical-actor defaults.
- `public/src/mock-event-source.mjs` — extend mock chat/gift convenience helpers with optional stable provider IDs while preserving existing call signatures; raw `emit` already accepts the normalized viewer shape.
- `experiments/standing-club-100-physics-entrance-04/preview/thai-mock-live-test-panel.mjs` — allow selecting A or B and show per-viewer identity, actor, and actual event outcome without duplicate controls or a second gateway.

**Tests/evidence:**

- Add `tests/director-multi-viewer.test.mjs` for allocation, no-overwrite, attribution, capacity, EXIT/re-entry, BAR exclusivity, reset, and physical invariants.
- Extend `tests/thai-mock-live-test-panel.test.mjs` for selected-identity dispatch and truthful lifecycle receipts.
- Add one bounded Edge browser proof runner under `experiments/standing-club-100-physics-entrance-04/preview/evidence/` for the 20-actor A/B sequence and both viewport captures.

`public/src/event-normalizer.mjs` should not need modification: it already accepts optional provider IDs and local avatar references. Modify `thai-mock-live-event-lifecycle.mjs` only if the focused implementation test proves the current record lifecycle cannot represent the Director's immediate capacity rejection. Do not modify a second Director, create a parallel event system, or change production defaults in the first slice.

### Risks and owner decisions

1. Approve or reject the candidate 20-actor composition of 18 NPCs + 2 viewer slots. The candidate removes one NPC from the current 19-NPC/one-viewer layout.
2. Decide whether any normal 100-actor preview should reserve two viewer slots (98 NPCs + 2 viewers), retain one, or expose an explicit configured value. No default change is implied here.
3. Confirm that EXIT retains its slot until Reset. If visitor turnover is required without Reset, specify a separate explicit release/end-session trigger and expected re-entry behavior.
4. Confirm explicit rejection at capacity instead of queueing. Rejection is the smallest safe behavior.
5. Confirm provider ID is mandatory for concurrent viewers. Display-name-only fallback is ambiguous for two people with the same name.
6. Confirm that the existing serialized Director action queue is acceptable while viewer actor records coexist.

## Recommended next bounded mission

After the owner decides items 1–6, authorize one implementation mission limited to the explicit viewer-slot contract and the 20-actor A/B browser proof. Keep the normal runtime default unchanged. Do not add a 100-actor proof until the 20-actor contract passes and the owner approves how viewer slots affect the 100-actor NPC count.
