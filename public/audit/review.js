// A captured view, an automated lead and a reviewer's judgement are separate records.
const $ = (id) => document.getElementById(id)
// Preserve the old lead IDs so notes survive the surface corrections.
const freeways = [
  'sixth-seventh',
  'eighth-ninth',
  'bryant-ten',
  'central-split',
  'bayshore-split',
  'octavia-ramps',
  'vermont-ramp',
  'potrero-ramps',
  'king-sixth',
  'mariposa-ramps',
  'pennsylvania-ramps',
  'alemany-split',
  'silver-ramps',
  'paul-ramps',
  'third-bayshore',
  'alemany-west',
  'bosworth-ramps',
  'geneva-ramps',
  'san-jose-ramps',
  'daly-border',
]
const waterfront = [
  'ferry-building',
  'harry-bridges',
  'embarcadero-plaza',
  'ferry-plaza',
  'oracle-park',
  'home-plate',
  'china-basin',
  'mission-creek',
  'mission-bay',
  'chase-center',
]
const west = [
  'treasure-island',
  'east-span',
  'way-28353177',
  'way-133809962',
  'way-1561749820',
  'way-1561749816',
  'way-99060801',
  'way-99060807',
  'way-133809964',
  '5-landmark',
  '5-junction',
  'hangars',
  'relation-19585233',
  'way-1428380764',
  'cityside',
  '5-open',
  'ti-landing',
  'yerba-buena',
  'west-span',
  'double-deck',
  'rincon',
  'harrison-loop',
  'first-essex',
  'fremont-exit',
  'third-decks',
  'fourth-fifth',
  'mission-first',
  ...waterfront,
  ...freeways,
]
const downtown = [
  'beale-plaza',
  'salesforce-park',
  'transbay-hall',
  'yerba-gardens',
  'mlk-memorial',
  'union-square',
  'dewey',
  'civic-plaza',
  'city-hall',
  'city-hall-steps',
]
const crosstown = [
  'stockton-crossing',
  'hyde-lombard',
  'cathedral',
  'geary-plaza',
  'peace-plaza',
  'peace-pagoda',
  'music-concourse',
  'de-young',
  'hamon-tower',
  'living-roof',
  'bandshell',
]
const howard = [
  'moscone-west',
  'moscone-south',
  'howard-bridges',
  'howard-walk',
  'creativity',
  'carousel',
  'sfmoma',
  'sfmoma-oculus',
  'sfmoma-east',
  'minna',
  'ross-alley',
  'broadway-east',
  'broadway-west',
]
const passages = [
  'four-blocks',
  'commercial-walk',
  'front-link',
  'davis-link',
  'drumm-link',
  'portsmouth',
  'park-tower',
  'saint-george',
  'decker',
  'grove-block',
  'webster-bridge',
  'cottage-row',
  'long-bridge',
  'campus-path',
  'winston',
  'winston-east',
]
const shipyard = [
  'pier-70',
  'loft-roof',
  'loft-entry',
  'frame-15',
  'shops-21',
  'iron-works',
  'maryland',
  'louisiana',
  'crane-cove',
  'keel-park',
  'crane-beach',
  'station-a',
  'sophie-maxwell',
  'power-stack',
]
const gate = [
  'golden-gate',
  'gate-approach',
  'fort-arch',
  'fort-point',
  'sally-port',
  'fort-court',
  'fort-light',
  'marine-drive',
]
const wharf = [
  'hyde-pier',
  'hyde-gate',
  'jones-wharf',
  'pier-47',
  'scoma-walk',
  'pier-45',
  'pampanito',
  'hyde-harbor',
]
const lanes = [
  'edgardo',
  'reno-stairs',
  'san-antonio',
  'redfield',
  'attridge',
  'houston-steps',
  'goldberg',
  'broderick',
  'locust',
  'pacific-ave',
  'thomas-ave',
  'pinar',
  'vista-steps',
  'glen-walk',
]
const village = ['west-access', 'sunnydale', 'sunnydale-hub', 'amani', 'malosi']
const hillwalks = [
  'cooper-alley',
  'zeno',
  'filbert-west',
  'filbert-steps',
  'filbert-bend',
  'greenwich-steps',
  'greenwich-bend',
  'fort-mason-lanes',
  'birmingham',
  'catherine',
  'treat-end',
  'vulcan',
  'monument-way',
  'copper-alley',
  'lamson',
  'ohlone',
  'hamerton',
  'ingleside-path',
  'parkmerced-approach',
  'tiled-steps',
  'moraga-walk',
  'park-golf',
]
const parkway = [
  'toll-plaza',
  'toll-lanes',
  'bridge-patrol',
  'toll-tunnel',
  'girard',
  'girard-under',
  'girard-exit',
]
const blocks = [
  'macalla',
  'healy',
  'potrero-eve',
  'arkansas',
  'memory-lane',
  'memory-north',
  'memory-south',
  'pier-96',
  'medical-center',
  'connecticut',
  'kirkwood',
]
const roads = coverage.roads.locations.map((r) => r.id)
const surfaces = []
const routes = new Map(
  Object.entries({
    downtown,
    howard,
    passages,
    shipyard,
    gate,
    wharf,
    lanes,
    village,
    hillwalks,
    parkway,
    blocks,
    roads,
    crosstown,
    surfaces,
    west,
    freeways,
    waterfront,
  }),
)
const tour = (mode) => routes.get(mode)
const observations = {
  'toll-plaza': [
    'Updated',
    'Check the eight lanes converging toward San Francisco under one continuous canopy.',
  ],
  'toll-lanes': [
    'Updated',
    'Follow a southbound lane between the booths. Check the spacing and the painted approaches.',
  ],
  'bridge-patrol': [
    'Updated',
    'Compare the long patrol wing with the detached booths and the lower road beside the building.',
  ],
  'toll-tunnel': [
    'Updated',
    'Follow the covered road west under the plaza and Bridge Patrol. The portal heights are estimates.',
  ],
  girard: ['Updated', 'Check both elevated carriageways, the side ramps and the gap over Girard.'],
  'girard-under': ['Updated', 'Follow Girard under both decks. Look for supports in the lanes.'],
  'girard-exit': [
    'Updated',
    'Follow the lower road toward Marina Boulevard. Check the east end of the ramps.',
  ],
  macalla: [
    'Updated',
    'Follow the bend beside the parking area. The older round tank outline overlapped both.',
  ],
  healy: ['Updated', 'Inspect the bend and the bridge columns from above. This is a private road.'],
  'potrero-eve': [
    'Updated',
    'Check the two five-story wings, setback and open garden. Courtyard dimensions are estimated.',
  ],
  arkansas: [
    'Updated',
    'Follow the service drive between the new housing and the cleared block. Verify the west side as development continues.',
  ],
  'memory-lane': [
    'Updated',
    'Trace the loop from Middle Point Road past Fairfax. The cleared parcels are approximate.',
  ],
  'memory-north': [
    'Updated',
    'Check the new apartment frontage uphill from Fairfax and the space along Memory Lane.',
  ],
  'memory-south': ['Updated', 'Check the angled southern wing and the return bend of Memory Lane.'],
  'pier-96': [
    'Updated',
    'The modeled private drive passes south of the gatehouse. Confirm the gate and turning space.',
  ],
  'medical-center': [
    'Updated',
    'Check the curve on the uphill side of campus. A low survey return had become a nine-meter wall.',
  ],
  connecticut: [
    'Updated',
    'Look uphill along the centerline. The former obstruction had a survey height of ten centimeters.',
  ],
  kirkwood: [
    'Updated',
    'Both street sources show a through lane at Rankin. Confirm whether any smaller roadside structure remains.',
  ],
  'cooper-alley': ['Updated', 'Walk north to Jackson. Check the narrowest point between the two facades.'],
  zeno: [
    'Updated',
    'Follow the drive through the gap. Check the curb at the entrance and the end of the street.',
  ],
  'filbert-west': [
    'Updated',
    'Look up toward Pioneer Park. Check the side slope and the uninterrupted flight beside the houses.',
  ],
  'filbert-steps': [
    'Updated',
    'Climb the wooden section to Darrell Place. Check the landing where the steps turn toward Montgomery.',
  ],
  'filbert-bend': ['Updated', 'Look for the turn at the cliff and both short approaches near Sansome.'],
  'greenwich-steps': [
    'Updated',
    'Follow the steps around the corner toward Montgomery and check that the landing is clear.',
  ],
  'greenwich-bend': ['Updated', 'Check the staggered turn where the stairs meet the east end of Greenwich.'],
  'fort-mason-lanes': [
    'Updated',
    'Look for two service lanes around the buildings. Check the cross connection and the southern exit.',
  ],
  birmingham: ['Updated', 'Check the bend in the service road near the building at the southeast end.'],
  catherine: ['Updated', 'Look east from Mission. The narrow private court ends at a doorway.'],
  'treat-end': [
    'Updated',
    'Check the end of Treat just past Mistral. The pavement should stop outside the building.',
  ],
  vulcan: ['Updated', 'Look up the long stairway between the houses and follow it toward Levant.'],
  'monument-way': [
    'Updated',
    'Check the turns between Upper Terrace and the lower landing. Look for any pavement under the roofs.',
  ],
  'copper-alley': ['Updated', 'Follow the diagonal passage between the houses and check both entrances.'],
  lamson: [
    'Updated',
    'Check the narrow walk near the bend. Its width is estimated from the space between the walls.',
  ],
  ohlone: [
    'Updated',
    'Follow the curved service lane from Sussex to Surrey. Watch the west wall at the bend.',
  ],
  hamerton: ['Updated', 'Look for the turn in the steps and check the clearance at both ends of the stairs.'],
  'ingleside-path': ['Updated', 'Follow the footpath and watch the narrow end between the buildings.'],
  'parkmerced-approach': ['Updated', 'Check the bend in the short service drive beside the apartment block.'],
  'tiled-steps': [
    'Updated',
    'Look uphill for distinct landings and colored risers. The color bands are a simplified interpretation.',
  ],
  'moraga-walk': [
    'Updated',
    'Check the narrow line between houses. The survey lists a pedestrian street and access needs review.',
  ],
  'park-golf': [
    'Updated',
    'Follow the curve of the service drive and check where it ends near the clubhouse.',
  ],
  'hyde-pier': [
    'Updated',
    'Follow the timber pier around the bend. Look for piles and open water below the deck.',
  ],
  'hyde-gate': [
    'Updated',
    'Walk toward the museum entrance. The gate should stop you before the closed pier.',
  ],
  'jones-wharf': [
    'Updated',
    'Check the turn at Jefferson and the clear water between the inner lagoon and Pier 47.',
  ],
  'pier-47': [
    'Updated',
    'Follow Al Scoma Way from shore, around the restaurant and out to the working pier.',
  ],
  'scoma-walk': [
    'Updated',
    'Check the waterside route along the striped awnings. The land should end at the edge of the pier.',
  ],
  'pier-45': [
    'Updated',
    'Trace the service road between the sheds to the open apron on the former Shed C site.',
  ],
  pampanito: [
    'Updated',
    'Look for the submarine alongside the bay face of the pier. Check the strip of water between the hull and the piles.',
  ],
  'hyde-harbor': [
    'Updated',
    'Compare the two rows of slips with the breakwater. Boat sizes and berths are illustrative.',
  ],
  edgardo: ['Updated', 'Walk west through the narrow lane. Check the left wall as you approach the far end.'],
  'reno-stairs': [
    'Updated',
    'Follow the steps into the recess between the buildings. Check for a clear landing.',
  ],
  'san-antonio': ['Updated', 'Trace the short drive from the street to the bend between the buildings.'],
  redfield: [
    'Updated',
    'Check both legs of this L-shaped alley. The walk should turn north between the buildings.',
  ],
  attridge: ['Updated', 'Check the narrow drive along the offset walls as it approaches the north end.'],
  'houston-steps': ['Updated', 'Look down the steps and walk along the passage to the next street.'],
  goldberg: [
    'Updated',
    'Follow the slim gap between the buildings. The long side wall should stay clear of the walkway.',
  ],
  broderick: [
    'Updated',
    'Follow the curved drive between Vallejo and Broadway. Check the separate stair route.',
  ],
  locust: [
    'Updated',
    'Walk under the upper floor facing California Street. Check both openings and the ceiling.',
  ],
  'pacific-ave': [
    'Updated',
    'Check the line of Pacific Avenue and the sidewalk along the edge of the playground.',
  ],
  'thomas-ave': ['Updated', 'Follow the curve of Thomas Avenue around the Presidio housing to the east end.'],
  pinar: [
    'Updated',
    'Look between the buildings on Baker for the passage. Its line through the gap is approximate.',
  ],
  'vista-steps': [
    'Updated',
    'Walk the staggered stair path and watch the edges of the houses at the landings.',
  ],
  'glen-walk': [
    'Updated',
    'Follow the diagonal path to Chenery. Check that the walk stays clear of the corners of the houses.',
  ],
  'west-access': [
    'Updated',
    'Check the turn from Sunnydale Avenue and follow the bypass alongside the occupied rows.',
  ],
  sunnydale: [
    'Updated',
    'Trace Santos across the new blocks. Look for duplicate streets or old buildings in the roadway.',
  ],
  'sunnydale-hub': [
    'Updated',
    'Find the recessed entry on the low community building and the open corner facing the crossing.',
  ],
  amani: [
    'Updated',
    'Look into the two open courtyards. Compare the newer blocks with the older rows to the west.',
  ],
  malosi: [
    'Updated',
    'Follow Sunrise toward Malosi. Check the courtyard and distinguish the construction sites from completed blocks.',
  ],
  'golden-gate': [
    'Updated',
    'Follow the span past both towers toward the Marin Headlands. Check the curve into the south end. The north shore is distant scenery.',
  ],
  'gate-approach': [
    'Updated',
    'Check that both directions of US 101 join the six-lane bridge and leave the ground at the same spot.',
  ],
  'fort-arch': [
    'Updated',
    'Look across the four ribs of the arch from the bay. The deck should clear the lighthouse and ramparts.',
  ],
  'fort-point': [
    'Updated',
    'Locate the open parade ground, the two bastions and the entrance facing the bluff. Follow Marine Drive to its turnaround.',
  ],
  'sally-port': [
    'Updated',
    'Walk directly through the sally port. The brick vault should stay above you and the paving should continue into the courtyard.',
  ],
  'fort-court': [
    'Updated',
    'Turn toward the three tiers of arches, then return through the same passage to the waterfront.',
  ],
  'fort-light': [
    'Updated',
    'Check the iron lighthouse above the west stair tower. Compare the gap between its lantern and the steelwork.',
  ],
  'marine-drive': [
    'Updated',
    'Follow the two sides of the parking loop and the footpath to the entrance. The highway belongs on the bridge above the fort.',
  ],
  'pier-70': [
    'Updated',
    'Follow 20th to 22nd through the historic core. Check how the open frame spans the approach to the water.',
  ],
  'loft-roof': [
    'Updated',
    'Count five raised strips of roof glazing with a wider center section. Check that 22nd stays open along the south wall.',
  ],
  'loft-entry': [
    'Updated',
    'Approach the red portal from Maryland Street and inspect the steelwork and glazing at eye level.',
  ],
  'frame-15': [
    'Updated',
    'Walk east under the eight bays of Building 15. Check that the columns leave the street clear.',
  ],
  'shops-21': [
    'Updated',
    'Follow the jog on 21st beside the west workshops. Check the turn into Louisiana and the gap between the shop walls.',
  ],
  'iron-works': [
    'Updated',
    'Compare the brick machine shop and the separate wing. Follow the bend in 20th at the eastern end.',
  ],
  maryland: [
    'Updated',
    'Look south along Maryland Street. Follow the route to the steel frame and watch for corners cutting into the road.',
  ],
  louisiana: [
    'Updated',
    'Check the concrete grid on Building 2, the brick shops and the alignment of Louisiana Street toward 22nd.',
  ],
  'crane-cove': [
    'Updated',
    'Find both crane towers, the slipway and the beach. Check that water reaches the sand without cutting across the path.',
  ],
  'keel-park': [
    'Updated',
    'Walk down the painted slipway. Check the rails and rows of timber blocks on either side.',
  ],
  'crane-beach': [
    'Updated',
    'Walk across the sand toward the bay. The beach should be continuous and the water should stop you at its edge.',
  ],
  'station-a': [
    'Updated',
    'Follow Georgia Lane past the long industrial hall. Check the cleared strip on the power station side.',
  ],
  'sophie-maxwell': [
    'Updated',
    'Inspect the red facade and roof from Maryland Street. Check the worksite beyond it against the date of your reference.',
  ],
  'power-stack': [
    'Updated',
    'Look for the tapered chimney beside the remaining power plant. Compare the worksites with the streets on the inset.',
  ],
  'four-blocks': [
    'Updated',
    'Compare the four towers from east to west. Check the two taller end towers and the gaps over the cross streets.',
  ],
  'commercial-walk': [
    'Updated',
    'Climb the stairs from Commercial Street and follow the promenade toward the Ferry Building.',
  ],
  'front-link': [
    'Updated',
    'Walk east over Front Street. Check the paving, planted edges and the uninterrupted crossing above traffic.',
  ],
  'davis-link': [
    'Updated',
    'Follow Davis underneath the pedestrian bridge. The walking surface should stay at street level.',
  ],
  'drumm-link': [
    'Updated',
    'Check the separation of the promenade from Drumm Street and the entrances on each side.',
  ],
  portsmouth: [
    'Updated',
    'Check the hotel edge and the open view up Kearny after removal of the pedestrian bridge. The construction perimeter is illustrative.',
  ],
  'park-tower': [
    'Updated',
    'Compare the setbacks of Park Tower above Beale and check the clear route beside the base.',
  ],
  'saint-george': ['Updated', 'Follow the passage past the building corners and check the bend at the end.'],
  decker: ['Updated', 'Check the narrow diagonal route between the buildings and its outlet to the street.'],
  'grove-block': [
    'Updated',
    'Follow Grove along the Opera House block. Check that the old footprint no longer blocks the road.',
  ],
  'webster-bridge': [
    'Updated',
    'Walk below the enclosed Japan Center bridge. Check the clearance across both sides of Webster.',
  ],
  'cottage-row': [
    'Updated',
    'Follow the narrow walkway beside the green space. Check the edges of the houses.',
  ],
  'long-bridge': [
    'Updated',
    'Check the revised approach to Long Bridge Street and the clear route past the newer blocks.',
  ],
  'campus-path': [
    'Updated',
    'Check the paths at the Wellness Center and the removal of former parking lanes through the building.',
  ],
  winston: [
    'Updated',
    'Follow the eastbound lane under the mall. Check the entry, the ceiling and the exit.',
  ],
  'winston-east': [
    'Updated',
    'Walk the westbound lane from the opposite side. Check the divider and clearance below the shops.',
  ],
  'treasure-island': [
    'Updated',
    'Follow the causeway between the flat island and the wooded hill. Check the new waterfront, fields and bridge. The Oakland shore is distant scenery.',
  ],
  'east-span': [
    'Updated',
    'The east span now has separate curved decks, a single tower and a bike path. Inspect the ramp connections and the change in deck heights by the tunnel.',
  ],
  'way-28353177': [
    'Check',
    'The field was classified as a sports center and missed by the first screen. Verify the diamond orientation and the boundary with the construction parcel.',
  ],
  'way-133809962': [
    'Check',
    'The Ketcham diamond now appears beside the soccer fields. Check home plate, the outfield edge and nearby structures.',
  ],
  'way-1561749820': [
    'Updated',
    'The Glens complex now includes the main field and three small pitches. Spectator facilities and fencing still need a closer look.',
  ],
  'way-1561749816': [
    'Updated',
    'Check the sidelines and the spacing of the three smaller pitches along the main field. The white markings are illustrative.',
  ],
  'way-99060801': [
    'Updated',
    'The smaller Gaelic field now has grass and field lines. Check the setback from the road and the neighboring field.',
  ],
  'way-99060807': [
    'Check',
    'The mapped grass footprint is unusually wide for one Gaelic pitch. Verify how it is subdivided before accepting the markings.',
  ],
  'way-133809964': [
    'Check',
    'The Job Corps diamond is now visible beside the courts. Check its orientation and the buildings along the edge.',
  ],
  '5-landmark': [
    'Check',
    'The two-story Job Corps building now uses the public building footprint and height. Check the entrance, facade and parking areas.',
  ],
  '5-junction': [
    'Check',
    'The island roads now follow the mapped street network. Verify which sections of Avenue D and 4th remain open during redevelopment.',
  ],
  hangars: [
    'Updated',
    'Buildings 2 and 3 now have broad doors and vaulted roofs. Check the apron and shoreline in front of both hangars.',
  ],
  'relation-19585233': [
    'Check',
    'The plaza and curved terminal now appear beside Avenue of the Palms. Check the paving, planting and access from the ferry.',
  ],
  'way-1428380764': [
    'Check',
    'The marina now has docks and a promenade. Check the connection between the ramps and the shore. Boat locations are illustrative.',
  ],
  cityside: [
    'Updated',
    'Isle House now rises above its podium beside the waterfront park. Check the neighboring blocks against the latest construction phase.',
  ],
  '5-open': [
    'Updated',
    'The waterfront lawn now has footpaths and trees. Compare the promenade and the edge of the park along the water.',
  ],
  'ti-landing': [
    'Updated',
    'Check the floating landing, covered waiting area and breakwater. The pier is visual only.',
  ],
  'yerba-buena': [
    'Updated',
    'The hill now has trees, paths and the summit park. The freeway stops at the tunnel portals. Check the hillside roads and beach access.',
  ],
  'west-span': [
    'Updated',
    'Follow the two suspension sections over the central anchorage to San Francisco. Check tower spacing and the two decks.',
  ],
  'double-deck': [
    'Updated',
    'Follow the upper deck into San Francisco and the lower deck toward Oakland. Check the gap between them where the steel trusses end.',
  ],
  rincon: [
    'Updated',
    'Both decks now carry through Rincon Hill above the streets. Check the approaches where the ramps start to peel away.',
  ],
  'harrison-loop': [
    'Updated',
    'Trace the Harrison exit from the upper deck, over the Sterling entrance and back under both decks. Check the opening at each merge.',
  ],
  'first-essex': [
    'Updated',
    'Follow the entrances from 1st and Essex to the lower deck. Check the clearance beneath the westbound exits.',
  ],
  'fremont-exit': [
    'Updated',
    'Follow the upper deck exit to the Fremont and Folsom split. Check the separate elevated bus connection to the Transbay terminal.',
  ],
  'third-decks': [
    'Updated',
    'Look east from the parallel roadways at 3rd. The eastbound lanes should pass under the westbound lanes toward the bridge.',
  ],
  'fourth-fifth': [
    'Updated',
    'Trace the 4th and 5th Street entrances and exits across the freeway. Check the crossings at different heights and where each ramp meets the street.',
  ],
  'mission-first': [
    'Updated',
    'Four tree records shared one spot inside the junction. Check the clear lane and crosswalk ahead, then walk past 1st to inspect the sidewalk trees.',
  ],

  'sixth-seventh': [
    'Updated',
    'Follow both directions from 6th. Check the 7th Street split and where the Bryant entrance joins the eastbound lanes.',
  ],
  'eighth-ninth': [
    'Updated',
    'Follow the exit above the Harrison entrance to the separate 8th Street and 9th Street branches.',
  ],
  'bryant-ten': [
    'Updated',
    'Trace the US 101 northbound exit to 9th at Bryant, then follow the separate 10th Street entrance south over Brannan.',
  ],
  'central-split': [
    'Updated',
    'Check both flyovers between the Central Freeway and I-80. Look underneath for the 10th Street ramp and Potrero Avenue.',
  ],
  'bayshore-split': [
    'Updated',
    'Follow the westbound merge onto US 101 South. The northbound road crosses above it on its way to the Central Freeway.',
  ],
  'octavia-ramps': [
    'Updated',
    'Trace both directions to Market at Octavia. Check the Mission and Duboce split and the 13th Street entrance loop.',
  ],
  'vermont-ramp': [
    'Updated',
    'Follow the northbound exit up to Vermont at Mariposa and look for a step where it leaves the freeway.',
  ],
  'potrero-ramps': [
    'Updated',
    'Check the separate Potrero, Bayshore and Cesar Chavez branches. Follow both approaches over the lower streets.',
  ],
  'king-sixth': [
    'Updated',
    'Follow King and 6th separately across Mission Creek. The northbound 6th exit crosses over both through roads.',
  ],
  'mariposa-ramps': [
    'Updated',
    'Check the stacked Mariposa and 18th Street movements on both sides. Pay particular attention to the steep uphill transitions.',
  ],
  'pennsylvania-ramps': [
    'Updated',
    'Check the 25th Street fork, Pennsylvania entrances and long northbound exit. The warehouses should clear both decks.',
  ],
  'alemany-split': [
    'Updated',
    'Trace the four turns from US 101 to I-280 and the four in reverse. Check that the Alemany branches remain accessible below.',
  ],
  'silver-ramps': [
    'Updated',
    'Follow the southbound and northbound Silver exits below the freeway connectors. Check the divided Silver Avenue bridge.',
  ],
  'paul-ramps': [
    'Updated',
    'Follow the Paul exit to San Bruno and Mansell, then check the Bayshore entrances and the Paul Avenue underpass.',
  ],
  'third-bayshore': [
    'Updated',
    'Check the split to 3rd and the beginning of the Candlestick exit. The southern continuation is outside the terrain.',
  ],
  'alemany-west': [
    'Updated',
    'Check both pairs of Alemany ramps and the crossings at the ends of this section.',
  ],
  'bosworth-ramps': [
    'Updated',
    'Trace the Bosworth and San Jose entrances, then check the Monterey crossings and San Jose exit beneath I-280.',
  ],
  'geneva-ramps': [
    'Updated',
    'Follow the Ocean and Geneva approaches on either side. Both divided streets cross above the freeway.',
  ],
  'san-jose-ramps': [
    'Updated',
    'Trace the San Jose exit and entrance near Mission. Inspect the return to ground level and clearance over the lower road.',
  ],
  'daly-border': [
    'Updated',
    'Check where the John Daly ramps peel away from I-280. The far ends of the ramps lie outside the city model.',
  ],
  'twin-peaks': [
    'Updated',
    'Christmas Tree Point now has two radio towers, a low transmission building, a loop, parking, a viewing terrace and hillside trails. Check the turns and views from the wall. Stall layout and planting are approximate.',
  ],
  embarcadero: [
    'Updated',
    'The two sides now follow separate routes past the streetcar tracks. Check the median and the approaches to Chestnut and Lombard. Lane widths and markings remain approximate.',
  ],
  '0-landmark': [
    'Updated',
    'Look down on the cross-shaped ridge, the glazed seams and the forecourt on the north side.',
  ],
  '21-landmark': ['Updated', 'Check the playing field inside the seating bowl and the gap toward the bay.'],
  'ferry-building': [
    'Updated',
    'Check the height of the clock tower, the two arcaded wings and the alignment with Market Street.',
  ],
  'harry-bridges': [
    'Updated',
    'Check the clock against San Francisco time in the game, then walk through the central passage to the bay.',
  ],
  'embarcadero-plaza': [
    'Updated',
    'Check the brick terraces and the crossing to Harry Bridges Plaza. The old fountain sculpture has been removed.',
  ],
  'ferry-plaza': [
    'Updated',
    'Check the rooftop lettering, market apron and covered landings. The boats and gangways are scenery.',
  ],
  'oracle-park': [
    'Updated',
    'Check the open grandstand, foul poles and the short right-field wall facing the cove.',
  ],
  'home-plate': [
    'Updated',
    'Walk out toward the scoreboard. Look left for the fan lot and right for the brick arcade.',
  ],
  'china-basin': [
    'Updated',
    'Compare the waterfront paths, central lawn and four Mission Rock blocks across the channel.',
  ],
  'mission-creek': [
    'Updated',
    'Check the bascule frame and the roadway between the ballpark and Mission Bay.',
  ],
  'mission-bay': ['Updated', 'Follow Third Street past the campus, Mission Bay Commons and the arena.'],
  'chase-center': [
    'Updated',
    'Check the layered arena roof, neighboring offices and the park between Terry Francois Boulevard and the bay.',
  ],

  '23-junction': [
    'Updated',
    'The stripes now end separately at shared corners. Check the street on the steep side of Hyde.',
  ],
  'stockton-crossing': [
    'Updated',
    'Check the four diagonal arms at the center. The mapped routes still meet, with space between the ends of the paint.',
  ],
  'hyde-lombard': [
    'Updated',
    'Compare the two southern corners at the top of the winding block. Keep an eye on the cable car tracks down Hyde.',
  ],
  cathedral: [
    'Updated',
    'Look for the four curved roof sections and the gold cross. Check the steps on both sides and the lower wing behind the nave.',
  ],
  'geary-plaza': [
    'Updated',
    'Walk from Geary across the terrace to the bronze entrance. The corner windows should frame both sides.',
  ],
  'peace-plaza': [
    'Updated',
    'Follow the paving from Post Street between the malls. The seating and plantings approximate a completed plaza during renovation.',
  ],
  'peace-pagoda': [
    'Updated',
    'Look up between the five copper roofs for the open supports and radial beams. Check the rings and gold tip above.',
  ],
  'music-concourse': [
    'Updated',
    'Look along the three fountain basins toward the bandshell. The grove combines mapped trees and approximate rows.',
  ],
  'de-young': [
    'Updated',
    'Check the copper building, four courts and pedestrian approach above the underground garage.',
  ],
  'hamon-tower': [
    'Updated',
    'Look up at the corner where the tower turns above the museum roof. Check the glass observation floor.',
  ],
  'living-roof': [
    'Updated',
    'Check the planted domes and round skylights on either side of the central glass roof. The contours are approximate.',
  ],
  bandshell: [
    'Updated',
    'Follow the open aisle to the stage. Check the arch, the columns on both sides and the view back toward the fountains.',
  ],
  '4-landmark': [
    'Updated',
    'Look for the folded glass walls along Howard and the mechanical equipment on the roof.',
  ],
  'moscone-west': [
    'Updated',
    'Follow the folded glass frontage along Howard around the corner to Fourth. Look for the canopy over the main doors.',
  ],
  'moscone-south': [
    'Updated',
    'Check the recessed entrances under the white sun screens. The rooftop panel arrays are approximate.',
  ],
  'howard-bridges': [
    'Updated',
    'Compare the curved garden crossing with the straight enclosed bridge. The street should remain open under both.',
  ],
  'howard-walk': [
    'Updated',
    'Walk east under the glazed bridge toward Third Street. The enclosed corridor is exterior scenery.',
  ],
  creativity: [
    'Updated',
    'Follow the open plaza between the museum and the playground. The garden path now slopes down from the bridge.',
  ],
  carousel: [
    'Updated',
    'Check the circular pavilion and striped roof. The interior and carousel machinery are omitted.',
  ],
  sfmoma: ['Updated', 'Compare the stepped brick galleries with the taller, pale expansion behind them.'],
  'sfmoma-oculus': [
    'Updated',
    'Check the entrance from across Third Street. The canopy and doors should be clear of tree trunks.',
  ],
  'sfmoma-east': [
    'Updated',
    'Check the rippled eastern wall and the gap between the museum and its neighbors. The facade is a simplified model.',
  ],
  minna: [
    'Updated',
    'Walk the passage between the two newspaper buildings. The older survey filled the whole street.',
  ],
  'ross-alley': [
    'Updated',
    'Follow the narrow lane between the storefronts from Jackson toward Washington. Check the clearance at each end.',
  ],
  'broadway-east': [
    'Updated',
    'Both carriageways should stop at the portals. The surface streets continue above the tunnel. The interior is closed.',
  ],
  'broadway-west': [
    'Updated',
    'Check the two openings from west of the Hyde Street overpass. Try walking on both levels.',
  ],
  'beale-plaza': [
    'Updated',
    'Follow the paths through the plaza. Check the cross paths, planting beds and benches. The arrangement of seats and trees is illustrative.',
  ],
  'salesforce-park': [
    'Updated',
    'Trace the garden loop above First and Fremont. Check the skylights, play area and fountain. The roof is scenery. Walking stays at street level.',
  ],
  'transbay-hall': [
    'Updated',
    'Walk through on Fremont Street. Check clearance below the transit deck and look up at the lattice and branching columns.',
  ],
  'yerba-gardens': [
    'Updated',
    'Follow the paths around the Great Lawn. Check the terrace along Howard and the boundary with Moscone North.',
  ],
  'mlk-memorial': [
    'Updated',
    'Check the curved waterfall, basin and stone panels from the lawn. The cascade is a static model.',
  ],
  'union-square': [
    'Updated',
    'Check the paved square and its approaches, corner palms, planters and pavilions. The terraces are simplified.',
  ],
  dewey: ['Updated', 'Look up at the column and bronze figure, then check the sightline across the square.'],
  'civic-plaza': ['Updated', 'Compare the two playgrounds, lawns and rows of trees along the central walk.'],
  'city-hall': ['Updated', 'Check the dome, light courts, wings and entrance facing Civic Center Plaza.'],
  'city-hall-steps': [
    'Updated',
    'Follow the central walk toward Polk Street. Check the view of the columns, steps and dome from the plaza.',
  ],
  '26-landmark': [
    'Updated',
    'The dome and two light courts replace the solid roof. Check the proportions against the plaza.',
  ],
  '26-open': ['Updated', 'Check the two play areas, paths and lawns on either side of the tree-lined walk.'],
  '35-landmark': [
    'Updated',
    'Check the continuous raised deck, rooftop gardens and skylights across the transit center.',
  ],
  '35-open': ['Check', 'Verify the lawn, paths and the waterfall along the terrace at the south end.'],
  'way-40060675': [
    'Check',
    'Compare the shore, five parking areas and paths. Vegetation uses 2021 land cover. Check current construction and access separately.',
  ],
  'way-82207054': [
    'Check',
    'Check the boundary between the Great Meadow and the waterfront buildings. Tree locations are approximate.',
  ],
  'relation-8346137': [
    'Check',
    'Check tree cover, paths and exposed stretches of Presidio Parkway. The 2021 woodland data predates recent changes.',
  ],
  'way-91114607': [
    'Updated',
    'Check the paths above the Main Post tunnels and the connection from Halleck Street to Mason Street.',
  ],
  'way-436484314': [
    'Check',
    'Check the open center and the two paths to Beale Street. The camera now looks between the surrounding towers.',
  ],
  '28-open': [
    'Updated',
    'Check the paved route through the plaza between the two malls. The model approximates a finished plaza during renovation.',
  ],
  '32-landmark': [
    'Updated',
    'Compare the roof openings and the turn of the observation tower toward the street grid.',
  ],
  '7-landmark': [
    'Updated',
    'Walk over the tunnels toward the bay. Check the open paths near the visitor center. The tunnel mouths are illustrative and have no playable interiors.',
  ],
  '18-landmark': ['Sample', 'Check the open court, gate and approach from the fountain.'],
  '3-junction': [
    'Updated',
    'The approach now connects to the new loop. Check its transition to the pedestrian side of Twin Peaks Boulevard.',
  ],
}
const restored = [
  'way-1329130170',
  'way-27656676',
  'way-446183018',
  'way-84821725',
  'way-500283910',
  'way-257344295',
  'way-641734127',
]
for (const id of restored)
  observations[id] = ['Updated', 'Check the mapped surface and its edges against nearby paths and buildings.']
