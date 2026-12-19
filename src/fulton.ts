import type { MeshLambertMaterial } from 'three'
import { Wall, roof, type Batch, type Building, type Point } from './geometry'
import { arch, iron, ivory, point, shell, shrub, volume, windowPane } from './houseDetails'
import { sign, type Scene } from './irving'
import { recordProfile } from './surveyLevels'

// In the 2023 scan the roof of the passage is lower than either wing.
// Only the screen on the street and the back rail rise above the deck.
function courtyard({ b, w, p, base, parts, near }: Scene) {
  const brick = 0x755a4b,
    mortar = 0x503c33
  const start = 11.1,
    end = 18.15,
    span = end - start
  const a = point(w, start, 0),
    d = point(w, end, 0)
  shell(b, parts, [p[0], p[1], a, ...p.slice(30)], base, 32.37, brick, 0x91877e)
  shell(b, parts, [d, ...p.slice(2, 30)], base, 32.37, brick, 0x91877e)
  const bridge = [a, d, p[29], p[30]]
  shell(b, parts, bridge, 27.43, 28.83, mortar)
  roof(b, bridge, 27.43, 0x443327)
  const solid = (u: number, y: number, width: number, height: number, depth: number, v: number) => {
    w.ledge(brick, u, y + height / 2, width, height, depth, v)
    if (near && Math.abs(v + depth / 2) < 0.001)
      w.face('brick', 0xc4b5b0, u - width / 2, y, width, height, 0.012, [0, 0, width * 0.4, height * 0.43])
    parts.push(volume(w, u, v, width, depth, y, y + height))
  }
  solid((start + end) / 2, 28.83, span, 0.57, 0.36, -0.18)
  solid((start + end) / 2, 31.97, span, 0.79, 0.36, -0.18)
  for (let j = 0; j < 5; j++) {
    const u = start + 0.29 + (j * (span - 0.58)) / 4
    solid(u, 29.4, 0.58, 2.57, 0.36, -0.18)
  }
  solid((start + end) / 2, 28.83, span, 0.89, 0.24, -5.44)
  for (const u of [7.94, 21.27]) {
    solid(u, 32.37, 6.35, 1.28, 0.32, -0.16)
    for (const side of [-1, 1]) solid(u + 3.04 * side, 32.37, 0.27, 1.28, 5.4, -3.02)
  }
  for (const u of [2.34, 26.8]) solid(u, 32.37, 4.71, 0.34, 0.3, -0.15)
  if (!near) return
  for (const side of [0, 1]) {
    const left = side ? end : 0,
      right = side ? w.len : start
    w.face('brick', 0xc4b5b0, left, base, right - left, 32.37 - base, 0.012, [
      0,
      0,
      (right - left) * 0.4,
      4.3,
    ])
    const u = side ? 21.27 : 7.94
    windowPane(w, u, 26.05, 2.32, 6.22, 3, 0.025, 0x352b29)
    for (const row of [27.42, 28.86, 30.21]) w.ledge(iron, u, row, 2.26, 0.071, 0.083, 0.105)
    w.face('flat', 0x20261d, u - 1.15, 22.76, 2.3, 3.24, 0.055)
    for (let j = -1; j <= 1; j++) shrub(w, u + j * 0.71, 0.39, 2.84)
    const door = side ? 25.45 : 3.67
    w.face('flat', 0x342523, door - 0.77, 22.64, 1.54, 4.05, 0.052)
    w.face('flat', 0x221e1e, door - 0.62, 22.69, 1.24, 3.69, 0.068)
    w.ledge(0xcfb078, door + 0.41, 24.13, 0.047, 0.6, 0.13, 0.12)
    windowPane(w, door, 28.74, 1.43, 2.47, 2, 0.02, iron)
    // The two long inward elevations face each other across the garden.
    for (const k of side ? [6, 10, 12, 14, 16, 20, 22, 24, 26] : [32]) {
      const face = new Wall(b, ...p[k], ...p[k + 1])
      const n = Math.max(1, Math.round(face.len / 3.1))
      for (let j = 0; j < n; j++) {
        const center = ((j + 0.5) * face.len) / n
        for (const y of [24.08, 27.19, 30.19])
          windowPane(face, center, y, Math.min(1.76, face.len / n - 0.18), 1.71, 2, 0, iron)
      }
    }
    for (let j = 0; j < 7; j++) shrub(w, side ? 17.33 : 10.84, -11 - j * 7, 1.24)
  }
  w.face('brick', 0xc4b5b0, start, 27.43, span, 1.4, 0.012, [0, 0, span * 0.4, 0.602])
  w.face('flat', 0xd4cfc5, end + 0.67, 24.74, 0.44, 0.63, 0.048)
  for (let j = 0; j < 6; j++) w.ledge(iron, (start + end) / 2, 27.49, span, 0.22, 0.2, -0.29 - j)
}

