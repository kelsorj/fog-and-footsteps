import type { Point } from './geometry'

// Survey positions stay intact in the source tiles. tools/planting.py checks
// against the whole city and assigns each move to its destination tile.
export type Planting = {
  remove: Record<string, Point[]>
  add: Record<string, Point[]>
  park: Point[]
  young?: Record<string, [number, number, number][]>
}

export function streetTrees(plan: Planting, key: string, survey: Point[]) {
  const seen = new Set(plan.remove[key]?.map(String))
  const trees = survey.filter((point) => {
    const id = String(point)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
  return trees.concat(plan.add[key] ?? [])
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
    if (Number.isInteger(months) && months >= 0 && months < 60)
      limits.set(x + ',' + z, 0.42 + 0.005 * months)
  }
  return limits
}
