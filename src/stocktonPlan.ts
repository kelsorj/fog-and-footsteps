import type { Building, Point } from './geometry'

// East side between Jackson and Washington. The source ring follows
// projecting window bays and awnings down to the ground. USGS ground
// returns reach x=155 along the walk. The wall returns cluster near
// x=155.4. Keep the rear notches and party lines, clear the sidewalk.
// Match the source ring before substituting just its street frontage.
const fronts: Record<string, [count: number, firstX: number, start: number, end: number]> = {
  '0061441': [13, 177.61, 9, 12],
  '0049806': [11, 177.53, 6, 10],
  '0009171': [4, 187.64, 2, 3],
  '0009965': [10, 168.4, 8, 9],
  '0004050': [16, 173.3, 1, 12],
}

export function stocktonPlan(lot: Building) {
  const match = fronts[lot.id]
  if (!match) return
  const [count, firstX, a, b] = match, p = lot.p
  if (p.length !== count || p[0][0] !== firstX || p[a][0] > 155.1 || p[b][0] > 155.1) return
  // Keep wall indices and individual bays so the registered photographs
  // and shop names stay attached to the same segments. Reduce the roof
  // projections to shallow wall reveals at the surveyed shop line.
  const ring: Point[] = p.map(([x, z], i) =>
    i >= a && i <= b ? [155.4 + (x - 155.4) * 0.1, z] : [x, z],
  )
  return { ...lot, p: ring }
}