const indigo = 0x39385a,
  vermilion = 0x993d40,
  amber = 0xf4a138
function medallion(w: Wall, u: number, y: number, r: number) {
  for (const [size, out, color] of [
    [r, 0.126, vermilion],
    [r * 0.82, 0.141, amber],
  ]) {
    const edge = (i: number) =>
      w.pt(u + size * Math.cos((i * Math.PI) / 10), y + size * Math.sin((i * Math.PI) / 10), out)
    for (let j = 0; j < 20; j++) w.b.triangle('flat', color, w.pt(u, y, out), edge(j), edge(j + 1))
  }
}

// Two car entrances share a column below the middle arched window.
// Keep the parking floor open between the wings all the way to the back wall.
function parking(s: Scene) {
  const { b, p, base, w, parts, near } = s
  const plaster = 0xc2c8ce,
    mid = 12.52
  const roofline = 71.76
  shell(b, parts, p, 66.23, 70.74, plaster, 0x898681)
  roof(b, p, 66.23, 0x494648)
  const panel = (u: number, v: number, width: number, depth: number, lo: number, hi: number, c: number) => {
    w.ledge(c, u, (lo + hi) / 2, width, hi - lo, depth, v)
    parts.push(volume(w, u, v, width, depth, lo, hi))
  }
  panel(w.len / 2, -0.21, w.len, 0.42, 70.74, roofline, plaster)
  panel(w.len / 2, -40.47, w.len, 1.05, base, 66.23, 0x777473)
  for (const [a, d] of [
    [0, 4.23],
    [mid - 0.49, mid + 0.49],
    [20.81, w.len],
  ]) {
    panel((a + d) / 2, -0.63, d - a, 1.26, base, 66.23, plaster)
    w.face('flat', 0x46424a, a, base, d - a, 63.19 - base, 0.038)
  }
  for (const x of [0.22, w.len - 0.22]) panel(x, -20.65, 0.42, 38.92, base, 66.23, 0x777473)
  for (let j = 1; j <= 5; j++) panel(mid, -6.8 * j, 0.62, 0.62, base, 66.23, 0x817c76)
  for (const u of [mid - 6.16, mid, mid + 6.16]) {
    const left = w.pt(u - 3.08, roofline, 0),
      right = w.pt(u + 3.08, roofline, 0),
      peak = w.pt(u, 73.17, 0)
    b.triangle('flat', plaster, left, right, peak)
    for (const end of [left, right]) {
      b.rod(0x676171, end, peak, 0.17, 'matte', 'box')
      b.rod(
        0x737080,
        [end[0], end[1] - 0.44, end[2] - 0.06],
        [peak[0], peak[1] - 0.44, peak[2] - 0.06],
        0.09,
        'matte',
        'box',
      )
    }
    parts.push(volume(w, u, -0.12, 6.16, 0.24, roofline, 73.17))
    arch(w, u, 67.65, 2.31, 0.59, 2.22, 0.043, indigo, 0x334258)
    w.face('flat', indigo, u - 2.36, 66.27, 4.72, 1.38, 0.041)
    w.face('flat', vermilion, u - 2.29, 66.77, 4.58, 0.5, 0.065)
    medallion(w, u, 67.01, 0.34)
    if (!near) continue
    for (let j = -3; j <= 3; j++) {
      const h = 0.57 + 2.2 * Math.sqrt(1 - (j * 0.28) ** 2)
      w.ledge(iron, u + j * 0.647, 67.67 + h / 2, 0.052, h, 0.05, 0.081)
    }
    w.ledge(iron, u, 68.24, 4.61, 0.06, 0.048, 0.075)
    w.ledge(iron, u, 69.18, 4.15, 0.055, 0.048, 0.075)
  }
  if (!near) return
  for (const [a, d] of [
    [0, mid - 9.24],
    [mid + 9.24, w.len],
  ]) {
    w.ledge(0x676171, (a + d) / 2, roofline, d - a, 0.17, 0.19)
    w.ledge(0x737080, (a + d) / 2, roofline - 0.44, d - a, 0.09, 0.11, 0.06)
  }
  for (const u of [2.16, 23.11]) {
    windowPane(w, u, 63.33, 1.95, 3.99, 2, 0.035, indigo)
    medallion(w, u, 69.43, 0.43)
    for (const x of [u, mid + (u < mid ? -6.13 : 6.13)]) {
      const offset = x === u ? 66.98 : 70.96
      w.b.quad(
        'flat',
        amber,
        w.pt(x - 0.32, offset, 0.144),
        w.pt(x, offset - 0.31, 0.144),
        w.pt(x + 0.32, offset, 0.144),
        w.pt(x, offset + 0.31, 0.144),
      )
    }
  }
  for (const v of [4, 10, 16, 22, 28, 34, 39]) {
    w.ledge(0x5c5653, mid, 66.13, 24.54, 0.21, 0.31, -v)
    for (const x of [8.15, 16.83]) w.ledge(0xffefce, x, 66.0, 2.8, 0.068, 0.27, -v)
  }
  w.face('flat', indigo, 7.43, 66.27, 7.72, 1.06, 0.22)
  sign(s, 'PUBLIC PARKING', 7.73, 66.4, 7.11, 0.77, 0.24, '#ffffff')
}

