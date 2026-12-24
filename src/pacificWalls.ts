// East frontages of the three lanes at Pacific. The source tiles combine
// roof projections with ground footprints. Fit only the street edges using
// the 2023 USGS returns above local grade. Retain setbacks and side returns.
// Each row gives the original ring size, first affected vertex, and the
// original (x, z) and fitted x for each consecutive frontage vertex.
import type { Building } from './geometry'

type Edge = [size: number, start: number, ...vertices: [number, number, number][]]
const edges = new Map<string, Edge>([
  // Auburn
  ['0155722', [4, 2, [-215.73, -494.44, -215.19], [-215.65, -485.18, -215.17]]],
  ['0156570', [6, 1, [-215.61, -482.25, -215.11], [-216.21, -473.59, -215.17]]],
  ['0139651', [6, 4, [-215.6, -473.52, -215.16], [-215.72, -466.33, -215.1]]],
  ['0099209', [6, 0, [-216.2, -466.34, -215.1], [-216.21, -459.08, -215.1]]],
  ['0115643', [8, 0, [-215.62, -459.08, -214.98], [-215.54, -452.06, -215]]],
  ['0128248', [10, 8, [-215.87, -452.06, -214.93], [-215.87, -445.14, -214.92]]],
  ['0151155', [4, 0, [-215.87, -445.14, -214.92], [-215.81, -438.44, -214.78]]],
  ['0127865', [4, 0, [-215.81, -438.44, -214.78], [-215.81, -431.15, -214.63]]],
  ['0163253', [4, 2, [-215.41, -431.15, -214.91], [-215.33, -426.51, -214.93]]],
  ['0085682', [10, 0, [-215.28, -426.5, -214.97], [-215.45, -409.85, -214.93]]],
  // Salmon
  ['0061950', [4, 2, [-218.83, -575.88, -218.52], [-218.81, -563.33, -218.53]]],
  ['0143881', [15, 0, [-219.69, -562.95, -218.82], [-218.72, -557.43, -218.72]]],
  ['0011500', [10, 0, [-219.55, -557.44, -218.69], [-219.31, -539.03, -218.53]]],
  ['0156217', [8, 0, [-218.75, -539.03, -218.68], [-218.82, -532.94, -218.79]]],
  ['0044922', [7, 1, [-219.59, -531.42, -218.76], [-219.89, -509.1, -218.78]]],
  // Himmelmann
  [
    '0093489',
    [
      6,
      2,
      [-241.87, -581.25, -241.19],
      [-241.76, -574.8, -241.19],
      [-242.68, -574.83, -242.09],
      [-242.74, -569.72, -242.09],
    ],
  ],
  ['0121665', [9, 3, [-242.76, -569.72, -242.04], [-242.77, -563.53, -242.08]]],
  ['0160764', [4, 2, [-242.93, -563.44, -242.21], [-242.93, -557.2, -242.19]]],
  ['0098312', [4, 2, [-243.3, -551.48, -242.32], [-243.24, -544.78, -242.36]]],
  ['0132071', [4, 2, [-243.24, -544.78, -242.36], [-243.2, -539.1, -242.34]]],
  ['0105093', [4, 2, [-242.93, -539.1, -242.36], [-242.96, -532.97, -242.34]]],
  ['0045808', [4, 1, [-242.84, -532.97, -242.29], [-243.3, -508.33, -242.33]]],
])

// Keep the same wall numbers for street photographs, openings, physics
// and roof lookup. A changed tile must be remeasured before it is eligible.
export function pacificWalls(lot: Building): Building {
  const edge = edges.get(lot.id)
  if (!edge || lot.p.length !== edge[0]) return lot
  const [, start, ...vertices] = edge
  if (vertices.some(([x, z], i) => lot.p[start + i]?.[0] !== x || lot.p[start + i][1] !== z)) return lot
  const p = lot.p.slice()
  for (const [i, [, z, x]] of vertices.entries()) p[start + i] = [x, z]
  return { ...lot, p }
}
