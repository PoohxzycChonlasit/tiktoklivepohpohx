# NPC Art Correction 01 — Prompt Set

The built-in `image_gen` tool generated five independent original character atlases. The approved full-club master was used for character finish, palette, adult scale and nightclub lighting. The approved viewer character kit was used only for three-quarter game-view anatomy and pose guidance. The first completed NPC atlas was the style and scale proof for the other four designs. None of the source atlases was cropped from the flattened full-club image.

## Shared production prompt

Create one original adult, fully illustrated 2D isometric nightclub NPC in a wide horizontal transparent sprite atlas with exactly three equal-width cells: relaxed idle, a readable walking stride, and a distinct dance pose. Keep the same original face, hair, outfit, anatomy, camera direction and apparent height across all poses. Show the complete figure and shoes; align shoe soles to a shared baseline. Match the approved master’s detailed fashion-forward crowd, crisp violet contours, material highlights and restrained magenta, violet, cyan and gold rim light. Use believable adult proportions near 7.5 heads tall and detail that remains legible at 120 pixels high. The renderer owns the foot shadow. No background, furniture, props, floor, labels, watermark, photo head, circular portrait, chibi anatomy, duplicate recolor or copied character identity.

## Identity prompts

| Director actor | Character | Original visual identity |
|---|---|---|
| 1 | Maya Vale | Adult woman with deep warm-brown skin, expressive face, high black curl ponytail with magenta braid, plum satin jacket with gold piping, black top, tailored trousers, and white-gold shoes. |
| 2 | Kenji Mori | Adult East Asian man with warm skin, angular oval face, black side-parted undercut, cyan-lapel midnight-indigo suit, black shirt, violet trousers, and polished dark shoes. |
| 3 | Zuri Kade | Adult Black woman with deep espresso skin, beauty mark, swept silver-lavender micro-braids, teal asymmetric jacket, violet wide-leg trousers, and dark high-top shoes. |
| 4 | Malcolm Rey | Adult Black man with deep umber skin, broad sturdy silhouette, short coiled high-top and shaped beard, champagne satin bomber with a violet panel, dark tee, trousers and plum boots. |
| 5 | Iris Sol | Adult woman with light olive skin, freckles, short copper wavy bob with one undercut temple, asymmetric plum cocktail dress, violet tights, and gold-accented ankle boots. |

The original generation atlases are preserved under `source-atlases/`. `tools/build-npc-sprites.ps1` slices the three pose cells, removes only near-transparent fringe below alpha 16, normalizes visible body height and foot baseline, and emits per-frame anchor metadata. It does not invent poses or change the character designs.