function site(lot: Building) {
  const { id, p } = lot
  const court = id === '0003539' && p.length === 36 && p[0][0] === -1518.41
  if (!court && !(id === '0002640' && p.length === 4 && p[0][0] === -2859)) return
  return court ? 'court' : 'garage'
}

// Exact map landings must clear the side walls and center column by at
// least a player radius. Keep landings away from the back wall too.
export function fultonOpening(lot: Building, x: number, z: number) {
  const name = site(lot)
  if (name === 'court') return x > -1536.12 && x < -1530.06 && z < 1276.2
  return name === 'garage' && z < 1310 && ((x > -2879.27 && x < -2872.6) || (x > -2870.52 && x < -2863.8))
}

export function fultonBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const name = site(lot)
  if (!name) return
  const { p } = lot
  const court = name === 'court'
  const edge = court ? 1 : 0
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  const scene: Scene = { b, w, parts: [], p, near, owned, base: lot.base - 0.55 }
  if (court) courtyard(scene)
  else parking(scene)
  lot.top = Math.max(...scene.parts.map((a) => a.top))
  return recordProfile(lot, scene.parts)
}

export function fultonGround(g: CanvasRenderingContext2D, court: boolean) {
  g.save()
  if (court) {
    g.fillStyle = '#898871'
    g.fillRect(-1537.43, 1275.8, 9.2, 52.7)
    g.fillStyle = '#686d44'
    g.fillRect(-1536.7, 1280, 7.9, 46.3)
    g.fillStyle = '#948574'
    g.fillRect(-1536.6, 1265.3, 7.04, 62.6)
    g.fillStyle = '#bcad99'
    for (let j = 0; j < 31; j++)
      for (let i = 0; i < 3; i++) g.fillRect(-1536.55 + i * 2.33, 1265.4 + j * 2, 2.27, 1.93)
  } else {
    g.fillStyle = '#484749'
    g.fillRect(-2885.2, 1270.93, 26.2, 40.91)
    g.fillStyle = '#98918a'
    g.fillRect(-2879.88, 1266.81, 16.65, 4.18)
    g.fillStyle = '#ded8bf'
    for (let j = 0; j <= 12; j++) for (const x of [-2884.7, -2864.29]) g.fillRect(x, 1273 + j * 3, 4.8, 0.09)
  }
  g.restore()
}
