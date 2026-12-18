import type { Point } from './geometry'

// Survey positions stay intact in the source tiles. tools/planting.py checks
// against the whole city and assigns each move to its destination tile.
export type Planting = {
  remove: Record<string, Point[]>
  add: Record<string, Point[]>
  park: Point[]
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
