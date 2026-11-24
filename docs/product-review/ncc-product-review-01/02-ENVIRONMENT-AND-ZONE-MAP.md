# 02 — Environment and zone map

## Approved composition

The 2026-11-14 full-club master is a portrait, front-facing isometric room viewed slightly from above. The DJ stage anchors the upper center; two three-tier balcony wings frame it; lounge furniture occupies the left-middle edge; a long bar occupies the right edge; the dance floor and standing guests fill the central/lower floor; the entrance and security frame the foreground. Lighting, neon trim, plants, speakers and signage establish a continuous purple/magenta/cyan/gold identity.

The master depicts furniture and people that are not all current gameplay requirements. Later owner decisions make the six balcony tiers static scenery and make the active dance floor standing-only. The approved composition is preserved; its baked balcony people, if present in a source, are decorative pixels, not actors.

## Current runtime regions

The current 2D preview uses a 941×1672 source-art plane scaled to a 1080×1920 canvas. The camera and Director share a projected X/Y floor plane. Relevant screen-space supports in `scene-support.mjs` are:

| Region | Source-plane bounds | Runtime meaning |
|---|---|---|
| Main club floor | rectangle `(205,690)` to `(1000,1390)` | Ground elevation 0 with footprint support. |
| Entrance approach/threshold | rectangle `(330,1390)` to `(650,1840)` | Ground support through the doorway/approach. |
| DJ stage | polygon `(380,500),(560,500),(520,552),(420,552)` | Raised role surface, elevation 1. |
| Entrance architecture exclusions | Separate west/east wall polygons and arch crown | Prevents walking/parking on facade pixels while preserving doorway. |
| Four legacy balcony role surfaces | Two wings × upper/lower | Old 04F proof geometry. Normal current scene disables balcony guest roles; do not treat these as approved walkable areas. |

The source geometry registers four balcony support surfaces, while the approved full master visibly has six tiers (W1–W3, E1–E3). This is a historical mismatch in an inactive proof subsystem, not permission to spawn guests there. Current runtime policy keeps all tiers static.

## Activity placement and object access

- Initial NPC role shares are configured for stage audience, cocktail groups, bar customers, entrance lobby and dance floor. They are start/activity preferences, not measured long-term occupancy or guaranteed visitation counts.
- Five standing cocktail tables are registered in current scene data: the original three at world `(3,6)`, `(4,10)`, `(8,12)` and two left-side placements at `(0.5,4.5)` and `(2.5,8.5)`. Their object collision is solid; decorative foliage is not a solid collider.
- Bar visit uses one exclusive logical interaction slot. The bar counter is a world obstacle. No staffed drink handoff is currently simulated.
- Entrance door panels use a proximity sensor and obstruction-aware reversal; 07M itself did not retest anti-crush behavior.

## Evidence annotation

The [annotated 07M frame](02-zone-map-annotated.svg) overlays source-backed support/activity regions on a copy of the actual 360×640 candidate screenshot. Fill colors distinguish verified ground support, a raised stage role surface, activity-selection bands, and static decorative balcony areas. The stage audience/bar/table/entrance bands are configuration regions, not object boundaries or guarantees of autonomous occupancy.

## Reference asset inventory

The supplied ZIP has five visual masters. Reviewed copies are included in this package: [full club](references/approved-2026-11-14/approved-full-club.png), [architecture/stage/balconies](references/approved-2026-11-14/architecture-stage-balconies.png), [lounge/bar/furniture](references/approved-2026-11-14/lounge-bar-furniture-props.png), [viewer heads/poses](references/approved-2026-11-14/viewer-character-heads-and-poses.png), and [staff/show/crowd](references/approved-2026-11-14/staff-show-effects-and-crowd.png). All five were visually inspected. The full-club image carries the architectural composition; the other sheets show intended modular architecture, circular portrait heads/poses, staff and effects. These are reference images, not automatically production-ready atlases.

The supplementary [life-interaction study](references/approved-2026-11-14/supplementary-life-interaction-study.png) is a static concept sheet with interaction icons and example states. No source gameplay video for the named life-simulation reference was found in the supplied pack. Its principles can guide future interactions, but it is not proof of implemented behavior or a source of third-party art.

The supplied ZIP's SHA-256 is `3A11E12EFE0D318BA268C16711DCF36FD4AC8D015419AC8C6575DE98E756B315`. Exact SHA-256 values for the six copied reference images are, in the order linked above plus the supplementary study: `A27E4A765DA97F78A65866D6D59AEE4E6C064B9327A3034EBC1E7285E4E7C608`, `583F7665D582619C77524583AACB98D9A24D188EBE8738B09AF28DEBDD831BD4`, `00CFEE911769163FF5C9C5840C8A39506BA3583FC4973D19BA1FB7B192BEB7CB`, `04DF037998969FC86927F2ADF7CCB12C1856A5575110312ABAC0003DFF718222`, `1AD031A038CF8FB3A82F1661382063A020A93E319F24950725DDF0B85D04851C`, and `B3D7B5FACA11EF62E06A70B51123B3C98AE3451044C903DCE00C22AD0915F341`.
