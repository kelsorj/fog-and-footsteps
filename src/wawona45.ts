import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { ivory, palm, panel, point, ridge, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, sign } from './surveyDetails'
import { entry, shopWindow } from './judahShops'
import { recordProfile } from './surveyLevels'

export const wawona45Site = (id: string) => id === '0002560' || id === '0026718'

// The six inventory points here occur in close pairs. The storefront views
// show spiky plants in tubs, with open pavement on either side of the doors.
export function sloatCafeTrees(points: Point[]) {
  return points.filter(([x, z]) => !(x >= -9147.8 && x <= -9138 && z >= 4878 && z <= 4880.2))
}

const slate = 0x4c4541, olive = 0x939882, green = 0x255244
const eave = 20.14, crown = 24.21

function dormer(w: Wall, u: number, parts: Part[], near: boolean) {
  const face = panel(w, u - 0.87, u + 0.87, -0.15)
  block(w, parts, u, 1.74, -0.15, 1.86, eave + 0.15, eave + 1.84, 0x524c40)
  ridge(face, 0, face.len, eave + 1.84, eave + 2.79, 1.99, slate, 0xb8ae8d, false)
  if (near) {
    windowPane(face, 0.87, eave + 0.31, 1.34, 1.48, 2, 0.051, green)
    face.ledge(green, 0.87, eave + 1.19, 1.39, 0.065, 0.06, 0.135)
    face.ledge(green, 0.87, eave + 2.21, 0.084, 0.76, 0.055, 0.033)
  }
}

