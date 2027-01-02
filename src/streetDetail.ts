// @ts-expect-error Node runs the street survey and tests directly from TypeScript.
import { berry, secondEdges, stanford } from './secondStreet.ts'
import lombardPath from './lombardPath.json' with { type: 'json' }
import crosswalkInsets from './crosswalkInsets.json' with { type: 'json' }
import surveyed from './carriageways.json' with { type: 'json' }
import curbFits from './curbFits.json' with { type: 'json' }
import lanes from './surveyedLanes.json' with { type: 'json' }
import blockWidths from './blockWidths.json' with { type: 'json' }
import junctions from './junctions.json' with { type: 'json' }
import chestnutCrossings from './chestnutCrossings.json' with { type: 'json' }
import bayCrossings from './bayCrossings.json' with { type: 'json' }
import churchCrossings from './churchCrossings.json' with { type: 'json' }
import pacificCrossings from './pacificCrossings.json' with { type: 'json' }
import junctionCrossings from './junctionCrossings.json' with { type: 'json' }
// @ts-expect-error Node runs the street survey and tests directly from TypeScript.
import { nevadaCorner, nevadaCrossing } from './nevadaCorner.ts'
import type { Point } from './geometry'
import type { Atlas } from './traffic/service'
import type { ApproachRoad } from './westApproach'
import type { TollPlaza } from './tollPlaza'
import type { Summit } from './twinPeaks'

export type Street = [string, number, Point[], number?, ('apron' | 'driveway')?]
// Only replace an exact match from the original survey. Moving the middle
// of a stroke preserves its junctions and leaves transit routes untouched.
type Run = [number, Point[], number, [Point, Point]]
const measured = new Map<string, Street>()
for (const [name, , a, b] of surveyed as [string, string, Run, Run][]) {
  for (const [width, path, span, middle] of [a, b]) {
    measured.set([name, width, ...path].join(), [name, span, [path[0], ...middle, path[3]]])
  }
}
// A divided block can contain several routing segments on just one side.
// Match each source segment independently so neighboring tiles agree even
// if they only contain part of the block. A half-road has no yellow centerline.
type CurbFit = [string, number, Point[], number, Point[] | null, number]
for (const [name, width, path, span, fitted] of curbFits as CurbFit[]) {
  measured.set([name, width, ...path].join(), fitted ? [name, span, fitted, 1] : [name, span, path])
}

// Undivided roads retain the entire routed path, including intermediate bends.
for (const [name, width, path, span] of blockWidths.concat(lanes) as [string, number, Point[], number][]) {
  measured.set([name, width, ...path].join(), [name, span, path])
}

// Fourth Street shares its moving span with the two Muni tracks.
// Route traffic between their surveyed centerlines, which run downstream
// of the deck midpoint. Preserve both inventory IDs in the traffic bake.
export const fourthOriginals = new Map<string, Point[]>()
// Channel eastbound: retain the inventory endpoints and the Third Street
// tangent, then follow the south gutter into Fourth instead of crossing
// the opposite traffic stream. The two mouths share a logical node.
const channelSource: Point[] = [[1374.2,2183.61],[1362.31,2189.67],[1246.84,2180.19],[1216.43,2183.66]]
const channelPath: Point[] = [channelSource[0], channelSource[1], [1270,2182.09], [1235,2178.35], channelSource[3]]
measured.set(['Channel', 9, ...channelSource].join(), ['Channel', 9, channelPath])
fourthOriginals.set(channelPath.join(), channelSource)

const fourthPivot: Point = [1165.59, 2097.99]
const fourthRoutes: [Point, Point, Point[]][] = [
  [[1092.17, 1999.91], [1166.68, 2097.19], [[1092.17, 1999.91], [1120.43, 2035.67], [1147.72, 2072.8], fourthPivot]],
  [[1166.68, 2097.19], [1198.45, 2141.16], [fourthPivot, [1181.34, 2120.15], [1198.45, 2141.16]]],
]
for (const [a, b, path] of fourthRoutes) {
  measured.set(['04Th', 9, a, b].join(), ['04Th', 11.5, path])
  fourthOriginals.set(path.join(), [a, b])
}

// Between 18th and 20th the city line on the park side includes the
// embankment. The 2023 surface drops away east of the lamps on Church.
// Share the shifted junctions with the side streets and the traffic bake.
export const churchOriginals = new Map<string, Point[]>()
const hancock: Point = [-2216.82, 3192.15]
const bridge: Point = [-2224.17, 3280.79]
const cumberland: Point = [-2231.54, 3369.62]
function parkEdge(name: string, a: Point, b: Point, path: Point[]) {
  const key = [name, 9, a, b].join()
  measured.set(key, [name, name === 'Church' ? 8.2 : 10.36, path])
  churchOriginals.set(path.join(), [a, b])
}
parkEdge('Church', [-2204.88, 3103.98], [-2212.23, 3192.53], [[-2204.88, 3103.98], [-2211.96, 3133.49], hancock])
parkEdge('Church', [-2212.23, 3192.53], [-2219.58, 3281.17], [hancock, bridge])
parkEdge('Church', [-2219.58, 3281.17], [-2226.95, 3370], [bridge, cumberland])
parkEdge('Church', [-2226.95, 3370], [-2234.33, 3458.9], [cumberland, [-2236.44, 3428.62], [-2234.33, 3458.9]])
parkEdge('Hancock', [-2212.23, 3192.53], [-2407.57, 3176.42], [hancock, [-2407.57, 3176.42]])
parkEdge('19Th', [-2219.58, 3281.17], [-2414.86, 3265.12], [bridge, [-2414.86, 3265.12]])
parkEdge('Cumberland', [-2226.95, 3370], [-2404.74, 3355.42], [cumberland, [-2404.74, 3355.42]])

// Mason has the same curb span on both sides of Malvina. DataSF curbs
// 97 and 98 bound the narrower alley, which the generic fit skipped.
measured.set('Mason,9,-147.17,-150.18,-147.24,-174.1', ['Mason', 11.74, [[-147.17, -150.18], [-147.24, -174.1]]])
measured.set('Malvina,9,-147.24,-174.1,-199.82,-174.32', ['Malvina', 5.94, [[-147.24, -174.1], [-199.82, -174.32]]])

// Miller Place ends against the back of the block. Keep both routing
// nodes and follow the center of the concrete lane between the curbs.
measured.set('Miller,9,31.03,-104.37,30.86,-153.89', [
  'Miller', 5.6, [[31.03, -104.37], [30.65, -114.6], [30.6, -142], [30.86, -153.89]],
])

// Joice is a single narrow lane. The downhill half has a recessed
// garage apron. The 3.15 m clear span cannot fit two traffic lanes.
measured.set('Joice,9,71.93,0.41,72.87,-9.9,72.45,-104.41', [
  'Joice', 3.15, [[71.93, 0.41], [72.87, -9.9], [72.76, -38], [72.36, -44], [72.27, -71], [72.61, -74], [72.45, -104.41]],
])

// DataSF curb 59 places Pratt's gutters 3.20 m apart. The short
// lane ends at a wall. Keep its dead end clear of through traffic.
measured.set('Pratt,9,96.31,-48.02,96.51,0', [
  'Pratt', 3.2, [[96.31, -48.02], [96.51, 0]],
])

// DataSF curb lines on the short blocks north of Pacific. Match the
// measured spans while retaining the existing street and traffic nodes.
for (const [name, width, path] of [
  ['Jones', 11.58, [[-440.4, -500.93], [-440.47, -550.28]]],
  ['Jones', 11.54, [[-440.47, -550.28], [-440.53, -605.12]]],
  ['Taylor', 10.8, [[-294.27, -500.84], [-294.31, -550.12]]],
  ['Leavenworth', 11.6, [[-587.27, -529.71], [-587.29, -550.44]]],
] as Street[]) {
  measured.set([name, 9, ...path].join(), [name, width, path])
}

// DataSF curb pairs along the three lanes at Pacific. The default
// 9 m strokes ran through the adjoining doorways. The north and south
// openings at Salmon and Auburn are offset. Align the three strokes
// with pavement transitions and wall clearances in the 2023 lidar.
measured.set('Auburn,9,-218.24,-401.47,-217.41,-500.79', [
  'Auburn', 3.66, [[-218.24, -401.47], [-218.06, -500.79]],
])
measured.set('Salmon,9,-220.68,-500.79,-220.6,-581.88', [
  'Salmon', 3.2, [[-221.48, -500.79], [-221.4, -581.88]],
])
measured.set('Himmelmann,9,-243.44,-611.29,-243.54,-500.81', [
  'Himmelmann', 2.29, [[-244.26, -611.29], [-244.36, -500.81]],
])

// DataSF places the north and south gutters of Washington at
// z=-307.18 and -293.16. Keep the routing nodes shared with Sansome,
// Hotaling and Montgomery. Fit the long straight portions between them.
measured.set('Washington,11,715.83,-299.21,621,-300.6', [
  'Washington', 14.02, [[715.83, -299.21], [704.9, -300.19], [629, -300.17], [621, -300.6]],
])
measured.set('Washington,11,621,-300.6,569.88,-301.35', [
  'Washington', 14.02, [[621, -300.6], [614, -300.17], [577, -300.16], [569.88, -301.35]],
])

// Both sides of Custom House Place have a surveyed 15.92 m span along
// Washington. Match the west block without moving the traffic nodes.
measured.set('Washington,11,822.05,-299.8,766.33,-299.49', [
  'Washington', 15.92, [[822.05, -299.8], [810, -299.24], [777, -299.16], [766.33, -299.49]],
])

// Burgoyne has a 5.34 m opening at Pacific. The through surface
// between the garage aprons is much narrower. Keep the single access
// strip within the east building line, with no simulated two-way cars.
measured.set('Burgoyne,9,-618.53,-451.4,-618.66,-501.04', [
  'Burgoyne', 3.36, [[-618.88, -451.4], [-618.9, -489], [-618.66, -501.04]],
])

