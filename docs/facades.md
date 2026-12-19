# Street photos on SF buildings

[View the coverage map](photo-map.jpg) · [California and Taylor in the game](facades.jpg) · [Coverage measurements](coverage.json) · [Camera credits](../public/credits.html#facades)

## Try it

Run `npm run dev` and press **6** to visit [Sacramento and Powell](mapillary.jpg) or **5** for California and Taylor. The district loads the reviewed textures locally and keeps the hand-built landmark facades. **P** opens a separate Panoramax reference view.

Open **Photo map** or `/facades.html`. Orange dots show the district and Panoramax previews. Blue squares show possible Mapillary lines of sight per 250 m tile. Hover for tile IDs. With the local relay enabled, click a blue square away from a dot to inspect its buildings. Select an orange dot or use the arrow keys to switch buildings. Drag the model to rotate and scroll to zoom. **Escape** or **Citywide** returns to the full map. Neighborhood names use the nearest label. Use **Walk nearby** to visit the selected neighborhood in the streamed city. The walking game uses automatically screened photographs and a separate hand-reviewed district pack.

Try `/facades.html?block=-12_13#0014810` for a live Castro preview. Each live selection requests a single Mapillary panorama for the longest matched edge. Some views can fail or show trees and cars. Unbaked Panoramax previews load from their original host.

Two offline examples are included. Open `/facades.html?tile=-12_13#0020673` for six automatically matched Mapillary walls on five buildings in the Castro. Open `/facades.html?tile=-23_0` for Panoramax photos in the Inner Richmond. These are previews of the raw matches, so roof heights and apparent building edges can differ from the photographs.

## How much of the city is covered?

The [UW Makeability Lab Streetscape Tracker](https://makeabilitylab.cs.washington.edu/public/streetscape-tracker/streets.html) measured the SF driving network on December 3, 2026. Among 1,837.76 km of sampled streets, 53.1% of length had a Mapillary panorama within 25 m and 95.9% had some Mapillary imagery within 25 m, including flat photos. The survey used [OpenStreetMap contributors' street geometry](https://www.openstreetmap.org/copyright), sampled at roughly 15 m intervals. Its 14 × 15 km rectangle also includes places outside the city and misses the westernmost part of SF.

Our [independent measurement](coverage.json) uses the survey's 550,876 panorama locations against 107,645 samples of DataSF active streets, weighted by length. It found a panorama within 25 m along 49.4% of 1,991.9 km, or 51.7% of the 1,902.9 km inside the survey rectangle. No Mapillary image files were used to calculate those figures. The different street networks and study areas explain why the percentages need separate labels.

The [citywide index](../public/facades/survey.json) tested 176,347 valid footprint parts larger than 4 m². It identified potential views of 68,748 walls on 46,455 footprint parts using Mapillary camera positions. The Panoramax pass identified 2,541 walls on 1,837 parts using 2,703 compatible cameras. Counts overlap. Buildings can have multiple parts. The results measure geometric candidates only. Photo availability, image quality, trees, cars and the real roofline still need inspection.

## Citywide quality screening

In the game, press **G** and choose a mint dot. An [example on Church Street](noe-valley.jpg) uses a rectified street panorama. The first geographically distributed batch tried 330 cameras, retained 329 usable records and screened 393 candidate walls. Seventy-four walls on 72 tiles passed, using 72 images by 10 contributors. These are additional to the reviewed district pack. A tile covers 250 m × 250 m. Most of the city uses generated facade materials.

### Sparky and staged delivery

The December 17 survey moved to the private DGX Spark named `sparky` after 3,936 camera checks and 3,538 published walls. Its independent user service `sf-photo-survey.service` runs under `~/.local/share/sf-walk-survey/run` on the DGX. The Mac can be asleep or offline during screening. Sparky needs internet, power and disk space. It may share the Mac's internet connection and consume substantial bandwidth. The service runs across logout and reboot while user lingering is enabled.

| Command on the Mac | Effect with a remote handoff |
| --- | --- |
| `npm run photos:status` | Read a small progress file over SSH. The DGX and Mac wall counts differ until delivery. |
| `npm run photos:stop` | Pause the DGX service and unload the Mac receiver. Uncommitted cameras stay pending. |
| `npm run photos:start` | Resume on the DGX and install the Mac receiver at login. |

The [coordinator](../tools/remote_survey.py) uses the existing inventory. Ten processes run isolated downloads, [CUDA projection](../tools/remote/project.cu), quality checks and WebP creation. One writer compares scores again at commit time and checkpoints in SQLite. A throttle or service outage pauses all workers. Only image entity requests and JPEG downloads are needed for this phase. The normal pacing is at most ten metadata requests per second per worker. The worker discards temporary files after copying selected previews into a private cache on Sparky. The user service removes the dedicated Mapillary token file on successful completion.

The [priority selector](../tools/remote_priority.py) picked 50,000 distinct pending camera IDs on December 17. A greedy pass chose 49,386 cameras by the number of new footprint IDs visible, excluding the 8,162 already represented. Ties favor panoramas and the inventory's quality and distance rank. The remaining 614 slots target additional wall angles. The selected views span 1,751 tiles and could reach 116,227 additional footprint IDs. These are geometric candidates. A single photo can cover several walls or none.

The priority list is stored in the same SQLite database. Retries stay in the list until a result commits. Workers continue through the normal queue while waiting for delayed retries. When the priority list finishes, the coordinator publishes a frozen catalog and links its changed WebPs into a private snapshot. Later upgrades replace the original files and leave the snapshot intact. The full survey continues in the same service. A restart uses the saved list.

The [receiver](../tools/remote_delivery.py) checks every five minutes when the Mac is awake, logged in and connected to Sparky. It installs the priority snapshot, the complete survey, then the GPU recovery update. Each delivery contains only the catalog, verification data and added or improved WebPs. The receiver checks the starting catalog, credits, scores and SHA-256 digests before installing assets and updating the game's revision. If SSH drops, it retries automatically. A Mac that missed transfers installs them in sequence. Avoid moving the checkout or replacing its world catalog during the survey. The active queue stays on the DGX.

Both the walking map and the photo viewer check the revision every 30 seconds while visible. The viewer prefers installed textures with matching wall endpoints. Other previews can still show unscreened projections. New checks reject strong, consistent leaning edges and test additional two to four meter panels on the same frontage when sightlines are clear. Each panel must pass independently. No single view guarantees accurate alignment, especially on hills or near parked trucks.

[Building 0027417](../public/facades/reviewed/reviewed.json) uses a separately reviewed Mapillary view by [marker_geo](https://www.mapillary.com/app/?pKey=159694073831864) from October 11, 2023. Two upper panels and a continuous garage are projected from that panorama. The right panel scored 79 and was retained by visual review. Automated deliveries still require at least 84. The separate review catalog takes precedence over subsequent survey matches. A retrospective check of the older wall textures also flagged 49 possible alignment problems. After visual review, 48 specific wall and image pairs were hidden. A replacement image for the same wall can still appear. The survey status counts downloaded walls before this review. The in-game count reflects the review. These textures are cropped and reprojected adaptations under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

For maintenance, use `ssh sparky systemctl --user status sf-photo-survey` and `ssh sparky journalctl --user -u sf-photo-survey -n 20`. The service unit and CUDA build script live under [tools/remote](../tools/remote). Run `sh tools/remote/build-gpu.sh` on Sparky after changing the projection kernel. Check the CPU and GPU paths with `node --experimental-strip-types tools/remote/test-project.mjs --gpu`. The Mac receiver uses `.cache/facades/pipeline/remote.json` to identify the original catalog, `first-delivered.json` for the first receipt, `survey-delivered.json` for the complete survey and `delivered.json` for final installation.

### December 18 recovery delivery

The recovery pass examined 90,211 wall candidates and supplied 20,499 new panels. The [inspection report](../public/facades/audit/0ff23713b280526613b54d3d5d58de52c6b2d4df2a531dae9eda6a961fe82473.json) evaluates the whole updated catalog, including adjacent panels. It retains 22,104 of 103,893 panels on 20,111 buildings before game overrides. It withholds 81,789 panels. Reason counts overlap.

The delivery initially increased the eligible count from 9,014 to 20,100 footprints. A subsequent [manual review](city-survey.md#photo-comparisons) withdrew 22 specific wall and photo combinations over two passes, including six already withheld by screening. After overrides and the street survey's footprint exclusions, **20,084 of 176,347 footprints (11.39%)** have at least one eligible wall photo. The survey uses this count for the photo filter. The [visual comparison log](city-survey.md) counts a building only after a separate side-by-side inspection. A photo can be eligible while its address, roof, entrances and even the wall alignment remain uncertain.

The game, survey and facade atlas check the small [manual review file](../public/facades/reviewed/reviewed.json) alongside the delivery marker. A new exclusion can take effect independently of a catalog delivery. If the review file is missing or invalid, the viewers keep the previous catalog or start without wall photos and retry.

The catalog, marker, report and WebP files travel together. Run `node --test tools/wall-catalog.test.mjs tools/world.test.mjs` to verify the catalog and report hashes, mask references, credits including recovery donors, wall geometry, files and dimensions. After installing on a running server, allow one minute for the survey to detect the marker.

### Filling transparent areas in the game

In the street-level renderer, missing parts of an eligible recovered panel take their color from that panel on a temporary canvas. The [wall finish](../src/wallFinish.ts) uses the existing vehicle masking pass and adds a vertical bias at the base. An unobstructed strip above a missing region can continue a doorway or jamb color down to grade for up to 2.7 m or 39% of the image height, whichever is smaller. Elsewhere the game uses the surrounding colors alone. Purpose-built ground fills, cropped photos and permanent landmark geometry retain their own treatments. The photo map, source images, mask files and credits retain the original evidence.

For delivery 1797628783228181608, I ran the close-range building generator across the streamed tiles after the 9th Avenue rebuild. I tested 11,889 distinct wall keys in Chrome with the same image and vehicle mask before and after enabling the new finish. Of these, **11,630 walls on 11,047 buildings** contained transparent pixels. All such gaps were filled. No pixel that was visible after normal vehicle masking changed. The other 259 panels had no gap. Median processing time for a changed texture was 2.3 ms and the 95th percentile was 4.4 ms on the test machine. This check measures pixel coverage. It does not establish which door, window or material was hidden. Large fills can still look soft. Dedicated geometry takes precedence over these estimates.

### Selective retention and recovery

The [archive](../tools/photo_archive.py) began at 45,614 processed cameras. Earlier discarded photos are unavailable to the offline pass. Each unmatched wall can retain up to six calibrated views, favoring quality and different angles. Partly cropped views can contribute pixels if their coverage is sufficient. One photo can serve multiple walls. A winning survey texture releases those references. The last reference releases the image for storage reuse.

The private SQLite database lives at `.cache/facades/pipeline/recovery/views.sqlite3` on Sparky. It contains preview JPEGs, camera parameters, wall geometry and credits. Retention pauses at a 384 GiB database budget or a 256 GiB free-space reserve. The survey continues independently. Use `npm run photos:status` to track retained photos, view counts, bytes and any skips for space. Raw photos and model weights stay off the Mac.

The independent [recovery service](../tools/remote/recovery_service.py) waits for the complete survey delivery with no pending or staged work. The 50,000-photo snapshot does not trigger it. The [offline GPU pass](../tools/remote/recover.py) verifies the survey catalog digest, checks exact tile and wall endpoints, protects reviewed or previously accepted walls, and tries unseen buildings first. It checkpoints results per wall and verifies output digests on restart. If a wall reconstruction stalls for three minutes, a native watchdog logs a traceback and exits the worker. The user service restarts after three minutes and retries the unfinished wall. Check `journalctl --user -u sf-photo-recovery` on Sparky if the same wall stalls repeatedly.

[Reconstruction](../tools/remote/reconstruct.py) uses [UPerNet ConvNeXt Tiny](https://huggingface.co/openmmlab/upernet-convnext-tiny) to identify building pixels and obstructions. It corrects small alignment errors and combines views only when feature matches, geometry and color agree. Signs alone cannot qualify a wall. The original panels have transparent cutouts wherever coverage was insufficient. This method cannot reconstruct hidden architecture or guarantee the correct building identity.

Acceptance requires at least 64% photographic area, 76% central coverage, mean structure confidence of at least 0.71, residual line slope of at most 0.058, a composite score of at least 84 and additional checks on detail, exposure and both edges. A score measures image quality, not the probability of a correct address. Each credited contributing image travels with the texture metadata. The photo viewer labels these walls **Recovered facade**. Count unique footprint IDs with a visible photo separately from walls, source images and candidates.

On Sparky, `systemctl --user status sf-photo-recovery` shows the service. [Preparation](../tools/remote/prepare-recovery.sh) installs pinned dependencies and verifies the weights before the network-isolated container runs. The classifier only performs inference. The recovery service keeps its own results under `.cache/facades/pipeline/recovered/`. The original survey catalog remains available for verification.

### Background survey on macOS

The [inventory](../tools/photo_inventory.py) takes a snapshot of image IDs in Mapillary’s computed public imagery tiles covering the game's land, including the islands. It merges and deduplicates the UW panorama survey. The December 17 snapshot covered 53 tiles, 2,929,010 distinct IDs and 1,758,483 cameras with potential views. This covers what the sources returned. It can miss images outside the game boundary, unlisted images and later uploads. The older footprint index above prioritizes some views and does not limit this survey.

The [worker](../tools/photo_worker.py) checks wall dimensions, angle and line of sight to the middle and ends of each wall before requesting imagery. It skips cameras with no suitable walls. For the remainder it checks the actual pose, rejects shifts over 1.2 m and screens a 2,048 px preview against each candidate. In addition to panoramas it supports calibrated perspective and fisheye images using [OpenSfM camera coordinates](https://opensfm.org/docs/geometry.html). These need a reliable camera frame, lens parameters, matching dimensions and a complete view of the wall. A score of at least 84 plus all other image checks is required. Each wall keeps the highest score so far. A tie preserves the existing photo. The reviewed district stays separate.

From the project root, install dependencies as described in the [README](../README.md#bake-map-data) and set `MAPILLARY_ACCESS_TOKEN` in the ignored `.env.local`. The client secret is unnecessary.

| Command | Effect |
| --- | --- |
| `npm run photos:start` | Installs the user LaunchAgent and starts or resumes the current snapshot. |
| `npm run photos:status` | Shows agent state, checkpoint time, quality checks, failures, remaining candidates, live walls and the last batch’s timing, request count and transfer size. |
| `npm run photos:stop` | Unloads the agent and removes its login entry. Keeps progress and textures. |

The job runs while logged in and awake. It can continue with the game and terminal closed. It resumes after login or sleep, restarts on failure, and exits successfully when the queue and delayed retries are empty. A completed snapshot makes no further image requests at login. The agent points at this checkout's absolute path. Stop it before moving the directory or rebuilding world geometry.

The worker runs up to four concurrent downloads and spaces Mapillary Graph requests at least 250 ms apart. It looks up the preview and original together, keeps temporary links in memory, and downloads originals only for winners. While it builds textures it can fetch previews for the next 16 cameras. Those cameras remain pending until their own checks finish. The worker uses a single database writer and removes temporary JPEGs after each batch commits.

It pauses for provider limits, authentication errors, repeated network failures or less than 8 GiB of free storage. Isolated transient failures get four retries. Unavailable images, unsuitable cameras and exhausted retries have separate counts. A complete run may transfer hundreds of gigabytes or more. Keep `.cache/facades/pipeline/` private and intact. It contains the checkpoint database, cached coverage tiles, staging area, log and `status.json`.

The worker publishes credited WebP textures into `public/world/photos/` and updates the [catalogue](../public/world/photos.json). To limit disk writes, changes accumulate for up to ten minutes as the catalogue grows. The running game checks the revision every 30 seconds while visible. Standalone builds contain a snapshot. Rebuild to update a separate static distribution. Keep the [credits](../public/credits.html#citywide) with it.

### Optional manual panorama passes

Stop the background worker before running these commands. They share the city catalogue.

1. On a new checkout, set up the [Python environment](../README.md#bake-map-data), run `npm run facades:city`, and configure the local Mapillary access token described below. The prebuilt world is included. `npm run world` regenerates its terrain and geometry.
2. Run `npm run world:photos -- --limit=48` to try the next 48 cameras, screen rectified previews and publish accepted WebP textures locally. Repeat for more. The selector interleaves kilometer squares and blocks, ranks views by angle, size and image quality, skips cached camera records and pauses between requests. An API authentication or quota refusal stops collection. Keep the private cache to resume. This manual command has its own finite request budget.
3. Run `npm run world:photos -- --upgrade --limit=48` to request full resolution for up to 48 approved cameras. Run `npm run world:photos -- --limit=0` to rescreen cached previews without new API calls. Reopen the game after rebuilding. Keep the [source catalogue](../public/world/photos.json) and [credits](../public/credits.html#citywide) with the imagery.
4. See `.cache/facades/quality.json` for local per-wall scores, rejection flags and measurements. Reasons can overlap. The [screening rules](../tools/quality.mjs) check angular resolution, blue sky, washed-out rooflines, foliage, color casts, clipped highlights and shadows, contrast and prominent horizontal or vertical edges. The [projection step](../tools/screen.mjs) also checks wall identity and plausible geometry. It applies the same camera transform to approved high-resolution images. The detailed Nob Hill pack has its own review records.

This is a heuristic screen. It can miss parked cars, reflections, scaffolding, wires or the wrong building, and it can exclude legitimate colored or featureless facades. Both the source coverage and the automated pass are partial. Review photographs intended for close-ups or publication.

## Rebuild

Use Node 22.12+ and the [project Python environment](../README.md#bake-map-data). All commands run from the repository root. The game and viewer ship with prebuilt data.

| Command | Output |
| --- | --- |
| `npm run coverage` | Compare DataSF centerlines with the published Mapillary census, KartaView and Panoramax coverage. |
| `npm run facades:city` | Recompute visibility across SF. Writes the viewer catalogue and tile totals plus local candidate indexes under `.cache/facades/tiles/`. |
| `npm run facades:reviewed` | Rebuild the combined district pack with the reviewed Mapillary matches and Panoramax. Requires a client access token. |
| `npm run facades` | Replace the district pack with the Panoramax-only version. |
| `npm run facades -- --tile=-23_0` | Bake a city tile from the local index using Panoramax and inspect it at `/facades.html?tile=-23_0`. |
| `.venv/bin/python tools/test_facades.py` | Check wall direction, visibility, obstructions, attribution and API boundaries with fixtures. |
| `npm test` | Check projection math, asset integrity, camera credits, tile counts and browser rendering, plus the game and transit tests. |

The first city run downloads several hundred MB of metadata and footprints. The raw survey and images stay in the ignored cache. The Mapillary camera census is pinned to the [December 3 export](https://makeabilitylab.cs.washington.edu/public/streetscape-tracker/data/san-francisco--california--united-states_width_14000_height_15000_step_20_mapillary_2026-12-03.csv.gz). To change survey dates, update the run filename and bounds together, then move the old cache aside. The rolling UW summary separately reports its own survey date.

## Local Mapillary previews and new texture packs

The game and saved tiles work without credentials. For new imports and previews, review the [API instructions](https://help.mapillary.com/hc/en-us/articles/360010234680-Accessing-imagery-and-data-through-the-Mapillary-API), [imagery licence](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) and [platform terms](https://www.mapillary.com/terms). Check commercial use, attribution, self-hosting and redistribution terms before publication.

1. Put the client access token from the [Mapillary developer portal](https://www.mapillary.com/dashboard/developers) in the ignored `.env.local` as `MAPILLARY_ACCESS_TOKEN`. No client secret or user login is required. Keep the token out of source files and never use a `VITE_` prefix.
2. On a new checkout, set up Python and run `npm run facades:city` once. Restart Vite and open the photo map on localhost. The [local preview service](../server/imagery.mjs) resolves indexed buildings only. A plain static deployment supports the baked imagery and Panoramax catalogue.
3. Run `npm run facades:mapillary -- --tile=-12_13 --limit=5` for a small batch. Inspect `/facades.html?tile=-12_13` and the tile's `manifest.json`. This replaces the pack for that tile. Omitting the tile option replaces the game pack with automatically selected matches, including unreviewed ones. Restore the curated pack with `npm run facades:reviewed`. Keep the credits, links and CC BY-SA notices with each pack.

The district importer tries up to 25 distinct Mapillary cameras per run by default. It sends the token only to the Graph API and downloads the JPEG without forwarding credentials. A 401, 403 or 429 from Graph stops the import. The private cache keeps JPEGs, camera data and attribution without temporary download URLs. The preview uses 2,048 px thumbnails. The baker uses full resolution. The district importer excludes flat photographs. The background survey also authenticates coverage requests to the Mapillary tile service.

The importer prefers reconstructed camera positions and headings. It transforms the [OpenSfM rotation](https://github.com/mapillary/OpenSfM/blob/main/doc/source/cam_coord_system.rst) into the street grid when available and falls back to a level camera for extreme tilt. The district matcher checks lines of sight again for position shifts between 1 and 9 m. Larger shifts are skipped. City tile exports skip shifts over 1 m because neighboring obstructions may be missing from the tile.

## Matching and review

[Source ingestion](../tools/imagery.py) recursively splits full Panoramax search pages, deduplicates IDs and checks the creator, licence, field of view, azimuth and host. Only the calibrated LowestPotential GoPro setup is enabled for Panoramax. Its image centre is about 90° right of the reported travel heading. [Panoramax](https://docs.panoramax.fr/how-to-contribute/use-panoramax/) requires checking licences per photograph. The projected, cropped and resampled adaptations are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

[The matcher](../tools/facades.py) transforms camera coordinates and clockwise building rings into the game's metric frame. It tests 4–68 m edges, looks for cameras 6–38 m in front of a wall, scores angle, distance and available image quality, and checks rays to the center and both ends against nearby footprints. It uses terrain elevation and estimates vehicle tilt where the district height grid is available. Elsewhere it approximates camera height using the building base plus 2.35 m.

[The baker](../tools/bake.mjs) uses [spherical projection](../src/projection.ts) and bilinear sampling across the panorama seam. It packs the resulting walls into padded 2,048 px texture pages. The renderer verifies the exact building ID, edge endpoints and roof height before applying a texture. Missing pages and changed edges fall back to the original architecture.

The reviewed district pack covers 37 walls on 27 footprint parts. Four Mapillary contributors supplied 19 photographs for 19 walls. The other 18 walls use 17 Panoramax photographs. [Mapillary](../tools/mapillary-review.json) and [Panoramax](../tools/facade-review.json) review records are keyed by building ID and edge and apply only to the recorded photo ID. An offset of `null` rejects that pairing. An array supplies camera offsets in metres in X, Y, Z order, optionally followed by two grade components. These are visual adjustments. Review additional tiles for GPS drift, steep hills, occlusions and baked-in vehicles.

## Automatic visual review and vehicle removal

Sparky runs the independent user service `sf-photo-audit.service`. It waits for each sealed delivery in order (first pass, rest of survey, multi-view recovery). It can resume without a chat session. A pinned, offline GPU container examines the delivered WebP for each changed wall. The primary survey and recovery retain their own progress and never read the cleanup results. The inspector checkpoints to SQLite and publishes compressed measurements keyed by the catalog digest, wall, photo ID and WebP digest. The Mac receiver verifies them and the geometry before installing anything. If the evidence is missing or incomplete, the prior revision stays active while the receiver retries. Run `npm run photos:status` for the two jobs and the installed review totals.

The review tests the center and both sides for visible architecture, checks foreground objects, road, sky, vegetation, tilt and effective resolution, then projects nearby parallel wall segments onto the same axis. Accepted panels must cover at least 65% of that frontage after removing failed neighbors. This is a heuristic. An image can still depict the wrong address, have incorrect camera geometry or contain an undetected obstruction. Rejected textures stay available for future recovery. **Show withheld** on the photo map shows the affected panels and reasons for buildings without any approved wall. The game falls back to its modeled walls.

The GPU produces normalized contours around confident traffic and pedestrian regions and includes lower-confidence adjoining pixels. The game and photo map erase the pixels before mipmapping, using a multiscale interpolation of nearby colors. Wider missing bands on the original district pack can use a modeled foundation. A wall that fails solely on traffic can retain its upper part when its structure and confidence are strong, the mask reaches the bottom tenth, and the full padded trim fits in the bottom 20% and 2.7 metres. The remaining texture keeps its original scale. These fills are visual approximations. The unaltered images and their credits remain in the catalog.

The first audit predates the contour output. The one-time `bash tools/remote/initial_masks.sh` backfill uses the first-pass archive and cached first report on this Mac. It also checks the Nob Hill atlas and the small hand-corrected pack. `.venv/bin/python tools/photo_audit.py` activates the first report while the first catalog is still installed. Later deliveries carry the contours with the regular inspection and activate automatically. A new Nob Hill atlas needs its own contour pass. Entries only match their original photo ID, atlas page and UV rectangle. Keep `src/districtMasks.json`, the matching `public/facades/audit` report and `public/world/revision.json` together with the build.
