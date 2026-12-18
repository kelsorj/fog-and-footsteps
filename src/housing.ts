import { Batch, Wall, type Building, type Point } from './geometry'
import { top } from './waterfrontGeometry'
import { urbanTrees } from './trees'

export type Housing = Record<'eve0' | 'eve1' | 'north0' | 'south0', Point[]>

// The outer walls follow the mapped building rings. Step the two Potrero
// wings down the hill separately, with a shared garden open between them.
export function housingGround(g: CanvasRenderingContext2D, x: number, z: number) {
  if (z === 4500 && (x === 0 || x === 250)) {
    g.save()
    g.translate(361, 4588)
    g.rotate(0.079)
    g.fillStyle = '#b39674'
    g.fillRect(-118, -54, 61, 108)
    g.fillStyle = '#c7c0af'
    g.fillRect(-39, -56, 76, 113)
    g.fillStyle = '#788f55'
    g.fillRect(-16, -31, 32, 62)
    g.fillStyle = '#dbccad'
    g.fillRect(-38, -2, 75, 4)
    g.fillRect(-2, -31, 4, 62)
    g.restore()
  }
  if ((x === 1500 || x === 1750) && z === 6500) {
    g.save()
    g.translate(1660, 6640)
    g.rotate(0.166)
    g.fillStyle = '#ac966f'
    g.fillRect(-52, -97, 41, 78)
    g.fillRect(-52, 12, 40, 61)
    g.fillStyle = '#879164'
    g.fillRect(7, -64, 61, 121)
    g.fillStyle = '#c8bfa9'
    g.fillRect(8, -31, 69, 6)
    g.fillRect(8, 6, 53, 4)
    g.restore()
  }
}

export function housing(b: Batch, lots: Building[], plan: Housing) {
  for (const [id, p] of Object.entries(plan)) {
    const eve = id.startsWith('eve')
    const floors = id === 'south0' ? 6 : 5
    const levels = p.map(([x, z]) => b.at(x, z))
    const base = Math.min(...levels) - 0.8
    const pitch = 3.15
    const cap = Math.max(...levels) + pitch * floors
    const accent = eve ? 0x9c523f : 0x476574
    const trim = 0xe6e0ce
    const dark = 0x3d4b50
    lots.push({ id: 'central-housing-' + id, p, base, top: cap + 0.38 })
    top(b, p, cap, 0xb9b5a9)
    for (let i = 0; i < p.length; i++) {
      const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
      const count = Math.max(1, Math.round(wall.len / 3.3))
      const span = wall.len / count
      wall.face('flat', 0x938676, 0, base, wall.len, cap - base)
      wall.ledge(trim, wall.len / 2, cap + 0.15, wall.len, 0.39, 0.24)
      for (let j = 0; j < count; j++) {
        const u = j * span
        const [x, , z] = wall.pt(u + span / 2, 0)
        const ground = b.at(x, z)
        const finish = Math.floor((j + i) / 3) % 3 === 0 ? accent : trim
        // Terminate the cladding at the slope. Exposed floors downhill
        // are a darker plinth with recessed garage and lobby bays.
        for (let k = 1; k <= floors + 4; k++) {
          const y = cap - k * pitch
          if (y + pitch < ground - 0.4) break
          const entry = y < ground + 1.35
          wall.face('flat', entry ? dark : k > floors ? 0x8b8173 : finish, u, y, span, pitch, 0.05)
          if (span < 1.5) continue
          const w = entry ? span * 0.8 : span * 0.57
          wall.ledge(0x324852, u + span / 2, y + 1.49, w + 0.18, entry ? 2.78 : 2.08, 0.15, 0.095)
          wall.ledge(entry ? 0x58737a : 0x74909c, u + span / 2, y + 1.49, w, entry ? 2.58 : 1.91, 0.08, 0.158)
          wall.ledge(dark, u + span * 0.55, y + 1.49, 0.07, 2, 0.08, 0.21)
          if (!entry && j % 4 === 2 && k <= floors) {
            wall.ledge(trim, u + span / 2, y + 0.24, span * 0.85, 0.16, 0.97, 0.44)
            wall.ledge(dark, u + span / 2, y + 1.21, span * 0.85, 0.08, 0.09, 0.91)
            for (let r = -2; r <= 2; r++)
              wall.ledge(dark, u + span * (0.5 + r * 0.2), y + 0.76, 0.06, 0.93, 0.06, 0.91)
          }
        }
      }
    }
  }
  urbanTrees(
    b,
    [
      [350, 4565],
      [352, 4578],
      [371, 4569],
      [350, 4604],
      [370, 4600],
      [369, 4613],
      [1682, 6589],
      [1696, 6593],
      [1710, 6595],
      [1685, 6648],
      [1704, 6646],
      [1723, 6645],
    ],
    1.17,
  )
}