// Morrell is one narrow lane, offset west from its routing node.
// Its 2.59 m gutter span sits between the opposing wall returns.
measured.set('Morrell,9,-806.82,-501.16,-805.94,-582.64', [
  'Morrell', 2.59, [[-808.47, -501.16], [-808.23, -529], [-808.01, -564], [-807.83, -582.64]],
])

// Both Jackson Square lanes were 9 m wide, painting a centerline and
// asphalt through the storefronts. On Hotaling the gutter returns span
// 6.40 m but the two shop walls pinch the shared paving to about 6.06 m.
measured.set('Hotaling,9,621,-300.6,621.28,-400.86', [
  'Hotaling', 6.06, [[621, -300.6], [621.28, -400.86]], 1,
])
// Balance has a single 3.20 m strip between raised walks. Keep its
// opening on the surveyed line, easing west to clear the Bentley wall.
measured.set('Balance,9,667.22,-400.77,666.44,-429.21', [
  'Balance', 3.2, [[666.6, -400.77], [666.44, -407], [665.75, -413], [665.58, -429.21]],
])

// Jack London at Brannan. B23 gutter breaks are about 3 m either side.
measured.set('Jack London,9,1172.78,1400.9,1196.98,1434.46', [
  'Jack London', 6.1, [[1172.78,1400.9],[1196.98,1434.46]], 1,
])

const berryPath: Point[] = [[1317.2, 1837.28], [1092.17, 1999.91]]
measured.set(['Berry', 9, ...berryPath].join(), ['Berry', berry.width, berryPath, 1])
const stanfordPath: Point[] = [[1254.86, 1392.64], [1367.93, 1549.97]]
measured.set(['Stanford', 9, ...stanfordPath].join(), ['Stanford', stanford.width, stanfordPath, 1])

// The traffic bake needs the same exceptions for surveyed narrow streets,
// including individual curb corrections such as Malvina Place.
export function narrowStreetPaths() {
  const paths = new Set<string>()
  for (const [, width, path] of measured.values()) {
    if (width < 6) paths.add(path.join())
  }
  return paths
}

// Match the fitted route, including the bends. The two lane ends are
// physically separate even when the traffic graph uses one shared node.
type JunctionFit = [string, number, Point[], Point | null, Point | null, [number, Point[]][]]
// The inset simplifies each block separately, sometimes in reverse order.
// Match both the shared node and its neighbor to distinguish the four legs.
const kingTips = new Map<string, Point>()
const insetKey = (a: Point, b: Point) => [...a, ...b].map(Math.round).join()
const pavement = new Map<string, Street[]>()
for (const [name, width, path, start, end, openings] of junctions as JunctionFit[]) {
  const line = path.slice()
  if (start) line[0] = start
  if (end) line[line.length - 1] = end
  if (name === 'King') {
    const source = (curbFits as CurbFit[]).find((r) => r[0] === name && r[4]?.join() === path.join())?.[2] ?? path
    if (start) kingTips.set(insetKey(source[0], source[1]), start)
    if (end) kingTips.set(insetKey(source.at(-1)!, source.at(-2)!), end)
  }
  pavement.set([name, width, ...path].join(), [
    [name, width, line, 1],
    ...openings.map(([w, p]): Street => [name, w, p, 1]),
  ])
}

export function dividedPavement([name, width, path]: Street) {
  return path.length >= 3 ? pavement.get([name, width, ...path].join()) : undefined
}

type Walkway = [string, number, Point[], 'steps' | 'footway' | 'pedestrian' | 'cycleway' | 'path']
export type Mark = [number, number, number, number, number]
type CrossingFit = [Mark, Mark, [number, number] | null]
const paintInsets = new Map(
  (crosswalkInsets as [Mark, [number, number]][]).map(([mark, trims]) => [mark.join(), trims]),
)
// Keep the full walking route while stopping the stripes at the alley curbs.
paintInsets.set('1192.59,1421.23,1185.85,1426.17,0',[1.23,1.23])
const crossingFits = new Map((junctionCrossings as CrossingFit[]).map((fit) => [fit[0].join(), fit]))

// Hyde and North Point. Extend walking routes beyond the surveyed
// returns so the ramps reach the sidewalk. Stop paint inside the curb.
const hydeNorthFits: CrossingFit[] = [
  [[-744.2,-1648.4,-744.1,-1658.7,0],[-747,-1645.4,-747,-1661.8,0],[1.1,1.1]],
  [[-729.8,-1646.3,-740.2,-1646.5,0],[-728.1,-1641.5,-741.7,-1641.5,0],[1.1,1.1]],
  [[-726.5,-1658.9,-726.3,-1648.5,0],[-723,-1662,-723,-1645.6,0],[1.1,1.1]],
  [[-739.2,-1664.3,-730.9,-1664.3,0],[-742.8,-1666,-727.4,-1666,0],[1.1,1.1]],
]
// Bay and Van Ness. Extend the walking paths onto the surveyed returns.
// Franklin and Lombard. The east stripes clear the median nose at +10.65 m.
const frankLombardFits: CrossingFit[] = [
  [[-1312.7,-1241.8,-1311.9,-1218.1,0],[-1311.9,-1242.4,-1311.9,-1212.9,0],[1.65,1.65]],
  [[-1325.1,-1242.9,-1316.8,-1243.1,0],[-1330.3,-1243,-1311.6,-1243,0],[1.65,1.65]],
  [[-1329.5,-1214.2,-1314.8,-1214.6,0],[-1330.4,-1212.5,-1311.5,-1212.5,0],[1.65,1.65]],
]
for (const fit of frankLombardFits) crossingFits.set(fit[0].join(), fit)

// Keep both crossings inside the planted islands at Gough.
const goughLombardFits: CrossingFit[] = [
  [[-1478.4,-1216.8,-1478.6,-1239.6,0],[-1476.3,-1213.5,-1476.3,-1241.8,0],[1.65,1.65]],
  [[-1461.1,-1217.5,-1461.2,-1241.4,0],[-1459,-1213.5,-1459,-1241.85,0],[1.65,1.65]],
  [[-1471.8,-1242.9,-1463.5,-1243.1,0],[-1475.4,-1243,-1459.7,-1243,0],[1.65,1.65]],
  [[-1476.2,-1215,-1464,-1215.2,0],[-1475.4,-1212.2,-1459.7,-1212.2,0],[1.65,1.65]],
]
for (const fit of goughLombardFits) crossingFits.set(fit[0].join(), fit)

// Buchanan flares north of Lombard. The south corners have distinct radii.
const buchananLombardFits: CrossingFit[] = [
  [[-1911.8,-1242,-1903.4,-1242,0],[-1916.5,-1242.5,-1898.2,-1242.5,0],[1.65,1.65]],
  [[-1898.8,-1240.2,-1898.9,-1216,0],[-1899,-1241.5,-1899,-1212.6,0],[1.65,1.65]],
  [[-1901,-1214,-1914,-1214.4,0],[-1899.5,-1212,-1915.3,-1212,0],[1.65,1.65]],
  [[-1916.6,-1216.1,-1916.5,-1239.6,0],[-1916.2,-1213.3,-1916.2,-1241.5,0],[1.65,1.65]],
]
for (const fit of buchananLombardFits) crossingFits.set(fit[0].join(), fit)

// The two survey spans west of Broderick meet inside the median tip.
const broderickFits: CrossingFit[] = [
  [[-2946.1,-1213.9,-2934,-1213.8,0],[-2945.9,-1211.5,-2930.4,-1211.5,0],[1.65,1.65]],
  [[-2949.7,-1242.3,-2949,-1222.4,0],[-2946.8,-1242.3,-2946.8,-1222.4,0],[1.65,0]],
  [[-2931.4,-1215.6,-2931.4,-1240.2,0],[-2929.5,-1212.4,-2929.5,-1240.8,0],[1.65,1.65]],
  [[-2949,-1222.4,-2948.7,-1215.8,0],[-2946.8,-1222.4,-2946.8,-1212.2,0],[0,1.65]],
  [[-2934,-1242.1,-2942.3,-1243,0],[-2930.4,-1243.5,-2945.9,-1243.5,0],[1.65,1.65]],
  [[-2994.9,-1223.2,-2999,-1232.1,0],[-2994.9,-1222.4,-2998.8,-1231.4,0],[1.65,0.4]],
]
for (const fit of broderickFits) crossingFits.set(fit[0].join(), fit)

const vanLombardFits: CrossingFit[] = [
  [[-1159,-1226.9,-1159.2,-1241.1,0],[-1156.4,-1223.9,-1156.4,-1240.5,0],[1.65,1.65]],
  [[-1177,-1219.7,-1161.8,-1223.7,0],[-1177.1,-1219.6,-1158.6,-1221.8,0],[0,1.65]],
  [[-1190.8,-1244.1,-1163.2,-1243.6,0],[-1190.5,-1241.5,-1158,-1241.4,0],[1.65,1.65]],
  [[-1194,-1242,-1193.2,-1214.6,0],[-1193.9,-1241.2,-1193.9,-1213.8,0],[1.65,1.65]],
  [[-1193.2,-1214.6,-1178.7,-1215,0],[-1191.1,-1213.6,-1178.7,-1215,0],[1.65,0]],
]
for (const fit of vanLombardFits) crossingFits.set(fit[0].join(), fit)

const polkLombardFits: CrossingFit[] = [
  [[-1038.3,-1241.3,-1038.5,-1227.2,0],[-1038.5,-1240.4,-1038.5,-1223.8,0],[1.65,1.65]],
  [[-1019.3,-1226.2,-1020.5,-1241.3,0],[-1017.3,-1225.2,-1017.3,-1240,0],[1.65,1.65]],
  [[-1036.6,-1225,-1020.8,-1224.7,0],[-1036.3,-1222.4,-1019.5,-1222.4,0],[1.65,1.65]],
  [[-1023.6,-1243.2,-1032,-1243.2,0],[-1019.3,-1243.2,-1036,-1243.2,0],[1.65,1.65]],
]
for (const fit of polkLombardFits) crossingFits.set(fit[0].join(), fit)

