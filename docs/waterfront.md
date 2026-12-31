# Ghirardelli Square to Pier 39

The pilot manifest lists 63 camera views from the local Mapillary survey archive. Each src names an untracked JSON in .cache/secondTown with a data URL in image and calibrated photo metadata. The ID identifies the original capture. Multiple directions can share a capture. This is a sample, with gaps between stops. No access tokens or street photographs go into git.

With the survey server running on localhost port 5175 and one idle renderer, run from the project root.

```sh
ssh sparky 'mkdir -p ~/.local/share/sf-walk-survey/waterfront && cd ~/.local/share/sf-walk-survey/waterfront && cat >compare.cu && /usr/local/cuda/bin/nvcc -arch=sm_121 -O2 compare.cu -o compare' <tools/waterfront.cu
node tools/waterfront.mjs pilotBefore
.venv/bin/python tools/waterfront_compare.py
# After editing, select affected views or omit the names to rerender all.
node tools/waterfront.mjs pilotAfter piergarageBeach1
.venv/bin/python tools/waterfront_compare.py
```

Existing baselines are skipped. Review .cache/secondTown/waterfront-review.json alongside pilotBefore and pilotAfter images for each key. Suffix 0 is the street view, 1 the game. Each phase records camera, source, date, center building and hashes. The Spark receives grayscale frames over SSH one pair at a time. It compares oriented edges within seven pixels both ways, ignoring the lower fifth. Higher mismatch is a reason to inspect. Camera errors, trees, shadows, people and vehicles can still affect it. Check adjacent angles and dates before editing. No automatic sign-off or geometry changes.

## Initial run