function culturalCenter(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  const w = new Wall(b, ...p[2], ...p[3]), north = new Wall(b, ...p[1], ...p[2]), south = new Wall(b, ...p[3], ...p[4])
  const base = lot.base - 0.88, belt = 16.63, stone = 0x756752
  // Two covered banks of doors on 45th with masonry piers between the leaves.
  const banks = [0.27, w.len - 7.47]
  const ring = p.slice(0, 3)
  for (const a of banks) {
    for (let j = 0; j < 3; j++) {
      const x = a + j * 2.42
      ring.push(point(w, x, 0), point(w, x, -1.26), point(w, x + 2.08, -1.26), point(w, x + 2.08, 0))
    }
  }
  ring.push(...p.slice(3))
  shell(b, parts, ring, base, belt, stone)
  shell(b, parts, p, belt, eave, olive)
  roof(b, p, belt, 0x514839)

  // A steep continuous mansard wraps the L-shaped hall, including the
  // short return behind the shops. The small service jog is below the eave.
  const at = (u: number, v: number) => point(w, u, -v)
  const top = [at(2.12, 2.08), at(37.36, 2.08), at(37.36, 33.97), at(30.69, 33.97),
    at(30.69, 23.12), at(2.12, 23.12)]
  const foot = [at(-0.3, -0.34), at(39.78, -0.34), at(39.78, 36.39), at(28.27, 36.39),
    at(28.27, 25.54), at(-0.3, 25.54)]
  roof(b, top, crown, slate)
  parts.push({ p: top, base: eave, top: crown })
  for (let i = 0; i < foot.length; i++) {
    const j = (i + 1) % foot.length
    const [ax, az] = foot[i], [cx, cz] = foot[j], [dx, dz] = top[j], [fx, fz] = top[i]
    b.quad('flat', slate, [ax, eave, az], [cx, eave, cz], [dx, crown, dz], [fx, crown, fz])
    b.rod(0x393b36, [ax, eave, az], [cx, eave, cz], 0.16)
  }
  block(w, parts, 19.81, 30.8, -10.35, 4.18, crown, 25.07, 0x6d6763)
  for (const [x, z] of [[3.07, 23.72], [36.09, 3.84], [36.18, 34.58]])
    block(w, parts, x, 2.19, -z + 1.08, 2.16, eave, 26.84, olive)
  for (const x of [4.2, 10.39, 16.6, 22.83, 29.09, 35.29]) dormer(w, x, parts, near)
  for (const x of [4.7, 12.61, 20.54]) dormer(north, x, parts, near)
  for (const x of [5.91, 13.5, 21.1, 28.72]) dormer(south, x, parts, near)
  if (!near) return
  for (const f of [north, w, south]) {
    f.ledge(0x4c473d, f.len / 2, belt - 0.06, f.len, 0.12, 0.12, 0.045)
    for (const x of [0.29, f.len - 0.29])
      f.ledge(0x403b34, x, belt + 1.72, 0.1, 3.47, 0.18, 0.08)
  }
  for (let i = 0; i < ring.length; i++) {
    const side = new Wall(b, ...ring[i], ...ring[(i + 1) % ring.length])
    // Thin courses, with joints that stagger across the piers as well as the wall.
    for (let j = 0; j < 15; j++) {
      const y = belt - j * 0.286
      side.ledge(0x534e43, side.len / 2, y, side.len, 0.018, 0.021, 0.011)
      for (let x = 0.32 + (j % 3) * 0.29; x < side.len; x += 1.06)
        side.ledge(0x5e5145, x, y - 0.143, 0.018, 0.286, 0.021, 0.013)
    }
  }
  for (const a of banks) {
    for (let j = 0; j < 3; j++) {
      const f = panel(w, a + j * 2.42, a + j * 2.42 + 2.08, -1.26)
      for (const u of [0.55, 1.53]) entry(f, u, 0.97, 2.65, 0x403e33)
      f.face('flat', 0x22313a, 0.08, 15.95, 1.92, 0.51, 0.036)
    }
    const x = a + 3.46
    w.ledge(green, x, belt + 0.1, 7.37, 0.33, 1.25, 0.6)
    w.ledge(0x283228, x, 19.07, 5.58, 0.55, 0.076, 0.058)
    for (const d of [-1, 1]) for (let j = 0; j < 6; j++) {
      w.ledge(0x283228, x + d * (2.85 + j * 0.116), 19.04 - j * 0.084, 0.125, 0.54, 0.075, 0.059)
    }
    sign(w, owned, 'IRISH CULTURAL CENTER', '#fcf5df', x, 18.83, 5.46, 0.48, 0.116)
    for (const [dx, dy, c] of [[0, 0.49, 0x972f21], [-0.84, 0, 0x34467d], [0.84, 0, green], [0, -0.48, 0x38485d]]) {
      w.ledge(ivory, x + dx, 17.95 + dy, 0.47, 0.45, 0.063, 0.05)
      w.ledge(c, x + dx, 17.95 + dy, 0.38, 0.38, 0.052, 0.102)
    }
  }
}

