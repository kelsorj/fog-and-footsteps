import { Quaternion, Vector3 } from 'three'
import type { Walker } from './physics'
import type { Wall } from './geometry'
import { point } from './houseDetails'

export type Access = { walker: Walker; colliders: ReturnType<Walker['box']>[] }

export function portalSteps(
  at: Wall,
  floor: number,
  run: number,
  near: boolean,
  access?: Access,
  rails = [0, at.len],
  color = 0xb5a692,
  lowerLanding?: number,
  openTreads = false,
) {
  // Use a continuous walking surface under the treads. A wall collider
  // lacks a top face and would leave the player between successive risers.
  const half = at.len / 2
  const foot = lowerLanding ?? Math.min(...[-half, half].map((dx) => at.b.at(...point(at, half + dx, run)))) - 0.08
  const count = Math.ceil((floor - foot) / 0.178)
  for (let j = 0; j < count; j++) {
    const depth = run / count,
      z = (j + 0.5) * depth
    const top = floor - ((floor - foot) * j) / count
    if (openTreads) at.ledge(color, half, top - 0.049, half * 2, 0.098, depth, z)
    else at.ledge(color, half, (top + foot - 0.25) / 2, half * 2, top - foot + 0.25, depth, z)
    if (near) at.ledge(0xe8d9c5, half, top, half * 2, 0.024, 0.065, z + depth / 2)
  }
  if (access) {
    const rise = floor - foot
    const rot = new Quaternion()
      .setFromAxisAngle(new Vector3(0, 1, 0), at.yaw)
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.atan2(rise, run)))
    const offset = new Vector3(0, -0.1, 0).applyQuaternion(rot)
    const [x, y, z] = at.pt(half, (floor + foot) / 2 + rise / count / 2, run / 2)
    access.colliders.push(
      access.walker.box(x + offset.x, y + offset.y, z + offset.z, 2 * half, 0.2, Math.hypot(rise, run), rot),
    )
  }
  for (const x of rails) {
    if (openTreads) at.b.rod(color, at.pt(x, floor - 0.06, 0), at.pt(x, foot + 0.04, run), 0.148)
    at.b.rod(0x463f38, at.pt(x, floor + 0.93, 0), at.pt(x, foot + 1.08, run), 0.055)
    for (let j = 0; j <= 4; j++)
      at.b.post(0x463f38, ...at.pt(x, floor - ((floor - foot) * j) / 4, (run * j) / 4), 1.01, 0.047)
  }
}
