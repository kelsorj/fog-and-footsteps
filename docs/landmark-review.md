# Reviewing San Francisco landmarks

Open `/audit/index.html` on the local game server. Select a neighborhood or marker and use **Open in game** to inspect a site. Compare the game with the **Reference** link. Mark the assessment and add a note describing where the difference appears. To flag another spot, press **I** while walking or flying. This saves the walking position or aerial focus, rounded to a meter, without saving camera orientation. Use **Export notes** to share `sf-map-notes.json` in chat. Notes are local to the browser and server address.

Start at `/audit/index.html#west` for the [westbound review](#treasure-island-to-the-southern-city-line). For [Lincoln Park](lincoln-park.jpg), compare the museum and its approach together. Use the Legion courtyard, fountain and VA campus as three anchors. Match the compass direction and the part of the scene in frame before judging scale. A view centered on Fort Miley can put the museum outside the frame.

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

The comparison uses the local OpenStreetMap extract. It flags less than 25% matching surface coverage for named parks, outdoor pitches and outdoor baseball sports centers of at least 2,000 m² and selected lake, pond and reservoir polygons of at least 400 m². This checks layer agreement. Data shared by both layers can hide errors, and custom meshes can trigger false positives. For instance, the Salesforce Park capture shows a rooftop park despite low coverage in the ground layer. Never approve or fill an area solely from the overlap score.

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

The [planting pass](../tools/planting.py) keeps the raw survey in the tiles. Its 138,640 records represent 131,446 distinct positions. Of those, 104,159 stayed in place, 16,721 moved up to four meters toward the sidewalk on the same side, and 10,566 had no suitable short move. Another 28 park trees were omitted. The [citywide test](../tools/planting.test.mjs) measures trunk clearance against the rendered street lines, west approach footprints and markings. It covers the streamed street, park and island layers. Canopies may overhang roads. The game also skips trees near surface tracks when loading a tile.

Nob Hill uses its own curb polygons. The [district test](../tools/test_planting.py) checks all 310 trunks against the asphalt mesh, including neighboring blocks. Run `.venv/bin/python -m unittest discover -s tools -p 'test_planting.py'` after rebuilding the district. The groves at Coit Tower and the Palace of Fine Arts use separate, hand-placed trees.

The screen now has **133 leads** across 2,179 tiles. Eight former island leads now have surface coverage. Adding outdoor baseball sports centers and recognizing explicit outdoor tags surfaced three other candidates in the Presidio and Bayview. The waterfront pass cleared six green-space leads and one playing-field lead. There are 38 green-space and 95 playing-field leads left. No eligible water feature fell under the threshold. Smaller or unmapped water features can still be missing. The 319 current captures represent 314 distinct locations after matching five duplicate samples.

### Next locations to compare

Continue the street-level pass along Mission from 1st through the Transbay blocks and SoMa. Check for elevated roads drawn on the ground and outdated building footprints before moving on to Civic Center.

Start with [City Hall](../public/audit/views/26-landmark.jpg) where the dome is missing. Check the profiles of [St. Mary’s Cathedral](../public/audit/views/0-landmark.jpg), [Peace Plaza](../public/audit/views/28-open.jpg) and [the de Young](../public/audit/views/32-landmark.jpg). Inspect paths and vegetation at [Presidio Tunnel Tops](../public/audit/views/7-landmark.jpg). For crossings, inspect [Lombard and Hyde](../public/audit/views/23-junction.jpg) from both approaches before adjusting the stripes.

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
