# 04 — Character asset inventory

## Current default versus available alternatives

| Asset/system | Inventory | Active in 07M default path? | Status |
|---|---|---:|---|
| Legacy articulated body rigs | Five base rigs, rendered from canvas/body-part geometry | Yes | Existing reusable bodies; costume overlays provide visible variation. |
| Party appearance catalog | Twelve costume/appearance entries | Yes | Distinct looks, but not twelve unique body illustrations. |
| Customer redesign | Twelve separate illustrated customer designs with face/head separation, masks and per-design anchors in the mission runtime manifest | No; query-gated | Art and contact sheet exist; 07M evidence does not prove owner acceptance or use in ordinary preview. |
| Circular viewer portrait | Circular image attachment replaces head in viewer path | Yes for mock viewer | A/B currently share the same mock portrait asset; identity comes from name/slot, not distinct portrait. |
| Security actors | Existing security role visuals at the entrance | Yes | Two guard positions are configured in the scene; not part of ordinary NPC visual diversity. |
| DJ | Existing actor 4 role | Yes | Uses a normal body rig and performance state; four distinct approved poses are not proven. |
| Baked crowd in masters | Decorative image pixels only | Reference art only | Never count as simulated actors. |

## Twelve redesign designs

The design contact sheet shows: vampire, witch, banana partygoer, astronaut, disco performer, cyberpunk character, gothic character, fairy, red panda mascot, pirate, masquerade look and modern clubwear. The current review inventory records artwork availability, not approval of all twelve as matching the owner's adult nightclub character lock. The mascot/nonhuman entry and costume proportions need explicit owner policy before these assets become the default population.

Design sheet: [12 original customer designs](references/12-customer-design-contact-sheet.png). Runtime manifest: `experiments/standing-club-100-physics-entrance-04/preview/customer-character-runtime-manifest.json`; design manifest: `experiments/standing-club-100-physics-entrance-04/preview/customer-character-manifest.json`.

## Registration and rendering constraints

The redesign manifest uses a common 256×384 source frame and approximately 100-pixel runtime body height, with per-design anchors/masks. Circular profile heads are attached through a separate head anchor; unique body head regions are meant to be absent where profile replacement applies. Runtime quality requires testing the visible neck seam, portrait/hair depth, outfit silhouettes, feet and foreground occlusion at mobile scale. The 07M image uses the legacy mode and cannot be used to claim that the 12 bodies are currently deployed.

## Recommendation

Keep the legacy-five plus 12-look presentation as the active fallback until the public path is integrated. Then stage the 12-body set behind one intentional opt-in, resolve the adult/mascot boundary with the owner, inspect each silhouette at actual render scale, and only then promote approved assets. Do not create more costumes before this decision.