const previous = new Set([
  ...restored,
  ...downtown,
  ...crosstown,
  ...howard,
  ...passages,
  ...shipyard,
  ...gate,
  ...wharf,
  ...lanes,
  ...village,
  ...hillwalks,
  ...parkway,
  ...blocks,
  '32-landmark',
  '0-landmark',
  '20-junction',
  '21-junction',
  '22-junction',
  '23-junction',
  '24-junction',
  '40-junction',
  ...sites
    .filter((s) => s.kind === 'open' && !['11-open', '20-open', '21-open', '25-open'].includes(s.id))
    .map((s) => s.id),
  '4-landmark',
  '26-landmark',
  '30-landmark',
  '35-landmark',
  '35-junction',
  '21-landmark',
  ...west,
  'twin-peaks',
  'embarcadero',
  '7-open',
  '27-landmark',
  '27-open',
  '29-landmark',
])
for (const id of ['7-open', '13-open', '27-landmark', '27-open', '29-landmark']) {
  observations[id] = [
    'Updated',
    'The model now includes this water surface. Check the shore and surrounding land cover. The banks and vegetation still need detail.',
  ]
}
const checks = {
  landmark: 'Check the silhouette, roof, entrance and approach.',
  junction:
    'Check the curb, markings, grade and connecting streets. Try the overhead view for the full junction.',
  open: 'Check water, trees, paths, playing surfaces and access.',
}
const colors = {
  Updated: '#9ce8d4',
  Issue: '#ffa781',
  Check: '#e9c875',
  Sample: '#b3c5cb',
  Reviewed: '#81b7ff',
}
// One assessment per feature, even if the screen also picked up a neighborhood sample.
// The same park may have additional views at different coordinates.
const sampleKey = ({ source, x, z }) => `${source}#${x}_${z}`
const samples = new Map(sites.map((row) => [sampleKey(row), row]))
const extra = []
const aliases = new Map()
for (const lead of [...coverage.leads, ...coverage.rechecks]) {
  const sample = samples.get(sampleKey(lead))
  if (sample) {
    sample.coverage = lead.coverage
    sample.initial = lead.initial
    aliases.set(lead.id, sample.id)
  } else extra.push(lead)
  const id = sample?.id ?? lead.id
  surfaces.push(id)
  previous.add(id)
}
const base = [...sites.slice(-2), ...sites.slice(0, -2), ...extra].map((row) => {
  const measured = row.coverage !== undefined
  const [status, reason] =
    observations[row.id] ??
    (measured
      ? [
          'Check',
          row.kind === 'Playing field'
            ? 'Verify the playing surface, line markings and orientation. Some shared fields have no inferred markings.'
            : 'Verify paths, planting and boundaries against the source.',
        ]
      : ['Sample', checks[row.kind]])
  const change = measured
    ? `The game’s matching ground layer went from ${row.initial}% to ${row.coverage}% of this footprint. `
    : ''
  return { ...row, status, reason: change + reason }
})
for (const row of coverage.roads.locations) {
  base.push({
    ...row,
    status: 'Check',
    reason: `The road centerline runs ${row.length} m inside footprint ${row.lot}. Check for a covered passage, a change of level or a misplaced outline.`,
  })
}
const svg = $('map'),
  ns = svg.namespaceURI
