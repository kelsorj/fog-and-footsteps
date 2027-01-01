# Citywide street review

Use the [Spark renderer setup](waterfront.md) with the local survey server. Run from the project root with the private building audit and Mapillary preview cache available.

```sh
.venv/bin/python tools/city_blocks.py
.venv/bin/python tools/city_blocks.py 060750331003004 --start 0 --count 12
bash tools/city_block_spark.sh 060750331003004-0 pilotBefore
# Compare street photos and game frames, then edit supported details.
bash tools/city_block_spark.sh 060750331003004-0 pilotAfter
```

The queue in .cache/city-blocks groups footprint IDs by census block. Cached means a preview and metadata exist. Uncached means an indexed lead still needs an image. Missing means no primary lead. Advance the start offset through each sorted cached list. Keep one renderer active. Each batch has a private directory on both machines. The Spark skips existing baseline records and excludes missing projections and center mismatches from comparison. Inspect each remaining pair for visibility and alignment. Frame 0 is the street photo and frame 1 is the game. Scores only prioritize inspection. Retain unresolved items even after a render succeeds.

## Country Club Drive and Huntington Drive

[Front](https://www.mapillary.com/app/?pKey=425457578485430) and [garage side](https://www.mapillary.com/app/?pKey=143364667755646) by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Updated 0022183. Heights, details and colours are estimated. The two camera failures 0038086 and 0040378 still need alternate angles.

The [blue balcony](https://www.mapillary.com/app/?pKey=752831168603034) at 0039573 is based on a November 11, 2016 photo by bhousel, Mapillary CC BY-SA 4.0. Roof pitches, driveway geometry and current finishes still need review.

The 2016 drive carried four cameras at one frame a second. Recorded positions trail the car by 4 to 8 m, so a lead frame is usually centred one house behind its footprint. Side cameras can also be registered facing the wrong way. Match each row to fixed features before editing. Here these are the 5 m gap north of 0050524 seen from the [side street](https://www.mapillary.com/app/?pKey=2418485021631119), the extra storey of 0061902, the low roof of 0050410 and the Huntington corner.

[Frame 1145074729252501](https://www.mapillary.com/app/?pKey=1145074729252501) looks south. The [forward](https://www.mapillary.com/app/?pKey=303149174591791) and [rear](https://www.mapillary.com/app/?pKey=222721809619526) cameras show its blue gable and peach house across the street, so those fronts moved to 0069979 and 0087392. 0057721 and 0055282 now follow the [north side](https://www.mapillary.com/app/?pKey=288760992901974) with a gray gabled bay and a tan stucco front. The [porch](https://www.mapillary.com/app/?pKey=493146608392328) moved from 0057223 to 0059766 and the [two-door cream front](https://www.mapillary.com/app/?pKey=3983654321729131) from 0050410 to 0080012. 0057223 follows the [cream stucco house](https://www.mapillary.com/app/?pKey=912726276240823) and 0050410 the [low hipped wing](https://www.mapillary.com/app/?pKey=766961440683510). All by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Side stairs, planting, roof pitches and present colours remain open. 0069979 and 0087392 have no staged camera, so their before and after frames use a fixed street view.

The rest of the west row follows the right camera in street order, north to south: [0064934](https://www.mapillary.com/app/?pKey=836920153839649), 0064039 and 0057821 beside the [gap](https://www.mapillary.com/app/?pKey=2418485021631119), [0050524 and 0058959](https://www.mapillary.com/app/?pKey=1144132716059861), [0062580](https://www.mapillary.com/app/?pKey=2817458155170920), [0093306 and 0061899](https://www.mapillary.com/app/?pKey=2833996580185854), [0067599](https://www.mapillary.com/app/?pKey=177188434261201), [0065479](https://www.mapillary.com/app/?pKey=1117759962023235), [0093571](https://www.mapillary.com/app/?pKey=766530457556198), [0088137](https://www.mapillary.com/app/?pKey=2864445773809554), [0089983](https://www.mapillary.com/app/?pKey=926829021224446), [0061626 and 0063744](https://www.mapillary.com/app/?pKey=1172368583214648), and [0061902 and 0068545](https://www.mapillary.com/app/?pKey=798827614350619). All by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Each front has its wall colour, bay side, roof form, window sizes and garage doors. 0093306 is split into a planted window bay and a set-back single garage. 0061902 keeps its eave below the rear storey. Side stairs, chimneys, door panel patterns and roof pitches remain open. The green house 0064039 and the pink house 0057821 are seen only at an angle or from a distance. 0062580 and 0040640 have no cached lead photo and no staged view.

South row, west to east: [0040640 and 0040870](https://www.mapillary.com/app/?pKey=1456538754682266), then 0039573, 0057721 and 0055282 as above, [0061496](https://www.mapillary.com/app/?pKey=288760992901974), and 0040378 and 0038086 from the [rear camera](https://www.mapillary.com/app/?pKey=935054210587963). The last two are seen only at an angle, so only colours, the dark bay and the door types are modelled. Corner house 0036564 is visible only at a frame edge and is unchanged.

North arc, west to east: [0099909 and 0064934](https://www.mapillary.com/app/?pKey=806048770307695), [0074460 and 0083742](https://www.mapillary.com/app/?pKey=179220380729114), [0078900](https://www.mapillary.com/app/?pKey=2948399818737474), [0087651](https://www.mapillary.com/app/?pKey=295533715573475), [0082515](https://www.mapillary.com/app/?pKey=1950075641821154), [0089566 and 0079430](https://www.mapillary.com/app/?pKey=484833989327374), [0072723](https://www.mapillary.com/app/?pKey=515550526519742), [0065076](https://www.mapillary.com/app/?pKey=1398467563851025), and [0063125 and 0060948](https://www.mapillary.com/app/?pKey=487695552428799). All by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. The stepped footprints 0074460, 0079430 and 0072723 and the 7.6 m height of 0099909 fix the order. Each stepped house has a window bay forward of a single garage. 0099909 is only a dark three-storey mass with a gabled garage wing. Its half timbering, bay tower and dormer are not modelled. Corner house 0025813 is not modelled. The staged cameras for 0099909, 0087651, 0082515, 0089566, 0065076, 0040378 and 0038086 do not centre their footprints, so those have no baseline frame.

Inner street, left camera. West side, south to north: 0084699, 0098387 and 0096563 from the [front camera](https://www.mapillary.com/app/?pKey=757096945003195), [0085662](https://www.mapillary.com/app/?pKey=1212118002540233), [0091927 and 0098276](https://www.mapillary.com/app/?pKey=1641094719428274), [0085044](https://www.mapillary.com/app/?pKey=2944629995858326), [0098462](https://www.mapillary.com/app/?pKey=679369109482179), [0088630](https://www.mapillary.com/app/?pKey=305131224424620), [0093803](https://www.mapillary.com/app/?pKey=1765673026947699), [0101711](https://www.mapillary.com/app/?pKey=172041391374896), and [0076601](https://www.mapillary.com/app/?pKey=2506595799486339). Arc, west to east: [0094902](https://www.mapillary.com/app/?pKey=2845796432397054), [0108845](https://www.mapillary.com/app/?pKey=958257014713254), [0092795](https://www.mapillary.com/app/?pKey=468245577760041), [0094302](https://www.mapillary.com/app/?pKey=1170054046858298), [0092907](https://www.mapillary.com/app/?pKey=451682122562740), [0101419](https://www.mapillary.com/app/?pKey=576253686671274), [0093418 and 0133652](https://www.mapillary.com/app/?pKey=826949448178067), [0043770](https://www.mapillary.com/app/?pKey=187883276488306), [0127017](https://www.mapillary.com/app/?pKey=1830060073830455), [0112111](https://www.mapillary.com/app/?pKey=850739922197017), and [0121541](https://www.mapillary.com/app/?pKey=131912238923846). South side, east to west: [0067610](https://www.mapillary.com/app/?pKey=168839785134783), [0068047](https://www.mapillary.com/app/?pKey=116905940429768), [0087481](https://www.mapillary.com/app/?pKey=1216286162161566), [0094485](https://www.mapillary.com/app/?pKey=195489629071141), and [0067881 and 0049734](https://www.mapillary.com/app/?pKey=736316520398158). All by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. The gap north of the dark blue house 0076601, the stepped footprints 0098387, 0085662, 0085044 and 0093803, and the 4 m corner house 0023095 fix the order. Most of these houses have one garage beside a front door, so each front records which side the garage is on. The south side has paired garages. A hedge hides the door of 0084699 and a van hides part of the ground floor of 0094902. Arched porches, door panel patterns, quoins, half timbering, chimneys and side stairs are not modelled. 0090520 is seen only at frame edges and is unchanged. Corner houses 0027079 and 0023095 face the east street and are not yet compared. 0094302 has no staged view that centres it, so it has no baseline frame.

For a focused rerender, append the seven-digit building IDs to the pilotAfter command, separated by spaces. Only the selected game frames are refreshed. The batch report includes all previously rendered pairs.

## Lakeshore Drive

[Corner home 0025519](https://www.mapillary.com/app/?pKey=887130248511973) by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Added siding, shuttered windows, gable, entry steps and garages. Check roof depth, driveway, corner planting and current finishes.

For a batch with missed center targets, repeat staging with the original offset and count plus `--retry`. Render the resulting batch with `-retry` appended to its name. It aims at points inside footprints, preserving the first attempt. Reject obstructed and off-axis views during review even when the center ray hits.

[Country Club Drive west side](https://www.mapillary.com/app/?pKey=571497200489048) by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. The garage pair, projecting upper window and narrow balcony drawn from this frame stood on 0053970. Counting the row from the corner puts them on 0062702, one house north, where the front now spans the stepped street wall. 0053970 is the cream house at the left edge of the frame and has its own front. The roof slope is approximate. The rear, side entry, driveway and present-day finishes need review.

For block 060750331003007 the first pass yielded 40 comparable views. Retargeting 28 missed footprints recovered 24 additional pairs. Four center misses and six projection failures remain. These counts measure render coverage only.

Block 060750331003007 on Country Club Drive, same drive by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. The west side has seventeen houses from 0063884 north to the one-storey corner house 0035574. The south side has fifteen from 0089268 west to 0041501, then four round the bend. The three-storey house 0027162 and the corner house fix the count from both ends. Recorded positions trail the car by about 10 m on this pass, so a lead frame is centred one house north of its footprint.

West side, south to north: [0063884](https://www.mapillary.com/app/?pKey=954269835344327), [0057321](https://www.mapillary.com/app/?pKey=568534110792109), [0053464](https://www.mapillary.com/app/?pKey=304382144554191), [0061270](https://www.mapillary.com/app/?pKey=3005370056348364), [0050196](https://www.mapillary.com/app/?pKey=367524921308743), [0078733](https://www.mapillary.com/app/?pKey=510331493331878), [0100719 and 0086009](https://www.mapillary.com/app/?pKey=939080126879402), [0094100](https://www.mapillary.com/app/?pKey=497061924759552), [0060411 and 0065526](https://www.mapillary.com/app/?pKey=1707653429441688), [0086898 and 0093169](https://www.mapillary.com/app/?pKey=796545857888409). 0063884, 0078733 and 0094100 have stepped street walls and are drawn as two halves. The steep roofs of 0061270 and 0094100 face the street only.

South side, east to west: [0089268](https://www.mapillary.com/app/?pKey=278527537273414), [0082401](https://www.mapillary.com/app/?pKey=2546585875636675), [0082279 and 0058355](https://www.mapillary.com/app/?pKey=220511369412569), [0058165](https://www.mapillary.com/app/?pKey=822272235383178), [0089022 and 0094529](https://www.mapillary.com/app/?pKey=318268506310549), [0085311](https://www.mapillary.com/app/?pKey=1204393360000347), [0046970 and 0027162](https://www.mapillary.com/app/?pKey=754590045239766), [0041501 and 0055763](https://www.mapillary.com/app/?pKey=4190364167694216), [0056136 and 0048091](https://www.mapillary.com/app/?pKey=954269835344327). 0046970 carried a photo of 0027162 next door and now has its own olive front with two balconies. 0027162 has a third storey behind the eave. The blue gable 0069979 and peach front 0087392 were already in place and agree with the count.

Still open: 0052615, 0068106 and 0059056 appear only at frame edges. The corner house 0035574 is one storey. Not modelled are the brick base beside the single garage of 0050196, the lower eave of 0061270, the dark siding panel of 0089022, the dormers of 0046970, the narrow third storey of 0027162, arched garage openings on 0055763, quoins and side stairs. 0050196, 0078733, 0100719, 0086009, 0094100, 0065526, 0086898 and 0093169 have no staged camera that lands on them, so they were compared in local views and have no stored pair. The row facing south across Lakeshore Drive is described below.

Block 060750331003007, the row facing Lakeshore Drive and the lake. Panoramas by marker_geo1, September 11, 2024 and October 8, 2026, Mapillary CC BY-SA 4.0, taken from Lake Merced Boulevard about 30 m from the fronts. Their recorded compass reads about 7 degrees clockwise of the houses. That was measured on the three-storey house 0056014 and holds along the row. Each house is about ninety pixels wide in the cached previews. That shows colour, storeys, roof form, garage doors and window layout, and little else. The row has 22 houses from the one-storey corner house 0029468 south to 0065541 at the bend. 0056014 and the last five stand three storeys, as the lidar heights say.

North to south: [0057927](https://www.mapillary.com/app/?pKey=29829017420033945), [0052243](https://www.mapillary.com/app/?pKey=1090353127116571), [0056014 and 0057541](https://www.mapillary.com/app/?pKey=1056799219280423), [0092254](https://www.mapillary.com/app/?pKey=534386012615830), [0092981 and 0077751](https://www.mapillary.com/app/?pKey=1591264168437274), [0048629 and 0039006](https://www.mapillary.com/app/?pKey=879515660414467), [0065028](https://www.mapillary.com/app/?pKey=1145925634781192), [0066569](https://www.mapillary.com/app/?pKey=1692515089167978), [0070466 and 0087273](https://www.mapillary.com/app/?pKey=2285896058433390), [0077260, 0056858 and 0060380](https://www.mapillary.com/app/?pKey=1464848788892110), [0037135, 0062859 and 0064566](https://www.mapillary.com/app/?pKey=1146208047940997), [0049736](https://www.mapillary.com/app/?pKey=1057579972738122), [0065541](https://www.mapillary.com/app/?pKey=846290514316914). Row fronts can now carry a third storey with its own windows, a balcony across it, dormers in a steep roof and a gable over each half. 0092254 is cream in 2024 and coral in [2026](https://www.mapillary.com/app/?pKey=1090353127116571), and is drawn coral. 0077751 has a stepped street wall and is drawn as two halves. All 21 have a staged pair. The pairs for 0070466 and 0087273 show a street tree where the houses stand.

Still open on this row: the corner house 0029468 is one storey. 0070466 and 0087273 stand behind a street tree, so their upper floors come from oblique views past it. The upper storey of 0056014 is narrower than the house and is drawn as a blank wall above a flat eave. The gambrel outline of 0062859 is drawn as a steep slope with one dormer. Not modelled are quoins, awnings, solar panels, chimneys, balusters, the solid balcony wall of 0065541 and the rusticated piers of 0077751. Colours were judged under overcast light in 2024 and low sun in 2026 and need a closer photograph. Side and rear walls are unchanged.

Block 060750331003007, the row facing south across Lakeshore Drive. The same panoramas by marker_geo1, September 11, 2024 and October 8, 2026, Mapillary CC BY-SA 4.0, looking north from Lake Merced Boulevard 27 to 40 m from the fronts. Fifteen houses stand from 0066756 at the bend east to 0059030. The first twelve are three storeys in the panoramas and 7.8 to 9.0 m in the lidar. The street climbs 3 m to the east while the roofs stay near one level, so the last three measure 6.6, 6.4 and 5.9 m.

West to east: [0066756 and 0069267](https://www.mapillary.com/app/?pKey=2917350451956883), [0061088, 0056335 and 0074647](https://www.mapillary.com/app/?pKey=1732185217868647), [0051149 and 0051479](https://www.mapillary.com/app/?pKey=898449545530419), [0044119](https://www.mapillary.com/app/?pKey=1731150347672020), [0063332, 0047922, 0072554 and 0052171](https://www.mapillary.com/app/?pKey=1963651880773604), and [0059030](https://www.mapillary.com/app/?pKey=1213356599870821). Twelve fronts now stand two storeys to an eave with a third storey above it. 0066756 and the dark green 0051149 have a balcony across the top floor. 0056335 and 0063332 carry the top floor in a mansard with two dormers. 0069267, 0074647 and 0072554 have a gable over the left half. 0047922 has a gallery across the middle floor. 0059030 is a two-storey blue-grey front under a hipped roof. All 13 have a staged pair. 0069267 and 0061088 are seen only at an angle.

Still open on this row: 0033495 and 0046171 show a garage and two floors in the panoramas but measure 6.6 and 6.4 m, too low for three drawn storeys, and keep their earlier walls until the heights are surveyed. The top floors of 0066756, 0069267, 0061088 and 0074647 are set back or narrower than the house and are drawn flush. The hipped roofs over the flat eaves, the open garage of 0069267, chimneys, quoins and the glass garage doors of 0059030 are not modelled. The one-storey houses 0038063, 0065273 and 0067810 and the small structure 0173061 at the east end are unchanged. Colours need a closer photograph. Side and rear walls are unchanged.

## Riverton Drive and Springfield Drive

Block 060750331004002 between Sloat Boulevard and the footway Emerald Lane, side and forward cameras of the drive by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. The block is the north end of the ground between Riverton and Springfield Drives: a corner house and seven row houses on Riverton, a corner house and five detached houses on Springfield.

Riverton Drive, west side, south to north: [0080460, 0082011 and 0080733](https://www.mapillary.com/app/?pKey=255517726271309), [0074380](https://www.mapillary.com/app/?pKey=167699518596431), [0065107 and 0076514](https://www.mapillary.com/app/?pKey=269337114903219), and [0068312](https://www.mapillary.com/app/?pKey=949852339108386). The address points of OpenStreetMap put 7 to 31 Riverton Drive on these footprints, and 31 can be read beside the door of the tan house. Seven fronts are modelled. The garage is under the south half of each but 0080460, whose garage is at the north end beside a recessed door, under a steep black roof. Five footprints are stepped at mid-width and are drawn as two walls: at 0082011 and 0080733 the entry half stands forward, at 0065107, 0076514 and 0068312 the garage half. 0082011 has white shutters and a braced balcony, 0080733 a bay over its entry, 0076514 green siding with black shutters over brick, and 0065107 and 0068312 a gable over the garage half. 0080460 and 0082011 are seen square on, with the garage half of 0080733. The rest of 0080733, 0074380, 0065107 and 0076514 are seen along the row, in forward frames, and 0068312 from the side with its ground floor behind a parked car. The one stored pair for this row looks along it from beside 0080460, so the fronts were compared in local views.

Springfield Drive, east side, north to south: [0047232 and 0050288](https://www.mapillary.com/app/?pKey=142896591143241), [0046775](https://www.mapillary.com/app/?pKey=312553710272860), [0054159](https://www.mapillary.com/app/?pKey=504396647381709), and [0047931](https://www.mapillary.com/app/?pKey=3686513001476979). These footprints have no address points and were counted from the Sloat corner. The recorded positions agree with the count: each reprojected frame puts its house on its own footprint. Five detached split-level fronts are modelled: a bedroom over the garage on the north half and a lower wing with one wide window on the south half, with no door on the street. 0047232 is yellow with brown frames, 0050288 and 0054159 are tan and beige with the upper floor standing out over the garage, 0046775 is cream and 0047931 has red siding over a red garage door. All five appear in the stored pairs. The modelled fronts replace the wall photographs on 0050288, 0046775, 0054159 and 0047931, which showed the right houses behind parked cars or cut off at the garage.

Still open on this block: the corner houses 0024705 and 0030082 are unchanged, and the two wall photographs on 0030082 remain. The lead for 0076514 is not downloaded. The ground floor of the north half of 0068312 is hidden by a hedge and is drawn blank. The entries of 0080733 and 0074380 are in shadow and are drawn with gates like their neighbour. The steep shingled roof over the garage half of 0074380 is drawn as a gable, and the gable of 0065107 is placed from one oblique frame. On Springfield each wing has a flat or hipped roof of its own and is drawn under a plain slope 0.9 m below the main eave. Not modelled are the side stairs and porches, chimneys, the corner windows of 0047232 and 0047931, the flower boxes of 0054159 and the glass blocks beside its wing, scalloped cornices, the arched door of 0080460, the ornaments in the gables and planting beyond a few shrubs. Colours come from one overcast pass. Side and rear walls are unchanged.

For block 060750331004002 the first pass yielded 8 comparable views from 13 staged cameras. Four cameras landed on a neighbour, and retargeting them recovered none. The fifth, 0074380, is centred on its footprint but its lead looks along the street and does not project into the view. These counts measure render coverage only.

## Riverton Drive and Middlefield Drive

Block 060750331004001 between Sloat Boulevard and Ocean Avenue, side, forward and rear cameras of the drive by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Each street has 24 two-storey row houses with one garage and a gated tunnel or door to the stair. Recorded positions cannot place a house on this pass. The lead frames for 0105850, 0109095, 0115278 and 0123104 show the west side of Riverton Drive, which belongs to the next block, and the leads for 0121560 and 0096731 are recorded on Middlefield Drive but show Riverton houses. Each house was matched by its number instead. The address points of OpenStreetMap put 8 to 92 Riverton Drive and 7 to 95 Middlefield Drive on these footprints in street order, and the numbers 40 on Riverton and 79, 83 and 87 on Middlefield can be read on the fronts. The footprints agree: the tallest, 0092188, is the house with a third storey, the seven stepped footprints at the north end of Middlefield are the houses whose garage half stands forward, and the lowest of the row, 0043680, is the low taupe house at the Sloat corner.

Riverton Drive, east side, north to south: [0109504 and 0106107](https://www.mapillary.com/app/?pKey=1374528512905821), [0106236 and 0108349](https://www.mapillary.com/app/?pKey=527648461561883), [0111599](https://www.mapillary.com/app/?pKey=462697311479303), [0099717](https://www.mapillary.com/app/?pKey=199843898619171), [0123104, 0109095 and 0105850](https://www.mapillary.com/app/?pKey=827236471228806), [0115278](https://www.mapillary.com/app/?pKey=1181058885674546), [0101314](https://www.mapillary.com/app/?pKey=924383348293792), [0107113 and 0110470](https://www.mapillary.com/app/?pKey=825840284689136), [0113820 and 0104638](https://www.mapillary.com/app/?pKey=734782447197259), [0103406 and 0112599](https://www.mapillary.com/app/?pKey=1592618610931802), and [0092188, 0104551 and 0112282](https://www.mapillary.com/app/?pKey=213335426919351). 20 fronts are modelled with the garage door, gate or door, window sizes, balcony, roof form and paint seen in the frames. The gate is under the north half and the garage under the south half, except at 0123104, where they are reversed under a gable. 0105850 has grey siding over a brick base and 0101314 a maroon balcony over a stone base. 0112599 has a gable over its garage half. 0109095 and 0092188 measure taller than the row, and their eaves are kept level with it: a roof deck stands behind the hip of the first and a third storey behind the eave of the second. 0103406 and 0112599 are seen only along the row, in forward frames. All 20 appear in the stored pairs, 0109504 only from the Sloat corner. A camera is seldom centred on its own footprint here, so each pair was compared with the frame that shows the same house.

Middlefield Drive, west side, north to south: [0074838, 0082171 and 0075970](https://www.mapillary.com/app/?pKey=502759294411147), [0079426, 0080263 and 0072414](https://www.mapillary.com/app/?pKey=288530339661855), [0122023 and 0121818](https://www.mapillary.com/app/?pKey=499127271282484), [0123928 and 0121510](https://www.mapillary.com/app/?pKey=5705336782810541), [0121851 and 0122385](https://www.mapillary.com/app/?pKey=161138725927697), [0123159](https://www.mapillary.com/app/?pKey=176891487634860), [0124283](https://www.mapillary.com/app/?pKey=1062924797570621), [0094552](https://www.mapillary.com/app/?pKey=508123783705660), [0121472 and 0123506](https://www.mapillary.com/app/?pKey=134954405320246), [0119178](https://www.mapillary.com/app/?pKey=2622515304714094), [0122406 and 0121560](https://www.mapillary.com/app/?pKey=1112801569221648), and [0096731](https://www.mapillary.com/app/?pKey=1112560022583111). 21 fronts are modelled. The garage is under the south half and the gate under the north half. The seven from 0074838 south to 0122023 are stepped and are drawn as two walls: a garage under the wide window and, 0.6 m behind it to the north, a gated tunnel under a small window. The first five of them are seen only along the row, in rear camera frames. 0074838 has a steep shingled roof over its garage half. 0123159 has a teal gable over a cream ground floor, and 0119178 and 0121472 stand on brick bases. 0096731 comes from the wall photograph already delivered for it, which shows the number 87 beside its gate. The thirteen fronts from 0123928 south appear in the stored pairs. The eight from 0074838 south to 0121818 have no usable pair and were compared in local views: the two cameras on Middlefield land on the house next door, the leads for the five nearest Sloat are later panoramas from Sloat Boulevard that do not show the Middlefield fronts, and the lead for 0121818 is not downloaded.

Fourteen of the wall photographs delivered for this block showed another house: ten on the Riverton row were of a house one to three doors north, and the one on 0121560 was of 40 Riverton Drive. The modelled fronts replace those eleven. The photographs on 0117694, 0108855 and 0129626 are also of other houses and remain. Those on 0119178, 0123506 and 0096731 showed the right house.

Still open on this block: the corner houses 0050044, 0031938, 0043680 and 0042346 are unchanged. 0117694 stands behind palms and a bougainvillea, 0108855 is seen only at a frame edge, and 0129626 only at the edge of the wall photograph of its neighbour. The entry half of 0121510 is hidden by a tree and is drawn with a gate like its neighbours. The garage doors of 0119178, 0123928 and 0094552 are hidden by cars. The third storey of 0092188 stands back from the eave and is drawn flush, and the roof over 0109095 is drawn as one tall hip. Not modelled are quoins, scalloped cornices, arched gates and garage lights, awnings, the flagstone pattern of 0101314, the diamond lights of 0122385, the curved bay of 0110470, chimneys and planting beyond a few shrubs. Colours come from one overcast pass. Side and rear walls are unchanged.

For block 060750331004001 the first pass yielded 25 comparable views from 42 staged cameras. Eleven cameras landed on a neighbour, and retargeting those footprints recovered none. Six more, 0092188, 0099717, 0104551, 0109095, 0112599 and 0123104, are centred on their footprint but their lead frame does not project into the view, because it looks along the street or at its other side. The leads for 0101314, 0121818, 0123928, 0121510, 0094552 and 0121472 are not downloaded. These counts measure render coverage only.

## Middlefield Drive and Sylvan Drive

Block 060750331004000 between Sloat Boulevard and Ocean Avenue, side camera of the drive by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Each street has 24 two-storey row houses with one garage and a gated tunnel or door to the stair. Recorded positions drift by up to two houses on this pass, so a lead frame is often centred on a neighbour. Both rows were counted from Sloat Boulevard, from the tan corner house with blue window frames on Middlefield and the blue cottage on Sylvan. The footprints agree with the count. The three canted bays 0071826, 0071040 and 0089928 on Middlefield are the green, sage and cream houses with one picture window over one garage. On Sylvan the footprints change from stepped to flat between 0099729 and 0124049, where the sage stepped house meets the flat tan one.

Middlefield Drive, east side, north to south: [0078786 and 0077552](https://www.mapillary.com/app/?pKey=474677140255792), [0073370 and 0078912](https://www.mapillary.com/app/?pKey=270531031402128), [0074573](https://www.mapillary.com/app/?pKey=152363906830260), [0075384 and 0074832](https://www.mapillary.com/app/?pKey=524492605231333), [0071826 and 0063624](https://www.mapillary.com/app/?pKey=812444649675933), [0071791 and 0071040](https://www.mapillary.com/app/?pKey=299714758444958), [0071263](https://www.mapillary.com/app/?pKey=1106292323189019), [0092625, 0089928 and 0088506](https://www.mapillary.com/app/?pKey=901795303886617), [0093365](https://www.mapillary.com/app/?pKey=911238879677146), [0090377 and 0091001](https://www.mapillary.com/app/?pKey=472344434053414), [0087322](https://www.mapillary.com/app/?pKey=319761919494723), and [0091505 and 0089714](https://www.mapillary.com/app/?pKey=2751633581813740). 21 fronts are modelled with the garage door, gate or door, window sizes, balcony, roof form and paint seen in the frames. 0077552 and 0078912 have a gable over the garage half. 0063624 has a gallery on posts across the upper floor. 0087322 and 0089714 have a single window, over the garage. 19 have a staged pair. 0078786 and 0088506 have none and were compared in their neighbours' pairs and in local views. The wall photographs that were showing on 0074573 and 0075384 were of the tan house two doors north and the taupe house next door. The modelled fronts replace them.

Sylvan Drive, west side, north to south: [0046262, 0076376 and 0072192](https://www.mapillary.com/app/?pKey=298911708433017), [0068988 and 0074070](https://www.mapillary.com/app/?pKey=1388965928127036), [0075080, 0062765 and 0064034](https://www.mapillary.com/app/?pKey=915029732396020), [0063593](https://www.mapillary.com/app/?pKey=378158423412066), [0065496 and 0066461](https://www.mapillary.com/app/?pKey=284815633306852), [0067584 and 0077407](https://www.mapillary.com/app/?pKey=341085924076610), [0098710](https://www.mapillary.com/app/?pKey=493469875026818), [0102857 and 0104548](https://www.mapillary.com/app/?pKey=911071209728725), [0107035, 0104279 and 0099729](https://www.mapillary.com/app/?pKey=301427708236089), [0124049](https://www.mapillary.com/app/?pKey=363683165082845), and [0126284 and 0121858](https://www.mapillary.com/app/?pKey=149669557117793). 22 fronts are modelled. The thirteen from 0062765 south to 0099729 are stepped at mid-width and are drawn as two walls: a garage under the wide window and, standing forward to its north, a gated tunnel under a small window. 0065496 has a gable over the garage half. The corner cottage 0046262 has no garage on Sylvan. Thirteen have a staged pair that shows the front. The staged leads for 0046262 and 0076376 are panoramas from Sloat Boulevard that do not show their Sylvan fronts. 0072192, 0075080, 0062765, 0067584, 0077407, 0107035 and 0104279 have no staged pair and were compared in their neighbours' pairs and in local views.

Still open on this block: the corner houses 0044943, 0044309 and 0030994 are unchanged. 0087756 is seen only at a frame edge and 0122287 in no front photograph. 0074070 is seen at the edge of two frames and is drawn as a plain tan front. The garage door of 0126284 is hidden by a van. Not modelled are the stepped parapet of 0076376, the arched pediments of 0071040, 0099729 and 0107035, bowed bays, awnings, arched entries, the board-and-batten upper wall of 0064034, the entry stairs beside 0071826 and 0089928, chimneys and planting. The balcony of 0104279 runs the full width and is drawn over the garage half only. Colours come from one overcast pass. Side and rear walls are unchanged.

For block 060750331004000 the first pass yielded 38 comparable views from 43 staged cameras. Retargeting the five missed footprints 0062765, 0067584, 0072192, 0078786 and 0087756 recovered none, because each camera still lands on a neighbour. These counts measure render coverage only.

## Country Club Drive and Lakeshore Drive

Block 060750331003006, from the same drive by bhousel, November 11, 2016, Mapillary CC BY-SA 4.0. Each row has seventeen houses. The one-storey houses at all four corners, the 9 m house 0126425 and the low house 0046119 fix the count, so every front is assigned by street order and not by the centre of its lead frame.

Country Club Drive side, north to south: [0124204](https://www.mapillary.com/app/?pKey=514171879948965), [0102734](https://www.mapillary.com/app/?pKey=302498394651453), [0118799](https://www.mapillary.com/app/?pKey=2362994323834738), [0126425 and 0118640](https://www.mapillary.com/app/?pKey=781558209172189), [0096874](https://www.mapillary.com/app/?pKey=2782689325314458), [0093117 and 0039055](https://www.mapillary.com/app/?pKey=453929579233109), [0039075 and 0062392](https://www.mapillary.com/app/?pKey=2667004326924077), [0057968](https://www.mapillary.com/app/?pKey=954601582025099), [0054062](https://www.mapillary.com/app/?pKey=430778197893606), [0066880 and 0161638](https://www.mapillary.com/app/?pKey=576706829970241), and [0093717](https://www.mapillary.com/app/?pKey=482366839554733). 0102734 has a steep hip up to its measured roofline. 0126425 has a third storey behind the eave. Five houses have one garage beside a front door. The entries of 0118799 and 0161638 are not visible and are not modelled.

Lakeshore Drive side, north to south: [0095197](https://www.mapillary.com/app/?pKey=837249633815534), [0092551](https://www.mapillary.com/app/?pKey=273820154440543), [0048023](https://www.mapillary.com/app/?pKey=290030309258894), [0061182](https://www.mapillary.com/app/?pKey=912360136000574), [0044810](https://www.mapillary.com/app/?pKey=788505635436262), [0061292](https://www.mapillary.com/app/?pKey=2889621161288260), [0053912](https://www.mapillary.com/app/?pKey=303227044663179), [0062252](https://www.mapillary.com/app/?pKey=227733409126756), [0067148](https://www.mapillary.com/app/?pKey=541014630442127), [0046119](https://www.mapillary.com/app/?pKey=516736162693809), [0063713](https://www.mapillary.com/app/?pKey=472054734026022), [0060383](https://www.mapillary.com/app/?pKey=137173961724093), [0053063](https://www.mapillary.com/app/?pKey=500530381133890), [0088931](https://www.mapillary.com/app/?pKey=258844322597302), and [0092823](https://www.mapillary.com/app/?pKey=470693524198291). 0061292 is split into a blue bay forward of a gray half. 0046119 has one garage and a lowered wing, though the real wing is a full storey lower. Quoins, lattice screens, door panel patterns, side stairs and roof pitches are not modelled. The corner houses 0033587, 0032489, 0026041 and 0029846 are one storey and are unchanged. The staged view for 0095197 is too distant to compare, and 0172761 and 0173568 are back-lot structures with no usable view.

## 47th Avenue

[Arched window](https://www.mapillary.com/app/?pKey=316005516820335) and [siding and plantings](https://www.mapillary.com/app/?pKey=369702814421529) by bhousel, September 13, 2016, Mapillary CC BY-SA 4.0. Restored features of 0059343 and 0044683. The trees along the sidewalk differ from these older photos. Check current planting, setbacks, garage widths and roof depth. Of 64 initial targets, 25 yielded pairs directly and 24 more after retargeting.

After the primary and retry runs, stage with the same block, offset and count plus `--alternate`. Render the batch with `-alternate` appended to its name. This chooses a different cached capture and its associated target from angles.json for each remaining candidate where available. On 060750354003001, all 12 alternatives produced centered pairs, taking coverage to 61 of 64. Centering alone cannot establish that the photographed building matches the model.

### 42nd Avenue south of Quintara

Matched the apricot balcony between the lilac and green houses using [one view](https://www.mapillary.com/app/?pKey=301381011504278) and [an adjacent view](https://www.mapillary.com/app/?pKey=208927814107684) by bhousel, Mapillary CC BY-SA 4.0, 2016-09-13. Added posts, shutters, diagonal rails and gate bars. Camera alignment appears off by roughly one parcel. Gate position and current finishes remain unconfirmed.

### 46th Avenue east side

Replaced the centered entrance and three upper windows of 0125489 using [a September 11, 2024 photograph](https://www.mapillary.com/app/?pKey=1087650152985542) by marker_geo1, Mapillary CC BY-SA 4.0. Checked two camera angles from the same panorama. The new siding, two window groups, gate and garage are estimates. Driveway slope, setback and pole placement remain open.

The same photo shows a vented front gable above the gate at 0056781. Retained the photographic wall and added the gable face and trim. The roof depth and exact pitch remain uncertain. This comparison starts after the neighboring yellow house correction.

### 44th Avenue east side

The [blue house](https://www.mapillary.com/app/?pKey=767681707265749) photographed by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0, has five pink blocks on each side of the left window and narrow outer sections on the right window. Matched 0095608 by its pink garage and cream neighbor despite a lateral camera offset. The roof shape, driveway, window proportions and current finish need review.

The [cream house next door](https://www.mapillary.com/app/?pKey=1429757884039997) photographed by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0, shows continuous paving and a glazed garage row. Updated 0097555 after the blue house correction. The property divider height and driveway grade remain estimates.

### 44th Avenue west side near Kirkham

Compared [the blue gable](https://www.mapillary.com/app/?pKey=2873174822950075) with [the adjoining house](https://www.mapillary.com/app/?pKey=812459536317879), both by bhousel, September 13, 2016, Mapillary CC BY-SA 4.0. The camera centers appear shifted. The brown neighbor and arched gate identify 0140633. Adjusted roof over the garage, siding, vent, window trim and glazing. Roof depth, forecourt and current finishes remain estimates.

At 0141366 the [brown-trimmed facade](https://www.mapillary.com/app/?pKey=812459536317879) and [side view](https://www.mapillary.com/app/?pKey=2873174822950075) show four garage windows, upper sash rails, brackets and planting beside the gate. Both photos by bhousel, September 13, 2016, Mapillary CC BY-SA 4.0. Planting size and current condition remain uncertain. The comparison also includes the neighboring blue gable correction.

### 44th Avenue west side near Lawton

Compared the [mint gable and red house](https://www.mapillary.com/app/?pKey=783467015897164) photographed by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Added the vent and window guards at 0043708, corrected the three-column garage and adjusted hedges at 0114153. The driveway widths, entrance arches and current planting remain open.

At 0038944 the [44th Avenue entry](https://www.mapillary.com/app/?pKey=295766908804202) photographed by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0, shows a broad recessed gate, red masonry base and two garage windows. Updated these details. The exact arch, driveway width and tree placement remain uncertain.

### 46th Avenue west side

Used [the blue house](https://www.mapillary.com/app/?pKey=500167869575513) photographed by marker_geo1 on September 11, 2024, Mapillary CC BY-SA 4.0, to update 0108110. Added siding, a gabled bay, window rails, garage and arched gate. A tree in the model obscures the upper floor and is absent from this view in the photograph. Its location, the driveway and bay depth remain open.

Follow-up for 0108110 using two angles of the same September 2024 panorama. Removed the tree obscuring the blue front and reduced the canopy beside the adjacent gate. Tree size is approximate and later planting is unknown.

### 47th Avenue east side

Compared [the red balcony and blue house](https://www.mapillary.com/app/?pKey=578349093324087) and [the view from the north](https://www.mapillary.com/app/?pKey=316605766522225) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Updated 0140935 and 0053539 with garage doors, gates, projected upper windows, balcony and shutters. Setbacks, roof slopes, utility pole and current finishes remain open.

The [cream house beside the red garage](https://www.mapillary.com/app/?pKey=316605766522225) by bhousel, September 13, 2016, Mapillary CC BY-SA 4.0, shows an inset entrance beneath a brown balcony. Updated 0045086 including the garage glazing, upper windows and two sloping roof sections. The roof pitch and front setback remain estimates.

### 48th Avenue east side

Compared [the glass frontage](https://www.mapillary.com/app/?pKey=1707725093361183) and [the apartment building](https://www.mapillary.com/app/?pKey=2553087304886996) by marker_geo1 on September 11, 2024, Mapillary CC BY-SA 4.0. Updated 0028624 and 0008112 with window bands, garage, projecting windows, arched entrance and approximate fire escape. Garden, setbacks, side walls and stair details remain open.

Follow-up for 0008112 using the September 2024 apartment view above. Added planted beds and timber rails around the central approach, with stair treads between the fire escape platforms. The planting, rail spacing and step count are estimates because parked vehicles and shadows obscure details.

### 41st Avenue near Noriega

The [pink house with a raised entrance](https://www.mapillary.com/app/?pKey=1218069955277946) photographed by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0, has timber planters between the stair path and driveway. Added two beds and adjusted the garage finish at 0119667. The exact dimensions and current planting are uncertain.

At 0051731 the [white gabled house](https://www.mapillary.com/app/?pKey=803597873886229) by bhousel, September 13, 2016, Mapillary CC BY-SA 4.0, has paired garage fanlights, a tall upper sash and a rounded entrance. Updated these features. Pavement extending into the street, doorway depth and tree proportions need separate review.

On the west side of 41st between Noriega and Ortega, driveway and walkway surfaces extended across the curb onto asphalt. Shortened the paving by an estimated 2.6 m and reviewed renders at 0051731, 0043162 and 0119667. The concrete strip now continues past the driveways. Curb cuts and exact sidewalk width still need review.

### Judah to Kirkham

Compared [41st Avenue](https://www.mapillary.com/app/?pKey=286425832954403) and [42nd Avenue](https://www.mapillary.com/app/?pKey=2521067338017141) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.6 m to clear the roadway. The stair path at 0077190 ends at the foot of the steps. Exact sidewalk widths, curb cuts and remaining facades are open.

### West side of 43rd Avenue south of Rivera

[Street photograph](https://www.mapillary.com/app/?pKey=3907668212658186) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Restored the two lawn strips and low hedges at 0068221. Dimensions are approximate. Present landscaping, projecting windows, adjacent stairs and remaining frontages need review.

### 48th Avenue south of Rivera

[Photo](https://www.mapillary.com/app/?pKey=461207338488472) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Replaced the generic frontage at 0041416 with a projecting upper floor, pale siding, shutters, chimney and hip roof. The closed garage door is inferred and the stair is a surface detail. Both camera crops use the same photograph. Current finishes and nearby homes remain open.

### Blue and aqua houses on 48th

[Wider view](https://www.mapillary.com/app/?pKey=616765459721839) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. The previous texture combined neighboring homes. Separated 0138258 and 0141661, including projecting bays, garage doors, trim and chimney. Entry recesses and driveway slopes remain approximate.

### 43rd Avenue south of Lincoln Way

[Street view](https://www.mapillary.com/app/?pKey=289111029485935) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Adjusted upper window divisions, roof color and trim on the stepped teal parapet at 0053828 and 0103758. Present finishes and driveway and entrance depths remain open.

### East side of 42nd Avenue south of Kirkham

[Stair approach](https://www.mapillary.com/app/?pKey=323436265871975) and [picket fence](https://www.mapillary.com/app/?pKey=280268280422811) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.65 m and pulled back fence ends. Exact curb cuts, sidewalk widths and facade alignment remain open.

### 42nd and Kirkham corner house

[Alternate street photograph](https://www.mapillary.com/app/?pKey=4005997936187735) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Added parapet bands, a low sash and iron side panels at 0118376. The stair opening stays clear. Stair depth, tree placement and gate dimensions still need checking.

### East side of 42nd Avenue between Irving and Judah

[Garage close-up](https://www.mapillary.com/app/?pKey=3797441523665159) and [Street view](https://www.mapillary.com/app/?pKey=130047469156691) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.65 m and adjusted garage paneling. Exact curb cuts, sidewalk widths and facade alignment remain open.

### West side of 44th Avenue south of Vicente

[Single garage](https://www.mapillary.com/app/?pKey=762150491127793) and [paired garages](https://www.mapillary.com/app/?pKey=367212908001127) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.65 m while preserving gate placement. Exact curb cuts, sidewalk widths and facade alignment remain open.

### 45th Avenue south of Vicente

[North view location](https://www.mapillary.com/app/?pKey=1061991280875612) and [midblock](https://www.mapillary.com/app/?pKey=2936501603300903) by andrewsnow on July 10, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.85 m on both sides. Precise curb cuts, sidewalk widths and centerline markings remain open.

### West side of 44th Avenue south of Ulloa

[Single garage](https://www.mapillary.com/app/?pKey=832807697327990) and [gambrel house](https://www.mapillary.com/app/?pKey=758548441525978) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.75 m while preserving gate placement. Exact curb cuts, sidewalk widths and facade alignment remain open.

### 45th Avenue south of Ulloa

[North view location](https://www.mapillary.com/app/?pKey=1802476643280295) by andrewsnow on July 10, 2016 and [midblock](https://www.mapillary.com/app/?pKey=474389586976167) by mmarinho on December 15, 2019, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.85 m on both sides. Precise curb cuts, sidewalk widths and centerline markings remain open.

### West side of 44th Avenue south of Santiago

[Adjacent view](https://www.mapillary.com/app/?pKey=1375363779490131) and [pink house](https://www.mapillary.com/app/?pKey=276708507512005) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.75 m and added the stepped parapet, garage canopy and adjacent balcony slab. Exact curb cuts, sidewalk widths and facade alignment remain open.

### 45th Avenue south of Santiago

[North view location](https://www.mapillary.com/app/?pKey=311482327105215) by andrewsnow on July 10, 2016 and [midblock](https://www.mapillary.com/app/?pKey=266544691863864) by andrewsnow on July 10, 2016, Mapillary CC BY-SA 4.0. Shortened private paving by an estimated 2.75 m on both sides and removed the center stripe absent in both images. Precise curb cuts, sidewalk widths and current markings remain open.

### East side of 44th Avenue south of Pacheco

[Front gate](https://www.mapillary.com/app/?pKey=825936311654724) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Restored two brick planters and trim under the upstairs window at 0074131. Planting and dimensions are approximate. Garage panels and adjacent homes remain open.

### Gray house on east 44th below Pacheco

[Oblique view](https://www.mapillary.com/app/?pKey=504617280896611) and [shifted comparison](https://www.mapillary.com/app/?pKey=203625661388417) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. The gray garage with four fanlights is at left in the second photo. Added pale bed borders and planting beside the gate at 0089853. Depth, current planting and camera alignment remain uncertain.

### West side of 41st Avenue north of Sloat

[Photo](https://www.mapillary.com/app/?pKey=203868611328432) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. The house at left with ten arches corresponds to 0053517. Added brackets beneath the eaves and pale inset panes with dark sills. The camera is offset and the roof profile and current finishes remain open.

### East side of 42nd Avenue south of Wawona

[Photo](https://www.mapillary.com/app/?pKey=292444605681402) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Added the clipped hedge beside the entry walk and low white window guard above the garage at 0134418. Vehicles obscure the garage panels. Hedge dimensions are estimates.

### East side of 42nd Avenue south of Taraval

[Photo](https://www.mapillary.com/app/?pKey=374972297091931) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Added the brick border, inset ring and upper window trim at 0053042. Parked vehicles obscure the garage. The gravel bed dimensions are estimates.

### West side of 41st between Taraval and Ulloa

[Photo](https://www.mapillary.com/app/?pKey=2542447179392391) and [neighboring view](https://www.mapillary.com/app/?pKey=180693317259406) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Shortened the visible paving on long approaches by an estimated 3.8 m to clear the roadway. Access lengths are unchanged. Restored the two trees and fenced brick planters at 0110384. Exact setbacks, tree sizes and camera alignment remain open.

### West side of 43rd Avenue south of Kirkham

[Photo](https://www.mapillary.com/app/?pKey=180926097226018) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. The 0037781 view shows the lilac house 0030282 on the right. Added its garage lights and brick edging. Shortened paving on the west row by an estimated 3.75 m to clear the road. Individual setbacks and current landscaping remain open.

### East side of 44th below Kirkham

[Photo](https://www.mapillary.com/app/?pKey=917522172365110) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Matched the pale pink stucco and continuous rose paving at 0065387. The tree obscures part of the house and the garage was open, leaving its door finish unknown.

### East side of 44th Avenue south of Ortega

[Photo](https://www.mapillary.com/app/?pKey=469928187569196) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Replaced the crossed balcony rails with a single central diamond and rectangular side panels at 0046519. Raised and widened the canopy at 0115667. Current tree shape and precise balcony dimensions remain open.

### Olive bay on 44th south of Ortega

[Photo](https://www.mapillary.com/app/?pKey=313511313592519) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Restored the low olive base, solid three-column garage panels, brown trim and pale grille at 0115749. Exact grille details and current colors remain open.

### East side of 42nd Avenue south of Ortega

[Photo](https://www.mapillary.com/app/?pKey=457012222263107) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Matched the three glazed fanlights, three columns of garage panels and elevated shrubs beside the gate at 0103672. Current planting and exact dimensions remain open.

### Gray bay on 42nd south of Ortega

[Photo](https://www.mapillary.com/app/?pKey=520396362300189) and [second angle](https://www.mapillary.com/app/?pKey=377650413494652) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Corrected the two-pane garage glazing on the blue, gray and tan homes. Narrowed the upper window and added a planter, warm base panels and entry lights at 0128172. Current colors and the lower section behind parked cars remain uncertain.

### West side of 42nd Avenue south of Rivera

[Photo](https://www.mapillary.com/app/?pKey=943096296492588) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Camera 0072925 shows four glazed fanlights, four rows of panels and two exterior lights at 0055152. The closer camera is obstructed by a container. Alignment and current finishes remain open.

### Both sides of 41st Avenue south of Rivera

[Photo](https://www.mapillary.com/app/?pKey=916989979153340) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Compared the roadway here and at [another angle](https://www.mapillary.com/app/?pKey=3754492488013382) by the same contributor. Shortened private paving by an estimated 3.6 m east and 3.8 m west to clear both traffic lanes. Individual setbacks and facade alignment remain open.

### Garage details on west 41st below Rivera

[Photo](https://www.mapillary.com/app/?pKey=916989979153340) by bhousel on September 13, 2016, Mapillary CC BY-SA 4.0. Matched five rows of panels on the pink and cream garages, added three panes on the pink door and rounded the entry. Planting and dimensions remain approximate. The comparison starts after the earlier paving fix.
