// West side of Bradford above Cortland. The last three houses line up,
// but the cream one stands 3.7 m farther back behind its sloping drive.
// Roof elevation and projection past the source edge are from 2023 lidar.
import { type Batch, type Building, Wall, cell } from './geometry'
import { bay, ivory, panel, point, shell, shrub, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = {
  '0096560': {
    first: [-955.73, 5683.57],
    side: 0,
    roof: 28.2,
    edge: 1.34,
    paint: 0xe1d4bd,
    base: 0xe3d0b9,
    drive: 3.03,
    slab: 22.55,
    entry: 6.42,
    sill: 23.08,
  },
  '0095108': {
    first: [-953.87, 5692],
    side: 0,
    roof: 27.63,
    edge: 1.31,
    paint: 0xb6af98,
    base: 0xe5e6de,
    drive: 2.99,
    slab: 21.57,
    entry: 6.61,
    sill: 21.91,
  },
  '0107057': {
    first: [-969.59, 5688.42],
    side: 4,
    roof: 27.12,
    edge: 1.32,
    paint: 0xa4c6b2,
    base: 0x466956,
    drive: 2.91,
    slab: 21.1,
    entry: 6.37,
    sill: 21.31,
  },
  '0098863': {
    first: [-957.33, 5706.73],
    side: 0,
    roof: 26.96,
    edge: 1.33,
    paint: 0xb95842,
    base: 0xe8e7df,
    drive: 3.02,
    slab: 20.89,
    entry: 6.55,
    sill: 20.97,
  },
} as const
type Site = keyof typeof homes
const black = 0x28292a,
  pavement = 0xb7afa1

function clapboard(w: Wall, top: number, c: number) {
  for (let y = top - 0.16; y > top - 2.96; y -= 0.146) w.face('flat', c, 0, y, w.len, 0.022, 0.012)
}

function windows(f: Wall, id: Site, near: boolean) {
  const { roof: y } = homes[id],
    red = id === '0098863',
    mint = id === '0107057',
    cream = id === '0096560'
  if (near) {
    if (mint || id === '0095108') clapboard(f, y, mint ? 0x759985 : 0x787665)
    else
      for (let x = 0.204; x < f.len; x += 0.203)
        f.face('flat', red ? 0x863c32 : 0xb0a38e, x, y - 2.97, 0.014, 2.97, 0.012)
  }
  const width = red ? 2.73 : mint ? 2.58 : 2.51
  for (const side of [0, 1]) {
    const mid = side ? f.len - 1.88 : 1.9,
      l = mid - width / 2,
      floor = y - 2.06,
      trim = red ? ivory : cream ? 0xa69680 : 0x5c615e
    f.face('flat', trim, l, floor, width, 1.53, 0.034)
    f.face('flat', black, l + 0.045, floor + 0.045, width - 0.09, 1.44, 0.049)
    // Only the lower pane from each atlas tile. These are sliders without upper bars.
    const [u, v, r] = cell((red ? 50 : mint ? 53 : cream ? 57 : 60) + side)
    f.face('glass', 0xe3f3ff, l + 0.077, floor + 0.077, width - 0.154, 1.375, 0.061, [
      u + 0.013,
      v + 0.012,
      r - 0.013,
      v + 0.077,
    ])
    for (const split of [0.22, 0.78])
      f.face('flat', cream ? trim : 0x464b4d, l + split * width - 0.022, floor, 0.044, 1.53, 0.074)
    // Curtain folds sit behind the frames. The mint house leaves a
    // broad dark side pane, and the cream blinds cover both outer panes.
    const start = cream ? 0.091 : mint ? 0.48 : 0.23,
      n = near ? 18 : 6,
      span = (width - start * 2) / n
    for (let i = 0; i < n; i++) {
      const x = l + start + span * i
      const fold = i % 3 === 1 ? 0xa3b2bb : i % 3 === 2 ? 0x8a9da9 : 0xb2bcc2
      const drop = id === '0095108' ? 0.17 + 0.36 * Math.abs(Math.cos(i * 0.78)) : 0.092
      f.face('flat', fold, x, floor + drop, span - 0.003, 1.436 - drop, 0.068, undefined, cream ? 0.83 : 0.58)
    }
    if (mint) for (const x of [l, l + width]) f.ledge(ivory, x, y - 1.5, 0.093, 2.98, 0.143, 0.064)
    f.ledge(red || mint ? ivory : trim, mid, floor, width + 0.061, 0.058, 0.123, 0.067)
  }
  if (red || cream)
    for (const x of [0.041, f.len - 0.041]) f.ledge(red ? ivory : 0xbbad99, x, y - 1.51, 0.086, 2.96, 0.115, 0.055)
}

// Tie the bars to the corners of the panels. The cream balcony and
// entrance have open floral rosettes, the green house has an angular grid.
function rosette(w: Wall, x: number, y: number, h: number, d: number, c: number, near: boolean) {
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    const at = (radius: number, phase: number) =>
      w.pt(x + h * radius * Math.cos(a + phase), y + h * radius * Math.sin(a + phase), d)
    const end = at(j % 2 ? 1.29 : 1.04, 0)
    if (near) {
      const shoulder = at(0.68, 0.23)
      w.b.rod(c, at(0, 0), shoulder, 0.022)
      w.b.rod(c, shoulder, end, 0.021)
      w.b.rod(c, shoulder, at(0.97, 0.46), 0.018)
    } else w.b.rod(c, at(0, 0), end, 0.022)
  }
}
function gallery(f: Wall, top: number, near: boolean) {
  const floor = top - 2.15
  f.ledge(black, f.len / 2, floor, 6.04, 0.099, 0.48, 0.206)
  for (const y of [floor + 0.069, floor + 0.77]) f.ledge(black, f.len / 2, y, 6.05, 0.033, 0.044, 0.427)
  for (let j = 0; j <= 6; j++) {
    const x = f.len / 2 + j - 3
    f.ledge(black, x, floor + 0.39, 0.028, 0.781, 0.041, 0.427)
    f.b.rod(black, f.pt(x, floor - 0.21, 0.018), f.pt(x, floor - 0.039, 0.418), 0.042)
    if (!j || j === 6) f.b.rod(black, f.pt(x, floor + 0.77, 0.42), f.pt(x, floor + 0.77, 0.019), 0.035)
    if (j === 6) continue
    for (const u of [0.136, 0.864]) f.ledge(black, x + u, floor + 0.41, 0.018, 0.704, 0.02, 0.427)
    rosette(f, x + 0.5, floor + 0.416, 0.344, 0.427, black, near)
  }
}

