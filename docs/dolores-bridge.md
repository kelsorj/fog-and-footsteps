# Mission Dolores Park footbridge at 19th and Church

The [19th Street promenade](http://127.0.0.1:5175/#walk--2224_3280) now crosses both J Church tracks on a concrete arch. The [park design report](https://sfrecpark.org/DocumentCenter/View/1414/Mission-Dolores-Design-Report-PDF#page=8) identifies the crossing. The [city planning file](https://commissions.sfplanning.org/cpcpackets/Mission%20Dolores%20Park%20Appeals%20Packet%205-2-2013.pdf#page=84) describes the former stop below.

## Matched views

Each pair uses the same camera, with the [stair clearance pass](stair-clearance.md) as the baseline. The street photos are by marker_geo1 on Mapillary, October 8, 2026 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).

| View | Street photo | Game before | Game after |
|---|---|---|---|
| Church entrance | [Globe lamps and steps](https://www.mapillary.com/app/?pKey=1362202475783477) | [Before](../public/audit/changes/dolores-church-before.png) | [After](../public/audit/changes/dolores-church-after.png) |
| From the north | [Peaked mesh screen](https://www.mapillary.com/app/?pKey=1354674633244955) | [Before](../public/audit/changes/dolores-north-before.png) | [After](../public/audit/changes/dolores-north-after.png) |
| From the south | [Arch and painted panels](https://www.mapillary.com/app/?pKey=4740081269609581) | [Before](../public/audit/changes/dolores-south-before.png) | [After](../public/audit/changes/dolores-south-after.png) |

## Elevations and access

[USGS lidar from 2023](https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_SanFrancisco_1_B23/ept.json) places the rail bed near 31.99 m, the west landing at 38.06 m, the deck crown at 38.83 m and the screen peak at 43.33 m. The median absolute difference between the fitted deck and the 328 survey points used to shape it was 0.02 m. The arch underside, 13 risers and rib spacing are estimates.

All 41 in-game checks passed. They covered eight bridge walks, four passages below, three barrier contacts, eight sidewalk walks, twelve junction routes and six crosswalk traversals. At 18 sample points above the tracks, the minimum modeled clearance from terrain to arch was 5.82 m, excluding rail hardware. See the [bridge tests](../tools/dolores-bridge.test.mjs) and [street tests](../tools/church-fit.test.mjs).

## Church Street

The game now models an estimated 8.2 m of pavement on Church, down from 16 m. Traffic routes and street surfaces share the adjusted junctions at Hancock, 19th and Cumberland. Both crossings of Church now span 7.56 m with six bars each. The crossing of 19th has seven bars, visible in [fryanpan’s November 10, 2026 panorama](https://www.mapillary.com/app/?pKey=29246760531674619).

**Five [automated curb checks](intersection-audit.csv) remain outside tolerance** at 20th, Cumberland, 19th, Hancock and 18th. The park-side curb estimate includes part of the rail cut and embankment, making the paved road appear wider.

The former stop stairs, east landing details, planting and remaining signs still need review. This work adds no building verifications.
