// 900 Powell. The survey ring catches the tiled eaves at x = 8.6.
// The plaster walls below them sit at x = 9.6 and z = -112.68.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, panel, point, shell, tileEdge, volume } from './houseDetails'
import { bars, escapeFlight, light, stairwell } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const plaster = 0xe4d7ca,
  ivory = 0xf4ede3,
  stone = 0xcab697,
  cement = 0xaa9070,
  wood = 0x755746,
  iron = 0x483d35,
  canvas = 0x171622
const mid = 7.4

function masonry(w: Wall, l: number, r: number) {
  w.face('flat', stone, l, 61, r - l, 5.64, 0.013)
  for (let i = 0; i < 12; i++) w.face('flat', wood, l, 62.53 + i * 0.346, r - l, 0.036, 0.024)
  w.ledge(cement, (l + r) / 2, 66.57, r - l, 0.18, 0.15, 0.064)
  w.ledge(stone, (l + r) / 2, 66.71, r - l, 0.098, 0.23, 0.097)
}

function windows(w: Wall, stations: number[]) {
  for (const [i, y] of [67.53, 70.61, 73.69].entries()) {
    for (const x of stations) {
      light(w, x, y, 1.19, 1.86, 1, wood, 0.51)
      // The upper sash has six small panes above an undivided lower light.
      for (const dx of [-0.18, 0.18]) w.ledge(iron, x + dx, y + 1.39, 0.025, 0.83, 0.035, 0.099)
      w.ledge(iron, x, y + 1.39, 1.1, 0.027, 0.036, 0.094)
      w.ledge(i ? cement : stone, x, y - 0.083, 1.24, 0.116, 0.18, 0.088)
    }
  }
}

function basement(w: Wall, x: number, bottom: number, high: number) {
  w.face('flat', iron, x - 0.56, bottom, 1.12, high, 0.056)
  bars(w, x, bottom, 1.12, high, 0x837661)
  w.ledge(stone, x, bottom - 0.04, 1.2, 0.09, 0.19, 0.086)
}

function eaves(w: Wall, parts: Part[]) {
  // Deep exposed rafter tails below the sloping red tile border.
  const u = w.len / 2
  w.ledge(wood, u, 76.43, w.len, 0.17, 1.12, 0.52)
  for (let j = 0; j < 13; j++) {
    const x = ((j + 0.5) * w.len) / 13
    w.ledge(wood, x, 76.24, 0.19, 0.27, 0.99, 0.49)
    w.b.rod(wood, w.pt(x, 75.85), w.pt(x, 76.23, 0.84), 0.14, 'matte', 'box')
  }
  const strip = volume(w, u, -0.19, w.len, 2.57, 76.51, 77.62)
  parts.push(strip)
  const at = (x: number, out: number) => w.pt(x, 77.18 - out * 0.31, out)
  w.b.quad('flat', 0x954e37, at(0, 1.08), at(w.len, 1.08), at(w.len, -1.47), at(0, -1.47))
  w.face('flat', wood, 0, 76.46, w.len, 0.38, 1.075)
  tileEdge(panel(w, 0, w.len, 0.81), 76.84)
  for (const x of [0, w.len]) {
    w.ledge(plaster, x, 77.14, 0.22, 1.16, 2.46, -0.19)
    w.ledge(plaster, x, 77.99, 0.23, 0.61, 1.37, -0.65)
  }
}

function ornament(w: Wall) {
  const clay = 0xa45039
  for (const s of [-1, 1]) {
    const bead = (i: number) => w.pt(mid + s * 0.77 * (i / 8), 72.82 - 0.11 * Math.sin((Math.PI * i) / 8), 0.087)
    for (let j = 0; j < 8; j++) w.b.rod(clay, bead(j), bead(j + 1), 0.075)
    w.ledge(clay, mid + s * 0.77, 72.7, 0.062, 0.34, 0.075, 0.087)
  }
  for (let i = -3; i <= 3; i++)
    w.b.rod(clay, w.pt(mid, 72.87, 0.09), w.pt(mid + 0.105 * i, 73.27 - Math.abs(i) * 0.084, 0.09), 0.097)
}

