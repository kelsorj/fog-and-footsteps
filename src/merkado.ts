import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

// 130 Townsend. Keep the existing rectified storefront on its original
// edge. The side street photographs show a single row of high openings.
const brick = 0x954c39, lip = 0x733528, frame = 0x452528
function opening(w: Wall, x: number, r: number, lower: number, spring: number, near: boolean) {
  const h = spring - lower
  w.face('flat', 0x201b20, x - r, lower, 2 * r, h, 0.069)
  const point = (j: number) => w.pt(x + r * Math.cos(j * Math.PI / 8),
    spring + 0.34 * Math.sin(j * Math.PI / 8), 0.068)
  for (let j = 0; j < 8; j++) w.b.triangle('flat', 0x201b20, w.pt(x, spring, 0.068), point(j), point(j + 1))
  if (!near) return
  for (const f of [-0.5, 0, 0.5]) w.face('flat', frame, x + f * r, lower, 0.046, h, 0.094)
  for (const f of [0.33, 0.66, 1]) w.face('flat', frame, x - r, lower + f * h, 2 * r, 0.064, 0.097)
  w.ledge(lip, x, lower, 2 * r + 0.16, 0.18, 0.21, 0.09)
}

export function merkado(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[],
  bind: (key: string, source: string) => boolean) {
  const p = lot.p
  if (lot.id !== '0003024' || p.length !== 4 || p[3][0] !== 1356.52 || p[3][1] !== 1541.19) return
  const parts: Part[] = []
  shell(b, parts, p, 5.9, 13.78, brick)
  const front = new Wall(b, ...p[2], ...p[3])
  const side = new Wall(b, ...p[3], ...p[0])
  for (const w of [front, side]) {
    w.face('flat', 0x844133, 0, 6, w.len, 8.87, 0.019)
    if (near) {
      for (let j = 0; j < 71; j++) {
        w.face('flat', 0x713a30, 0, 6.4 + 0.1 * j, w.len, 0.012, 0.029)
      }
    }
    w.ledge(lip, w.len / 2, 13.61, w.len, 0.26, 0.32, 0.08)
    w.ledge(brick, w.len / 2, 14.32, w.len, 1.22, 0.33, -0.1)
    w.ledge(lip, w.len / 2, 14.97, w.len, 0.12, 0.48)
  }
  const key = '0003024-2'
  if (near && bind(key, '773820305152730')) {
    // The first 51 pixels belong to the adjacent gray building. The
    // source ends after the third arch, before the narrow corner window.
    // Match the doorway centre at pixel 349 to the physical canopy.
    front.face(key, 0xffffff, 0, 6.29, 19.92, 7.32, 0.062, [51 / 560, 0, 554 / 560, 0.938], 0.88)
    // Continue the same brick tone into the missing bay with two
    // mirrored samples from the unbroken wall next to the entrance.
    const mid = (19.92 + front.len) / 2
    for (const [start, left, right] of [[19.92, 212, 266], [mid, 266, 212]]) {
      front.face(key, 0xffffff, start, 6.29, mid - 19.92, 7.32, 0.042, [left / 560, 0.09, right / 560, 0.938], 0.88)
    }
    opening(front, 22.1, 0.83, 8.32, 11.18, true)
  } else {
    for (const [x, r, lo] of [[4.1, 2.08, 7.22], [11.8, 1.96, 6.46], [17.8, 1.4, 7.2], [22.1, 0.83, 8.32]])
      opening(front, x, r, lo, 11.18, near)
  }
  for (let j = 0; j < 9; j++) opening(side, 2.15 + j * 4.2, 0.74, 8.67, 11.13, near)
  front.ledge(brick, 11.8, 14.86, 10.8, 2.13, 0.43)
  front.ledge(lip, 11.8, 15.96, 11.04, 0.16, 0.54)
  front.ledge(frame, 11.8, 10.22, 4.18, 0.13, 1.3, 0.59)
  front.ledge(lip, front.len - 0.56, 12.38, 0.24, 2.32, 0.88, 0.61)
  if (near && typeof document !== 'undefined') {
    const name = lettering(b, 'merkado', 'M E R K A D O', '#f18963', '#615757')
    owned.push(b.materials[name] as MeshLambertMaterial)
    front.ledge(0x8994a0, 11.8, 14.82, 9.78, 1.55, 0.08, 0.24)
    front.face(name, 0xffffff, 7.12, 14.19, 9.36, 1.26, 0.29)
    const blade = front.len - 0.56
    b.quad(name, 0xffffff, front.pt(blade + 0.13, 13.42, 0.34),
      front.pt(blade + 0.13, 11.34, 0.34), front.pt(blade + 0.13, 11.34, 0.96),
      front.pt(blade + 0.13, 13.42, 0.96))
    b.quad(name, 0xffffff, front.pt(blade - 0.13, 13.42, 0.96),
      front.pt(blade - 0.13, 11.34, 0.96), front.pt(blade - 0.13, 11.34, 0.34),
      front.pt(blade - 0.13, 13.42, 0.34), [0, 0, 1, 1])
  }

  // The laser returns show three repeating roof ridges, roughly 8 m
  // apart. The high edges drop about 30 cm toward the rear wall.
  const rear = new Wall(b, ...p[1], ...p[0])
  for (let j = 0; j < 3; j++) {
    const l = j / 3, r = (j + 1) / 3, ridge = l + 0.115
    const a = (t: number, y: number) => front.pt(t * front.len, y, -0.08)
    const z = (t: number, y: number) => rear.pt(t * rear.len, y - 0.3, 0.08)
    b.quad('flat', 0x88857c, a(l, 14.16), a(ridge, 15.08), z(ridge, 15.08), z(l, 14.16))
    b.quad('flat', 0xb8b2a8, a(ridge, 15.08), a(r, 14.16), z(r, 14.16), z(ridge, 15.08))
    b.triangle('flat', brick, z(l, 14.16), z(ridge, 15.08), z(r, 14.16))
    const ring = [a(l, 14.16), z(l, 14.16), z(r, 14.16), a(r, 14.16)].map(([x,,z]): [number, number] => [x, z])
    parts.push({p: ring, base: 13.78, top: 15.08})
  }
  return recordProfile(lot, parts)
}
