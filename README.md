# Walk San Francisco

A 3D walking game for San Francisco in a desktop browser. Start at California and Powell, facing downhill. Turn around and follow California Street west past Mason to Huntington Park and Grace Cathedral. Press **G** to pick a street anywhere on the city map or choose a mint dot to face a photographed building. Press **T** and choose a transit service to follow a vehicle.

![Looking east along California Street](docs/nob-hill.jpg)

[3D city overview](docs/city-overview.jpg) · [Street inset](docs/street-inset.jpg) · [Transit hover](docs/transit-hover.jpg) · [Aircraft hover](docs/live-flight.jpg) · [Explore SF](docs/explore.jpg) · [Noe Valley](docs/noe-valley.jpg) · [3D trolleybus](docs/trolleybus.jpg) · [Caltrain](docs/caltrain.jpg) · [BART](docs/bart.jpg) · [Projected facades](docs/facades.jpg) · [Citywide photo map](docs/photo-map.jpg) · [City traffic](docs/traffic.jpg) · [360° comparison](docs/photograph.jpg) · [Overhead view](docs/overhead.jpg) · [Parked cars](docs/cars.jpg) · [Fairmont](docs/fairmont.jpg) · [Grace Cathedral](docs/grace.jpg) · [Photo and model credits](public/credits.html)

## Run locally

Use Node 22.12 or newer and a WebGL 2 browser. From the project directory run

```sh
npm ci
npm run dev
```

