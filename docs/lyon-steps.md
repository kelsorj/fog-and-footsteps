# Lyon Street Steps from Broadway to Green

[Start at Broadway](http://127.0.0.1:5175/#walk--3227_-611) · [Look uphill from Vallejo](http://127.0.0.1:5175/#walk--3223_-705) · [Start at Green](http://127.0.0.1:5175/#walk--3219_-811)

The former route climbed straight through the garden. From Broadway, the new stairway reaches an overlook, splits to either side of the planted terrace, then turns back to the center just above Vallejo. Across the street, two steep flights descend to a planted island near Green. All four walks passed in the game. The count for the short connecting flights and all three intersection outlines remain open.

## Compare the same camera before and after

The links show game renders. Street photographs are linked separately. The first four sources are by WavyPanels (August 5, 2021) and GoProMAX3M (June 8, 2022) on Mapillary under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The positions inside the stairway show the game only.

| Location | Game before | Game after | Street evidence |
|---|---|---|---|
| Broadway | [Before](../public/audit/changes/lyon-summit-before.png) | [After](../public/audit/changes/lyon-summit-after.png) | [Mapillary](https://www.mapillary.com/app/?pKey=230758485608836) |
| Vallejo facing the plaque | [Before](../public/audit/changes/lyon-up-before.png) | [After](../public/audit/changes/lyon-up-after.png) | [Mapillary](https://www.mapillary.com/app/?pKey=115499394153395) |
| Vallejo looking north | [Before](../public/audit/changes/lyon-down-before.png) | [After](../public/audit/changes/lyon-down-after.png) | [Mapillary](https://www.mapillary.com/app/?pKey=354467659505869) |
| Green Street | [Before](../public/audit/changes/lyon-green-before.png) | [After](../public/audit/changes/lyon-green-after.png) | [Mapillary](https://www.mapillary.com/app/?pKey=224828763214458) |
| Upper flight | [Before](../public/audit/changes/lyon-upper-before.png) | [After](../public/audit/changes/lyon-upper-after.png) | Game only |
| Upper approach to garden | [Before](../public/audit/changes/lyon-middle-before.png) | [After](../public/audit/changes/lyon-middle-after.png) | Game only |
| Overlook | [Before](../public/audit/changes/lyon-balcony-before.png) | [After](../public/audit/changes/lyon-balcony-after.png) | Game only |
| Flower bed and gate | [Before](../public/audit/changes/lyon-garden-before.png) | [After](../public/audit/changes/lyon-garden-after.png) | Game only |
| Terrace plan | [Before](../public/audit/changes/lyon-plan-before.png) | [After](../public/audit/changes/lyon-plan-after.png) | Game only |
| Retaining wall | [Before](../public/audit/changes/lyon-wall-before.png) | [After](../public/audit/changes/lyon-wall-after.png) | Game only |
| Landing on lower climb | [Before](../public/audit/changes/lyon-base-before.png) | [After](../public/audit/changes/lyon-base-after.png) | Game only |
| Foot of lower climb | [Before](../public/audit/changes/lyon-steep-before.png) | [After](../public/audit/changes/lyon-steep-after.png) | Game only |

## What the survey supports

The [San Francisco Chronicle](https://www.sfchronicle.com/outdoors/article/lyon-street-boasts-the-perfect-steps-3794332.php) describes eight runs of 15 steps near Broadway and two runs of 62 below Vallejo. The model uses those counts. Around the garden, the model uses 11 steps on either side of the overlook, 17 returning toward the plaque and 13 between the plaque and Vallejo. Those three counts are estimates from the available space and rise. The photographs do not show every riser. No total count has been certified.

[SF Stairways](https://www.sfstairways.com/stairways/lyon-street-vallejo-street-to-broadway/) documents the terraces, planted garden and heart sculpture. The game marks the sculpture with a simple gold heart. The artwork, flowers, foliage, benches, stonework and individual rails are approximations. [SFGATE](https://www.sfgate.com/magazine/article/GetOut-View-From-the-Lyon-Street-Stairs-2922400.php) describes the trees at the Green approach.

We fitted the sloping walking surfaces to [2023 USGS laser measurements](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json). Along the stair axis, each sample is the median elevation of returns within 0.61 m on either side, in successive bins about 10 cm long. The errors compare that median to the inclined walking surface at the center of the bin. These figures measure fit to the same data used to build the slopes. They cannot certify the height of an individual step.

| Sloping runs | Upper and lower elevation | Samples | Median absolute difference | 90th percentile |
|---|---|---:|---:|---:|
| Eight upper runs | 102.93 to 85.11 m | 459 | 1.2 cm | 3.5 cm |
| Plaque to Vallejo | 80.39 to 78.20 m | 43 | 0.8 cm | 1.8 cm |
| Two lower runs | 77.60 to 55.00 m | 350 | 3.0 cm | 8.6 cm |

The middle garden lies at about 83.36 m. The upper midpoint has a wider landing at 94 m and the landing between the lower flights slopes from 66.2 to 66 m. The first fit at the plaque missed by a median of 14 cm. Moving the top of that flight 30 cm uphill and its foot 23 cm uphill brought it to the fit shown here. The largest lower difference is 73 cm, so the median should not be read as a uniform tolerance.

## Walking and curb checks

Each route was walked from Broadway through Vallejo to Green and uphill again, using both sides of the terrace. All 56 sections ended within 21 cm of their targets without resetting the walker. The [upper](../tools/lyon-steps.test.mjs) and [lower](../tools/lyon-lower.test.mjs) tests check ramp continuity, collision barriers, rail positions, landings, ground clearance and unloading. The two sides of the island reconnect on foot. The new pavement does not route cars across the stairs.

## Presidio edge

The [laser returns](../public/audit/changes/lyon-intensity.png) show Broadway, Vallejo and Green from left to right. Each view spans 50 m with a red dot every 5 m. The [curb comparison](../public/audit/changes/lyon-survey.png) shows the revised game edges in coral and the city survey in cyan. Survey lines run through the stair alignment. The game keeps the pedestrian route separate from the road. The two [new pavement outlines](../tools/lyon-gates.test.mjs) leave vehicle routing unchanged.

| Location | Street view in the game | Overhead in the game | Reference |
| --- | --- | --- | --- |
| Broadway | [Before](../public/audit/changes/lyonpresidio-before.png) · [After](../public/audit/changes/lyonpresidio-after.png) | [Before](../public/audit/changes/lyon-apron-before.png) · [After](../public/audit/changes/lyon-apron-after.png) | [WavyPanels](https://www.mapillary.com/app/?pKey=230758485608836) |
| Vallejo | [Before](../public/audit/changes/lyonmarker-before.png) · [After](../public/audit/changes/lyonmarker-after.png) | [Before](../public/audit/changes/lyon-end-before.png) · [After](../public/audit/changes/lyon-end-after.png) | [WavyPanels](https://www.mapillary.com/app/?pKey=115499394153395) |

Broadway extends west to a closed iron gate with stone piers. Vallejo has a short straight edge between two curves, a diamond marker and a separate tall pole. Wall heights, foliage, post details and paving finishes are approximate.

The [curb register](intersection-audit.csv) reports the percentage of surveyed edge within one meter of the game, then the reverse measurement. Broadway (26887000) fell from 64.1% and 74.8% to 59.6% and 65.7% after extending the approach to the gate. Vallejo (30821000) rose from 33.1% and 51.3% to 37.5% and 55.2%. Green (26893000) remains at 66.4% and 65.4%. The Green driveway cut is a local detail outside the automated measurement. All three discrepancies remain open. No intersection or whole block was signed off.

## The house beside the landing

[2460 Lyon](http://127.0.0.1:5175/blocks.html#060750132002005) passed all five building checks. The city land-use record `DAGid_87986_20261208` identifies building `0009856` as residential. Four June 8, 2022 Mapillary views by GoProMAX3M show the [twin garage arches](https://www.mapillary.com/app/?pKey=120815127505126), [five small windows and dark railings](https://www.mapillary.com/app/?pKey=553928513226037), [smaller side door](https://www.mapillary.com/app/?pKey=533501728623717) and [balcony and cornice](https://www.mapillary.com/app/?pKey=210092131362778). The rebuilt house follows the 2023 USGS roof measurements, with a median elevation of 94.94 m above the Vallejo end and 95.23 m over the center.

The [Getty Images photograph published by SFGATE](https://www.sfgate.com/realestate/article/dianne-feinstein-billionaires-row-mansion-20403210.php) shows the numbered post, low iron gate and four stone piers facing the garden. All 34 walking checks passed. We walked both frontages in both directions, approached all three Vallejo doors and climbed two steps from the public landing to the closed gate before returning to the terrace. The 0.36 m rise in the game compares with 0.33 m between the survey medians. The rear roof projections, carved trim and shrubs are approximate. The check ends at the gate and leaves the public stairway, garden and rest of the block for separate review.

Matched house views show the [arches before](../public/audit/changes/lyon-arches-before.png) and [after](../public/audit/changes/lyon-arches-after.png), and the [corner before](../public/audit/changes/lyon-roof-before.png) and [after](../public/audit/changes/lyon-roof-after.png). These four street angles count as one verified building.