const bayVanNessFits: CrossingFit[] = [
  [[-1194.1,-1541.6,-1194.3,-1552,0],[-1194.5,-1536.1,-1194.5,-1557.3,0],[1.65,1.65]],
  [[-1161.7,-1538.1,-1192,-1536.1,0],[-1159.1,-1535.4,-1191.4,-1534.6,0],[1.85,1.85]],
  [[-1160,-1556.6,-1159.3,-1539.8,0],[-1157,-1556.4,-1157,-1537.3,0],[1.66,1.66]],
  [[-1191.5,-1560.2,-1164,-1559,0],[-1190.7,-1559.3,-1159,-1559.3,0],[2.1,1.85]],
]
for (const fit of bayVanNessFits) crossingFits.set(fit[0].join(), fit)
for (const fit of hydeNorthFits) crossingFits.set(fit[0].join(), fit)

// Chestnut north crossing spans the surveyed 13.2 m approach.
for (const fit of chestnutCrossings as CrossingFit[]) crossingFits.set(fit[0].join(), fit)
for (const fit of bayCrossings as CrossingFit[]) crossingFits.set(fit[0].join(), fit)

// The prior road clipped both zebras to the eastern lane. Keep their
// position along Church and inset the paint 32 cm from each new curb.
// 29246760531674619 shows six bars each way and seven across 19th.
const churchFits = churchCrossings as CrossingFit[]
const [acrossNineteenth, churchNorth, churchSouth] = churchFits.map(([, mark]) => mark)
for (const fit of churchFits) crossingFits.set(fit[0].join(), fit)

// Extend the north crossings at Pacific to the straight curbs. Match the
// original marks so the white pair on Jones and Taylor stripes stay distinct.
for (const fit of pacificCrossings as CrossingFit[]) crossingFits.set(fit[0].join(), fit)

// Keep the diagonal crossing connected to the small Baker refuge.
const bakerChestnutFits: CrossingFit[] = [
  [[-3080.7,-1373.3,-3089.1,-1382.2,0],[-3078.6,-1374,-3091.7,-1386,0],[1.65,1.1]],
  [[-3062,-1345.9,-3088,-1342.5,0],[-3059,-1346.2,-3098.8,-1344.6,0],[1.65,1.65]],
  [[-3089.1,-1339.9,-3079.8,-1329.3,0],[-3098.6,-1344.8,-3077,-1326.4,0],[4.6,3.2]],
  [[-3090.1,-1327.3,-3081.1,-1325.1,0],[-3092,-1327,-3077.5,-1325,0],[1.65,1]],
  [[-3075,-1326.8,-3048.3,-1329.5,0],[-3076,-1325.7,-3036,-1324.3,0],[1,1.65]],
  [[-3046.4,-1332.8,-3053.8,-1341.8,0],[-3035.6,-1325,-3056.9,-1343.6,0],[4,1.65]],
  [[-3089.4,-1339.9,-3092.8,-1331.5,0],[-3099.7,-1343.8,-3094.7,-1327.7,0],[1.65,1.65]],
]
for (const fit of bakerChestnutFits) crossingFits.set(fit[0].join(), fit)


// The northern crossing runs in two sections on either side of the median.
const franciscoFits: CrossingFit[] = [
  [[-3162.4,-1432.1,-3135.9,-1434.7,0],[-3164,-1430.9,-3126,-1430.4,0],[1.65,4.8]],
  [[-3152.9,-1450.2,-3160,-1450.3,0],[-3147,-1450.2,-3164,-1450.3,0],[1.65,0.7]],
  [[-3166.2,-1450.5,-3177.3,-1450.7,0],[-3164,-1450.3,-3180,-1450.4,0],[0.7,1.65]],
  [[-3176.8,-1444.2,-3170.2,-1435.8,0],[-3179.5,-1447.5,-3168.7,-1433.2,0],[1.65,1.65]],
  [[-3134.3,-1436.4,-3139.7,-1444.3,0],[-3126,-1430.3,-3144,-1446.9,0],[3,1.65]],
]
for (const fit of franciscoFits) crossingFits.set(fit[0].join(), fit)

const lyonFits: CrossingFit[] = [
  [[-3198.4,-1511.1,-3191.6,-1504,0],[-3197.5,-1509.6,-3186.1,-1498.9,0],[1.15,1.65]],
  [[-3214.8,-1495.7,-3202.5,-1512.5,0],[-3216.5,-1493.7,-3202.5,-1512.5,0],[1.65,1.1]],
]
for (const fit of lyonFits) crossingFits.set(fit[0].join(), fit)

// Baker is offset about half a metre east of the routing node.
const bakerFranciscoFits: CrossingFit[] = [
  [[-3094.7,-1436,-3094.8,-1444.4,0],[-3094.7,-1433.9,-3094.8,-1446.5,0],[1.65,1.65]],
  [[-3089.1,-1449.7,-3080.7,-1449.6,0],[-3090.8,-1449.7,-3078.2,-1449.6,0],[1.65,1.65]],
  [[-3089.1,-1432,-3080.8,-1432,0],[-3091,-1431.7,-3078,-1431.7,0],[1.65,1.65]],
  [[-3075.6,-1444.4,-3075.7,-1436,0],[-3075.6,-1446.6,-3075.7,-1433.8,0],[1.65,1.65]],
]
for (const fit of bakerFranciscoFits) crossingFits.set(fit[0].join(), fit)

// June 2022 panoramas show parallel lines on all four approaches.
const scottFranciscoFits: CrossingFit[] = [
  [[-2636.7,-1451.2,-2645.1,-1450.8,1],[-2635,-1451.2,-2647.5,-1450.8,1],[0.6,0.6]],
  [[-2636.6,-1433.9,-2645,-1434.1,1],[-2634.6,-1432.3,-2647.8,-1432.5,1],[0.85,0.85]],
  [[-2651.4,-1437,-2651.4,-1445.3,0],[-2651.4,-1434.4,-2651.4,-1446.8,1],[0.6,0.6]],
  [[-2634.3,-1445.1,-2633.9,-1436.7,0],[-2632.2,-1447.4,-2631.8,-1434.2,1],[0.9,0.9]],
]
for (const fit of scottFranciscoFits) crossingFits.set(fit[0].join(), fit)

// Francisco widens east of Franklin. Land each crossing on its own curb pair.
const franklinFranciscoFits: CrossingFit[] = [
  [[-1331.4,-1445.4,-1331.4,-1437,0],[-1332.7,-1448,-1332.7,-1435.7,0],[1.25,1.25]],
  [[-1325.4,-1450.9,-1317,-1451.1,0],[-1329.2,-1452.2,-1313,-1452.5,0],[1.35,1.35]],
  [[-1311.9,-1445.4,-1311.9,-1437,0],[-1309.7,-1449.6,-1309.7,-1434.2,0],[1.25,1.25]],
  [[-1325.4,-1434.2,-1317,-1434.3,0],[-1329.2,-1431.3,-1313,-1431.4,0],[1.35,1.35]],
]
for (const fit of franklinFranciscoFits) crossingFits.set(fit[0].join(), fit)

// Francisco at Van Ness. Keep the east crossing continuous across its two records.
const vanNessFranciscoFits: CrossingFit[] = [
  [[-1162,-1434.5,-1189.1,-1434.4,0],[-1159.4,-1433.4,-1189.9,-1433.3,0],[1.35,1.35]],
  [[-1159.2,-1437.6,-1159,-1445.3,0],[-1157,-1435.8,-1157,-1444.8,0],[1.25,0]],
  [[-1159,-1446.5,-1158.9,-1449.8,0],[-1157,-1444.8,-1157,-1448.3,0],[0,1.15]],
  [[-1191.1,-1452.5,-1161.5,-1452,0],[-1189.7,-1451.1,-1159.3,-1450.5,0],[1.55,1.45]],
  [[-1193.9,-1445.3,-1193.8,-1437.2,0],[-1192.6,-1449.7,-1192.6,-1434.3,0],[1.3,1.3]],
]
for (const fit of vanNessFranciscoFits) crossingFits.set(fit[0].join(), fit)

// Francisco's curb pair is offset north of the routing line at Polk.
const polkFranciscoFits: CrossingFit[] = [
  [[-1021.5,-1445.6,-1021.5,-1437.2,0],[-1017.8,-1448.5,-1017.8,-1435.9,0],[1.35,1.35]],
  [[-1038.9,-1437.9,-1038.8,-1445.3,0],[-1038.9,-1435.9,-1038.8,-1448.4,0],[1.35,1.35]],
  [[-1023.7,-1435.1,-1032.1,-1435,0],[-1020.6,-1434.1,-1035.2,-1434,0],[1.35,1.35]],
  [[-1032.1,-1451.7,-1023.7,-1451.8,0],[-1035,-1451.7,-1020.8,-1451.8,0],[1.35,1.35]],
]
for (const fit of polkFranciscoFits) crossingFits.set(fit[0].join(), fit)

