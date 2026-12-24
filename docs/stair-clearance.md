# Outdoor stair clearance

On December 23, 2026, the game had 201 mapped stair segments. The audit checked each against the road strokes in the tile that draws it. These are geometry checks. They do not establish that a flight or a street has the right alignment, width or elevation.

| Game measure | Before | After |
|---|---:|---:|
| Segments with tread centers or posts in a road | 129 | 0 |
| Tread centers and posts in a road | 3,769 | 0 |
| Treads | 22,341 | 18,418 |
| Rail posts | 9,835 | 8,203 |

The change reserves space around the treads when the game builds a nearby tile. It splits rails at crossings and keeps the underlying pedestrian routes. The [citywide regression test](../tools/stairways.test.mjs) checks both treads and rail posts. The five matched camera comparisons below use Mapillary photos ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Each photograph was compared locally. The images linked here are game renders.

| Location | Street photo | Game views | Remaining checks |
|---|---|---|---|
| Jean Way at Anza | [marker_geo1 · 2026-10-05](https://www.mapillary.com/app/?pKey=3281898885353938) | [Before](../public/audit/changes/stepsjean-before.png) · [After](../public/audit/changes/stepsjean-after.png) | Confirm the retaining wall, parking and flight width. |
| Dixie Alley at Market | [marker_geo1 · 2026-10-06](https://www.mapillary.com/app/?pKey=2942962889392662) | [Before](../public/audit/changes/stepsdixie-before.png) · [After](../public/audit/changes/stepsdixie-after.png) | Check the grade, separate sidewalk and tree cover. |
| Liberty at Noe | [fryanpan · 2026-11-10](https://www.mapillary.com/app/?pKey=1693551662298994) | [Before](../public/audit/changes/noestairs-before.png) · [After](../public/audit/changes/noestairs-after.png) | Check the upper stair alignment and planting. |
| 20th at Sanchez | [fryanpan · 2026-11-10](https://www.mapillary.com/app/?pKey=3205615836304801) | [Before](../public/audit/changes/sanchezstairs-before.png) · [After](../public/audit/changes/sanchezstairs-after.png) | Verify the landing and surrounding vegetation. |
| 19th at Church | [marker_geo1 · 2026-10-08](https://www.mapillary.com/app/?pKey=1362202475783477) | [Before](../public/audit/changes/steps19th-before.png) · [After](../public/audit/changes/steps19th-after.png) | The [subsequent bridge review](dolores-bridge.md) restored the arch and deck. The disused platform steps still need evidence. |

## Segments requiring individual review

In the initial clearance run, eleven short segments fell entirely within the area reserved for the street or sidewalk. The bridge at 19th below has since been modeled separately. Check for duplicate geometry, a flight continuing beyond the road, or a separate elevated structure before making further changes.

| Street | Start in the game | Prior treads | Prior posts |
|---|---|---:|---:|
| Franconia St | [-685.2, 5059.8](http://127.0.0.1:5175/#walk--685_5060) | 4 | 4 |
| 19Th St | [-2214.2, 3280.9](http://127.0.0.1:5175/#walk--2214_3281) | 16 | 10 |
| Mayflower St | [-781, 5461](http://127.0.0.1:5175/#walk--781_5461) | 7 | 6 |
| Bradford St | [-978.1, 5906.5](http://127.0.0.1:5175/#walk--978_5906) | 8 | 6 |
| Encinal Walk | [-6002.4, 3048.3](http://127.0.0.1:5175/#walk--6002_3048) | 6 | 6 |
| Unnamed 186 | [-788.9, 5045.3](http://127.0.0.1:5175/#walk--789_5045) | 8 | 6 |
| Filbert Steps | [570.3, -1019.1](http://127.0.0.1:5175/#walk-570_-1019) | 50 | 26 |
| Lulu Aly | [-4817.5, 5630.5](http://127.0.0.1:5175/#walk--4818_5630) | 7 | 6 |
| Wyton Ln | [-6919, 6645.5](http://127.0.0.1:5175/#walk--6919_6646) | 10 | 6 |
| Filbert Steps | [683.1, -1019.2](http://127.0.0.1:5175/#walk-683_-1019) | 8 | 6 |
| Filbert Steps | [681.2, -1021.7](http://127.0.0.1:5175/#walk-681_-1022) | 13 | 8 |

## Replay notes

Of 35 nearby building views, 28 reproduced the saved images. One Bradford view changed in the background and was checked again against the same photo. Six University views (0032298, 0026551, 0040026, 0055544, 0056020, 0059514) differed from their original saved photo and game hashes. A second render with stair clearance disabled gave identical images for those six. Retain the prior evidence pending a separate camera review. No building gained a verification from the stair changes.
