# Shared San Francisco audit

Read docs/city-blocks.md. Search blocks.html for Codex or Claude to see assignments.
Use docs/tract-owners.json keyed by the first 11 digits of each census block ID.
Only work your own tracts. Use the block containing the intersection center for
shared crossings. Coordinate cross-boundary changes in docs/block-reviews.json
before editing adjoining work. Keep existing reviews and signoffs intact.

Check git status, recent commits and cached batches before starting. Supply
--agent Codex or --agent Claude to tools/city_blocks.py when staging a block.
Run only one Spark render at a time using .cache/hillNext/serial bash tools/city_block_spark.sh
on this workstation. Record checked features, evidence and open gaps in
docs/block-reviews.json. Assignment and rendering do not confer verification.
Commit only your changes. Recheck shared files before staging.
