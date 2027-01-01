# Reviewing San Francisco landmarks

Open `/audit/index.html` on the local game server. Select a neighborhood or marker and use **Open in game** to inspect a site. Compare the game with the **Reference** link. Mark the assessment and add a note describing where the difference appears. To flag another spot, press **I** while walking or flying. This saves the walking position or aerial focus, rounded to a meter, without saving camera orientation. Use **Export notes** to share `sf-map-notes.json` in chat. Notes are local to the browser and server address.

Start at `/audit/index.html#downtown` for [Transbay to City Hall](#downtown-from-transbay-to-civic-center) or `/audit/index.html#west` for the [westbound review](#treasure-island-to-the-southern-city-line). For [Lincoln Park](lincoln-park.jpg), compare the museum and its approach together. Use the Legion courtyard, fountain and VA campus as three anchors. Match the compass direction and the part of the scene in frame before judging scale. A view centered on Fort Miley can put the museum outside the frame.

## Repeatable check

1. **Report a specific difference.** Record the game shortcut, what looks wrong and whether it happens on foot, overhead or at both scales. Save the game view. A person who happens to notice a discrepancy while looking at a map can flag it in words.
2. **Verify the feature independently.** Use [DataSF building footprints](https://data.sf.gov/d/ynuv-fyni), [OpenStreetMap](https://www.openstreetmap.org/copyright), the terrain survey and the site references below. Record the source date or edition when possible. Check whether it shows the current site, a proposal or a historical state. Confirm the rights for any material that will be distributed with the game.
3. **Check the outline first.** Compare the overall footprint, orientation, height relative to neighbors, roads, water and tree cover. Then check the entrance and pedestrian route at eye level. Prioritize missing structures, water and blocked routes ahead of color or trim.
4. **Fix and retest.** Correct a repeating problem in the importer when possible. Use custom geometry for distinctive features. Run `npm test` and regenerate the affected views. Compare the new game views with the source and the previous game captures. Record any unresolved differences before replacing the examples in `docs/`.

The [capture script](../tools/review-landmarks.mjs) starts a temporary local server and runs Chrome at 1220 × 720 with the live feeds disabled. It checks each destination label and waits for the scene to load. It saves only game renders, camera positions, review prompts and links. Open the generated `.cache/review-landmarks/index.html` after the run. A successful capture still requires visual review.

```sh
npm run review:landmarks
npm run review:landmarks -- lincoln-park legion legion-court va sutro-baths cliff-house
```

The second command narrows the report to six views. The full command refreshes all twenty. The report is local and each run replaces the index.

## First review area

| Game views | What to check | Independent reference |
| --- | --- | --- |
| [Lincoln Park](lincoln-park.jpg) | Course, canopy, fairways and the relationship between museum and campus | [SF Recreation and Parks](https://www.sfrecpark.org/facilities/facility/details/Lincoln-Park-186) |
| [Legion of Honor](legion.jpg) and [entrance](legion-court.jpg) | Approach, fountain, open court, colonnades, gate and statue | [Fine Arts Museums of San Francisco](https://artondemand.famsf.org/search/collection/museum%2Barchitecture%2Bphotography) |
| [Fort Miley VA](va.jpg) | Building groups, stepped wings, access roads and garages | [VA historic landscape study](https://www.va.gov/files/2024-06/SFVAMC%20Historic%20Landscape%20Study%20-%20Final.pdf#page=69) |
| [Sutro Baths](sutro-baths.jpg) | Current ruins, separate basins, breakwaters and footpaths | [National Park Service, then and now](https://www.nps.gov/goga/learn/photosmultimedia/now-and-then.htm) |
| [Cliff House](cliff-house.jpg) | Masonry and glass wings, separate camera building, terrace and rocky bluff | [NPS Cliff House](https://www.nps.gov/places/000/cliff-house.htm) and [Camera Obscura](https://www.nps.gov/places/000/camera-obscura.htm) |
| [Golden Gate Park](golden-gate-park.jpg), [Blue Heron Lake](blue-heron.jpg), [bridge](strawberry-hill.jpg) and [Spreckels](spreckels.jpg) | Water in both camera modes, dry islands, connected bridges and accessible shores | [City lake guide](https://recpark.sf.gov/1870/Golden-Gate-Park-Lakes) |
| [Kezar Stadium](kezar.jpg) and [track](kezar-field.jpg) | Track markings, grandstands, west entrance and sightlines | [SF Recreation and Parks](https://recpark.sf.gov/Facilities/Facility/Details/Kezar-Stadium-417) and [track designer](https://verdedesigninc.com/kezar-stadium-track-san-francisco/) |

The [western site tests](../tools/check-west.mjs) check the gate walk, campus lots, shoreline, water surfaces and custom buildings. The [park tests](../tools/check-park.mjs) check island and bridge access, a lap of Kezar and both grandstands. The buildings are exterior approximations. Ruin fragments, vegetation, trim, roof equipment, small props and water heights are estimates.

## Citywide review results

The first pass checked road record lengths, positive widths, building outlines and height ordering in all 2,179 streamed tiles. It sampled one landmark, one junction and one open space in each of 41 neighborhoods, then added the two reported road sites. The [layer comparison](../tools/audit_city.py) found 46 possible park gaps and 99 possible playing field gaps. Five overlap the neighborhood samples. The first 270 game captures covered 265 distinct locations. The visual pass used contact sheets for screening and separate views of the reported landmarks. Individual blocks still need on-site or independent reference checks.

The comparison uses the local OpenStreetMap extract. It flags less than 25% matching surface coverage for named parks, outdoor pitches and outdoor baseball sports centers of at least 2,000 m² and selected lake, pond and reservoir polygons of at least 400 m². This checks layer agreement. Data shared by both layers can hide errors, and custom meshes can trigger false positives. The Salesforce Park comparison counts the raised garden deck separately from the street below. Never approve or fill an area solely from the overlap score.

| Site | Finding and action | Next check |
| --- | --- | --- |
| [Twin Peaks](../public/audit/views/twin-peaks.jpg) | Replaced the building proxies with a low station and two open towers. Added the parking loop, bays, overlook, shrubs and trails. | Compare the turns and loading area with the [SFMTA study](https://www.sfmta.com/media/24974/download?inline=#page=4) and the site with [SF Planning](https://sfplanning.org/project/twin-peaks-public-safety-radio-tower-upgrade-project). Bay positions and landscaping are estimates. |
| [Embarcadero](../public/audit/views/embarcadero.jpg) | Routing lines bent inward to shared nodes. Placing stripes at the ends of these lines produced the diagonal pattern. The two sides now follow separate paths. Streamed tiles draw mapped crossing segments on pavement. | Inspect the [waterfront alignment](https://www.openstreetmap.org/way/397094231), track median and side streets. Marking style and lane widths are approximate. Check other divided roads for similar bends. |
| [Mountain Lake](../public/audit/views/7-open.jpg) and other water | Added nine water surfaces. The [browser checks](../tools/check-audit.mjs) verify the visible meshes and submerged areas. | Check shore profiles, vegetation and seasonal levels against the [Presidio](https://presidio.gov/explore/attractions/mountain-lake), [McLaren Park](https://recpark.sf.gov/716/McLaren-Park) and [Laguna Honda](https://www.sfpuc.gov/about-us/news/volunteers-help-restore-native-species-laguna-honda-reservoir) references. |
| [Previous reports](../README.md#western-and-southern-landmarks) | Rechecked Hallidie Plaza steps, Lake Merced water, course and rowing dock, Stonestown roof and lots, and Sutro Tower’s open trusses. Checked the western sites above at their named shortcuts. | Verify individual entrances and adjoining streets. These checks establish that the major features render and tested routes work. |

### Treasure Island to the southern city line

The December 17 pass has 57 stops at `/audit/index.html#west`. Each stop pairs two game renders. The earlier view of Tepper Field was taken after the surrounding road changes and before the diamond was added. **Updated** means a visible change was checked in the game. **Check** calls out a remaining question. Use **Add assessment** to record your own verdict. Existing notes on the island fields keep their original IDs.

| Area | What changed | What to verify |
| --- | --- | --- |
| [Treasure Island](../public/audit/views/treasure-island.jpg) | Replaced surface routing lines, added paths and shoreside land uses, and removed 24 superseded building shapes from the near and distant maps. | Check street closures and changes to development parcels against [SF Planning](https://sfplanning.org/project/treasure-island-yerba-buena-island). The map mixes survey dates. |
| [East span](../public/audit/views/east-span.jpg) and [west span](../public/audit/views/west-span.jpg) | The east crossing had been missing. Both sides now reach their respective tunnel entrances, with separated decks to the east and two suspension sections to the west. The [MTC description](https://mtc.ca.gov/operations/programs-projects/bridges/san-francisco-oakland-bay-bridge) and [engineering overview](https://files.mtc.ca.gov/library/pub/non/5254.pdf#page=3) inform the geometry. | Check where the [stacked decks](../public/audit/views/double-deck.jpg) meet the [Rincon Hill approach](../public/audit/views/rincon.jpg). There is no tunnel interior or playable bridge deck. The distant Oakland port is illustrative. |
| [Harrison loop](../public/audit/views/harrison-loop.jpg) and [Fremont and Folsom exit](../public/audit/views/fremont-exit.jpg) | Westbound traffic exits from the upper deck. The Harrison ramp loops over the Sterling entrance and back beneath both decks. The [1st and Essex entrances](../public/audit/views/first-essex.jpg) join the lower deck. See the [Caltrans ramp description](https://files.mtc.ca.gov/library/pub/non/47652_2009_01.pdf) and [labeled approach photo](https://files.mtc.ca.gov/library/pub/25171_2009_1.pdf#page=49). | Trace each branch to its street, including the separate Transbay bus ramps. Check the merges, parapets and columns from the side. |
| [3rd Street](../public/audit/views/third-decks.jpg) to [4th and 5th](../public/audit/views/fourth-fifth.jpg) | The upper and lower roadways fan out into parallel decks near 3rd, following [MTC’s project description](https://mtc.ca.gov/news/new-permanent-roadway-opens-west-approach). Both remain elevated through the ramps at 5th. | Check the opposing directions of the ramps. Follow each direction across 6th to the next set of ramps. |
| Sports grounds | The [Glens](https://www.sfglens.com/club) identify one main pitch and three small ones. The pass added both Gaelic field outlines, the Job Corps diamond and [Little League’s two fields](https://www.sfll.org/fields/). | Check how Field A is divided against the [city field lease](https://media.api.sf.gov/documents/011426_6g_SFGAA.pdf). Field lines, plate locations and vegetation are estimates. |
| [Cityside](../public/audit/views/cityside.jpg), [Clipper Cove](../public/audit/views/hangars.jpg) and [Yerba Buena Island](../public/audit/views/yerba-buena.jpg) | Modeled the curved terminal, hangars, [ferry landing](https://www.sfrecpark.org/Facilities/Facility/Details/Treasure-Island-Landing-480), housing including the [22-story Isle House](https://www.tisf.com/faq), paths and hillside tree cover. | Inspect the plaza, beach approaches and pier connections. Facades, roofs, boats, skyline details and planting are approximations. Piers are scenery. |
| [Mission and 1st](../public/audit/views/mission-first.jpg) | The [previous view](../public/audit/previous/mission-first.jpg) showed four tree records at one point on the road. The street layer now checks trunks against pavement, crosswalks and surface tracks. | Walk southwest from [the camera position](http://127.0.0.1:5175/#walk-1001_387). Check the corners and the curbside trees beyond the intersection. |

The [west approach generator](../tools/west_approach.py) uses OpenStreetMap ways for the alignments. Grades, widths, markings and pier locations are estimates. The ramps are visual scenery. Landing places the walker at ground level. The [route tests](../tools/street-detail.test.mjs) check the deck at each junction, and the [browser checks](../tools/check-audit.mjs) measure road heights in the rendered scene. To refresh just the six comparisons, run `npm run review:city -- double-deck harrison-loop first-essex fremont-exit third-decks fourth-fifth`.

#### Ferry Building to Mission Bay

Open `/audit/index.html#waterfront` for stops 28–37. Choose **Show before** for the previous game render or **Open in game** to walk the site. The clock in the live game follows San Francisco time to the minute, independent of the transit simulation. A saved image shows the time at capture.

| Stops | What changed | What to verify |
| --- | --- | --- |
| 01–04 · [Ferry Building](../public/audit/views/ferry-building.jpg), [Harry Bridges Plaza](../public/audit/views/harry-bridges.jpg), [Embarcadero Plaza](../public/audit/views/embarcadero-plaza.jpg) and [Ferry Plaza](../public/audit/views/ferry-plaza.jpg) | Replaced the solid block with arcades, a central passage and a four-sided tower based on the [SEAONC dimensions](https://legacy.seaonc.org/structure/ferry-building/) and [National Register description](https://npgallery.nps.gov/GetAsset/c61103ba-92dd-401a-9fce-439251eda839/#page=2). Added the plaza paving, palms, market and ferry berths. | Walk from Market through the building to the water. Check the approach and plaza edges. The model reflects the [removal of the Vaillancourt Fountain](https://sfrecpark.org/1878/28602/Embarcadero-Fountain-Emergency-Project). Boats and gangways are scenery. |
| 05–06 · [Oracle Park](../public/audit/views/oracle-park.jpg) and [home plate](../public/audit/views/home-plate.jpg) | Removed the [solid roof](../public/audit/previous/oracle-park.jpg). Added the open diamond, stepped decks, lights and the [Giants’ 25-foot right-field wall](https://www.mlb.com/giants/ballpark/history). | Check the view from the plate toward center field and the wall along McCovey Cove. Seating and fixtures are approximations. The scoreboard is decorative. |
| 07–08 · [China Basin Park](../public/audit/views/china-basin.jpg) and [Mission Creek](../public/audit/views/mission-creek.jpg) | Added [China Basin Park](https://www.sfport.com/chinabasinpark), Mission Rock buildings and paths. Opened the channel and separated the Third and Fourth Street bridges from the water. | Walk both bridges, then look west up the channel for dry patches and roads running along the water. |
| 09–10 · [Mission Bay](../public/audit/views/mission-bay.jpg) and [Chase Center](../public/audit/views/chase-center.jpg) | Added campus buildings, the arena and Bayfront Park. Removed obsolete streets through the arena and park. | Check building heights, plaza edges and the Third Street approach. Some heights and planting positions are estimates. |

The [waterfront generator](../tools/waterfront.py) reads the same local OpenStreetMap extract as the islands. Run it before rebuilding the [overview](../tools/overview.py). The [browser checks](../tools/check-waterfront.mjs) cover the clock, terminal passage, field, stands, creek, both bridges and arena.

#### Freeway review from 6th Street south

Open `/audit/index.html#freeways` to start at 6th. These 20 comparisons also appear as stops 38–57 in the full review. Each **Reference** opens one mapped way near the camera. Use **Show before** to compare the same view in the earlier game. Use **Open in game** to orbit the crossing.

| Stops | Main change | What to check |
| --- | --- | --- |
| 01–03 · [6th and 7th](../public/audit/views/sixth-seventh.jpg), [8th and 9th](../public/audit/views/eighth-ninth.jpg), [Bryant](../public/audit/views/bryant-ten.jpg) | Separated the 8th and 9th exit from the Harrison entrance. Restored the 7th and Bryant fork. | Follow the 9th Street exit from US 101 and the 10th Street entrance across Brannan. |
| 04–06 · [Central Freeway](../public/audit/views/central-split.jpg) to [Octavia](../public/audit/views/octavia-ramps.jpg) | Connected I-80 to both directions of US 101 with stacked crossings. | Inspect the 13th Street loop and where the freeway meets Market. |
| 07–11 · [Vermont](../public/audit/views/vermont-ramp.jpg), [Potrero](../public/audit/views/potrero-ramps.jpg) and [I-280](../public/audit/views/king-sixth.jpg) | Separated the King and 6th Street approaches, connected the Cesar Chavez ramps and raised both viaducts above the warehouses near 25th. | Check the steep [Mariposa and 18th Street](../public/audit/views/mariposa-ramps.jpg) approaches from the side. |
| 12–15 · [Alemany](../public/audit/views/alemany-split.jpg) to [Candlestick](../public/audit/views/third-bayshore.jpg) | Connected the eight turns between US 101 and I-280. Restored the missing southbound Bayshore frontage between the exit and entrance. | Follow Silver Avenue beneath the connectors. Check the approach to 3rd Street. |
| 16–20 · [Alemany west](../public/audit/views/alemany-west.jpg) to [John Daly](../public/audit/views/daly-border.jpg) | Restored the Bosworth, Monterey, San Jose and Ocean connections. Ocean and Geneva cross above I-280. | Inspect the merge lanes and the ties to the local roads. Only the San Francisco portions of the border ramps are modeled. |

Run `.venv/bin/python tools/audit_freeways.py` after rebuilding street detail. The [inventory](../tools/freeway_routes.py) groups 425 OpenStreetMap ways into eight directional main roads and 94 ramp and connector paths. A path can be one branch of a larger interchange. The audit checks source coverage, travel order, ramp connections, street endpoints and the vertical order of 64 freeway crossings. The smallest difference between modeled pavement elevations at those crossings was 7.58 m. This centerline measurement includes the thickness of the upper deck. The [grade calculation](../tools/freeway_grade.py) uses local relief and mapped layer order. Real-world elevations and lane markings still need independent verification.

The [planting pass](../tools/planting.py) keeps the raw survey in the tiles. Its 138,640 records represent 131,446 distinct positions. Of those, 104,961 stayed in place, 16,364 moved up to four meters toward the sidewalk on the same side, and 10,121 were omitted. The omissions include three under the SFMOMA entrance canopy. Another 95 park trees were omitted. The [citywide test](../tools/planting.test.mjs) measures trunk clearance against the rendered street lines, west approach footprints and markings. It covers the streamed street, park and island layers. Canopies may overhang roads. The game also skips trees near surface tracks when loading a tile.

Nob Hill uses its own curb polygons. The [district test](../tools/test_planting.py) checks all 310 trunks against the asphalt mesh, including neighboring blocks. Run `.venv/bin/python -m unittest discover -s tools -p 'test_planting.py'` after rebuilding the district. The groves at Coit Tower and the Palace of Fine Arts use separate, hand-placed trees.

### Downtown from Transbay to Civic Center

Open `/audit/index.html#downtown`. Each stop includes an earlier game render, a current render and a direct link to the live scene. Use the street views to check openings and clearance and the aerial views to compare the footprints. Dimensions, finishes, trees, small structures and statues are approximate.

| Stops | Change | Check |
| --- | --- | --- |
| 01 · [50 Beale](../public/audit/views/beale-plaza.jpg) | Added seating and planters beside the central court and preserved two paths to Beale Street. | Compare the open area with the [East Cut guide](https://www.theeastcut.org/open-space/) and the [overhead view](../public/audit/views/way-436484314.jpg). |
| 02–03 · [Salesforce Park](../public/audit/views/salesforce-park.jpg) and [Fremont](../public/audit/views/transbay-hall.jpg) | Extended the transit deck to its mapped perimeter. Separated the garden loop, play area, fountain, planting and glazed openings. | Compare the layout with [TJPA’s park guide](https://www.tjpa.org/salesforce-transit-center/salesforce-park). Walk under the hall on First or Fremont. The roof is scenery. |
| 04–05 · [Yerba Buena Gardens](../public/audit/views/yerba-gardens.jpg) and [memorial](../public/audit/views/mlk-memorial.jpg) | Cut back the Moscone North block at the terrace. Added the lawn, paths, stage and a static waterfall. | Check the terrace, basin and panels against the [gardens’ memorial guide](https://yerbabuenagardens.org/explore/martin-luther-king-jr-memorial/). |
| 06–07 · [Union Square](../public/audit/views/union-square.jpg) and [Dewey Monument](../public/audit/views/dewey.jpg) | Replaced generic structures with plaza pavilions, seats, planters and a column topped with a bronze figure. | Compare the 90-foot shaft and plaza layout with [SF Recreation and Parks](https://sfrecpark.org/DocumentCenter/View/20083/Union-Square-RFP-Final-2023#page=3). The terraces are simplified. |
| 08–10 · [Civic Center Plaza](../public/audit/views/civic-plaza.jpg), [City Hall](../public/audit/views/city-hall.jpg) and [Polk Street](../public/audit/views/city-hall-steps.jpg) | Replaced the flat block with wings, light courts, colonnades, steps and a ribbed dome. Added two play areas and the central walk. | Check the 307 ft 6 in overall height against the [City Hall docent guide](https://www.sf.gov/sites/default/files/2021-12/12746-DocentPresentation.pdf#page=6) and the layout against the [Helen Diller playgrounds](https://sfrecpark.org/645/Helen-Diller-Playgrounds-at-Civic-Center). |

The [browser check](../tools/check-downtown.mjs) measures the rendered heights, walks beneath the transit center on both streets and climbs City Hall’s two entrances. The two play structures and the street-level pavilions are illustrative. The game does not simulate building interiors.

### Howard Street to Broadway

Open `/audit/index.html#howard` for 13 pairs of game captures. Each pair uses the same camera before and after the changes. The [local OSM extract](../tools/open_spaces.py) supplies footprints. The [Moscone design description](https://www.som.com/projects/moscone-center-expansion/) and [SFMOMA architecture overview](https://www.sfmoma.org/about/our-expansion-2016/architecture/) inform the exterior models. Facade dimensions, colors and roof equipment are approximate.

| Stops | What to check |
| --- | --- |
| 01–04 · [Moscone West](../public/audit/views/moscone-west.jpg), [South](../public/audit/views/moscone-south.jpg) and [Howard Street](../public/audit/views/howard-bridges.jpg) | The folded West lobby wraps around Fourth. Walk under both bridges on Howard, then take the curved garden crossing from Yerba Buena Gardens to the south plaza. The enclosed east bridge and underground exhibition halls have no playable interiors. |
| 05–06 · [Children’s Creativity Museum](../public/audit/views/creativity.jpg) and [LeRoy King Carousel](../public/audit/views/carousel.jpg) | Check the circular entrance, pavilion and raised playground. The former overpass footprint no longer fills the path. |
| 07–09 · [SFMOMA](../public/audit/views/sfmoma.jpg) | Check the stepped brick galleries, tilted glass skylight, Third Street canopy and the taller rippled east wall. |
| 10–11 · [Minna Street](../public/audit/views/minna.jpg) and [Ross Alley](../public/audit/views/ross-alley.jpg) | Walk between the facades. Two former solid footprints on Minna and Emma no longer block the route. Ten narrow lanes use mapped alignments. |
| 12–13 · [Chinatown](../public/audit/views/broadway-east.jpg) and [Russian Hill](../public/audit/views/broadway-west.jpg) | The two tunnel bores terminate at their portals. Check the upper residential streets and follow the tracks over the Hyde Street bridge. The tunnel interior is closed. |

The [walking test](../tools/check-downtown.mjs) follows both levels of Howard and Hyde, verifies the clearance on Minna, Emma and Ross, and samples the rendered roof and deck heights. A player passing under Hyde must stay on Broadway. A player approaching from the north along Hyde must stay on the upper deck.

### Embarcadero Center to Winston Drive

Open `/audit/index.html#passages` for 16 paired game views. Start at `/#commercial-walk` to climb to the promenade or `/#davis-link` to walk under it. The [center maps](https://embarcaderocenter.com/maps/) and [SF Planning report](https://commissions.sfplanning.org/hpcpackets/2018-013597ENV.pdf#page=3) inform the tower arrangement. The [exterior models](../src/downtownTowers.ts) use approximate shop depths, floor heights, stair runs and facade details.

| Stops | What to compare |
| --- | --- |
| 01–05 · [Embarcadero Center](../public/audit/views/four-blocks.jpg), [Commercial](../public/audit/views/commercial-walk.jpg), [Front](../public/audit/views/front-link.jpg), [Davis](../public/audit/views/davis-link.jpg) and [Drumm](../public/audit/views/drumm-link.jpg) | Two taller towers bookend the two lower ones. Climb the west stairs, walk east above Battery, Front, Davis and Drumm and descend toward the plaza. Check that the walkway shifts sideways around Davis and that a person walking along each street stays below it. |
| 06–07 · [Portsmouth Square](../public/audit/views/portsmouth.jpg) and [Park Tower](../public/audit/views/park-tower.jpg) | Check the hotel edge on Kearny and the stepped tower above Beale. The [city’s August update](https://recpark.sf.gov/m/newsflash/Home/Detail/3025) documents removal of the pedestrian bridge. The temporary fencing is illustrative. |
| 08–10 · [Saint George](../public/audit/views/saint-george.jpg), [Decker](../public/audit/views/decker.jpg) and [Grove](../public/audit/views/grove-block.jpg) | Check the bends and building corners in both alleys. Follow Grove past the Opera House block where a former footprint blocked the street. |
| 11–12 · [Webster](../public/audit/views/webster-bridge.jpg) and [Cottage Row](../public/audit/views/cottage-row.jpg) | Walk below the enclosed Japan Center bridge and along the narrow path beside the green space. The bridge interior is closed in the game. |
| 13–14 · [Long Bridge Street](../public/audit/views/long-bridge.jpg) and [City College](../public/audit/views/campus-path.jpg) | Check the Mission Bay street alignment and the old parking lanes that crossed the Wellness Center. |
| 15–16 · [Winston west](../public/audit/views/winston.jpg) and [east](../public/audit/views/winston-east.jpg) | Walk both carriageways through the opening under Stonestown. The mall keeps its continuous roof above the divided roadway. Portal dimensions and lighting are estimates. |

The [revision list](../tools/street_revisions.py) and [street layer filter](../tools/street_layers.py) identify 994 superseded survey segments by their two endpoints. Updated routes and removals apply to the ground, overview, inset and tree clearance checks. The [street data](../tools/street_detail.py) includes 518 sections of narrow paths, stairs and cycleways drawn separately from motor traffic. Widths are estimated where missing. The near view adds treads and handrails over the sloped walking surface. The promenade has separate stair geometry and walking heights. These views represent a map snapshot and cannot establish current site access.

### Pier 70 and Crane Cove

Open `/audit/index.html#shipyard` for 14 paired game views. Both versions use the same camera directions and heights above the local terrain. The ground itself changed on the beach and through the shipyard. The [exterior models](../src/pier70.ts) use [mapped outlines](../tools/pier70.py) with estimated grades, floor heights, glazing, materials and equipment. Construction markings describe a snapshot of the source data. They cannot establish current public access.

| Stops | What to compare |
| --- | --- |
| 01–04 · [Pier 70](../public/audit/views/pier-70.jpg), [roof](../public/audit/views/loft-roof.jpg), [entrance](../public/audit/views/loft-entry.jpg) and [steel frame](../public/audit/views/frame-15.jpg) | Check the five glazed roof monitors described in [SF Planning’s architectural survey](https://sfplanning.s3.amazonaws.com/sfmea/Pier70DEIR12_Chapter4SectionDCultural.pdf#page=49). Compare the [restored loft](https://perkinswill.com/insights/pier-70-building-12-san-francisco/) and [red entrances](https://dnco.com/work/building-12-wayfinding). Walk east on 22nd under the eight bays of [Building 15](https://www.sfport.com/media/8123/download?inline=#page=84). |
| 05–08 · [21st](../public/audit/views/shops-21.jpg), [20th](../public/audit/views/iron-works.jpg), [Maryland](../public/audit/views/maryland.jpg) and [Louisiana](../public/audit/views/louisiana.jpg) | Check the west workshops, the jog in 21st, the machine shop and the two approaches to the steel frame. The old combined footprint blocked part of 22nd. Only the support columns touch the ground in the new frame. |
| 09–11 · [Crane Cove](../public/audit/views/crane-cove.jpg), [Slipway 4](../public/audit/views/keel-park.jpg) and [beach](../public/audit/views/crane-beach.jpg) | Compare [the park](https://www.sfport.com/cranecovepark) and [both crane towers](https://www.dogpatchpaddle.com/blog/pier-by-pier-the-cranes-of-crane-cove/). Follow the slipway markings, then walk east across the beach until you reach the water. The inset and terrain use the same mapped shoreline. |
| 12–14 · [Georgia Lane](../public/audit/views/station-a.jpg), [Sophie Maxwell](../public/audit/views/sophie-maxwell.jpg) and [the stack](../public/audit/views/power-stack.jpg) | Check Station A, the [eight-story housing block](https://aiacalifornia.org/2026-design-award-recipient/the-sophie-maxwell-building/) and the [power station chimney](https://perkinswill.com/project/potrero-power-station/). Six unfinished alignments have worksite markings and stay out of the street network. Look for the break in Humboldt Street on both maps. |

The [browser checks](../tools/check-downtown.mjs) walk nine routes, test the water boundary and compare roof and tower heights with the rendered geometry. The inset rounds its source coordinates separately from the ground tiles. The generator now checks every retired segment against both datasets, including the half-meter rounding difference at Humboldt and Delaware.

### Golden Gate Bridge and Fort Point

Open `/audit/index.html#gate` for eight paired views. At `/#sally-port`, walk through the gate into the parade ground. The approach on the bluff, the deck over the fort and the paths below it now have separate geometry. The old city routing lines put US 101 on the ground inside a solid survey model of the fort.

| Stops | What to compare |
| --- | --- |
| 01–02 · [Span](../public/audit/views/golden-gate.jpg) and [approach](../public/audit/views/gate-approach.jpg) | Follow both directions of US 101 from the Presidio to the six-lane deck. The [bridge model](../src/goldenGate.ts) uses the [district’s dimensions](https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/) and [suspender spacing](https://www.goldengate.org/exhibits/how-the-bridge-spans-the-golden-gate/). The supports and outer cables outline the [nets](https://www.goldengate.org/district/district-projects/suicide-deterrent-net/). |
| 03–04 · [Fort Point Arch](../public/audit/views/fort-arch.jpg) and [Fort Point](../public/audit/views/fort-point.jpg) | Check the four steel ribs spanning [97 meters](https://www.goldengate.org/exhibits/fort-point-arch/) between the south pylons. Compare their shape with the [historic resources report](https://www.goldengate.org/assets/1/6/suicide-deterrent-historic-resources-evaluation-report.pdf#page=126). Check the gap above the ramparts. |
| 05–07 · [Sally port](../public/audit/views/sally-port.jpg), [parade ground](../public/audit/views/fort-court.jpg) and [light](../public/audit/views/fort-light.jpg) | The [fort plan](../tools/fort_point.py) retains the courtyard from [relation 5504536](https://www.openstreetmap.org/relation/5504536) and cuts a passage along the axis of the approach path. Compare the [entrance](https://www.nps.gov/places/000/sally-port-fort-point-tour.htm), three tiers of arches and [light above the western stair](https://www.nps.gov/fopo/planyourvisit/brochure-audio-description.htm). The rooms and stairs are closed in the game. |
| 08 · [Marine Drive](../public/audit/views/marine-drive.jpg) | Trace the [parking loop](https://www.openstreetmap.org/way/370505358) and follow the footpath to the fort. The [browser tests](../tools/check-downtown.mjs) walk both directions through the entrance, around the loop and beneath the arch. They check the deck against the ground on both sides of the bridge approach. |

The bridge and Marin hills are scenery beyond the walking area. The [terrain bake](../tools/fort_point.py) samples the USGS one-arc-second elevation model on a 45-meter grid and softens the distant edges. The north landing, cable curves, viaduct grades, arch profile, masonry, lighting and equipment are approximate. No Marin street network or buildings are included.

### Fisherman’s Wharf, neighborhood lanes and Sunnydale

The three tours add 27 pairs of game views. Use **Show before** for the same angle in the earlier model. The [walking tests](../tools/check-downtown.mjs) cover 20 routes, the closed Hyde gate and the boundary between the deck and the water.

| Review | What to check |
| --- | --- |
| `/audit/index.html#wharf` · 8 views | Start at the [Hyde Street gate](../public/audit/views/hyde-gate.jpg). The [National Park Service](https://www.nps.gov/safr/faqs.htm) describes the closure and ship moves. Look along the slips at [Hyde Street Harbor](../public/audit/views/hyde-harbor.jpg) and walk the two sides of [Pier 47](https://www.openstreetmap.org/way/456529232). The model uses [mapped harbor basins](https://www.openstreetmap.org/relation/14551822) and separate pier decks above the water. |
| `/#pier-45` and `/#pampanito` | Follow the road through [Pier 45](https://www.openstreetmap.org/way/1255058987). Check sheds A, B and D and the open area where [Shed C once stood](https://www.sfport.com/media/10004/download#page=1). The [Port’s agenda](https://www.sfport.com/meetings/fishermans-wharf-advisory-committee-fwac-march-4-2026) covers the working pier and Al Scoma Way. Compare the [USS Pampanito](https://maritime.org/pamphome.htm) with its [mapped berth](https://www.openstreetmap.org/way/165601339). Deck heights, buildings and vessel details are approximate. The small fishing boats illustrate scale. |
| `/audit/index.html#lanes` · 14 views | Start at Edgardo Place. Check the stairs at Reno, Houston and Vista, the bends in Redfield and the drive beside the [Broderick staircase](https://www.sfstairways.com/stairways/broderick-street-between-vallejo-and-broadway/). Walk through the [Locust Street passage](https://www.openstreetmap.org/way/424694719) under the upper floor. The [street survey](https://data.sf.gov/d/3psu-pn9h) gives the ends of [unsigned Pinar Lane](https://sfgazetteer.com/unsigned-streets-of-san-francisco.html). The model estimates its alignment in the gap between the houses. |
| `/audit/index.html#village` · 5 views | Follow [West Access Road](https://www.openstreetmap.org/way/1365136405) and the realigned streets near Santos. The [city’s phasing diagrams](https://media.api.sf.gov/documents/Approved_-_Sunnydale_Phase_3_Infra_Gap_Loan_Evaluation_-_LC_4-19-2024.pdf#page=6) guide the removal of 55 survey outlines across the work areas. Check the occupied rows uphill, the lower [Hub](https://www.mercyhousing.org/2025/10/designing-with-purpose-the-hub-at-sunnydale/), [Amani and Nia](https://www.nibbi.com/market/mixed-use-multi-family/amani-and-nia/) and [290 Malosi](https://www.related.com/our-company/properties/290-malosi). The model shows [Cielo](https://www.mercyhousing.org/california/cielo/) and [Luca](https://www.mercyhousing.org/california/luca/) under construction. The block outlines and construction stages are estimates. |

The new geometry comes from the [harbor importer](../tools/wharf.py), [Sunnydale plans](../tools/sunnydale.py) and the street revisions. Construction, barriers and access can change independently of the game. Use the linked references to check discrepancies.

### Hill walks and rights of way

Open `/audit/index.html#hillwalks` for 22 pairs of game captures. Begin at `/#cooper-alley` in Chinatown, then check `/#zeno`, `/#filbert-steps`, `/#greenwich-steps`, `/#vulcan` and `/#tiled-steps`. The blue and gold bands on Moraga are a simplified interpretation of the [16th Avenue project](https://www.16thavenuetiledsteps.com/). They span 163 risers across twelve mapped flights.

The [Public Works street records](https://data.sf.gov/d/3psu-pn9h) include address lines over water, unimproved rights of way and pedestrian streets. The [generator](../tools/street_layers.py) joins the layer by CNN, the city's street segment identifier. It checks 789 blocks after explicit local edits and finds mapped routes on 302 of them. A parallel mapped way can provide the physical route. Otherwise only a pedestrian street supplies a fallback walk. Unmatched rights of way stay unpaved in the model. In particular, [Golding Lane](https://sfgazetteer.com/unsigned-streets-of-san-francisco.html) has barriers on both blocks. The map makes no claim of public access through private alleys.

The [individual alignments](../tools/hillside_routes.py) keep [Filbert](https://www.openstreetmap.org/way/231596854) and [Greenwich](https://www.openstreetmap.org/way/48162926) connected across turns outside the straight survey corridors. Leveling the cross slope on the 5 m terrain grid lets the player climb those stairs. The ground carries the walking collisions. The individual treads and rails are visual details. The [Filbert](https://www.sfstairways.com/stairways/filbert-street-sansome-street-to-montgomery-street/), [Greenwich](https://www.sfstairways.com/stairways/greenwich-street-sansome-street-to-montgomery-street/), [Vulcan](https://www.sfstairways.com/stairways/vulcan-stairway/) and Moraga planting beds are estimates clipped around walls and paths. The [browser test](../tools/check-downtown.mjs) walks 21 additional routes, including both ends of Filbert, the lower Greenwich turn and the full tiled stairway.

### Street overlaps

Open `/audit/index.html#roads` for the current result. When there are flags, filter by neighborhood or inspect the longest overlaps first. Each diagram shows one survey footprint, the street width, a dashed centerline and the area shared by both shapes in orange. Use **Open in game** to check the elevation and **Reference** to inspect the site in OpenStreetMap. The notes and export controls work here too.

The [street screen](../tools/road_audit.py) compares 16,219 distinct street and path centerlines with 175,453 ground-level building footprints across 2,197 tiles. The test uses the walls beside Winston Drive and Ils Lane at pedestrian height. It includes the fort walls, nine footprints around Pier 70 and the power station, four at the Wharf, six in Sunnydale, four at EVE and Hunters View, the bridge patrol building and eight toll booths. It skips superseded survey features, other custom landmarks, elevated freeway decks and the dedicated skyline. Each line with at least four meters of centerline inside a footprint contributes a flag. The board groups flags for the same building and street. A short corner, an overhang, an indoor passage or a difference in elevation still needs human review. The screen cannot verify a route against current construction or detect every blocked sidewalk.

| Screen | Initial | After Howard and Broadway | After Embarcadero Center and passages | After Pier 70 | After Fort Point | After the Wharf, lanes and Sunnydale | After hill walks | After the parkway and neighborhood streets |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Segment and building pairs | 296 | 238 | 111 | 103 | 101 | 62 | 15 | 0 |
| Grouped street and building locations | 282 | 233 | 109 | 101 | 99 | 61 | 14 | 0 |

The Howard and Broadway pass cleared 49 flags, 31 from the two buried Broadway carriageways. The next comparison cleared 124 more locations across 29 neighborhoods and added no new locations. The total length of grouped overlaps fell from 3,682 to 1,615 meters in that second pass. Pier 70 cleared another eight locations with no new flags and brought the total length down to 1,292 meters. Taking the two elevated US 101 lines off the ground at Fort Point reduced the total to 1,221 meters. The Wharf, lanes and Sunnydale pass cleared 38 more locations across 11 neighborhoods and added no new flags. The street classification and hill walks pass cleared another 47 locations in 17 neighborhoods with no new flags. The total overlap fell from 665 to 161 meters. The parkway and neighborhood changes addressed the last 14 locations across five neighborhoods. No remaining overlap reached the four-meter threshold. Buildings replaced by custom models need separate checks such as the [walks above and below the promenade](../tools/check-downtown.mjs).

### Crosstown from Stockton to Golden Gate Park

Open `/audit/index.html#crosstown` for eleven pairs of game views. The [walking checks](../tools/check-downtown.mjs) cover the cathedral stairs, the routes through Peace Plaza and the central aisle to the bandshell.

| Stops | What to compare |
| --- | --- |
| 01–02 · [Stockton and O’Farrell](../public/audit/views/stockton-crossing.jpg) and [Hyde and Lombard](../public/audit/views/hyde-lombard.jpg) | At the scramble crossing, the four diagonal paths meet in the center. At Hyde, watch the ends of the stripes at the southern corners. The stripes now stop before they overlap. |
| 03–04 · [St. Mary’s Cathedral](../public/audit/views/cathedral.jpg) and [Geary terrace](../public/audit/views/geary-plaza.jpg) | Look for the four curved roof sections, corner glazing and gold cross above the steps. The [cathedral’s guide](https://smcsf.org/a-sacred-space) gives a 255-foot square base, a 200-foot roof height and a 55-foot cross. The annex and entrance doors are approximate. |
| 05–06 · [Peace Plaza](../public/audit/views/peace-plaza.jpg) and [Peace Pagoda](../public/audit/views/peace-pagoda.jpg) | Walk from Post between the malls. The 100-foot pagoda has twelve supports, five copper roofs and nine rings based on the [historic review](https://commissions.sfplanning.org/hpcpackets/2019-000895ENV%20Peace%20Plaza%20HPC%20Package%204.17.19.pdf#page=36). The scene assumes a completed plaza. Seating and planting are illustrative during the [renovation](https://www.sfrecpark.org/m/newsflash/Home/Detail/3101). |
| 07 · [Music Concourse](../public/audit/views/music-concourse.jpg) | Follow the three fountain basins between the museums. The [formal grove](https://www.tclf.org/landscapes/music-concourse) combines 66 mapped trees and 137 inferred positions before street clearance checks. The underground garage no longer covers the pedestrian approaches. |
| 08–09 · [de Young](../public/audit/views/de-young.jpg) and [Hamon Tower](../public/audit/views/hamon-tower.jpg) | Check the four roof openings against the [footprint](https://www.openstreetmap.org/relation/1652482) and the [copper skin and twist](https://www.herzogdemeuron.com/projects/173-de-young-museum/). The model uses [Fong & Chan’s 144-foot height](https://www.fca-arch.com/cultural/de-young-museum) for the tower. |
| 10–11 · [Academy of Sciences](../public/audit/views/living-roof.jpg) and [bandshell](../public/audit/views/bandshell.jpg) | The seven mounds, skylights and [solar canopy](https://www.calacademy.org/efficient-building-design/) approximate the [living roof](https://www.calacademy.org/exhibits/living-roof). Walk the open aisle to the [bandshell](https://www.sfrecpark.org/1570/Golden-Gate-Bandshell-Concerts) and look back between the columns toward the fountains. |

The [crossing importer](../tools/crossings.py) found 434 pairs of touching or overlapping paint strips among 11,748 mapped routes. It shortened the paint along 753 routes while retaining at least two meters of stripes on each. The [citywide test](../tools/street-detail.test.mjs) checks the rendered strips for overlap and alignment with each original route. It cannot establish whether each crossing is still present on the street.

### Saints Peter and Paul from Washington Square

Open `/#saints-peter-paul` or press **G** and choose **Saints Peter and Paul Church**. You start in Washington Square at (77, −1000), facing north across Filbert Street. For the long view, fly to about (447, 269, 13), roof height at 555 California, and look north. The two spires should stand clear of North Beach with the red rectory roof to their left.

| View | What to compare | Source |
| --- | --- | --- |
| From the square | Two towers 20.7 m apart with gold crosses 58 m (191 ft) above the Filbert sidewalk. A front 30.4 m (100 ft) wide and a body 49 m (160 ft) long. A 4.3 m (14 ft) rose window. | [Parish history](https://salesiansspp.org/our-history) for the 191-foot spires, 100 by 160 foot plan, 14-foot window and 1913–1924 construction. [John King](https://preview-prod.w.sfchronicle.com/bayarea/article/this-church-satisfies-the-architectural-soul-5468663.php) for Charles Fantoni and the style. |
| Front | A recessed central arch with the steps inside it and a gabled door at sidewalk level in each tower bay. Four piers on corbels. The opening of Dante’s Paradiso in five panels between them, with PER L’UNIVERSO on the central lintel. A frieze, a gallery of 5, 12 and 5 arches, and a false gable with its own cross between the towers. | [Wikipedia](https://en.wikipedia.org/wiki/Saints_Peter_and_Paul_Church,_San_Francisco) for the south front and inscription. Wikimedia Commons photographs for the composition, viewed only. |
| Towers | Square base with a gable on each face, four corner pinnacles, an open belfry with a traceried arch per side, four more pinnacles, a round drum, an open lantern of eight columns and an eight-sided spire. The clock is on the south and west faces of the west tower. | USGS 2023 lidar for the tower axes at (66.5, −1041.3) and (87.2, −1041.4), each stage height and the cross tips at 82.85. [OpenStreetMap](https://www.openstreetmap.org/node/9491486966) for the clock on the left tower and the [church outline](https://www.openstreetmap.org/way/29902626). |
| From above | Flat roofs at 45.5 with a raised nave roof at 47.3 and a roof block at 50.5. No curved apse: the north wall is flat, with a shallow strip behind it. A rectory with a hipped tile roof at the Filbert corner, a low west aisle, a sunken court and a northwest wing. | USGS 2023 lidar and [DataSF record 0001265](https://data.sf.gov/d/ynuv-fyni). [OpenStreetMap](https://www.openstreetmap.org/way/262120228) for the rectory outline. |

The [model](../src/saintsPeterPaul.ts) replaces footprint 0001265, which covered the church, rectory and wing as one 22.6 m box. The footprint stays in the baked tile and the overview file. It is left out when the tile is read, and its overview box is hidden. The [church test](../tools/saints-peter-paul.test.mjs) checks the plan against the footprint, the published dimensions, the collision outlines, the single hidden overview box and the shortcut.

Heights above the pier cornices come from lidar. Heights of the doors, inscription, frieze and gallery are scaled from photographs between the sidewalk and the lidar cornice, so expect errors of about half a meter. The carved tympanum, medallions and winged figures on the piers are stand-ins, and the order of the four Evangelists’ symbols is not confirmed. Clock faces on the north and east sides of the west tower are not confirmed and are left off. The interior is not modeled and the front steps are not walkable: the walker stops at the front wall. The rectory, aisle and wing are plain blocks with estimated window positions. No photograph is copied into the game. All ornament is drawn in code.

### 750 Kearny tower and rooftop pool

Fly to about (485, 256, 63), roof height at 555 California, and look north and 23 degrees down. This is the view over Harry’s shoulder in *Dirty Harry* (1971), when the hotel was a Holiday Inn. For a closer look at the roof, fly to about (481, 147, −236) and look north and down.

| View | What to compare | Source |
| --- | --- | --- |
| Tower | Six room bays of 7.47 m between two plain end blocks. Window walls 55 m long and 19 m apart, from (460.4, −282.4) to (515.4, −263.4). Gravel roof at 95.3, which is 83 m above Kearny Street. A parapet screen to 97.5 stands 1 m clear of each long wall on seven piers. | USGS 2023 lidar first returns. [DataSF record 0000664](https://data.sf.gov/d/ynuv-fyni) for the west wall and the east core face. |
| End blocks | A core at each end rises to 104.8. It stands 3.4 m proud on the west and 2.1 m on the east, with a pale cap that slopes outward. A fin on each side of the core slopes from 100.65 down to 98.7. The sign stands 1.3 m off the west core. | USGS 2023 lidar. Film frame at 4:37 for the pale caps. |
| Top floors | 22 room floors of 2.8 m above the podium. Then a glazed floor 3.6 m tall and a top floor in the shade of the screen. | Film frame at 4:37, scaled between the podium and the lidar roof. |
| Pool | Water 12.2 by 6.1 m (40 by 20 ft) at 97.5, from (474.4, −276.0) to (486.6, −269.9). It sits 20 cm below a turf deck at 97.7. The deck is a box 16.1 by 12.1 m, 2.4 m above the gravel, with battered sides and a ribbed skirt on the south. A black slat screen on the north, a solid panel under the south rail, and a stair down to a boardwalk by the west core. One ventilator west of the deck and six east of it. | Film frames from 1:01 to 1:22 for the layout, colors and furniture. USGS 2023 lidar for the box, the deck level and a basin of 11.8 by 5.7 m that is still there. |

The [model](../src/downtownTowers.ts) used to be a 60 by 33 m box with its roof at 119 and a 4 m block where the pool is. Lidar puts the roof 24 m lower and the tower 14 m shallower, and the film agrees. The sign moved down with the roof, from 112 to about 100. The [hotel test](../tools/kearny-hotel.test.mjs) checks the plan against the footprint, the roof levels, the pool size and position, the collision outlines and the triangle count. The [downtown check](../tools/check-downtown.mjs) now expects water at 97.5 in the middle of the pool. It used to expect a roof above 110.

The pool is drawn as filmed in 1971. [Wikipedia](https://en.wikipedia.org/wiki/Hilton_San_Francisco_Financial_District) records that it closed after the 2005–2006 remodel that turned the Holiday Inn into a Hilton. The 2023 lidar still shows the raised deck and an empty basin 1.0 to 1.6 m deep. It also shows equipment on the gravel east of the deck, which the model leaves out. No recent photograph of the roof was found.

The film and the lidar agree on the pool to about 0.3 m east to west. North to south the film suggests a pool up to 0.6 m longer than the basin, so expect that much error. Furniture, planters and rail heights are scaled from the film and are approximate. The published height of 364 ft (111 m) does not match the lidar, which puts the cores 92.5 m above Kearny Street. The podium stays at 25, though lidar shows most of its roofs between 17 and 20. The window pattern is a repeating texture, and the balconies are drawn flat.

### Citywide parks and fields

Open `/audit/index.html#surfaces` to revisit the 38 parks and 95 playing fields that fell below 25% overlap after the island and waterfront work. The [importer](../tools/open_spaces.py) adds 913 outdoor playing surfaces, 4,412 path segments and 656 stair segments from the local OpenStreetMap extract. A closed path only fills its interior if it is also tagged as an area. The importer excludes indoor and elevated courts and rejects pitches with substantial building overlap. The field markings are estimates. A shared field may have several uses, and some outfield boundaries provide too little evidence to infer home plate.

The [screen](../tools/audit_city.py) found matching surfaces on at least 25% of each of the **133** previously flagged footprints. No eligible water feature fell below threshold. Smaller or unmapped bodies of water may still be missing. Surface overlap alone cannot verify sightlines, access, field orientation, obstructions or the current state of a site.

The current 458 captures represent 453 locations across 41 neighborhoods after merging five duplicate samples. Of these locations, 386 have before and after views. Both the old and new review links resolve to the same card at the merged locations.

### Shoreline parks and Presidio Parkway

The [vegetation importer](../tools/park_cover.py) uses [ESA WorldCover 2021](https://doi.org/10.5281/zenodo.7254221) in the gaps between mapped features. It smooths the ten-meter classifications and clips them to park boundaries, the terrain shoreline and the edges of mapped features. The game places illustrative trees in woodland and checks the trunks against buildings, roads and paths. Dates and locations of individual trees are unknown.

| Park | Earlier coverage | Current coverage | What to check |
| --- | ---: | ---: | --- |
| [Candlestick Point](../public/audit/views/way-40060675.jpg) | 12% | 75% | Grass and woodland along the shore, five mapped parking polygons and the trails to Yosemite Slough. Parking stays outside the vegetation score. Check [State Parks updates](https://www.parks.ca.gov/?page_id=519) for construction and changes to access. |
| [Fort Mason](../public/audit/views/way-82207054.jpg) | 30% | 53% | Tree belts between the Great Meadow, buildings and waterfront. |
| [Presidio](../public/audit/views/relation-8346137.jpg) | 31% | 67% | Woodland and open stretches of the parkway between the two tunnel pairs. |

The earlier percentages include the first import of paths and park surfaces. The review board compares today's surfaces to the original game captures, before either import.

At [Tunnel Tops](../public/audit/views/7-landmark.jpg), the visitor paths cross the park above the two Main Post bores. Halleck Street reaches Mason Street. The model retires a building footprint that blocked several paths near the visitor center. Compare with the [Presidio visitor guide](https://wp.presidio.gov/wp-content/uploads/2023/08/presidio-tunnel-tops-discovery-guide.pdf#page=2). The [browser check](../tools/check-audit.mjs) walks across both carriageways on the upper level.

### Golden Gate Bridge to Park Presidio and the Marina

Open the stops below with the local game running on port 5175. The [road generator](../tools/presidio_roads.py) follows the two directions of US 101 and Highway 1 separately. The centerlines and lane counts come from the local [OpenStreetMap](https://www.openstreetmap.org/copyright) extract. Elevation controls use ground and bridge deck returns from the [2023 San Francisco lidar survey](https://www.fisheries.noaa.gov/inport/item/73386/full-list). The game interpolates roadway heights between controls and through the hills. The supports, parapets, signs, lighting and portal dimensions are approximations.

| Stop | What to look for |
| --- | --- |
| [19th Avenue exit](http://127.0.0.1:5175/#nineteenth-exit) | Follow the right fork from the toll plaza onto southbound Highway 1. Stay left for the Marina on US 101. |
| [Interchange](http://127.0.0.1:5175/#presidio-interchange) and [viaduct](http://127.0.0.1:5175/#presidio-viaduct) | Both directions of the [Presidio Viaduct](https://www.fhwa.dot.gov/ipd/project_profiles/ca_presidio.aspx) have separate decks. The 19th Avenue loop passes underneath. Northbound Highway 1 has a separate exit toward the Marina. |
| [MacArthur north entrance](http://127.0.0.1:5175/#macarthur-north) and [south entrance](http://127.0.0.1:5175/#macarthur-south) | Four lanes share a single arched passage about 396 m long. The park continues overhead. See the [California Transportation Commission project report](https://catc.ca.gov/-/media/ctc-media/documents/programs/baseline-agreements/2025-10/04-2y780-baseline-agreement-new.pdf#page=56). |
| [Battery Tunnel](http://127.0.0.1:5175/#battery-tunnel) and [Main Post Tunnel](http://127.0.0.1:5175/#main-post-tunnel) | US 101 emerges between the two tunnel pairs. The exit toward Girard splits inside the southbound Main Post bore. |

At all six forks the ramp follows the main road's grade until the pavement separates. The [street tests](../tools/street-detail.test.mjs) check each shared sample, lane markings, crossings and grades. The [browser tests](../tools/check-presidio.mjs) check the outside barrier at three places on each join, walk through MacArthur in both directions and check the center and both outer lanes of the US 101 bores and exit. They also compare the viaduct mesh with the valley floor.

The [28 and 91 alignments](../src/traffic/presidio.ts) use the same roadway elevations for scheduled trips and matched 511 reports. The 28 serves the bridge lot and returns through the toll plaza underpass. The 91 takes the loop or the Marina exit. The [transit tests](../tools/traffic.test.mjs) check both bearings where the 28 crosses itself and verify that the bus still reaches each stop within two metres of its previous timetable position. A report without a matching trip can still lack a reliable road level.

### Golden Gate toll plaza and Girard Road

Open `/audit/index.html#parkway` for seven pairs of game views. Start in the [toll lanes](../public/audit/views/toll-lanes.jpg), then check the [lower crossing](../public/audit/views/toll-tunnel.jpg). The [Bridge District’s gantry project](https://www.goldengate.org/district/district-projects/toll-gantry/) and its [historic resources report](https://www.goldengate.org/assets/1/6/suicide-deterrent-historic-resources-evaluation-report.pdf#page=101) informed the canopy and booth design. The [patrol building](https://www.openstreetmap.org/way/112072211) and eight booths have their own footprints. The [walkway](https://www.openstreetmap.org/way/1525327158) passes beneath the building and toll lanes. The movement check follows the lower passage from both ends and tests the roadway above it.

On the [Presidio Parkway](https://presidio.gov/explore/blog/presidio-parkway-a-century-of-transformation), trace [Girard Road](https://www.openstreetmap.org/way/546027238) at ground level, then compare [the elevated roadway](https://www.openstreetmap.org/way/349663309) and its ramps. The [deck generator](../tools/parkway.py) estimates grades between terrain samples. Pier spacing, tunnel heights and ramp profiles still need survey verification.

### Neighborhood streets and building heights

Open `/audit/index.html#blocks` for eleven pairs. The [street changes](../tools/neighborhoods.py) use street alignments, dated building returns and project records. They cover all of the following sites.

| Location | Change to inspect |
| --- | --- |
| Yerba Buena Island | The old tank no longer covers [Macalla Road](https://www.openstreetmap.org/way/1171010014). [Healy Avenue](https://www.openstreetmap.org/way/662177832) retains private access. Bridge columns clear the bend and nearby paths. |
| Potrero Hill | Two five-story wings surround a garden inside the [EVE block](https://www.openstreetmap.org/way/1569608993), beside the [Arkansas service drive](https://www.openstreetmap.org/way/1435843069). The [builder](https://www.cahill-sf.com/projectexhibits/eve-community-village-potrero-block-b) and [architect](https://hkit.com/portfolio/potrero-terrace-block-b/) describe the development. The court dimensions and wing setbacks are estimates. |
| Hunters View | Replacement blocks flank [Memory Lane](https://www.openstreetmap.org/way/1292771817). Check them against the [Housing Authority’s Phase III record](https://sfha.org/files/documents/Attachment%20I_SFHA%202026%20Annual%20Plan%20clean%207.16.26.pdf#page=30) as construction progresses. |
| Pier 96 | Amador follows the [private pier approach](https://www.openstreetmap.org/way/1351426232) past the existing gatehouse. |
| Inner Sunset and Potrero Hill | Two survey features on [Medical Center Way](https://www.openstreetmap.org/way/23798318) and [Connecticut Street](https://www.openstreetmap.org/way/29482568) had median heights of 0.61 and 0.10 meters respectively. Both were omitted from the through lanes. |
| Bayview | At [Kirkwood and Rankin](https://www.openstreetmap.org/way/8921306), both street sources put the through lane across the old survey box `0158481`. The model keeps the street clear. The presence and position of any small structure still need a field check. |

The [height filter](../tools/neighborhoods.py) initially replaced the default nine-meter height for 1,518 features in both the street view and the overview. After the Santiago survey, 1,517 used that filter. The [denser lidar check](city-survey.md#small-structures-with-long-shadows) adds another 89, bringing the filtered layer to 1,606. Separate measured outlines and heights take precedence at 0173389 (2.44 m, formerly 45 cm) and 0176169 (2 m, formerly 9 m). The original 673 have a measured median and peak at or below 2 m. Another 802 small structures have a median up to 2 m and a peak above 2 m through 2.6 m. These require a valid footprint no larger than 30 m² and at least eight independent USGS lidar samples with a median from 0 to 3 m above the base and a 10th to 90th percentile spread no greater than 3 m. An additional 42 tiny structures have a measured median of at most 2 m but a peak above 2.6 m through 3.5 m. They must also have an area at most 10 m² and at least 20 lidar points with a spread of at most 1.8 m. Their two median height estimates must agree within 1.25 m. One further structure on Vicente (0176132) has only 15 points in the general sample. A separate full-density scan yielded 225 last returns 22 cm inside its outline with a median of 1.67 m above the base, supporting its recorded height of 1.70 m. The game uses the DataSF median height. A low median alone could reflect a courtyard.

### Ongoing comparisons

Check recent construction at Pier 70, Candlestick Point, Hunters View and Potrero Hill against updated records. Revisit the Kirkwood corner, the bridge grades and the smaller pedestrian passages. Record the source and view direction in the review notes. The road screen does not catch every sidewalk obstruction or establish current access rights.

### Repeating the pass

Use the [local landscape and street data setup](../README.md#western-and-southern-landmarks) first. The screen needs the cached OSM extract. The capture scripts use Chrome and the local game. The first two commands replace the coverage report and current views. Preserve any desired before views separately in `public/audit/previous/`.

```sh
npm run audit:city
npm run review:city
npm run review:landmarks
ALL_NEIGHBORHOODS=1 npm test
npm run build
```

For a partial recapture use `npm run review:city -- twin-peaks embarcadero 7-open`. The [neighborhood walk test](../tools/check-city.mjs) checks landing height and movement at a stop in every neighborhood when the environment flag is set.

## Imagery boundaries

Keep Google imagery out of the capture and modeling pipeline. No automated Google Maps tour, bulk download, tracing, texture transfer or machine comparison of Street View imagery is part of this workflow. Google sets [Maps terms](https://www.google.com/help/terms_maps/) and [product-specific guidelines](https://www.google.com/permissions/geoguidelines/). The [U.S. Copyright Office](https://www.copyright.gov/fair-use/) explains why fair use depends on the specific use. Use original or suitably licensed photos for texture work and retain the source, author and license in the [facade catalog](facades.md).
