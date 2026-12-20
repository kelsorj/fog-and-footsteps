import { type Batch, type Building, type Point, Wall } from './geometry'
import { garage, hip, ivory, iron, panel, point, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { driveway } from './forestView'
import { block, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const sites = new Map<string, [anchor: number, count: number, eave: number, crest: number]>([
  ['0114895', [-7818.43, 11, 44.01, 46.31]],
  ['0134271', [-7804.23, 6, 46.23, 46.56]],
  ['0128062', [-7798.22, 8, 46.28, 46.54]],
  ['0102446', [-7777.32, 12, 46.36, 48.22]],
  ['0073820', [-7849.33, 12, 43.57, 45.53]],
  ['0076664', [-7851.28, 12, 43.48, 45.13]],
  ['0166195', [-7830, 4, 42.69, 43.56]],
  ['0006392', [-7821.06, 10, 49.74, 50.68]],
])

export function eastSite(id: string) {
  return sites.has(id)
}

// Replace the eight small canopy meshes along the pickets at their existing
// planting coordinates, with a separate solid trunk at each location.
const picketTrees: Point[] = [
  [-7834.4, 4870.7], [-7828.2, 4872.6], [-7819.8, 4874], [-7809.6, 4875.1],
  [-7800.7, 4876.2], [-7794, 4876.9], [-7787.6, 4877.7], [-7781.9, 4878.3],
]
export function keepEscoltaTree(x: number, z: number) {
  return !picketTrees.some(([a, d]) => x === a && z === d)
}

const brick = 0x8e594d, cream = 0xe5dcca, red = 0x975444

function brickwork(w: Wall, low: number, top: number) {
  for (let y = low; y < top; y += 0.172)
    w.ledge(0xc59179, w.len / 2, y, w.len, 0.018, 0.019, 0.01)
}

function stack(w: Wall, u: number, bottom: number, top: number, color: number) {
  w.ledge(color, u, (bottom + top) / 2, 0.78, top - bottom, 0.63, 0.21)
  w.ledge(color, u, bottom + 1.67, 1.21, 3.36, 0.65, 0.22)
  w.ledge(iron, u, top + 0.08, 0.86, 0.13, 0.68, 0.21)
}

function steps(w: Wall, level: number, run: number, near: boolean, access?: Access) {
  stoop(w, w.len / 2, w.len, level, run, near, access, red)
  if (!near) return
  w.face('flat', 0x463933, w.len / 2 - 0.53, level, 1.06, 2.15, 0.07)
  windowPane(w, w.len / 2, level + 1.09, 0.73, 0.81, 2, 0.08, iron)
  const y = w.b.at(...point(w, w.len / 2, run + 1.1))
  for (const x of [0.07, w.len - 0.07]) {
    w.b.rod(iron, w.pt(x, level + 0.91, 1.1), w.pt(x, y + 1.01, run + 1.1), 0.051)
    for (let j = 0; j < 5; j++)
      w.b.post(iron, ...w.pt(x, level + (y - level) * j / 4, 1.1 + run * j / 4), 0.97, 0.04)
  }
}

function fence(w: Wall, parts: Part[], near: boolean, piers: boolean) {
  const spans = Math.ceil(w.len / 2.53)
  for (let i = 0; i < spans; i++) {
    const span = w.len / spans, c = (i + 0.5) * span
    const y = w.b.at(...point(w, c, 0))
    parts.push(volume(w, c, 0, span, 0.14, y - 0.41, y + 1.38))
    if (!near) continue
    if (piers) {
      w.ledge(0xb37c60, c, y + 0.89, span, 0.94, 0.12)
      w.ledge(brick, c, y + 0.15, span, 0.79, 0.29)
      w.ledge(brick, c - span / 2, y + 0.65, 0.34, 1.77, 0.35)
    } else {
      for (const h of [0.09, 1.26]) w.ledge(0x693e34, c, y + h, span, 0.09, 0.11)
      for (let j = 0; j < 15; j++)
        w.ledge(0x8a614e, c + (j - 7) * span / 15, y + 0.69, 0.113, 1.41, 0.056, 0.075)
    }
  }
}

function grove(b: Batch, parts: Part[], [x, z]: Point, h: number) {
  const w = new Wall(b, 0, 0, 1, 0)
  const y = w.b.at(...point(w, x, z))
  parts.push(volume(w, x, z, 0.47, 0.47, y - 0.42, y + h))
  w.b.post(0x5b4b3e, ...w.pt(x, y - 0.49, z), h - 0.47, 0.46)
  for (let i = 0; i < 9; i++) {
    const r = i < 6 ? 2.3 : 0.95
    const pos = w.pt(x + r * Math.cos(i), y + h * (0.68 + i * 0.036), z + r * Math.sin(i))
    w.b.rod(0x5b4b3e, w.pt(x, y + 2.44, z), pos, 0.16)
    w.b.solid('crown', [0x314828, 0x3e552e, 0x485e38][i % 3], ...pos, 5.2, 5.13, 5.1, i)
  }
}

export function eastEscolta(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const site = sites.get(id)
  if (!site || site[0] !== p[0][0] || site[1] !== p.length) return
  const [, , deck, top] = site
  const base = lot.base - 1.4
  const parts: Part[] = []
  const wall = (e: number) => new Wall(b, ...p[e], ...p[(e + 1) % p.length])
  const drive = (w: Wall, c: number, cut: number, reach: number, paint: number) => {
    if (!near) return
    garage(w, c, b.at(...point(w, c, 0)), 2.67, paint, false)
    driveway(w, c, cut, reach, 0xb9aea3)
  }
  if (id === '0114895' || id === '0102446') {
    // Both corner garages open onto the cross streets. The Escolta
    // elevation has an inset staircase between the raised rooms.
    const west = id === '0114895'
    const w = west ? wall(4) : panel(wall(6), -3.1, 12.58, -0.86)
    const l = west ? 7.14 : 7.59, r = l + 1.65, end = west ? 15.53 : 15.68
    const a = west ? r : 3.1, d = west ? r + 3.95 : l
    const floor = west ? 41.26 : 43.18, tile = west ? 0x907159 : 0x555864
    const outline: Point[] = west
      ? [[l, 0], [l, -3.68], [r, -3.68], [r, 0.86], [d, 0.86], [d, 0]]
      : [[a, 0], [a, 0.86], [l, 0.86], [l, -3.68], [r, -3.68], [r, 0]]
    const front = outline.map(([u, v]) => point(w, u, v))
    const plan = west ? [...p.slice(0, 5), ...front, ...p.slice(8)] : [...p.slice(0, 5), ...front, ...p.slice(9)]
    shell(b, parts, plan, base, deck, cream)
    block(w, parts, (l + r) / 2, r - l, 0, 3.76, floor + 2.29, deck, cream)
    const bay = panel(w, a, d, 0.86)
    const stairs = panel(w, l, r, -3.68)
    steps(stairs, floor, 2.96, near, access)
    hip(w, end, 7.62, deck, top - deck, tile)
    if (west) {
      ridge(bay, 0, bay.len, deck, top - 0.67, 3.69, tile, cream, false)
      ridge(wall(3), 0, wall(3).len, deck, top - 0.26, 3.85, tile, cream, false)
    }
    else hip(bay, bay.len, 4.55, deck, 1.47, tile)
    parts.push(volume(w, 7.77, -3, 9.27, 4.77, deck, top))
    const side = west ? wall(1) : wall(11)
    drive(side, side.len / 2, west ? 1.56 : 2.26, west ? 6.51 : 8.41, west ? 0xb2a594 : 0x514d48)
    stack(west ? wall(3) : w, west ? 2 : 12.92, base, top + 0.26, west ? brick : ivory)
    if (near) {
      windowPane(bay, bay.len / 2, floor + 0.31, 3.01, 1.93, 3, 0, west ? 0x806f5c : ivory)
      windowPane(side, side.len / 2, floor + 0.74, 1.97, 1.36, 2)
      if (west) {
        for (let j = 0; j < 13; j++) {
          const h = 2.52 - 0.142 * j
          stairs.ledge(cream, 0.07, floor - 1.68 + h / 2, 0.16, h, 0.28, 1.05 + 0.24 * j)
        }
        bay.ledge(iron, 1.89, deck + 0.49, 0.55, 0.21, 0.22, 0.19)
        shrub(w, 1.46, 0.89, 2.96)
        for (const x of [4.72, 5.74]) shrub(w, x, 0.69, 0.84)
        windowPane(w, 2.19, floor + 0.48, 3.43, 1.82, 3)
        windowPane(wall(3), 3.32, floor + 0.46, 1.12, 1.86, 1)
        windowPane(w, 14.36, floor + 0.98, 1.1, 1.21, 1)
        for (const x of [0.49, bay.len - 0.49]) bay.ledge(iron, x, 40.27, 0.39, 0.16, 0.06)
        for (let i = 0; i < 4; i++) shrub(wall(3), 0.69 + i, 1.72, 1.46)
      } else {
        windowPane(stairs, 1.43, floor + 0.72, 0.33, 1.28, 1, 0.04)
        bay.ledge(iron, 2.21, floor + 0.18, 3.22, 0.09, 0.54, 0.21)
        for (let j = 0; j < 9; j++) {
          const x = 0.96 + j * 0.32, y = floor + 0.54 + Math.sin(3.6 * j) * 0.29
          b.rod(0x695440, bay.pt(2.17, 41.34, 0.24), bay.pt(x, y, 0.38), 0.033)
          for (let k = 0; k < 4; k++)
            b.solid('crown', [0x4d542a, 0x66603a, 0x71473b][(k + j) % 3],
              ...bay.pt(x + 0.09 * Math.cos(k * 2.4), y - 0.13 * k, 0.39), 0.32, 0.24, 0.26)
        }
        windowPane(w, 9.79, floor + 1.51, 0.61, 0.75, 1)
        for (const x of [11.23, 14.56]) windowPane(w, x, floor + 0.52, x > 13 ? 1.22 : 0.72, 1.87, x > 13 ? 2 : 1)
        windowPane(w, 0.72, floor + 1.01, 1.27, 1.04, 2, 0.3)
        windowPane(wall(9), 2.25, floor + 0.6, 2.94, 1.72, 3)
        for (let j = 0; j < 6; j++) bay.ledge(iron, 1.73 + j * 0.19, 42.94, 0.033, 3.01, 0.038, 0.24)
        for (let j = 0; j < 15; j++) bay.ledge(iron, 2.19, 41.53 + j * 0.19, 1.07, 0.033, 0.036, 0.24)
        for (let j = 0; j < 9; j++) shrub(w, 0.31 + j * 0.75, 1.85, 0.53)
      }
    }
  } else if (id === '0134271' || id === '0128062') {
    const pink = id === '0128062'
    const w = wall(pink ? 4 : 2)
    const paint = pink ? 0xe4b8a4 : 0xb7b7ae
    shell(b, parts, p, base, deck, paint)
    block(w, parts, w.len / 2, w.len, 0.07, 0.41, deck, top, paint)
    const c = pink ? 5.68 : 1.74
    drive(w, c, c, pink ? 3.12 : 3.57, 0xe6dfd0)
    const room = pink ? 1.97 : 4.43
    if (near) {
      windowPane(w, room, deck - 2.42, 2.43, 1.86, 3, 0, iron)
      windowPane(w, c, deck - 2.35, 1.87, 1.72, 2, 0, iron)
      windowPane(w, room, deck - 5.14, 1.96, 1.36, 2)
      w.ledge(pink ? red : ivory, c, deck - 3.21, 3.13, 0.16, 0.22, 0.1)
      for (let j = 0; j < 3; j++) shrub(w, room - 0.83 + j * 0.81, 1.18, 1.19)
    }
    if (pink && near) {
      for (let j = 0; j < 6; j++) w.ledge(ivory, 0.55 + j * 0.55, 43.39, 0.13, 0.16, 0.25, 0.09)
    }
    if (!pink) {
      const landing = panel(w, 6.23, 7.55, -2.01)
      steps(landing, 42.68, 3.09, near, access)
    }
  } else if (id === '0073820' || id === '0076664') {
    const dark = id === '0073820'
    const room = wall(dark ? 2 : 8), w = wall(dark ? 4 : 6)
    const paint = dark ? 0xa46654 : 0xeddbbe, trim = dark ? ivory : 0x795449
    shell(b, parts, p, base, deck, paint)
    ridge(room, 0, room.len, deck, top, 8.47, 0x594844, cream, false)
    ridge(w, 0, w.len, deck, top, 4.72, 0x594844, paint, false)
    parts.push(volume(w, 1.58, -2.41, 1.41, 4.51, deck, top),
      volume(room, 2.37, -4, 1.89, 7.91, deck, top))
    drive(w, 1.61, dark ? -0.31 : 1.61, dark ? 12.49 : 11.99, dark ? 0x764639 : 0x9b735e)
    stack(w, dark ? 0.28 : 2.94, 39.61, top + 0.42, dark ? brick : cream)
    if (near) {
      windowPane(w, 1.61, deck - 1.97, 1.39, 1.57, 2, 0, trim)
      windowPane(room, 2.45, deck - 2.29, 2.99, 1.87, 3, 0, 0x745448)
      for (const x of [0.59, 4.29]) room.ledge(trim, x, deck - 1.36, 0.48, 1.89, 0.11, 0.08)
      for (let j = 0; j < 4; j++) room.ledge(iron, 2.43, deck + 0.61 + 0.08 * j, 0.39, 0.048, 0.07, 0.2)
      for (let j = 0; j < 3; j++) shrub(room, 1.12 + j * 1.3, 1.33, 1.17)
    }
  } else if (id === '0166195') {
    const w = wall(1)
    shell(b, parts, p, base, deck, brick)
    ridge(w, 0, w.len, deck, top, 4.2, 0xb86444, brick, true)
    parts.push(volume(w, 2.79, -2.1, 5.54, 1.43, deck, top))
    if (near) {
      brickwork(w, base, deck)
      for (const x of [1.37, 4.39]) windowPane(w, x, 40.96, 1.06, 1.02, 3, 0, 0x483631)
      for (let j = 0; j < 28; j++) b.rod(0xd58b64, w.pt(j * 0.21, deck + 0.04, 0.22), w.pt(j * 0.21, top + 0.04, -2.1), 0.086)
      for (let j = 0; j < 4; j++) shrub(w, 2.91 + j * 0.83, 1.72, 1.89)
    }
  } else {
    shell(b, parts, p, base, deck, brick)
    const w = wall(0), long = wall(8), side = wall(1)
    hip(long, long.len, 11.6, deck, top - deck, 0x79564a)
    hip(w, w.len, 12.1, deck, top - deck, 0x79564a)
    parts.push(volume(w, 3.76, -4.18, 4.9, 5.91, deck, top),
      volume(long, 11.41, -4.16, 11.47, 4.19, deck, top))
    const green = 0x355b46
    if (near) {
      for (const face of [long, side, w]) {
        brickwork(face, base, deck)
        face.ledge(0x64382d, face.len / 2, deck - 0.1, face.len, 0.22, 0.43, 0.16)
        const count = face === w ? 3 : 8
        for (let j = 0; j < count; j++) {
          const x = (j + 0.5) * face.len / count
          windowPane(face, x, 47.51, 1.68, 1.86, 3, 0, green)
          if (face !== w || j !== 1) windowPane(face, x, 44.36, 1.12, 1.72, 2, 0, 0x56423d)
          if (face === w && j === 1) continue
          windowPane(face, x, 41.75, 0.87, 1.07, 2, 0, 0x503932)
        }
      }
      w.ledge(red, 3.69, 43.72, 3.44, 0.36, 0.39, 0.17)
      for (const x of [2.97, 4.42]) w.face('flat', green, x - 0.7, 40, 1.4, 3.55, 0.06)
    }
    const end = point(w, 15.6, 12.13)
    fence(new Wall(b, ...point(w, -35.15, 12.13), ...end), parts, near, false)
    fence(new Wall(b, ...end, ...point(w, 15.6, 4.81)), parts, near, true)
    picketTrees.forEach((pt, j) => grove(b, parts, pt, 9.84 + 1.09 * Math.sin(4.27 * j)))
  }
  lot.top = top
  return recordProfile(lot, parts)
}
