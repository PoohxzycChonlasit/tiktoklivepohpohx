# 03 — Crowd behavior audit

## What is present

The isolated preview registers 98 autonomous NPCs in the opt-in two-viewer/100-actor scenario. NPCs have start-role preferences and allowed activities, the Director advances their positions and activity/action state, and navigation respects static world solids and floor support. Actors may pass through one another by owner policy; soft settled occupancy discourages long-term exact-coordinate stacks without making actors path blockers.

The current configuration is deterministic when a seed is supplied. `current` is the normal zone/activity profile; `zone-spread-v1` and `off-lattice-v1` are query-selected experiments and are not defaults. Both viewers occupy slots 0 and 99 in the 100-actor mock scenario. A third identity is rejected at capacity rather than overwriting an actor.

## Observations from actual traces

- 07C sampled runs showed 53 dancing actors at stabilization and roughly 67–69 walking actors during the later movement window. These are timestamped samples from seed 409, not an all-run average or proof of compelling behavior.
- 07C found repeated projected rows/bands in the current crowd. 07D's zone-spread candidate changed start-role shares but retained the banding; its visual result was REVISE.
- 07E changed only a bounded subset of eligible activity targets off the half-grid. It reduced a source-pixel row/column-pair proxy across matched captures, but increased close center pairs and slightly reduced unique walking actors in those samples. It passed the experiment's sampled physics checks and remains owner-pending and opt-in.
- The 07M screenshot continues to show visible repeated alignment and dense overlap at 360×640. This is a visual observation, not a claim that Director positions are invalid.
- 07M reports zero sampled collision/grounding/support violations in its candidate receipt, but its journey was not a 60-second crowd-quality study.

## Behavior categories and gaps

| Behavior | Observed implementation | Product gap |
|---|---|---|
| Idle / wait | Timed activity/cooldown states | Small pose motion is generic; intentional stationary social context is not clearly legible. |
| Walk | Eight movement phases selected from actual world displacement | Direction changes and group movement deserve visual review in the integrated feed. |
| Dance | 24 routine pose definitions, per-actor selection and interpolation | Similar phrase families and repeated sampled poses can read as clones at mobile scale. |
| Socialize | Standing social activities around groups/tables | No source-backed conversational exchange or face-to-face dialogue choreography. |
| Watch DJ | Stage audience roles and a DJ actor | No evidence of coordinated crowd response to the DJ/audio beat. |
| Bar | Exclusive standing visit/action | No bartender, serving animation, drink prop or actual service handoff. |
| Entrance | Door, sensor and reserved traversal state | Door reliability has prior evidence, but 07M does not re-prove anti-crush. |
| Viewer priority | Viewer identity is stable; mock event queue/actions target identity | No real external audience, provider data or priority/product policy. |

## Reference implications

The owner-approved full master conveys a distributed room with small groups, circulation gaps and several distinct activity zones. The supplementary interaction study depicts a choice-to-object loop and short action/state changes; it is a static study, not a gameplay recording. The product should favor visible purposeful transitions, distinct groups and readable personal space over maximizing the number of walkers.

## Priority diagnosis

1. **Resolve the delivery path first:** current crowd proof lives in an isolated page, not the public feed. Fixing its distribution in isolation risks optimizing a scene users do not receive.
2. **After integration, owner-review 07E:** it is the only measured crowd-layout candidate with a favorable alignment proxy, but its local crowd-proximity tradeoff must be accepted visually.
3. **Then improve activity intent:** add only observable variety such as small standing conversations, bar service, DJ/audience response after their contracts and art are approved. Do not add per-NPC LLM calls or a second simulation loop.

## Verification plan for future crowd changes

For any placement/activity mission: lock actor count, seed, viewport, runtime source, profile and observation timestamps; save actor positions/activity IDs and a clip; measure distributions by zone, distinct walkers/dancers, settled exact-coordinate stack duration, path outcomes, collisions and grounding; compare against the current profile. A coordinate metric is supporting evidence, never a substitute for the mobile visual review.