To keep a walk running during edits, use `npm run play` in place of `npm run dev`. It serves [City Walk](http://127.0.0.1:5175/) on port 5175. Refresh when you want to load updated models. The photo catalog loads in the background after startup.

On macOS, `npm run play:start` installs a user LaunchAgent that serves the same address after every login and restarts the server if it exits. Close any terminal running `npm run play` first. `npm run play:status` shows its state and `npm run play:stop` removes it. Output goes to `.cache/play/server.log`. If macOS asks whether `node` may access the folder, choose Allow. The agent points at this checkout's absolute path and at the `node` on your `PATH`. Stop and start it again after moving the directory or changing Node installations.

Open the local URL printed by Vite. The district, textures, schedules, sky lighting and physics are served locally. The optional live feeds use the local relay. No API keys or Python installation are needed to play. For a static deployment, run `npm run build` and serve `dist/` at the site root over HTTP. Use `npm run preview` for local testing of that build.

| Control | Action |
|---|---|
| WASD | Walk on the street or fly in the direction of the overhead view |
| Shift + WASD | Run or fly three times faster overhead |
| Click and move the mouse | Look around with pointer capture |
| Drag or use arrow keys | Look without capturing the mouse |
| Escape | Release the mouse or return to the street |
| Scroll down / up | Pull back / return to street level |
| M or map button | Toggle the neighborhood view or land after flying |
| V or buildings button | Show the entire city in 3D. Click land to walk there. Press V again to return. |
| Drag the street map | Snap the inset to any corner. Tab to the map and use the arrow keys for keyboard placement. |
| Scroll over the inset or use its + and − buttons | Zoom the street map independently. The browser remembers the corner and zoom. |
| Hover over transit or aircraft | Show details in the scene or on the City traffic map. When looking with mouse capture, aim the center dot at a vehicle. |
| Drag in overhead view | Orbit and adjust the angle |
| R or reset button | Return to California and Powell |
| B or Building audit | Review [Station 15, Unity Plaza and Ocean Avenue](docs/ocean-avenue.md) from Frida Kahlo through Plymouth |
| Shift + click | Open a pilot building from the loaded 3D block with mouse capture off |
| I | Pin the current walking location or center of the aerial view on the local review board |
| G | Explore SF, choose an underground station, jump to a street or choose a photographed wall |
| E | Use the signed station entrance, call an elevator or transfer between Powell and Union Square |
| M underground | Return to the street |
| 0–3 in an elevator | Select a level. 0 goes to the street and 1 goes to the concourse. |
| T | Open the traffic map and select a service or vehicle, then choose **Follow in 3D** |
| Escape during follow | Return to your last walking location |
| P | Compare the nearest 360° photo |
| 5 | Visit the projected facades on California Street |
| 6 | See the Mapillary photographs at Sacramento and Powell |
| 1 / 2 / 3 / 4 | Jump to Powell, the cars, the Fairmont or Grace Cathedral |

Fly with **WASD** at any overhead zoom. Drag to turn, scroll out to fly faster, and press **M** or zoom back in to land at the center marker. If a building blocks the landing, the game looks for a nearby street or clear ground. Over water, keep flying until you reach land. Orbiting without flying preserves your position and heading. The world streams 250 m tiles across the mainland, Treasure Island and Yerba Buena Island. To reach an island, fly over or select it on the map. Water and the edge of the land survey stop the walker. A jump selects a nearby street when possible. DataSF footprints define building collisions. Interiors, pedestrians and private-car traffic are outside this build.

The north-up inset follows the player or the vehicle being tracked. Its mint arrow turns with the view. It uses local street names and footprint geometry. Hover over a colored dot for details about nearby surface transit. Press **Esc** to release mouse capture before dragging the inset.

Open `/#city` for a citywide 3D view, `/#explore` for the city picker, `/#traffic` for transit or `/#wall-0020373-6` for Church Street in Noe Valley. The photo map's **Walk nearby** link jumps to the neighborhood of a preview. The live preview gallery includes unscreened candidates and has more images than the game.

## Landmark views

Press **G** and choose **Downtown skyline** or open `/#downtown` to fly above the Financial District. Try `/#salesforce` from Mission Street, `/#transamerica` from Montgomery Street and [Coit Tower](docs/coit-tower.jpg) at `/#coit` from the north approach in Pioneer Park.

![Looking across the Financial District toward the Bay Bridge](docs/downtown.jpg)

The [skyline](src/skyline.ts) replaces 181 survey footprints with seven individually modeled towers, 170 surrounding high-rises and a raised transit center. The same models stay visible as the street tiles unload. The towers use the [published San Francisco heights](https://www.skyscrapercenter.com/city/san-francisco), [Salesforce Tower architect's description](https://pcparch.com/work/salesforce-tower), [USGS drawings of the Pyramid](https://pubs.usgs.gov/of/1989/0568/report.pdf#page=10) and [National Register description of Coit Tower](https://npgallery.nps.gov/NRHP/GetAsset/5b02a09a-bc9f-404c-b635-da88f5a1cd8b#page=41). The game uses 182 feet for Coit Tower from the National Register's exterior description. Its stairs are climbable. Interiors, rooftop equipment, glass and surrounding architectural details are approximations.

Run `.venv/bin/python tools/skyline.py` to regenerate `src/skyline.json` from the existing city tiles, binary overview and DataSF building survey. The world build also runs this step. Each secondary tower uses the median roof for the main facade and a bounded first-return elevation for rooftop structures. Screened photos can cover matching walls on those buildings. The custom models skip projections associated with obsolete geometry. Rebuilding leaves the delivered photo catalog unchanged.

For the [Palace of Fine Arts](docs/palace-of-fine-arts.jpg), open `/#palace` or press **G** and choose **Palace of Fine Arts**. You start on the eastern bank of the lagoon looking west. Walk around either end of the water to reach the colonnades, or fly to the center of the rotunda and land beneath the dome.

The [landmark model](src/palace.ts) uses the [California historical landmark record](https://ohp.parks.ca.gov/pages/1067/files/CHL_San%20Francisco_Palace%20of%20Fine%20Arts.pdf#page=5) for proportions and the city survey for placement. The 162-foot dome, open arches, curved wings and exhibition hall replace six automatic building shapes, including two detached pylons. The sculpture, planting and shoreline are approximate. [Site geometry](src/palaceSite.ts) keeps the walking surface, flight view, distant buildings and inset map aligned. The game skips generic wall projections on those six footprints. Their source data stays in the survey catalog.

### Citywide review

Open `/audit/index.html` on the game server to filter [the review](docs/landmark-review.md) by neighborhood, place or status. Use **Show before** to compare the earlier and current game views where available. Press **I** in the game to add a pin. Notes stay in the browser until you share the **Export notes** file.

| Shortcut | View |
| --- | --- |
| `/audit/index.html#downtown` | [Ten paired views](docs/landmark-review.md#downtown-from-transbay-to-civic-center) from 50 Beale Street to City Hall |
| `/audit/index.html#howard` | [13 paired views](docs/landmark-review.md#howard-street-to-broadway) of Moscone, the garden bridge, SFMOMA, downtown lanes and both Broadway Tunnel portals |
| `/audit/index.html#passages` | [16 paired views](docs/landmark-review.md#embarcadero-center-to-winston-drive) from Embarcadero Center through Chinatown and Japantown to Stonestown |
| `/#commercial-walk`, `/#front-link`, `/#davis-link`, `/#winston` | Climb to the promenade, start on the elevated crossing, walk underneath on Davis or follow Winston Drive under the mall |
| `/audit/index.html#shipyard` | [14 paired views](docs/landmark-review.md#pier-70-and-crane-cove) across Pier 70, Crane Cove and Potrero Power Station |
| `/#frame-15`, `/#crane-cove`, `/#power-stack` | Walk under the steel frame on 22nd, look over the beach or fly above the power plant |
| `/audit/index.html#gate` | [Eight paired views](docs/landmark-review.md#golden-gate-bridge-and-fort-point) from the Golden Gate Bridge to the Marine Drive turnaround |
| `/#fort-arch`, `/#sally-port`, `/#fort-court` | Inspect the steel arch, walk through Fort Point’s entrance or start inside the courtyard |
| `/audit/index.html#wharf` | [Eight paired views](docs/landmark-review.md#fishermans-wharf-neighborhood-lanes-and-sunnydale) of Hyde Street Pier, Pier 47, Pier 45 and the fishing harbor |
| `/audit/index.html#lanes` | 14 paired views of neighborhood passages, alleys and stairs, including the covered walk at `/#locust` |
| `/audit/index.html#village` | Five paired views of West Access Road, Santos, the Hub and Sunnydale housing |
| `/audit/index.html#hillwalks` | [22 paired views](docs/landmark-review.md#hill-walks-and-rights-of-way) of Telegraph Hill, downtown alleys, service lanes and the 16th Avenue Tiled Steps |
| `/audit/index.html#parkway` | [Seven paired views](docs/landmark-review.md#golden-gate-toll-plaza-and-girard-road) of the toll lanes, pedestrian tunnel, Girard Road and elevated parkway |
| `/audit/index.html#blocks` | [Eleven paired views](docs/landmark-review.md#neighborhood-streets-and-building-heights) of Yerba Buena Island, Potrero Hill, Hunters View, Pier 96, the Inner Sunset and Bayview |
| `/audit/index.html#roads` | [Street and building overlaps](docs/landmark-review.md#street-overlaps) ranked by length with footprint diagrams, game links and notes |
| `/#howard-bridges`, `/#sfmoma`, `/#broadway-west` | Walk under the two Howard Street bridges, see the museum from Third or check the Hyde Street overpass |
| `/audit/index.html#crosstown` | [Eleven paired views](docs/landmark-review.md#crosstown-from-stockton-to-golden-gate-park) covering crossings, St. Mary’s Cathedral, Peace Plaza and the Music Concourse |
| `/#cathedral`, `/#geary-plaza` | [Cathedral roof](public/audit/views/cathedral.jpg) and walk from Geary Boulevard |
| `/#peace-plaza`, `/#peace-pagoda` | [Japantown plaza](public/audit/views/peace-plaza.jpg) and the five tiers of the pagoda |
| `/#music-concourse`, `/#de-young`, `/#hamon-tower`, `/#living-roof`, `/#bandshell` | [Museum approaches](public/audit/views/music-concourse.jpg), observation tower, Academy of Sciences and stage |
| `/#beale-plaza` | [Seating and pedestrian approaches](public/audit/views/beale-plaza.jpg) at 50 Beale Street |
| `/#salesforce-park`, `/#transbay-hall` | [Roof garden](public/audit/views/salesforce-park.jpg) and the walk underneath on Fremont Street |
| `/#yerba-gardens`, `/#mlk-memorial` | Great Lawn and the [waterfall](public/audit/views/mlk-memorial.jpg) |
| `/#union-square`, `/#dewey` | Plaza and [Dewey Monument](public/audit/views/dewey.jpg) |
| `/#civic-plaza`, `/#city-hall`, `/#city-hall-steps` | Civic Center Plaza, [dome](public/audit/views/city-hall.jpg) and approach from Polk Street |
| `/audit/index.html#surfaces` | 133 parks and playing fields with before and after measurements and game views |
| `/audit/index.html#west` | 57 numbered stops from Treasure Island to the southern city line |
| `/audit/index.html#waterfront` | [10 before-and-after views](docs/landmark-review.md#ferry-building-to-mission-bay) from the Ferry Building to Chase Center |
| `/#ferry-building`, `/#harry-bridges`, `/#embarcadero-plaza`, `/#ferry-plaza` | [Clock tower](public/audit/views/harry-bridges.jpg) showing San Francisco time, plazas and ferry slips |
| `/#oracle-park`, `/#home-plate` | [Ballpark from McCovey Cove](public/audit/views/oracle-park.jpg) and [from home plate](public/audit/views/home-plate.jpg) |
| `/#china-basin`, `/#mission-creek`, `/#mission-bay`, `/#chase-center` | [Mission Rock and the creek](public/audit/views/mission-creek.jpg), campus, [arena and Bayfront Park](public/audit/views/chase-center.jpg) |
| `/audit/index.html#freeways` | [20 freeway comparisons](docs/landmark-review.md#freeway-review-from-6th-street-south) from 6th Street through the US 101 and I-280 interchanges |
| `/#eighth-ninth`, `/#central-split` | [8th and 9th Street exits](public/audit/views/eighth-ninth.jpg) and the [I-80 and US 101 junction](public/audit/views/central-split.jpg) |
| `/#alemany-split`, `/#geneva-ramps` | [Alemany interchange](public/audit/views/alemany-split.jpg) and [Ocean and Geneva over I-280](public/audit/views/geneva-ramps.jpg) |
| `/#treasure-island` | [Both islands and the causeway](public/audit/views/treasure-island.jpg) |
| `/#east-span` | [Bay Bridge East Span](public/audit/views/east-span.jpg) and the Oakland landing |
| `/#cityside`, `/#hangars`, `/#ti-landing` | [Isle House](public/audit/views/cityside.jpg), [the hangars](public/audit/views/hangars.jpg) and [ferry landing](public/audit/views/ti-landing.jpg) |
| `/#yerba-buena` | [Panorama Park and the island roads](public/audit/views/yerba-buena.jpg) |
| `/#west-span`, `/#rincon` | [The suspension spans](public/audit/views/west-span.jpg) and [Rincon Hill approach](public/audit/views/rincon.jpg) |
| `/#double-deck`, `/#harrison-loop` | [Both decks](public/audit/views/double-deck.jpg) and the [Harrison exit passing over the Sterling entrance](public/audit/views/harrison-loop.jpg) |
| `/#first-essex`, `/#fremont-exit` | [1st and Essex entrances](public/audit/views/first-essex.jpg) and the [Fremont and Folsom exit](public/audit/views/fremont-exit.jpg) |
| `/#third-decks`, `/#fourth-fifth` | [Deck separation at 3rd](public/audit/views/third-decks.jpg) and the [ramps at 4th and 5th](public/audit/views/fourth-fifth.jpg) |
| `/#twin-peaks` | [Christmas Tree Point](public/audit/views/twin-peaks.jpg) with the parking loop, hillside and radio towers |
| `/#overlook` | The city from the overlook wall |
| `/#embarcadero` | [The Embarcadero](public/audit/views/embarcadero.jpg) near Chestnut and Lombard |

### Lincoln Park and Lands End

Press **G** to open these locations. The [landmark review plan](docs/landmark-review.md) covers the reference sources, checks and limits of the reconstruction. Run `npm run review:landmarks` to generate a local review sheet with twenty game views and independent reference links.

| Shortcut | View |
| --- | --- |
| `/#lincoln-park` | [Lincoln Park](docs/lincoln-park.jpg) looking south across the fairways toward the museum and the VA |
| `/#legion` | [Legion of Honor](docs/legion.jpg) from the fountain |
| `/#legion-court` | [Court of Honor](docs/legion-court.jpg) through the entrance arch |
| `/#va` | [San Francisco VA Medical Center](docs/va.jpg) at Fort Miley |
| `/#sutro-baths` | [Sutro Baths](docs/sutro-baths.jpg) with pools, breakwaters and ruin fragments |
| `/#cliff-house` | [Cliff House](docs/cliff-house.jpg) and Camera Obscura from the Pacific |

The [Lands End importer](tools/lands_end.py) uses OpenStreetMap outlines and the city building survey. The [museum](src/legion.ts) has a walkable courtyard. The [VA buildings and coastal landmarks](src/landsEnd.ts) have modeled exteriors. Vegetation, small architectural details and ruin fragments are approximate.

### Kezar Stadium and Golden Gate Park

Press **G** to select a landmark or open a shortcut directly.

| Shortcut | View |
| --- | --- |
| `/#kezar` | [Kezar Stadium](docs/kezar.jpg) facing south across the bowl toward Frederick Street |
| `/#kezar-field` | [On the track](docs/kezar-field.jpg) looking west toward the arch |
| `/#golden-gate-park` | [Park overview](docs/golden-gate-park.jpg) with the lakes, trails and playing fields |
| `/#blue-heron` | [Blue Heron Lake](docs/blue-heron.jpg) surrounding Strawberry Hill |
| `/#strawberry-hill` | [Western stone bridge](docs/strawberry-hill.jpg) leading onto the island |
| `/#spreckels` | [Spreckels Lake](docs/spreckels.jpg) from the south shore |

At Kezar, run a lap, walk through the [west arch](docs/kezar-arch.jpg) or climb the [grandstand aisles](docs/kezar-stand.jpg). The [stadium model](src/kezar.ts) uses the [nine-lane resurfacing](https://verdedesigninc.com/kezar-stadium-track-san-francisco/), the [west arch described by Rec and Park](https://recpark.sf.gov/Facilities/Facility/Details/Kezar-Stadium-417) and a [110 by 72 yard soccer field](https://usfdons.com/sports/2012/8/5/Facilities_0805120702). The local map sets the position and angle. The stands, lamps, scoreboard and arch details are approximate. The field depicts the soccer setup.

The [park importer](tools/golden_gate.py) preserves islands in the shoreline polygons and estimates each water level from the elevation grid. The bundled extract includes 34 water features, including small garden ponds and the fly casting pools. See [Rec and Park’s lake guide](https://recpark.sf.gov/1870/Golden-Gate-Park-Lakes). The walking view, inset and city overview share the same outlines. Open lake water blocks walking and landing. Six footbridges cross mapped basins. Trees, boats, the pavilion and Huntington Falls are illustrative. Water levels are fixed.

### Western and southern landmarks

Press **G** to choose a view or append its shortcut to the game URL.

| Shortcut | View |
| --- | --- |
| `/#mount-sutro` | [Mount Sutro](docs/mount-sutro.jpg) from above Crestmont Drive, looking toward UCSF Parnassus |
| `/#sutro-trail` | [Historic Trail](docs/sutro-trail.jpg) on foot below the summit |
| `/#bernal-heights` | [Bernal Heights Park](docs/bernal-heights.jpg) above the gated ridge walk and hillside paths |
| `/#bernal-summit` | [Bernal summit](docs/bernal-summit.jpg) by the fenced radio building |
| `/#mclaren` | [John McLaren Park](docs/mclaren.jpg) above Mansell, looking south toward Gleneagles and Crocker Amazon |
| `/#la-grande` | [La Grande Tank](docs/la-grande.jpg) on foot above the Upper Reservoir |
| `/#glen-canyon` | [Glen Canyon Park](docs/glen-canyon.jpg) looking along the wooded canyon floor |
| `/#buena-vista` | [Buena Vista Park](docs/buena-vista.jpg) with paths across the wooded hill |
| `/#mount-davidson` | [Mount Davidson](docs/mount-davidson.jpg) above the forest |
| `/#mount-davidson-cross` | [Mount Davidson Cross](docs/mount-davidson-cross.jpg) from the summit path |
| `/#stern-grove` | [Stern Grove](docs/stern-grove.jpg) above the recreation grounds |
| `/#sutro` | [Sutro Tower](docs/sutro.jpg) with three open truss legs, equipment decks and separate antenna masts |
| `/#stonestown` | [Stonestown Galleria](docs/stonestown.jpg) with stepped rooflines, skylights, shop entrances and parking aisles |
| `/#merced` | [Lake Merced and Harding Park](docs/merced.jpg) with water in all three mapped basins, fairways, bunkers and cart paths |
| `/#boathouse` | [Pacific Rowing Club](docs/boathouse.jpg) from a floating dock at the Lake Merced Boathouse |
| `/#hallidie` | [Hallidie Plaza](docs/hallidie.jpg) looking down the steps toward the Powell Street concourse |
| `/#turnaround` | [Powell and Market](docs/turnaround.jpg) facing the cable car turntable and ticket kiosk |

[Bernal Heights Park](https://sfrecpark.org/facilities/facility/details/Bernal-Heights-Park-151) has open grassland, a gated paved walk, smaller paths and a [summit communications tower](https://www.sfmta.com/blog/view-bernal-heights). The game shows a dry-season hillside. The summit compound, gate design and plantings are approximations.

In [McLaren Park](https://sfrecpark.org/DocumentCenter/View/138/McLaren-Park-Trail-Info-PDF) the woods continue around the Upper Reservoir, McNab Lake and [Jerry Garcia Amphitheater](docs/garcia.jpg). The [blue La Grande Tank](https://www.sfheritage.org/heritage-in-the-neighborhoods/la-grande-water-tank-pride-of-the-excelsior/) and both tanks near Mansell use circular walls fitted to the 2023 USGS scan. The seating, field markings and tank details are approximate. The paths depict mapped alignments. Stair markings follow the terrain.

Regenerate with `.venv/bin/python tools/bernal.py` and `.venv/bin/python tools/mclaren.py` after the landscape and open space steps. Both scripts use the same [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) extract under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) and [USGS lidar](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json) as Mount Sutro. Tree positions represent local peaks in the canopy. Paths, buildings and athletic fields have clearance buffers.

The [Mount Sutro layer](src/mountSutro.json) covers the forest above Parnassus and adjoining woods toward Sutro Tower and Laguna Honda. The trail lines and woodland boundaries come from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). [UCSF’s reserve guide](https://www.ucsf.edu/about/locations/mount-sutro-open-space-reserve) describes the forest and Rotary Meadow. The game keeps a clearing there based on the 2022 USDA NAIP image and a break in the canopy.

To regenerate after the landscape and open space steps, run `.venv/bin/python tools/mount_sutro.py`. It uses the same local map extract and [2023 USGS lidar](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json) above the terrain grid. The 3,734 new trees represent estimated canopy peaks. Trunk locations, species, understory and meadow edges are approximate. At walking height, the game streams detailed branches and trunk collisions with the nearby terrain tiles.

The [park canopy survey](docs/park-canopy.json) checks all 253 [DataSF recreation properties](https://data.sf.gov/d/gtr9-ntp6) in the game area, including the seven sections of Golden Gate Park. It counts tree positions already in the planting layers and high points in the USGS scan. Neither count is an inventory of individual trees. For 103 properties, [9,913 additional positions](src/parkCanopy.json) fill gaps where the scan and the [2022 USDA NAIP image via CDFW](https://publish.data.ca.gov/dataset/naip-2022-60cm-california) both indicate vegetation. This pass excludes small and isolated trees. It keeps the separate layouts at Bernal Heights, McLaren, Crocker Amazon, Park Presidio Boulevard and Yerba Buena Natural Areas.

Run `.venv/bin/python tools/park_canopy.py` after the planting, hill and roof surveys, using the cached DataSF boundaries, NAIP tiles and OSM extract. The script uses the same OSM data and ODbL license as Mount Sutro. The clearance column gives the minimum distance in meters from existing tree positions. A null value preserves a dedicated layout. Each new location requires another candidate within 20 m and clearance from buildings, roads, trails, fields and mapped water. Buildings and shadows can still obscure canopy, and the scan cannot establish trunk positions or species.

The tower proportions follow the [SF Planning section drawing](https://sfplanning.s3.amazonaws.com/archives/documents/6728-Sutro%20Tower%20DEIR%2008-0517%281%29.pdf#page=42). The [mall](src/stonestown.ts) uses the outlines of three surveyed buildings. The [Hallidie model](src/hallidie.ts) uses the [Public Works plan](https://sfpublicworks.org/sites/default/files/2025-08/Hallidie%20Plaza_First%20Open%20House_2025_07_23_webpage.pdf#page=8) to approximate the sunken plaza separately from street level. Exterior details, tenants, trees, vehicles and dock dimensions are illustrative. Cars in the lots do not indicate live occupancy. Walk along the dock toward the [boathouse](https://www.pacificrowingclub.org/contact-us), turn right and take the gangway to shore. Open water blocks walking and landing.

The [local landscape database](public/world/landscapes.json) uses [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). To rebuild, install `tools/requirements.txt`, generate the world tiles, save the [BBBike San Francisco extract](https://download.bbbike.org/osm/bbbike/SanFrancisco/SanFrancisco.osm.pbf) as `.cache/SanFrancisco.osm.pbf` and run `.venv/bin/python tools/landscapes.py`. The script uses local feature IDs and checks the island in Blue Heron Lake, the three Lake Merced basins, the 18 Lincoln Park holes and the 27 Harding and Fleming holes. Check the source IDs if the map changes. The game serves the included database locally. The [island](public/world/islands.json), [waterfront](public/world/waterfront.json) and [open space](public/world/open-spaces.json) data use the same extract and license.

The open-space rebuild also needs the [2021 ESA WorldCover v200](https://doi.org/10.5281/zenodo.7254221) tile for the Bay Area. It supplies approximate vegetation where mapped surfaces are missing at Candlestick Point, Fort Mason and the Presidio. The game uses the processed polygons locally. See [credits](public/credits.html#citywide) and [review notes](docs/landmark-review.md#shoreline-parks-and-presidio-parkway).

After rebuilding the landscape, refresh the layers in this order. Street detail also reads `public/transit/map.json` to check inset alignment. The open-space step reads [DataSF building heights](https://data.sf.gov/d/ynuv-fyni) through the cache at `.cache/facades/city-*.json` and downloads missing pages. It also downloads the [USGS elevation tile for the distant Marin Headlands](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n38w123/USGS_1_n38w123.tif) to `.cache/USGS_1_n38w123.tif` on first use. Keep the full overview step when building replacements change so old buildings disappear from the distant view too.

```sh
.venv/bin/python tools/islands.py
.venv/bin/python tools/street_detail.py
.venv/bin/python tools/audit_freeways.py
.venv/bin/python tools/waterfront.py
mkdir -p .cache/cover
tile=ESA_WorldCover_10m_2021_v200_N36W123_Map.tif
curl -fL --retry 2 "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/$tile" -o ".cache/cover/$tile"
echo "cd255268fb81c7073bf10e5325e1d11c601dde5dc5ccd9c1f0b40a8bcb8a9b29  .cache/cover/$tile" | shasum -a 256 -c -
.venv/bin/python tools/open_spaces.py
.venv/bin/python tools/overview.py
.venv/bin/python tools/wall_clearance.py
npm run audit:city
npm run review:city
```

## Underground stations

[Entrance](docs/powell-stairs.jpg) · [Stairs](docs/powell-descent.jpg) · [Concourse](docs/powell-concourse.jpg) · [Muni](docs/powell-muni.jpg) · [BART stairs](docs/powell-bart-stairs.jpg) · [BART](docs/powell-bart.jpg)

Open **Explore SF** and choose a station, then **Stairs** or **Elevator**. At the canopy or lift, press **E** or click the prompt. At the four shared Market Street stations, choose the blue gates on the left for BART or the red gates on the right for Muni. From the street stairs, walking straight ahead takes you down the blue route. From Hallidie Plaza you can also walk down the outdoor steps and press **E** at the signed glass entrance. Walk back up to retrace the route, or press **M** to return to street level. At Powell and Union Square a signed side passage leads to the connecting station. Follow the passage and press **E** at the end. Test a shared station at `/#station-powl` or try `/#station-rose-lift`.

The game represents 11 underground Muni stops and eight San Francisco BART stops across 15 sites. At Powell, Montgomery, Civic Center and Embarcadero the [SFMTA level order](https://www.sfmta.com/getting-around/accessibility/muni-accessibility/muni-access-guide/access-muni-metro) is B1 concourse, B2 Muni and B3 BART. Each platform has its own stairs to the concourse. Depths and horizontal distances are approximations. Balboa Park has an open platform. Trains use the same 511 and timetable samples as the traffic map. Hover to see the source. The trains are scenery and cannot be boarded.

Rebuild the station index with `.venv/bin/python tools/stations.py` after building the city and caching the timetables. The generator takes station and platform centers and 41 entrances from the [BART feed](https://www.bart.gov/schedules/developers/gtfs) and [Muni feed](https://muni-gtfs.apps.sfmta.com/data/muni_gtfs-current.zip). Extra entrances and lifts use estimated locations. The generator shifts entrances to clear the buildings, trees and roads in the game. The [Muni elevator list](https://www.sfmta.com/travel-updates/muni-metro-elevator-status), [Powell station guide](https://www.bart.gov/stations/powl) and [Union Square transfer description](https://www.sfmta.com/places/union-squaremarket-street-station) informed the connections.

Each station loads its own 3D interior. Entrances share an interior approach. Architecture, track placement, depths, train lengths, stair runs, the shortened transfer and direct elevator trips are gameplay approximations. In-game lifts operate independently of real outages. Use the operators’ maps and service notices for travel.

## Street photography and cars

Open `/#sacramento` to look downhill at the [cleaned frontage](docs/sacramento-downhill.jpg) or see the [opposite view](docs/sacramento-clean.jpg). The [visual review](docs/facades.md#automatic-visual-review-and-vehicle-removal) checks obstructions and partial frontages before publication. The citywide catalog count includes held textures, while the game and the default photo map show accepted surfaces.

Add `#powell`, `#cars`, `#fairmont` or `#grace` to the URL to open at a specific viewpoint.

Open `#mapillary` or press **6** for [Sacramento and Powell](docs/mapillary.jpg). Press **5** for California and Taylor. The detailed Nob Hill district uses 19 Mapillary and 17 Panoramax photographs on 37 reviewed walls across 27 building footprints. Press **G** for the current count of screened and reviewed Mapillary walls around SF. Select a mint dot to walk there. The game loads the textures locally. See [the citywide photo pipeline](docs/facades.md) for sources, coverage and rebuilding.

Run `npm run photos:status` to see where the survey is running, its latest checkpoint and the number of walls installed in the game. Use `npm run photos:stop` to pause and `npm run photos:start` to resume. [Sparky](docs/facades.md#sparky-and-staged-delivery) delivers the 50,000-photo coverage pass first, then sends changes from the full survey and finally the GPU recovery pass. Selected source photos stay on Sparky. The Mac receives finished textures while awake and logged in. A new checkout without a remote handoff uses the [local macOS worker](docs/facades.md#background-survey-on-macos).

Eight additional San Francisco photographs supply the street-facing details. The University Club arches, Fairmont entrance, 1055 California Street, Grace Cathedral and Powell signal tower use sections of the photos mapped onto 3D geometry. Windows and fire escapes repeat on some neighboring buildings. The pavement combines an asphalt sample from California and Powell with a normal map. Cistern and utility covers follow the terrain. This is a selective reconstruction. No Google Street View imagery is used.

The cars are independently modeled depictions of the Mazda MX-5 Miata, Tesla Model 3, Tesla Cybertruck, Honda Civic EG6 and Ferrari 458 Italia. Each local GLB includes two detail levels and the original attribution. The renderer shares geometry and aligns parked car collision boxes with the street grade. The player explores on foot or from overhead.

Keep [the credits](public/credits.html) with distributions, including the licences and modification notices for the photo textures. Review brand usage and any other rights separately before publication. The model licences cover the artists’ work and do not grant trademark rights.

## Time, weather and street traffic

Click the clock in the top toolbar. Enter a time or drag the slider to start the clock at that minute today in San Francisco. **Real time** restores the current Pacific time and live transit feeds. Daylight, shadows, window lighting, headlights, the Ferry Building clock and travel demand follow the selected time. Custom time uses scheduled transit and hides live flights.

Weather has a separate setting. **Live weather** checks [Open-Meteo](https://open-meteo.com/) every 15 minutes for conditions at 16 locations across San Francisco, even at a custom time. Visibility, fog, temperature, rain, wind and cloud cover blend between the nearest model estimates as you move. If the model report is unavailable or stale, the game tries [National Weather Service observations at SFO](https://api.weather.gov/stations/KSFO/observations/latest). Without a recent report it shows **Offline**, uses clear skies and retries every two minutes. Choose **Clear**, **Cloudy**, **Fog** or **Rain** to preview conditions at any time. Rain darkens the pavement and slows cars. The free [Open-Meteo endpoint](https://open-meteo.com/en/terms) is for noncommercial use.

The clock also shows [National Weather Service alerts](https://www.weather.gov/documentation/services-web-api) for San Francisco and the latest [NOAA water level](https://tidesandcurrents.noaa.gov/stationhome.html?id=9414290) relative to mean sea level. The bay surface follows the gauge. This uses one reading across the bay and does not model flooding. Water level and alerts stay current during replay. Expired alerts drop out and the water returns to its default level after 30 minutes without a reading.

Open the clock panel for the following reports. All report times use Pacific time, independent of the game clock. Missing or expired observations drop out independently.

- **Wind, water, air & ferries** shows [SF waterfront wind and gusts](https://tidesandcurrents.noaa.gov/stationhome.html?id=9414290), [Alameda water temperature](https://tidesandcurrents.noaa.gov/stationhome.html?id=9414750), [offshore buoy 46026](https://www.ndbc.noaa.gov/station_page.php?station=46026) and [CAMS air quality estimates via Open-Meteo](https://open-meteo.com/en/docs/air-quality-api). In real time with live weather, wind moves nearby foliage, rain and clouds. Wave height and period affect water reflections, with less motion in the Bay. Elevated model AQI adds haze. **Layers** lets you disable these effects.
- **Transit alerts** lists current [511 service notices](https://511.org/open-data/transit) and affected routes. The traffic map also shows matching route notices on vehicles. Cyan dots and 3D catamarans represent recent ferry reports. The 3D view projects measured speed and heading for up to 20 seconds. Positions expire after three minutes. Vessel shape and movement between reports are approximations.
- **Public garages** shows [SFMTA garage capacity](https://data.sf.gov/d/vqzx-t7c4). The separate SFpark availability service returned HTTP 403 during testing. Open counts require a valid occupancy observation less than 15 minutes old. Total spaces describe capacity only.
- **Earthquakes** lists [USGS reports](https://earthquake.usgs.gov/earthquakes/map/) in the last 24 hours within 80 km of San Francisco. Turn on **Layers → Earthquakes** for amber markers in the default City traffic view. Only events within the map viewport are visible there.

The renderer uses shared facade and asphalt textures, a single sea plane and batched vehicles. After startup, sustained rates below 29 frames per second lower the 3D resolution in steps to 76% per dimension. Four consecutive four-second windows above 50 frames per second restore one step. The toolbar and maps keep their normal resolution.

The 3D scene simulates cars near the viewer, including on the Golden Gate and Bay bridges. Distant city views and the transit map omit these cars. Of 13,657 eligible street segments, 1,188 use block-level SFMTA counts, 6,489 use estimates from the same street and class, and 5,980 use road-class estimates. Traffic varies by time of day and weekday or weekend. Surface streets use one simulated lane per direction, simplified turns, queues and signal timing. Drivers yield to the walker, hold behind blocked crossings and can take another open turn when a queue persists. Bridge traffic runs separately on the modeled decks.

Open **Layers** in the top toolbar to turn on **Traffic** in 3D or **Bike lanes** across the 3D view and maps. Both start off. The separate traffic switch for **Explore SF** and the minimap starts on. Layer choices are saved in this browser. The keyboard icon shows movement shortcuts for the current view.

Press **G** to change the map layers from Explore SF. Green, orange, red and dark red indicate increasing congestion. Red and white dashes mark matched full closures. Zoom in for smaller streets and hover for the road name and source. Turning off both map overlays restores the photographed wall markers. **City traffic → Road events** also shows congestion behind the 511 reports.

Blue lines mark bike lanes, purple marks protected lanes, and dashed cyan marks off-street paths. This layer uses the [SFMTA bike network](https://data.sf.gov/d/ygmz-vaxd) classes I, II and IV. Shared streets are omitted. Lane positions are approximate, using street widths and travel direction when available. Rebuild the bundled data with `.venv/bin/python tools/bikeways.py` after updating the car roads.

The map estimates congestion from the same street counts, time, weather, nearby queues and matched 511 work zones as the simulation. In real time the local server checks [Caltrans PeMS](https://pems.dot.ca.gov/?dnode=pass) District 4 every five minutes. Freeway segments use the nearest station within 800 metres on the same route and direction when the interval includes observations and is under 30 minutes old. Other freeway segments use time and weather estimates. The map uses only simulation estimates in replay and custom time. To refresh the SF station index, run `curl -fsS https://pems.dot.ca.gov/feeds/vds_config.xml | python3 tools/pems-stations.py`.

The parking census limits supply by block. The generator checks mapped curb openings, crossings, stops and junctions, leaving 202,319 candidate positions. On [newly fitted divided streets](docs/city-survey.md#divided-streets-and-building-clearance), parking is restricted to the outer curb. Narrow side streets retain through traffic where there is room for the modeled lanes. Occupancy varies by street class and time of day. Both parking occupancy and moving car positions are estimates. Rebuild `public/world/car-roads.json` with `.venv/bin/python tools/car_roads.py` after updating the world tiles, street detail, curb openings and Muni stops. Source downloads are cached in `.cache/mobility/`.

## City traffic

Press **T** or click **City traffic** to open a north-up city map. Select a mode to isolate it, drag to pan, scroll to zoom and hover over a moving symbol for details. Click to keep a selection. The orange dot marks the walker. Counts include active journeys in and approaching San Francisco, including vehicles outside the current viewport. The map and street scene share a clock and vehicle positions.

Hover over any car of a train, a bus, a trolley or a cable car to see its route, destination, next stop and source when available. For ground transit, choose a service or click its symbol and press **Follow in 3D**. Nearby transit also appears while walking. The models are procedural approximations. Car counts, trolley poles, track alignments, tunnel portals, depths, lane positions and overhead equipment are illustrative. The terrain is a single elevation surface, so some tracks and vehicles can intersect other features at grades, portals, bridges or turns. The time and source in the follow indicator describe the data used to animate the model.

Trip-specific signs appear on the street and inside stations. See [transit models and photo references](docs/transit-models.md) for sign locations on each vehicle. Vehicle lengths, liveries and fleet assignments are estimates.

Street-level rails use [physical track alignments](public/world/railways.json) from OpenStreetMap. The same network guides train models across tile boundaries and distinguishes surface tracks from tunnels. After building the city tiles, run `.venv/bin/python tools/railways.py` with the local BBBike extract at `.cache/SanFrancisco.osm.pbf` to regenerate the network. The generator checks junctions and fails on unexplained mainline ends.

In **Now**, choose **Road events** or **Bike share**, select a marker, then **Walk nearby**. Both layers turn off for custom time and replay.

- [511.org road events](https://511.org/open-data/traffic) show reported incidents, closures, work zones and detours. The map includes planned events. Only active events affect traffic. Local permits need a matching block ID and line geometry. The line must match both endpoints or follow at least 18 m of the block within 4 m of the route. Full closures divert simulated cars around the entire affected block. The **Work zones** switch shows barricades and illustrative curbside cones. Hiding them keeps traffic diversions active. Freeway effects require matching direction, corridor and proximity.
- [Bike share stations](https://lyftbikes.com/system-data) show reported bikes and available docks. Reports older than 15 minutes drop out. The street view uses a proportional sample of up to 12 docks at an approximate nearby curb. Virtual stations and locations without a suitable curb remain map-only.

**Now** follows San Francisco time, including service after midnight and calendar exceptions. **Morning replay** uses a weekday timetable starting at 8:16:47 a.m. on December 17, 2026. Close the map at Powell to see the cable car. Select **Real time** in the clock or **Now** on the map to resume live transit. Replay excludes live vehicle observations.

| Service | Source and representation |
|---|---|
| Buses and trolleybuses | [SFMTA GTFS](https://www.sfmta.com/reports/gtfs-transit-data) on the city map. 3D buses throughout the city, with trolley poles on selected electric routes. |
| Historic streetcars, light rail and cable cars | SFMTA routes with cable cars, historic F streetcars and two-section Metro models in 3D. |
| Caltrain | [PCJPB schedules](https://www.caltrain.com/developer-resources) and 511 reports drive a seven-car, double-deck model in 3D. |
| BART | [Trip updates](https://www.bart.gov/schedules/developers/gtfs-realtime) matched to scheduled trips and stations. Positions between stops are estimates. Use Follow in 3D to view a six-car model inside an illustrative tunnel. |
| Aircraft | [adsb.lol](https://www.adsb.lol/docs/open-data/free-adsb-api) or, on a personal localhost installation, [adsb.fi](https://adsb.fi/) reports around San Francisco. Aircraft fly in the regular 3D sky at projected positions. Distant jets are enlarged for visibility. Hover for callsign, type, registration, altitude in feet, ground speed in knots, track and report age when available. Altitudes can be barometric. Projected tracks expire after 75 seconds. |

Use `npm run dev` or `npm run preview` to serve the included [feed relay](server/feeds.mjs). It polls only when the game is open, caches requests across tabs and backs off when rate limited. Static hosting without the relays still provides schedules, simulated cars, replay and direct weather queries. Mount `middleware(token)` for the five GET paths under `/api/traffic/` and [`cityMiddleware(token)`](server/city.mjs) for all `/api/city/` requests on the same origin. The road event feeds share the server-side 511 token. Use a shared cache for multiple server instances.

BART and aircraft observations work without credentials, subject to availability and provider quotas. A [free 511 token](https://511.org/open-data/token) enables [Muni and Caltrain vehicle positions](https://511.org/open-data/transit). Set `SF_511_TOKEN` in the environment or in a gitignored `.env.local`, then restart the server. Never use a `VITE_` prefix. The relay requests a shared regional vehicle snapshot at most once every 70 seconds per process. It separates Muni, Caltrain and ferry records by agency prefix and skips unassigned vehicles. It uses the latest position and up to ten seconds of measured speed, then estimates progress along the route using published running and dwell times. Review the [511 agreement](https://511.org/media/6658/show) before launching publicly, including acknowledgement and documentation requirements.

511 can report Caltrain equipment at the terminal well before departure. The map and 3D view accept only the newest valid report for each active trip in the local timetable. Reports from before departure are ignored and a reported speed of zero holds the train in place. Without a fresh match, the game estimates the position from the schedule. Extra trains and delays extending beyond the scheduled local trip window may be missing.

To connect both agencies, request or retrieve one key on the [511 form](https://511.org/open-data/token). It requires accepting the agreement and consenting to email updates. Run `npm run connect:511` in your terminal. The hidden prompt checks the [Muni SF](https://mobilitydatabase.org/feeds/gtfs_rt/mdb-1843) and [Caltrain CT](https://mobilitydatabase.org/feeds/gtfs_rt/mdb-3053) records in the regional vehicle feed and saves the token locally if the feed validates. Restart Vite and press **T** to check each agency. Use `npm run check:511` to test an existing key or `npm run connect:511 -- --replace` to replace a local key. Each check uses one request against the [511 quota](https://511.org/open-data/faqs). A key provided by the shell takes precedence over the file.

When the tab is visible, it checks the relay every 14 seconds for Muni and Caltrain, 16 seconds for BART and 10.5 seconds for aircraft. Transit requests share a 70-second regional interval and a 30-second BART interval. Hover ages measure elapsed time since the observation. They can include time spent at the agency before publication, in the relay cache and between checks.

For personal, non-commercial use, set `SF_PERSONAL_AIR=1` in `.env.local` and restart Vite. Direct localhost requests can then use [adsb.fi](https://github.com/adsbfi/opendata) every 20 seconds, with adsb.lol as a backup. Leave this option off for public, forwarded and commercial use. The anonymous [adsb.lol limit](https://www.adsb.lol/docs/open-data/api) is 500 requests per IP per day. A single relay spaces requests at least 45 seconds apart. It saves up to 96 requests during idle time and replenishes one every 225 seconds, for at most 480 requests in any 24 hours. Continuous use can exhaust the reserve after about 90 minutes. Longer sessions then have gaps between snapshots. Other clients on the same IP share that allowance.

Both sources honor Retry-After and back off independently. Vite saves only provider cooldowns and the refill time on disk. Recent positions remain visible as cached if a request fails, and expire at 75 seconds. The map shows a retry countdown during longer gaps. Returning to a visible tab checks the relay immediately. `/api/traffic/air` exposes the current provider, status and next request time.

**Schedule** means interpolation along published GTFS shapes. **Live predictions** means BART stop-time updates. **511 positions** and **ADS-B** mean recent observed positions extrapolated between reports. Aircraft can be absent. Late trips, cancellations, diversions, changing weather and GPS error can all affect the picture. This simulation is for gameplay only.

The bundled service calendars run into January 2027. Run `npm run transit` with the Python environment below to refresh the three source archives and regenerate the local data. Recheck the example replay day against the new service calendars when replacing the bundled timetable. The packer keeps the original feeds in `.cache/mobility/`, reduces route geometry, retains station timing and deduplicates repeated patterns. [Traffic licences and attribution](public/credits.html#traffic) travel with the build.

## Street imagery coverage

The [street survey](http://127.0.0.1:5175/survey.html) covers both sides of every indexed city street. Shift-click a building with the pointer released to review it. Use the [survey guide](docs/city-survey.md) for evidence, source permissions, coverage gaps and rebuild commands. [Unity Plaza](http://127.0.0.1:5175/#building-unity) is the first public space in the Ocean Avenue audit.

The separate [photo map](http://127.0.0.1:5175/facades.html) shows citywide coverage and individual 3D buildings. The [December survey](docs/facades.md) found 46,455 possible Mapillary matches and 1,837 Panoramax preview footprints. Select an orange dot to inspect a building. Installed facades appear automatically, including the [reviewed example](public/facades/reviewed/reviewed.json) at `/facades.html#0027417`. With the local Mapillary relay enabled, choose a blue square to load that block's candidate buildings and project a photo onto the selected wall. Use the arrow keys to switch buildings and Escape to return to the city. The survey includes unverified camera positions. Some images may be missing or obscured.

In Nob Hill, press **P** for the closest of five [Panoramax photographs](public/credits.html#panoramas) along California and Mason. Look around with the mouse or arrow keys. **P** or walking returns to 3D. Each photo is loaded locally on demand. The image comes from a nearby camera position, with its distance shown. The photographic view is independent of the live simulation.

The [December coverage audit](docs/coverage.json) compares DataSF active street centerlines inside the recorded bounding box against [KartaView coverage tiles](https://kartaview.org/doc/maptiles-coverage) and [Panoramax sequence geometry](https://docs.panoramax.fr/backend/api/map_tiles/). Run `.venv/bin/python tools/coverage.py` to repeat it. Cached tiles and street records are reused. The script samples every 20 metres or less, weights samples by represented street length and reports overlap with the KartaView coverage stroke or distance within about 25 m of a Panoramax sequence. These are approximate leads for photo sourcing. They say nothing about line of sight, facade quality, age, completeness or permission for a specific picture.

For more blocks, check the [KartaView terms](https://kartaview.org/terms), [Panoramax per-image licences](https://docs.panoramax.fr/how-to-contribute/use-panoramax/) and [Mapillary imagery terms](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data). Keep track of creator, original link, licence and modifications for each asset. Check platform access rules before any large export. Keep share-alike adaptations available on their applicable terms. Fill remaining gaps with owned photography or the existing procedural materials.

## Verify

`npm test` tests the schedule clock, observation expiry, transit and flight feed decoding, cancellation, interpolation and quotas. It then starts its own local server and uses installed Google Chrome through Playwright. It checks the height grid, traverses the full hill with the Rapier controller, samples four surveyed intersections, and tests curb, building, park, vehicle, cathedral stair, keyboard, overhead and reset behavior. It also verifies the photo materials, car detail levels and credits. It also checks street labels, corner snapping, the city view, ground transit tracking, aircraft and transit hover, occlusion and walking with empty photo catalogs. Run `ALL_NEIGHBORHOODS=1 npm test` to visit all 41 neighborhood reference points. It saves screenshots in `.cache/`.

`BENCH=1 ROUTE=1 npm test` adds a continuous keyboard run of about a minute and four stationary frame-rate samples at 1920 × 1080. Frame timing depends on hardware, GPU acceleration and other work on the machine.

## Bake map data

The generated district is included in `public/city`. To regenerate on macOS or Linux with Python 3.12, run

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
npm run map
```

The first bake downloads an 86 MB USGS raster and bounded DataSF exports into `.cache/`. Subsequent bakes reuse the cache. Move the cached data files aside to request fresh versions. DataSF records can change. The material pack is separate and can be fetched again with `.venv/bin/python tools/materials.py`.

To restore missing photo files or rebuild the car meshes, run the following commands from the repository root. The latter fetches the original GLBs from the Objaverse archive into `.cache/assets/` on first use. Keep the file credits and the surface coordinates in `src/photos.ts` and `src/buildings.ts` in sync with any changes.

```sh
.venv/bin/python tools/photos.py
.venv/bin/python tools/cars.py
```

The origin is the California and Powell intersection in NAD83 / UTM zone 10N. One world unit is one meter. Positive X runs downhill toward downtown, Y is elevation, and Z points toward Pine. The district manifest records the projection, origin, rotation, grid sizes and tile list. The 1 m source terrain is lightly smoothed and sampled on a 2 m street grid with additional vertices along curbs and park paths.

Each 160 m tile has a GLB with the walkable surface and curb meshes, plus a JSON file of nearby building footprints, height estimates and tree positions. All six tiles load at startup. The same surface triangles are passed to Rapier and Three.js. Facades and street furniture are batched at load time. The outer neighborhood uses coarser terrain and simplified buildings.

Run `npm run world` to regenerate the larger city. It uses the four USGS San Francisco B23 DEM files in UTM zone 10N, DataSF land polygons, streets, parks, trees and footprints. The relief grid uses 5 m spacing outside the original district. The renderer streams up to 37 nearby tiles and uses nine for detailed walls, street trees and colliders. Buildings use generated materials until a passing image is available. The distant view uses a lower-resolution mesh and oriented boxes fitted to building footprints, with terrain colors from roads, parks and trees. The Golden Gate and Bay bridges are visual landmarks. Their decks are outside the walkable terrain. Run `.venv/bin/python tools/overview.py` to rebuild the distant layers and tree placements. The `--land-only` option refreshes [tree placement corrections](public/world/planting.json) and the ground colors without rebuilding the skyline. Run it after changing road widths, crossings or tree coordinates. See the [Mission and 1st comparison](docs/landmark-review.md#treasure-island-to-mission-and-1st). The prebuilt transit map includes DataSF street names, which refresh with the transit map bake. Ground markings, roofs, curb positions, materials and window arrangements are approximate. Nob Hill has additional hand-built streets and landmarks. This scene is unsuitable for navigation or survey work.

### Citywide roofs and facades

Run `npm run survey:clannos` after the city and roof surveys to rebuild [the roof layer](public/world/clannos.bin). The [importer](tools/clannos.py) checks the [Clannos San Francisco Clean Base](https://huggingface.co/datasets/clannos/san-francisco-clean-base) manifest, all 19 archive hashes and two [Microsoft footprint](https://github.com/microsoft/GlobalMLBuildingFootprints) files. Raw data stays in `.cache/clannos/`. The 2023 USGS edition includes 556 of 579 requested districts. Rejoining pieces split across district edges gives 92,778 inferred roof components from 99,517 solids. Each footprint is evaluated separately so a roof spanning several homes does not merge their walls or entrances.

Of 176,347 building outlines, 70,496 qualify for an adjustment, including 69,987 corroborated by Microsoft. The compact file stores 22,369 inset roof solids and 48,127 height corrections. The [tile test](tools/city-roofs.test.mjs) matches 70,491 of those records across 1,697 streamed tiles. The original district and custom buildings keep their own models. Existing measurements and projected photographs take priority. These counts measure geometric matches only.

The renderer builds the adjusted roofs with the active tile's other roofs. Window reflections use cropped, mirrored details from four [credited photos](public/credits.html#roofs) in the existing glass texture. Where a building lacks a paint sample, nearby measured colors can influence the estimated finish. These artistic estimates do not change the street survey.

### Walking surfaces and intersections

See the [citywide intersection audit](docs/city-survey.md#citywide-intersection-audit) for the current curb comparison, remaining discrepancies and rebuild steps.

At walking distance, [curbs](src/curbs.ts) follow the outer edges of the combined surface roads. The 15 cm rise, sidewalk widths, rounded corners and yellow warning pads are estimates. Marked crossings and [surveyed driveway openings](docs/city-survey.md#residential-driveways) lower the curb. Rendering and walking use the same triangles. The six original Nob Hill tiles retain their existing curbs. Freeways, ramps, narrow lanes and the Twin Peaks summit loop are excluded from automatic sidewalk generation. Distant tiles use painted edges.

See [screening and expanding imagery](docs/facades.md#citywide-quality-screening) for the bounded, resumable importer and attribution records.

## Data and asset credits

- [Wikimedia Commons photos and Objaverse model credits](public/credits.html), including links to the original works, archived models and individual licences. The [Objaverse dataset](https://huggingface.co/datasets/allenai/objaverse) is made available under [ODC-By 1.0](https://opendatacommons.org/licenses/by/1-0/).
- City and County of San Francisco, DataSF. [Building Footprints](https://data.sf.gov/d/ynuv-fyni), [Streets](https://data.sf.gov/d/3psu-pn9h), [Curbs and Islands](https://data.sf.gov/d/emxt-b6yg), [Street Tree Inventory](https://data.sf.gov/d/tkzw-k3nq), and [Recreation and Parks Properties](https://data.sf.gov/d/gtr9-ntp6). DataSF lists these exports under the [Open Data Commons Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/).
- U.S. Geological Survey, [3D Elevation Program](https://www.usgs.gov/3d-elevation-program), 1 m bare-earth DEM, CA San Francisco B23, tile 10 x55y419. [Original GeoTIFF](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_SanFrancisco_B23/TIFF/USGS_1M_10_x55y419_CA_SanFrancisco_B23.tif).
- Poly Haven [CC0 assets](https://polyhaven.com/license). [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Concrete Pavement](https://polyhaven.com/a/concrete_pavement), [Brick Wall 001](https://polyhaven.com/a/brick_wall_001), [Grey Plaster](https://polyhaven.com/a/grey_plaster), [Grass Ground](https://polyhaven.com/a/grass_ground), and [Kloofendal 38d Partly Cloudy](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky).

## Contribute a measured 3D building

1. Fork the repository, create a branch, run `npm ci` and `npm run play`, and save a screenshot and walk URL for the site.
2. Locate its ID in the building list (`b`) of the matching public/world tile. For example, [tile 0_-8](public/world/0_-8.json) contains Pier 39 garage `0000037`. The footprint `p` contains horizontal [x, z] points in metres. Height runs along y. Record your measurement sources, dates, scale, uncertainty and reuse permissions. Include your calculation or reproducible generator.
3. Convert your model into a TypeScript geometry function like [pierGarage](src/pierGarage.ts). For a wall of length L with N equal measured bays, place bay j at (j + 0.5) × L / N from the first endpoint, starting at j = 0. Use local ground elevation and measured floor heights. Connect it in [world.ts](src/world.ts) by building ID and matching footprint edges. Skip the generic facade on those edges. Keep fine details in the near view and reuse materials.
4. Check street and overhead views, including adjacent buildings, slopes and distant rendering. Run `npm test` and `npm run build`. Open a pull request with the ID, location, same-camera before and after pictures, source links, tests and remaining estimates. Only include assets you can redistribute.