// Beach Street: parallel lines at Larkin, zebra crossings at Polk.
const beachFits: CrossingFit[] = [
  // Mason at Jefferson, clear of the north-side rail bed.
  [[-141.8,-1867.9,-141.8,-1859.5,0],[-138.25,-1870.99,-138.25,-1857.42,0],[1,1]],
  [[-157.4,-1859.6,-157.4,-1867.9,0],[-159.15,-1857.55,-159.15,-1870.99,0],[1,1]],
  [[-144.3,-1856.7,-152.7,-1856.7,0],[-142.58,-1853.65,-154.69,-1853.65,0],[1,1]],
  // Jefferson and Taylor. The east crossing meets the F track reservation.
  [[-287.2,-1859.5,-287.1,-1867.9,0],[-284.34,-1857.72,-284.24,-1869.93,0],[1,1]],
  [[-298.7,-1857.4,-290.3,-1856.7,0],[-300.75,-1854.35,-288.89,-1853.36,0],[1,1]],
  [[-304.4,-1868,-304.4,-1859.6,0],[-304.4,-1869.76,-304.4,-1857.83,0],[1,1]],
  [[-298.1,-1874.5,-289.8,-1874.5,0],[-300.11,-1874.5,-288.28,-1874.5,0],[1,1]],
  // Jefferson at Jones. Two cross-Jefferson zebras and the south arm.
  [[-452.1,-1868.6,-452.1,-1860.3,0],[-452.1,-1869.81,-452.1,-1858,0],[1,1]],
  [[-435.1,-1860.3,-436.8,-1868.6,0],[-430.1,-1858.53,-432.46,-1870.06,0],[1,1]],
  [[-445.1,-1856.2,-436.7,-1856.2,0],[-447.7,-1854.22,-435,-1854.22,0],[1,1]],
  // Parallel lines, preserving the slight skew on the south arm.
  [[-451.8,-1763,-451.8,-1754.6,1],[-451.8,-1764.66,-451.8,-1752.86,1],[0.4,0.4]],
  [[-445.3,-1768.2,-437,-1768.3,1],[-447.6,-1768.17,-435.14,-1768.32,1],[0.4,0.4]],
  [[-434.5,-1754.6,-434.5,-1763,1],[-431.38,-1752.98,-431.38,-1764.89,1],[0.4,0.4]],
  [[-445.4,-1752.3,-437,-1751.7,1],[-447.17,-1749.6,-435.56,-1748.77,1],[0.4,0.4]],
  // Beach and Leavenworth. Set the crossings back onto the straight curbs.
  [[-580.7,-1762.9,-580.6,-1754.5,0],[-578.5,-1764.59,-578.4,-1752.69,0],[1.1,1.1]],
  [[-592.2,-1752.4,-583.9,-1752.4,0],[-594,-1749.17,-582.32,-1749.17,0],[1.1,1.1]],
  [[-592.1,-1769,-583.8,-1768.9,0],[-593.79,-1769,-582.2,-1768.9,0],[1.1,1.1]],
  [[-597.3,-1754.5,-597.3,-1762.9,0],[-597.3,-1752.72,-597.3,-1764.83,0],[1.1,1.1]],
  // Columbus mouth, from the rental office to the park.
  [[-647.1,-1751.7,-636.2,-1751.8,0],[-652.81,-1750.5,-624.56,-1750.5,0],[2.3,1.3]],
  // Hyde: follow OSM diagonals to the surveyed returns. The south
  // centerline moves 0.8 m south to meet the southwest corner.
  [[-726.7,-1763.2,-726.7,-1754.9,0],[-726.76,-1764.52,-726.77,-1750.30,0],[1.15,1.3]],
  [[-739.4,-1774.5,-731,-1770.3,0],[-742.18,-1775.95,-729.33,-1769.41,0],[1.2,1.25]],
  [[-746.7,-1754.7,-749.2,-1763.1,0],[-745.52,-1750.75,-750.12,-1766.43,0],[1.35,1.15]],
  [[-739.4,-1751.2,-731,-1751.2,0],[-744.57,-1750.4,-726.69,-1750.4,0],[1.65,1.65]],
  [[-885.5,-1750.2,-877.2,-1750.3,1],[-887.7,-1747.3,-874.7,-1747.3,1],[0.25,0.25]],
  [[-891.1,-1753.2,-891.2,-1761.6,1],[-892,-1750.6,-892,-1765.9,1],[0.2,0.2]],
  [[-874.5,-1753.3,-874.5,-1761.7,1],[-871,-1750.5,-871,-1766,1],[0.2,0.2]],
  [[-1039,-1760.9,-1038.9,-1752.5,0],[-1040.5,-1762.3,-1040.5,-1750.5,0],[1.1,1.1]],
  [[-1021.8,-1752.6,-1021.8,-1761,0],[-1017.2,-1750.55,-1017.2,-1763.3,0],[1.1,1.1]],
  [[-1032.6,-1749.3,-1024.2,-1749.3,0],[-1035.3,-1746.7,-1021.5,-1746.7,0],[1.1,1.1]],
]
for (const fit of beachFits) crossingFits.set(fit[0].join(), fit)

// Distance along an approach to the outer edge of its crossing. Do not
// mistake a cross street's parallel markings for a stop line.
export function crossingEdge([x, z]: Point, [u, v]: Point, marks: Mark[] = []) {
  const length = Math.hypot(u - x, v - z) || 1
  const dx = (u - x) / length,
    dz = (v - z) / length
  let edge = 0
  for (const [a, b, c, d] of marks) {
    const span = (d - b) * dx - (c - a) * dz
    const width = Math.hypot(c - a, d - b)
    if (!width || Math.abs(span) < 0.65 * width) continue
    const t = ((a - x) * dz - (b - z) * dx) / span
    if (t < 0 || t > 1) continue
    const distance = (a - x + t * (c - a)) * dx + (b - z + t * (d - b)) * dz
    if (distance > 0 && distance < Math.min(length, 23)) {
      edge = Math.max(edge, distance + (1.5 * width) / Math.abs(span))
    }
  }
  return edge
}
export type StreetData = {
  retired: number[][]
  insetAliases: Record<string, string>
  groundPlans: Record<string, Point[][]>
  paths: Walkway[]
  stairGardens: Point[][][]
  approach: ApproachRoad[]
  parkway: ApproachRoad[]
  golden: ApproachRoad[]
  parkwayTunnels: ApproachRoad[]
  toll: TollPlaza
  roads: Street[]
  marks: Mark[]
  trims: Record<number, [number, number]>
  walks: Point[][]
  parking: Point[][]
  summit: Summit
}
type Detail = {
  paths: Walkway[]
  stairGardens: Point[][][]
  underpasses: Point[][]
  roads: Street[]
  marks: Mark[]
  paint: Mark[]
  walks: Point[][]
  parking: Point[][]
}

// Identify the original routing segments by name and junction. The inset
// atlas rounds coordinates to metres and includes each street's suffix.
function replaced(name: string, p: Point[]) {
  // Baker at Vallejo ends at a small parking area and the private
  // driveway for 2448. Remove the through-width routing segment.
  if ((name === 'Baker' || name === 'Baker St') && p.length === 2 &&
      p.every(([x]) => Math.round(x) === -3085) &&
      Math.round(p[0][1]) === -678 && Math.round(p[1][1]) === -707) return true
  // Mirror street_rules.py on the surface tiles and the rounded inset.
  if (name === 'Broadway' && p.every(([x]) => x > -890 && x < 0)) return true
  if (name === 'Robert C Levy' || name === 'Robert C Levy Tunl') return true
  if (
    /^(Old Chinatown( Ln)?|Ross( Aly)?|Mark( Ln)?|Harlan( Pl)?|Robert Kirk( Ln)?|Emma( St)?|Keyes( Aly)?|Winter( Pl)?|August( Aly)?|Turk Murphy( Ln)?|Lick( Pl)?)$/.test(
      name,
    ) &&
    p.every(([x, z]) => x > -165 && x < 525 && z > -940 && z < 430)
  )
    return true
  if ((name === 'Minna' || name === 'Minna St') && p.every(([x]) => x > 30 && x < 115)) return true
  if (p.some(([x, z]) => x > 3100 && x < 5000 && z > -4200 && z < -900)) return true
  if (
    name.startsWith('I-80 ') ||
    name.startsWith('I-280 ') ||
    /^(Alemany Blvd Off|Bay Shore Blvd (On|Off))( Ramp)?$/.test(name)
  )
    return true
  if (name === 'Mission Creek') return true
  // Former through streets on the Chase Center site and in Bayfront Park.
  if (
    /^(Bridgeview( Way)?|Unnamed 191)$/.test(name) &&
    p.every(([x, z]) => x > 1325 && x < 1575 && z > 2825 && z < 3035)
  )
    return true
  if (name.startsWith('Terry A Francois') && p.some(([x, z]) => x > 1620 && z > 2900 && z < 3010)) return true
  if (name.startsWith('Hwy 101 ') && p.every(([, z]) => z > 1500)) return true
  // The north approach ramps cross each other and the CA 1 tunnel runs
  // below the park. Never paint the old routing graph on the surface.
  if (/^Hwy (1 |101 To Hwy 1)/.test(name) &&
      p.some(([x, z]) => x > -5700 && x < -4800 && z > -2410 && z < -200)) return true
  if (/^Hwy 101 (North|South)bound/.test(name) &&
      p.some(([x, z]) => x > -5450 && x < -4700 && z > -2500 && z < -1750)) return true
  // The Presidio Parkway now has separate graded and covered segments.
  if (name.startsWith('Hwy 101 ') && p.some(([x, z]) => x > -4670 && x < -3720 && z > -1900 && z < -1720))
    return true
  if (
    /^(French( Ct)?|Graham( St)?|Halleck( St)?)$/.test(name) &&
    p.every(([x, z]) => x > -3930 && x < -3700 && z > -1960 && z < -1690)
  )
    return true
  if (name === 'Sterling' || name === 'Sterling St') return true
  if (name === 'Perry' || name === 'Perry St') return p.some(([x]) => x < 500)
  if (name === 'Rincon' || name === 'Rincon St') return p.some(([x]) => x < 1320)
  if (name === 'The Embarcadero' || name === 'Christmas Tree Point' || name === 'Christmas Tree Point Rd')
    return true
  if (name === 'Twin Peaks' || name === 'Twin Peaks Blvd')
    return p.some(([x, z]) => Math.abs(x + 3770) < 4 && Math.abs(z - 3458) < 5)
  return /^(Chestnut|Lombard|Sansome)( St)?$/.test(name) && p.some(([x, z]) => x > 725 && z < -1200)
}