function garage(w: Wall, id: Site, near: boolean) {
  const { drive: x, slab: y } = homes[id],
    width = 4.93,
    l = x - width / 2
  const cream = id === '0096560',
    mint = id === '0107057',
    red = id === '0098863'
  const enamel = cream ? 0xab9c8f : 0xedece6
  w.face('flat', 0x434543, l - 0.087, y - 0.37, width + 0.174, 2.64, 0.025)
  w.face('flat', cream ? 0xe0d3ba : 0xbec3bd, l, y - 0.32, width, 2.54, 0.038)
  const rows = mint ? 4 : 5
  for (let i = 0; i < 4; i++) {
    const a = l + (i * width) / 4,
      mid = a + width / 8
    for (let j = 0; j < rows; j++) {
      const bottom = y + (j * 2.2) / rows
      const light = !mint && j === 3 && !(red && i === 2)
      w.face(
        'flat',
        light ? (i === 0 && !red ? 0x717777 : 0x34404a) : enamel,
        a + 0.031,
        bottom + 0.031,
        width / 4 - 0.062,
        2.2 / rows - 0.062,
        0.052,
        undefined,
        light ? 0.61 : 0.9,
      )
      if (mint && near && j < 3)
        w.face('flat', 0xd9d9d2, a + 0.098, bottom + 0.104, width / 4 - 0.196, 0.31, 0.059)
    }
    if (mint) {
      const at = (k: number) =>
        w.pt(mid + 0.466 * Math.cos((k * Math.PI) / 12), y + 1.784 + 0.236 * Math.sin((k * Math.PI) / 12), 0.068)
      for (let k = 0; k < 12; k++) {
        w.b.triangle('flat', black, w.pt(mid, y + 1.784, 0.068), at(k), at(k + 1))
        if (k && k % 3 === 0) w.b.rod(ivory, w.pt(mid, y + 1.784, 0.08), at(k), 0.036)
      }
    }
    if (near && (i === 0 || i === 3))
      for (let j = 0; j < 8; j++) w.face('flat', 0x757875, mid - 0.16 + 0.041 * j, y + 0.118, 0.026, 0.143, 0.071)
  }
  w.face('flat', 0x686860, x + 1.69, y + 1.079, 0.309, 0.084, 0.072)
}

