import type { Building, Point } from './geometry'

// USGS ground returns continue east to x = -724 on Hyde south of
// Pacific. The building outlines include upper bays and awnings. Keep
// a shallow relief at pavement level so these don't block the walk.
// On Burgoyne the projecting corner ends above the driveway (0061466).
const fronts: Record<string, [vertices: number, firstX: number]> = {
  '0012625': [4, -709.82],
  '0014029': [33, -724.16],
  '0014474': [33, -697.49],
  '0018986': [29, -712.03],
  '0022333': [12, -723.76],
  '0025547': [25, -724.26],
  '0031288': [26, -711.88],
  '0045834': [13, -724.69],
  '0059742': [15, -724.06],
  '0061466': [19, -597.95],
}

export function hydePlan(lot: Building) {
  const match = fronts[lot.id]
  if (!match || lot.p.length !== match[0] || lot.p[0][0] !== match[1]) return
  // Monotone compression keeps the vertices in order and preserves the
  // original wall indices for facade registrations, shadows and collisions.
  const wall = lot.id === '0061466' ? -616.08 : -724.32
  const p: Point[] = lot.p.map(([x, z]) => [x < wall ? wall + (x - wall) * 0.12 : x, z])
  return { ...lot, p }
}