const make = (tag, attrs) => {
  const node = document.createElementNS(ns, tag)
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val)
  return node
}
const districtPaths = []
const names = Array.from(new Set(coverage.areas.map((row) => row[0]))).sort()
for (const name of names) $('area').add(new Option(name, name))
const prefix = 'sf-review:v1:'
let notes = {},
  rows = [],
  focusId = '',
  enabled = true
function load() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key.startsWith(prefix)) {
        const item = JSON.parse(localStorage.getItem(key))
        if (item?.id && Number.isFinite(item.x + item.z)) notes[item.id] = item
      }
    }
  } catch {
    noStorage()
  }
  rows = [...Object.values(notes).filter((n) => n.id.startsWith('pin-')), ...base]
}
function noStorage() {
  enabled = false
  $('storage').textContent = 'Storage unavailable. Export before closing.'
}
function save(row, text, rating) {
  const record = {
    id: row.id,
    label: row.label,
    name: row.name,
    x: row.x,
    z: row.z,
    text,
    rating,
    updated: new Date().toISOString(),
  }
  if (rating || text.trim() || row.id.startsWith('pin-')) notes[row.id] = record
  else delete notes[row.id]
  if (enabled)
    try {
      if (notes[row.id]) localStorage.setItem(prefix + row.id, JSON.stringify(record))
      else localStorage.removeItem(prefix + row.id)
      $('storage').textContent = 'Saved locally · ' + new Date().toLocaleTimeString()
    } catch {
      noStorage()
    }
  progress()
}
function progress() {
  const n = Object.values(notes)
  $('progress').textContent =
    n.filter((r) => r.rating).length +
    ' assessed by you · ' +
    n.filter((r) => r.text?.trim()).length +
    ' written notes'
}
function status(row) {
  return notes[row.id]?.rating || row.status || 'Check'
}
function clear() {
  focusId = ''
  $('filter').value = $('search').value = $('area').value = ''
  history.replaceState(null, '', location.pathname)
}
function selectRow(id) {
  clear()
  location.hash = id
}
for (const [name, ring] of coverage.areas) {
  const path = make('path', { d: 'M' + ring.join('L') + 'Z' })
  const title = make('title', {})
  title.textContent = name
  path.append(title)
  path.onclick = () => {
    clear()
    $('area').value = name
    render()
  }
  svg.append(path)
  districtPaths.push([name, path])
}
function locationName(x, z) {
  const p = new DOMPoint(x, z)
  return districtPaths.find(([, path]) => path.isPointInFill(p))?.[0] || 'San Francisco'
}
function marker(row) {
  const dot = make('circle', {
    cx: row.x,
    cy: row.z,
    r: row.id === focusId ? 188 : 96,
    fill: colors[status(row)] || colors.Check,
  })
  const title = make('title', {})
  title.textContent = row.label
  dot.append(title)
  dot.onclick = () => selectRow(row.id)
  return dot
}
// Draw the exact survey geometry so short overlaps are visible even
// when the roof hides the road in an overhead view of the game.
function streetPlan(row) {
  const frame = make('svg', { viewBox: '0 0 400 240', role: 'img', 'aria-label': row.reason })
  const x = row.outline.map((p) => p[0]),
    z = row.outline.map((p) => p[1])
  const w = Math.max(...x) - Math.min(...x),
    h = Math.max(...z) - Math.min(...z)
  const scale = Math.min(360 / (w + 20), 180 / (h + 20))
  const cx = Math.min(...x) + w / 2,
    cz = Math.min(...z) + h / 2
  const points = (p) =>
    p.map(([a, b]) => [(a - cx) * scale + 200, (b - cz) * scale + 103].join(',')).join(' ')
  const lot = make('polygon', { points: points(row.outline), fill: '#627986', stroke: '#acc5ce' })
  const clip = make('clipPath', { id: 'clip-' + row.id })
  clip.append(lot.cloneNode())
  frame.append(clip, lot)
  for (const [width, path] of row.lines) {
    const line = make('polyline', {
      points: points(path),
      fill: 'none',
      stroke: '#4bafa0',
      'stroke-width': width * scale,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    })
    frame.append(line)
    const overlap = line.cloneNode()
    overlap.setAttribute('stroke', '#ff935f')
    overlap.setAttribute('clip-path', 'url(#clip-' + row.id + ')')
    frame.append(overlap)
    const middle = line.cloneNode()
    middle.setAttribute('stroke', '#f4faf8')
    middle.setAttribute('stroke-width', '1.5')
    middle.setAttribute('stroke-dasharray', '5 4')
    frame.append(middle)
  }
  frame.append(make('rect', { x: 0, y: 208, width: 400, height: 32, fill: '#0b171e' }))
  for (const [x, label, color] of [
    [44, 'Road', '#4bafa0'],
    [149, 'Building', '#acc5ce'],
    [273, 'Overlap', '#ff935f'],
  ]) {
    const text = make('text', { x: x + 18, y: 229, fill: '#eaf5fa', 'font-size': 13 })
    text.textContent = label
    frame.append(make('rect', { x, y: 219, width: 11, height: 11, rx: 2, fill: color }), text)
  }
  return frame
}
function card(row) {
  const el = $('card').content.firstElementChild.cloneNode(true)
  const find = (s) => el.querySelector(s)
  const mine = notes[row.id]
  const custom = row.id.startsWith('pin-')
  const line = find('small')
  function update() {
    const route = tour($('filter').value)
    const stop = route ? String(route.indexOf(row.id) + 1).padStart(2, '0') + ' / ' + route.length : ''
    line.textContent = [stop, status(row), row.name, row.kind].filter(Boolean).join(' · ').toUpperCase()
    line.style.color = colors[status(row)] || colors.Check
  }
  update()
  find('h2').textContent = row.label
  find('.reason').textContent =
    row.reason ?? 'Pinned from the game. Describe what looks wrong and what you expected to see.'
  if (custom) find('.photo').remove()
  else if (row.outline) find('.photo').replaceChildren(streetPlan(row))
  else {
    const setImage = (before) => {
      const file = (before ? 'previous/' : 'views/') + row.id + '.jpg'
      find('img').src = file
      find('img').alt = (before ? 'Previous view of ' : 'Game view of ') + row.label
      find('.image').href = file
      find('.compare').textContent = before ? 'Show current' : 'Show before'
    }
    setImage(false)
    find('.compare').hidden = !previous.has(row.id)
    find('.compare').onclick = () => setImage(find('.compare').textContent === 'Show before')
  }
  const pin = row.x + '_' + row.z
  find('.pin').href = '#' + (custom ? pin : row.id)
  find('.play').href =
    '../index.html#' +
    (row.kind === 'site' ? row.id : row.kind === 'junction' ? 'walk-' + pin : 'audit-' + pin)
  if (row.source) find('.source').href = row.source
  else find('.source').remove()
  const assessment = find('select'),
    text = find('textarea'),
    toggle = find('.note')
  assessment.value = mine?.rating || ''
  text.value = mine?.text || ''
  const open = (show) => {
    text.hidden = !show
    toggle.textContent = show ? 'Hide note' : text.value ? 'Edit note' : 'Add note'
  }
  open(Boolean(text.value || custom))
  toggle.onclick = () => {
    open(text.hidden)
    if (!text.hidden) text.focus()
  }
  const write = () => {
    save(row, text.value, assessment.value)
    update()
    const dot = svg.querySelector('#marker-' + row.id)
    if (dot) dot.setAttribute('fill', colors[status(row)])
  }
  text.oninput = write
  assessment.onchange = () => {
    write()
    if (assessment.value === 'Issue') open(true)
  }
  return el
}
function render() {
  const mode = $('filter').value,
    area = $('area').value,
    query = $('search').value.toLowerCase().trim()
  const route = tour(mode)
  const selected = rows.filter(
    (r) =>
      (!focusId || r.id === focusId) &&
      (!area || r.name === area) &&
      (!mode || (route ? route.includes(r.id) : mode === 'mine' ? notes[r.id] : status(r) === mode)) &&
      [r.name, r.label, r.kind, r.id, notes[r.id]?.text].join(' ').toLowerCase().includes(query),
  )
  if (route) selected.sort((a, b) => route.indexOf(a.id) - route.indexOf(b.id))
  for (const [name, path] of districtPaths) path.classList.toggle('active', name === area)
  svg.querySelectorAll('circle').forEach((c) => c.remove())
  for (const row of selected.slice().reverse()) {
    const dot = marker(row)
    dot.id = 'marker-' + row.id
    svg.append(dot)
  }
  $('count').textContent =
    selected.length === 1
      ? '1 location · ' + selected[0].x + ', ' + selected[0].z + ' m'
      : selected.length.toLocaleString() + ' locations'
  $('cards').replaceChildren(...selected.map(card))
  if (!selected.length) {
    if (mode === 'roads' && !roads.length) {
      const summary = document.createElement('p')
      summary.textContent =
        'No overlaps of four meters or more in the current street screen. Check elevated crossings and recent construction in the paired views.'
      $('cards').append(summary)
      for (const [href, label] of [
        ['#parkway', 'Golden Gate and Girard'],
        ['#blocks', 'Neighborhood streets'],
      ]) {
        const link = document.createElement('a')
        link.href = href
        link.textContent = label
        $('cards').append(link)
      }
    } else $('cards').textContent = 'No matching locations. Reset to see the whole city.'
  }
  progress()
}
function navigate() {
  const hash = location.hash.slice(1)
  const target = aliases.get(hash) ?? hash
  const match = target.match(/^(-?\d+)_(-?\d+)$/)
  focusId = ''
  $('filter').value = $('area').value = $('search').value = ''
  if (match && Math.abs(+match[1]) <= 10000 && Math.abs(+match[2]) <= 10000) {
    const x = +match[1],
      z = +match[2]
    focusId = 'pin-' + target
    if (!notes[focusId]) {
      const row = { id: focusId, x, z, name: locationName(x, z), label: 'Map pin · ' + x + ', ' + z }
      save(row, '', 'Check')
      rows.unshift(row)
    }
  } else if (tour(target)) $('filter').value = target
  else if (rows.some((row) => row.id === target)) focusId = target
  render()
  window.scrollTo(0, 0)
}
$('export').onclick = () => {
  const findings = Object.values(notes).map((r) => ({
    ...r,
    link: new URL('../index.html#audit-' + r.x + '_' + r.z, location.href).href,
  }))
  const blob = new Blob([JSON.stringify({ findings }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'sf-map-notes.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
$('clear').onclick = () => {
  clear()
  render()
}
for (const input of ['area', 'filter', 'search'])
  $(input).oninput = () => {
    focusId = ''
    history.replaceState(
      null,
      '',
      location.pathname + (tour($('filter').value) ? '#' + $('filter').value : ''),
    )
    render()
  }
window.addEventListener('hashchange', navigate)
window.addEventListener('storage', (e) => {
  if (!e.key?.startsWith(prefix)) return
  delete notes[e.key.slice(prefix.length)]
  load()
  if (!document.activeElement.matches('textarea,select,input')) render()
})
$('stats').textContent =
  names.length +
  ' neighborhoods · ' +
  Object.keys(coverage.tiles).length.toLocaleString() +
  ' tiles screened · ' +
  coverage.leads.length +
  ' below 25% coverage · ' +
  coverage.rechecks.length +
  ' ready to recheck · ' +
  roads.length +
  ' street overlaps to inspect'
load()
navigate()
