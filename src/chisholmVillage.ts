import { type Batch, type Building, type Point, Wall } from './geometry'
import { paneled, point, shell, shrub, windowPane, type Part } from './houseDetails'
import { driveway } from './forestView'
import { entry } from './judahShops'
import { projection } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// OSM way 1349894682, clockwise from the NW corner. Keep this order for
// indexing the two street fronts, then reverse it for exterior wall normals.
const outline: Point[] = [
  [-8658.87, 2026.45], [-8592.97, 2033.43], [-8600.58, 2105.66], [-8619.44, 2103.66],
  [-8614.95, 2061.06], [-8632.61, 2059.19], [-8636.93, 2099.96], [-8647.1, 2098.88],
  [-8647.38, 2101.55], [-8670.13, 2099.14], [-8669.01, 2096.38], [-8669.79, 2090.85],
  [-8668.17, 2091.09], [-8668.22, 2091.6], [-8664.07, 2092.07], [-8663.98, 2091.4],
  [-8660.54, 2091.82], [-8660.87, 2093.91], [-8655.8, 2094.54], [-8655.05, 2088.4],
  [-8653.83, 2088.61], [-8653.54, 2085.09], [-8654.68, 2084.99], [-8652.41, 2063.75],
  [-8638.57, 2065.2], [-8637.96, 2058.98], [-8661.97, 2056.41],
]

const cream = 0xeee9dc, slate = 0x475868, wood = 0xac7349, metal = 0x374048
const top = 42.58, podium = 29.02

// The source tile still contains the demolished Key Annex. A later
// building import must not get the same substitution a second time.
export function villagePlan(lot: Building) {
  if (lot.id === '0004367' && lot.p.length === 6 && lot.p[0][0] === -8604.21)
    return { ...lot, p: [...outline].reverse(), top }
}

function portal(w: Wall, x: number, reach: number) {
  const y = w.b.at(...point(w, x, 0))
  driveway(w, x, x, reach, 0xc9c3b8, 4.64)
  w.face('flat', wood, x - 3.2, y - 0.3, 6.4, 3.4, 0.1)
  for (let i = -16; i <= 16; i++) w.ledge(0x915f3a, x + i * 0.19, y + 1.42, 0.024, 3.21, 0.04, 0.125)
  for (const s of [-1, 1]) {
    entry(w, x + s * 0.55, 1.1, 2.54, metal, 0.14)
    windowPane(w, x + s * 1.82, y + 0.18, 1.38, 2.34, 1, 0.16, metal)
  }
  w.ledge(metal, x, y + 3.03, 6.58, 0.18, 1.73, 0.85)
  w.ledge(wood, x, y + 2.91, 6.32, 0.081, 1.64, 0.8)
}

export function chisholmVillage(b: Batch, lot: Building, near: boolean) {
  if (lot.id !== '0004367' || lot.p.length !== outline.length || lot.p[0][0] !== outline[26][0]) return
  const parts: Part[] = []
  shell(b, parts, lot.p, 23.4, podium, slate)
  // The low extension wraps the southern edge of the public open space.
  const upper = [...outline.slice(0, 8), ...outline.slice(18)].reverse()
  shell(b, parts, upper, podium, top, cream, 0x948f88)
  for (let i = 0; i < upper.length; i++) {
    const w = new Wall(b, ...upper[i], ...upper[(i + 1) % upper.length])
    if (w.len < 3) continue
    const east = i === upper.length - 3, west = i === upper.length - 1
    const n = Math.max(1, Math.round(w.len / 4)), step = w.len / n
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * step, dark = k % 6 < 2
      const raised = (east || west) && (k % 6 === 2 || k % 6 === 4)
      const start = east ? 30.92 : podium
      const wall = raised ? projection(w, parts, x, step * 0.94, start, top - 0.2, cream) : w
      if (!near) continue
      const u = raised ? wall.len / 2 : x
      if (dark) w.face('flat', slate, k * step, start, step, top - start, 0.029)
      const y = b.at(...point(w, x, 0))
      if (!east && y < podium - 2.65 && (!west || x > 10 && x < 20))
        windowPane(w, x, y + 0.53, step * 0.71, 1.91, 3, 0.065, metal)
      for (let floor = 0; floor < 4; floor++) {
        if (east && floor === 0 && Math.abs(x - 33.14) < 4.8) continue
        const sill = podium + 0.74 + floor * 3.32
        const face = sill < start ? w : wall
        windowPane(face, face === w ? x : u, sill, step * (raised ? 0.73 : 0.52),
          raised ? 2.08 : 1.85, raised ? 3 : 2, 0.083, dark ? cream : metal)
        if (raised && floor > 0) wall.face('flat', wood, u - step * 0.365, sill - 1.22, step * 0.73, 1.18, 0.038)
      }
    }
    w.ledge(metal, w.len / 2, top - 0.083, w.len, 0.17, 0.33, 0.08)
  }
  if (near) {
    const west = new Wall(b, ...outline[0], ...outline[26])
    const east = new Wall(b, ...outline[2], ...outline[1])
    portal(east, 33.14, 9.25)
    portal(west, 25.24, 8.18)
    driveway(west, 5.52, 5.52, 8.17, 0xbab4ab, 6.21)
    paneled(west, 5.52, 5.84, b.at(...point(west, 5.52, 0)), metal, 0x63717b)
    for (const x of [12, 16, 19, 28.6]) shrub(west, x, 1.18, 1.23)
  }
  return recordProfile(lot, parts)
}