// The upper Pacheco carriageway narrows between the retaining wall on
// 15th and the garages. The last 10 m of the Mandalay centerline are
// the level connection across the intersection, below the first riser.
function upperPacheco(name: string, path: Point[]) {
  const end = path.at(-1)
  if (!end || (name !== 'Pacheco' && name !== 'Pacheco St') ||
      Math.round(path[0][0]) !== -6058 || Math.round(end[0]) !== -6176 || Math.round(end[1]) !== 3660) return
  const bend = path.findIndex(([x, z]) => Math.round(x) === -6161 && Math.round(z) === 3608)
  if (bend === -1) return
  const lower: Point[] = [path[bend], [-6166.57, 3621], [-6169.71, 3651.8], end]
  return { upper: path.slice(0, bend + 1), lower }
}

export class StreetDetail {
  private cells = new Map<string, Detail>()
  readonly marks: Mark[] = []
  readonly groundPlans: StreetData['groundPlans']
  private retired: Set<string>
  private replaced(name: string, p: Point[], aliases?: StreetData['insetAliases']) {
    const [x, z] = p[0],
      [u, v] = p[p.length - 1]
    const key = [x, z, u, v].map(Math.round).join()
    return this.retired.has(aliases?.[key] ?? key) || replaced(name, p)
  }
  constructor(data: StreetData, atlas: Atlas) {
    this.groundPlans = data.groundPlans
    this.retired = new Set(data.retired.map((p) => p.join()))
    const put = (path: Point[], add: (cell: Detail) => void) => {
      let w = Infinity,
        n = Infinity,
        e = -Infinity,
        s = -Infinity
      for (const [x, z] of path) {
        w = Math.min(w, x)
        e = Math.max(e, x)
        n = Math.min(n, z)
        s = Math.max(s, z)
      }
      for (let i = Math.floor((w - 15) / 250); i <= Math.floor((e + 15) / 250); i++) {
        for (let j = Math.floor((n - 15) / 250); j <= Math.floor((s + 15) / 250); j++) {
          const key = i + '_' + j
          if (!this.cells.has(key))
            this.cells.set(key, {
              paths: [],
              stairGardens: [],
              underpasses: [],
              roads: [],
              marks: [],
              paint: [],
              walks: [],
              parking: [],
            })
          add(this.cells.get(key)!)
        }
      }
    }
    for (const bed of data.stairGardens) put(bed[0], (cell) => cell.stairGardens.push(bed))
    for (const path of data.paths) put(path[2], (cell) => cell.paths.push(path))
    for (const r of data.roads) {
      // East of the split, OSM lane totals include local turn pockets.
      // The continuous road ribbon and its dashed lines represent through
      // lanes only. Keep the original route and the shared western road.
      const divided = r[0] === 'The Embarcadero' && (r[3] ?? 0) > 2 &&
        r[2].every(([x]) => x >= 402.8)
      const road: Street = divided ? [r[0], 8.9, r[2], 2] : r
      put(road[2], (cell) => cell.roads.push(road))
    }
    // Tile membership and tree clearance still use the full pedestrian route.
    // All tiles sharing a corner must paint the same inset along each axis.
    data = nevadaCrossing(data)
    // The north zebra is in the inventory but the east leg opened later.
    // Mapillary 786175383946533 shows a zebra and no yellow centerline.
    if (data.marks.some(m => m.join() === '1386.6,2086.9,1378.3,2086.3,0') &&
        !data.marks.some(([x,z,u,v]) => Math.hypot((x+u)/2-1395, (z+v)/2-2096.3) < 4)) {
      data = { ...data, marks: [...data.marks, [1395.49,2091.79,1394.75,2100.76,0]],
        trims: { ...data.trims, [data.marks.length]: [0.3,0.3] } }
    }
    if (data.marks.some(m => m.join() === '-141.8,-1867.9,-141.8,-1859.5,0') &&
        !data.marks.some(([x,z,u,v]) => Math.hypot((x+u)/2+149.65, (z+v)/2+1874.65) < 4)) {
      data = { ...data, marks: [...data.marks, [-157.5,-1874.6,-141.8,-1874.7,0]],
        trims: { ...data.trims, [data.marks.length]: [1,1] } }
    }
    if (data.marks.some(m => m.join() === '-647.1,-1751.7,-636.2,-1751.8,0') &&
        !data.marks.some(([x,z,u,v]) => Math.hypot((x+u)/2+653, (z+v)/2+1758) < 4)) {
      data = { ...data, marks: [...data.marks, [-653,-1764.83,-653,-1750.64,0]],
        trims: { ...data.trims, [data.marks.length]: [1.3,1.3] } }
    }
    for (const [index, original] of data.marks.entries()) {
      // The extra stripe runs lengthwise along the Oracle Park sidewalk.
      if (original.join() === '1514.5,1616,1525.2,1607.1,0') continue
      const fit = crossingFits.get(original.join())
      const m = fit ? fit[1] : original
      const inset = paintInsets.get(m.join()) ?? (fit ? fit[2] : data.trims?.[index])
      this.marks.push(m)
      let paint = m
      if (inset) {
        const [x, z, u, v, style] = m
        const length = Math.hypot(u - x, v - z)
        const dx = (u - x) / length
        const dz = (v - z) / length
        paint = [x + dx * inset[0], z + dz * inset[0], u - dx * inset[1], v - dz * inset[1], style]
      }
      put(
        [
          [m[0], m[1]],
          [m[2], m[3]],
        ],
        (cell) => {
          cell.marks.push(m)
          cell.paint.push(paint)
        },
      )
    }
    for (const p of data.walks) put(p, (cell) => cell.walks.push(p))
    for (const p of data.parking) put(p, (cell) => cell.parking.push(p))
    // Keep a faint shadow under the elevated sections even outside the
    // moving sun shadow map. Use one fill so stacked spans do not double it.
    const decks = data.approach.concat(data.parkway, data.golden ?? [])
    for (const { points, covered } of decks) {
      const left: Point[] = [],
        right: Point[] = []
      for (const [i, [x, z, , w]] of points.entries()) {
        if (covered && i > covered[0] && i < covered[1]) {
          left.length = right.length = 0
          continue
        }
        const a = points[i - 1] ?? points[i],
          b = points[i + 1] ?? points[i]
        const dx = b[0] - a[0],
          dz = b[1] - a[1]
        const scale = w / (Math.hypot(dx, dz) || 1)
        left.push([x + dz * scale, z - dx * scale])
        right.push([x - dz * scale, z + dx * scale])
        // Split long, curving corridors so a tile sees only nearby sections.
        if (left.length === 51 || i === covered?.[0] || i === points.length - 1) {
          const contour = left.concat(right.slice().reverse())
          put(contour, (cell) => cell.underpasses.push(contour))
          left.splice(0, left.length - 1)
          right.splice(0, right.length - 1)
        }
      }
    }
    if (atlas.names) {
      const names = atlas.names
      const keep = atlas.streets.map((p, i) => !this.replaced(names[i], p, data.insetAliases))
      atlas.streets = atlas.streets.filter((_, i) => keep[i]).concat(data.roads.map((r) => r[2]))
      atlas.names = names.filter((_, i) => keep[i]).concat(data.roads.map((r) => r[0]))
      atlas.streets = atlas.streets.map((path, i) => {
        if (atlas.names![i] === 'King St' && path.length > 1) {
          const start = kingTips.get(insetKey(path[0], path[1]))
          const end = kingTips.get(insetKey(path.at(-1)!, path.at(-2)!))
          if (start || end) return [start ?? path[0], ...path.slice(1, -1), end ?? path.at(-1)!]
        }
        const turn = upperPacheco(atlas.names![i], path)
        return turn ? turn.upper.concat(turn.lower.slice(1)) : path
      })
      for (const [name, , p] of data.paths) {
        atlas.names.push(name)
        atlas.streets.push(p)
      }
      // The inset can show elevated connections without painting them onto sidewalks.
      atlas.names.push('Toll Plaza Tunnel')
      atlas.streets.push(data.toll.tunnel)
      for (const { name, points } of decks.concat(data.parkwayTunnels ?? [])) {
        atlas.names.push(name)
        atlas.streets.push(points.map(([x, z]) => [x, z]))
      }
    }
  }
  stopDistance(a: Point, b: Point) {
    // The 15 m tile padding covers both ends of a 23 m crossing search
    // when we look up the tile halfway along it, even across a tile seam.
    const f = Math.min(0.5, 11.5 / Math.hypot(b[0] - a[0], b[1] - a[1]))
    const x = Math.floor((a[0] + f * (b[0] - a[0])) / 250)
    const z = Math.floor((a[1] + f * (b[1] - a[1])) / 250)
    const cell = this.cells.get(x + '_' + z)
    return Math.max(14, Math.ceil((crossingEdge(a, b, cell?.marks) + 3) * 10) / 10)
  }
  routes(key: string, original: Street[]) {
    const details = this.cells.get(key)
    const roads = original.filter(([name, , path]) => {
      if (this.replaced(name, path)) return false
      // UCSF's pedestrian plan and site survey show promenades around
      // Koret Quad and the plaza east of Fourth. Preserve the service drives.
      if (path.length === 2 && path[0][0] >= 1020 && path[0][0] <= 1306.48) {
        if (name === 'Gene Friend' && path.join() === '1306.48,2817.98,1175.62,2807.24') return false
        if (name === 'Gene Friend' && path.join() === '1175.62,2807.24,1029.47,2795.25') return false
        if (name === 'The Feeney' && path.join() === '1167.05,2911.64,1020.9,2899.64') return false
        if (name === 'Fifth' && path.join() === '1029.47,2795.25,1020.9,2899.64') return false
      }
      return true
    })
    for (const [i, [name, width, path]] of roads.entries()) {
      // OSM way 402111597, width from B23. Keep both street IDs and
      // the shared Montclair node, running opposite the downhill survey.
      if (name === 'Lombard' && width === 18 && path.some(([x,z]) => x === -679.12 && z === -1240.13)) {
        const east = path[0][0] === -587.51
        const turns = east ? lombardPath.slice(60,-1) : lombardPath.slice(1,56)
        roads[i] = [name, 5.75, [path[0], ...turns.reverse() as Point[], path[path.length-1]], 1]
        continue
      }
      // The city survey places the two curbs 2.7 and 2.8 m from the
      // Townsend approach, then 1.2 m either side of the return to Clyde.
      // Keep the bend shared, without a through car route into the passage.
      if (name === 'Lusk' && width === 9 && path.join() === '1086.64,1753.02,1031.73,1676.67,1063.97,1653.26') {
        roads[i] = [name, 5.5, [path[0], path[1]], 1]
        roads.push([name, 2.4, [path[1], path[2]], 1])
        continue
      }
      // Only the two driveway mouths have curb returns. The continuous
      // nine-metre route used to send parked and moving cars through
      // the closed gate on Jackson. Keep the interior flush and off the
      // traffic graph, preserving each of the surveyed 5.34 m openings.
      if (name === 'Custom House' && width === 9 && path.join() === '766.33,-299.49,766.07,-401.17') {
        roads[i] = [name, 5.34, [path[0], [766.3, -309.63]], 1, 'apron']
        roads.push([name, 5.34, [path[1], [766.09, -394.11]], 1, 'apron'])
        continue
      }
      const fitted = measured.get([name, width, ...path].join())
      if (fitted) {
        roads[i] = fitted
        continue
      }
      // Separate carriageways along the Noriega and 15th retaining wall.
      // Keep the full width of the single branch below the switchback.
      if ((name === 'Noriega' && path[0][0] === -6037.33 && path[0][1] === 3187.95) ||
        (name === '15Th' && [-6070.66, -6108.84, -6151.38].includes(path[0][0]) &&
          path.every(([x, z]) => x > -6152 && x < -6070 && z >= 2916 && z < 3125))) {
        roads[i] = [name, 5, path]
        continue
      }
      // The two Ortega lanes are 6–7 m apart. The default 9 m road
      // swallowed the upper sidewalk and ran through the garage fronts.
      if (name === 'Ortega' && path.length > 2 && path.every(([x, z]) =>
        x >= -6030 && x <= -5771 && z >= 3220 && z < 3496)) {
        roads[i] = [name, 6.8, path]
        continue
      }
      const turn = upperPacheco(name, path)
      if (!turn) continue
      roads[i] = [name, width, turn.upper]
      roads.push([name, 5.4, turn.lower])
    }
    if (details) roads.push(...details.roads)
    // Curb-to-curb widths, including parking, only on the three Beach/Columbus arms.
    for (const [i, [name, , path]] of roads.entries()) {
      if (path.length !== 2) continue
      const [[ax,az],[bx,bz]] = path
      if (bx === -647.68 && bz === -1758.85 && ax === -587.93) roads[i] = [name,20,path]
      if (bx === -647.68 && bz === -1758.85 && ax === -588.05) roads[i] = [name,12,path]
      if (ax === -647.68 && az === -1758.85 && bx === -735.24) roads[i] = [name,12.5,path]
    }
    return roads
  }
  tile(key: string, original: Street[]) {
    const roads = this.routes(key, original).flatMap((r) => dividedPavement(r) ?? [r])
    // Keep the routing endpoints at the junctions. Offset only the
    // pavement and parking, using the same normal on every streamed copy.
    for (const [i, [name, width, path]] of roads.entries()) {
      // Lyon runs east of the traffic island before returning to the block grid.
      if (name === 'Lyon' && path[0][0] === -3196.01 && path[0][1] === -1496.74)
        roads[i] = [name, width, [path[0], [-3191.6,-1507], [-3190.6,-1534], path[1]]]
      // Bay's surveyed curbs stay about 16.1 m apart either side of Leavenworth.
      if (name === 'Bay' && width === 14 && path.length === 2 &&
          path.some(([x, z]) => x === -587.76 && z === -1549.21))
        roads[i] = [name, 16.15, path]
      // Chestnut to the Francisco split. Survey offsets from the node
      // are 6 m west and 7.2 m east. Keep routing on the original path.
      if (name === 'Leavenworth' && width === 9 && path.length === 2 &&
          path[0][0] === -587.28 && path[0][1] === -1339.75 && path[1][1] === -1397.61) {
        roads[i] = [name, 13.2, [[-586.68, -1339.75], [-586.71, -1397.61]]]
      }
      // Parallel streets at different grades share a retaining wall.
      if (width === 9 && path[0][0] === -587.41 && path[0][1] === -1397.61) {
        if (name === 'Leavenworth')
          roads[i] = [name, 11.8, [[-586.1,-1397.61],[-586.25,-1439],[-587.52,-1444.79]]]
        if (name === 'Francisco') {
          roads[i] = [name, 4.6, [[-593.78,-1397.61],[-593.87,-1437],[-601.04,-1445.76]]]
          // The upper block ends at a lookout and steps, not a through lane.
          roads.push([name, 11.7, [[-601.04,-1445.76],[-734.27,-1445.84]]])
          roads.push([name, 11.7, [[-587.52,-1445.76],[-602,-1445.76]], 1, 'apron'])
        }
      }
      if (name === 'Berry' && path === berryPath) {
        roads[i] = [name, width, path.map(([x,z]) =>
          [x + 0.586 * berry.shift, z + 0.811 * berry.shift]), 1]
      }
      if (name === 'Stanford' && path === stanfordPath) {
        roads[i] = [name, width, path.map(([x, z]) =>
          [x + 0.812 * stanford.shift, z - 0.584 * stanford.shift]), 1]
      }
    }
    // The narrower route north of South Park omits the boarding island
    // and cycle bypass. Extend just the west pavement to the through curb.
    if (key === '4_5' || key === '5_5') {
      roads.push(['02Nd', 5, [-22,-18,3,6].map((s,i) => {
        const u = i === 0 ? 3 : 6.22
        return [1269.73+0.584*s-0.812*u,1299.38+0.812*s+0.584*u] as Point
      }), 1, 'apron'])
    }
    // The Gateway court has a flush, bollard-lined delivery entrance on
    // Jackson and a pedestrian plaza on Washington. Neither has curb returns.
    if (key === '4_-2') {
      const court = roads.findIndex(([name, width, p]) =>
        name === 'Davis' && width === 6 && p.length === 2 && p.join() === '1030.38,-315.03,1030.41,-403.4')
      if (court >= 0) roads.splice(court, 1)
    }
    // The north curb is continuous across Davis. The south curb steps
    // toward the park. USGS gutter breaks at x 1023.1 and 1032.9 put the
    // park-side walk well inside the older municipal curb outline.
    if (key === '4_-2' || key === '3_-2' || key === '4_-1') {
      for (const [i, [name, width, path]] of roads.entries()) {
        if (name === 'Washington' && width === 12.38 && path.join() === '1030.37,-301.62,822.05,-299.8')
          roads[i] = [name, 12.38, [[1028, -300.84], [990, -300.78], [974, -301.13], path[1]]]
        if (name === 'Washington' && width === 9 && path.join() === '1137.01,-302.73,1030.37,-301.62')
          roads[i] = [name, 9, [path[0], [1104, -302.39], [1060, -302.95], [1028, -302.95]]]
        if (name === 'Davis St' && width === 6.8 && path.join() === '1026.9,-301.6,1026.6,-216.1,1027.9,-206.9')
          roads[i] = [name, 9.82, [[1028.02, -301], [1028.08, -266], [1028.15, -218], path[2]], 1]
      }
    }
    if (key === '5_5' || key === '5_6') {
      const i = roads.findIndex(([name, , path]) =>
        name === '02Nd' && path.join() === '1422.06,1510.91,1490.53,1605.54')
      if (i >= 0) {
        roads[i] = ['02Nd', 12, roads[i][2]]
        for (const edge of secondEdges()) roads.push(['02Nd', 10, edge, 1, 'apron'])
      }
    }
    // Fourth at Berry. The 17.5 m surveyed approach meets a 14.4 m
    // roadway between the two 2.5 m walks on the moving span.
    if (key === '4_7' || key === '4_8') {
      const edge = (run: number, offset: number): Point =>
        [1092.17 + 0.585 * run + 0.811 * offset, 1999.91 + 0.811 * run - 0.585 * offset]
      for (const side of [-1, 1]) {
        const d = 1.1 + side * 4.75
        roads.push(['04Th', 8, [edge(0, d), edge(62, d), edge(85, 0.7 + side * 3.2)], 1, 'apron'])
      }
    }
    // Fourth south of Mission Creek. The curb inventory continues straight
    // past Channel. B23 gutter breaks instead widen around the rail bend.
    // Keep the vehicle path independent of the asymmetric pavement.
    if (key === '4_8') {
      const edge = (u: number, v: number): Point =>
        [1167 + 0.574 * u - 0.819 * v, 2097 + 0.819 * u + 0.574 * v]
      for (const [i, [name, , path]] of roads.entries()) {
        if (name !== '04Th') continue
        if (path === fourthRoutes[1][2]) {
          roads[i] = [name, 14.4, [edge(0, 3.4), edge(40, 3.4), edge(54, 3.9)]]
        } else if (path.join() === '1198.45,2141.16,1204.84,2152.08,1210.14,2163.56,1216.43,2183.66') {
          roads[i] = [name, 15, [edge(54, 3.9), edge(74, 3.7), edge(84, 4.7), path[3]]]
          for (const side of [-1, 1]) {
            roads.push([name, 8, [edge(54, 3.9 + side * 3.5), edge(68, 3.8 + side * 4.8),
              edge(77, 3.5 + side * 6.6), edge(85, 4.5 + side * 7.4), path[3]], 1, 'apron'])
          }
        }
      }
    }
    // The two Channel carriageways leave a gap under the Muni tracks.
    // Fill the rail reservation through the bend without routing cars onto it.
    if (key === '4_8' || key === '5_8') {
      roads.push(['Channel', 9, [[1206, 2155], [1211, 2161], [1218, 2166],
        [1226, 2169.5], [1237, 2171.75], [1308, 2177.4], [1347, 2180.6]], 1, 'apron'])
      // B23 gutter breaks at x=1235 sit at z=2161 and z=2182.
      roads.push(['Channel', 11, [[1212, 2163], [1221, 2165], [1235, 2166.5],
        [1250, 2168], [1265, 2169]], 1, 'apron'])
      roads.push(['Channel', 11, [[1215, 2178], [1235, 2177], [1250, 2178.5]], 1, 'apron'])
    }
    // Third retains the wider King approach up to the bridge taper.
    if (key === '5_7') {
      const edge = (run: number, offset: number): Point =>
        [1317.2 + 0.591 * run + 0.807 * offset, 1837.28 + 0.807 * run - 0.591 * offset]
      for (const side of [-1, 1]) {
        const outer = 4.5 * side
        roads.push(['03Rd', 10, [edge(0, outer), edge(60, outer), edge(84, 1.9 * side)], 1, 'apron'])
      }
    }
    // The Caltrain corner reaches 13.1 m from the Townsend centerline.
    // Blend the surveyed landing back into the station frontage beyond
    // the last survey point. Keep the apron out of the traffic graph.
    if (key === '3_7') {
      const edge = (along: number, offset: number): Point =>
        [973.4 - 0.811 * along + 0.585 * offset, 1834.76 + 0.585 * along + 0.811 * offset]
      roads.push(['Townsend', 6, [edge(6,10.1), edge(14,10.1), edge(34,7.9)], 1, 'apron'])
    }
    // Front ends at Jackson. End the wide stroke inside the junction
    // so its round cap cannot create a bulge through the opposite curb.
    // The surveyed north edge steps 3.4 m between the west and east arms.
    // Keep the original car graph and use the full east block on both tiles.
    if (key === '3_-2' || key === '4_-2') {
      for (const [i, [name, width, path]] of roads.entries()) {
        if (path.length !== 2) continue
        if (name === 'Front' && width === 14.95 && path[0][0] === 925.42 && path[1][1] === -500.4)
          roads[i] = [name, width, [[925.76, -405.85], [925.75, -423.3], path[1]]]
        if (name === 'Jackson' && width === 9 && path[0][0] === 1030.41 && path[1][0] === 925.42)
          roads[i] = [name, 12.8, [path[0], [1016, -403.28], [926.1, -403.16]]]
      }
    }
    // Bradford and Esmeralda share a broad paved mouth with Peralta.
    // Follow DataSF curbs on either side of the overlap. Keep the original
    // traffic nodes and continue each survey stroke beyond the local fit.
    if (key === '-4_21') {
      const mouth: Point = [-867.05, 5343.32]
      for (const [i, [name, w, path]] of roads.entries()) {
        if (w !== 9) continue
        const [x, z] = path[0]
        if (name === 'Esmeralda' && path.length === 6 && path[5][0] === -867.05 && path[5][1] === 5342.3) {
          roads[i] = [name, w, [...path.slice(0, 5), [-869.82, 5343.04], mouth], 1]
          continue
        }
        if (x !== -867.05 || z !== 5342.3) continue
        if (name === 'Esmeralda' && path.length === 4) {
          roads[i] = [name, w, [mouth, [-844.21, 5345.26], [-835.76, 5346.43], ...path.slice(2)], 1]
        } else if (name === 'Peralta' && path.length === 4) {
          roads[i] = [name, w, [mouth, [-862.9, 5347.5], [-844.21, 5350.34], [-832.86, 5355], ...path.slice(1)], 1]
        } else if (name === 'Bradford' && path.length === 2) {
          roads[i] = [name, w, [mouth, [-868.9, 5354], [-869.88, 5356.47], path[1]], 1]
          // Trace the two curb returns with non-routable apron strokes.
          roads.push(['Bradford', 6, [[-871.18, 5354.6], [-871.91, 5351.73], [-873.95, 5347.43],
            [-876.83, 5344.14], [-881.31, 5341.25]], 1, 'apron'])
          roads.push(['Bradford', 6, [[-865.8, 5349.22], [-866.42, 5353.89], [-868.2, 5362.62]], 1, 'apron'])
        }
      }
    }
    if (key === '-5_21' || key === '-5_22') nevadaCorner(roads)
    // The city curb lines continue straight through the Lyon steps.
    // Keep the dead ends. Short supplemental pavement strokes follow the
    // 2023 laser returns without changing the routable streets or inset.
    if (key === '-13_-3') {
      if (original.some(([name, , p]) => name === 'Baker' && p.length === 2 &&
        p[0][0] === -3084.8 && p[0][1] === -678.18 && p[1][0] === -3084.84 && p[1][1] === -707.23)) {
        // Keep the short parking apron. The narrower access cuts through
        // the curb but never connects the road network to Broadway.
        roads.push(['Baker', 9, [[-3084.84, -707.23], [-3084.84, -702.18]], 1, 'apron'])
        roads.push(['Baker', 3.4, [[-3086.5, -701], [-3086.5, -695], [-3085, -683],
          [-3084.8, -678.18]], 1, 'driveway'])
      }
      for (const [name, , path] of roads.slice()) {
        const [x, z] = path[path.length - 1]
        if (name === 'Vallejo' && x === -3223.28 && z === -707.11) {
          // Flat back between the two corner radii at the turnaround.
          roads.push([name, 7.1, [[x, z - 2.35], [x - 2.4, z - 2.35],
            [x - 2.4, z + 2.35], [x, z + 2.35]], 1, 'apron'])
        }
        if (name === 'Broadway' && x === -3227.63 && z === -600.59) {
          // The gate apron extends farther west than the through lane.
          roads.push([name, 6.1, [[x - 1.5, z - 3.6], [x - 7.45, z - 0.8],
            [x - 7.45, z + 1.8], [x - 3.9, z + 4.2], [x, z + 4.2]], 1, 'apron'])
        }
      }
    }
    // The gate on Duncombe Alley sits behind an uninterrupted Jackson curb.
    // Leave the source network intact, omitting only its false asphalt mouth.
    if (key === '0_-2') {
      const i = roads.findIndex(([name, width, path]) => name === 'Duncombe' && width === 6 &&
        path.length === 2 && path[0][0] === 207.22 && path[0][1] === -401.56 &&
        path[1][0] === 206.89 && path[1][1] === -450.34)
      if (i >= 0) roads.splice(i, 1)
    }
    if (key === '-3_-7' || key === '-4_-7') {
      // DataSF places the Bergen mouth at -1599.33. Keep the narrow
      // passage between the two surveyed buildings beyond the apron.
      const i = roads.findIndex(([name]) => name === 'Bergen Aly')
      if (i >= 0) roads[i] = ['Bergen Aly', 2.4, [
        [-734.81,-1599.33],[-742,-1599.33],[-747.8,-1601.38],[-780.3,-1601.8],
      ],1]
    }
    return { roads, details: this.cells.get(key) }
  }
}

