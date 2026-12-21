import { Wall } from './geometry'
import { point, railing, windowPane } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'

// The apartment buildings flanking 43rd have mirrored stairs. Both use
// the walk behind the short flight to reach the foot of the long one.
export function vicenteGalleries(porch: Wall, first: number, west: boolean, near: boolean, access?: Access) {
  const b = porch.b, tread = 0x9f5249, limestone = 0xe2dfcc
  const at = (u: number) => west ? porch.len - u : u
  const stair = new Wall(b, ...point(porch, at(4.36), west ? 2.86 : 1.54),
    ...point(porch, at(4.36), west ? 1.54 : 2.86))
  for (const [y, run] of [[first, 1.56], [first + 2.74, 3.31]]) {
    const low = y === first
    const deck = (u: number, d: number, width: number, depth: number) => {
      porch.ledge(limestone, u, y - 0.11, width, 0.17, depth, d)
      porch.ledge(tread, u, y - 0.019, width, 0.047, depth, d)
      if (access) access.colliders.push(access.walker.box(...porch.pt(u, y - 0.1, d), width, 0.2, depth, porch.yaw))
    }
    deck(2.87, 0.77, 5.75, 1.54)
    deck(at(5.05), 2.2, 1.39, 1.32)
    if (low) deck(at(0.53), 2.2, 1.06, 1.32)
    portalSteps(stair, y, run, near, access, [0, stair.len], tread, low ? undefined : first, true)
    if (near) {
      railing(porch, at(5.05), y, 1.39, 2.83)
      railing(porch, at(low ? 0.53 : 2.16), y, low ? 1.06 : 4.32, low ? 2.83 : 1.5)
      for (const u of [0.68, 5.16]) porch.face('flat', 0x665849, u - 0.47, y, 0.94, 2.14, 0.057)
      windowPane(porch, 2.88, y + 0.41, 2.71, 1.66, 3, 0.06)
    }
  }
  if (!near) return
  for (const u of [4.43, 5.56]) b.post(limestone, ...porch.pt(at(u), first - 1.66, 2.74), 6.99, 0.073)
  for (const u of [0.11, 0.98]) b.post(limestone, ...porch.pt(at(u), first - 1.56, 2.74), 1.53, 0.072)
}