function entrance(w: Wall, id: Site, parts: Part[], near: boolean) {
  const { entry: x, sill: y } = homes[id],
    mint = id === '0107057',
    cream = id === '0096560',
    red = id === '0098863'
  // The small gate sits at the street end. Keep the actual door behind it.
  const back = panel(w, 0, w.len, -0.77)
  const c = cream ? 0x47332b : mint ? black : 0x696c68
  const leaf = x + (mint ? -0.241 : 0.199)
  back.face('flat', 0x413c34, x - 0.76, y, 1.52, 2.29, 0.023)
  back.face(
    'flat',
    mint ? 0x384348 : cream ? 0xbaa68a : 0xc4c4bd,
    leaf - 0.489,
    y,
    0.978,
    2.074,
    0.037,
    undefined,
    0.62,
  )
  if (cream)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 2; i++)
        back.face(
          'flat',
          0x9c8267,
          leaf - 0.394 + 0.429 * i,
          y + 0.165 + 0.622 * j,
          0.348,
          0.474,
          0.059,
          undefined,
          0.76,
        )
  else {
    back.face('flat', black, x - 0.696, y + 2.101, 1.397, 0.157, 0.053)
    back.face('flat', 0x293644, x + (mint ? 0.288 : -0.701), y + 0.211, 0.366, 1.84, 0.065)
    if (!mint && !red) back.face('flat', 0x26333c, leaf - 0.381, y + 0.967, 0.173, 0.838, 0.061)
  }
  back.ledge(0xc8ac77, leaf - 0.382, y + 0.907, 0.067, 0.068, 0.064, 0.088)
  for (const h of [0.06, 1.03, 2.13]) w.ledge(c, x, y + h, 1.573, 0.03, 0.033, 0.037)
  for (const u of [-0.774, -0.245, 0.755]) w.ledge(c, x + u, y + 1.074, 0.032, 2.15, 0.039, 0.037)
  if (mint) {
    for (const u of [x - 0.51, x + 0.245])
      for (let j = 0; j < 3; j++)
        for (const sign of [-1, 1])
          w.b.rod(
            c,
            w.pt(u - 0.351 * sign, y + 0.072 + j * 0.68, 0.036),
            w.pt(u + 0.351 * sign, y + 0.75 + j * 0.68, 0.036),
            0.026,
          )
  } else {
    for (const h of [0.537, 1.569]) rosette(w, x + 0.232, y + h, 0.49, 0.04, c, near)
    for (const sign of [-1, 1])
      w.b.rod(c, w.pt(x - 0.761, y + 1.03, 0.039), w.pt(x - 0.256, y + 1.03 + sign * 0.944, 0.039), 0.022)
  }
  parts.push(volume(w, x, 0, 1.585, 0.036, y - 0.14, y + 2.14))
  w.ledge(black, x - 0.96, y + 1.682, 0.223, 0.132, 0.061, 0.053)
  if (!cream && !mint && !red) {
    w.ledge(black, x - 0.96, y + 1.986, 0.179, 0.252, 0.144, 0.087)
    w.face('flat', 0xffe6bc, x - 1.019, y + 1.903, 0.118, 0.143, 0.171)
  }
}

