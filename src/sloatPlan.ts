import type { Building, Point } from './geometry'
import plan from './sloatCourt.json'

// The three source IDs survive for bookmarks and photo records. The 2023
// point cloud shows three deeper wings with courts between them. Dimensions
// in the JSON are meters along Sloat and toward the zoo, respectively.
const c = Math.cos(plan.rotation)
const s = Math.sin(plan.rotation)
function point([u, v]: number[]): Point {
  return [plan.origin[0] + c * u - s * v, plan.origin[1] + s * u + c * v]
}
export const sloatWings = new Map<string, Building[]>()
for (const wing of plan.wings) {
  const links = plan.links.filter((part) => part.id === wing.id)
  sloatWings.set(
    wing.id,
    [wing, ...links].map(({ p, top }) => ({
      id: wing.id,
      base: wing.base,
      top,
      p: p.map(point),
    })),
  )
}