function canopy(w: Wall) {
  const b = w.b
  const edge = (i: number, out: number, y?: number) => {
    const t = i / 8 - 1
    return w.pt(mid + t * 1.32, y ?? 69.47 - 0.48 * t * t, out)
  }
  for (let i = 0; i < 16; i++) {
    b.quad('flat', canvas, edge(i, 2.12), edge(i + 1, 2.12), edge(i + 1, 0), edge(i, 0))
    b.quad('flat', canvas, edge(i, 2.12, 68.36), edge(i + 1, 2.12, 68.36), edge(i + 1, 2.12), edge(i, 2.12))
  }
  for (const x of [mid - 1.32, mid + 1.32]) {
    const bottom = b.at(...point(w, x, 2.02))
    b.post(iron, ...w.pt(x, bottom - 0.08, 2.02), 68.55 - bottom, 0.047)
    w.ledge(canvas, x, 68.67, 0.047, 0.65, 2.12, 1.06)
  }
  // The small, slanted 900 on the valance.
  for (const [j, dx] of [-0.213, 0, 0.213].entries()) {
    const pos = (a: number, h: number) => w.pt(mid + dx + a + h * 0.32, 68.64 + h, 2.135)
    const loop = (i: number) => {
      const t = (i * Math.PI) / 6
      return pos(0.075 * Math.cos(t), (j ? 0 : 0.046) + (j ? 0.12 : 0.073) * Math.sin(t))
    }
    for (let i = 0; i < 12; i++) b.rod(ivory, loop(i), loop(i + 1), 0.025, 'matte', 'box')
    if (!j) b.rod(ivory, loop(0), pos(-0.057, -0.124), 0.026)
  }
  w.ledge(0xb78951, mid + 1.99, 67.04, 0.58, 0.29, 0.08, 0.062)
}

export function powellSacramento(b: Batch, physics: Walker, item: Building): boolean {
  const p = item.p
  if (item.id !== '0013954' || p.length !== 6 || p[0][0] !== 26.58 || p[2][0] !== 8.61 || p[5][1] !== -112.26)
    return false
  const ring: Point[] = [
    [9.6, -127.52],
    [9.6, -112.68],
    [26.95, -112.68],
    [26.95, -127.52],
  ]
  const parts: Part[] = []
  const powell = stairwell(b, parts, ring, mid, 1.78, 3.02, 59.7, 69.19, 66.54, ivory, true, {
    walker: physics,
    colliders: [],
  })
  const sac = new Wall(b, ...ring[1], ...ring[2])
  shell(b, parts, ring, 69.19, 77.1, plaster)
  masonry(powell, 0, mid - 0.89)
  masonry(powell, mid + 0.89, powell.len)
  masonry(sac, 0, sac.len)
  windows(powell, [1.76, 3.13, 5.43, 9.38, 11.72, 13.09])
  windows(sac, [1.88, 3.26, 5.82, 7.51, 10.04, 11.73, 14.22, 15.61])
  for (const x of [1.76, 3.13, 5.43]) basement(powell, x, 65.31, 0.74)
  for (const x of [5.82, 7.51]) basement(sac, x, 65.44, 0.69)
  for (const x of [10.04, 11.73, 14.22, 15.61]) basement(sac, x, 64.51, 1.61)
  ornament(powell)
  canopy(powell)
  for (const y of [67.68, 70.68, 73.68]) escapeFlight(sac, 8.72, 4.08, y, y < 73 ? 3 : 0, 1, ivory)
  for (const u of [6.84, 7.34]) sac.ledge(ivory, u, 75.97, 0.042, 4.58, 0.046, 1.12)
  for (let j = 1; j < 16; j++) sac.ledge(ivory, 7.09, 73.67 + j * 0.29, 0.52, 0.041, 0.05, 1.12)
  for (const w of [powell, sac]) eaves(w, parts)

  // Behind the two tile borders the roof is almost level. The returns
  // above the roof cluster at the rear, away from both street facades.
  for (const [x, out, width, depth, top] of [
    [9, -10.31, 2.84, 4.68, 79.45],
    [9.26, -5.69, 2.67, 1.91, 78.09],
    [4.52, -5.99, 1.36, 1.22, 78.5],
    [13.04, -5.99, 1.4, 1.2, 78.53],
    [17.18, -7.42, 0.29, 14.84, 77.64],
  ]) {
    const block = volume(sac, x, out, width, depth, 77.1, top)
    shell(b, parts, block.p, block.base, block.top, stone)
  }
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