// Walkways use their measured route and a narrow border. Paint steps on
// the terrain so the stair pattern follows curves without adding barriers.
export function paintWalkways(g: CanvasRenderingContext2D, cell?: Detail) {
  if (!cell) return
  g.save()
  g.lineJoin = g.lineCap = 'round'
  g.fillStyle = '#748750'
  for (const bed of cell.stairGardens) {
    g.beginPath()
    for (const ring of bed) {
      g.moveTo(...ring[0])
      for (const p of ring) g.lineTo(...p)
      g.closePath()
    }
    g.fill('evenodd')
  }
  for (const [name, width, path, kind] of cell.paths) {
    if (name === 'Lyon St' && path[0][0] > -3230 && path[0][0] < -3220 && path[0][1] < -610 && path[0][1] > -760) continue
    g.beginPath()
    for (const p of path) g.lineTo(...p)
    g.lineWidth = width + 0.34
    g.strokeStyle = '#968677'
    g.stroke()
    g.lineWidth = width
    g.strokeStyle = kind === 'cycleway' ? '#85998c' : '#dbcab1'
    g.stroke()
    if (kind === 'steps') {
      g.lineCap = 'butt'
      g.setLineDash([0.12, 0.32])
      g.strokeStyle = '#988e80'
      g.stroke()
      g.setLineDash([])
      g.lineCap = 'round'
    }
  }
  g.restore()
}

