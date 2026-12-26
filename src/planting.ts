import type { Point } from './geometry'

// Survey positions stay intact in the source tiles. tools/planting.py checks
// against the whole city and assigns each move to its destination tile.
export type Planting = {
  remove: Record<string, Point[]>
  add: Record<string, Point[]>
  park: Point[]
  young?: Record<string, [number, number, number][]>
}

// The surveyed road fits change the curb position after the citywide planting
// bake. Move only the affected trunks to the closest clear planting strip.
// Coordinates are estimates. Preserve the original survey and young-tree scale.
const curbTrees: Record<string, [number, number, number, number][]> = {
  // Maintain both planting strips on Second and the bend onto King.
  // Keep the median trees outside the light rail bed.
  '6_6': [
    [1520, 1594.8, 1521.4, 1596.75],
    [1540.7, 1579.3, 1542.1, 1581.23],
    [1553.1, 1557.8, 1555.5, 1570.74],
    [1559.3, 1565.5, 1560.36, 1566.96],
  ],
  // Keep the Townsend tree behind the northeastern ramp.
  '5_5': [[1429, 1493.5, 1430.18, 1492.24]],
  '5_6': [
    [1460.2, 1576.8, 1458.32, 1578.16],
    [1480.1, 1576.2, 1481.65, 1575.08],
    [1475.2, 1570.0, 1476.87, 1568.8],
    [1470.5, 1563.3, 1471.91, 1562.28],
    [1466.4, 1557.6, 1467.6, 1556.73],
    [1462.2, 1551.9, 1463.45, 1550.99],
    [1456.3, 1543.9, 1457.63, 1542.94],
    [1452.5, 1538.3, 1453.66, 1537.46],
    [1448.6, 1531.7, 1449.19, 1531.27],
    [1443.6, 1525.5, 1444.52, 1524.83],
  ],
  '6_5': [
    [1591.1, 1495.4, 1590.86, 1495.25],
  ],
  // Leave 0.64 m beside the fitted curb at Nevada below Powhattan
  // and the wider east arm of Jackson at Front.
  '-5_22': [[-1061.7, 5543.4, -1060.93, 5543.4]],
  // Preserve the planted strips on either side of Davis south of Washington.
  '4_-1': [[1033.5, -242.5, 1033.9, -242.5]],
  '4_-2': [
    [1037.5, -308.6, 1036.45, -308.6],
    [1022.7, -279.1, 1022.35, -279.1],
    [1022.6, -257.1, 1022.35, -257.1],
  ],
  '3_-2': [
    [933.7, -432.4, 933.88, -432.4],
    [947.8, -396.6, 947.8, -396.05],
    [952.6, -396.4, 952.6, -396.05],
    [958.4, -396.9, 958.4, -396.05],
    [964.3, -396.2, 964.3, -396.05],
    [999.5, -396.5, 999.5, -396.05],
  ],
  '-2_-3': [
    [-434.5, -567.7, -434, -567.7],
    [-445.8, -581.4, -447, -581.4],
    [-446.4, -590.4, -447, -590.4],
    [-288.6, -525.6, -288.2, -525.6],
    [-434.2, -576.6, -434, -576.6],
  ],
  '-3_-2': [
    [-726.1, -314.2, -725.85, -314.2],
    [-741.1, -309.6, -742.1, -309.85],
    [-726.5, -319.2, -725.85, -319.2],
    [-740.3, -318.6, -741.05, -318.6],
    [-740.7, -339.6, -741.05, -339.6],
    [-726.1, -355.5, -725.8, -355.5],
    [-726.5, -372.3, -725.8, -372.3],
    [-726.7, -384.1, -725.8, -384.1],
    [-726.4, -413.5, -725.8, -413.5],
    [-726.7, -437.5, -725.8, -437.5],
    [-726.5, -447.5, -725.85, -447.5],
    [-740.5, -449.2, -741.05, -449.2],
    [-740.5, -457.1, -741.05, -457.1],
    [-726.7, -469.5, -725.85, -469.5],
    [-726.3, -476.4, -725.85, -476.4],
    [-740.4, -469, -741.1, -469],
    [-740.6, -488.4, -741.1, -488.4],
    [-740.9, -431.8, -741.05, -431.8],
    [-740.9, -412.2, -741, -412.2],
    [-740.3, -352.7, -741.05, -352.7],
    [-726.3, -429.3, -725.8, -429.3],
    [-740.6, -440.5, -741.05, -440.5],
    [-726.3, -459.4, -725.85, -459.4],
    [-740.3, -373.9, -741, -373.9],
  ],
  // Keep the Bradford trunks between the fitted east curb and the
  // diagonal corner wall, clear of the pedestrian crossing.
  '-4_21': [
    [-865.2, 5363.2, -864.15, 5361.6],
    [-863.6, 5357.9, -863.25, 5357.9],
  ],
  '-3_-3': [
    [-727, -512.7, -726.85, -512.7],
  ],
  '-9_12': [
    [-2222.4, 3209.2, -2223.05, 3209.2],
    [-2223.2, 3215.1, -2223.55, 3215.1],
  ],
  '-9_13': [
    [-2231.8, 3318.6, -2232.15, 3318.6],
  ],
  '2_-2': [
    [684.4, -307.5, 684.4, -307.9],
    [582.2, -307.8, 582.2, -307.9],
    [680, -307.2, 680, -307.9],
    [675.8, -307.6, 675.8, -307.9],
    [586, -293, 586, -292.45],
    [590.4, -292.8, 590.4, -292.45],
    [594.6, -292.8, 594.6, -292.45],
    [600.6, -292.8, 600.6, -292.45],
    [640, -292.8, 640, -292.45],
  ],
}

function curbPosition(key: string, point: Point): Point {
  const shift = curbTrees[key]?.find(([x, z]) => x === point[0] && z === point[1])
  return shift ? [shift[2], shift[3]] : point
}

export function streetTrees(plan: Planting, key: string, survey: Point[]) {
  const seen = new Set(plan.remove[key]?.map(String))
  const trees = survey.filter((point) => {
    const id = String(point)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
  const planted = trees.concat(plan.add[key] ?? [])
  return curbTrees[key] ? planted.map(p => curbPosition(key, p)) : planted
}

export function parkTrees(plan: Planting, points: Point[]) {
  const omit = new Set(plan.park.map(String))
  return points.filter((point) => !omit.has(String(point)))
}

// Cap only the street trees with a reliable planting date and a small
// recorded trunk. This estimates the visual scale at the survey date.
// Leave trees from other layers and the seeded variation alone.
export function canopyLimits(records?: [number, number, number][]) {
  if (!records?.length) return
  const limits = new Map<string, number>()
  for (const [x, z, months] of records) {
    if (Number.isInteger(months) && months >= 0 && months < 60) {
      const key = Math.floor(x / 250) + '_' + Math.floor(z / 250)
      limits.set(curbPosition(key, [x, z]).join(), 0.42 + 0.005 * months)
    }
  }
  return limits
}
