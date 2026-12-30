# Block completion

[Open the tracker](http://127.0.0.1:5175/blocks.html) and search by street, building ID, park or Census block. Each building row opens the matching [street survey](city-survey.md). The filters select blocks with at least one match. The right panel always shows the whole block so the outstanding work stays visible.

The [perimeter queue](http://127.0.0.1:5175/blocks.html?queue=perimeter) lists open blocks with every recorded building checked. The [short building queue](http://127.0.0.1:5175/blocks.html?queue=near) lists blocks in progress with one or two buildings left. Both exclude signed blocks and blocks without any building passes.

## What counts

1. Inspect a dated, identifiable street photograph next to the same view in the game. Compare use, height and roof, doors and ground floor, windows and finishes, and sidewalk access. Fix mismatches and repeat the comparison. Record the source, original and current captures and all five observations in the street log. Count each building once. Street leads, overhead imagery, geometry tests and automatic appearance changes cannot grant a pass.
2. Follow the block perimeter and check all other visible frontages, corners, public spaces and paths. Log gaps and occlusions. A missing structure needs a separate record even if it has no footprint. A facility such as Goldman needs its playing surfaces, equipment, access and surroundings checked separately from its building.
3. Only close a block after every building passes and the remaining walk has documented evidence. In [block sign-offs](block-signoffs.json), key the review by Census GEOID with the exact building list in `ids`, date in `inspected`, separate `frontages` and `publicSites` notes and an HTTPS `evidence` link. A changed list or lost building pass reopens the block. Withdraw a sign-off if any new difference is found.

Record unfinished perimeter checks and known gaps in [open reviews](block-reviews.json). An open review overrides any sign-off. When closing a block, also record evidence for each intersecting park in the sign-off’s `parks` field, keyed by the property name. A building-free block still requires a perimeter and public-space review. A park record can close only after all its intersecting blocks are signed off. A technical test, a coordinate or a photograph that shows a different level of a street cannot close a block.

## Inventory and exceptions

The tracker counts **6,057 distinct blocks**. It starts with 5,620 blocks containing game buildings and adds 437 SF land blocks with no game footprint. The [2020 Census block layer](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2020/MapServer/10) defines reproducible areas. A Census block may include several street segments.

- All 5,953 San Francisco blocks with recorded land are included. Four are beyond the game terrain and stay open.
- Seven additional SF blocks have no recorded land area but contain 24 game footprints. Keep those discrepancies visible for a shoreline check.
- The playable southern margin adds 97 San Mateo County blocks with 3,218 buildings. They are included in the game total and labeled separately.
- Of 255 [DataSF Recreation and Parks Properties](https://data.sf.gov/Culture-and-Recreation/Recreation-and-Parks-Properties/gtr9-ntp6), 253 intersect SF land blocks. Camp Mather and Sharp Park are outside those blocks. The 253 records intersect 442 blocks, including 80 with no game building. A record can be a section of a park containing several facilities. This inventory does not enumerate every public space or missing structure.
- The property overlay retains small boundary overlaps so reviewers can resolve them against imagery. A visit link goes to a point inside the overlap rounded to the game grid. Check the entrance separately.

Run `python tools/audit_blocks.py` when footprints change and `python tools/audit_sites.py` for land and park boundaries. The building join uses an interior point of each original ring. Missing or ambiguous assignments stay visible. The tracker reads the same street log as the survey and is separate from the 3D rendering path.

## Intersections

Search for a city node such as `25835000` at [14th and Guerrero](http://127.0.0.1:5175/blocks.html#060750202022000), or filter by **Curb mismatch**. The [existing comparison](city-survey.md#citywide-intersection-audit) includes 9,727 nodes. Its 21 m samples touch more than one block. The tracker counts each node once citywide and lists it under every SF land block in range. It keeps the 70 outside that search in the counting details. Rebuild `tools/audit_sites.py` after updating the [curb table](intersection-audit.csv).

For each linked node, record the result of the visual corner and crossing review in the block sign-off’s `intersections` field keyed by node ID. Resolve disagreements before sign-off. A measured curb match can coexist with a blocked sidewalk. The tracker requires checks at matching nodes too.

## Change log

| Work | Five-check total | Newly passed | Remaining issues |
|---|---:|---:|---|
| Starting point at a32969d37 | 1,086 | — | 175,261 outstanding |
| Pacific-Union Club, 5a618687d | 1,087 | 1 | Carving and planting simplified |
| Nob Hill retail correction, 97f63cd39 | 1,087 | 0 | District-wide change needs individual comparisons |
| Mason row, 195315a0d | 1,095 | 8 | Side entrance hidden by a gate |
| Garage and Sacramento, f99dea71a | 1,099 | 4 | Terrace and Mason return still lack clear entrances |
| [Goldman Tennis Center](http://127.0.0.1:5175/blocks.html#060759803001033) | 1,100 | 1 | Clubhouse entrance checked. Site still open |
| [Cushman sidewalk](http://127.0.0.1:5175/blocks.html#060750112002002) | 1,100 | 0 | Same building. West perimeter still open |
| [Pine from Taylor to Vine](http://127.0.0.1:5175/blocks.html#060750119021003) | 1,107 | 7 | 16 of 23 buildings on this block passed. Other frontages and intersections remain open. |
| Taylor uphill of Pine | 1,109 | 2 | 18 of 23 buildings passed. California and the gated lane remain open. |
| California near Mason | 1,111 | 2 | 20 of 23 buildings passed. Rechecking the garage adds no new credit. |
| Apartments west of Crocker Garage | 1,112 | 1 | 21 of 23 passed. The large Taylor corner and gated Mason house remain open. |
| Huntington Hotel and Nob Hill Place | 1,113 | 1 | 22 of 23 passed. The side entrance behind the gate is still obscured. |
| Pine west of Taylor | 1,115 | 2 | Walked Pine past the cleaners and glass bays both ways and approached both entrances. |
| Nob Hill Inn | 1,117 | 2 | Reached the inn gate, checked the west wing planting and walked both sides of the Pine and Taylor corner. |
| Pine residences | 1,122 | 5 | Walked past five more homes in both directions, reached each approach and checked both stairs and the driveway gate. |
| Pine and Jones | 1,124 | 2 | Reached the two residential entries by Jones and passed the corner on foot. |
| California between Jones and Taylor | 1,126 | 2 | Reached all five Masonic entrance bays and walked through the Gramercy gates. All 13 building checks passed. |
| California and Taylor crossings | 1,126 | 0 | Four nodes reviewed. Signals, ramps and the paving seam remain open. |
| Grace Cathedral | 1,128 | 2 | Reached the cathedral doors from Taylor and California and the chapel from Jones. Walked both ways through 1231 Sacramento and along the Taylor facade. |
| Huntington Park | 1,128 | 0 | Walked both ways on each side of the handrails at all three stairs and along the three adjoining sidewalks. The service door remains unverified. |
| Mason and Malvina | 1,129 | 1 | Reached 1040 from two positions, walked the Mason sidewalk both ways and followed Malvina west. |
| Taylor north of Sacramento | 1,132 | 3 | Walked past the four homes in both directions, reached the blue and rose entrances and climbed the recessed stairs at the gray house. |
| Taylor stairways | 1,135 | 3 | Walked to the paired doors and climbed the longer stair beside the garage. Walked under the canopy at 1190 and approached all three arches next door. |
| Fairmont Hotel | 1,138 | 3 | Walked under the canopy, approached both garage openings and checked the Sacramento shutter, Powell wall, gardens and flanking sidewalks. |
| Taylor north of Sacramento | 1,139 | 1 | Climbed to the 1170 gate and walked the full carriage loop behind the tower in each direction. |
| Clay above Mason | 1,142 | 3 | Walked in both directions past the gates and garages, reached the two service doors and climbed the narrow stair on the right. |
| Sacramento near Powell | 1,147 | 5 | Entered the Brocklebank drive and climbed three recessed stairs. Walked both sidewalks and approached both Powell shutters and the neighboring doors. |
| Oxford near Wayland | 1,156 | 9 | Tested 22 approaches and returns to individual entrances and garages. Checked the Wayland side of the corner house. |
| Yosemite Marsh | 1,156 | 0 | Approached both modeled doors and checked the footprint from Oxford and the park path. |
| Mason at Dawson | 1,159 | 3 | Climbed two Mason stairs and went through the Clay arch. Checked both sidewalks, the basement doors, garage and corner. |
| Clay at Taylor | 1,162 | 3 | Walked the Taylor and Clay sidewalks in both directions, checked the shops, entered both porches and approached the gates and blue garage. |
| Oxford, Bacon, Cambridge and Wayland | 1,180 | 18 | Approached 29 entrances and 29 garages, including 13 raised landings. Returned at least 5.15 m from each one. |
| Clay from Wetmore to Powell | 1,190 | 10 | Walked along Clay in both directions, reached the three recessed landings and tested the garages and shop doors. |
| Clay storefront and Sproule infill | 1,191 | 1 | Walked Clay and Sproule in both directions, entered the studio recess, climbed the Mason stair and checked the Sproule garage approaches. |
| Bacon Street rear lots | 1,191 | 0 | Checked five rear roofs and the Bacon Street fence against the visible boundary. |
| Bernal Heights Boulevard and Powhattan Avenue | 1,199 | 8 | Tested ten entrance and fifteen garage approaches and returned at least 5.15 m from each. |
| Taylor and Washington | 1,206 | 7 | Walked both sidewalks in both directions, climbed the entrance stairs and entered the motor court to check its rear door and garage. |
| Clay between Mason and Wetmore | 1,215 | 9 | Walked Clay both ways and downhill on Mason, climbed the arched stair and entered the Mason recess. |
| Clay between Wetmore and Codman | 1,220 | 5 | Approached the ground floors from Clay and climbed the Wetmore stair to its upper door. |
| Clay and Powell north corner | 1,223 | 3 | Checked the storefront and separate doors from Clay, climbed the inset stair and approached the garages along Powell. |
| Clay and Taylor north corner | 1,225 | 2 | Walked the two sidewalks each way and tested 30 approach and return routes, including the six Taylor garages and three passages. |
| Alemany Farmers’ Market | 1,225 | 0 | Compared 54 of 86 covered counter fronts and checked all 20 outdoor recesses. All 274 walking checks passed. The perimeter remains open. |
| Patton, Appleton and Highland | 1,231 | 6 | Reached 78 entrances on 47 landings and backed away at least 5.47 m each time. Checked seven passage gates. |
| Washington and Powell | 1,236 | 5 | Walked Powell both ways and reached the entrances on Powell, Washington and Codman. |
| Washington between Codman and Wetmore | 1,240 | 4 | Walked Washington both ways, checked the recessed landings and walked the connecting alleys. |
| Washington between Wetmore and Mason | 1,246 | 6 | Walked Mason and Washington in both directions and checked the steps from the sidewalk. The three adjacent blocks had 50 approaches and 16 street and alley trials. |
| Washington west of Taylor | 1,252 | 6 | Completed six through walks and 56 return probes of stairways, garden edges, entrances and garages. |
| North side of Washington between Mason and Powell | 1,269 | 17 | Checked 62 entrances and gates, walked eight sidewalk routes and followed each switchback to the Powell door and back. |
| Grafton, Orizaba and Ashton | 1,274 | 5 | Walked Orizaba, Ashton and Grafton in both directions. Reached 11 entrances, nine garages and two carports and backed away. Checked stops at seven fences and two gates. |
| Clay and Powell southeast corner | 1,275 | 1 | Walked the Clay and Powell corner in both directions and reached all four Powell entrances. |
| Miller Place and the Powell frontage | 1,281 | 6 | Walked 26 stops at the YWCA and 84 more along Powell, Sacramento, Miller and Joice. Checked the seven corrected sites and approached both lobby and garage doors on Miller. |
| Bradford above Mayflower | 1,282 | 1 | Walked the 63.7 m east sidewalk in both directions and checked 14 approaches, including four stairs. |
| Bradford west at Mayflower | 1,283 | 1 | Walked 43 m along Bradford in both directions and reached three entries and three garages. |
| Powell from Sacramento to California | 1,283 | 0 | Walked Powell around the California corner and back, including the University Club door. Walked Joice in both directions. Reached the Powell stair, both service doors, garage and Sacramento wall. Checked 44 stops. |
| West Bradford below Mayflower | 1,284 | 1 | Walked 48 m along Bradford in both directions and reached three more entries and garages. |
| Powell and California east of the club | 1,284 | 0 | Checked 40 more walking stops along Powell, Sacramento and California, including the entrance at 850, garage thresholds, storefront and the two corner doors. |
| East Bradford north of Mayflower | 1,285 | 1 | Walked 36 m along the curb in each direction and tested four garage approaches and four separate entries. |
| Powell canopy and Joice doors | 1,285 | 0 | Tested 34 additional stops on Powell and Joice, including the canopy stair and entrances on either side of the utility pole. All ten buildings have a comparison after corrections. |
| California and Pratt Place | 1,285 | 0 | Compared five street views of two buildings and checked both curb ends. Walked the lane and both sides, reached the garage, both front entries and the west alley door. Passed 56 stops with steering. |
| West Bradford north of Mayflower | 1,286 | 1 | Walked both ways on the 15 m and 36 m sidewalk sections, tested six entries and six garages, and reversed from all twelve stops. |
| Pratt Place and upper Stockton | 1,286 | 0 | Checked the blind end, Sacramento gate and two buildings above the tunnel. Reached all 50 walking targets within 0.04 m with steering. |
| Bradford at the Mayflower stairs | 1,286 | 0 | Checked four street angles and walked a 38.5 m stair route and both Bradford sidewalks in both directions. |
| East Bradford below Powhattan | 1,289 | 3 | Checked street photos and 2023 laser measurements for three houses. Walked 22.87 m or more each way with steering, approached all six doors and garages, and reversed at least 7.73 m from each. |
| 1151 Washington and the recreation yard | 1,290 | 1 | Walked the sidewalk, west lane and 29 m fence line both ways. Reached the gate and garage and reversed over 7.5 m from both. All 22 probes passed. |
| Noe and Sanchez stair approaches | 1,290 | 0 | Compared Liberty and Noe and 20th and Sanchez against street photos. Checked both sides of a crossing for continued rails across traffic. |
| Bradford below the iron gate | 1,291 | 1 | Compared four more east fronts, walked 31.36 m each way, reached and reversed from four garages and four entries. One passed. |
| Betty Ann Ong Chinese Recreation Center | 1,292 | 1 | Walked Mason, Washington and Truett, checked both court stairs and approached the three doors and two gates. All 76 probes passed. |
| West Bradford toward Cortland | 1,295 | 3 | Walked the sidewalk 31.32 m each way and reached the eight entrances and garages. Three new passes. |
| 19th and Church | 1,295 | 0 | Restored the pedestrian bridge over the J Church tracks, the park-side sidewalk and the three crossings. Checked 41 routes and barrier contacts. |
| Lyon from Broadway to Green | 1,296 | 1 | Both sides of the steps passed 56 walking checks. The residence at 2460 Lyon passed five building checks and 34 access tests. |
| Vallejo between Lyon and Baker | 1,298 | 2 | Walked 84 checks along Vallejo and around Baker. Two more homes passed. Three of six buildings now pass. |
| Washington and Taylor homes | 1,306 | 8 | Checked eight homes in 16 matched views. Passed 28 walks including the turning stair. |
| Bradford at Cortland | 1,308 | 2 | Walked both sidewalks in both directions and reached all six approaches. Two more homes passed. |
| Presidio edge at Lyon | 1,308 | 0 | Checked Broadway, Vallejo and Green against laser returns and street photographs. Adjusted two street ends. All three curb comparisons remain open. |
| Uphill on Bradford toward Powhattan | 1,309 | 1 | Reached eight more thresholds and walked the steep sidewalk in both directions. One new pass. |
| Mason between Jackson and Washington | 1,312 | 3 | Three Mason buildings passed. Checked eight approaches, both sidewalk directions and the porch stair. Eleven of eighteen buildings now pass. |
| Baker stairways at Vallejo | 1,312 | 0 | Added the two public stairs, driveway crossing and short parking area. Kept the street grades and retaining wall open. |
| West Bradford above the cedar house | 1,312 | 0 | Walked two lines on the sidewalk in both directions and reached six entrances and garages. No new passes. |
| Cable car barn and Taylor courtyard | 1,317 | 5 | Five more buildings passed in 15 views. Reached the corrected stairs and checked the barn and both courtyard wings. Sixteen of eighteen buildings now pass. |
| Auburn, Salmon and Himmelmann | 1,317 | 0 | Replaced three 9 m roads with curb measurements. Four junctions now pass the one-metre curb check. Two end checks still fail. |
| Bradford to Powhattan | 1,321 | 4 | Compared nine houses up to Powhattan. Reached the garage and door thresholds and walked the sidewalk uphill and downhill. Four passed. |
| Jackson to Pacific west of Auburn | 1,339 | 18 | Checked 18 of 25 buildings across 31 angles. Walked all four sides and reached six stair landings. |
| East side of Baker at Vallejo | 1,343 | 4 | Six sites corrected. Four more passed, with 14 comparisons across five properties and 158 movement checks including the public stair and driveway crossing. |
| East walls of the Pacific lanes | 1,343 | 0 | Adjusted 22 walls on three lanes. All 222 walking targets passed after the wall corrections. |
| West Peralta | 1,348 | 5 | Compared twelve Peralta fronts, checked 24 stops and walked the sidewalk in both directions. Five passed. |
| Narrow lanes across the city | 1,348 | 0 | Corrected 91 lane widths. Another 125 intersection and street-end locations passed the two-way curb check. |
| Jackson east of Mason | 1,363 | 15 | Checked the 15 Jackson fronts and both corners against 21 angles. Tested 46 approaches and eight sidewalk walks. |
| Pacific from Auburn to Mason | 1,369 | 6 | Checked seven more street fronts including the Mason turn. The full Pacific approach now passes both ways. Six buildings passed. |
| East Peralta | 1,374 | 5 | Compared ten fronts and reached 23 approach targets. Walked the east sidewalk each way. Five buildings passed. |
| Peralta uphill from Mayflower | 1,375 | 1 | Checked eight more homes, 19 approaches and both 60 m walks. One more building passed. |
| Pacific north from Himmelmann | 1,382 | 7 | Compared nine additional buildings from 21 viewpoints and checked the full northern sidewalk and the Mason return. Seven passed. |
| Powell to Trenton via Adele Court | 1,388 | 6 | Compared six buildings across ten views. Tested the Powell landing and the route through Adele Court. All six passed. |
| Vicente and Pacific crossing colors | 1,388 | 0 | Repainted eight crosswalks at two intersections. South Sunset Clubhouse and the rear buildings by Washington remain open. |
| East Peralta above Mayflower | 1,390 | 2 | Compared seven more houses above Mayflower and reached 27 targets. Walked the 81.4 m sidewalk both ways. Two more buildings passed. |
| Jackson from Trenton to Stockton | 1,393 | 3 | Compared eight buildings, tested 32 contacts and walked four streets both ways. Three buildings passed. |
| Pacific on both sides of Phoenix Terrace | 1,399 | 6 | Compared ten fronts around Phoenix, tested the 115.7 m walk each way and checked the pedestrian passage. Six passed. |
| West Peralta between Ripley and Esmeralda | 1,402 | 3 | Compared fourteen west Peralta fronts, checked 30 approaches and walked the 105 m run both ways. Three passed. |
| Jackson east of Stockton | 1,409 | 7 | Compared ten buildings and tested 38 approaches plus both directions on five streets and alleys. Seven passed. |
| Pacific west of Jones | 1,417 | 8 | Compared thirteen buildings on Pacific and walked and ran the row both ways. Eight passed. |
| Pacific at Jones | 1,417 | 0 | Checked both walls from eight angles and reached ten openings. All 216 Pacific targets and 32 walking and running targets around the corner passed. No new building sign-off. |
| East Peralta between Samoset and Esmeralda | 1,419 | 2 | Compared twelve buildings on east Peralta, checked 24 stops and returns and walked over 90 m each way. Two passed. |
| Duncombe Alley at Jackson | 1,419 | 0 | Checked the Duncombe gate from both sides of Jackson, all thirteen adjacent shop approaches and the 42 m alley route with steering. |
| North of Pacific | 1,419 | 0 | Adjusted four road widths and two crossings. All 476 sidewalk targets passed. Four more junctions passed the curb comparison. |
| East Franconia south of Samoset | 1,420 | 1 | Checked seven homes and 13 approaches on Franconia. One passed. |
| Jackson from Beckett to Kearny | 1,428 | 8 | Compared ten buildings across 17 views and tested 37 approaches. Eight passed. |
| North Pacific between Leavenworth and Jones | 1,440 | 12 | Compared 16 fronts from two angles each and tested 35 approaches. Twelve passed. |
| Stockton north of Jackson | 1,440 | 0 | Checked the east Stockton grade and repeated eight approaches, plus both directions along the shops. |
| Franconia lower lane | 1,440 | 0 | Compared five additional homes and tested nine approaches along the lower lane. All five remain partial. |
| North Pacific between Jones and Taylor | 1,451 | 11 | Compared 14 fronts from 31 views and tested 38 stops and returns. Eleven passed. |
| Jackson from Montgomery to Balance | 1,457 | 6 | Compared seven fronts and tested 26 approaches, plus eight walks on four sides. Six passed. |
| Stockton at Jackson | 1,457 | 0 | Checked both sides of Stockton, ten approaches, the crossing and traffic geometry. |
| South Ripley west of Peralta | 1,459 | 2 | Compared eight additional Ripley houses. Two passed the five checks. Tested 18 approaches and the full south walk both ways. |
| North Pacific from Hyde to Leavenworth | 1,470 | 11 | Compared all 17 fronts in 40 views, with 11 passes. Walked and ran the block in both directions, including the passage behind the shelter. |
| Jackson from Hotaling to Sansome | 1,477 | 7 | Of eight fronts in three blocks, seven passed. Tested 30 stops and 20 walks. At 463 Jackson the storefront and side return passed. |
| South Ripley west of Alabama | 1,478 | 1 | Nine Ripley fronts compared, one passed. Tested 20 approaches, returns and both directions of the south sidewalk. |
| Pacific and Jackson crossings | 1,478 | 0 | Tested crossings and both sidewalks on Hyde. Checked the narrow alley approaches and updated the vehicle routes. |
| North Pacific from Larkin to Hyde | 1,487 | 9 | Five of seven west of Morrell and four of eight east passed. Tested walking, running and the Larkin stair landing. |
| Montgomery at Washington | 1,493 | 6 | Compared nine more fronts on Montgomery and Washington. Six passed. All 33 stops and 12 walks were clear. |
| Bradford at Powhattan | 1,493 | 0 | Five more fronts compared. Tested ten approaches and the uphill and downhill sidewalk. No additional passes. |
| Morrell Place | 1,493 | 0 | Rechecked both side walls and the restaurant at Pacific. |
| North Pacific from Polk to Larkin | 1,497 | 4 | Compared eight Pacific fronts east of 1580. Four passed. Walked the raised landing, garage approaches and diagonal entrance. |
| Washington at Sansome | 1,499 | 2 | Two of four more fronts passed. Checked the covered passage, approaches and both ends of Hotaling. |
| 1580 Pacific at Polk | 1,499 | 0 | Restored the occupied corner at 1580 Pacific. Checked nine approaches, 39 m along Polk and 41 m along Pacific. The garage and walk-up fronts are estimates. |
| North Esmeralda at Bradford | 1,502 | 3 | Three of five Esmeralda fronts passed. Checked 16 approaches and both directions along the north sidewalk. |
| Bradford, Esmeralda and Peralta | 1,502 | 0 | Restored the east crossing. Six walks passed and 21105000 meets the curb threshold. |
| Powhattan from Bradford to Peralta | 1,505 | 3 | Two north Powhattan fronts passed. Checked the grille and the north sidewalk in both directions. |
| Sansome and Jackson toward Battery | 1,510 | 5 | Five of eight fronts passed. Checked the stairs, walks and covered passage in both directions. |
| Pacific from Van Ness to Polk | 1,515 | 5 | Five of seven fronts passed. Checked the drive, entrances and walking and running along Pacific in both directions. |
| Custom House Place | 1,515 | 0 | Checked public approaches, closed gates and both sidewalks. Removed simulated through traffic. |
| Van Ness at Pacific | 1,515 | 0 | Walked both sides of Van Ness and crossed at Pacific. The east path clears near the curb. |
| Lyon plaque flight at Vallejo | 1,515 | 0 | Confirmed 14 rises below the plaque and tested both sides uphill and downhill. |
| Van Ness at Vallejo toward Green | 1,515 | 0 | Walked both platforms in both directions and crossed both sides of Vallejo, north Broadway and south Green. Checked car routes and no parking on the four new approaches. |
| Van Ness just south of Broadway | 1,516 | 1 | Removed two false obstructions below projecting bays and tested the recessed doors and east sidewalk. One of two fronts passed. |
| Van Ness apartment below Broadway | 1,517 | 1 | Verified the apartment, both entrance approaches and the sidewalk below the upper bays. |
| West Van Ness south of Vallejo | 1,517 | 0 | Checked both cabinet cases, two sidewalk lines in both directions and four approaches. This is a street furniture correction. |
| West Nevada below Powhattan | 1,521 | 4 | Compared four west fronts. One passed. Tested the gate and garage recesses and the sidewalk in both directions. |
| Twin gables on Van Ness | 1,522 | 1 | Verified the office frontage, both gables and the sidewalk at the recessed door. |
| Pacific Avenue between Franklin and Van Ness | 1,526 | 4 | Four of eight fronts passed. Checked all 17 approaches and three sidewalks in both directions. |
| Front and Battery between Pacific and Jackson | 1,533 | 7 | Seven of eight building records passed. Checked all four sidewalks in both directions and 50 approaches. |
| Nevada approaching Powhattan | 1,536 | 3 | Compared four more west fronts. Two passed. The adjacent street view confirms the pediment on 0120979. |
| Southwest arcade at Jackson and Front | 1,538 | 2 | Two of four records passed. Matched 13 arches, the recessed entrances at 205 and 209 and the upper terrace. Tested the public walk and drive edge. |
| Harris’s on Van Ness | 1,538 | 0 | Retested the restaurant doors, wall stops and four uphill and downhill routes. |
| Pacific Avenue from Gough to Franklin | 1,541 | 3 | Three of six passed. Retested the Gough sidewalk and the approaches to steps, garages and shared entrances. |
| Jackson Street at Front and Davis | 1,541 | 0 | Checked the Jackson and Front intersection on foot and against city curb lines. Junction 24697000 meets the curb tolerance. |
| Powhattan and the Nevada steps | 1,541 | 0 | The south crossing passed ten walks. The north connection is a stair in the photographs. Both curb checks remain outside tolerance. |
| West Sansome between Pacific and Broadway | 1,547 | 6 | Six buildings passed including the Broadway corner. All 29 approaches stopped within 4 cm of the intended contact. |
| Vista North and the Front Street drive | 1,547 | 0 | Compared the residential tower and booth. The 2023 survey places the booth roof at 6.31 m. Rechecked both drive paths and both arcade walks. |
| Upper Nevada and the Powhattan corners | 1,550 | 3 | Two of three new east fronts passed. The red corner now clears the extended route through the east ramp. |
| North Pacific from Octavia to Gough | 1,552 | 2 | Checked five buildings, ten approaches and returns and the sidewalk in both directions. Two buildings passed. |
| East Sansome at Pacific | 1,555 | 3 | Three street fronts passed the five checks. Tested 24 approaches and the Sansome and Pacific sidewalks in both directions. |
| Broadway from Sansome to Battery | 1,557 | 2 | Two more buildings passed at Broadway. Both previous return walks beside 840 Sansome now clear the passage. |
| Ellsworth above Eugenia | 1,563 | 6 | Three of five frontages passed. Tested all entries and the west sidewalk in both directions. |
| Pacific between Laguna and Octavia | 1,567 | 4 | Four of seven passed after 31 views, 302 travel points and 19 closed-door or gate tests. |
| Upper Ellsworth gables and bays | 1,571 | 4 | Two more homes passed on the west side. Tested the timber deck and enclosed stairs. |
| Battery north of Pacific | 1,575 | 4 | Seven of eight buildings now pass. Crossed the west Battery and Pacific frontages in both directions. |
| Pacific between Buchanan and Laguna | 1,581 | 6 | Six passed. All 340 travel targets cleared within 52 mm and 24 approaches stopped at solid walls. |
| Davis Court from Jackson to Washington | 1,581 | 0 | Checked the grocery arcade, west tower, fountain, crossings and both sides of the court. The Jackson curb passes the geometry test. |
| Ellsworth below Powhattan | 1,585 | 4 | One more house passed on the west sidewalk. Tested stairs and garages. |
| UCSF Mission Bay and Koret Quad | 1,585 | 0 | Four open building records, coverage gaps along pedestrian walks |
| Pacific between Webster and Buchanan | 1,590 | 5 | Walked all three adjoining sidewalks and checked residential entries, shutters and terraces. |
| Battery at Pacific and Broadway | 1,594 | 4 | Four more records passed. All 57 approaches and eight sidewalk walks passed after closing two gaps behind planters at 750 Battery. |
| Mission Hall between Fourth and Third | 1,594 | 0 | Compared 19 views along 16th and Third. Tested ten walking routes along the covered sidewalk, plaza, lobby and court. |
| Vallejo to Broadway between Battery and Front | 1,599 | 5 | Checked eight buildings, 33 approaches and eight sidewalk walks. Five street records passed. |
| One Maritime Plaza at Washington and Davis | 1,599 | 0 | Tested 24 walks at the three crossings and adjoining sidewalks. Reviewed the garage on Washington, Davis and Clay. |
| Mission Bay south campus, housing and Owens | 1,599 | 0 | Eight open records across three more blocks. [Street comparisons](ucsf-mission-bay.md#open-comparisons-south-and-east-of-the-quad) |
| Green to Vallejo between Battery and Front | 1,605 | 6 | Compared 31 views on four streets and checked 119 survey tiles. Six buildings passed all five checks. |
| UCSF Medical Center south of 16th | 1,605 | 0 | Compared 22 street views with the rebuilt medical center. A separate view centered on a neighbor was excluded. |
| Mission Bay housing and Gene Friend Way | 1,605 | 0 | Checked 17 views from three sides and the paired steel sculptures. Removed the non-vehicular connection from both road tiles. |
| 1700 Owens at 16th | 1,605 | 0 | Rechecked three views along 16th against the glazed corner, loading deck and entrance. |
| Diller Building on Third | 1,605 | 0 | Compared 17 Third Street views, including both corners. Checked the roof steps and projected upper floors. |
| Second and Townsend | 1,605 | 0 | All four crosswalks adjusted and both curb directions passed. Rechecked 101 Townsend in six views. The roof, entrance recess, service lane and signal arms remain open. |
| Townsend from Second to Stanford | 1,605 | 0 | Eight rechecks cover the gray hall and service gate. Check obscured bays, signs, flags and entrance depth. |
| Merkado at 130 Townsend | 1,605 | 0 | Five rechecks cover the storefront and corner. Rear openings, bay spacing and curbside fixtures remain open. |
| Second and Townsend, north corner | 1,605 | 0 | Eight comparisons cover the corner, garage and boarding island. Courtyard, curb and street details remain open. |
| Second and Townsend, east corner | 1,605 | 0 | Eight comparisons cover both towers, the brick frontage and the bike station. Courtyard, curb details and signal equipment remain open. |
| MoMo’s and the adjacent apartments on Second | 1,605 | 0 | Six views cover the restaurant and two show the apartment frontage. Rear details, street furnishings, signs and signal positions remain open. |
| Townsend Building and Garcia and Maggini warehouse | 1,605 | 0 | Eight comparisons cover loading doors, fire escapes, signs and the recessed entrance. Rear and sidewalk details remain open. |
| Hotel VIA and 153 Townsend | 1,605 | 0 | Eleven comparisons cover hotel height, street glazing, office windows, garage and bakery. Roof equipment, doors and curb details remain open. |
| Three more Townsend frontages | 1,605 | 0 | Fifteen views cover the 139 canopy, paired windows at 135 and a missing driveway. Canopy and driveway dimensions remain open. |
| King at Third | 1,605 | 0 | Seventeen views cover the Bravado arcade, 188 King, the corner shop and bicycle crossing. Signal placement, curb details and recesses remain open. |
| Third and Townsend | 1,605 | 0 | Fourteen views cover two hotel wings, a bike crossing and the Townsend shops and garage. Rear sites, roof details and the island remain open. |
| Townsend near Stanford | 1,605 | 0 | Six views cover garage doors, a solid return and metal siding. The fourth bay, sign and curb remain open. |
| 148–164 Townsend | 1,605 | 0 | Eight views cover the glazed bays and parking entrance towers. The garage light, balcony levels and street furniture need review. |
| Clarence Place at Townsend | 1,605 | 0 | Ten matched views cover the alley, the stepped warehouse and 180 Townsend. Curb alignment, arches and rear roof levels remain open. |
| Third and Townsend store | 1,605 | 0 | Six matched views cover the storefront and mural. Portrait, billboard and transit markings remain open. |
| Third transit lane | 1,605 | 0 | Six frontage views cover curb trees and transit paint. Verify lane ends and glazing. |
| Third and Brannan | 1,605 | 0 | Eleven views cover industrial bays and driveway paint. Check the yard, doors and signal equipment. |
| Brannan industrial row | 1,605 | 0 | Twelve views of four buildings. Check doors, trees and alley spacing. Stanford crossing 23806000 remains open. |
| Stanford glass corner | 1,605 | 0 | Five angles show the red bays and glazing. Check parklet, roof steps and crossing paint. |
| Brannan parklet | 1,605 | 0 | Existing observation revisited. Check dimensions and end barriers. |
| Brannan toward Second | 1,605 | 0 | Six views of red bays and raised base. Entrance depth and curb paint remain open. |
| Second turn pocket | 1,605 | 0 | Three views rechecked. Arrow rows, curb, crossing and parking corrected. Verify taper and stop line. |
| Second toward Bryant | 1,605 | 0 | Six views of the clipped corner. Entrance and fire escape details remain open. |
| South Park and 318 Brannan | 1,605 | 0 | Nine views across two buildings. Check shelter, bicycle paint, tree placement and adjacent garage. |
| South Park boarding island | 1,605 | 0 | Five repeated views. Shelter and bike bypass added. Check ramps and flexible posts. |
| Brannan gated court | 1,605 | 0 | Five views of the garage and courtyard. Check entry depth, artwork and planting. |
| 340 Brannan | 1,605 | 0 | Five views show the entrance and corner. Check alley base, sidewalk fixtures and crossing. |
| Jack London Alley crossing | 1,605 | 0 | Four repeat views. Check curb ramps, signs and parking after narrowing the road. |
| West corner of Jack London Alley | 1,605 | 0 | Five views show arches and the fire escape. Check service doors and street fixtures. |
| Brannan mural and warehouse | 1,605 | 0 | Four matched views. Check mural edges, bay trim and warehouse entry. |
| 370–380 Brannan | 1,605 | 0 | Eight views across three mapped lots. Check lintels, sidewalk fixtures and roof transition. |
| Brannan and Third corner | 1,605 | 0 | Six comparisons. Two garages and side entrance corrected. Check canopy, grade and signal. |
| Third, Brannan and Ritch | 1,605 | 0 | Five views of Kinoko and Divine Yoga Studio. Check doors, trees and crossing hardware. |
| Brannan at Ritch | 1,605 | 0 | Six views across three navy fronts. Check rail curvature, setback and curb geometry. |
| Third near Brannan | 1,605 | 0 | Seven views across three buildings. All seven on the block have comparisons. Gate, signs and stairs remain open. |
| South Brannan at Ritch | 1,605 | 0 | Six views of two industrial buildings. Check signs, side wall and rear roof. Ritch curb traces incomplete. |
| Local Tap and neighbor | 1,605 | 0 | Five comparisons of two fronts. Check trees, patio and door depth. |
| Third between Brannan and Townsend | 1,605 | 0 | Six views of two industrial fronts. Check arch, stairs and signs. |
| Townsend corners | 1,605 | 0 | Six views. Check lobby, side windows and Ritch curbs. |
| Townsend at Clyde and Lusk | 1,605 | 0 | Eight views. Check repeated bay, glass curvature and Lusk curb widths. |
| Lusk curb correction | 1,605 | 0 | Both ends pass the curb check. Street recheck only. Verify ramps and crossing fixtures. |
| Townsend warehouse | 1,605 | 0 | Five views. Check gate spacing, furniture illustrations and Fourth intersection. |
| Fourth workshops | 1,605 | 0 | Four views. Check trees, signs, vents and rear roof levels. |
| Fourth at Brannan | 1,605 | 0 | Four views. Check stairs, roof extent and curb geometry. |
| Fourth Street curbs | 1,605 | 0 | Brannan passes. Verify the rail crossing, Bluxome and Townsend. |
| Bluxome and Townsend | 1,605 | 0 | Both pass at Fourth. Verify station transition, ramps and transit paint. King remains open. |
| Fourth and King | 1,605 | 0 | Both curb checks pass. Verify platforms, signals and barriers. |
| Third and King | 1,605 | 0 | Four views. Curbs pass. Verify platforms and signals. Third at Berry remains open. |
| Third and Berry | 1,605 | 0 | Three street views. Curb inventory conflicts with elevation breaks. Both Berry crossings remain open for review. |
| Fourth and Berry | 1,605 | 0 | Three crosswalks, wider approach, steelwork and two bridge houses. Revised setback and deck width from B23 profiles. Deck and rail axes corrected separately. South approach and station frontage remain open. |
| Fourth south landing | 1,605 | 0 | Three street views and B23 gutter breaks. Both the approach and Channel remain open. |
| Channel rail bend | 1,605 | 0 | Three matched views. Cleared the Muni turn. Adjusted south curb and separated traffic paths. Added the corner building, LUMA and two wings north on Third. Added the west wing and podium. Restored the Third approach and Toni Stone crossing. Added bike paint, a low separator and distinct corner storefronts. Dimensions and signals remain open. Courtyard finishes, window bays and curb returns remain open. |
| Lombard at Hyde to Leavenworth | 1,605 | 0 | Eight brick bends, planting, stair runs and sixteen exteriors including the lower north garden, the upper pair and Montclair terrace. Added the Leavenworth exit sign and Hyde warning sign. Revised both corner garages. Revised the Leavenworth wall and adjacent home. Both sides remain open. |
| Leavenworth east | 1,605 | 0 | Eleven panoramas, Chestnut corner entrance, stop sign, paired ramp landings and widened north crossing, five revised homes above masonry, garden garage, entry path and two pavilions. Wall height and access remain open. |
| Francisco above Leavenworth | 1,605 | 0 | Restored the wall, separate grades, lookout and steps. Northern junction passes the curb check. Verify step count and landing heights. |
| Leavenworth north of Francisco | 1,605 | 0 | Revised 0023796 and ivy along the slope. Terrace shape and sign details remain open. |
| Leavenworth hillside garages | 1,605 | 0 | Cleared two garage openings at 0059032. Thresholds and garden steps remain open. |
| Bay at Leavenworth | 1,605 | 0 | Widened Bay and adjusted crossings. Hyde and Leavenworth now pass curb checks. Columbus remains open. |
| Leavenworth apartments near Bay | 1,605 | 0 | Reworked 0004480 street frontage. Bay side and garage spacing open. |
| Bay frontage west of Leavenworth | 1,605 | 0 | Restored sidewalk space and screened parking at 0004480. Setback and panel dimensions approximate. |
| Bay courtyard homes | 1,605 | 0 | 0135171 and 0142526 now have garage fronts and a shared stair. Grade and openings remain open. |
| Bay garden wall | 1,605 | 0 | Replaced the exposed hillside with garage fronts and planted wall. Check gates behind trees. |
| Blue house on Bay | 1,605 | 0 | Restored stepped frontage of 0015938. Roof and garage dimensions open. |
| Bay near Hyde | 1,605 | 0 | Rebuilt four projecting window bays at 0027022. Entry and roof details open. |
| Bay and Hyde homes | 1,605 | 0 | Rebuilt 0048658 and 0094576. Check garage grades and rear walls. |
| Hyde garage above Bay | 1,605 | 0 | Restored 0075412 windows, garage and side gate. Threshold height open. |
| Hyde dormer | 1,605 | 0 | Rebuilt street wing at 0007257. Roof depth and entry open. |
| Hyde garden wall | 1,605 | 0 | Restored planting and gate. 0171085 is obscured. |
| Francisco at Hyde | 1,605 | 0 | Rebuilt 0035749 gables and entrance. Roof joins and setback open. |
| Francisco courtyard | 1,605 | 0 | Updated 0027484 and 0017957. Gate, roof heights and slope open. |
| Francisco garden wall | 1,605 | 0 | Updated 0017014 facade and planting. Confirm post-construction condition. |
| Francisco lattice | 1,605 | 0 | Added the garden boundary and side windows east of 0017014. Confirm current lot use. |
| Francisco hillside hedge | 1,605 | 0 | Restored hedge and gate outside 0009537. House remains unverified. |
| Francisco garage | 1,605 | 0 | Added garage and stair parapet. Heights estimated. |
| Francisco landing | 1,605 | 0 | Regraded driveway and modeled sign pole. |
| Bay and Hyde | 1,605 | 0 | Added Bay signals and directional KEEP CLEAR markings. |
| Hyde approaches | 1,605 | 0 | Added paired far-side signals on Hyde. |
| Bay and Hyde northeast | 1,605 | 0 | Rebuilt gabled 0058324. Pitch estimated. |
| Bay arches | 1,605 | 0 | Rebuilt 0021100 street facade. Rear unknown. |
| Bay shared stair | 1,605 | 0 | Rebuilt 0040981 and 0042493 street fronts. Rear unknown. |
| Bay garden | 1,605 | 0 | Rebuilt 0025738, 0033094 and 0149844 street fronts. Rear unknown. |
| Bay porches | 1,605 | 0 | Rebuilt 0018136 and 0067975 street fronts. Rear unknown. |
| Bay sage house | 1,605 | 0 | Rebuilt 0050092 street front. Rear unknown. |
| Bay glazing | 1,605 | 0 | Rebuilt 0016806 and 0054429 street fronts. Rear unknown. |
| Bay and Leavenworth | 1,605 | 0 | Added signals. Pole offsets estimated. |
| Bay east of Leavenworth | 1,605 | 0 | Rebuilt corner bays and neighboring garage house. Heights estimated. |
| Bay projecting windows | 1,605 | 0 | Restored 0059082 and 0085684 street fronts. Roof heights estimated. |
| Bay window grilles | 1,605 | 0 | Restored 0049625 street front. Roof heights estimated. |
| Bay courtyard | 1,605 | 0 | Restored 0009957 street front. Roof heights estimated. |
| Bay, Columbus and Jones | 1,605 | 0 | Rebuilt curb returns and two islands from DataSF. |
| Bay at Jones | 1,605 | 0 | Paired overhead signals estimated from both approaches. |
| Bay at Jones | 1,605 | 0 | Added directional KEEP CLEAR markings. |
| Marriott at Bay and Columbus | 1,605 | 0 | Rebuilt the hotel frontage. Rear and roof remain open. |
| Marriott on North Point and Jones | 1,605 | 0 | Raised sills and divided the glazing on both sides. |
| Marriott on Columbus | 1,605 | 0 | Rebuilt canopy and upper bays. Restored Bay clock. |
| Marriott motor court | 1,605 | 0 | Added garage frontage and shop canopy from 2022 views. |
| North Point, Columbus and Leavenworth | 1,605 | 0 | Three curb checks pass. Crossing paint still pending. |
| Leavenworth at North Point | 1,605 | 0 | Restored STOP lettering and two signs from August 2021. |
| Leavenworth corner homes | 1,605 | 0 | Rebuilt the corner wing of 0004753. |
| North Point cottage | 1,605 | 0 | Rebuilt gable, dormers and terrace of 0036669. |
| North Point west of Leavenworth | 1,605 | 0 | Rebuilt the garages, window bays and balconies of 0015186 and 0077196. |
| North Point gables | 1,605 | 0 | Rebuilt 0079110 frontage and corrected the gable of 0077196. |
| North Point arched bays | 1,605 | 0 | Rebuilt street elevations of 0090892 and 0080636. |
| North Point rounded bays | 1,605 | 0 | Rebuilt 0025652, 0018227 and 0019122 street elevations. |
| North Point apartments | 1,605 | 0 | Rebuilt the street fronts of 0012722 and 0018420. |
| North Point near Hyde | 1,605 | 0 | Separated the two heights and facades of 0005411. |
| Hyde at North Point | 1,605 | 0 | Curb test passes. Adjusted all four crossing routes. |
| Bergen Alley at Hyde | 1,605 | 0 | Aligned alley mouth and both curb returns. |
| Hyde homes at Bergen | 1,605 | 0 | Rebuilt the two homes flanking the alley. |
| Hyde south of Bergen | 1,605 | 0 | Restored two projecting bays and oval windows. |
| Bay and Hyde northwest corner | 1,605 | 0 | Rebuilt the two-story corner and neighboring garage frontage. |
| Bay west of Hyde | 1,605 | 0 | Corrected three homes including garages and upper bays. |
| Bay Street twin garages | 1,605 | 0 | Corrected two facades with projecting bays and raised entry. |
| Bay Street teal house | 1,605 | 0 | Restored teal siding and paired upper bays. |
| Bay Street raised entries | 1,605 | 0 | Corrected raised entries and replaced two misplaced street trees with garden planting. |
| Bay Street balcony pair | 1,605 | 0 | Restored projecting balconies and both garage grids. |
| Bay and Larkin | 1,605 | 0 | Rebuilt corner frontage and fitted survey curbs. |
| Bay and Larkin northwest | 1,605 | 0 | Rebuilt brick apartments and added signals. |
| Bay west of Larkin | 1,605 | 0 | Restored cream window bays and fire escapes. |
| Bay opposite North View Court | 1,605 | 0 | Rebuilt six garages and paired gates. |
| North View Court at Bay | 1,605 | 0 | Concrete paving, signs and planting. |
| North View Court homes | 1,605 | 0 | Rebuilt two stucco fronts, roofs and garages. |
| Bay and Polk southeast | 1,605 | 0 | Fitted curbs and rebuilt corner. |
| Bay and Polk crossings | 1,605 | 0 | Added yellow crossings and traffic signals. |
| Bay and Polk northeast | 1,605 | 0 | Restored corner bays, fire escapes and entrance. |
| Galileo on Bay | 1,605 | 0 | Classroom front and arched gate. |
| Galileo field | 1,605 | 0 | Field boundary and gate. |
| Galileo Gymnasium | 1,605 | 0 | Restored windows and inscription. |
| Bay and Van Ness | 1,605 | 0 | Fitted curbs and islands, yellow stripes and signals. |
| Fort Mason at Bay | 1,605 | 0 | Fitted entrance, bollards and gates. |
| Lombard 0038369 | 1,605 | 0 | Mansard and garden. Lower openings obscured. |
| Lombard 0080952 and 0033339 | 1,605 | 0 | Bay, arched openings and coral front. |
| Lombard 0032105 | 1,605 | 0 | Terrace and flowering vine. Garage grade open. |
| Lombard 0013919 | 1,605 | 0 | Yellow corner, balconies and garages. |
| Lombard 0023512 | 1,605 | 0 | Garden stair, upper story and balcony rails. |
| Lombard and Polk | 1,605 | 0 | Fitted four corners and crossings. |
| Lombard 0002342 | 1,605 | 0 | Arched entrance, tile and garages. |
| Lombard and Van Ness | 1,605 | 0 | Fitted four corners and crossings. |
| Lombard and Franklin | 1,605 | 0 | Fitted four corners and three crossings. |
| Lombard and Gough | 1,605 | 0 | Fitted four corners and four crossings. |
| Lombard and Buchanan | 1,605 | 0 | Fitted four corners and four crossings. |
| Lombard and Broderick and Richardson | 1,605 | 0 | Rebuilt the fork and divider. |
| Chestnut, Baker and Richardson | 1,605 | 0 | Fitted four connected nodes and seven crossings. |
| Francisco and Richardson | 1,605 | 0 | Fitted two nodes and five crossing spans. |
| Lyon and Richardson | 1,605 | 0 | Restored the island. Both nodes remain open. |
| Baker and Francisco | 1,605 | 0 | Fitted four corners and crossings. |
| Scott, Francisco and Alhambra | 1,605 | 0 | Fitted four corners and crossings. |
| Franklin and Francisco | 1,605 | 0 | Fitted four corners and crossings. |
| Van Ness and Francisco | 1,605 | 0 | Fitted four corners and crossings. |
| Baker and Francisco southeast home | 1,605 | 0 | Rebuilt both street facades of 0150512. Five checks pending. |

Beach and Hyde 30766000. Compared GoProMAX3M [east](https://www.mapillary.com/app/?pKey=901527224544607) and [west](https://www.mapillary.com/app/?pKey=1353930575351259), marker_geo1 [north](https://www.mapillary.com/app/?pKey=773876468568385), WavyPanels [south](https://www.mapillary.com/app/?pKey=371629767816884), Mapillary CC BY-SA 4.0. Two-way curb agreement rose from 59.3% and 52.7% to 100% each. Retained the oblique north and west crossings and shifted the south crossing 0.8 m to meet the curb. Pole locations estimated. Track alignment, ramps, paint and surrounding facades remain open.

Boudin Bakery (0001962). Compared [west](https://www.mapillary.com/app/?pKey=116747787365106) and [entrance](https://www.mapillary.com/app/?pKey=129936306007298) by WavyPanels, August 2021, with [stacks](https://www.mapillary.com/app/?pKey=135652199043174) and [east](https://www.mapillary.com/app/?pKey=103779449204474) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Restored industrial glazing, red awnings, ribs, flues and entrance. Rear elevation, roof height and exact signage remain unverified.

Jefferson west of Taylor (0001538). Compared [west](https://www.mapillary.com/app/?pKey=138100509026158), [gallery](https://www.mapillary.com/app/?pKey=107807532090097), [corner](https://www.mapillary.com/app/?pKey=828263731837164) and [Taylor](https://www.mapillary.com/app/?pKey=146647958115143) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Restored yellow piers, silver panels, glazed shops and curved balcony around the photographed corner. Display colors are illustrative. Rear, roof and southern shops remain unverified.

Jefferson and Powell (0000090). [Corner](https://www.mapillary.com/app/?pKey=120615113635277) by WavyPanels, August 2021, [Jefferson](https://www.mapillary.com/app/?pKey=129004083323892), [Powell](https://www.mapillary.com/app/?pKey=152849913802625) and [west](https://www.mapillary.com/app/?pKey=140967875381757) by GoProMAX3M, June 2022. Replaced hotel windows with two retail levels and rounded glass. Roof elevation estimated. Verify projecting sign, mural and current tenancy.

Green at The Embarcadero (6438001). Removed six simulated parking spaces at the crossing and junction. Retained the next pair. [2021 WavyPanels](https://www.mapillary.com/app/?pKey=2331344023666079) and [2025 marker_geo1](https://www.mapillary.com/app/?pKey=749663034553062). All images above Mapillary CC BY-SA 4.0. Remaining curb regulations unconfirmed.

Wharf Inn at Beach and Mason (0002712). Compared [west](https://www.mapillary.com/app/?pKey=140598468765809), [corner](https://www.mapillary.com/app/?pKey=111572075005247), [parking](https://www.mapillary.com/app/?pKey=186841397219401), [sign](https://www.mapillary.com/app/?pKey=117140424375305), [north](https://www.mapillary.com/app/?pKey=129852809899653) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Restored open parking, slats, hedges and exterior corridors. Roof, rear, projecting sign artwork and parking extents remain open. East of Mason removed five simulated parking spaces on the F tracks, preserving five opposite.

Taylor south of Jefferson (0002275). Compared [corner](https://www.mapillary.com/app/?pKey=152625004166681), [entrance](https://www.mapillary.com/app/?pKey=146647958115143) and [south](https://www.mapillary.com/app/?pKey=204392578623714) by GoProMAX3M, June 2022, and [storefront](https://www.mapillary.com/app/?pKey=163882822483789) by WavyPanels, August 2021, Mapillary CC BY-SA 4.0. Replaced generic Taylor windows with red arches, corner lettering and canopy. Preserved Jefferson imagery. Painted panels are illustrative. Rear facade, sign currency, canopy depth and roof height remain open.

Jefferson and Mason (25486000). Compared [west](https://www.mapillary.com/app/?pKey=746719754810443) by marker_geo1, August 2025, and [east](https://www.mapillary.com/app/?pKey=1288544351929997), [south](https://www.mapillary.com/app/?pKey=3342317682646413) and [center](https://www.mapillary.com/app/?pKey=867764501244576) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Survey closes the north driveway. Kept the photographed crossing and F clearance. Fit 80.4/74.3 remains open. Removed eight north parking spaces to Powell. Static SkyStar model uses [OSM dimensions](https://www.openstreetmap.org/node/11423890645) and estimated orientation. Signals, wheel details and nearby facades remain unverified.

Jefferson and Taylor (25594000). Compared [west](https://www.mapillary.com/app/?pKey=574037060297551) and [east](https://www.mapillary.com/app/?pKey=815346152518284) by WavyPanels, August 2021, and [north](https://www.mapillary.com/app/?pKey=181732471181679), [south](https://www.mapillary.com/app/?pKey=686284683106723) and [center](https://www.mapillary.com/app/?pKey=1201285847489806) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Curb fit passes both directions. Recreated the wharf wheel, realigned crossings, and removed eight inferred spaces on the F alignment. Sign size, palm positions, signal details and the approach to Mason remain approximate.

Jefferson and Jones (25596000, building 0004566). Compared [west](https://www.mapillary.com/app/?pKey=1102533104696839) by marker_geo1, August 2025, and [east](https://www.mapillary.com/app/?pKey=1331049540975550), [south](https://www.mapillary.com/app/?pKey=1564709894033443) and [center](https://www.mapillary.com/app/?pKey=159394306413017) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Rebuilt Castagnola’s frontage, shifted crossings, removed ten inferred parking spots along the north track. Retained continuous north curb facing Jones despite fourth survey arm. Fit improved from 64.0/73.0 to 70.3/81.0 and remains open. Verify current signs, rear elevation, signal details, crossing endpoints and roof height.

Beach east of Leavenworth (0000386). Courtyard hotel. Compared [restaurant](https://www.mapillary.com/app/?pKey=129800783220231), [canopy](https://www.mapillary.com/app/?pKey=129545596603030), [arcade](https://www.mapillary.com/app/?pKey=134778686040032) and [side](https://www.mapillary.com/app/?pKey=905721700377291), GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Replaced generic street frontage with projected bays, recessed ground floor and awnings. Northern retail frontage shares the footprint and remains approximate. Roof elevation, recess depths, terrace furniture and current signs need checking. No verification increment.

Beach and Jones (25595000). Compared [west](https://www.mapillary.com/app/?pKey=1574741199616696), [east](https://www.mapillary.com/app/?pKey=839980607145730), [south](https://www.mapillary.com/app/?pKey=508444431307021) and [north](https://www.mapillary.com/app/?pKey=1177056449855720), GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Removed 18 inferred parking spaces on the F alignment along Jones and Beach. Shifted the west curb to clear the rail despite conflicting survey lines. Fit remains within tolerance at Beach but falls to 64.0/73.0 at Jefferson. Recheck that turn, platform edge, signal equipment, post locations and facades.

Beach and Leavenworth (25597000). Four curb returns pass in both directions. Adjusted crossings, parking and striping. Compared [west](https://www.mapillary.com/app/?pKey=6020900141268163) and [east](https://www.mapillary.com/app/?pKey=129800783220231) by GoProMAX3M, [south](https://www.mapillary.com/app/?pKey=208734697886708) by WavyPanels and [north](https://www.mapillary.com/app/?pKey=1487024426914710) by marker_geo1, Mapillary CC BY-SA 4.0. Sign locations approximate. Ramp slopes and corner facades remain open.

Beach and Columbus (25598000). Survey fit passes both directions. Restored the west crossing and extended the diagonal approach crossing. Compared [west](https://www.mapillary.com/app/?pKey=205425451848330), [east](https://www.mapillary.com/app/?pKey=507620757974727) and [south](https://www.mapillary.com/app/?pKey=1873299523016204) by GoProMAX3M and [junction](https://www.mapillary.com/app/?pKey=2700517746954587) by marker_geo1, Mapillary CC BY-SA 4.0. Southeast return interpolated. Stop placement and parking approximate. Chevrons, legends and buildings remain open.

Beach and Larkin 0003363. Rebuilt brick corner, entrance glazing, signs and uphill openings. Compared [corner](https://www.mapillary.com/app/?pKey=1767279376985069), [front](https://www.mapillary.com/app/?pKey=808499353587416) and [side](https://www.mapillary.com/app/?pKey=840446023833236) by GoProMAX3M, June 2022, and [uphill](https://www.mapillary.com/app/?pKey=109147598137626) by WavyPanels, August 2021. Mapillary CC BY-SA 4.0. Setbacks, heights, side openings and current tenancy remain unverified.

Beach Street at Polk (26703000) and Larkin (25586000). Both now pass the two-way curb comparison. [Polk, marker_geo1](https://www.mapillary.com/app/?pKey=1185712847223945) shows the protected bike lane and double yellow. [Larkin, WavyPanels](https://www.mapillary.com/app/?pKey=358873115953761) and [south, GoProMAX3M](https://www.mapillary.com/app/?pKey=1299801264174943) show parallel crossings and a stop sign. Mapillary CC BY-SA 4.0. Removed eight parking conflicts. Check post spacing and bike lane extent beyond the museum. Larkin storefront and current markings remain open.

Aquatic Park beach. Restored [OSM sand extent](https://www.openstreetmap.org/way/224941181) and three seating banks (854408798–800) with 4 western rows and 11 each in the center and east per the [NPS landscape report](https://parkplanning.nps.gov/showFile.cfm?projectID=43036&sfid=145528#page=72). The berm slope and railings are estimates. Check paths, stair breaks and walking height. Four [Beach at Larkin views](https://www.mapillary.com/app/?pKey=358873115953761) indicate three parallel-line crossings in 2021–22. Current paint remains open.

Waterfront review, still open. Of 99 divided Embarcadero segments, 42 had three or four lanes. Local OSM turn tags explain 29. Assume two continuous through lanes on the other 13 pending individual checks. Separate turn pockets, bike facilities and parking are unresolved. See Mapillary CC BY-SA 4.0 [eneerhut](https://www.mapillary.com/app/?pKey=1244279206293289) and marker_geo1 [south](https://www.mapillary.com/app/?pKey=1939222720178792) and [north](https://www.mapillary.com/app/?pKey=1647844166174231). [Bryant before](../public/audit/changes/bryantlanes-before.png) and [after](../public/audit/changes/bryantlanes-after.png).

Ghirardelli and Aquatic Park. Compared [Beach](https://www.mapillary.com/app/?pKey=587535370038546) by GoProMAX3M and [Larkin](https://www.mapillary.com/app/?pKey=294619542420739) by WavyPanels via Mapillary CC BY-SA 4.0. Used [planning elevations](https://commissions.sfplanning.org/cpcpackets/2017-008875CUA.pdf#page=43) and [NPS landscape report](https://parkplanning.nps.gov/showFile.cfm?projectID=43036&sfid=145528#page=69). Roof setbacks, supports and clock details remain estimates. The bus obscures the museum in the Beach panorama. No new signoffs.

Jones and Francisco 25528000. [East](https://www.mapillary.com/app/?pKey=1276558083146143) by compassdata, [west](https://www.mapillary.com/app/?pKey=803583247016368) by WavyPanels and [north](https://www.mapillary.com/app/?pKey=540602977540455) by GoProMAX3M via Mapillary CC BY-SA 4.0. Fitted corners, removed center stripes and added the westbound stop sign. Curb agreement rose from 68.6% and 65.9% to 100% both ways. Road lettering, stop line, parking and facades remain open.

Bret Harte Terrace at Francisco 25532000. [East](https://www.mapillary.com/app/?pKey=419140206164555) by WavyPanels via Mapillary CC BY-SA 4.0. Used raw GPS as the computed camera was inside a block. Survey stops ten metres up Bret Harte. Survey to game agreement rose from 95.4% to 100%, reverse from 75.8% to 80.6%. Still open. Separately, retain the split at 35077000 pending reconciliation of the straight survey with [street imagery](https://www.mapillary.com/app/?pKey=814099733151885).

Baker 0064783. Compared [front](https://www.mapillary.com/app/?pKey=464889892370255), [north](https://www.mapillary.com/app/?pKey=201591725604172) and [south](https://www.mapillary.com/app/?pKey=163121706413354) by GoProMAX3M, Mapillary CC BY-SA 4.0, June 2022. Retained 14.27 m roof elevation against 14.07 m sampled. Gable setback, recessed entrance and driveway remain approximate. No signoff.

Baker 0154947. Compared [front](https://www.mapillary.com/app/?pKey=195061619683523) by GoProMAX3M and [north](https://www.mapillary.com/app/?pKey=541871680594294) by WavyPanels via Mapillary CC BY-SA 4.0. Kept surveyed height. Verify entry depth, driveway paving and roof. No verified count change.

Baker 0157356. Compared [front](https://www.mapillary.com/app/?pKey=3368587476716089) and [north](https://www.mapillary.com/app/?pKey=692113878900324) by GoProMAX3M and [south](https://www.mapillary.com/app/?pKey=541871680594294) by WavyPanels via Mapillary CC BY-SA 4.0. Rebuilt two bays and the entrance. Roof and setback checks remain open. No verified count change.

Baker corner home 0150512. Compared [Baker](https://www.mapillary.com/app/?pKey=692113878900324), [Francisco](https://www.mapillary.com/app/?pKey=1214932152711782) and [corner](https://www.mapillary.com/app/?pKey=549439390377556) by GoProMAX3M, June 2022, Mapillary CC BY-SA 4.0. Kept mapped height. Verify roof outline, ground-floor details behind shrubs and the gate setback. No verified building added.
| Polk and Francisco | 1,605 | 0 | Fitted four corners and crossings. |

## Diller Building on Third

At the [Helen Diller Family Cancer Research Building](http://127.0.0.1:5175/blocks.html#060750607012011), horizontal sunshades, a recessed entrance and a stepped glass wing replace the repeated window grid. The roof profile follows the elevation survey.

Diller laboratories ([before](../public/audit/changes/dillerlab-before.png), [after](../public/audit/changes/dillerlab-after.png)) · Diller at Mission Bay Boulevard South ([before](../public/audit/changes/dillerend-before.png), [after](../public/audit/changes/dillerend-after.png))

## 1700 Owens at 16th

At [1700 Owens](http://127.0.0.1:5175/blocks.html#060750607013015), the glass entrance and the low service deck replace a stock apartment facade. The 16th Street views retain the matching wall photographs.

1700 Owens entrance ([before](../public/audit/changes/owensentry-before.png), [after](../public/audit/changes/owensentry-after.png)) · 1700 Owens loading deck ([before](../public/audit/changes/owensdock-before.png), [after](../public/audit/changes/owensdock-after.png))

## Mission Bay housing and Gene Friend Way

On [Gene Friend Way east of Fourth](http://127.0.0.1:5175/blocks.html#060750607012014), the game now keeps traffic out of the pedestrian plaza. The four housing wings have stepped roofs, distinct bays and a recessed shopfront. The 17 views show three wings. The fourth still needs a direct photograph.

Gene Friend Way ([before](../public/audit/changes/friendwalk-before.png), [after](../public/audit/changes/friendwalk-after.png)) · Housing on Third ([before](../public/audit/changes/thirdhousing-before.png), [after](../public/audit/changes/thirdhousing-after.png)) · UCSF Lane ([before](../public/audit/changes/lanehousing-before.png), [after](../public/audit/changes/lanehousing-after.png))

## UCSF Medical Center south of 16th

At [UCSF Medical Center](http://127.0.0.1:5175/blocks.html#060750226002004), a missing wing of Bakar now reaches 16th near Third. Gateway and the stepped hospital wings have separate roofs and recesses. The survey tile groups the connected buildings into one open record. The checks covered 22 matched street views, 17 walking routes and six roof probes.

Bakar at Third ([before](../public/audit/changes/bakarcorner-before.png), [after](../public/audit/changes/bakarcorner-after.png)) · Gateway on Fourth ([before](../public/audit/changes/gatewayfourth-before.png), [after](../public/audit/changes/gatewayfourth-after.png))

## Green to Vallejo between Battery and Front

On [Green to Vallejo between Battery and Front](http://127.0.0.1:5175/blocks.html#060750105001006), six of eight buildings passed. All 37 approaches and eight sidewalk runs passed in the game. The audit covers 31 views, including nine panoramas shared with the block across Vallejo.

Warehouse doors ([before](../public/audit/changes/greenrolls-before.png), [after](../public/audit/changes/greenrolls-after.png)) · Blade sign ([before](../public/audit/changes/greenblade-before.png), [after](../public/audit/changes/greenblade-after.png)) · Front Street ([before](../public/audit/changes/frontsolar-before.png), [after](../public/audit/changes/frontsolar-after.png))

## One Maritime Plaza at Washington and Davis

At [One Maritime Plaza](http://127.0.0.1:5175/blocks.html#060750105002009), 26 photographed views of one garage showed ribbed concrete, open bays and a roof garden. Moving the corner out of the landing reduced the worst west crossing error from 18.31 m to under 3 cm. The fitted Davis width is 9.82 m. Three crossings now run to the adjusted curbs. Washington and Davis (30056000) improved from 71.9% and 68.2% to 83.1% and 78.3% in the two directions of the curb comparison. The park edge differs from the city outline. This intersection and the Davis Court plaza remain open.

Washington at Davis ([before](../public/audit/changes/daviswashwall-before.png), [after](../public/audit/changes/daviswashwall-after.png)) · Washington entrance ([before](../public/audit/changes/washgaragebay-before.png), [after](../public/audit/changes/washgaragebay-after.png)) · Davis service entrance ([before](../public/audit/changes/davisslot-before.png), [after](../public/audit/changes/davisslot-after.png)) · Clay Street garage exit ([before](../public/audit/changes/claybay-before.png), [after](../public/audit/changes/claybay-after.png))

## Vallejo to Broadway between Battery and Front

Between [Vallejo, Front, Broadway and Battery](http://127.0.0.1:5175/blocks.html#060750105001012), 29 panoramas cover eight buildings. Five passed. The public garage on Front has its open bay and a separate door, and the Battery vehicle court is recessed. The pub sign reflects August 2021. A December 2022 image shows boarding and current occupancy is unknown.

Vallejo and Battery ([before](../public/audit/changes/vallejoservice-before.png), [after](../public/audit/changes/vallejoservice-after.png)) · 840 Battery ([before](../public/audit/changes/battery840lobby-before.png), [after](../public/audit/changes/battery840lobby-after.png)) · Historic pub front on Vallejo ([before](../public/audit/changes/vallejopub-before.png), [after](../public/audit/changes/vallejopub-after.png)) · Vallejo arches ([before](../public/audit/changes/vallejoarchrow-before.png), [after](../public/audit/changes/vallejoarchrow-after.png)) · Public parking on Front ([before](../public/audit/changes/frontpublicgarage-before.png), [after](../public/audit/changes/frontpublicgarage-after.png))

## Mission Hall between Fourth and Third

At [UCSF Mission Hall](http://127.0.0.1:5175/blocks.html#060750607012015), the southeast wing that covered a garden is gone. Two stepped wings, concrete fins and a glass atrium now face 16th Street. The public walk under the Fourth Street overhang is open. All 19 comparisons refer to one building. It remains open for the Fourth Street and Campus Way views.

Fourth and 16th ([before](../public/audit/changes/missionfourth-before.png), [after](../public/audit/changes/missionfourth-after.png)) · Plaza on 16th ([before](../public/audit/changes/missionentry-before.png), [after](../public/audit/changes/missionentry-after.png)) · Mission Hall court ([before](../public/audit/changes/missionatrium-before.png), [after](../public/audit/changes/missionatrium-after.png)) · Mission Hall from Third ([before](../public/audit/changes/missionthird-before.png), [after](../public/audit/changes/missionthird-after.png))

## Battery at Pacific and Broadway

On [Battery, Broadway, Front and Pacific](http://127.0.0.1:5175/blocks.html#060750105001017), restored the missing tower beside the saloon and corrected the Battery court and Front Street entrances. Fifteen comparisons from 14 panoramas added four passes. The two historic tower footprints represent one structure. Only the clearly visible wing passed.

Pacific beside the Old Ship Saloon ([before](../public/audit/changes/pacificbronze-before.png), [after](../public/audit/changes/pacificbronze-after.png)) · 750 Battery ([before](../public/audit/changes/battery750-before.png), [after](../public/audit/changes/battery750-after.png)) · 747 Front ([before](../public/audit/changes/front747-before.png), [after](../public/audit/changes/front747-after.png)) · 733 Front at Pacific ([before](../public/audit/changes/pacificpair733-before.png), [after](../public/audit/changes/pacificpair733-after.png))

## Pacific between Webster and Buchanan

On [Pacific Avenue from Webster to Buchanan](http://127.0.0.1:5175/blocks.html#060750132003000), 35 comparisons added nine first inspections and five passes. The brick corner, ivory apartments, narrow white and cream houses and green apartments have distinct entrances and rooflines. All 354 walking targets and 24 wall stops passed. Four records stay open.

Webster brick corner ([before](../public/audit/changes/pacificwebsterbrick-before.png), [after](../public/audit/changes/pacificwebsterbrick-after.png)) · Ivory apartments on Pacific ([before](../public/audit/changes/pacificwebsterivory-before.png), [after](../public/audit/changes/pacificwebsterivory-after.png)) · White bay on Pacific ([before](../public/audit/changes/pacificwhitebay-before.png), [after](../public/audit/changes/pacificwhitebay-after.png)) · Cream parapet near Buchanan ([before](../public/audit/changes/pacificcreambay-before.png), [after](../public/audit/changes/pacificcreambay-after.png)) · Green apartments near Buchanan ([before](../public/audit/changes/pacificgreenbay-before.png), [after](../public/audit/changes/pacificgreenbay-after.png))

## UCSF Mission Bay and Koret Quad

At [Koret Quad](http://127.0.0.1:5175/#koret-quad), 36 street comparisons cover four [inventory footprints](http://127.0.0.1:5175/blocks.html#060750607012013). Genentech and Byers share one record, and Rutter and the garage share another. Rock Hall and Sandler have separate records. All four remain open. The [campus review](ucsf-mission-bay.md) covers the evidence, supplemental Weill model, unverified details and walks.

## Ellsworth below Powhattan

On [west](http://127.0.0.1:5175/blocks.html#060750252003005) and [east Ellsworth below Powhattan](http://127.0.0.1:5175/blocks.html#060750252003006), six more fronts now follow the 2023 photographs and measured roof heights. Four passed all five checks. All 13 approaches returned within 10 mm. Walked 27.22 m west and 22.78 m east in both directions.

Blue entry below Powhattan ([before](../public/audit/changes/ellsworthblueentry-before.png), [after](../public/audit/changes/ellsworthblueentry-after.png)) · Cedar entrance on Ellsworth ([before](../public/audit/changes/ellsworthcedar-before.png), [after](../public/audit/changes/ellsworthcedar-after.png)) · Ellsworth attic lights ([before](../public/audit/changes/ellsworthplum-before.png), [after](../public/audit/changes/ellsworthplum-after.png)) · Hipped roof below Powhattan ([before](../public/audit/changes/ellsworthhip-before.png), [after](../public/audit/changes/ellsworthhip-after.png))

## Davis Court from Jackson to Washington

At [west Davis Court](http://127.0.0.1:5175/blocks.html#060750105003000) and [the east arcade](http://127.0.0.1:5175/blocks.html#060750105002007), 13 street comparisons cover two shops and two towers. The 2023 laser survey puts the main roofs at 80.43 and 70.33 m. Replaced the asphalt spur with a delivery apron, pavers and the fountain, and added the elevated bridge. All 36 walk targets cleared within 3 cm. The citywide curb rescore moved Jackson and Davis from 92.2% and 75.3% to 100% in both directions. Washington improved from 55.1% to 68.2% on the game side and the plaza end from 41.3% to 81.9%. Both remain below tolerance. No new five-check passes.

Grocery arcade on Jackson ([before](../public/audit/changes/davissafeway-before.png), [after](../public/audit/changes/davissafeway-after.png)) · Davis Court fountain ([before](../public/audit/changes/davisplaza-before.png), [after](../public/audit/changes/davisplaza-after.png)) · Coffee shop at Davis ([before](../public/audit/changes/daviscoffee-before.png), [after](../public/audit/changes/daviscoffee-after.png)) · Davis Court from Jackson ([before](../public/audit/changes/davisbridge-before.png), [after](../public/audit/changes/davisbridge-after.png))

## Pacific between Buchanan and Laguna

On [north Pacific from Buchanan to Laguna](http://127.0.0.1:5175/blocks.html#060750132004004), compared eight buildings across 31 views. Six passed. Correcting the wall return on Buchanan cleared the five failed movement targets. Tested both directions on 129 m of Pacific, 9 m of Buchanan and 24 m of Laguna, including three stair approaches.

Rounded bay on Pacific ([before](../public/audit/changes/pacificroundbay-before.png), [after](../public/audit/changes/pacificroundbay-after.png)) · Paired bays on Pacific ([before](../public/audit/changes/pacificiron-before.png), [after](../public/audit/changes/pacificiron-after.png)) · Pink house on Pacific ([before](../public/audit/changes/pacificpink-before.png), [after](../public/audit/changes/pacificpink-after.png)) · Pacific at Laguna ([before](../public/audit/changes/pacificrib-before.png), [after](../public/audit/changes/pacificrib-after.png))

## Battery north of Pacific

At [west Battery](http://127.0.0.1:5175/blocks.html#060750105001018) and [east Battery](http://127.0.0.1:5175/blocks.html#060750105001017), 11 photographs and 2023 laser profiles support four passes. The game stopped within 2 cm of all 33 targets. Tested four sidewalk stretches in both directions. The gap beside the Old Ship Saloon still needs the newer residential building visible in the [2025 view](https://www.mapillary.com/app/?pKey=1453972512316575).

701 Battery Street ([before](../public/audit/changes/battery701-before.png), [after](../public/audit/changes/battery701-after.png)) · Canopy on Battery ([before](../public/audit/changes/batterycanopy-before.png), [after](../public/audit/changes/batterycanopy-after.png)) · Old Ship Saloon ([before](../public/audit/changes/oldshipsaloon-before.png), [after](../public/audit/changes/oldshipsaloon-after.png)) · Brick offices on Battery ([before](../public/audit/changes/batterybrick-before.png), [after](../public/audit/changes/batterybrick-after.png))

## Upper Ellsworth gables and bays

Along [west Ellsworth](http://127.0.0.1:5175/blocks.html#060750252003005) and [east Ellsworth](http://127.0.0.1:5175/blocks.html#060750252003006), ten more houses now follow the 2023 photographs and measured roof profiles. Four passed. All 20 approaches returned within 12 mm. Walked both directions on 29.97 m of the west sidewalk and 44.44 m on the east.

Upper Ellsworth timber deck ([before](../public/audit/changes/ellsworthdeck-before.png), [after](../public/audit/changes/ellsworthdeck-after.png)) · Narrow Ellsworth gable ([before](../public/audit/changes/ellsworthbrown-before.png), [after](../public/audit/changes/ellsworthbrown-after.png)) · Ellsworth twin aqua bays ([before](../public/audit/changes/ellsworthaqua-before.png), [after](../public/audit/changes/ellsworthaqua-after.png)) · Ellsworth double gable ([before](../public/audit/changes/ellsworthdouble-before.png), [after](../public/audit/changes/ellsworthdouble-after.png))

## Pacific between Laguna and Octavia

On [north Pacific from Laguna to Octavia](http://127.0.0.1:5175/blocks.html#060750131022005), matched seven fronts in 31 street views. Four passed all five checks. Tested 302 travel points within 36 mm and 19 stops including the three uphill garage approaches and the Octavia gate.

Three arches on Pacific ([before](../public/audit/changes/pacifictriplearc-before.png), [after](../public/audit/changes/pacifictriplearc-after.png)) · Pacific stair screen ([before](../public/audit/changes/pacificscreen-before.png), [after](../public/audit/changes/pacificscreen-after.png)) · Pacific porch gate ([before](../public/audit/changes/pacificporchgate-before.png), [after](../public/audit/changes/pacificporchgate-after.png)) · 2090 Pacific ([before](../public/audit/changes/pacific2090-before.png), [after](../public/audit/changes/pacific2090-after.png))

## Ellsworth above Eugenia

On [west Ellsworth](http://127.0.0.1:5175/blocks.html#060750252003005) and [east Ellsworth](http://127.0.0.1:5175/blocks.html#060750252003006), compared nine homes to the October 2023 street images and checked the roof heights against laser returns. Six passed. All 19 approaches returned within 11 mm. Walked 37.37 m on the west sidewalk and 29.70 m on the east in both directions.

Ochre door on Ellsworth ([before](../public/audit/changes/ellsworthochre-before.png), [after](../public/audit/changes/ellsworthochre-after.png)) · Blue gable on Ellsworth ([before](../public/audit/changes/ellsworthgable-before.png), [after](../public/audit/changes/ellsworthgable-after.png)) · Green portico on Ellsworth ([before](../public/audit/changes/ellsworthgreen-before.png), [after](../public/audit/changes/ellsworthgreen-after.png))

## Broadway from Sansome to Battery

On [Broadway between Sansome and Battery](http://127.0.0.1:5175/blocks.html#060750105001018), both records passed after 12 street comparisons. Tested 36 approaches, repeated 24 on Sansome and walked 23.60 m of Sansome, 86.96 m of Broadway and 41.38 m of Battery in both directions. The first 20 m beside 840 now rise about 22 cm. Both original return probes cleared. A separate test against the wall caught after 4.9 m and cleared with 43 cm of steering toward the center.

799 Battery ([before](../public/audit/changes/battery799-before.png), [after](../public/audit/changes/battery799-after.png)) · 755 Battery ([before](../public/audit/changes/battery755-before.png), [after](../public/audit/changes/battery755-after.png)) · 255 Broadway ([before](../public/audit/changes/broadway255-before.png), [after](../public/audit/changes/broadway255-after.png)) · Beside 840 Sansome ([before](../public/audit/changes/sansomegap-before.png), [after](../public/audit/changes/sansomegap-after.png))

## East Sansome at Pacific

At [east Sansome and Pacific](http://127.0.0.1:5175/blocks.html#060750105001018), matched three buildings in seven street views. Three passed the five exterior checks. Tested 24 approaches, 63.90 m of Sansome and 23.63 m of Pacific in both directions. The first 8.7 m of the passage beside 840 are clear, but two longer returns from 20.47 m caught on the wall.

840 Sansome ([before](../public/audit/changes/sansome840-before.png), [after](../public/audit/changes/sansome840-after.png)) · 394 Pacific ([before](../public/audit/changes/pacific394-before.png), [after](../public/audit/changes/pacific394-after.png)) · Sansome office entrance ([before](../public/audit/changes/sansomerecess-before.png), [after](../public/audit/changes/sansomerecess-after.png))

## North Pacific from Octavia to Gough

On [Pacific between Octavia and Gough](http://127.0.0.1:5175/blocks.html#060750131022004), matched five houses to 16 street views. Two passed all five checks. Tested 190 movements, including 75 m of sidewalk in both directions and 27 m under the balcony. Shifted the sapling out of the garage approach.

Pacific stone base ([before](../public/audit/changes/pacificstonebase-before.png), [after](../public/audit/changes/pacificstonebase-after.png)) · Red door on Pacific ([before](../public/audit/changes/pacificredstairs-before.png), [after](../public/audit/changes/pacificredstairs-after.png))

## Upper Nevada and the Powhattan corners

On [east Nevada](http://127.0.0.1:5175/blocks.html#060750252003011) and [west Nevada](http://127.0.0.1:5175/blocks.html#060750252003010), rebuilt the last six houses below Powhattan. Three passed the five checks. Moving the red corner back 1.2 m cleared the east landing. All ten longer crossing probes now travel 15.96 m or more with under 14 mm of sideways drift. Retested eleven approaches and both sidewalks.

Red Powhattan corner ([before](../public/audit/changes/powhattanred-before.png), [after](../public/audit/changes/powhattanred-after.png)) · Nevada door hood ([before](../public/audit/changes/nevadahood-before.png), [after](../public/audit/changes/nevadahood-after.png)) · Yellow hip on Nevada ([before](../public/audit/changes/nevadahip-before.png), [after](../public/audit/changes/nevadahip-after.png)) · Blue projection on Nevada ([before](../public/audit/changes/nevadamint-before.png), [after](../public/audit/changes/nevadamint-after.png))

## Vista North and the Front Street drive

At [Vista North](http://127.0.0.1:5175/blocks.html#060750105003000), the tower now has an open arcade and the drive has a smaller glazed booth. The [Gateway gallery](https://thegateway.com/gallery/) and 15 street views informed the residential and retail treatment. All 46 walks on the four crossings, sidewalks, arcades and drive finished within 3 cm of their endpoints. The 28 m outside sidewalk, 29 m covered walkway and both sides of the booth are clear. No new five-check approvals.

Vista North on Jackson ([before](../public/audit/changes/vistawalk-before.png), [after](../public/audit/changes/vistawalk-after.png)) · The booth at the end of Front ([before](../public/audit/changes/vistabooth-before.png), [after](../public/audit/changes/vistabooth-after.png)) · East side of the drive ([before](../public/audit/changes/vistadrive-before.png), [after](../public/audit/changes/vistadrive-after.png)) · Vista North from Front ([before](../public/audit/changes/vistatower-before.png), [after](../public/audit/changes/vistatower-after.png))

## West Sansome between Pacific and Broadway

On [Sansome from Pacific to Broadway](http://127.0.0.1:5175/blocks.html#060750106002008), six buildings passed the five checks in nine views from eight street photographs. Five were new, and the sixth resolved the Broadway corner. Tested 29 approaches and walked 87.94 m of Sansome, 21.79 m of Pacific and 28.24 m of Broadway in both directions.

825 Sansome ([before](../public/audit/changes/sansome825-before.png), [after](../public/audit/changes/sansome825-after.png)) · Uphill garage shutter ([before](../public/audit/changes/sansomeshutter-before.png), [after](../public/audit/changes/sansomeshutter-after.png)) · Sansome fire escape ([before](../public/audit/changes/sansomewestescape-before.png), [after](../public/audit/changes/sansomewestescape-after.png)) · Sansome balconies ([before](../public/audit/changes/sansomebalcony-before.png), [after](../public/audit/changes/sansomebalcony-after.png))

## Powhattan and the Nevada steps

At [Nevada and Powhattan](http://127.0.0.1:5175/blocks.html#060750252003010), restored the downhill crossing, lowered the two curb landings and retained the planted stair uphill. Ten 15.62 m walks cleared the ramps with at most 13 mm sideways drift. Continuing straight instead of turning along the sidewalk ran into the east corner house.

Nevada south crossing ([before](../public/audit/changes/nevadalines-before.png), [after](../public/audit/changes/nevadalines-after.png))

## Jackson Street at Front and Davis

At [Front and Jackson](http://127.0.0.1:5175/blocks.html#060750105001019), removed a bulge from the end of Front and restored the 12.8 m curb span east to Davis. Adjusted two crosswalk lengths. The two directions of the one-metre curb check improved from 75.5% and 70.2% to 100% and 100% at Front. Davis improved from 69.8% and 55.5% to 92.2% and 75.3%. Tested four crossings in both directions on three lines each.

Jackson across Front ([before](../public/audit/changes/jacksonspan-before.png), [after](../public/audit/changes/jacksonspan-after.png))

## Pacific Avenue from Gough to Franklin

On [Pacific from Gough to Franklin](http://127.0.0.1:5175/blocks.html#060750131014002), checked six buildings in 33 street views and 360 movement samples. Three passed all five checks. Set back the tower wall to clear the Gough sidewalk where four checks had failed. The [assessor block book](https://sfplanninggis.org/BlockBooks/AssessorBlock0576.pdf#page=2) supports the 1896 address and condominium use.

1896 Pacific ([before](../public/audit/changes/pacific1896-before.png), [after](../public/audit/changes/pacific1896-after.png)) · Twin garages on Pacific ([before](../public/audit/changes/pacificshutters-before.png), [after](../public/audit/changes/pacificshutters-after.png)) · Pink bays on Pacific ([before](../public/audit/changes/pacificpinkbay-before.png), [after](../public/audit/changes/pacificpinkbay-after.png))

## Harris’s on Van Ness

At [Harris’s on Van Ness](http://127.0.0.1:5175/blocks.html#060750110021002), the wall extended 1.29 m beyond the surveyed line. Set it back and checked eight existing views. The uphill walk extends 16.81 m farther. Four routes and returns each cleared 75.55 m or more. On the west side of Van Ness, corrected an excessive roof ridge height and refreshed ten existing comparisons. Neither change adds to coverage.

Harris’s uphill sidewalk ([before](../public/audit/changes/harriswidth-before.png), [after](../public/audit/changes/harriswidth-after.png))

## Southwest arcade at Jackson and Front

At the [southwest corner of Jackson and Front](http://127.0.0.1:5175/blocks.html#060750105003000), checked four building records from 11 angles. Two passed all five checks. Tested 25 approaches to glass, doors and piers. Walked 47.43 m inside and outside along Jackson, 41.13 m inside the Front arcade and 39.58 m outside, in both directions.

Front Street arcade ([before](../public/audit/changes/frontarcade-before.png), [after](../public/audit/changes/frontarcade-after.png)) · 205 Jackson ([before](../public/audit/changes/jackson205-before.png), [after](../public/audit/changes/jackson205-after.png)) · Jackson covered walk ([before](../public/audit/changes/jacksonwalk-before.png), [after](../public/audit/changes/jacksonwalk-after.png))

## Nevada approaching Powhattan

On [west Nevada](http://127.0.0.1:5175/blocks.html#060750252003010) and [east Nevada](http://127.0.0.1:5175/blocks.html#060750252003011), rebuilt the next eight houses. Three passed all five checks. Tested 15 approaches including a 2.02 m stair rise. Walked both directions over 33.88 m of west sidewalk and 30.80 m on the east.

Nevada diamond pediment ([before](../public/audit/changes/nevadapediment-before.png), [after](../public/audit/changes/nevadapediment-after.png)) · Nevada entrance rails ([before](../public/audit/changes/nevadagreenrail-before.png), [after](../public/audit/changes/nevadagreenrail-after.png)) · Nevada cream bow ([before](../public/audit/changes/nevadabow-before.png), [after](../public/audit/changes/nevadabow-after.png)) · Nevada peach bay ([before](../public/audit/changes/nevadapeach-before.png), [after](../public/audit/changes/nevadapeach-after.png))

## Front and Battery between Pacific and Jackson

Between [Front, Jackson, Battery and Pacific](http://127.0.0.1:5175/blocks.html#060750105001019), compared eight buildings from twelve angles. Seven passed all five checks. Tested 50 approaches and returns and both directions of the four sidewalks, 87.35 m each on Front and Battery and 87.55 m on Pacific and Jackson.

Koret Building on Front ([before](../public/audit/changes/frontkoret-before.png), [after](../public/audit/changes/frontkoret-after.png)) · Four arches on Front ([before](../public/audit/changes/frontfan-before.png), [after](../public/audit/changes/frontfan-after.png)) · Factory windows on Front ([before](../public/audit/changes/frontgrids-before.png), [after](../public/audit/changes/frontgrids-after.png)) · 344 Jackson ([before](../public/audit/changes/jackson344-before.png), [after](../public/audit/changes/jackson344-after.png)) · Battery Street return ([before](../public/audit/changes/batteryservice-before.png), [after](../public/audit/changes/batteryservice-after.png))

## Pacific Avenue between Franklin and Van Ness

On [north Pacific from Franklin to Van Ness](http://127.0.0.1:5175/blocks.html#060750131013004), compared eight fronts in 37 distinct views. Four passed all five checks. The live walk covered 120 m of Pacific both ways at two speeds, 29.25 m of Franklin and 42 m on Van Ness. Reached and withdrew from 17 doors, gates and garages including four stair approaches.

Blue corner on Franklin ([before](../public/audit/changes/pacificfranklinblue-before.png), [after](../public/audit/changes/pacificfranklinblue-after.png)) · 1770 Pacific ([before](../public/audit/changes/pacific1770-before.png), [after](../public/audit/changes/pacific1770-after.png)) · Pacific stone arch ([before](../public/audit/changes/pacificstonearch-before.png), [after](../public/audit/changes/pacificstonearch-after.png)) · Apartment stair on Pacific ([before](../public/audit/changes/pacificaptstair-before.png), [after](../public/audit/changes/pacificaptstair-after.png))

## Twin gables on Van Ness

On [Van Ness between Broadway and Pacific](http://127.0.0.1:5175/blocks.html#060750110021002), compared eight angles from seven panoramas. The 2023 USGS returns put both peaks at 59.65 m and the flat roof at 56.28 m. Moving the wall 1.44 m back cleared the approach to 0013595. The unsteered uphill walk from z −588 at x −1157.1 advanced from 35.41 m to 58.96 m before the next obstruction. Three parallel lines cleared more than 75 m both ways. Checked the entrance and the two planters with returns within 1.5 cm.

Van Ness twin gables ([before](../public/audit/changes/vannessgables-before.png), [after](../public/audit/changes/vannessgables-after.png)) · Recess between planters ([before](../public/audit/changes/vannessplanters-before.png), [after](../public/audit/changes/vannessplanters-after.png))

## West Nevada below Powhattan

On [west Nevada](http://127.0.0.1:5175/blocks.html#060750252003010) and [east Nevada](http://127.0.0.1:5175/blocks.html#060750252003011), rebuilt eight houses below Powhattan from October 2023 street views. Four passed all five checks. Reached and returned from 17 door and garage approaches. Walked both directions along 31.33 m of the west sidewalk and 38.57 m on the east.

Nevada diamond grille ([before](../public/audit/changes/nevadadiamond-before.png), [after](../public/audit/changes/nevadadiamond-after.png)) · Nevada stair landing ([before](../public/audit/changes/nevadayellow-before.png), [after](../public/audit/changes/nevadayellow-after.png)) · Nevada mesh gate ([before](../public/audit/changes/nevadamesh-before.png), [after](../public/audit/changes/nevadamesh-after.png)) · Nevada tiled bays ([before](../public/audit/changes/nevadatile-before.png), [after](../public/audit/changes/nevadatile-after.png))

## West Van Ness south of Vallejo

At [Vallejo and Van Ness](http://127.0.0.1:5175/blocks.html#060750131013000), three matched directions and 402 elevation returns inside footprint 0175871 showed utility cabinets. Replaced the nine-metre building and its map outline. A 325-tick walk along the sidewalk improved from 6.42 to 15.85 m southbound and from 5.30 to 16.02 m northbound. The camera now looks past the cabinets to 0015065. Neither record gets a building pass.

Vallejo utility cabinets ([before](../public/audit/changes/vannessutility-before.png), [after](../public/audit/changes/vannessutility-after.png))

## Van Ness apartment below Broadway

On [Van Ness below Broadway](http://127.0.0.1:5175/blocks.html#060750110021002), checked apartment 0007417 from five angles. One registered view supports the five checks. Four guided walks cleared 77 m with less than 2.7 cm of endpoint error. The unsteered 17.95 m approach drifted up to 22.2 cm. One longer unsteered path at x −1157.1 still catches on 0013595. The contact is outside the repaired building.

Paired bays on Van Ness ([before](../public/audit/changes/vannesspaired-before.png), [after](../public/audit/changes/vannesspaired-after.png))

## Van Ness just south of Broadway

On [Van Ness south of Broadway](http://127.0.0.1:5175/blocks.html#060750110021002), compared two buildings in eight street views. Ground-level walls sit behind the projecting bays. The east walk at x −1157.8 previously stopped at z −574.29. Both directions now clear more than 75 m. Both entrances were checked. One building passed all five checks. The Broadway storefront and two tighter walking lines remain open.

Van Ness recessed entry ([before](../public/audit/changes/vannessrecess-before.png), [after](../public/audit/changes/vannessrecess-after.png)) · Broadway corner stairs ([before](../public/audit/changes/vannessarch-before.png), [after](../public/audit/changes/vannessarch-after.png))

## Van Ness at Vallejo toward Green

On [Van Ness between Broadway and Green](http://127.0.0.1:5175/blocks.html#060750130011007), compared nine angles against seven panoramas. The old median survey conflicts with the completed transit lanes. Used 2023 laser returns for six roofs and the railings, and kept the surveyed outer curb positions. Both 43 m platform aisles are passable in both directions over a 2.07 m grade change. Tested four crossings in both directions. Broadway passes the one-metre curb comparison at 96.0% and 90.8%. Vallejo and Green remain open. No building passes were awarded.

Vallejo boarding islands ([before](../public/audit/changes/vallejostop-before.png), [after](../public/audit/changes/vallejostop-after.png)) · Vallejo from Broadway ([before](../public/audit/changes/vallejolanes-before.png), [after](../public/audit/changes/vallejolanes-after.png)) · Van Ness at Green ([before](../public/audit/changes/greenbus-before.png), [after](../public/audit/changes/greenbus-after.png))

## Lyon plaque flight at Vallejo

At the [Lyon Street Steps](http://127.0.0.1:5175/blocks.html#060750132002005), two independent high-resolution views show 14 risers below the plaque, with 13 treads between the landings. Dividing the surveyed drop evenly gives a modeled 15.64 cm rise. Four game walks up and down both sides cleared all 56 segments within 5.5 cm. Four camera pairs were checked. Other flights need independent counts. No building passes added.

Lyon plaque flight ([before](../public/audit/changes/lyonrisers-before.png), [after](../public/audit/changes/lyonrisers-after.png))

## Van Ness at Pacific

On [Van Ness at Pacific](http://127.0.0.1:5175/blocks.html#060750110021002), recovered about four metres of sidewalk on each side toward Broadway. Separated the original 18 m roadway strokes into 11.88 and 11.85 m widths measured between curbs. Tested both sidewalks, a median line, and two crossings each way. A path 1.1 m inside the east curb clears over 75 m both ways. An uphill path closer to the facades still catches near z −574. Curb agreement at Pacific rose from 43.5% and 68.7% to 91.0% and 89.0%. Both Pacific and Broadway remain open. No building passes added.

Van Ness sidewalk ([before](../public/audit/changes/harrissidewalk-before.png), [after](../public/audit/changes/harrissidewalk-after.png))

## Custom House Place

At [Custom House Place](http://127.0.0.1:5175/blocks.html#060750611012011), removed the simulated through route and curb parking. Measured both 5.34 m driveway returns and the width of Washington east to Battery. Tested both sidewalks for over 41 m each way and stopped at each gate from two approaches. Both mouths now match 100% of the survey samples and 93.3% of the modeled curb samples within a metre. Battery at Washington reached 98.6% and 97.7%. The private interior remains approximate. No building checks awarded.

Jackson gate ([before](../public/audit/changes/customjackson-before.png), [after](../public/audit/changes/customjackson-after.png)) · Washington gate ([before](../public/audit/changes/customwashington-before.png), [after](../public/audit/changes/customwashington-after.png))

## Pacific from Van Ness to Polk

On [Pacific from Van Ness to Polk](http://127.0.0.1:5175/blocks.html#060750110021002), compared seven new buildings in 33 street views. Five passed all five checks. Tested 253 movements including walking and running 117 m both ways, 13 entrance checks and the drive at 1630. The game previously blocked the sidewalk with a solid canopy. The drive is modeled only as far as the observed rear wall. Signs reflect their photo dates.

Harris’s on Pacific ([before](../public/audit/changes/harrispacific-before.png), [after](../public/audit/changes/harrispacific-after.png)) · Paired office entrances ([before](../public/audit/changes/pacificportals-before.png), [after](../public/audit/changes/pacificportals-after.png)) · 1630 Pacific ([before](../public/audit/changes/pacific1630-before.png), [after](../public/audit/changes/pacific1630-after.png)) · White house on Pacific ([before](../public/audit/changes/pacificwhite-before.png), [after](../public/audit/changes/pacificwhite-after.png)) · Star Glass ([before](../public/audit/changes/pacificstarglass-before.png), [after](../public/audit/changes/pacificstarglass-after.png))

## Sansome and Jackson toward Battery

On [Jackson between Sansome and Battery](http://127.0.0.1:5175/blocks.html#060750611012000), eight buildings were compared in ten street views and five passed all five checks. Tested 35 approaches, the three sidewalks both ways for 60.55, 87.85 and 57.80 m, and 26.4 m of the passage at 710–712 Sansome. Passage depth beyond that point remains uncertain.

712 Sansome ([before](../public/audit/changes/sansome712-before.png), [after](../public/audit/changes/sansome712-after.png)) · White fire escape ([before](../public/audit/changes/sansomeescape-before.png), [after](../public/audit/changes/sansomeescape-after.png)) · 350 Jackson ([before](../public/audit/changes/jackson350-before.png), [after](../public/audit/changes/jackson350-after.png))

## Powhattan from Bradford to Peralta

On [north Powhattan](http://127.0.0.1:5175/blocks.html#060750251002011) and the [opposite frontage](http://127.0.0.1:5175/blocks.html#060750251003001), rebuilt five homes and verified three from October 2023 photos. Tested eight approaches and returns including a 2.50 m stair climb. Walked 23.45 m on the north and 31.72 m on the south in each direction. Trees and fencing obscure two entrances.

Powhattan olive siding ([before](../public/audit/changes/powhattanolive-before.png), [after](../public/audit/changes/powhattanolive-after.png)) · Powhattan brick piers ([before](../public/audit/changes/powhattancream-before.png), [after](../public/audit/changes/powhattancream-after.png)) · Powhattan gate ([before](../public/audit/changes/powhattangray-before.png), [after](../public/audit/changes/powhattangray-after.png)) · Blue stair landing ([before](../public/audit/changes/powhattanblue-before.png), [after](../public/audit/changes/powhattanblue-after.png))

## Bradford, Esmeralda and Peralta

At [Bradford, Esmeralda and Peralta](http://127.0.0.1:5175/blocks.html#060750251002004), restored the missing east crossing and moved the curbs to follow the city survey. Junction 21105000 now passes both directions of the one-metre curb test, up from 60.8% and 53.1% to 100% and 95%. Cleared a parking space and walked the crosswalk on three lines in both directions. At adjacent junction 21107000 both measures improved but remain below tolerance.

Esmeralda crosswalk ([before](../public/audit/changes/esmeraldapaint-before.png), [after](../public/audit/changes/esmeraldapaint-after.png))

## North Esmeralda at Bradford

At [Esmeralda and Bradford](http://127.0.0.1:5175/blocks.html#060750251002004), rebuilt five fronts and verified three. Checked 16 approaches, each return and 45.64 m of sidewalk in both directions after correcting the curb. The two outer houses have partly hidden doors.

Cream sliders ([before](../public/audit/changes/esmeraldacream-before.png), [after](../public/audit/changes/esmeraldacream-after.png)) · White fire escapes ([before](../public/audit/changes/esmeraldawhite-before.png), [after](../public/audit/changes/esmeraldawhite-after.png)) · Esmeralda red garages ([before](../public/audit/changes/esmeraldaslate-before.png), [after](../public/audit/changes/esmeraldaslate-after.png)) · Mint cottage ([before](../public/audit/changes/esmeraldagreen-before.png), [after](../public/audit/changes/esmeraldagreen-after.png))

## 1580 Pacific at Polk

At [1580 Pacific](http://127.0.0.1:5175/blocks.html#060750110021001), replaced the former store and open lot with the [completed six-story project](https://data.sf.gov/resource/i98e-djp9.json?permit_number=201912129356). Matched the [planning elevations and plans](https://commissions.sfplanning.org/cpcpackets/2018-008259CUASHD.pdf#page=63) to 2023 laser returns. The podium sits at 57.66 m, the main roof at 72.90 m and the core near 75.91 m. Tested nine approaches and walked both sidewalks in both directions. Compared seven angles from six August 2025 images. Only the two with the same building at the center before and after enter the ledger. The other five originally looked through the empty lot. Adjusting for photo position drift moved cameras up to 10.5 m along Polk. No pass pending clearer Pacific views.

1580 Pacific ([before](../public/audit/changes/polk1580-before.png), [after](../public/audit/changes/polk1580-after.png)) · North Polk shopfront ([before](../public/audit/changes/polknorthshop-before.png), [after](../public/audit/changes/polknorthshop-after.png)) · Polk display window ([before](../public/audit/changes/polkcorner-before.png), [after](../public/audit/changes/polkcorner-after.png))

## Washington at Sansome

At [Washington and Sansome](http://127.0.0.1:5175/blocks.html#060750611012010), compared four more sites in ten views. Two Sansome fronts passed all five checks. Walked 39.65 m through the arcade in both directions and checked Washington, Hotaling and Sansome. All 24 approaches and 14 route checks passed. The arcade width and inner doors remain estimates. The game route implies no right of access.

550 Washington ([before](../public/audit/changes/washington550-before.png), [after](../public/audit/changes/washington550-after.png)) · 500 Washington ([before](../public/audit/changes/washingtonarcade-before.png), [after](../public/audit/changes/washingtonarcade-after.png)) · Sansome blue storefront ([before](../public/audit/changes/sansomeblue-before.png), [after](../public/audit/changes/sansomeblue-after.png)) · 619 Sansome ([before](../public/audit/changes/sansome619-before.png), [after](../public/audit/changes/sansome619-after.png))

## North Pacific from Polk to Larkin

On [Pacific from Polk to Larkin](http://127.0.0.1:5175/blocks.html#060750110021001), checked eight buildings in 28 views from 25 panoramas. Seven were first inspections and four passed all five checks. Tested 249 movements including 21 entrances, gates and garages. Matched the four primary views to the ends of the facades, with residuals up to 0.19 m. Shop signs reflect the photo dates.

Reliable Auto Body ([before](../public/audit/changes/reliableautobody-before.png), [after](../public/audit/changes/reliableautobody-after.png)) · Twin awnings ([before](../public/audit/changes/pacificdoublehood-before.png), [after](../public/audit/changes/pacificdoublehood-after.png)) · 1546 Pacific ([before](../public/audit/changes/pacific1546-before.png), [after](../public/audit/changes/pacific1546-after.png)) · Blue garage ([before](../public/audit/changes/pacificbluegarage-before.png), [after](../public/audit/changes/pacificbluegarage-after.png)) · Larkin corner ([before](../public/audit/changes/larkindiagonal-before.png), [after](../public/audit/changes/larkindiagonal-after.png))

## Morrell Place

At [Pacific](http://127.0.0.1:5175/blocks.html#060750110021003), the lane has two sidewalks and a 2.59 m road. The restaurant now has a gray base, vents and three window rows on Morrell. The rear window spacing is approximate. Rechecked three Pacific views and two alley angles. The pole, basement details and curb fit remain open.

Morrell Place ([before](../public/audit/changes/morrellside-before.png), [after](../public/audit/changes/morrellside-after.png), [GoProMAX3M on Mapillary, June 9, 2022](https://www.mapillary.com/app/?pKey=667451894852989))

## Bradford at Powhattan

At [Bradford and Powhattan](http://127.0.0.1:5175/blocks.html#060750251003001), rebuilt the five uphill fronts on the east side from October 2023 street photographs and laser measurements. Restored space for the sidewalk beside the charcoal house. Tested ten approaches and 42.71 m in both directions. All five remain open for obscured entry details.

Charcoal corner ([before](../public/audit/changes/powhattancharcoal-before.png), [after](../public/audit/changes/powhattancharcoal-after.png)) · Shingled front ([before](../public/audit/changes/bradfordbrownhouse-before.png), [after](../public/audit/changes/bradfordbrownhouse-after.png)) · Slate stair ([before](../public/audit/changes/bradfordslatestair-before.png), [after](../public/audit/changes/bradfordslatestair-after.png))

## Montgomery at Washington

At [Montgomery and Washington](http://127.0.0.1:5175/blocks.html#060750611012007), compared nine additional buildings in 11 views. Six passed all five checks. Tested 33 entrances and 12 paths along Montgomery, Washington, Jackson and Hotaling. Fitted two more lamp positions to 2023 laser returns. The planters are approximate. No new credit for 463 Jackson.

730 Montgomery ([before](../public/audit/changes/montgomery730-before.png), [after](../public/audit/changes/montgomery730-after.png)) · Canessa Printing ([before](../public/audit/changes/canessaprinting-before.png), [after](../public/audit/changes/canessaprinting-after.png)) · Montgomery bank ([before](../public/audit/changes/montgomerybank-before.png), [after](../public/audit/changes/montgomerybank-after.png)) · Washington arches ([before](../public/audit/changes/washingtonbank-before.png), [after](../public/audit/changes/washingtonbank-after.png)) · High Horse ([before](../public/audit/changes/highhorse-before.png), [after](../public/audit/changes/highhorse-after.png))

## North Pacific from Larkin to Hyde

On Pacific from [Larkin](http://127.0.0.1:5175/blocks.html#060750110021000) past [Morrell](http://127.0.0.1:5175/blocks.html#060750110021003) to Hyde, compared 15 buildings in 34 views from 31 panoramas. Nine passed all five checks. Adjusted tree positions, stair geometry and roof heights. Tested 369 movements along 123 m of sidewalk, including approaches to 29 closed entrances. Aligned cameras with visible wall seams to correct position drift of 2.40 to 5.67 m.

Larkin landing ([before](../public/audit/changes/larkinstairs-before.png), [after](../public/audit/changes/larkinstairs-after.png)) · Morrell corner ([before](../public/audit/changes/morrellwhite-before.png), [after](../public/audit/changes/morrellwhite-after.png)) · Mint arches ([before](../public/audit/changes/mintarches-before.png), [after](../public/audit/changes/mintarches-after.png)) · Pink frontage ([before](../public/audit/changes/pacificpinkgate-before.png), [after](../public/audit/changes/pacificpinkgate-after.png)) · 1408 Pacific ([before](../public/audit/changes/pacific1408-before.png), [after](../public/audit/changes/pacific1408-after.png))

## Pacific and Jackson crossings

At [Hyde and Pacific](http://127.0.0.1:5175/blocks.html#060750110023000), adjusted the width of Hyde, restored the yellow crossings and kept the sidewalks open. Four new curb checks pass within one metre at Hyde and Balance. Checked the approaches, both sides of Hyde for at least 80 m each way and 43 m into Burgoyne and back. Both ends of Hotaling, Morrell at Pacific and Burgoyne at Pacific remain below the curb threshold. No building checks awarded for these street changes.

Hyde yellow crossings ([before](../public/audit/changes/hydepaint-before.png), [after](../public/audit/changes/hydepaint-after.png)) · Balance sidewalks ([before](../public/audit/changes/balancecurbs-before.png), [after](../public/audit/changes/balancecurbs-after.png)) · Burgoyne entrance ([before](../public/audit/changes/burgoynewalk-before.png), [after](../public/audit/changes/burgoynewalk-after.png)) · Larkin north crossing ([before](../public/audit/changes/larkinpaint-before.png), [after](../public/audit/changes/larkinpaint-after.png))

## South Ripley west of Alabama

On [Ripley west of Alabama](http://127.0.0.1:5175/blocks.html#060750252002008), checked nine houses against nine matched views. One passed all five checks. Walked 76.85 m each way and reached 20 stops and returned. The other eight remain open for obscured entrances or incomplete views.

Alabama corner ([before](../public/audit/changes/ripleywhitecorner-before.png), [after](../public/audit/changes/ripleywhitecorner-after.png)) · Diamond garage ([before](../public/audit/changes/ripleydiamond-before.png), [after](../public/audit/changes/ripleydiamond-after.png)) · Tiled Ripley front ([before](../public/audit/changes/ripleytiles-before.png), [after](../public/audit/changes/ripleytiles-after.png))

## Jackson from Hotaling to Sansome

Between [Hotaling](http://127.0.0.1:5175/blocks.html#060750611012007), [Balance](http://127.0.0.1:5175/blocks.html#060750611012010) and [Sansome](http://127.0.0.1:5175/blocks.html#060750611012009), compared eight buildings in 12 views. Seven passed. Tested all 30 approaches and 20 directional walks, including three paths each on Balance and Hotaling. Added two lamps at the surveyed globe locations and two planters whose positions are approximate.

Hotaling lamps ([before](../public/audit/changes/hotalinglamps-before.png), [after](../public/audit/changes/hotalinglamps-after.png)) · Aesop facade ([before](../public/audit/changes/jacksonapothecary-before.png), [after](../public/audit/changes/jacksonapothecary-after.png)) · 435 Jackson ([before](../public/audit/changes/jackson435-before.png), [after](../public/audit/changes/jackson435-after.png)) · Sansome arches ([before](../public/audit/changes/sansomearches-before.png), [after](../public/audit/changes/sansomearches-after.png)) · Black balcony ([before](../public/audit/changes/jacksonblackbalcony-before.png), [after](../public/audit/changes/jacksonblackbalcony-after.png))

## North Pacific from Hyde to Leavenworth

On [Pacific between Hyde and Leavenworth](http://127.0.0.1:5175/blocks.html#060750110022002), 40 views from 37 panoramas cover the 17 buildings on this block. Rebuilt the grocery corner with the red transit shelter, 1368 Pacific and the residential approaches. Passed 424 movement checks, including 32 stops and both routes around the shelter. Eleven fronts passed all five checks.

Hyde grocery ([before](../public/audit/changes/hydecorner-before.png), [after](../public/audit/changes/hydecorner-after.png)) · 1368 Pacific ([before](../public/audit/changes/pacific1368-before.png), [after](../public/audit/changes/pacific1368-after.png)) · Folding grille ([before](../public/audit/changes/pacificfolding-before.png), [after](../public/audit/changes/pacificfolding-after.png)) · Braced bays ([before](../public/audit/changes/pacificbaybraces-before.png), [after](../public/audit/changes/pacificbaybraces-after.png)) · Recessed glass ([before](../public/audit/changes/pacificrecess-before.png), [after](../public/audit/changes/pacificrecess-after.png))

## South Ripley west of Peralta

On [Ripley west of Peralta](http://127.0.0.1:5175/blocks.html#060750251002004), compared eight houses against September 2016 photos and the 2023 roof survey. Tested 18 approaches and 121 m uphill and downhill. Two buildings passed all five checks. The height of the red garage apron is approximate, about 0.9 m above the measured driveway.

Ripley galleries ([before](../public/audit/changes/ripleygallery-before.png), [after](../public/audit/changes/ripleygallery-after.png)) · Ripley blue gable ([before](../public/audit/changes/ripleygable-before.png), [after](../public/audit/changes/ripleygable-after.png)) · Ripley arch ([before](../public/audit/changes/ripleyarch-before.png), [after](../public/audit/changes/ripleyarch-after.png))

## Stockton at Jackson

At [Stockton and Jackson](http://127.0.0.1:5175/blocks.html#060750113001000), restored two block widths to 14.71 m north and 14.68 m south, moved five walls clear of the sidewalk, adjusted four crosswalks and updated the car routes. Tested ten entrances and both sides of each block for at least 78 m in both directions. The citywide comparison now finds both Jackson and Pacific within tolerance at Stockton. Washington remains open. These are street corrections only.

Crossing Stockton ([before](../public/audit/changes/stocktonacross-before.png), [after](../public/audit/changes/stocktonacross-after.png))

## Jackson from Montgomery to Balance

From [Montgomery to Balance on Jackson](http://127.0.0.1:5175/blocks.html#060750611012008), checked 13 views of seven fronts, 26 stops and returns and both directions on Jackson and Gold (88 m each), Montgomery and Balance (23 m each). Six fronts passed all five checks.

Zimmermann ([before](../public/audit/changes/jacksonzimmermann-before.png), [after](../public/audit/changes/jacksonzimmermann-after.png)) · White doors on brick ([before](../public/audit/changes/jacksonwhitedoors-before.png), [after](../public/audit/changes/jacksonwhitedoors-after.png)) · Montgomery corner ([before](../public/audit/changes/jacksonpediment-before.png), [after](../public/audit/changes/jacksonpediment-after.png))

## North Pacific between Jones and Taylor

On [Pacific from Jones to Taylor](http://127.0.0.1:5175/blocks.html#060750108002007), 31 views from 30 panoramas covered 14 fronts. Median alignment error across 22 controls fell from 1.17 m to 0.40 m. At 1120 a stair blocked the first walk. Extended its run by 42 cm and passed all 294 movement checks, including 38 approaches, 12 raised entries and the 130 m route both ways. Eleven buildings passed all five checks.

1120 Pacific ([before](../public/audit/changes/pacific1120-before.png), [after](../public/audit/changes/pacific1120-after.png)) · Three red doors ([before](../public/audit/changes/pacificredthree-before.png), [after](../public/audit/changes/pacificredthree-after.png)) · Rounded pink bay ([before](../public/audit/changes/pacificrounded-before.png), [after](../public/audit/changes/pacificrounded-after.png)) · Gold arches ([before](../public/audit/changes/pacificgoldpair-before.png), [after](../public/audit/changes/pacificgoldpair-after.png)) · 1126–1130 Pacific ([before](../public/audit/changes/pacific1126-before.png), [after](../public/audit/changes/pacific1126-after.png))

## Franconia lower lane

Along the [Franconia lower lane](http://127.0.0.1:5175/blocks.html#060750251002006), rebuilt five more houses and the rail between street and lower access. Reached nine stops and walked at least 50 m each way on the sidewalk and 37 m on the lower lane. No camera center could be confirmed, so none was counted as verified.

Franconia sage arch ([before](../public/audit/changes/franconiaarch-before.png), [after](../public/audit/changes/franconiaarch-after.png)) · Square projecting bays ([before](../public/audit/changes/franconiasolar-before.png), [after](../public/audit/changes/franconiasolar-after.png))

## Stockton north of Jackson

On [Stockton from Pacific to Jackson](http://127.0.0.1:5175/blocks.html#060750611021000), 2023 USGS ground points separate the east sidewalk from a sunken courtyard. Corrected 18 terrain rows and the market awning and counters. The 4.85 m approach that dropped 1.22 m now rises 0.19 m. All eight approaches on the three frontages rose 0.14 to 0.21 m and allowed a return of at least 7.39 m. Walked 34 m each way on Stockton. No new building sign-offs.

Produce counters ([before](../public/audit/changes/stocktongrade-before.png), [after](../public/audit/changes/stocktongrade-after.png))

## North Pacific between Leavenworth and Jones

On [the north side of Pacific between Leavenworth and Jones](http://127.0.0.1:5175/blocks.html#060750108002006), checked 16 buildings with 32 views from 27 panoramas. At 23 visible seams the median alignment error along the street fell from 1.80 to 0.26 m after camera registration. Walked and ran both ways over 128 m. All 253 movement checks passed, including 35 approaches and five raised entrances. Twelve buildings passed all five checks.

Twin yellow bays ([before](../public/audit/changes/pacificyellowpair-before.png), [after](../public/audit/changes/pacificyellowpair-after.png)) · Paired landing doors ([before](../public/audit/changes/pacificpairedentry-before.png), [after](../public/audit/changes/pacificpairedentry-after.png)) · Brick arches ([before](../public/audit/changes/pacificbrickentry-before.png), [after](../public/audit/changes/pacificbrickentry-after.png)) · Black window trim ([before](../public/audit/changes/pacificsteel-before.png), [after](../public/audit/changes/pacificsteel-after.png)) · Fire escape landing ([before](../public/audit/changes/pacificfire-before.png), [after](../public/audit/changes/pacificfire-after.png))

## Jackson from Beckett to Kearny

On [Jackson between Beckett and Kearny](http://127.0.0.1:5175/blocks.html#060750611011000), matched 17 views to ten buildings. Converted 0166961 to a suspended marquee and removed the false house at 0174487 in front of two recessed shops. Checked 37 stops and returns and walked both ways on Jackson (94 m), Beckett (20 m) and Kearny (45 m). Eight buildings passed all five checks.

Theater marquee ([before](../public/audit/changes/jacksonstage-before.png), [after](../public/audit/changes/jacksonstage-after.png)) · Jackson at Beckett ([before](../public/audit/changes/jacksoncafe-before.png), [after](../public/audit/changes/jacksoncafe-after.png)) · North East Medical Services ([before](../public/audit/changes/jacksonnems-before.png), [after](../public/audit/changes/jacksonnems-after.png)) · Kearny shop row ([before](../public/audit/changes/kearnynoodles-before.png), [after](../public/audit/changes/kearnynoodles-after.png))

## East Franconia south of Samoset

On [east Franconia south of Samoset](http://127.0.0.1:5175/blocks.html#060750251002006), matched seven homes to September 2016 street views. Reached and backed away from all 13 doors, gates and garages, tested both stairways and walked 52 m each way. One home passed all five checks.

Charcoal shingles ([before](../public/audit/changes/franconiaplanter-before.png), [after](../public/audit/changes/franconiaplanter-after.png)) · Orange clapboard ([before](../public/audit/changes/franconiaochre-before.png), [after](../public/audit/changes/franconiaochre-after.png)) · Mint siding ([before](../public/audit/changes/franconiamint-before.png), [after](../public/audit/changes/franconiamint-after.png))

## North of Pacific

The [north approach on Jones](http://127.0.0.1:5175/blocks.html#060750108003003) now measures 11.58 m at Pacific and 11.54 m north of Bernard. Taylor measures 10.80 m from Pacific to Bernard and Leavenworth measures 11.60 m from Lynch to Bernard. Source centerlines remain in place. The curb survey puts the Jones and Taylor centers about 0.8 m off those lines. Moving the center would squeeze the sidewalk at 0013953. Three tree positions on Jones were adjusted to clear the new gutter. One simulated parking position was lost. The north crossings retain parallel lines on Jones and stripes on Taylor. All 476 sidewalk targets passed on eight paths in both directions at 2.85 and 5.5 m/s. The smallest clearance from the traced player center to a gutter was 0.56 m. The player radius is 0.32 m. Jones at Broadway, Burgoyne at Pacific, the east crossing at Jones and the exact ramp positions need additional work.

Jones at Pacific ([before](../public/audit/changes/jonesnorth-before.png), [after](../public/audit/changes/jonesnorth-after.png))

## Duncombe Alley at Jackson

At [Jackson and Duncombe](http://127.0.0.1:5175/blocks.html#060750611021000) the north curb continues across the mouth, with a gate about 3.7 m behind it. Three straight lines cleared the right passage both ways. The full 42 m route needs steering on the return, where an unsteered walk clips the east wall. Thirteen shop approaches, six sidewalk walks and the 104 m Jackson walk passed. Corrected the plaque to 756 from two close views. Rechecked all fourteen prior views and added two angles without counting the same buildings again.

Duncombe gate ([before](../public/audit/changes/duncombeleaf-before.png), [after](../public/audit/changes/duncombeleaf-after.png)) · Duncombe sidewalk ([before](../public/audit/changes/duncombefoot-before.png), [after](../public/audit/changes/duncombefoot-after.png))

## East Peralta between Samoset and Esmeralda

On [east Peralta from Samoset to Esmeralda](http://127.0.0.1:5175/blocks.html#060750251002005), matched twelve houses against September 2016 views. Two passed all five checks. Tested 24 approaches and returns, walked the 90 m sidewalk around the palms in both directions and reproduced all fourteen views on the other side unchanged.

Mint balcony ([before](../public/audit/changes/peraltamint-before.png), [after](../public/audit/changes/peraltamint-after.png)) · Gray corner house ([before](../public/audit/changes/peraltatile-before.png), [after](../public/audit/changes/peraltatile-after.png))

## Pacific at Jones

At [Pacific and Jones](http://127.0.0.1:5175/blocks.html#060750108003003), eight matched views and the 2023 survey place the lower walls behind the bays. All 216 Pacific sidewalk targets now pass, including the last obstruction beside Phoenix Terrace. Walked and ran the corner both ways, stopping at ten recessed openings. The three exterior gates are visible but the inner doors and details of two smaller openings remain unresolved, so 0004592 stays open. Four neighboring comparisons were replayed with the new corner.

Four Pacific garages ([before](../public/audit/changes/jonesgarages-before.png), [after](../public/audit/changes/jonesgarages-after.png)) · Jones entrance ([before](../public/audit/changes/jonesgate-before.png), [after](../public/audit/changes/jonesgate-after.png)) · Corner tower ([before](../public/audit/changes/jonesturret-before.png), [after](../public/audit/changes/jonesturret-after.png)) · Uphill entrance ([before](../public/audit/changes/jonesplums-before.png), [after](../public/audit/changes/jonesplums-after.png))

## Pacific west of Jones

On [Pacific west of Jones](http://127.0.0.1:5175/blocks.html#060750108002008), 26 matched views covered thirteen buildings. Of 342 sidewalk targets, 157 passed before and all 342 passed after lifting projections and restoring the ground walls. A further 278 movement checks passed, including walks and runs over 120 m each way, 36 stops and returns, and five stairs. Eight buildings passed all five checks.

Golden City Building Supply ([before](../public/audit/changes/goldencitysupply-before.png), [after](../public/audit/changes/goldencitysupply-after.png)) · Arch and steps ([before](../public/audit/changes/pacificportal-before.png), [after](../public/audit/changes/pacificportal-after.png)) · Window bands ([before](../public/audit/changes/pacificstrips-before.png), [after](../public/audit/changes/pacificstrips-after.png)) · Low garage ([before](../public/audit/changes/pacificlow-before.png), [after](../public/audit/changes/pacificlow-after.png)) · Ochre bays ([before](../public/audit/changes/pacificochre-before.png), [after](../public/audit/changes/pacificochre-after.png))

## Jackson east of Stockton

On [Jackson east of Stockton](http://127.0.0.1:5175/blocks.html#060750611021000), matched 14 cameras to ten buildings and reached 38 openings or counters. Retraced Jackson, Stockton, Pontiac, Duncombe and Jason in both directions. Seven buildings passed the five facade and approach checks. The alley gate and pavement received a separate follow-up. At the produce market, measured samples rise by 0.15 m across three metres while the terrain falls 0.64 m.

734 Jackson ([before](../public/audit/changes/jacksontrading-before.png), [after](../public/audit/changes/jacksontrading-after.png)) · 756 Jackson ([before](../public/audit/changes/jackson756-before.png), [after](../public/audit/changes/jackson756-after.png)) · Photo Focus ([before](../public/audit/changes/stocktonphoto-before.png), [after](../public/audit/changes/stocktonphoto-after.png)) · Filmstrip sign ([before](../public/audit/changes/jacksonmovie-before.png), [after](../public/audit/changes/jacksonmovie-after.png))

## West Peralta between Ripley and Esmeralda

On [west Peralta from Ripley to Esmeralda](http://127.0.0.1:5175/blocks.html#060750251002004), fourteen fronts now follow the 2016 street photos and 2023 roof heights. In-game checks reached 30 entrances or garages and traversed 105 m of sidewalk both ways. Three homes passed all five checks. Photo positions were adjusted by 2.27 to 9.31 m to align the walls.

Powder-blue garage ([before](../public/audit/changes/peraltapowder-before.png), [after](../public/audit/changes/peraltapowder-after.png)) · Shuttered gable ([before](../public/audit/changes/peraltashutter-before.png), [after](../public/audit/changes/peraltashutter-after.png)) · Paired lights ([before](../public/audit/changes/peraltalantern-before.png), [after](../public/audit/changes/peraltalantern-after.png))

## Pacific on both sides of Phoenix Terrace

On [Pacific at Phoenix Terrace](http://127.0.0.1:5175/blocks.html#060750108003002) ten homes were compared against 20 views, with six passes. Checked 211 movement targets including 25 stops and four landings, with walking and running in both directions. The first 216 sidewalk targets had 79 misses before and one after at the neighboring building 0004592. Phoenix is a pedestrian passage with three entrance steps and a 4.57 m opening at the Pacific curb. The 2023 USGS returns constrain its grade. Step edges are approximate. All 66 checks on the three clear walking lines passed. The obsolete road center at x −375.5 crosses the west house and missed 17 of 22 targets. It is excluded from traffic.

Striped garage ([before](../public/audit/changes/pacificstripe-before.png), [after](../public/audit/changes/pacificstripe-after.png)) · Phoenix gate ([before](../public/audit/changes/phoenixgreen-before.png), [after](../public/audit/changes/phoenixgreen-after.png)) · Phoenix Terrace ([before](../public/audit/changes/phoenixcourt-before.png), [after](../public/audit/changes/phoenixcourt-after.png)) · Gray-green entrance ([before](../public/audit/changes/pacificgray-before.png), [after](../public/audit/changes/pacificgray-after.png)) · Pacific arched stair ([before](../public/audit/changes/pacificarched-before.png), [after](../public/audit/changes/pacificarched-after.png))

## Jackson from Trenton to Stockton

Along [Jackson and Stockton](http://127.0.0.1:5175/blocks.html#060750113001000) 13 camera comparisons covered eight buildings. Only three passed all five checks. The Stockton angle anchors the corner because the Jackson angle missed an independent reference by 1.12 m. Reached 32 entrance and counter targets and retraced Jackson, Stockton, Trenton and Bedford. Centered steering cleared 43 m uphill on Bedford. Some unsteered approaches veer into the east wall.

Trenton produce stand ([before](../public/audit/changes/trentonproduce-before.png), [after](../public/audit/changes/trentonproduce-after.png)) · 818 Jackson ([before](../public/audit/changes/bedford818-before.png), [after](../public/audit/changes/bedford818-after.png)) · Stockton corner market ([before](../public/audit/changes/stocktoncorner-before.png), [after](../public/audit/changes/stocktoncorner-after.png)) · 1117 Stockton ([before](../public/audit/changes/stocktontian-before.png), [after](../public/audit/changes/stocktontian-after.png)) · 1125 Stockton ([before](../public/audit/changes/stocktonwing-before.png), [after](../public/audit/changes/stocktonwing-after.png)) · Stockton seafood counter ([before](../public/audit/changes/stocktonfish-before.png), [after](../public/audit/changes/stocktonfish-after.png))

## East Peralta above Mayflower

On [east Peralta above Mayflower](http://127.0.0.1:5175/blocks.html#060750251002007), seven corrected houses follow the slope. Checked 27 approaches including both sides of the glazed garage, plus the 81.4 m sidewalk in both directions. Only 0136408 and 0116222 have enough entrance detail to pass all five checks.

Lavender siding ([before](../public/audit/changes/peraltalavender-before.png), [after](../public/audit/changes/peraltalavender-after.png)) · Olive siding ([before](../public/audit/changes/peraltaolive-before.png), [after](../public/audit/changes/peraltaolive-after.png)) · Vented gable ([before](../public/audit/changes/peraltavent-before.png), [after](../public/audit/changes/peraltavent-after.png)) · Blue courtyard ([before](../public/audit/changes/peraltayard-before.png), [after](../public/audit/changes/peraltayard-after.png))

## Vicente and Pacific crossing colors

The [September 2024 panorama at 40th Avenue and Vicente](https://www.mapillary.com/app/?pKey=1901752933928629) by marker_geo1 shows yellow bars on all four approaches. The city [renovated South Sunset Clubhouse](https://sfrecpark.org/1663/South-Sunset-Clubhouse-Renovation) after that capture. A new photograph is needed for the glass doors, patio and remaining exterior. In the [August 2021 Pacific view](https://www.mapillary.com/app/?pKey=1043108099764651) by WavyPanels and [2025 Mason panorama](https://www.mapillary.com/app/?pKey=1923313088458824) by marker_geo1, the four bands at Pacific and Mason are yellow as well. All eight crossings were repainted without changing the curb or stripe positions. These street images are on Mapillary under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [Washington view](https://www.mapillary.com/app/?pKey=1042153154368001) by milam from July 2025 was marked blocked because it shows a hedge and the camera points at the wrong building.

40th and Vicente ([before](../public/audit/changes/vicenteyellow-before.png), [after](../public/audit/changes/vicenteyellow-after.png)) · Pacific at Mason ([before](../public/audit/changes/pacificyellow-before.png), [after](../public/audit/changes/pacificyellow-after.png))

## Powell to Trenton via Adele Court

On [Powell and Jackson to Trenton](http://127.0.0.1:5175/blocks.html#060750113001001), six buildings passed across ten views. Checked 22 approaches and five routes each way. Corrected the window over the Powell awning and removed two misplaced trees at the market. Rejected a [Trenton photo lead](https://www.mapillary.com/app/?pKey=2074173623096951) displaced by 978 m because the sign identified the Sutter Street entrance of Holbrook House.

Green awning ([before](../public/audit/changes/powellgreen-before.png), [after](../public/audit/changes/powellgreen-after.png)) · Yellow store sign ([before](../public/audit/changes/powellbaby-before.png), [after](../public/audit/changes/powellbaby-after.png)) · 890 Jackson ([before](../public/audit/changes/jackson890-before.png), [after](../public/audit/changes/jackson890-after.png)) · Adele Court gate ([before](../public/audit/changes/adelegate-before.png), [after](../public/audit/changes/adelegate-after.png)) · Market at Trenton ([before](../public/audit/changes/trentonmarket-before.png), [after](../public/audit/changes/trentonmarket-after.png))

## Pacific north from Himmelmann

Across [nine fronts from Himmelmann to Mason](http://127.0.0.1:5175/blocks.html#060750108002000), 21 paired views supported seven passes. The glass building at 0021155 was 11.4 m too low. Its roof now follows the 2023 laser survey. Mason shop windows reflect August 2025. Checked 22 approaches, six landings and 108.24 m along Pacific and around Mason on foot, walking and running in each direction. All 202 new movement checks and 222 earlier ones passed.

Himmelmann timber bays ([before](../public/audit/changes/pacifichimmeltimber-before.png), [after](../public/audit/changes/pacifichimmeltimber-after.png)) · Central stair ([before](../public/audit/changes/pacificflat-before.png), [after](../public/audit/changes/pacificflat-after.png)) · Red grilles ([before](../public/audit/changes/pacificbar-before.png), [after](../public/audit/changes/pacificbar-after.png)) · Raised glass building ([before](../public/audit/changes/pacificglass-before.png), [after](../public/audit/changes/pacificglass-after.png)) · Shop at Mason ([before](../public/audit/changes/pacificcornerglass-before.png), [after](../public/audit/changes/pacificcornerglass-after.png))

## Peralta uphill from Mayflower

On [Peralta above Mayflower](http://127.0.0.1:5175/blocks.html#060750251002008), eight street fronts follow the hill. Only 0148099 passed all five checks. The 19 approach targets and the 60 m walk each way passed. The other seven inner doors remain unclear and the transitions from driveway to pavement are approximate.

Octagonal panels ([before](../public/audit/changes/peraltaoctagon-before.png), [after](../public/audit/changes/peraltaoctagon-after.png)) · Rose entrance ([before](../public/audit/changes/peraltarosepier-before.png), [after](../public/audit/changes/peraltarosepier-after.png)) · Recessed garage ([before](../public/audit/changes/peraltataupe-before.png), [after](../public/audit/changes/peraltataupe-after.png)) · Blue panels ([before](../public/audit/changes/peraltapane-before.png), [after](../public/audit/changes/peraltapane-after.png))

## East Peralta

Ten homes on [east Peralta](http://127.0.0.1:5175/blocks.html#060750251002007) have corrected entrances, window groups and garages along the hill. Five passed. All 23 stops were reachable, with less than 14 cm of drift on two 83 m walks.

Projecting coral room ([before](../public/audit/changes/peraltacoral-before.png), [after](../public/audit/changes/peraltacoral-after.png)) · Clipped arch ([before](../public/audit/changes/peraltaarch-before.png), [after](../public/audit/changes/peraltaarch-after.png)) · Navy siding ([before](../public/audit/changes/peraltanavy-before.png), [after](../public/audit/changes/peraltanavy-after.png)) · Staggered green bays ([before](../public/audit/changes/peraltatwin-before.png), [after](../public/audit/changes/peraltatwin-after.png)) · Blue corner ([before](../public/audit/changes/peraltablue-before.png), [after](../public/audit/changes/peraltablue-after.png))

## Pacific from Auburn to Mason

On [Pacific from Auburn to Mason](http://127.0.0.1:5175/blocks.html#060750108003000), seven buildings were rebuilt across 16 comparisons. Six passed. Two wall setbacks increased the usable sidewalk from 0.72 and 0.29 m to 2.30 and 2.33 m. The city curb outline implies about 2.08 m at both. All 205 new movement checks passed along with 222 earlier ones. They cover the full 59.36 m approach, both ways at a walk and a run, 15 entrances and three stair landings.

Auburn corner shop ([before](../public/audit/changes/pacificblue-before.png), [after](../public/audit/changes/pacificblue-after.png)) · Pacific red garage ([before](../public/audit/changes/pacificred-before.png), [after](../public/audit/changes/pacificred-after.png)) · Pacific cream bays ([before](../public/audit/changes/pacificcream-before.png), [after](../public/audit/changes/pacificcream-after.png)) · Two bays over the shop ([before](../public/audit/changes/pacificshop-before.png), [after](../public/audit/changes/pacificshop-after.png)) · Mason arch ([before](../public/audit/changes/pacificmasonarch-before.png), [after](../public/audit/changes/pacificmasonarch-after.png))

## Jackson east of Mason

The red gates on 0038673 belong to the [Woh Hei Yuen Playground clubhouse at 922 Jackson](https://sfrecpark.org/facilities/facility/details/Woh-Hei-Yuen-Playground-272). The city lists a clubhouse and community rooms. The [park boundary](https://data.sf.gov/Culture-and-Recreation/Recreation-and-Parks-Properties/gtr9-ntp6) covers 163.46 of its 164.75 square metres (99.2%). Adjacent buildings overlap by at most 14.09 square metres. The playground behind it and the sign still need review.

All 15 fronts on the north side of [Jackson between Mason and Powell](http://127.0.0.1:5175/blocks.html#060750113001003) passed across 21 photo pairs. Compared the photo alignment against a separate wall seam and adjusted five viewpoints to clear the opposite wall. Checked all 46 approaches and walks in both directions on Jackson (126.7 m), Mason (39.4 m), Powell (14.7 m) and John (14 m).

Mason corner ([before](../public/audit/changes/masonochre-before.png), [after](../public/audit/changes/masonochre-after.png)) · Raised bays ([before](../public/audit/changes/jacksonmustard-before.png), [after](../public/audit/changes/jacksonmustard-after.png)) · Glazed garage ([before](../public/audit/changes/jacksonmint-before.png), [after](../public/audit/changes/jacksonmint-after.png)) · Red double gate ([before](../public/audit/changes/jacksonredgate-before.png), [after](../public/audit/changes/jacksonredgate-after.png)) · Jackson at Powell ([before](../public/audit/changes/jacksonpowell-before.png), [after](../public/audit/changes/jacksonpowell-after.png))

## Narrow lanes across the city

The [city survey](city-survey.md#narrow-lanes) explains how we fitted 91 narrow streets and checked all 9,727 locations. No building received a pass for curb alignment.

[Shephard](../public/audit/changes/shephardnorth-after.png) and [Dawson](../public/audit/changes/dawsoncorner-after.png) now have sidewalks where the old 9 m road reached the front walls. Both closed ends passed. Both connections with Mason still need work. [Shephard from the south](https://www.mapillary.com/app/?pKey=1884239095301417), [from the north](https://www.mapillary.com/app/?pKey=186930913885285) and [Dawson](https://www.mapillary.com/app/?pKey=1505595359949265) photographed by GoProMAX3M, June 2022, Mapillary [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## West Peralta

Twelve houses between [Mayflower and Powhattan](http://127.0.0.1:5175/blocks.html#060750251002011) have distinct street fronts. Five passed all checks. All 24 entrance stops and two 106 m sidewalk walks passed. Seven need clearer views of doors, roof details or a terrace.

Six window pairs ([before](../public/audit/changes/peraltasix-before.png), [after](../public/audit/changes/peraltasix-after.png)) · Stepped slate front ([before](../public/audit/changes/peraltaslate-before.png), [after](../public/audit/changes/peraltaslate-after.png)) · Pale green siding ([before](../public/audit/changes/peraltapistachio-before.png), [after](../public/audit/changes/peraltapistachio-after.png)) · Ribbon windows ([before](../public/audit/changes/peraltaplanter-before.png), [after](../public/audit/changes/peraltaplanter-after.png)) · Ochre corner ([before](../public/audit/changes/peraltaochre-before.png), [after](../public/audit/changes/peraltaochre-after.png))

## East walls of the Pacific lanes

Compared wall positions with the [2023 USGS laser survey](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json). The pavement transitions suggest shifting the lanes west by up to 0.82 m relative to the curb survey. We retained the measured widths. The four passing junctions remain within tolerance, now at 96.7% or better in both directions. The two far ends still fail.

Restored ten walls on Auburn, five on Salmon and seven on Himmelmann. Of 185 measured sections used for fitting, 160 now lie within 15 cm of the dominant return, up from six. This measures the fit to the input, not independent street verification. The revised Pacific route ends 2.25 m short of the previous eastern target. Holding the revised routes and curbs fixed, 52 of 222 waypoints failed with the old walls. All passed with the new walls, with a maximum error of 3.3 cm. Two lots east of Auburn still need review.

Mapillary photos ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) include [Auburn](https://www.mapillary.com/app/?pKey=1421779159055472) by milam in July 2025, [Salmon](https://www.mapillary.com/app/?pKey=658319009369905) and [Himmelmann](https://www.mapillary.com/app/?pKey=114815157980008) by GoProMAX3M in June 2022.

## East side of Baker at Vallejo

The corner house is 0024516. The [June 2022 corner photo](https://www.mapillary.com/app/?pKey=815728319707459) and [August 2021 garage photo](https://www.mapillary.com/app/?pKey=4103773213064242) show three bands of dark windows, two garages and a narrow front door. A [view looking down the stair](https://www.sfstairways.com/stairways/baker-street-vallejo-street-to-broadway-east-side/220828-101236.jpg) shows a gray side door with its own landing. The house at the [2448 Baker driveway](https://www.sfstairways.com/stairways/baker-street-vallejo-street-to-broadway-east-side/) is a separate footprint, 0145548. The [crossing photo](https://www.sfstairways.com/stairways/baker-street-vallejo-street-to-broadway-east-side/220828-101253.jpg) shows the single black garage and planted retaining wall beyond the 52nd tread. The last 90 cm of driveway now continue the landing slope. The two stair photographs are by Pierre Maris, August 2022. The gallery does not show enough of the upper house for a complete review. Its upper windows and materials remain approximate.

Vallejo continues past the [white pointed window and covered stair](https://www.mapillary.com/app/?pKey=1186462075191060), the [projecting brown gable](https://www.mapillary.com/app/?pKey=333512308479240) and the [balcony with two cream gables](https://www.mapillary.com/app/?pKey=1136191576789258). The [yellow terrace](https://www.mapillary.com/app/?pKey=195136613075775) now has two dark garage doors and a stair between the garages and the balcony house. The upper garden path and house entrance remain open for a closer view. The Mapillary photographs are by WavyPanels in August 2021 and GoProMAX3M in June 2022 under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [2023 USGS survey](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json) places the corner roof near 83.16 m and the uphill roof near 89.74 m. The garden planting, tree crowns, timber patterns and unphotographed rear elevations are approximations.

All 158 in-game movement checks passed. The route followed the entire east stair on foot and at a run, both ways, and crossed the private driveway to the black garage. Fourteen stops were between 33.2 and 33.3 cm from their target doors. The largest error at an unobstructed waypoint was 6.7 cm. The sidewalk along Vallejo, the covered stair, the short entrance steps, the side landing and the yellow terrace stair were all tested in both directions.

Baker corner windows ([before](../public/audit/changes/bakerglass-before.png), [after](../public/audit/changes/bakerglass-after.png)) · Pointed window ([before](../public/audit/changes/bakerpoint-before.png), [after](../public/audit/changes/bakerpoint-after.png)) · Brown gable ([before](../public/audit/changes/bakerproject-before.png), [after](../public/audit/changes/bakerproject-after.png)) · Balcony rails ([before](../public/audit/changes/bakerrail-before.png), [after](../public/audit/changes/bakerrail-after.png)) · Terrace steps ([before](../public/audit/changes/bakeryellow-before.png), [after](../public/audit/changes/bakeryellow-after.png))

## Jackson to Pacific west of Auburn

On the [block between Jackson and Pacific](http://127.0.0.1:5175/blocks.html#060750108003001) west of Auburn, 18 buildings passed using 31 comparisons. Recessed gates and stairs fit under the projecting window bays. Checked 38 approaches and eight sidewalk routes with reversals, including six stair landings. The walk along the south side of Pacific covered over 63 m each way and the west side of Auburn over 84 m each way. Two Taylor entrances and five mid-block Auburn buildings remain unresolved.

Olive bays on Jackson ([before](../public/audit/changes/jacksonolive-before.png), [after](../public/audit/changes/jacksonolive-after.png)) · Auburn gable ([before](../public/audit/changes/jacksonauburn-before.png), [after](../public/audit/changes/jacksonauburn-after.png)) · Taylor storefront ([before](../public/audit/changes/taylorentry-before.png), [after](../public/audit/changes/taylorentry-after.png)) · Paired entrances ([before](../public/audit/changes/pacificgates-before.png), [after](../public/audit/changes/pacificgates-after.png)) · Pacific corner ([before](../public/audit/changes/pacificauburn-before.png), [after](../public/audit/changes/pacificauburn-after.png))

## Bradford to Powhattan

Nine neighboring houses now follow the slope to [Powhattan](http://127.0.0.1:5175/blocks.html#060750251003009). Four passed. The other five have shadowed doors, tree cover or changes between photographs. All 20 approaches and both directions along 69 m of sidewalk passed, including the turn across the gabled porch.

Gabled porch ([before](../public/audit/changes/bradgable-before.png), [after](../public/audit/changes/bradgable-after.png)) · Lavender corner ([before](../public/audit/changes/powhattancorner-before.png), [after](../public/audit/changes/powhattancorner-after.png)) · Casement window ([before](../public/audit/changes/bradsand-before.png), [after](../public/audit/changes/bradsand-after.png)) · Slate blue front ([before](../public/audit/changes/bradgrille-before.png), [after](../public/audit/changes/bradgrille-after.png))

## Auburn, Salmon and Himmelmann

At [Auburn and Jackson](http://127.0.0.1:5175/blocks.html#060750108003000) the city survey shows 3.66 m between curbs. Across Pacific the two separate alleys measure 3.20 m at Salmon and 2.29 m at Himmelmann. The traffic simulation no longer sends normal cars down these narrow lanes. Six [curb rows](intersection-audit.csv) changed. Auburn at Jackson reached 100% both ways. Auburn, Salmon and Himmelmann at Pacific now measure at least 99.5% both ways. The opposite ends of Salmon and Himmelmann have incomplete city outlines. In the first walk, 99 of 222 waypoints failed, including return trips after contact with a wall. Check building clearances separately. No building or block passes on this evidence alone.

Mapillary photos by milam on July 16, 2025 ([Auburn](https://www.mapillary.com/app/?pKey=1083978693697512), [Jackson](https://www.mapillary.com/app/?pKey=595756596704276)) and GoProMAX3M on June 9, 2022 ([Pacific](https://www.mapillary.com/app/?pKey=540768557510179), [Himmelmann](https://www.mapillary.com/app/?pKey=114815157980008), [Salmon](https://www.mapillary.com/app/?pKey=658319009369905)) are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Cable car barn and Taylor courtyard

On the [cable car barn block](http://127.0.0.1:5175/blocks.html#060750108003005), five more buildings passed using 15 views. The barn has separate museum and service entries along Mason, a chimney and track recesses. The Jackson portal view pointed to a different footprint and was excluded from the count. The first walk caught two steep stairs at Washington and Taylor. Lengthening both runs inside the building let the player reach the landings. All 19 approaches and 10 sidewalk traversals passed with reversals. No clear public view was found for the two rear structures.

Museum entrance ([before](../public/audit/changes/barnmason-before.png), [after](../public/audit/changes/barnmason-after.png)) · Barn service bay ([before](../public/audit/changes/barnservice-before.png), [after](../public/audit/changes/barnservice-after.png)) · Corner pediment ([before](../public/audit/changes/taylorturn-before.png), [after](../public/audit/changes/taylorturn-after.png)) · Fan grille ([before](../public/audit/changes/taylorfanframe-before.png), [after](../public/audit/changes/taylorfanframe-after.png)) · Courtyard arch ([before](../public/audit/changes/taylorcourt-before.png), [after](../public/audit/changes/taylorcourt-after.png)) · Jackson wing ([before](../public/audit/changes/jacksoncourt-before.png), [after](../public/audit/changes/jacksoncourt-after.png))

## West Bradford above the cedar house

On [upper Bradford](http://127.0.0.1:5175/blocks.html#060750251003009), three more houses have corrected siding, windows, garages and gated entries. The [closed red garage](https://www.mapillary.com/app/?pKey=537284453938860) follows a 2016 view. The primary 2023 frame shows it open. All three inner doors are shaded. All three checks stay open.

Green garage ([before](../public/audit/changes/bradgrid-before.png), [after](../public/audit/changes/bradgrid-after.png)) · Red uprights ([before](../public/audit/changes/bradcreamred-before.png), [after](../public/audit/changes/bradcreamred-after.png)) · Diamond lights ([before](../public/audit/changes/bradeight-before.png), [after](../public/audit/changes/bradeight-after.png))

## Baker stairways at Vallejo

[The Baker stairway report](baker-stairs.md) records both routes, the grade fit, the narrow access to 2448 Baker and four matched views. The traffic simulation no longer sends vehicles up a private driveway.

## Mason between Jackson and Washington

On [Mason between Jackson and Washington](http://127.0.0.1:5175/blocks.html#060750108003005), the three fronts visible from the cable car tracks passed in six views. The parcel index places them on Marcy Place behind the houses. On Mason, the player can climb the 2.42 m stair beside the turquoise garage, reach the porch and return within 2 cm of the start. Hidden recess dimensions and trim remain estimates.

Scalloped parapets ([before](../public/audit/changes/masonbluebays-before.png), [after](../public/audit/changes/masonbluebays-after.png)) · Turquoise garage ([before](../public/audit/changes/masoncrossstair-before.png), [after](../public/audit/changes/masoncrossstair-after.png)) · Mail panel ([before](../public/audit/changes/masontanbay-before.png), [after](../public/audit/changes/masontanbay-after.png))

## Uphill on Bradford toward Powhattan

On [Bradford toward Powhattan](http://127.0.0.1:5175/blocks.html#060750251003009), the mint house passed after [two close](https://www.mapillary.com/app/?pKey=497263721315124) [views](https://www.mapillary.com/app/?pKey=306485057662863) clarified the white six-panel door and grille. Three others have corrected roof heights, garages and siding but need more evidence. The sidewalk walk covered 31.87 m downhill and 31.90 m back up a 7.18 m rise.

Weathered boards ([before](../public/audit/changes/bradboard-before.png), [after](../public/audit/changes/bradboard-after.png)) · Coral siding ([before](../public/audit/changes/bradcoral-before.png), [after](../public/audit/changes/bradcoral-after.png)) · Pale grille ([before](../public/audit/changes/bradpale-before.png), [after](../public/audit/changes/bradpale-after.png)) · Cedar siding ([before](../public/audit/changes/bradcedar-before.png), [after](../public/audit/changes/bradcedar-after.png))

## Presidio edge at Lyon

See the [street ends and measured discrepancies](lyon-steps.md#presidio-edge). The closed gate and wooded bank are walkable up to the barrier. These changes count as no additional buildings or closed intersections.

## Bradford at Cortland

At [Bradford and Cortland](http://127.0.0.1:5175/blocks.html#060750251003009), the blue corner house and the downhill white house passed. The uphill entrance remains obscured. The two Cortland façades appear roughly 40–50 pixels to the right of the photograph at 640 pixels wide after fitting surveyed roof breaks. The model follows the measured locations.

Corner siding ([before](../public/audit/changes/bradblue-before.png), [after](../public/audit/changes/bradblue-after.png)) · Shadowed entry ([before](../public/audit/changes/bradshade-before.png), [after](../public/audit/changes/bradshade-after.png)) · Timber door ([before](../public/audit/changes/bradwood-before.png), [after](../public/audit/changes/bradwood-after.png))

## Washington and Taylor homes

On [Washington and Taylor](http://127.0.0.1:5175/blocks.html#060750108003005), eight homes passed. Two angles per home show the turning stair, cream row, garage openings and raised porches. Each home counts once. All 28 walks passed, including four sidewalk traversals, 23 approaches and a climb and descent of the turning stair. Camera alignment is approximate in oblique views. Hidden stair depths, rail profiles and carved details are estimates.

Arched porch ([before](../public/audit/changes/washingtonturn-before.png), [after](../public/audit/changes/washingtonturn-after.png)) · Washington bays ([before](../public/audit/changes/washingtonwest-before.png), [after](../public/audit/changes/washingtonwest-after.png)) · Recessed grille ([before](../public/audit/changes/washingtonmid-before.png), [after](../public/audit/changes/washingtonmid-after.png)) · End of the row ([before](../public/audit/changes/washingtoneast-before.png), [after](../public/audit/changes/washingtoneast-after.png)) · Diamond transoms ([before](../public/audit/changes/taylordiamond-before.png), [after](../public/audit/changes/taylordiamond-after.png)) · Peaked trim ([before](../public/audit/changes/taylorpeak-before.png), [after](../public/audit/changes/taylorpeak-after.png)) · Sage porch ([before](../public/audit/changes/taylorsage-before.png), [after](../public/audit/changes/taylorsage-after.png)) · Blush porch ([before](../public/audit/changes/taylorblush-before.png), [after](../public/audit/changes/taylorblush-after.png))

## Vallejo between Lyon and Baker

On [Vallejo between Lyon and Baker](http://127.0.0.1:5175/blocks.html#060750132002005), two additional houses passed the five building checks. The [white house beside 2460 Lyon](https://www.mapillary.com/app/?pKey=136082585662602) now has its stepped parapet, tall dark glass, recessed grille and wide slatted garage. The [Baker corner](https://www.mapillary.com/app/?pKey=608449906788094) has its dark wraparound balcony and [curved private stair](https://www.mapillary.com/app/?pKey=367100601518428) above the garage. The stair bends around the planted bank to a [raised doorway](https://www.mapillary.com/app/?pKey=666973231710440). Its 5.4 m climb from the sidewalk and the return to Vallejo passed with steering.

All 84 walking checks passed, including the six garage approaches, three entrances reached by stairs, 49.5 m along the western sidewalk and 31 m around the Baker corner in both directions. The [cream house](https://www.mapillary.com/app/?pKey=135958502578378) has two brown garages and a rebuilt turning stair, but the top doorway is in shadow. The [mansard house](https://www.mapillary.com/app/?pKey=204671928587451) has the paired dark doors and stepped wall, but trees obscure the upper entrance. [Construction containers](https://www.mapillary.com/app/?pKey=126083886763944) blocked the fifth property in June 2022. This batch brings the count to three of six together with 2460 Lyon. The straight public Baker stair and the rest of the perimeter remain open.

Tall glass ([before](../public/audit/changes/lyonwhite-before.png), [after](../public/audit/changes/lyonwhite-after.png)) · Turning steps ([before](../public/audit/changes/lyonbrown-before.png), [after](../public/audit/changes/lyonbrown-after.png)) · Mansard roof ([before](../public/audit/changes/lyonmansard-before.png), [after](../public/audit/changes/lyonmansard-after.png)) · Baker corner ([before](../public/audit/changes/lyonbaker-before.png), [after](../public/audit/changes/lyonbaker-after.png))

## Lyon from Broadway to Green

The [Lyon review](lyon-steps.md) shows the stair flights, two returning paths, the garden, the house and the Green approach. Of these, only the house earns a building verification. All three curb comparisons are still open.

## 19th and Church

The [bridge audit](dolores-bridge.md) includes three matched views, the survey fit and the curb results for Church between 18th and 20th. Both park blocks remain open.

## West Bradford toward Cortland

On [west Bradford toward Cortland](http://127.0.0.1:5175/blocks.html#060750251003009), three of four additional homes passed. A [2016 close view](https://www.mapillary.com/app/?pKey=901365327310871) confirms the two doors behind grilles. A 2023 view shows a replacement garage panel on the rust house. The mint house stays open for its lower door.

Iron balcony ([before](../public/audit/changes/bradbalcony-before.png), [after](../public/audit/changes/bradbalcony-after.png)) · Curtained windows ([before](../public/audit/changes/bradsliders-before.png), [after](../public/audit/changes/bradsliders-after.png)) · Diamond gate ([before](../public/audit/changes/bradgreen-before.png), [after](../public/audit/changes/bradgreen-after.png)) · Rust siding ([before](../public/audit/changes/bradred-before.png), [after](../public/audit/changes/bradred-after.png))

## Betty Ann Ong Chinese Recreation Center

At the [Betty Ann Ong Chinese Recreation Center](http://127.0.0.1:5175/blocks.html#060750112001003), nine street comparisons and the [city facility plan](https://sfrecpark.org/DocumentCenter/View/13964/Betty-Ann-Ong-Chinese-Recreation-Center-Features-List) support a glass link, two large wings and a two-level rear yard. The building passed once. Two additional views into the yard are for context. The yard and park stay open.

Mason entry ([before](../public/audit/changes/ongdoors-before.png), [after](../public/audit/changes/ongdoors-after.png)) · Mason tower ([before](../public/audit/changes/ongtower-before.png), [after](../public/audit/changes/ongtower-after.png)) · Washington lobby ([before](../public/audit/changes/ongturn-before.png), [after](../public/audit/changes/ongturn-after.png)) · Gym windows ([before](../public/audit/changes/onggym-before.png), [after](../public/audit/changes/onggym-after.png))

## Bradford below the iron gate

On [Bradford downhill from Powhattan](http://127.0.0.1:5175/blocks.html#060750251003001), all four upper walls now stand 1.23 to 1.66 m behind the footprint edges. Roof elevations step from 39.89 m down to 34.30 m. The [slate house](https://www.mapillary.com/app/?pKey=325824000040144) passed the five checks. A cart hides some garage panels. The other three remain open because the street photos do not resolve the inner doors.

Projecting shade ([before](../public/audit/changes/bradvisor-before.png), [after](../public/audit/changes/bradvisor-after.png)) · Garage fanlights ([before](../public/audit/changes/bradfan-before.png), [after](../public/audit/changes/bradfan-after.png)) · Blue sidelight ([before](../public/audit/changes/bradslate-before.png), [after](../public/audit/changes/bradslate-after.png)) · Low garden wall ([before](../public/audit/changes/bradgate-before.png), [after](../public/audit/changes/bradgate-after.png))

## Noe and Sanchez stair approaches

In [the block between Noe and Sanchez](http://127.0.0.1:5175/blocks.html#060750206021008), both the 20th and Liberty flights ran into traffic. The street photographs show open lanes. Citywide, 129 of 201 mapped flights generated tread centers or railing posts inside the ground road surface. The road clearance check reduced 3,769 such overlaps to zero. This tests game geometry only. It leaves the underlying routes in place. The 11 segments with no remaining room for steps are listed [for follow-up](stair-clearance.md).

20th and Sanchez ([before](../public/audit/changes/sanchezstairs-before.png), [after](../public/audit/changes/sanchezstairs-after.png)) · Liberty and Noe ([before](../public/audit/changes/noestairs-before.png), [after](../public/audit/changes/noestairs-after.png))

## 1151 Washington and the recreation yard

At [1151 Washington](http://127.0.0.1:5175/blocks.html#060750112001003), four comparisons show the current pink finish, garage, barred entry and short front ridge. The 2022 photographs show the older paint and the unobstructed driveway. The 2025 photographs show the new paint. The neighboring recreation building overlapped the garage by nearly a metre. Its footprint now stops at the surveyed wall, leaving the fenced yard clear. Only the house passed all five checks.

1151 Washington ([before](../public/audit/changes/wash1151now-before.png), [after](../public/audit/changes/wash1151now-after.png)) · Washington roofline ([before](../public/audit/changes/wash1151roof-before.png), [after](../public/audit/changes/wash1151roof-after.png))

## East Bradford below Powhattan

On [east Bradford below Powhattan](http://127.0.0.1:5175/blocks.html#060750251003001), all three houses passed the five checks. The blue porch and steep gable replace a false tower, the olive house has a [side entry](https://www.mapillary.com/app/?pKey=3724080921153134) and a second [street angle](https://www.mapillary.com/app/?pKey=663024745919129) shows the ochre door through the iron arch. Two drive aprons initially extended into the lane. The second render confirms both stop on the sidewalk. The gate on the blue house stays open to let the player through.

Picket porch ([before](../public/audit/changes/powpickethome-before.png), [after](../public/audit/changes/powpickethome-after.png)) · Olive return ([before](../public/audit/changes/powolivehome-before.png), [after](../public/audit/changes/powolivehome-after.png)) · Arched ironwork ([before](../public/audit/changes/powironhome-before.png), [after](../public/audit/changes/powironhome-after.png))

## Bradford at the Mayflower stairs

At [Bradford and Mayflower](http://127.0.0.1:5175/blocks.html#060750251002009) a mapped connection carried steps and rails into the street. In the [street view](https://www.mapillary.com/app/?pKey=3601030653550223), the timber steps end in planting behind a continuous sidewalk. The inset and walking route now agree. The measured curb comparison remains open. At Bradford 25.6% of surveyed curb is within one metre of the game. The reverse measure went from 40.3% to 39.2%. At Carver the forward measure stayed at 86.2% and the reverse went from 94.8% to 94.1%. The curb layer includes returns at the foot of the stair where the photo shows continuous pavement.

Clear travel lane ([before](../public/audit/changes/mayflowerlane-before.png), [after](../public/audit/changes/mayflowerlane-after.png)) · Timber steps ([before](../public/audit/changes/mayflowerflight-before.png), [after](../public/audit/changes/mayflowerflight-after.png)) · Downhill planting ([before](../public/audit/changes/mayflowergarden-before.png), [after](../public/audit/changes/mayflowergarden-after.png))

## Pratt Place and upper Stockton

At the [blind end of Pratt Place](http://127.0.0.1:5175/blocks.html#060750113002005) the formerly dark tower now steps back behind a lower pale wall with a vertical row of five windows. The 2023 laser returns put the near roof at 72.81 m and the upper tower at 83.15 m. The Sacramento side has a service gate. Above the Stockton tunnel the arch and three garage doors step downhill, and the next building has a white bay above a pink garage. Seven angles exposed residual differences at all three properties.

End of Pratt ([before](../public/audit/changes/prattdeadend-before.png), [after](../public/audit/changes/prattdeadend-after.png)) · Service gate ([before](../public/audit/changes/prattservice-before.png), [after](../public/audit/changes/prattservice-after.png)) · Stockton bays ([before](../public/audit/changes/prattescapes-before.png), [after](../public/audit/changes/prattescapes-after.png)) · Stockton arch ([before](../public/audit/changes/prattarches-before.png), [after](../public/audit/changes/prattarches-after.png)) · Pink garage ([before](../public/audit/changes/prattpink-before.png), [after](../public/audit/changes/prattpink-after.png))

## West Bradford north of Mayflower

On [west Bradford](http://127.0.0.1:5175/blocks.html#060750251002009) six adjacent homes now follow individual roof heights and street photographs. The garage and entrance no longer share a flat image. The [front](https://www.mapillary.com/app/?pKey=1423683854861242) and [return](https://www.mapillary.com/app/?pKey=7417855764896284) confirm the corner house at Mayflower. It passed all five checks. The elevated wood door next door needed a second pass to lower the stair wall.

Teal bays ([before](../public/audit/changes/westbradteal-before.png), [after](../public/audit/changes/westbradteal-after.png)) · Orange garage ([before](../public/audit/changes/westbradorange-before.png), [after](../public/audit/changes/westbradorange-after.png)) · Diamond inset ([before](../public/audit/changes/westbraddiamond-before.png), [after](../public/audit/changes/westbraddiamond-after.png)) · Third floor ([before](../public/audit/changes/westbradthird-before.png), [after](../public/audit/changes/westbradthird-after.png)) · Turning stair ([before](../public/audit/changes/westbradturn-before.png), [after](../public/audit/changes/westbradturn-after.png)) · Mayflower overhang ([before](../public/audit/changes/westbradcorner-before.png), [after](../public/audit/changes/westbradcorner-after.png))

## California and Pratt Place

At [Pratt Place and California](http://127.0.0.1:5175/blocks.html#060750113002005) a 9 m two-way road ran through the sidewalks. [City curb lines](https://data.sf.gov/d/emxt-b6yg) put the gutters 3.20 m apart. The game now draws the narrow lane without a yellow line or simulated through traffic. Coverage within one metre at California rose from 67.9% and 73.7% to 100% in both directions. At the blind end it rose from zero to 100% of the survey and 93% of the game. Neither curb result establishes a visual pass. The east building had a false corner at ground level. The corrected wall follows the 2023 laser returns and clears the walk. Across the lane the two wings of 840 California flank the canopy.

Pratt Place ([before](../public/audit/changes/prattlane-before.png), [after](../public/audit/changes/prattlane-after.png)) · East grilles ([before](../public/audit/changes/prattgrilles-before.png), [after](../public/audit/changes/prattgrilles-after.png)) · East corner ([before](../public/audit/changes/pratteast-before.png), [after](../public/audit/changes/pratteast-after.png)) · 840 California ([before](../public/audit/changes/pratt840-before.png), [after](../public/audit/changes/pratt840-after.png)) · Pratt canopy ([before](../public/audit/changes/prattwest-before.png), [after](../public/audit/changes/prattwest-after.png))

## Powell canopy and Joice doors

On the [Powell and Joice block](http://127.0.0.1:5175/blocks.html#060750113002004), the last three buildings in the ten-building inventory have new models. Two Powell views show a curved canopy, recessed garage and a stair rising 0.66 m. Two Joice walls now have separate projections and entrances. Both slopes were walkable, with a maximum miss of 3 cm over 34 stops. All ten buildings still have unresolved details.

Powell canopy ([before](../public/audit/changes/powellbrackets-before.png), [after](../public/audit/changes/powellbrackets-after.png)) · Powell steps ([before](../public/audit/changes/powellsteps25-before.png), [after](../public/audit/changes/powellsteps25-after.png)) · Rounded openings ([before](../public/audit/changes/joicerounded-before.png), [after](../public/audit/changes/joicerounded-after.png)) · Joice gable ([before](../public/audit/changes/joicegable-before.png), [after](../public/audit/changes/joicegable-after.png))

## East Bradford north of Mayflower

On [east Bradford](http://127.0.0.1:5175/blocks.html#060750251002008) between Bernal Heights Boulevard and Mayflower, four houses now have separate upper rooms, garages and approaches. The low blue house was missing 3.54 m of height. Its [second view](https://www.mapillary.com/app/?pKey=889797178697355) confirms the yellow door and red steps, and it passed all five checks. Three entrances still need clearer photographs.

Yellow entry ([before](../public/audit/changes/eastbradfordblue-before.png), [after](../public/audit/changes/eastbradfordblue-after.png)) · Blush projection ([before](../public/audit/changes/eastbradfordpink-before.png), [after](../public/audit/changes/eastbradfordpink-after.png)) · Blue shutters ([before](../public/audit/changes/eastbradfordshutters-before.png), [after](../public/audit/changes/eastbradfordshutters-after.png)) · Flowering vine ([before](../public/audit/changes/eastbradfordvine-before.png), [after](../public/audit/changes/eastbradfordvine-after.png))

## Powell and California east of the club

At [850 Powell and around the corner](http://127.0.0.1:5175/blocks.html#060750113002004) I restored a numbered entrance between arches, a sloping row of low windows and the Sacramento garage. On California the brick wall, shop canopy and corner bays now have individual models. The shop and corner sit farther to the right than in their photographs. None of these four earned a pass.

850 Powell ([before](../public/audit/changes/sac850-before.png), [after](../public/audit/changes/sac850-after.png)) · Sacramento garage ([before](../public/audit/changes/sacgarage-before.png), [after](../public/audit/changes/sacgarage-after.png)) · Brick and trees ([before](../public/audit/changes/sacbrick-before.png), [after](../public/audit/changes/sacbrick-after.png)) · Shop canopy ([before](../public/audit/changes/sacred-before.png), [after](../public/audit/changes/sacred-after.png)) · Joice corner ([before](../public/audit/changes/saccorner-before.png), [after](../public/audit/changes/saccorner-after.png))

## West Bradford below Mayflower

Three more homes on [west Bradford](http://127.0.0.1:5175/blocks.html#060750251002010) have distinct fronts. A red garage replaces a window in the taupe house. Its recessed entry sits beside a light planter. The neighboring home has a charcoal gable and grille, and the corner has angled windows and brick planting beds. Roof levels follow the 2023 laser survey. Only the taupe house passed all five checks.

Red garage ([before](../public/audit/changes/bradfordred-before.png), [after](../public/audit/changes/bradfordred-after.png)) · Charcoal gable ([before](../public/audit/changes/bradfordcharcoal-before.png), [after](../public/audit/changes/bradfordcharcoal-after.png)) · Angled windows ([before](../public/audit/changes/bradfordangled-before.png), [after](../public/audit/changes/bradfordangled-after.png))

## Powell from Sacramento to California

On the [next block south of Sacramento](http://127.0.0.1:5175/blocks.html#060750113002004), the University Club walls followed the cornice out to the curb. Moving them to the 2023 laser returns opens the walk between the six trees and the hedge. The model now has an arched entrance, dark canopy, flags and four arches across the California side. The smaller Powell house has a stair. The building at Joice and Sacramento has red service doors, a wide garage and angled bays. All three remain open for review.

West Joice had a 27 cm sidewalk with the two red posts in the lane. The 2023 USGS ground points drop near x 70.95–71.02 in local metres. Moving that curb 70 cm away from the doors opens a walk about 97 cm wide and preserves the garage cut. The 3.15 m lane cannot fit both simulated traffic streams, so this segment no longer spawns two-way traffic. The survey comparison improved in both directions at Sacramento and at California. Both intersections remain open, as do the two affected Pratt Place checks. Three curb records no longer project onto the narrower street.

University Club ([before](../public/audit/changes/clubpowell-before.png), [after](../public/audit/changes/clubpowell-after.png)) · California arches ([before](../public/audit/changes/clubcalifornia-before.png), [after](../public/audit/changes/clubcalifornia-after.png)) · Twin bays ([before](../public/audit/changes/powelltwin-before.png), [after](../public/audit/changes/powelltwin-after.png)) · Joice service doors ([before](../public/audit/changes/joicegarage-before.png), [after](../public/audit/changes/joicegarage-after.png)) · Sacramento bays ([before](../public/audit/changes/joicesac-before.png), [after](../public/audit/changes/joicesac-after.png))

## Bradford west at Mayflower

On [west Bradford at Mayflower](http://127.0.0.1:5175/blocks.html#060750251002010) the original image of the blue house appeared on the neighboring house. Each now has its own facade and doorway. At the corner, the white projection, steps and garage replace a four-window wall. Only the corner passed all five checks.

Mayflower corner ([before](../public/audit/changes/mayflowerwhite-before.png), [after](../public/audit/changes/mayflowerwhite-after.png)) · Bradford planters ([before](../public/audit/changes/mayflowernavy-before.png), [after](../public/audit/changes/mayflowernavy-after.png)) · Bradford rail ([before](../public/audit/changes/mayflowerblue-before.png), [after](../public/audit/changes/mayflowerblue-after.png))

## Bradford above Mayflower

On [east Bradford](http://127.0.0.1:5175/blocks.html#060750251002011), seven house fronts now follow the grade with separate stairs, garage doors and rooflines. The checkered blue gable and its curbside palm passed all five checks. Obstructions in the street photos leave six other buildings open.

Blue gable ([before](../public/audit/changes/bradfordgable-before.png), [after](../public/audit/changes/bradfordgable-after.png)) · Cream gable ([before](../public/audit/changes/bradfordcream-before.png), [after](../public/audit/changes/bradfordcream-after.png)) · Bradford pair ([before](../public/audit/changes/bradfordpair-before.png), [after](../public/audit/changes/bradfordpair-after.png)) · Metal cap ([before](../public/audit/changes/bradfordcap-before.png), [after](../public/audit/changes/bradfordcap-after.png))

## Miller Place and the Powell frontage

A [July 2025 look up Miller Place](https://www.mapillary.com/app/?pKey=616789671465727) by milam (Mapillary, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) shows the concrete lane and brick-red walk by the lobby. The district mesh had a continuous curb across the mouth and 14 trees in the lane. The corrected road follows the 2023 ground returns for approximately 42 m. The car path follows the same bend. Both sidewalks and the lane passed 22 walking checks in both directions, and 84 previous stops still work. The survey ends at the mouth. At Sacramento the fraction of surveyed curb within 1 m of the game rises from 95.3% to 98.1%, but the reverse measure falls from 75.2% to 74.3%. The intersection remains a discrepancy. The blind end lacks survey coverage. The west wall, trees and individual garage cuts still need review.

Lane ([before](../public/audit/changes/millerlane-before.png), [after](../public/audit/changes/millerlane-after.png)) · Lobby ([before](../public/audit/changes/millerapron-before.png), [after](../public/audit/changes/millerapron-after.png))

On the [Clay to Sacramento block](http://127.0.0.1:5175/blocks.html#060750113002003) the YWCA and four neighbors now have distinct doors. The neighboring walls no longer duplicate the canopy or stair. The tower on Miller has garage screens and a separate canopied lobby. The Joice apartment has two bays and a recessed stair. Six of these seven corrections passed the five checks. The yellow house remains partial. The block now has seven passes across ten buildings. Miller Place was checked separately below.

YWCA on Powell ([before](../public/audit/changes/powellywca-before.png), [after](../public/audit/changes/powellywca-after.png)) · Cream stair ([before](../public/audit/changes/powellcream-before.png), [after](../public/audit/changes/powellcream-after.png)) · Arched gate ([before](../public/audit/changes/powellpair-before.png), [after](../public/audit/changes/powellpair-after.png)) · 900 Powell ([before](../public/audit/changes/powell900-before.png), [after](../public/audit/changes/powell900-after.png)) · Sacramento return ([before](../public/audit/changes/powellsac-before.png), [after](../public/audit/changes/powellsac-after.png)) · 10 Miller Place ([before](../public/audit/changes/millerscreen-before.png), [after](../public/audit/changes/millerscreen-after.png)) · Joice bays ([before](../public/audit/changes/joicebays-before.png), [after](../public/audit/changes/joicebays-after.png))

## Sacramento and Powell southeast corner

On the [block bounded by Sacramento, Powell, California and Joice](http://127.0.0.1:5175/blocks.html#060750113002004), thirteen street comparisons cover ten buildings. Seven show differences. The game blocks low windows on Sacramento, omits the University Club entrance on Powell and adds openings to a largely solid brick wall on California. The other three buildings have only partial assessments. Shadow hides the entrance at 0002936. Two oblique 2016 photographs on Joice leave the boundaries of 0118140 and 0044794 uncertain. This first inspection adds no passes.

## Clay and Powell southeast corner

On the [block between Powell, Clay, Joice and Sacramento](http://127.0.0.1:5175/blocks.html#060750113002003), eleven additional views cover the remaining nine footprints. Six have visible differences, two need further comparison and the distant building on Miller Place is obscured. Check the YWCA arches and lettering, the red wall on Clay, the Sacramento garage screens and the bay and fire escape positions before rechecking access. The comparison count now covers all ten buildings. Only the repaired Powell shops pass.

At [Clay and Powell](http://127.0.0.1:5175/blocks.html#060750113002003) the upper cornice had been extended to ground level. Moving the shop walls back restores 1.67 m of clearance to the surveyed curb. Three shop entries and a separate grille follow the Powell slope. Brick inset panels, paired fire escapes and the projecting cornice turn onto Clay. Lettering and exact recess depths remain approximate.

Powell shops ([before](../public/audit/changes/powellstudios-before.png), [after](../public/audit/changes/powellstudios-after.png)) · Corner clearance ([before](../public/audit/changes/powellturn-before.png), [after](../public/audit/changes/powellturn-after.png))

## Grafton, Orizaba and Ashton

On the [Grafton to Lakeview block](http://127.0.0.1:5175/blocks.html#060750313013009), all eleven buildings now have a comparison to September 2016 imagery. Five pass all checks. The carports, raised decks and stairs follow the grade from Orizaba to Ashton.

Grafton corner ([before](../public/audit/changes/graftonred-before.png), [after](../public/audit/changes/graftonred-after.png)) · Timber deck ([before](../public/audit/changes/orizabadeck-before.png), [after](../public/audit/changes/orizabadeck-after.png)) · Slate siding ([before](../public/audit/changes/orizabaslate-before.png), [after](../public/audit/changes/orizabaslate-after.png)) · Blue house on Ashton ([before](../public/audit/changes/ashtonblue-before.png), [after](../public/audit/changes/ashtonblue-after.png))

## North side of Washington between Mason and Powell

On the [north side of Washington, Mason to Powell](http://127.0.0.1:5175/blocks.html#060750113001006), seventeen of twenty-three buildings pass all five checks. Four of the twenty-one photo comparisons remain partial. Two rear buildings have no direct view. Camera positions were adjusted by 2.66 to 9.00 m using visible corners and entrances. The original photo locations remain in the records.

Powell brick stairs ([before](../public/audit/changes/powelltwinstairs-before.png), [after](../public/audit/changes/powelltwinstairs-after.png)) · Tiled porch ([before](../public/audit/changes/washtiled-before.png), [after](../public/audit/changes/washtiled-after.png)) · Yellow recess ([before](../public/audit/changes/washyellow-before.png), [after](../public/audit/changes/washyellow-after.png)) · Rounded bays ([before](../public/audit/changes/washbrickarch-before.png), [after](../public/audit/changes/washbrickarch-after.png)) · Mason columns ([before](../public/audit/changes/masoncolumn-before.png), [after](../public/audit/changes/masoncolumn-after.png)) · Mason shop ([before](../public/audit/changes/masonsalmon-before.png), [after](../public/audit/changes/masonsalmon-after.png))

## Washington west of Taylor

On [Washington, Taylor and Jackson](http://127.0.0.1:5175/blocks.html#060750108003006), six of sixteen new comparisons pass the five checks. Nine still need clearer evidence and a wall and trees conceal the rear building. Four interior lots have no usable view. The sloped Washington landing was raised and an extra trunk was removed from the red service door.

Gabled entry ([before](../public/audit/changes/washgable-before.png), [after](../public/audit/changes/washgable-after.png)) · Twin garages ([before](../public/audit/changes/taylorochre-before.png), [after](../public/audit/changes/taylorochre-after.png)) · Jackson bays ([before](../public/audit/changes/jacksoncedar-before.png), [after](../public/audit/changes/jacksoncedar-after.png)) · Red arch on Jackson ([before](../public/audit/changes/jacksonred-before.png), [after](../public/audit/changes/jacksonred-after.png))

## Washington between Wetmore and Mason

On the [Washington between Wetmore and Mason block](http://127.0.0.1:5175/blocks.html#060750112001002), six of eight additional buildings pass, bringing the block to fifteen of twenty-three. The end of Shephard was checked from three views at the mouth of the alley.

Shephard gate ([before](../public/audit/changes/shephardgate-before.png), [after](../public/audit/changes/shephardgate-after.png)) · Washington arch ([before](../public/audit/changes/washmason-before.png), [after](../public/audit/changes/washmason-after.png)) · Shephard arches ([before](../public/audit/changes/shephardend-before.png), [after](../public/audit/changes/shephardend-after.png))

## Washington between Codman and Wetmore

On the [Washington between Codman and Wetmore block](http://127.0.0.1:5175/blocks.html#060750112001001), four of five additional buildings pass, bringing the block to nine of twenty. The inner door of 0122539 is still in shadow.

Arched grille ([before](../public/audit/changes/washgrille-before.png), [after](../public/audit/changes/washgrille-after.png)) · Red posts ([before](../public/audit/changes/washposts-before.png), [after](../public/audit/changes/washposts-after.png))

## Washington and Powell

[Codman Place](http://127.0.0.1:5175/#walk--32_-303) no longer carries a two-way road through the buildings. A 3.2 m concrete alley from Washington meets the stairs and a narrow footway to Clay. The route needs steering near the wall. Compare the [Washington entrance before](../public/audit/changes/codmanalley-before.png) and [after](../public/audit/changes/codmanalley-after.png) and the [stairs before](../public/audit/changes/codmanstairs-before.png) and [after](../public/audit/changes/codmanstairs-after.png). See [GoProMAX3M, June 9, 2022](https://www.mapillary.com/app/?pKey=435384888802041), [SF Stairways](https://www.sfstairways.com/stairways/codman-place/) and [OpenStreetMap](https://www.openstreetmap.org/way/66643533).

At Washington and Codman, 67.2% of surveyed points and 71.5% of game points were within one metre of the other curb line. Both are now 100%. At Clay and Codman the results rose from 61.8% and 68.9% to 70.4% and 100%. Clay at Freeman still has only 70.1% survey coverage. The two Clay discrepancies remain open.

On the [Washington and Powell block](http://127.0.0.1:5175/blocks.html#060750112001000), all eight buildings now pass the five building checks. Five new comparisons include the two storefronts of the brick corner. The complete block is still open.

Cable Car Corner ([before](../public/audit/changes/cablecarcorner-before.png), [after](../public/audit/changes/cablecarcorner-after.png)) · Powell red sign ([before](../public/audit/changes/powellred-before.png), [after](../public/audit/changes/powellred-after.png)) · Powell shop ([before](../public/audit/changes/ruralramen-before.png), [after](../public/audit/changes/ruralramen-after.png))

## Patton, Appleton and Highland

All ten buildings on the [Patton, Appleton and Highland block](http://127.0.0.1:5175/blocks.html#060750254011005) were compared to the October 2016 street photographs. Six passed all five checks. A moving truck had been projected onto an entire Appleton frontage. The corrected doors, stairways and gates are based on several neighboring views.

Truck removed ([before](../public/audit/changes/appletontruck-before.png), [after](../public/audit/changes/appletontruck-after.png)) · Patton stairs ([before](../public/audit/changes/pattonstairs-before.png), [after](../public/audit/changes/pattonstairs-after.png)) · Highland steps ([before](../public/audit/changes/highlanddoors-before.png), [after](../public/audit/changes/highlanddoors-after.png)) · Appleton doors ([before](../public/audit/changes/appletongates-before.png), [after](../public/audit/changes/appletongates-after.png))

## Alemany Farmers’ Market

The [Putnam platform](https://www.mapillary.com/app/?pKey=519278392788379) has a [row of recesses](https://www.mapillary.com/app/?pKey=855075365222355) along the public edge. The 2023 USGS survey shows 20 recesses outside the roof, four at Tompkins and 16 at Putnam. Of 120 samples along the edge, 45 land in the recesses and 75 on the raised sections. Each recess includes a point at least 26 cm below deck level. The game estimates each opening at 0.88 m wide by 1.06 m deep. Only the survey resolves the four individual openings at Tompkins.

The blue shed has a [green end panel](https://www.mapillary.com/app/?pKey=740741896605196) and red piers facing the aisle at [Tompkins](https://www.mapillary.com/app/?pKey=2976686802609876) and [Putnam](https://www.mapillary.com/app/?pKey=935111783914504). The 2016 views show the ends as groups. Shadows, distance and a parked car prevent a reliable comparison of individual covered counters. The four paired views use October 4, 2016 photographs by bhousel on Mapillary ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) and horizontal camera shifts of 3.86 to 6.34 m. The game looks more steeply down at the Putnam platform.

Blue shed at Tompkins ([before](../public/audit/changes/alemanyhill-before.png), [after](../public/audit/changes/alemanyhill-after.png)) · Blue shed at Putnam ([before](../public/audit/changes/alemanypoles-before.png), [after](../public/audit/changes/alemanypoles-after.png)) · Putnam platform ([before](../public/audit/changes/alemanyslots-before.png), [after](../public/audit/changes/alemanyslots-after.png)) · End of the loading deck ([before](../public/audit/changes/alemanytail-before.png), [after](../public/audit/changes/alemanytail-after.png))

The [truck view](https://www.mapillary.com/app/?pKey=500303021152953) shows 34 in shadow. A [view through the arches](https://www.mapillary.com/app/?pKey=187711363172203) reveals 36. Overlapping views past the [office](https://www.mapillary.com/app/?pKey=873415936575541), [white van](https://www.mapillary.com/app/?pKey=498163598045010) and [hedge](https://www.mapillary.com/app/?pKey=284521596636163) show the low faces to 60. The [crossing](https://www.mapillary.com/app/?pKey=791850975102028) and [blue partition](https://www.mapillary.com/app/?pKey=475630146876856) complete the run through 72. These seven Mapillary photos by bhousel from October 4, 2016 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) needed camera shifts of 2.88 to 9.30 m. The counter centers fall within the photographed widths. The canopies sit higher in several game views, so the camera height and tilt still need checking. The city plan supplies the order where the digits are faint.

All 54 even counter fronts now have photo comparisons. At the passage between 60 and 62 the partition changes from behind the first counter of each pair to behind the second. The low walls flanking the passage need a closer view. The 32 odd fronts from 9 to 71 remain open. Parking labels are counted separately. Divider spacing and counter widths remain estimates.

Counter 34 ([before](../public/audit/changes/alemany34-before.png), [after](../public/audit/changes/alemany34-after.png)) · Counter 36 ([before](../public/audit/changes/alemany36-before.png), [after](../public/audit/changes/alemany36-after.png)) · Counter 46 ([before](../public/audit/changes/alemany46-before.png), [after](../public/audit/changes/alemany46-after.png)) · Counters 58 and 60 ([before](../public/audit/changes/alemany60-before.png), [after](../public/audit/changes/alemany60-after.png)) · Counters 70 and 72 ([before](../public/audit/changes/alemany72-before.png), [after](../public/audit/changes/alemany72-after.png))

At Putnam, [the short end counter](https://www.mapillary.com/app/?pKey=1379001659151116), [painted dividers](https://www.mapillary.com/app/?pKey=1191632081289921) and [view toward the blue shed](https://www.mapillary.com/app/?pKey=285027329831481) show 18 full counter fronts under a corrugated awning. The blue shed hides part of 72 in the photo and overlaps 74 in the game. The three source photos from October 4, 2016 by bhousel on Mapillary ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) required camera shifts of 6.10 to 6.53 m to align the partitions. The city plan supplies the order where digits are faint. A [fourth photo](https://www.mapillary.com/app/?pKey=513324170077872) shows a floral market sign on the end wall. The game uses an original illustration.

Counter 108 ([before](../public/audit/changes/alemany108-before.png), [after](../public/audit/changes/alemany108-after.png)) · Counters 96 to 108 ([before](../public/audit/changes/alemanygreen-before.png), [after](../public/audit/changes/alemanygreen-after.png)) · Counters 84 to 96 ([before](../public/audit/changes/alemanyred-before.png), [after](../public/audit/changes/alemanyred-after.png)) · Counters 74 to 92 ([before](../public/audit/changes/alemany74-before.png), [after](../public/audit/changes/alemany74-after.png))

[Compare the office](http://127.0.0.1:5175/survey.html#2155000/0036667) at the restroom entrance or see the Putnam end ([before](../public/audit/changes/alemanyend-before.png), [after](../public/audit/changes/alemanyend-after.png)). The entrance camera needed a 9.30 m correction. Three matched views support the changes. None confirms the side facing the stalls.

The raised loading deck runs through the blue shed, with a [passage between 43 and 45](https://www.mapillary.com/app/?pKey=498163598045010). [Nine arches on the Tompkins side](https://www.mapillary.com/app/?pKey=518262702515894) and [seven toward Putnam](https://www.mapillary.com/app/?pKey=475630146876856) cover 32 odd-numbered spaces. The white edge continues beyond both ends to [space 1](https://www.mapillary.com/app/?pKey=3405285859697736) and [space 103](https://www.mapillary.com/app/?pKey=469486921000999). The 52 parking labels include 20 outside the roof. Some digits are faint. The game estimates spacing and uses the 2023 USGS elevations at the exposed ends to estimate deck heights under the roof.

The [restroom doors and market sign](https://www.mapillary.com/app/?pKey=873415936575541), [brick screen](https://www.mapillary.com/app/?pKey=187711363172203) and [office windows](https://www.mapillary.com/app/?pKey=381076709740380) are visible in the same October 4, 2016 Mapillary sequence by bhousel ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The office wall facing the stalls is hidden. The block remains open for review.

All 274 game checks passed. They covered 86 counter approaches, 54 openings in the long shed, 16 approaches ending at the raised deck, three public crossings, six full walks, 103 platform checks and six office checks. The walker entered and backed out of all 20 recesses. Both 163 m routes beside the deck were clear in both directions. The walker reached both restroom doors and backed away.

Loading arches ([before](../public/audit/changes/alemanyarches-before.png), [after](../public/audit/changes/alemanyarches-after.png)) · Gap after 43 ([before](../public/audit/changes/alemanygap-before.png), [after](../public/audit/changes/alemanygap-after.png)) · Putnam arches ([before](../public/audit/changes/alemanyupper-before.png), [after](../public/audit/changes/alemanyupper-after.png)) · Space 103 ([before](../public/audit/changes/alemany103-before.png), [after](../public/audit/changes/alemany103-after.png)) · Market office ([before](../public/audit/changes/alemanyoffice-before.png), [after](../public/audit/changes/alemanyoffice-after.png))

Two more frames by bhousel on October 4, 2016 show the [next eight counters](https://www.mapillary.com/app/?pKey=500303021152953) and the [raised vendor parking platform](https://www.mapillary.com/app/?pKey=3405285859697736) on Mapillary ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The corrugated awning now continues above even positions 18 through 32 and the platform has labels for 1, 3, 5 and 7. Parking labels do not count as stands. The earlier 161 checks treated all 16 paired bays in the blue shed as walkways. The loading deck photos correct that interpretation. Numbers 30 and 32 are hard to read. Artwork, gates and perimeter still need review.

Vendor parking ([before](../public/audit/changes/alemanyparking-before.png), [after](../public/audit/changes/alemanyparking-after.png)) · Counters 18 through 32 ([before](../public/audit/changes/alemanysecond-before.png), [after](../public/audit/changes/alemanysecond-after.png))

The October 4, 2016 sequence by bhousel on Mapillary ([first counters](https://www.mapillary.com/app/?pKey=129652385855477), [end counter](https://www.mapillary.com/app/?pKey=590196619051446), [partition alignment](https://www.mapillary.com/app/?pKey=370027671003580), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) shows white numbers on the low counter fronts. At the Tompkins end the game now has a shorter number 2, dark caps and a corrugated awning over even positions 2 through 16. Dividers line up behind numbers 6, 10 and 14. The first check covered 86 counter approaches, 47 openings, three gaps and six full-length walks. Dimensions remain estimates. That first pass left 78 covered spaces for individual photo checks. Both sheds remain open for review.

Counters 2 through 16 ([before](../public/audit/changes/alemanycounter-before.png), [after](../public/audit/changes/alemanycounter-after.png))

At [100 Alemany Boulevard](http://127.0.0.1:5175/#alemany-market), the two open sheds now follow the grade of the lot. The 2023 USGS measurements put the longer roof at about 9.9 to 11.7 m elevation and the shorter one at 10.5 to 11.6 m. [The city audit](https://sfbos.org/sites/default/files/FileCenter/Documents/37009-Alemany_Farmers_Market_Real_Estate_Div_Final_Report_101310.pdf#page=35) identifies two permanent structures. The [2018 market rules](https://www.sfgov.org/ccsfgsa/sites/default/files/Real%20Estate/Documents/AFMFarmersMarketRules2018.pdf#page=4) describe ten-by-twelve-foot vendor spaces. The first model estimated 28 and 16 openings. The city stall plan below supersedes that estimate. Original illustrations approximate the [Precita Eyes project](https://www.precitaeyes.org/murals-1976-2005.html) and [the floral sign](https://missionlocal.org/2025/06/s-f-raises-fees-for-alemany-farmers-market-stalls/). The game shows the permanent facilities between market days.

The [2024 city stall map](https://www.sf.gov/sites/default/files/2024-03/LEASE%20OF%20REAL%20PROPERTY%20RED%20%E2%80%93%20RFP24%20%E2%80%93%20001%20AFM.pdf#page=69) and [aerial view](https://www.sf.gov/sites/default/files/2024-03/LEASE%20OF%20REAL%20PROPERTY%20RED%20%E2%80%93%20RFP24%20%E2%80%93%20001%20AFM.pdf#page=68) place 54 even-numbered spaces from 2 to 108 under the long roof and 32 odd-numbered spaces from 9 to 71 under the short roof. Numbers increase from Tompkins toward Putnam. The three P gaps follow spaces 16, 60 and 43. The last two face one another across the central lane. The two pedestrian crossings are about 26.6 m and 97.7 m along the long roof. The [2025 market rules](https://media.api.sf.gov/documents/Farmers_Market_Rules_and_Regs.MG_10.1.25.pdf#page=6) describe ten-by-twelve-foot lots.

The game groups the counters in pairs within the surveyed canopy lengths. The signs indicate the plan numbers. Their design and the grouping of the concrete partitions are estimates. Booth 31 has a [documented mural](https://www.precitaeyes.org/murals-1976-2005.html). The game uses original illustrations throughout. Exact mural placement, outdoor vendor areas and current occupancy remain open. Neither roof has a building verification credit.

[Even row before](../public/audit/changes/alemanyeven-before.png) · [Even row after](../public/audit/changes/alemanyeven-after.png) · [Odd row before](../public/audit/changes/alemanyodd-before.png) · [Odd row after](../public/audit/changes/alemanyodd-after.png)

Alemany covered aisle ([before](../public/audit/changes/alemanylong-before.png), [after](../public/audit/changes/alemanylong-after.png)) · Blue canopy ([before](../public/audit/changes/alemanyblue-before.png), [after](../public/audit/changes/alemanyblue-after.png))

## Clay and Taylor north corner

All 18 sites on the [Taylor, Clay and Washington block](http://127.0.0.1:5175/blocks.html#060750112001004) have a review. Nine passed all five checks. Of the last six, two passed, three have unresolved entrances or balconies, and one rear building is obscured. A camera inside a tunnel was rejected. The 2023 roof measurements support a low passage between the taller buildings.

Taylor garages ([before](../public/audit/changes/sixgarages-before.png), [after](../public/audit/changes/sixgarages-after.png)) · Amber panels ([before](../public/audit/changes/amberclay-before.png), [after](../public/audit/changes/amberclay-after.png)) · Cream bays ([before](../public/audit/changes/creamclay-before.png), [after](../public/audit/changes/creamclay-after.png)) · Clay passage ([before](../public/audit/changes/claypassage-before.png), [after](../public/audit/changes/claypassage-after.png))

## Clay and Powell north corner

On the [Clay and Powell north corner block](http://127.0.0.1:5175/blocks.html#060750112001000), three buildings passed all five checks. The Powell corner uses a simplified floral motif from the 2025 views. The lettering and tenant names are unresolved.

Flower corner ([before](../public/audit/changes/powellflower-before.png), [after](../public/audit/changes/powellflower-after.png)) · Powell brick ([before](../public/audit/changes/powellbrick-before.png), [after](../public/audit/changes/powellbrick-after.png))

## Clay between Wetmore and Codman

On the [Clay between Wetmore and Codman block](http://127.0.0.1:5175/blocks.html#060750112001001), five street fronts passed all five checks. At Wetmore a recessed stair climbs about 1.25 m from the sidewalk.

Wetmore stair ([before](../public/audit/changes/wetmorestair-before.png), [after](../public/audit/changes/wetmorestair-after.png)) · Olive frontage ([before](../public/audit/changes/ovalclay-before.png), [after](../public/audit/changes/ovalclay-after.png))

## Clay between Mason and Wetmore

On the [Clay between Mason and Wetmore block](http://127.0.0.1:5175/blocks.html#060750112001002), nine street fronts passed all five checks. An adjacent view helped resolve the gate by Shephard Place. Ironwork, framing and railings are simplified.

Round bays ([before](../public/audit/changes/roundclay-before.png), [after](../public/audit/changes/roundclay-after.png)) · Blue bays ([before](../public/audit/changes/brickclay-before.png), [after](../public/audit/changes/brickclay-after.png)) · Mason recess ([before](../public/audit/changes/recessmason-before.png), [after](../public/audit/changes/recessmason-after.png))

## Taylor and Washington

At [Taylor and Washington](http://127.0.0.1:5175/blocks.html#060750112001004) twelve buildings now have distinct street fronts. Seven passed all five checks. The sloping motor court now leads to a recessed garage and door. The corner reflects the more recent of two street views, taken in 2022 and 2025.

Washington court ([before](../public/audit/changes/washmotor-before.png), [after](../public/audit/changes/washmotor-after.png)) · Tiled cap ([before](../public/audit/changes/washgate-before.png), [after](../public/audit/changes/washgate-after.png)) · Taylor canopy ([before](../public/audit/changes/taylorhood-before.png), [after](../public/audit/changes/taylorhood-after.png)) · Washington arched stair ([before](../public/audit/changes/washstair-before.png), [after](../public/audit/changes/washstair-after.png)) · White balconies ([before](../public/audit/changes/washcorner-before.png), [after](../public/audit/changes/washcorner-after.png))

## Bernal Heights Boulevard and Powhattan Avenue

All ten residences on the [Bernal Heights and Powhattan block](http://127.0.0.1:5175/blocks.html#060750251002012) were compared to street photographs. Eight pass all five checks. The different upper stories, window bands, garages and gates now follow the two hillsides. [An additional close view](https://www.mapillary.com/app/?pKey=775985609976104) helped resolve the blue door at the Bradford end.

Blue siding ([before](../public/audit/changes/bernalblue-before.png), [after](../public/audit/changes/bernalblue-after.png)) · Downhill end ([before](../public/audit/changes/bernaledge-before.png), [after](../public/audit/changes/bernaledge-after.png)) · Powhattan garages ([before](../public/audit/changes/powhattanwhite-before.png), [after](../public/audit/changes/powhattanwhite-after.png)) · Bradford end ([before](../public/audit/changes/bradfordend-before.png), [after](../public/audit/changes/bradfordend-after.png))

## Bacon Street rear lots

Five rear structures on the [Oxford and Cambridge block](http://127.0.0.1:5175/blocks.html#060750259001011) now use the measured 2023 roof heights. At 0174679 a nine-metre default tower became a low roof after checking 47 returns. The Bacon view shows a wooden fence with lattice at 0174491. Four sites have no clear line of sight and the fifth sits behind the fence. All five stay open.

Bacon fence ([before](../public/audit/changes/baconfence-before.png), [after](../public/audit/changes/baconfence-after.png))

## Clay storefront and Sproule infill

**Additional site at the east corner of Clay and Sproule** · The city parcel DAGid_161266_20261208 has two residential units. The source tile has an empty gap between the casement house and Sproule Lane. The 2023 returns show a separate roof near 91.5 m and a higher short section near 93.8 m. I compared the [2022 corner view](https://www.mapillary.com/app/?pKey=2978385035794646) and the [2025 sidewalk view](https://www.mapillary.com/app/?pKey=1268814758216713), then modeled the two garage openings, stone walls, projecting glass and stepped roof. Both garage approaches and the sidewalk pass the walking test. Confirm the side entrance, rear elevation and upper roof detail before sign-off. This site is outside the original inventory and adds no pass.

[Before](../public/audit/changes/sprouleinfill-before.png) · [After](../public/audit/changes/sprouleinfill-after.png)

The [Clay frontage west of Mason](http://127.0.0.1:5175/blocks.html#060750112004000) has a mixed-use corner, two projecting fire escapes and a separate Mason stair. The photographed casements uphill are brighter. The studio sign reflects the July 2025 view. Current tenancy remains unconfirmed.

Clay shopfront ([before](../public/audit/changes/claydesign-before.png), [after](../public/audit/changes/claydesign-after.png)) · Studio windows ([before](../public/audit/changes/claylettering-before.png), [after](../public/audit/changes/claylettering-after.png)) · Casements and rails ([before](../public/audit/changes/claycasements-before.png), [after](../public/audit/changes/claycasements-after.png))

## Clay from Wetmore to Powell

The [Clay side of the Powell block](http://127.0.0.1:5175/blocks.html#060750112002000) now follows ten additional street views. The low salon and its taller neighbor follow the 2025 photographs. The condition of the storefront may have changed. The garage interiors, ornament and railings are simplified.

1083 Clay ([before](../public/audit/changes/clay1083-before.png), [after](../public/audit/changes/clay1083-after.png)) · Wetmore corner ([before](../public/audit/changes/wetmoreolive-before.png), [after](../public/audit/changes/wetmoreolive-after.png)) · Blue window band ([before](../public/audit/changes/clayblue-before.png), [after](../public/audit/changes/clayblue-after.png)) · Powell salon ([before](../public/audit/changes/powellsalon-before.png), [after](../public/audit/changes/powellsalon-after.png)) · Powell fire escape ([before](../public/audit/changes/powellescape-before.png), [after](../public/audit/changes/powellescape-after.png))

## Oxford, Bacon, Cambridge and Wayland

All 40 street-facing homes on the [Oxford and Cambridge block](http://127.0.0.1:5175/blocks.html#060750259001011) have been compared from the sidewalk or street. Of the 29 in this group, 18 passed the five checks. The 2016 photographs are aligned by house order and corners. The 2023 roof returns supply a separate height check. The approach to a modeled door alone cannot establish that a hidden door is correct.

Three arches ([before](../public/audit/changes/oxfordarches-before.png), [after](../public/audit/changes/oxfordarches-after.png)) · Oxford steps ([before](../public/audit/changes/oxfordright-before.png), [after](../public/audit/changes/oxfordright-after.png)) · Bacon and Oxford ([before](../public/audit/changes/baconedge-before.png), [after](../public/audit/changes/baconedge-after.png)) · Wayland gables ([before](../public/audit/changes/waylandpink-before.png), [after](../public/audit/changes/waylandpink-after.png)) · Cambridge gables ([before](../public/audit/changes/cambridgegables-before.png), [after](../public/audit/changes/cambridgegables-after.png))

## Clay at Taylor

At [Clay and Taylor](http://127.0.0.1:5175/blocks.html#060750112004001) the game now distinguishes [V J Grocery](https://www.sf.gov/sites/default/files/2024-08/item_2h._lbr-2021-22-001_vj_grocery.pdf), the cleaners and [Nob Hill Cafe](https://www.nobhillcafe.com/contact) under one residential building. The awnings and grille are simplified. The six nearby homes include two accessible porches and four entrances that still need clearer photos.

V J Grocery ([before](../public/audit/changes/vjgrocery-before.png), [after](../public/audit/changes/vjgrocery-after.png)) · White porch ([before](../public/audit/changes/claywhite-before.png), [after](../public/audit/changes/claywhite-after.png)) · Sage arch ([before](../public/audit/changes/claysage-before.png), [after](../public/audit/changes/claysage-after.png)) · Sproule Lane ([before](../public/audit/changes/sprouleturret-before.png), [after](../public/audit/changes/sprouleturret-after.png)) · Buff brick gate ([before](../public/audit/changes/claybuff-before.png), [after](../public/audit/changes/claybuff-after.png))

## Mason at Dawson

At [Mason and Dawson Place](http://127.0.0.1:5175/blocks.html#060750112002000), two recessed entrances now follow the slope. The Clay corner has a garage, a curved bay and an arched stair. Ironwork and plants are simplified. The cameras assigned to the two interior lots showed other buildings, so those lots remain open.

Clay and Mason ([before](../public/audit/changes/clayround-before.png), [after](../public/audit/changes/clayround-after.png)) · Above Dawson Place ([before](../public/audit/changes/masondawson-before.png), [after](../public/audit/changes/masondawson-after.png)) · Dawson steps ([before](../public/audit/changes/dawsonsteps-before.png), [after](../public/audit/changes/dawsonsteps-after.png))

## Yosemite Marsh

At [Yosemite Marsh](http://127.0.0.1:5175/blocks.html#060759805011001), the [city restroom inventory](https://www.sfrecpark.org/DocumentCenter/View/1515/Taskforce-Report-PDF#page=43) locates a real low structure at the court. The modeled roof reaches 82.12 m, well below the tree canopy. The available images do not establish the door arrangement. No pass was added for the park.

Yosemite Marsh ([before](../public/audit/changes/yosemitemarsh-before.png), [after](../public/audit/changes/yosemitemarsh-after.png))

## Oxford near Wayland

The [Oxford row by McLaren Park](http://127.0.0.1:5175/blocks.html#060750259001011) now has eleven individual street fronts. Nine passed the five building checks. The September 2016 imagery is dated. I aligned the offset views to the Wayland corner and neighboring bays and checked the roof profiles against 2023 lidar. The metalwork and planting are simplified.

Oxford twin gables ([before](../public/audit/changes/oxfordpeaks-before.png), [after](../public/audit/changes/oxfordpeaks-after.png)) · Oxford mint bay ([before](../public/audit/changes/oxfordmint-before.png), [after](../public/audit/changes/oxfordmint-after.png)) · Wayland corner ([before](../public/audit/changes/oxfordcorner-before.png), [after](../public/audit/changes/oxfordcorner-after.png))

## Sacramento near Powell

On [Sacramento at Powell](http://127.0.0.1:5175/blocks.html#060750112002000), the signed garage takes precedence over a residential parcel label. Three neighboring entrances have recessed steps and 925 Powell has its own garage frontage. The interiors, balcony ornaments and service walls are simplified.

Brocklebank Garage ([before](../public/audit/changes/brocklebankgarage-before.png), [after](../public/audit/changes/brocklebankgarage-after.png)) · Arched stair ([before](../public/audit/changes/sacramentoarch-before.png), [after](../public/audit/changes/sacramentoarch-after.png)) · Paired doors ([before](../public/audit/changes/sacramentosteps-before.png), [after](../public/audit/changes/sacramentosteps-after.png)) · Powell corner ([before](../public/audit/changes/powellcorner-before.png), [after](../public/audit/changes/powellcorner-after.png)) · 925 Powell ([before](../public/audit/changes/powellgarage-before.png), [after](../public/audit/changes/powellgarage-after.png))

## Clay above Mason

The [three Clay homes](http://127.0.0.1:5175/blocks.html#060750112004000) behind Malvina Place have their entrances on the uphill street. The upper bays leave the ground clear. The cast grilles and carved trim are simplified. The rear openings are estimates.

Clay ironwork ([before](../public/audit/changes/clayroundels-before.png), [after](../public/audit/changes/clayroundels-after.png)) · Clay fire escape ([before](../public/audit/changes/claygrilles-before.png), [after](../public/audit/changes/claygrilles-after.png)) · Clay arch ([before](../public/audit/changes/claystair-before.png), [after](../public/audit/changes/claystair-after.png))

## Fairmont Hotel

The [Fairmont block](http://127.0.0.1:5175/blocks.html#060750112002001) now has a single tower, the two garage drives and the curved hotel canopy. All three buildings passed the five checks. The garden layouts, metalwork, upper glazing and statuary remain simplified.

Fairmont Hotel ([before](../public/audit/changes/fairmontentry-before.png), [after](../public/audit/changes/fairmontentry-after.png)) · Fairmont Garage ([before](../public/audit/changes/fairmontgarage-before.png), [after](../public/audit/changes/fairmontgarage-after.png)) · Fairmont Tower ([before](../public/audit/changes/fairmonttower-before.png), [after](../public/audit/changes/fairmonttower-after.png))

## Taylor north of Sacramento

At [1170 Sacramento](http://127.0.0.1:5175/blocks.html#060750112004001), open drives flank the vaulted stair and paired pendant lamps. The tower has a raised service roof and upper balconies.

1170 Sacramento ([before](../public/audit/changes/sacramento1170-before.png), [after](../public/audit/changes/sacramento1170-after.png))

Four more fronts on [Taylor north of Sacramento](http://127.0.0.1:5175/blocks.html#060750112004001) include the balconies at 1190 Sacramento, the three grilled arches next door and two raised entries. The buff house and both Sacramento addresses passed all five checks. The mint building has a garage and an arched stair, but the upper door is obscured.

1190 Sacramento ([before](../public/audit/changes/sacramento1190-before.png), [after](../public/audit/changes/sacramento1190-after.png)) · Sacramento arches ([before](../public/audit/changes/sacramentoarches-before.png), [after](../public/audit/changes/sacramentoarches-after.png)) · Buff twins on Taylor ([before](../public/audit/changes/taylorbuff-before.png), [after](../public/audit/changes/taylorbuff-after.png)) · Taylor arch ([before](../public/audit/changes/taylormint-before.png), [after](../public/audit/changes/taylormint-after.png))

On [Taylor north of Sacramento](http://127.0.0.1:5175/blocks.html#060750112004001), four buildings now have individual street entrances. The low cottage remains open because the private door is hidden. The other three passed the five building checks.

Blue bay on Taylor ([before](../public/audit/changes/taylorblue-before.png), [after](../public/audit/changes/taylorblue-after.png)) · Taylor cottage ([before](../public/audit/changes/taylorcottage-before.png), [after](../public/audit/changes/taylorcottage-after.png)) · Rose bays on Taylor ([before](../public/audit/changes/taylorrose-before.png), [after](../public/audit/changes/taylorrose-after.png)) · Taylor steps ([before](../public/audit/changes/taylorgray-before.png), [after](../public/audit/changes/taylorgray-after.png))

## Mason and Malvina

At [1040 Mason](http://127.0.0.1:5175/blocks.html#060750112004000), three bays and a dark arch replace a blank ground floor. Two plum-coloured trees stand alongside the planters. The short curb between the alleys now retains its sidewalk. The Mason carriageway holds a consistent 11.7 m span at Malvina Place and the alley is 5.94 m wide.

1040 Mason ([before](../public/audit/changes/malvinamason-before.png), [after](../public/audit/changes/malvinamason-after.png))

## Huntington Park

Across Taylor at [Huntington Park](http://127.0.0.1:5175/blocks.html#060750112002003), the [park site plan](https://www.sfrecpark.org/DocumentCenter/View/1515/Taskforce-Report-PDF#page=61) identifies the small octagonal structure as a maintenance building. Street views and 2023 elevations support a low red roof above pale walls, with hedges beside the paths. The hedge hides the door. The Sacramento gate is shown partly open for passage. East-side tunnel imagery was excluded. See the Sacramento approach [before](../public/audit/changes/parksteps-before.png) and [after](../public/audit/changes/parksteps-after.png).

Huntington Park ([before](../public/audit/changes/huntingtonpark-before.png), [after](../public/audit/changes/huntingtonpark-after.png))

## Grace Cathedral

At [Grace Cathedral](http://127.0.0.1:5175/blocks.html#060750112002004), the [public entrance from Sacramento](https://gracecathedral.org/accessibility/) now leads through the Chapter House to the plaza. Taylor has a low glazed wall beneath the terrace. On California the transept moved about 17 metres west, the side entrance faces the cable line and the main stair wraps around the corner. The Jones chapel has its own doorway. The carvings, window tracery and landscaping are simplified.

Chapter House ([before](../public/audit/changes/chapterhouse-before.png), [after](../public/audit/changes/chapterhouse-after.png)) · Grace Cathedral ([before](../public/audit/changes/gracecathedral-before.png), [after](../public/audit/changes/gracecathedral-after.png))

## Pine west of Taylor

At [California and Taylor](http://127.0.0.1:5175/blocks.html#060750119012000), compare the [old corner](../public/audit/changes/cal-taylor-before.png) and [corrected corner](../public/audit/changes/cal-taylor-after.png). The sidewalk had picked up a terrace through a retaining wall. The new terrain lowers 38 sidewalk samples by up to 3.72 m while preserving the street and curb. The opening on Taylor is reachable near z = 22.62 m. Moving the cars cleared the full California walk at z = 8.73 m in both directions.

- 25088000 and 25091000 on California have yellow bars. Taylor uses the five survey segments, including the split at the north crossing. Jones uses the four existing segments. The street photographs show additional poles and signs.
- 25089000 and 25090000 on Pine have white bars. Taylor now follows its four survey segments. Jones still needs signal and tree checks. The source curb comparisons for all four nodes remain within tolerance.
- Mapillary references ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) in that order, alternating Taylor and Jones, include [GoProMAX3M · 2022-06-08](https://www.mapillary.com/app/?pKey=449294657366603), [marker_geo1 · 2025-08-18](https://www.mapillary.com/app/?pKey=1541141360584216), [marker_geo1 · 2025-08-23](https://www.mapillary.com/app/?pKey=763718452963139), [GoProMAX3M · 2022-06-08](https://www.mapillary.com/app/?pKey=822225949033001), [marker_geo1 · 2025-08-18](https://www.mapillary.com/app/?pKey=1722154948437414), [marker_geo1 · 2025-08-18](https://www.mapillary.com/app/?pKey=615988067979346), [WavyPanels · 2021-08-11](https://www.mapillary.com/app/?pKey=124233403264202), [marker_geo1 · 2025-08-18](https://www.mapillary.com/app/?pKey=1288908289506811), [milam · 2025-08-07](https://www.mapillary.com/app/?pKey=1878490586044113), [WavyPanels · 2021-08-11](https://www.mapillary.com/app/?pKey=170255091863870), [marker_geo1 · 2025-08-18](https://www.mapillary.com/app/?pKey=1090450013219113), [eneerhut · 2023-05-21](https://www.mapillary.com/app/?pKey=130538553329687).

The [block between Taylor and Jones](http://127.0.0.1:5175/blocks.html#060750119012000) has 13 of 13 building checks complete. Gramercy Towers has separate garage frontages on Pine and Jones and a gated drive on California. The [Masonic](https://www.sfmasonic.com/visit) stair reaches a recessed glass entrance and Taylor has projecting windows above the slope. The [relief above the garage](https://freemason.org/magazine/california-masonic-memorial-temple/) is an approximation. California still needs a sidewalk check near the garage and at the district boundary.

Gramercy Towers ([before](../public/audit/changes/gramercy-before.png), [after](../public/audit/changes/gramercy-after.png)) · The Masonic ([before](../public/audit/changes/masonic-before.png), [after](../public/audit/changes/masonic-after.png))

The two [Pine buildings at Jones](http://127.0.0.1:5175/blocks.html#060750119012000) use the detailed street footprints, including their side wells. The white bays sit above the garage window. At the corner, arched glazing returns on Jones and the fire escape faces uphill. The entrance canopy and metal rails are simplified.

White apartments ([before](../public/audit/changes/pinewhite-before.png), [after](../public/audit/changes/pinewhite-after.png)) · Jones corner ([before](../public/audit/changes/jonesrose-before.png), [after](../public/audit/changes/jonesrose-after.png))

Five [Pine residences](http://127.0.0.1:5175/blocks.html#060750119012000) now have distinct doors, upper rooms and cornices. At 0018298 the 2025 blue finish supersedes the 2021 red paint. The nearby iron driveway gate stops the walker at z = 94.47 m. The two flights of exterior steps and the sidewalks passed in-game walking tests. Ornament, flowers and gate details are simplified.

Pale bays ([before](../public/audit/changes/pinebows-before.png), [after](../public/audit/changes/pinebows-after.png)) · Raised porch ([before](../public/audit/changes/pineroses-before.png), [after](../public/audit/changes/pineroses-after.png)) · Blue apartments ([before](../public/audit/changes/pineblue-before.png), [after](../public/audit/changes/pineblue-after.png)) · Olive bays ([before](../public/audit/changes/pineolive-before.png), [after](../public/audit/changes/pineolive-after.png)) · Pine arch ([before](../public/audit/changes/pinearch-before.png), [after](../public/audit/changes/pinearch-after.png))

Two wings of [Nob Hill Inn](http://127.0.0.1:5175/blocks.html#060750119012000) share a visitor parcel. At 1000 Pine, the [main entrance](../public/audit/changes/innpine-after.png) has a black canopy on two slim posts. The Taylor side gains a painted fire escape, divided windows and sloped lattice. The west wing has its own lower cornice. The flowers and steps behind the gate are simplified.

Nob Hill Inn ([before](../public/audit/changes/innpine-before.png), [after](../public/audit/changes/innpine-after.png)) · West wing ([before](../public/audit/changes/innwing-before.png), [after](../public/audit/changes/innwing-after.png))

On [Pine west of Taylor](http://127.0.0.1:5175/blocks.html#060750119012000), the yellow cleaners (0047445) and the metal and glass building (0022791) were given separate shop and garage fronts. Pine views in 2021 and 2025 and the 2023 roof measurements establish the bay shapes and roof levels. The blue panels use fixed tints. Only the legible business type appears on the sign.

Pine cleaners ([before](../public/audit/changes/yellowcleaners-before.png), [after](../public/audit/changes/yellowcleaners-after.png)) · Glass bays ([before](../public/audit/changes/glasspine-before.png), [after](../public/audit/changes/glasspine-after.png))

## California Street

West of the garage, the [original front](../public/audit/changes/californiawest-before.png) had lamp silhouettes and a tree on the wall. The [new entrance](../public/audit/changes/californiawest-after.png) has a wider first balcony and three window openings on each side of the arch. The higher roof returns are from the central service core. Both sidewalk walks passed the curb lamps. The upper ironwork is simplified.

The [townhouse before](../public/audit/changes/california-before.png) and [after](../public/audit/changes/california-after.png) show the corrected boundary with the larger apartment house. Compare the [original projection](../public/audit/changes/californialobby-before.png) with the [rebuilt lobby](../public/audit/changes/californialobby-after.png) and the [frontal street view](https://www.mapillary.com/app/?pKey=1729841827403537). The registered comparison for building 0006767 still looks at its Mason side. The California entrance is an additional view of that building.

The walk test passed both entrances for 31 m in either direction, then climbed three steps to the townhouse and five to the lobby. Two of four routes from the road into Crocker Garage were blocked by parked cars. All four now reach the first bay. These are checks of the public approaches. The private interiors and roof equipment are outside the views.

At the Huntington Hotel (0001838), compare the [old wall](../public/audit/changes/huntington-before.png) and [projecting canopy](../public/audit/changes/huntington-after.png). Both sides of the hotel passed walking tests, including the main stair and separate east door. The hotel finish reflects the [renovation](https://creationnetworks.net/blogs/audio-visual-case-studies/the-huntington-hotel). Earlier street photos show different planting and canopy lettering.

At [0058920](http://127.0.0.1:5175/survey.html#9605000/0058920), the [old gate](../public/audit/changes/nobgate-before.png) and [new gate](../public/audit/changes/nobgate-after.png) show the correction. The [close view](https://www.mapillary.com/app/?pKey=730708113257538) still does not identify the door behind it. Walking west stops at x = -157.65. The gate remains closed and this building has no pass.

## Pine Street

[Before](../public/audit/changes/pinetaylor-before.png) · [After](../public/audit/changes/pinetaylor-after.png) · [July 2025 view by milam](https://www.mapillary.com/app/?pKey=1783194739215417) on Mapillary ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/))

The seven fronts run from the corner market to the shared lobby by Vine. The sidewalk is open in both directions. Walk tests reached the garage on Taylor and both doors of the gray building, climbed the nine recessed steps below the rounded bays and reached the glass lobby between the planters. The nearest street views show a gate at the gray building. The model leaves the area behind it plain. Fine trim, private spaces and exact planting distances remain approximate.

## Cushman Street

[Before](../public/audit/changes/cushman-before.png) · [After](../public/audit/changes/cushman-after.png) · [August 2025 view by milam](https://www.mapillary.com/app/?pKey=615415061326059) on Mapillary ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/))

The original walk on Cushman was in the road. City curb 62 runs from roughly x = -223.8 to -224.0 m here. The garden wall used to be at -224.95 m. I moved it to -222.2 m, inset the west bay, repositioned the corner piers and trees, and repeated the walk starting at x = -223.22 m from both ends. The two approaches to the hedge stopped at -222.53 m. The curb comparison alone missed the obstruction because the underlying street mesh was correct. The nearest midblock panorama was taken inside the tunnel, so the block remains open.

## Goldman Tennis Center

[Before](../public/audit/changes/goldman-before.png) · [After](../public/audit/changes/goldman-after.png) · [Explore in 3D](http://127.0.0.1:5175/#goldman-tennis) · [Compare the entrance](http://127.0.0.1:5175/survey.html#3050000/0011349)

The pin by Nancy Pelosi Drive is in Golden Gate Park. The [Tennis Coalition](https://www.tenniscoalitionsf.org/goldman-tennis-center) lists 16 full courts and five mini courts. [EHDD](https://ehdd.com/project/golden-gate-park-tennis-center/) shows the west wall and the glass facing the courts. I compared the mapped court banks with 2022 USDA NAIP imagery, checked the stadium depression and clubhouse roof against 2023 USGS lidar and compared the [public approach](city-survey.md#street-verification) with three June 2023 street views.

- **Building 0011349** passed the five entrance-frontage checks. The former building sat southwest of the current footprint. The replacement has a recessed entrance, pale masonry, a low roof and a glazed court side.
- **Grounds** remain open. The game now has marked courts, nets, fencing, lighting poles, stepped seats and a separate entrance walk. Walk tests reached the clubhouse doors, passed through a stadium gate and stopped at a fence and three nets. Individual gate locations, seating, light spacing, planting, court-facing details and the rest of the perimeter still need direct comparison. None of the 21 courts adds building credit.
- **Rendering cost** in the two saved overhead views went from 266 to 272 draw calls and 2,483,550 to 2,520,246 triangles. This is a single camera comparison. The survey inventory and images load separately from the game.
