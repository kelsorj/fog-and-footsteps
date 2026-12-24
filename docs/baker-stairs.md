# Baker Street stairways

[Start on Vallejo beside the west stair](http://127.0.0.1:5175/#walk--3093_-699) · [Start on Vallejo beside the east stair](http://127.0.0.1:5175/#walk--3078_-699) · [Start at Broadway](http://127.0.0.1:5175/#walk--3093_-610)

The west stair beside the [curved private entrance](https://www.mapillary.com/app/?pKey=367100601518428) has [95 concrete steps](https://www.waymarking.com/waymarks/WME5AJ_Upper_Baker_Street_Stairs_West_San_Francisco_CA). It widens into a [steep sidewalk](https://www.sfstairways.com/stairways/baker-street-south-of-vallejo-street-west-side/) midway up. The [eastern stair](https://www.sfstairways.com/stairways/baker-street-vallejo-street-to-broadway-east-side/) crosses the driveway at 2448 Baker. Its [published count](https://www.sfchronicle.com/outdoors/article/baker-street-steps-steep-and-quiet-3794296.php) gives 52 steps below the driveway and 150 above. The two routes have low concrete borders through a planted hillside. Both counts come from accounts published in 2012. Individual tread widths and planting are approximations.

The matched [west approach](https://www.mapillary.com/app/?pKey=608449906788094) and [Broadway view](https://www.mapillary.com/app/?pKey=368074391372045) are by WavyPanels, August 5, 2021. The view of [both stairs](https://www.mapillary.com/app/?pKey=1213043692612506) and the [east entrance](https://www.mapillary.com/app/?pKey=815728319707459) are by GoProMAX3M, June 9, 2022. All are Mapillary photographs under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The [2023 USGS survey](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json) places the crossing at roughly 77.5 to 77.8 m and the top of the western steps near 84.7 m. We compared the inclined walking surfaces with the median elevation of ground-class returns within 0.61 m of each stair axis, in bins about 10 cm long. Foliage leaves gaps. These are residuals against the points used for fitting.

| Section | Bins with ground returns | Median absolute difference | 90th percentile |
|---|---:|---:|---:|
| West stair | 220 of 416 | 4.8 cm | 60.9 cm |
| West sidewalk | 409 of 414 | 3.1 cm | 5.5 cm |
| East lower stair | 212 of 231 | 8.1 cm | 49.8 cm |
| Driveway | 33 of 33 | 3.2 cm | 8.8 cm |
| East upper stair | 378 of 565 | 3.8 cm | 16.6 cm |

The largest differences are near Vallejo. The existing sidewalk lies higher than the measured pavement, so the first treads meet it up to 0.83 m above the survey on the west and 0.64 m on the east. Exact grades and curbs at the road, the shape of the short vehicle approach, and the upper retaining wall remain open. The driveway serves the property and is excluded from public traffic. Neither route adds a vehicle connection to Broadway.

## Walking checks

All 102 movement checks passed in the game. Each public route was walked and run from Vallejo to Broadway and back. From sidewalk to sidewalk, each spans 88.75 m horizontally, with a climb of 29.20 m on the west and 29.25 m on the east. The checks also crossed the driveway both ways, repeated the earlier walk around the Vallejo corner and climbed and descended the 5.42 m curved private approach beside the west stair. The largest distance from a target was 5.3 cm. The west transition and east crossing also passed two direct height checks.

Five automated tests cover counts, walking surfaces, tree clearance, unloading and uninterrupted movement in both directions at walking and running speeds. These checks leave building, intersection and whole-block counts unchanged.

## Baker and Vallejo

The [2021 approach](https://www.mapillary.com/app/?pKey=608449906788094) shows a narrow driveway, a planted slope and two yellow signs. A [2022 view](https://www.mapillary.com/app/?pKey=1213043692612506) shows vehicles facing the short parking area. The former 9 m wide road continued uphill. The revised model keeps the apron at Vallejo, then follows an approximately 3.4 m drive toward the east landing. The two signs, slope planting and edges are approximations. The model leaves off the lettering.

At Baker and Vallejo, the share of the surveyed curb within one meter of the game fell from 84.1% to 80.1%. In the other direction it rose from 74.2% to 92.0%. The driveway endpoint 50507000 lacks enough curb length for a comparison after the road correction. The Broadway comparison stayed at 79.4% and 85.6%. All remain open in the [intersection audit](intersection-audit.csv).

| View | Earlier game | Revised game |
| --- | --- | --- |
| West entrance | [Before](../public/audit/changes/bakerwest-before.png) | [After](../public/audit/changes/bakerwest-after.png) |
| Both climbs | [Before](../public/audit/changes/bakertwin-before.png) | [After](../public/audit/changes/bakertwin-after.png) |
| East entrance | [Before](../public/audit/changes/bakereast-before.png) | [After](../public/audit/changes/bakereast-after.png) |
| Upper walk | [Before](../public/audit/changes/bakerhigh-before.png) | [After](../public/audit/changes/bakerhigh-after.png) |
