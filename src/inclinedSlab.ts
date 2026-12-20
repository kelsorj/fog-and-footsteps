import { Quaternion, Vector3 } from 'three'
import type { Wall } from './geometry'
import type { Access } from './portalSteps'

const up = new Vector3(0, 1, 0), localZ = new Vector3(0, 0, 1)

// Set the two elevations at the walking surface. Both the visible slab and
// its collider must be centered half a thickness below that inclined plane.
export function inclinedSlab(w: Wall, color: number, a: number, c: number, h0: number, h1: number,
  v: number, depth: number, thickness: number, access?: Access) {
  const slope = Math.atan2(h1 - h0, c - a)
  const turn = new Quaternion().setFromAxisAngle(up, w.yaw)
    .multiply(new Quaternion().setFromAxisAngle(localZ, slope))
  const center = w.pt((a + c) / 2, (h0 + h1) / 2 - thickness / (2 * Math.cos(slope)), v)
  const span = Math.hypot(c - a, h1 - h0) + 0.015
  w.b.solid('box', color, ...center, span, thickness, depth, 0, 'matte', turn)
  if (access) access.colliders.push(access.walker.box(...center, span, thickness, depth, turn))
}
