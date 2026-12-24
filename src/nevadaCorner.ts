import type { Mark, Street, StreetData } from './streetDetail'

// The tactile pads and paired white lines are visible in Mapillary
// 718212246401179 and 140176182518773. The street survey has no route
// across this leg. Use the same axis for both curb cuts and inset only
// the paint where the west return begins to flare into Powhattan.
export function nevadaCrossing(data: StreetData): StreetData {
  if (!data.paths.some(([name, , p, kind]) => name === 'Nevada St' && kind === 'steps' &&
    p[0][0] === -1066.1 && p[0][1] === 5517.9)) return data
  if (data.marks.some(([x, z, u, v]) => Math.hypot((x + u) / 2 + 1064.47, (z + v) / 2 - 5526.70) < 5)) return data
  const south: Mark = [-1071.69, 5525.42, -1057.25, 5527.98, 1]
  return {
    ...data,
    marks: [...data.marks, south],
    trims: { ...data.trims, [data.marks.length]: [2.65, 1.02] },
  }
}

// DataSF curb lines, offset 2.7 m into the pavement. The paired returns
// measure 10.78 m apart on Nevada, tapering back to the original road.
// The northern spur to Chapman is a planted stair, so stop the Bernal
// Heights fit east of its foot. The car network retains both routes.
export function nevadaCorner(roads: Street[]) {
  for (const [name, width, path] of roads.slice()) {
    if (width !== 9 || path[0][0] !== -1059.19 || path[0][1] !== 5521.61) continue
    if (name === 'Bernal Heights' && path[1]?.[0] === -1049.1 && path[1][1] === 5512.54) {
      roads.push([name, 5.4, [
        [-1061.63, 5516.99], [-1060.26, 5514.64], [-1056, 5512.36], [-1051.65, 5510.45],
        [-1047.44, 5509.19], [-1043.42, 5508.23], [-1039.55, 5507.89], [-1036.26, 5507.91], [-1033.28, 5508.35],
      ], 1, 'apron'])
    } else if (name === 'Nevada' && path[1]?.[0] === -1063.81 && path[1][1] === 5528.86) {
      roads.push([name, 5.4, [
        [-1069.07, 5545.56], [-1069.88, 5543.07], [-1066.73, 5529.45], [-1066.55, 5527.66],
        [-1066.89, 5526.06], [-1068.52, 5524.88], [-1069.33, 5524.31],
      ], 1, 'apron'])
      roads.push([name, 5.4, [
        [-1066.31, 5546.17], [-1064.62, 5544.24], [-1061.47, 5530.48], [-1061.03, 5528.81],
        [-1060.22, 5526.67], [-1059.11, 5525.25], [-1057.75, 5524.28], [-1055.17, 5523.39],
      ], 1, 'apron'])
    }
  }
}
