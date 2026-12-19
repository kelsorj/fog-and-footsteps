import type { MeshLambertMaterial } from 'three'
import type { Building, Wall } from './geometry'
import { shell, volume, type Part } from './houseDetails'
import { artwork } from './waterfrontGeometry'

export type Site = {
  w: Wall
  lot: Building
  parts: Part[]
  near: boolean
  owned: MeshLambertMaterial[]
}

export function block(
  { w, parts }: Site,
  l: number,
  r: number,
  back: number,
  front: number,
  base: number,
  top: number,
  tint: number,
) {
  const q = volume(w, (l + r) / 2, (back + front) / 2, r - l, front - back, base, top)
  shell(w.b, parts, q.p, base, top, tint)
}

// Fixed lettering only. Keep the show board independent of today's program.
export function sign(
  s: Site,
  w: Wall,
  key: string,
  u: number,
  y: number,
  width: number,
  h: number,
  out: number,
  lines: string[],
  ink: string,
  bg: string,
) {
  if (!s.near || typeof document === 'undefined') return
  const vertical = lines.length > 4
  const W = vertical ? 192 : 1024,
    H = vertical ? 1536 : Math.round((1024 * h) / width)
  const id = artwork(w.b, 'theatre-' + s.lot.id + '-' + key, W, H, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    const step = H / lines.length
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold ' + Math.round(step * 0.88) + 'px Arial'
    for (const [i, line] of lines.entries()) g.fillText(line, W / 2, (i + 0.54) * step, W * 0.9)
  })
  s.owned.push(w.b.materials[id] as MeshLambertMaterial)
  w.face(id, 0xffffff, u - width / 2, y, width, h, out)
}