export function streetGround(g: CanvasRenderingContext2D, cell?: Detail) {
  if (!cell) return
  g.save()
  g.fillStyle = '#767878'
  for (const ring of cell.parking) {
    g.beginPath()
    for (const p of ring) g.lineTo(...p)
    g.fill()
  }
  for (const path of cell.walks) {
    g.beginPath()
    for (const p of path) g.lineTo(...p)
    g.strokeStyle = '#b0967d'
    g.lineWidth = 8.4
    g.stroke()
    g.strokeStyle = '#c4b399'
    g.lineWidth = 6.6
    g.stroke()
  }
  g.restore()
}

export function shadeUnderpasses(g: CanvasRenderingContext2D, cell?: Detail) {
  if (!cell?.underpasses.length) return
  g.save()
  g.beginPath()
  for (const ring of cell.underpasses) {
    g.moveTo(...ring[0])
    for (const p of ring) g.lineTo(...p)
    g.closePath()
  }
  g.fillStyle = '#171d2b3d'
  g.fill()
  g.lineWidth = 2.4
  g.strokeStyle = '#171d2b14'
  g.stroke()
  g.restore()
}

// Center and reach of each junction, then whether two lines mark it.
// Mapillary 478772503451663 and 544688966525327, 492017272213345,
// 199640851805449, 1822707098139359, 3993605204204424 and 151434020265212.
const middlefieldSchool: [number, number, number, boolean?][] = [
  [-7767.6, 5632.6, 12], // Eucalyptus and Middlefield
  [-7843.8, 5617.8, 1], // Riverton at Eucalyptus
  [-7919.5, 5589.4, 1], // Springfield at Eucalyptus
  [-7818.2, 5754.1, 1], // Middlefield at Lake Merced
  [-7820.9, 5769.2, 1], // Lake Merced at Middlefield
  [-7826, 5740, 1, true], // Gellert at Middlefield
  [-7830.3, 5473.6, 13], // Riverton and Ocean
  [-7753.2, 5481.6, 13], // Middlefield and Ocean
  [-7694.7, 5632.3, 9], // Eucalyptus and Sylvan
  [-7614, 5641, 11], // Eucalyptus and Meadowbrook
  [-7537, 5643.5, 12], // Eucalyptus and Forest View
  [-7458, 5649, 12], // Eucalyptus and Inverness
  [-7384, 5658, 15], // Eucalyptus and 26th, 386723125765974 and 1535480416655525
  [-7521.5, 5505, 13], // Ocean and Forest View
  [-7016.4, 5557.8, 14], // Ocean and 22nd, 1963014788014204 and 1867584310773713
  [-6933.3, 5567, 14], // Ocean and 21st, 1750762609944440 and 464188824804844
  [-6871.6, 5750.7, 15], // Eucalyptus and 20th, 960239991386173 and 246244673918637
  [-6949.9, 5728.4, 1], // 21st at Eucalyptus, 2614600235504169
  [-6985.5, 5728, 12], // Eucalyptus and 22nd, 609777247083859 and 483439842996615
  [-6779.5, 5767.3, 17], // Eucalyptus and 19th, 870178591172663, 2531449027028832 and 1486984065207738
  [-7151.6, 5698.6, 11], // Eucalyptus and 23rd, 999406594160365, 936986893541600 and 1363454624025654
  [-7225.9, 5678.9, 1], // 24th at Eucalyptus, 468192167583678
  [-7072.1, 5707.2, 1], // Melba at Eucalyptus, 143931897712712 and 1801872603320912
]

