import { Wall } from './geometry'
import { point } from './houseDetails'
import type { Access } from './portalSteps'
import { stoop } from './surveyDetails'

// Flights seen in the November 2016 Sylvan and Eucalyptus sequences. The landing is
// behind the street face, reached along the side of the house. The
// concealed part of each entry is estimated from the width of the alley.
const flights = new Map<string, [edge: number, length: number, plaster: number, right?: boolean]>([
  // Sylvan Drive
  ['0063019', [5, 6.79, 0xe6d5bf, true]],
  ['0069518', [3, 17.2, 0xe9e6dc]],
  ['0068393', [1, 17.05, 0xa6afbc]],
  ['0063656', [1, 17.08, 0xd6c9b2]],
  ['0062298', [1, 17.42, 0xe7cc89]],
  ['0064750', [1, 17.43, 0xd4c6af]],
  ['0084830', [0, 13.49, 0xbac4ba]],
  ['0084569', [0, 13.50, 0xece6d8]],
  ['0084239', [0, 13.83, 0xe7b9bc]],
  // Eucalyptus Drive. The fourth field places the stairs to the right
  // of the facade when viewed from the street.
  ['0095772', [3, 15.18, 0xd5bfa7, true]],
  ['0090762', [3, 15.33, 0xc7b299, true]],
  ['0089034', [3, 15.33, 0xc3c5c6, true]],
  ['0093644', [1, 14.13, 0xbdbfc4, true]],
  ['0093322', [3, 15.24, 0xdce5c9, true]],
  ['0074524', [3, 15.97, 0xf2e1be]],
  ['0092045', [3, 15.17, 0xe4d2c0]],
  ['0094952', [3, 15.12, 0xe2d7c0]],
  ['0099665', [3, 15.2, 0xf4f3ed]],
])

export function hasSideSteps(id: string) {
  return flights.has(id)
}

export function sideSteps(w: Wall, id: string, edge: number, base: number, top: number, access: Access) {
  const flight = flights.get(id)
  if (!flight || edge !== flight[0] || Math.abs(w.len - flight[1]) > 0.18) return false
  const reverse = flight[3]
  const u = reverse ? 5.2 : w.len - 5.2
  const width = 1.13
  const wall = new Wall(w.b, ...point(w, u, reverse ? 0 : width), ...point(w, u, reverse ? width : 0))
  const y = Math.min(top - 2.29, w.b.at(...point(w, u, 0)) + 2.58)
  const door = reverse ? u - 1.05 : u + 0.05
  w.face('flat', flight[2], 0, base, w.len, top - base)
  w.ledge(0x796f65, w.len / 2, top, w.len, 0.14, 0.25)
  w.face('flat', 0xf2eadf, door - 0.04, y, 1.08, 2.16, 0.018)
  w.face('flat', 0x574539, door, y, 1, 2.1, 0.03)
  w.face('flat', 0x374850, door + 0.14, y + 1.07, 0.72, 0.78, 0.05)
  w.ledge(0xc5a55e, door + 0.85, y + 0.91, 0.06, 0.08, 0.1, 0.09)
  for (let a = 1.1; a < w.len - 1.4; a += 4.4) {
    if (Math.abs(a - door - 0.5) < 1.42) continue
    w.face('flat', 0xf6efe3, a - 0.65, top - 1.82, 1.3, 1.02, 0.035)
    for (const dx of [-0.59, 0.03]) w.face('flat', 0x465765, a + dx, top - 1.76, 0.56, 0.9, 0.05)
  }
  stoop(wall, width / 2, width, y, 4.1, true, access, 0xa69785)
  const rail = reverse ? width : 0
  const foot = w.b.at(...point(wall, rail, 5.2))
  wall.b.rod(0x463f36, wall.pt(rail, y + 0.9, 0), wall.pt(rail, y + 0.9, 1.1), 0.052)
  wall.b.rod(0x463f36, wall.pt(rail, y + 0.9, 1.1), wall.pt(rail, foot + 0.9, 5.2), 0.052)
  for (const t of [0, 0.25, 0.5, 0.75, 1])
    wall.b.post(0x463f36, ...wall.pt(rail, y + (foot - y) * t - 0.04, 1.1 + 4.1 * t), 0.95, 0.052)
  return true
}
