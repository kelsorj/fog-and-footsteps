# Block completion

[Open the tracker](http://127.0.0.1:5175/blocks.html) and search by street, building ID or Census block. Each row opens the matching [street survey](city-survey.md). The filters select blocks with at least one match. The right panel always shows the whole block so the outstanding work stays visible.

## What counts

1. Inspect a dated, identifiable street photograph next to the same view in the game. Compare use, height and roof, doors and ground floor, windows and finishes, and sidewalk access. Fix mismatches and repeat the comparison. Record the source, original and current captures and all five observations in the street log. Count each building once. Street leads, overhead imagery, geometry tests and automatic appearance changes cannot grant a pass.
2. Follow the block perimeter and check all other visible frontages, corners, public spaces and paths. Log gaps and occlusions. A missing structure needs a separate record even if it has no footprint. A facility such as Goldman needs its playing surfaces, equipment, access and surroundings checked separately from its building.
3. Only close a block after every building passes and the remaining walk has documented evidence. In [block sign-offs](block-signoffs.json), key the review by Census GEOID with the exact building list in `ids`, date in `inspected`, separate `frontages` and `publicSites` notes and an HTTPS `evidence` link. A changed list or lost building pass reopens the block. Withdraw a sign-off if any new difference is found.

The inventory covers game buildings, including the playable southern margin. The [2020 Census block layer](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2020/MapServer/10) defines reproducible areas. A Census block may include several street segments. Blocks without buildings are outside this inventory and need a separate public-space inventory before claiming citywide completion. Run `python tools/audit_blocks.py` when footprints change. The join uses an interior point of each original ring. Missing or ambiguous assignments stay visible. The tracker reads the same street log as the survey and is separate from the 3D rendering path.

## Change log

| Work | Five-check total | Newly passed | Remaining issues |
|---|---:|---:|---|
| Starting point at a32969d37 | 1,086 | — | 175,261 outstanding |
| Pacific-Union Club, 5a618687d | 1,087 | 1 | Carving and planting simplified |
| Nob Hill retail correction, 97f63cd39 | 1,087 | 0 | District-wide change needs individual comparisons |
| Mason row, 195315a0d | 1,095 | 8 | Side entrance hidden by a gate |
| Garage and Sacramento, f99dea71a | 1,099 | 4 | Terrace and Mason return still lack clear entrances |