export function paintCrossings(g: CanvasRenderingContext2D, cell?: Detail) {
  if (!cell) return
  g.save()
  g.fillStyle = '#e7e5dc'
  for (const [x, z, u, v, parallel] of cell.paint) {
    const length = Math.hypot(u - x, v - z)
    g.save()
    // Yellow continental crossings identified from street panoramas. Limit
    // the paint to the junction itself, including any adjacent tile copy.
    const centerX = (x + u) / 2
    const centerZ = (z + v) / 2
    if (
      (Math.abs(centerX + 1174.43) < 20 && Math.abs(centerZ + 1441.14) < 13) || // Francisco and Van Ness
      (Math.abs(centerX + 1173.87) < 22 && Math.abs(centerZ + 601.97) < 15) || // Broadway and Van Ness
      (Math.abs(centerX + 440.12) < 14 && Math.abs(centerZ - 0.29) < 14) || // California and Jones
      (Math.abs(centerX + 8659.19) < 14 && Math.abs(centerZ - 4652.45) < 14) || // 40th and Vicente
      (Math.abs(centerX + 880.25) < 1 && Math.abs(centerZ + 508.34) < 1) || // north Larkin at Pacific
      (Math.abs(centerX + 733.51) < 12 && Math.abs(centerZ + 501.11) < 12) || // Hyde and Pacific
      (Math.abs(centerX + 147.5) < 14 && Math.abs(centerZ + 501.9) < 14) // Pacific and Mason
    ) g.fillStyle = '#eabb56'
    g.translate(x, z)
    g.rotate(Math.atan2(v - z, u - x))
    const wear = Math.abs(Math.round(x * 37 + z * 17))
    g.globalAlpha = 0.82 + (wear % 13) * 0.011
    const acrossChurch = (x === churchNorth[0] && z === churchNorth[1]) || (x === churchSouth[0] && z === churchSouth[1])
    const across19th = x === acrossNineteenth[0] && z === acrossNineteenth[1]
    if (Math.abs(centerX+1174.6)<21 && Math.abs(centerZ+1546.81)<15) {
      g.fillStyle='#eabb56'
      const n=Math.round(length/1.86)
      for (let i=0;i<n;i++) {
        const t=(i+0.5)/n
        const a=x+(u-x)*t
        if (length>24 && (centerZ<-1547 ? a>-1177.5 && a<-1172.2 : a>-1177.9 && a<-1175.1)) continue
        g.fillRect(t*length-0.33,-1.5,0.66,3)
      }
      g.restore()
      continue
    }
    // Bay and Polk, Mapillary 904511770956882. Broad yellow bars on all four arms.
    if ((Math.abs(centerX + 1028.07) < 14 && Math.abs(centerZ + 1546.96) < 14) ||
        (Math.abs(centerX + 1027.91) < 14 && Math.abs(centerZ + 1441.07) < 14)) {
      g.fillStyle = '#eabb56'
      const bars = Math.max(2, Math.round(length / 1.85))
      for (let i=0; i<bars; i++) g.fillRect(0.75+i*(length-2.14)/(bars-1), -1.5, 0.64, 3)
      g.restore()
      continue
    }
    // Yellow crossings by the school on Middlefield. Two lines cross Gellert
    // and broad bars every other arm.
    const school = middlefieldSchool.find(([a, b, r]) => Math.hypot(centerX - a, centerZ - b) < r)
    if (school) {
      g.fillStyle = '#eabb56'
      if (school[3]) for (const y of [-1.5, 1.3]) g.fillRect(0.14, y, length - 0.28, 0.2)
      else {
        const bars = Math.round(length / 1.2)
        for (let i = 0; i < bars; i++) g.fillRect((i + 0.5) * length / bars - 0.3, -1.5, 0.6, 3)
      }
      g.restore()
      continue
    }
    if (Math.hypot(centerX + 735.24, centerZ + 1759.05) < 15) {
      const bars = Math.round(length / 1.65)
      for (let i = 0; i < bars; i++) g.fillRect((i + 0.5) * length / bars - 0.31, -1.5, 0.62, 3)
      for (const y of [-1.5, 1.37]) g.fillRect(0, y, length, 0.13)
      g.restore()
      continue
    }
    // White bars on the east arm at Bradford. The final bars behind
    // parked cars follow the spacing visible in panorama 343377941399067.
    if (Math.abs(centerX + 859.73) < 0.1 && Math.abs(centerZ - 5345.91) < 0.1) {
      for (let i = 0; i < 9; i++) g.fillRect(i * (length - 0.62) / 8, -1.49, 0.62, 2.98)
    } else if (Math.hypot(centerX - 1395.12, centerZ - 2096.28) < 0.15) {
      // Six widely separated bars at the Toni Stone stop line.
      for (let i = 0; i < 6; i++) g.fillRect(i * (length - 0.6) / 5, -1.5, 0.6, 3)
    } else if (acrossChurch || across19th) {
      const bars = acrossChurch ? 6 : 7
      for (let i = 0; i < bars; i++) g.fillRect(i * (length - 0.58) / (bars - 1), -1.49, 0.58, 2.98)
      if (across19th) for (const y of [-1.49, 1.37]) g.fillRect(0, y, length, 0.12)
    } else if (parallel) {
      for (const y of [-1.5, 1.3]) g.fillRect(0.14, y, length - 0.28, 0.2)
    } else {
      const count = Math.max(2, Math.round(length / 1.05))
      for (let i = 0; i < count; i++) {
        const faded = (wear + i * 7) % 11
        g.globalAlpha = 0.79 + faded * 0.018
        const start = ((i + 0.5) * length) / count - 0.23
        if (faded < 3) {
          const crack = ((wear + i * 19) % 23) / 10 - 1.2
          g.fillRect(start, -1.49, 0.46, crack + 1.49)
          g.fillRect(start, crack + 0.095, 0.46, 1.395 - crack)
        } else g.fillRect(start, -1.49, 0.46, 2.98)
      }
    }
    g.restore()
  }
  g.restore()
}

// Lake to Fulton. Each pair of routing lines fans into a shared node inside
// the junction. Striping follows the parallel portions only.
export function parkPresidioLines(g: CanvasRenderingContext2D, roads: Street[]) {
  const halves = roads.filter(
    ([name, width, path]) =>
      name === 'Park Presidio' && width === 15 && path.length >= 4 &&
      path[0][1] >= -253 && path.at(-1)![1] <= 1204,
  )
  if (!halves.length) return
  const trim = (p: Point, q: Point) => {
    const d = 5 / Math.max(10, Math.hypot(q[0] - p[0], q[1] - p[1]))
    p[0] += (q[0] - p[0]) * d
    p[1] += (q[1] - p[1]) * d
  }
  g.save()
  g.lineCap = 'butt'
  for (const [, , path] of halves) {
    const inner = path.slice(1, -1).map(([x, z]): Point => [x, z])
    trim(inner[0], inner[1])
    trim(inner.at(-1)!, inner.at(-2)!)
    laneLines(g, 12.3, inner, 3)
    const west = halves.find(
      ([, , p]) => p.length === path.length && p[0][1] === path[0][1] && p[1][0] < path[1][0],
    )
    if (!west) continue
    // Center the double yellow between the two carriageways, including the bend near Lake.
    g.strokeStyle = '#eab443'
    g.lineWidth = 0.17
    for (const offset of [-0.18, 0.18]) {
      g.beginPath()
      inner.forEach(([x, z], i) => {
        const other = west[2][i + 1]
        g.lineTo(x + (other[0] - path[i + 1][0]) / 2 + offset, z + (other[1] - path[i + 1][1]) / 2)
      })
      g.stroke()
    }
  }
  g.restore()
}

export function laneLines(g: CanvasRenderingContext2D, width: number, path: Point[], lanes: number) {
  g.save()
  g.lineWidth = 0.16
  g.strokeStyle = '#dfdfd6'
  g.setLineDash([3.4, 5])
  for (let i = 1; i < lanes; i++) {
    const offset = width * (i / lanes - 0.5)
    g.beginPath()
    for (let k = 1; k < path.length; k++) {
      const [x, z] = path[k - 1],
        [u, v] = path[k]
      const d = offset / (Math.hypot(u - x, v - z) || 1)
      g.lineTo(x - (v - z) * d, z + (u - x) * d)
      g.lineTo(u - (v - z) * d, v + (u - x) * d)
    }
    g.stroke()
  }
  g.restore()
}