63 directions from 58 unique captures, including four near Ghirardelli Square. Rechecked six Beach and five Powell views of 0000037. The [Beach entrance](https://www.mapillary.com/app/?pKey=130705025922638) was photographed by WavyPanels on August 10, 2021 (Mapillary CC BY-SA 4.0). Replaced residential windows with dark recessed-looking panels, deck edges, piers, an approximate sign and hedges. The garage remains a facade with a solid collider. Two Powell references have buses in front. Verify ramp openings, signs, stair cores and vegetation before approval. No new building sign-offs.

## Ghirardelli Square

[Beach arcade](https://www.mapillary.com/app/?pKey=587535370038546), GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. Added balcony rails, fanlight divisions and a parking sign. The portal is visual only. Camera alignment, exact bay spacing and whether the foreground dining shelters are permanent remain unresolved. Building 0000879 stays open.

[North Point frontage](https://www.mapillary.com/app/?pKey=1521505408359929), GoProMAX3M, June 13, 2022, Mapillary CC BY-SA 4.0. The lower facade of 0001585 now has a pale three-window panel, red flanking bays, horizontal bands and divided windows with shallow arches. Dimensions are estimates from one direction. Tree positions, bike docks, upper floors and adjacent bays remain open.

[Larkin at North Point](https://www.mapillary.com/app/?pKey=294619542420739), WavyPanels, August 10, 2021, Mapillary CC BY-SA 4.0. Replaced repeated tower-base windows with the arched entry, pale stone surround, lamps and divided upper window. Removed one simulated tree at the Larkin corner absent in this view. The entrance is visual only. Confirm current tree locations, railings, grade, signals and crossing geometry before signing off.

[Polk service frontage](https://www.mapillary.com/app/?pKey=669376321227711), GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. Replaced residential windows on the west wall of 0088391 with a broad shutter, smaller dark opening, lintel, vents and high windows. The doors are closed scenery. Confirm opening widths, curb cut, upper window count behind foliage and the adjoining wall. All four Ghirardelli pilot cameras have now been rechecked. No full block sign-off.

## Hyde and Beach

Compared the northeast corner in [WavyPanels, August 2021](https://www.mapillary.com/app/?pKey=371629767816884) and [GoProMAX3M, June 2022](https://www.mapillary.com/app/?pKey=1353930575351259), Mapillary CC BY-SA 4.0. The building at the right edge of the northbound frame is 0000329. The camera center is the street. Replaced white residential facades with two levels of arched openings, brick piers and sill bands. Window spacing is approximate. Retained the existing roof. Check the downhill grade, exact door locations, crossing paint and track alignment. The other two directions show different corners and remain unresolved.

[Southbound view](https://www.mapillary.com/app/?pKey=773876468568385) by marker_geo1, August 2025, and [westbound view](https://www.mapillary.com/app/?pKey=901527224544607) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Rechecked all four existing Hyde cameras after replacing the southwest corner's generic frontage with pale bays and a dark storefront (0008542), and the southeast corner with dark glazing between brick piers (0001271). Bay spacing, colors and storefront configurations are estimates. Entrances, signage, trees and track alignment remain open.

## Beach and Leavenworth

[West elevation](https://www.mapillary.com/app/?pKey=905721700377291) by WavyPanels, August 2021, [corner](https://www.mapillary.com/app/?pKey=6020900141268163) and [restaurant](https://www.mapillary.com/app/?pKey=129800783220231) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Adjusted 0000386 with long shadowed balcony panels, a blank sign bay with a projecting hotel logo, and a divided red canopy with menu lettering. The recesses are simulated. Confirm depth, upper floor configuration, current signs and restaurant entrance. Rechecked eight cameras, including neighboring street directions. No building sign-off.

## Beach and Jones

[Eastbound](https://www.mapillary.com/app/?pKey=1574741199616696) and [southbound](https://www.mapillary.com/app/?pKey=1177056449855720) by GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. Rebuilt the southeast hotel corner of 0000738 with a dark roof projection, paired glazing, blank end wall and vertical ALTON lettering. The southbound camera centers on another building. Rechecked four directions. Verify sign currency, windows, entrance offsets and remaining elevations. The parking garage opposite, streetcar alignment and overhead wires remain unresolved.

[Northbound](https://www.mapillary.com/app/?pKey=508444431307021) and [westbound](https://www.mapillary.com/app/?pKey=839980607145730) by GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. On 0000267, replaced repeated apartment windows facing Beach and Jones with deck bands, screens, a stepped ochre corner, blue glazing and PARK lettering. The four camera checks repeat the Alton set. The garage is still a solid facade. Verify deck heights, entrance openings, screen spacing and the far ends of both elevations. The track and overhead wires remain open.

## Jefferson west of Taylor

[West storefront](https://www.mapillary.com/app/?pKey=138100509026158) and [adjoining shops](https://www.mapillary.com/app/?pKey=122450463818894) by GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. The western sign reads ZEA GALLERY in these views. Retained the distinct ZK corner. Refined silver window surrounds, display framing and wall lights on 0001538. Reviewed six gallery views. Display panels are illustrative. Confirm current tenants, rear elevation and exact entrance positions.

## Taylor south of Jefferson

[Southern storefront](https://www.mapillary.com/app/?pKey=204392578623714) and [entrance](https://www.mapillary.com/app/?pKey=146647958115143) by GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. Rechecked six views of 0002275. Added canopy trim, door frames and a simplified blue display grid. The [August 2021 view](https://www.mapillary.com/app/?pKey=163882822483789) by WavyPanels shows boards across the storefront. Left temporary coverings out. Verify current occupancy, panel dimensions, mural details and tree alignment.

## Boudin Bakery on Jefferson

Rechecked four views of 0001962. Added rails and framed panels from the [display window](https://www.mapillary.com/app/?pKey=135652199043174) by GoProMAX3M, June 8, 2022, and door frames from the [entrance](https://www.mapillary.com/app/?pKey=129936306007298) by WavyPanels, August 10, 2021. Both Mapillary CC BY-SA 4.0. Panel content, dimensions, tree alignment and the silo sightline remain open.

## Wharf Inn driveway on Mason

Rechecked five views of 0002712. The [driveway](https://www.mapillary.com/app/?pKey=117140424375305) shows a cable car on the blade above a clearance beam, distinct from the parking banners. Added a simplified emblem, beam, dark post and [end hedge](https://www.mapillary.com/app/?pKey=129852809899653). Both photos by GoProMAX3M, June 8, 2022, Mapillary CC BY-SA 4.0. Leave the clearance lettering, parking surface, stall layout and sign proportions open.

## Jefferson and Powell pharmacy entrance

Rechecked four views of 0000090. Added the projecting sign and paired glass door frames from the [Powell approach](https://www.mapillary.com/app/?pKey=120615113635277) by WavyPanels, August 10, 2021 and [Jefferson approach](https://www.mapillary.com/app/?pKey=129004083323892) by GoProMAX3M, June 13, 2022. Both Mapillary CC BY-SA 4.0. Sign shape, precise door placement, mural and current tenancy remain open.

## Pier 39 garage facing Jefferson

Reviewed the last six Jefferson views and one partially obstructed Powell approach. Replaced residential windows with deck bays, concrete supports, a striped [driveway canopy](https://www.mapillary.com/app/?pKey=121127824130864) and blue [end panel](https://www.mapillary.com/app/?pKey=190402026816270). Both photos by GoProMAX3M, June 13, 2022, Mapillary CC BY-SA 4.0. The garage remains solid. Bay spacing and colours are estimates. Stairs, bridge and landscaping need further work.

All 63 sampled views were compared. This does not establish full corridor coverage or certify the models.

## Run the comparison on the DGX Spark

After rendering, run `bash tools/waterfront_spark.sh` from the project root. Set up the CUDA executable above first. Both hosts need rsync and the Spark needs Python 3 with Pillow. The script caches the paired 640 × 400 colour PNGs and camera records in the private Spark pilot directory under ~/.local/share/sf-walk-survey/waterfront. It reuses unchanged files. Ten CPU threads handle image checks and decoding, one CUDA process compares frames, and the report returns to the local cache. The browser renderer and visual review remain local. Use the original Python command for grayscale-only transfer.

## Render and compare on the GB10

For a full refresh with existing baselines, run `bash tools/waterfront_render_spark.sh` from the repository root while the local survey server runs on port 5175. Leave other renderers idle. This replaces both the local pilotAfter command and the separate comparison step for this run. The Mac serves the current app over a loopback SSH tunnel. The Spark runs a single Chromium instance, checks the GB10 renderer name, reuses the original camera and reference PNG for each view, renders the game, and compares both phases. Inspect the returned pairs and waterfront-review.json under `.cache/spark-review/`. These are separate from the original local after images. A different browser or GPU can introduce visual differences.

Use the same SSH and CUDA setup as above. The renderer stores copies of the pilot baselines, game frames, camera records and survey scripts in its own directory. On a new Spark with Node 22.22 or later, install the browser once from the project root with the local Playwright version.

```sh
version=$(node -p "require('playwright/package.json').version")
ssh sparky "umask 077 && mkdir -p ~/.local/share/sf-walk-survey/waterfront/renderer && cd ~/.local/share/sf-walk-survey/waterfront/renderer && npm install --prefix . playwright@$version && ./node_modules/.bin/playwright install chromium --only-shell"
```