function approach(w: Wall, x: number, y: number, width: number, access?: Access) {
  const l = x - width / 2,
    r = x + width / 2
  w.ledge(pavement, x, y - 0.248, width, 0.496, 0.77, 0.385)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, 0.385), width, 0.2, 0.77, w.yaw))
  const limit = (u: number) => {
    const [X, Z] = point(w, u, 0)
    return -((X + 913.11) * 163.32 + (Z - 5553.65) * 37.78) / Math.hypot(163.32, 37.78) - 5.92
  }
  const run = Math.min(limit(l), limit(r))
  const at = (u: number, j: number) => {
    const t = j / 6,
      d = 0.77 + t * (run - 0.77)
    const ground = w.b.at(...point(w, u, d)) + 0.045
    return w.pt(u, Math.max(y * (1 - t) + ground * t, ground), d)
  }
  for (let j = 0; j < 6; j++) {
    w.b.quad('flat', pavement, at(l, j), at(l, j + 1), at(r, j + 1), at(r, j))
    if (j === 2 || j === 4) w.b.rod(0x938879, at(l, j), at(r, j), 0.017)
  }
  // The left edge of the garage is downhill from the level sill.
  w.b.triangle('flat', pavement, at(l, 0), w.pt(l, y - 0.486, 0.77), at(l, 6))
}

export function bernalNext7(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { p } = item,
    id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, side, roof, edge, paint, base, entry, sill, drive, slab } = homes[id]
  if (p.length !== (id === '0096560' ? 4 : 6) || p[0][0] !== first[0] || p[0][1] !== first[1]) return
  const ring = [...p.slice(side), ...p.slice(0, side)]
  const g = new Wall(b, ...ring[0], ...ring[1]),
    parts: Part[] = []
  const l = entry - 0.8,
    r = entry + 0.8
  shell(
    b,
    parts,
    [ring[0], point(g, l, 0), point(g, l, -0.77), point(g, r, -0.77), point(g, r, 0), ...ring.slice(1)],
    item.base - 1,
    roof,
    base,
  )
  const ceiling = roof - 2.97
  const out = edge - 0.386
  const faces = bay(
    g,
    [
      [0, 0],
      [0, out],
      [g.len, out],
      [g.len, 0],
      [r, 0],
      [r, -0.77],
      [l, -0.77],
      [l, 0],
    ],
    ceiling,
    roof,
    paint,
    parts,
  )
  const f = faces[1]
  f.ledge(id === '0096560' ? 0xd1bd9f : ivory, f.len / 2, roof - 0.129, f.len + 0.065, 0.237, 0.459, 0.156)
  f.ledge(0x717674, f.len / 2, roof - 0.015, f.len + 0.075, 0.043, 0.487, 0.149)
  parts.push(volume(g, g.len / 2, edge - 0.205, g.len, 0.41, roof - 0.234, roof))
  windows(f, id, near)
  if (id === '0096560') {
    gallery(f, roof, near)
    for (let i = 0; i < 3; i++) {
      const d = 0.64 + 1.22 * i,
        h = sill + 0.86 - i * 0.355
      g.ledge(0xe8e2d1, 7.36, h - 0.69, 0.28, 1.38, 1.22, d)
      g.ledge(ivory, 7.36, h, 0.31, 0.063, 1.22, d)
      parts.push(volume(g, 7.36, d, 0.28, 1.22, h - 1.38, h + 0.031))
    }
    shrub(g, 0.26, 0.59, 1.36)
    g.ledge(0x974f3c, 0.265, 22.18, 0.51, 0.372, 1.37, 0.685)
    parts.push(volume(g, 0.265, 0.685, 0.51, 1.37, 21.994, 22.366))
  }
  if (id === '0095108' && near) {
    clapboard(faces[2], roof, 0x787665)
    clapboard(new Wall(b, ...ring[1], ...ring[2]), roof, 0x787665)
  }
  garage(g, id, near)
  entrance(g, id, parts, near)
  approach(g, entry, sill, 1.56, near ? route : undefined)
  approach(g, drive, slab, 4.93, near ? route : undefined)
  return recordProfile(item, parts)
}
