# East Lower editable layer inventory

All artwork is a **design-only** assembly in the existing 941×1672 reference pixel frame. The layer sources are not registered in the runtime manifest.

| Order | Source | Role | Registration |
|---:|---|---|---|
| 1 | `assets/east-lower/00-bay-replacement-substrate.svg` | Bounded isometric backing that clears old East Lower pixels only | Bay strip from x=684 to 941; sloped top/bottom datums |
| 2 | `assets/east-lower/01-rear-wall-windows.svg` | Recessed wall, four glass bays, wall return and rear sill | Rear edge follows `(690,387) → (941,437)` |
| 3 | `assets/east-lower/02-deck-plane.svg` | Visible tiled standing surface | Existing art quad `(690,387),(941,437),(941,504),(690,454)` |
| 4 | Browser-rendered current customer assets | Director IDs 8 and 12, idle body and circular portrait | Existing role projection; scale `0.68`; actual PNG assets |
| 5 | `assets/east-lower/03-structural-fascia.svg` | Short front edge joining deck to lower facade band | Existing front edge `(690,454) → (941,504)`, 12 px fascia |
| 6 | `assets/east-lower/04-single-front-railing.svg` | One open foreground rail with posts | Existing rail base at art v=0.82; 24 px rail height |

The order in the mockup is substrate → rear wall/windows → deck → actor shadows/bodies/portraits → fascia → rail. The fascia is rendered after the actors but remains below their feet; the rail is the only foreground occluder crossing their lower bodies.

The source is intentionally split by responsibility. It does not include characters, masks, collision data, a runtime scene adapter, or changes to simulation state.