function shops(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p, base = lot.base - 1
  const w = new Wall(b, ...p[7], ...p[8]), side = new Wall(b, ...p[6], ...p[7])
  const gold = 0xc2924b, sky = 0x8daec1, butter = 0xd9b674, rust = 0xa84030
  // The high white sign wall belongs to the pizza shop. Its low window
  // counter follows the clipped end, avoiding a square projection into Sloat.
  const joint = point(w, 20.34, -0.71)
  const back = point(w, 19.89, -8.94)
  const counterEnd = point(w, 20.38, 0.08)
  const cafe = [p[7], p[8], p[4], p[5], p[6]]
  const pizza = [p[8], joint, back, p[2], p[3], p[4]]
  const counter = [joint, counterEnd, p[11], p[0], p[1], back]
  const end = new Wall(b, ...p[8], ...joint)
  shell(b, parts, cafe, base, 16.23, 0xceae8d)
  shell(b, parts, cafe, 16.23, 18.33, sky, 0x7b7468)
  shell(b, parts, pizza, base, 19.72, 0xeae2d9)
  shell(b, parts, pizza, 19.72, 19.85, rust)
  shell(b, parts, counter, base, 16.86, 0x9f4a35)
  for (const f of [w, side]) {
    f.ledge(gold, f.len / 2, 16.21, f.len + 0.08, 0.21, 0.31, 0.12)
    f.ledge(0x775435, f.len / 2, 18.32, f.len + 0.11, 0.11, 0.38, 0.17)
  }
  for (let j = 1; j < 4; j++) {
    const f = new Wall(b, ...counter[j], ...counter[j + 1])
    f.ledge(green, f.len / 2, 16.52, f.len + 0.28, 0.74, 0.48, 0.22)
    f.ledge(rust, f.len / 2, 16.91, f.len + 0.31, 0.061, 0.49, 0.22)
    f.ledge(rust, 0.02, 16.54, 0.12, 0.77, 0.53, 0.24)
    if (near) shopWindow(f, f.len / 2, f.len - 0.24, 14.34, 16.12, j === 3 ? 4 : 2, 0xcbb69e)
  }
  for (const x of [3.09, 6.32, 10.04]) {
    const rim = b.at(...point(w, x, 0.52)) + 0.74
    block(w, parts, x, 0.87, 0.89, 0.77, rim - 1.05, rim, 0x905435, 0x584129)
    if (near) {
      w.ledge(0xb76f49, x, rim - 0.03, 0.95, 0.116, 0.84, 0.5)
      if (x === 3.09) {
        palm(w, x - 0.19, 0.62, 3.57, 0.28)
        palm(w, x + 0.19, 0.59, 3.29, 0.29)
      } else shrub(w, x, 0.51, 1.54)
    }
  }
  if (!near) return
  for (const f of [w, side]) {
    for (let i = 0.41; i < f.len; i += 1.08) f.ledge(0x704d2f, i, 18.19, 0.11, 0.17, 0.46, 0.21)
    for (let i = 0.89; i < f.len; i += 3.02) f.ledge(ivory, i, 16.01, 0.29, 0.19, 0.29, 0.17)
  }
  for (const [x, span] of [[1.21, 1.84], [3.49, 1.14], [7.58, 3.04], [11.74, 2.59], [14.95, 1.16]]) {
    shopWindow(w, x, span, 14.21, 15.91, 1, butter)
    w.ledge(green, x, 14.42, span - 0.11, 0.22, 0.061, 0.076)
  }
  for (const x of [4.95, 13.72]) entry(w, x, 1.17, 15.95 - b.at(...point(w, x, 0)), butter)
  for (const x of [1.69, 4.59]) shopWindow(side, x, 2.14, 14.22, 15.89, 1, butter)
  sign(w, owned, 'JAVA BEACH CAFE', '#d49e43', 7.55, 16.65, 10.24, 1.09)
  for (const x of [0.08, 0.31]) {
    w.ledge(0x543833, x, 17.8, 0.12, 3.63, 0.69, 0.33)
    for (let j = 0; j < 5; j++) w.ledge(rust, x, 16.69 + j * 0.61, 0.121, 0.49, 0.11, 0.69)
  }
  sign(end, owned, "Pasquale's", '#a02e25', end.len / 2, 17.61, 4.08, 0.74)
  sign(end, owned, 'PIZZERIA', '#a02e25', end.len / 2, 17.07, 3.42, 0.53)
  end.ledge(ivory, 3.63, 14.18, 1.09, 2.58, 0.083, 0.047)
  end.ledge(0x545155, 3.98, 14.18, 0.053, 0.36, 0.057, 0.119)
}

export function wawona45(b: Batch, lot: Building, near: boolean, access?: { owned?: MeshLambertMaterial[] }) {
  const parts: Part[] = [], owned = access?.owned ?? []
  if (lot.id === '0002560' && lot.p.length === 8 && lot.p[0][0] === -9121.82)
    culturalCenter(b, lot, parts, near, owned)
  else if (lot.id === '0026718' && lot.p.length === 12 && lot.p[0][0] === -9122.99)
    shops(b, lot, parts, near, owned)
  else return
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
