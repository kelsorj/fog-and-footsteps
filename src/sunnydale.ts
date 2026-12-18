import { Batch, Wall, white, type Building, type Point } from './geometry'
import { lettering, top } from './waterfrontGeometry'
import { urbanTrees } from './trees'

export type Sunnydale = Record<'hub' | 'amani' | 'nia' | 'malosi' | 'luca' | 'cielo', Point[]>
const angle = 0.499
function corner(u: number, v: number): Point {
  return [-1992 + u * Math.cos(angle) - v * Math.sin(angle), 8685 + u * Math.sin(angle) + v * Math.cos(angle)]
}

// Local axes follow Sunnydale Avenue and Hahn. Keep the site grading
// distinguishable from the completed buildings and the older rows uphill.
export function sunnydaleGround(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-1992, 8685)
  g.rotate(angle)
  g.fillStyle = '#b69471'
  g.fillRect(-252, -69, 134, 60)
  g.fillRect(-180, 11, 57, 207)
  g.fillRect(-199, 242, 139, 52)
  g.fillStyle = '#97896c'
  g.fillRect(-180, 90, 50, 59)
  g.fillStyle = '#bdb8ad'
  g.fillRect(-120, 9, 110, 71)
  g.fillRect(-114, -68, 108, 61)
  g.fillRect(-120, 96, 72, 127)
  g.fillStyle = '#85945e'
  g.fillRect(-42, 29, 11, 51)
  g.fillRect(-96, 28, 12, 52)
  g.fillRect(-98, 129, 23, 64)
  g.fillRect(-66, 126, 12, 22)
  g.fillRect(-24, -67, 15, 60)
  g.fillStyle = '#ccc2ab'
  g.fillRect(-117, 55, 106, 3)
  g.fillRect(-104, 145, 46, 3)
  g.fillRect(-16, -48, 4, 30)
  g.restore()
}

const walls = [0xe3dfd6, 0xe6c285, 0xa35b39, 0xb7c6bd, 0x5e787f]
const dark = 0x35444c

export function sunnydale(b: Batch, lots: Building[], plan: Sunnydale) {
  const title = lettering(b, 'sunnydale-hub', 'THE HUB', '#fffbdf', '#354b51')
  for (const [id, p] of Object.entries(plan)) {
    const hub = id === 'hub'
    const active = id === 'cielo' || id === 'luca'
    const floors = hub ? 2 : id === 'malosi' ? 4 : 5
    const heights = p.map(([x, z]) => b.at(x, z))
    const base = Math.min(...heights) - 1.2
    const pitch = hub ? 4.1 : 3.12
    const y = Math.max(...heights) + 0.65
    const cap = y + pitch * floors
    const accent = id === 'amani' ? 2 : id === 'nia' ? 4 : id === 'malosi' ? 1 : 3
    lots.push({ id: 'central-sunnydale-' + id, p, base, top: cap + 0.55 })
    top(b, p, cap, active ? 0xb6a48c : 0xb4b0a7)
    for (const [i, a] of p.entries()) {
      const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
      const n = Math.max(1, Math.round(w.len / (hub ? 2.35 : 3.6)))
      const step = w.len / n
      w.face('flat', active ? 0x948676 : 0x9a9487, 0, base, w.len, y - base)
      w.ledge(dark, w.len / 2, cap + 0.14, w.len, 0.35, 0.26)
      for (let j = 0; j < n; j++) {
        const u = j * step
        const shade = Math.floor(j / 3 + i) % 3 === 0 ? walls[accent] : walls[0]
        for (let level = 0; level < floors; level++) {
          const bottom = y + pitch * level
          if (active) {
            // Rough framing, dark openings and temporary edge protection.
            w.face('flat', 0x5d5449, u, bottom, step, pitch)
            w.face('flat', 0xc29a72, u, bottom, 0.48, pitch, 0.09)
            w.face('flat', 0xd7c8ae, u, bottom, step, 0.52, 0.11)
            w.face('flat', 0xe68d43, u, bottom + 1.09, step, 0.08, 0.12)
          } else if (hub || level === 0) {
            const sill = level === 0 ? b.at(...wPoint(w, u + step / 2)) + 0.3 : bottom
            const glazed = level === 0 || j % 5 > 1
            w.face('flat', glazed ? 0x476676 : 0xb57947, u, sill, step, bottom + pitch - sill, 0.08)
            w.face('flat', dark, u, sill, 0.14, bottom + pitch - sill, 0.11)
            if (glazed) w.face('flat', 0x799098, u + 0.15, bottom + pitch - 0.87, step - 0.19, 0.66, 0.1)
          } else {
            const width = step * 0.6
            w.face('flat', shade, u, bottom, step, pitch)
            w.face('flat', 0x334854, u + step * 0.2, bottom + 0.56, width, 1.97, 0.08)
            w.face('flat', 0x6c8992, u + step * 0.22, bottom + 1.05, width * 0.56, 1.39, 0.09)
            w.face('flat', white, u + step * 0.17, bottom + 0.49, width + step * 0.06, 0.1, 0.13)
          }
        }
      }
      if (active) continue
      w.ledge(hub ? 0xc88542 : dark, w.len / 2, y + pitch, w.len, 0.26, hub ? 1.8 : 0.75, 0.26)
      if (hub && i === 1) w.face(title, white, 12, y + pitch + 0.3, 15, 2.23, 0.19)
    }
  }
  urbanTrees(
    b,
    [
      [-37, 41],
      [-37, 67],
      [-90, 41],
      [-90, 69],
      [-89, 134],
      [-86, 164],
      [-86, 185],
      [-120, 115],
      [-120, 140],
      [-120, 165],
      [-120, 190],
      [-120, 210],
      [-8, 35],
      [-8, 60],
    ].map(([u, v]) => corner(u, v)),
    1.2,
  )
}
function wPoint(w: Wall, u: number): Point {
  const [x, , z] = w.pt(u, 0)
  return [x, z]
}
