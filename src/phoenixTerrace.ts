// Pacific at Phoenix Terrace. The city curb returns stop at the entrance.
// The terrace is a pedestrian court. Keep its navigation path intact.
import * as R from '@dimforge/rapier3d-compat'
import type { Batch, Point } from './geometry'
import type { Walker } from './physics'

// The old building outlines caused the planting filter to discard
// trees along Pacific on both sides of Jones. Append them after the other
// trees so their seeded appearance elsewhere on the block stays stable.
export function phoenixTrees(trees: Point[], survey: Point[]) {
  const planted = trees.map(([x, z]): Point =>
    x === -380.8 && z === -495.6 ? [x, -496.06] : [x, z])
  for (const [x, z] of survey) {
    const terrace = x === -371.9 && (z === -486.1 || z === -489.5)
    const curb = (x === -473.2 && z === -496.6) || (x === -365.4 && z === -495.8) || (x === -337.7 && z === -495.9) ||
      (x === -310.7 && z === -495.5) || (x === -317.3 && z === -495.3) ||
      (x === -322.4 && z === -495.3) || (x === -328.1 && z === -495.8)
    if ((terrace || curb) && !planted.some(([u, v]) => u === x && Math.abs(v - z) < 1))
      planted.push([x, terrace ? z : -496.06])
  }
  return planted
}

export function phoenixPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.fillStyle = '#b5ab9a'
  g.fillRect(-376.18, -496.43, 4.57, 2.3)
  g.fillRect(-375.28, -494.14, 5.34, 11.86)
  g.fillRect(-374.8, -482.28, 4.6, 14.8)
  g.restore()
}

// Three nosings are visible beside the yellow house. Survey returns
// across the bottom metre rise faster on the downhill (east) side.
// Fit the top to the local game terrain, then meet the sloping court.
export function phoenixSteps(b: Batch, walker?: Walker) {
  const l = -375.24, r = -369.98
  const start = -493.96, end = -492.76, landing = -490.4
  const foot = (x: number) => b.at(x, start) + 0.012
  const top = b.at(l, end) + 0.155
  const y = (x: number, i: number) => foot(x) + (top - foot(x)) * i / 3
  for (let i = 0; i < 3; i++) {
    const z = start + 0.4 * i
    const a = y(l, i + 1), c = y(r, i + 1)
    b.quad('flat', 0x867b6e, [l, y(l, i), z], [l, a, z], [r, c, z], [r, y(r, i), z])
    b.quad('flat', 0xbdb4a4, [l, a, z], [l, a, z + 0.4], [r, c, z + 0.4], [r, c, z])
  }
  const west = b.at(l, landing) + 0.014, east = b.at(r, landing) + 0.014
  b.quad('flat', 0xb5ab9a, [l, top, end], [l, west, landing], [r, east, landing], [r, top, end])
  if (!walker) return []
  // The collision ramp is flush with the two approaches.
  const points = [l, foot(l), start, r, foot(r), start, l, top, end, r, top, end, l, west, landing, r, east, landing]
  const faces = [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5]
  return [walker.world.createCollider(R.ColliderDesc.trimesh(
    new Float32Array(points), new Uint32Array(faces), R.TriMeshFlags.FIX_INTERNAL_EDGES,
  ))]
}
