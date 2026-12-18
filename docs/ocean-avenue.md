# Ocean Avenue building audit

Open **Building audit** or press **B**. The first review is [Station 15](http://127.0.0.1:5175/#building-0004399) at 1000 Ocean Avenue. If Vite uses another port, use the same path on that server.

## Review together

1. Pick a footprint, public space or address. Choose a section from Frida Kahlo through Lee, Brighton and Plymouth. The queue covers Unity Plaza and 20 individual building sites. The [citywide survey](http://127.0.0.1:5175/survey.html#9820101/0017243) lists additional footprints, including buildings without photo comparisons. It does not certify the completeness of the underlying city survey.
2. Choose an angle. Compare the dated photograph on the left against **Rebuilt** or **Original**. Click either image to enlarge it and switch back and forth. The photo and game cameras use the same nominal coordinates, bearing and field of view. Position, mounting height and lighting differ, so expect shifts. Follow the credited source for each comparison. The [survey workflow](city-survey.md) explains which imagery can inform models and reviews.
3. Choose **Walk here** to inspect the live 3D street. Press **B** to return or release the mouse and Shift-click a pilot building while its detailed tile is loaded. Share the URL fragment to point someone to a specific comparison, such as `#building-0004399-west`.
4. Check the details that match. Record discrepancies with the side, feature and reference date. Choose **Incorrect** for a mismatch or **Insufficient evidence** for an obscured view. **Unreviewed** puts a view back in the queue. **Reconstructed** means the first model is ready for inspection. Only mark a view **Verified** after all five checks. A footprint turns green once all of its listed views pass for the current revision. Unseen sides and interiors remain outside that verdict.
5. Choose **Save review**. Each save adds an entry to that view’s history. The local Vite server stores reviews in `.cache/building-audit/reviews.jsonl` so collaborators in this workspace can read them. Reopen the panel to load new entries from another session. Drafts stay in the current browser. Static hosting uses browser storage for saved reviews as well. **Export reviews** downloads the saved history, building IDs and reference links. Export before clearing local data or sharing with another workspace.

**Reviewed** counts distinct buildings and views with a saved entry, including earlier versions. **Verified** counts explicit approvals for the current model. **Next pending view** cycles through updated views, views without a save and views marked **Unreviewed**. When a building changes, its previous notes remain in the history and its new checklist starts blank.

## Unity Plaza

Open [the plaza](http://127.0.0.1:5175/#building-unity) or [the terminal crossing](http://127.0.0.1:5175/#building-unity-loop). The two photos are perspective crops of [marker_geo1’s plaza panorama](https://www.mapillary.com/app/?pKey=1887722645734076) and [bus loop panorama](https://www.mapillary.com/app/?pKey=2247130322891643) from October 7, 2026, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). **Original** shows the block immediately before adding the plaza.

The [mapped area](https://www.openstreetmap.org/way/660088933), paths, crossing, platforms and terminal lanes are from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). **Survey** downloads the [projected and rounded ways](../src/unitySurvey.json) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Coordinates are metres along Ocean and across it relative to Lee. [SFMTA describes the site](https://www.sfmta.com/press-releases/unity-plaza-hub-will-help-connect-community-services-and-recreation). The paving art has an original substitute. The seat spacing, lights, rain gardens and play equipment are estimates. The campus stair and photo installation are still outstanding. The loop depicts pavement and crossings. It does not change live routing or add stationary buses.

Unity Plaza has its own five checks and count. The queue and progress bar include all 33 views. The original ten buildings retain their original IDs and 15 views. The plaza is selectable on the audit map and in the list. Shift-click in the street still selects buildings.

## First pass

- [Station 15](https://sf-fire.org/fire-station/san-francisco-fire-station-15) has three apparatus bays, the low service wing, rooftop tower, a curb opening and [Andy Silvestri’s mural](https://www.sfgate.com/travel/streetdate/article/Ocean-Avenue-San-Francisco-4671189.php). Check the door recesses, apron limits and partially obscured west elevation.
- At Harold, check the open fuel canopy and pump islands, then compare the [hospital](https://oceanavevethosp.com/) entrance on Harold with the fins and palms facing Ocean.
- Moving west, check Food Mart, [1019 Ocean](https://www.kushology.com/), the pink projecting bays at 1025, Orchids Café, Quickly, the sign and service counter at Beep’s, and the corner apartments over shops. The current business at 1025 is uncertain. Tenant signs, side elevations, vegetation and upper-floor details are approximations.
- The [Lee Avenue comparison](http://127.0.0.1:5175/#building-0116944-counter) shows the face of the [Beep’s Burgers](https://www.beepsburgers.com/) rocket sign. Compare its arrow pointing into the lot with the opposite face viewed from Ocean. The lettering and dimensions are estimated from photographs.

The game uses the local DataSF building survey and OpenStreetMap identifiers and names where available. [Image metadata](../public/ocean/views.json) lists the Mapillary IDs, photographers, dates, locations and links. The perspective crops by pixelpete and marker_geo1 and the projection of the mural from [pixelpete’s panorama](https://www.mapillary.com/app/?pKey=1800639054147048) are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The review uses independent sources throughout.

## West from Lee

The [Lee–Brighton set](http://127.0.0.1:5175/#building-0017243) covers Randy’s Place, Dim the Way, the projecting bays, the coffee shop and bank, and Whole Foods. Continue to the [restaurant and lot](http://127.0.0.1:5175/#building-0009661) and Avalon. At Plymouth check the [library entrance](http://127.0.0.1:5175/#building-0005025-entrance), fenced yard and auto shop. Use the photographs to check any details obscured by trees, including lettering. The yard’s use remains unresolved. These estimates have no automatic approvals.

## Maintain the comparisons

- The pilot registry and verification rules live in [buildingReview.ts](../src/buildingReview.ts). Survey IDs connect the map, history and [models](../src/ocean.ts). The review diagram reads tiles `-21_27` and `-22_27`. Adding a new corridor requires its tile, street diagram and cameras.
- Run `npm run review:ocean` with Chrome installed to refresh the game renders after model edits. Pass view keys to update only the changed model, e.g. `npm run review:ocean -- burgers counter`. Increment the export revision and update only the affected survey IDs in `modelRevisions` when making changes after review. Retain the original comparison frames. The first baseline came from the game before the Ocean Avenue model changes.
- To regenerate the optional photo crops run `npm run review:ocean -- --photos` with the project Python environment and Mapillary cache or API access. Keep raw photos and service responses in the private cache. If the station camera changes, check the four mural UV coordinates against the new crop.
- Run `npm run check:ocean` for the isolated browser test and `npm test` for the broader suite.
