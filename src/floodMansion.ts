// Pacific-Union Club, 1000 California. Dimensions in the district frame.
// DataSF 0001136 includes the open portico and stairs. The 2023 USGS
// returns separate the 107.3 m main roof from the wings near 99 m.
import { Batch, Wall, cell, random, roof, type Building, type Point } from './geometry'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'
import { parked } from './parkedCar'
import { groves } from './trees'

const stone = 0x956852,
  cap = 0xae7c62,
  shade = 0x694939,
  sill = 0x81523e,
  bronze = 0x47766b
const center = -192.52

function opening(w: Wall, u: number, y: number, h: number, crown: boolean, seed: number) {
  const width = h < 2 ? 1.42 : 1.68
  w.ledge(shade, u, y + h / 2, width + 0.42, h + 0.48, 0.19)
  w.face('glass', 0xd2d5cc, u - width / 2, y, width, h, 0.115, cell(16 + (seed % 16)))
  for (const side of [-1, 1]) w.ledge(stone, u + (side * (width + 0.18)) / 2, y + h / 2, 0.18, h + 0.18, 0.21, 0.14)
  w.ledge(cap, u, y - 0.12, width + 0.65, 0.2, 0.47, 0.19)
  w.ledge(sill, u, y + h + 0.16, width + 0.55, 0.33, 0.34, 0.17)
  if (!crown) return
  w.ledge(cap, u, y + h + 0.39, width + 0.94, 0.15, 0.58, 0.17)
  const a = w.pt(u, y + h + 0.96, 0.34)
  for (const sign of [-1, 1]) w.b.rod(cap, a, w.pt(u + sign * 1.31, y + h + 0.43, 0.34), 0.17, 'matte', 'box')
}

function cornice(w: Wall, y: number, rail = true) {
  for (const [dy, ht, d, c] of [
    [-0.65, 0.55, 0.34, sill],
    [-0.31, 0.18, 0.84, shade],
    [-0.1, 0.24, 1.14, cap],
    [0.13, 0.23, 0.56, stone],
  ]) {
    w.ledge(c, w.len / 2, y + dy, w.len + 0.08, ht, d)
  }
  if (!rail) return
  w.ledge(cap, w.len / 2, y + 1.07, w.len + 0.08, 0.16, 0.47)
  const n = Math.ceil(w.len / 0.38)
  for (let j = 0; j < n; j++) w.ledge(stone, (j * w.len) / n, y + 0.62, j % 14 ? 0.17 : 0.58, 0.8, 0.3)
}

function terrace(b: Batch, world: Walker) {
  const front = new Wall(b, -209.73, -31.42, -175.35, -31.42)
  // The stair is open above its cheek walls. Only the gate at the sidewalk
  // blocks the public approach. A second, recessed door closes the porch.
  const floor = 91.97
  const lo = b.at(center, -14.65) + 0.15
  for (let i = 0; i < 22; i++) {
    const y = lo + ((floor - lo) * (i + 1)) / 22
    const z = -14.72 - (i + 0.5) * 0.42
    b.box(stone, center, y - 2.6, z, 5.32, 5.2, 0.424)
    b.box(cap, center, y - 0.03, z + 0.19, 5.32, 0.06, 0.07)
    world.box(center, y - 2.6, z, 5.32, 5.2, 0.42)
  }
  b.box(sill, center, floor - 3, -27.3, 15.64, 6, 8.33)
  world.box(center, floor - 3, -27.3, 15.64, 6, 8.33)
  for (const side of [-1, 1]) {
    const x = center + side * 2.9
    for (let i = 0; i < 3; i++) {
      const y = lo + 2.34 + i * 1.37
      b.box(sill, x, y - 3.4, -16.25 - i * 3, 0.72, 6.8, 3.04)
      b.box(cap, x, y, -16.25 - i * 3, 0.86, 0.18, 3.06)
    }
    b.post(shade, x, 93, -23.8, 1.65, 0.19)
    b.solid('ball', 0xffedcd, x, 94.88, -23.8, 0.51, 0.63, 0.51)
  }
  front.ledge(0x412b25, front.len / 2, 94.6, 5.1, 5.35, 0.22, 0.02)
  for (const side of [-1, 1]) {
    const u = front.len / 2 + side * 0.89
    front.ledge(shade, u, 93.85, 1.74, 3.75, 0.2, 0.19)
    front.face('glass', 0x999189, u - 0.73, 93.07, 1.46, 2.33, 0.31, cell(58))
  }
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 14
    // A glazed fanlight and thin radial dividers sit inside the arch.
    const arc = (angle: number) =>
      front.pt(front.len / 2 + 1.81 * Math.cos(angle), 95.54 + 1.81 * Math.sin(angle), 0.21)
    const pivot = front.pt(front.len / 2, 95.54, 0.21)
    b.triangle('flat', 0x67726f, pivot, arc(a), arc(a + Math.PI / 14))
    if (i % 2 === 0) b.rod(0x362b23, pivot, arc(a), 0.075)
    front.b.rod(
      stone,
      front.pt(front.len / 2 + 1.96 * Math.cos(a), 95.54 + 1.96 * Math.sin(a), 0.23),
      front.pt(front.len / 2 + 1.96 * Math.cos(a + Math.PI / 14), 95.54 + 1.96 * Math.sin(a + Math.PI / 14), 0.23),
      0.32,
      'matte',
      'box',
    )
  }
  for (const dx of [-7.23, -2.74, 2.74, 7.23]) {
    for (const z of [-25.69, -30.8]) {
      b.box(stone, center + dx, 95.31, z, 0.74, 6.76, 0.74)
      for (const dy of [0, 0.33, 5.98, 6.36]) b.box(cap, center + dx, floor + dy, z, 1.12, 0.25, 1.12)
    }
  }
  b.box(stone, center, 98.42, -28.02, 16.5, 0.88, 7.1)
  cornice(new Wall(b, center - 8.23, -24.61, center + 8.23, -24.61), 98.89)
  // Projecting central parapet above the three entrance bays.
  b.box(stone, center, 103.92, -31.05, 11.18, 8.91, 0.91)
  const attic = new Wall(b, center - 5.6, -30.55, center + 5.6, -30.55)
  for (const u of [2.12, 5.6, 9.08]) opening(attic, u, 100.21, 3.74, true, 3)
  for (const u of [0.38, 10.82]) {
    for (let j = 0; j < 18; j++)
      attic.ledge(j % 2 ? stone : cap, u, 100.03 + j * 0.43, j % 2 ? 0.92 : 0.66, 0.412, 0.44)
  }
  attic.ledge(sill, 5.6, 105.01, 11.2, 0.23, 0.41)
  attic.ledge(cap, 5.6, 105.25, 11.2, 0.22, 0.67)
  cornice(attic, 108.42)
  b.post(0xbeb2a0, center, 99, -30.75, 18.85, 0.124)
  for (let j = 0; j < 13; j++)
    b.box(j % 2 ? 0xf3e9d5 : 0x9d3832, center - 1.46, 117.75 - j * 0.114, -30.74, 2.94, 0.115, 0.04)
  b.box(0x303e58, center - 0.62, 117.4, -30.74, 1.26, 0.8, 0.064)
}

function grounds(b: Batch, world: Walker, lot: Building) {
  // DataSF curb 62 runs from x -223.8 to -224.0 on Cushman.
  // Leave a clear sidewalk outside the hedge and corner pier caps.
  const west = -222.2
  const nw: Point = [west, -95.85],
    ne: Point = [-157.87, -95.85],
    se: Point = [-157.87, -14.67],
    sw: Point = [west, -14.67]
  // Low brownstone plinth, patterned bronze panels and square piers.
  function fence(a: Point, d: Point, n: number, solid = false) {
    const w = new Wall(b, ...a, ...d)
    const step = w.len / n
    for (let i = 0; i <= n; i++) {
      const u = i * step,
        [x, , z] = w.pt(u, 0)
      const ground = b.at(x, z)
      const gate = (z > -15 && Math.abs(x - center) < 4) || (z < -95 && x < -218)
      const top = ground + (gate ? 2.79 : 2.31)
      if (!solid || i === 0 || i === n) {
        w.ledge(sill, u, top - 1.54, 0.88, 3.08, 0.87)
        w.ledge(cap, u, top - 0.32, 1.05, 0.17, 1.07)
        w.ledge(stone, u, top, 1.13, 0.2, 1.11)
      }
      if (!i) continue
      const p = u - step / 2,
        [mx, , mz] = w.pt(p, 0),
        y = b.at(mx, mz)
      if (z < -95 && mx < -218) {
        // Paired leaves at the motor court have a solid lower kick plate.
        w.face('clubFence', 0x2a3932, u - step, y + 0.43, step, 1.69, 0, [0, 0, 6, 1])
        w.ledge(0x293931, p, y + 0.28, step, 0.56, 0.11)
        for (const h of [0.57, 1.72, 2.11]) w.ledge(0x304238, p, y + h, step, 0.095, 0.14)
        w.ledge(0x293931, p, y + 1.1, 0.12, 2.2, 0.18)
        continue
      }
      w.ledge(solid ? 0x354824 : stone, p, y - 0.54, step, solid ? 5.6 : 3, 0.51)
      if (solid) {
        // Follow the grade in short sections, with the ivy facing the lane.
        const vine = random(1136 + i)
        for (let k = 0; k < 11; k++) {
          const at = u - step + ((k + 0.5) * step) / 11
          const [x, , z] = w.pt(at, 0)
          const ground = b.at(x, z)
          for (let row = 0; row < 3; row++) {
            const size = 1.06 + vine() * 0.42
            const color = row === 2 && vine() < 0.28 ? 0x9d6238 : vine() < 0.5 ? 0x5d823c : 0x79954e
            w.face(
              'leaves',
              color,
              at - size / 2 + vine() * 0.24 - 0.12,
              ground + row * 0.65 - 0.09 + vine() * 0.19,
              size,
              size,
              0.29 + vine() * 0.16,
            )
          }
        }
        continue
      }
      w.ledge(cap, p, y + 1, step, 0.17, 0.68)
      w.face('clubFence', bronze, u - step, y + 1.06, step, 0.83, 0, [0, 0, Math.round(step / 1.17), 1])
      w.ledge(bronze, p, y + 1.91, step, 0.073, 0.095)
    }
    world.wall([a, d], 85, 93)
  }
  const left: Point = [center - 2.86, sw[1]],
    right: Point = [center + 2.86, sw[1]]
  fence(sw, left, 6)
  fence(right, se, 6)
  fence(se, ne, 13)
  fence(ne, nw, 11)
  fence(nw, sw, 12, true)
  new Wall(b, ...left, ...right).face('clubFence', 0x272721, 0, 87.9, 5.72, 1.19, 0.05, [0, 0, 9, 1])
  world.box(center, 88.63, sw[1], 5.72, 1.72, 0.14)
  // The Sacramento side is a paved motor court with a service gate
  // near Cushman. Keep the stalls behind the rail, off the sidewalk.
  const w = new Wall(b, -158, -95.85, -224, -95.85)
  const site = { w, lot, near: true, owned: [], parts: [] }
  const paints = [0xe2e1d9, 0x4f5662, 0x701f26, 0x354354, 0x21272e, 0xb2b4b2]
  for (const [j, u] of [5.7, 8.6, 14.4, 17.3, 20.2, 25.9, 43.4, 46.3, 49.2, 55].entries()) {
    const [x, , z] = w.pt(u, 0, -3.32)
    const y = b.at(x, z) + 0.11
    parked(site, u, -3.32, y, paints[j % paints.length])
    world.box(x, y + 0.77, z, 1.83, 1.36, 4.35)
  }
  const r = random(1136)
  for (const [x, z, span, depth, h] of [
    [-208, -18, 22, 4, 1.35],
    [-172, -18, 22, 4, 1.35],
    [-161, -46, 1.9, 21, 1.4],
    [-189, -84.2, 18, 2, 1.7],
    [-220.17, -53, 1.2, 66, 2.55],
    [-161, -80, 2, 19, 1.18],
  ]) {
    const y = b.at(x, z)
    b.box(0x394523, x, y + 0.26, z, span, h, depth)
    for (let i = 0; i < Math.max(span, depth) * 1.6; i++) {
      const u = x + (r() - 0.5) * span,
        v = z + (r() - 0.5) * depth
      b.solid('crown', r() < 0.45 ? 0x4d642c : 0x57733b, u, b.at(u, v) + h * 0.56, v, 2 + r(), h, 2 + r(), r() * 4)
    }
  }
  // The two clipped crowns stand just behind the front fence. Use the
  // same leaf atlas and draw batch as the park trees.
  for (const x of [center - 8.94, center + 8.94]) {
    const z = -17.65,
      y = b.at(x, z)
    b.post(0x59402d, x, y, z, 3.13, 0.27)
    world.box(x, y + 1.6, z, 0.28, 3.2, 0.28)
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4,
        h = 2 * r() - 1,
        d = Math.sqrt(1 - h * h) * 2.08
      const cx = x + d * Math.sin(a),
        cz = z + d * Math.cos(a),
        cy = y + 3.84 + h * 1.92
      const w = 1.04 + r() * 0.53
      const pt = (side: number, up: number): [number, number, number] => [
        cx + side * Math.cos(a) * w,
        cy + up * w,
        cz - side * Math.sin(a) * w,
      ]
      b.quad('leaves', r() < 0.5 ? 0x628244 : 0x769249, pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), undefined, 0.69)
    }
  }
  groves(b, world, [
    [-212, -24, 1.95],
    [-170, -24, 1.93],
    [-160, -92, 1.25],
    [-221.34, -86.4, 2.13],
    [-220.5, -74, 1.29],
    [-218.4, -25, 1.56],
  ])
}

export function floodMansion(b: Batch, world: Walker, lot: Building) {
  const parts: { p: Point[]; base: number; top: number }[] = []
  function shell(p: Point[], top: number, facade: (w: Wall, i: number) => void) {
    const base = 85.7
    parts.push({ p, base, top })
    world.wall(p, base, top)
    roof(b, p, top, 0x999089, 'roof')
    p.forEach(([x, z], i) => {
      const w = new Wall(b, x, z, ...p[(i + 1) % p.length])
      w.face('stucco', stone, 0, base, w.len, top - base, 0, [0, 0, w.len / 5, (top - base) / 5], 0.61)
      for (const y of [91.69, 92.08]) w.ledge(y < 92 ? shade : cap, w.len / 2, y, w.len + 0.04, 0.23, 0.68)
      facade(w, i)
    })
  }
  shell(
    [
      [-175.4, -72.2],
      [-209.8, -72.2],
      [-209.8, -31.42],
      [-175.4, -31.42],
    ],
    107.3,
    (w, i) => {
      cornice(w, 107.3)
      w.ledge(shade, w.len / 2, 99.11, w.len, 0.39, 0.74)
      w.ledge(cap, w.len / 2, 99.47, w.len, 0.21, 0.91)
      for (const u of [0.59, w.len - 0.59]) {
        for (let j = 0; j < 32; j++) w.ledge(j % 2 ? stone : cap, u, 92.43 + j * 0.43, j % 2 ? 1.34 : 1.06, 0.413, 0.44)
      }
      const side = i % 2 === 1
      const bays = side ? 10 : 9
      for (let j = 0; j < bays; j++) {
        const u = 2.91 + ((w.len - 5.82) * j) / (bays - 1)
        if (!(
          (i === 2 && Math.abs(j - 4) <= 1) ||
          (i === 0 && u > 4.8 && u < 21.7) ||
          (side && Math.abs(w.pt(u, 0)[2] + 48.2) < 7.9)
        ))
          opening(w, u, 93.27, 3.82, false, j)
        if (i === 2 && Math.abs(j - 4) <= 1) continue
        opening(w, u, 100.21, 3.74, true, j + 3)
        opening(w, u, 105.13, 1.18, false, j + 7)
      }
    },
  )
  for (const sign of [1, -1]) {
    const x = sign > 0 ? -175.4 : -209.8
    const inset = sign > 0 ? 5.82 : 5.14
    const p: Point[] = [[x, -48.22 + sign * 7.46]]
    for (let j = 0; j <= 16; j++) {
      const a = (j * Math.PI) / 16
      p.push([x + sign * (inset + 7.39 * Math.sin(a)), -48.22 + sign * 7.46 * Math.cos(a)])
    }
    p.push([x, -48.22 - sign * 7.46])
    shell(p, 99.04, (w, i) => {
      if (i === p.length - 1) return
      cornice(w, 99.04, false)
      w.ledge(stone, w.len / 2, 99.65, w.len + 0.13, 1.03, 0.45)
      w.ledge(cap, w.len / 2, 100.22, w.len + 0.16, 0.15, 0.65)
      if (i === 0 || i === 17) opening(w, w.len / 2, 93.43, 4.2, true, i)
    })
    for (let j = 0; j < 5; j++) {
      const a = ((j + 0.5) * Math.PI) / 5
      const u = x + sign * (inset + 7.39 * Math.sin(a)),
        v = -48.22 + sign * 7.46 * Math.cos(a)
      const dx = sign * Math.cos(a) * 1.45,
        dz = -sign * Math.sin(a) * 1.45
      opening(new Wall(b, u - dx, v - dz, u + dx, v + dz), 1.45, 93.38, 4.13, true, j)
    }
  }
  shell(
    [
      [-180.36, -82.18],
      [-196.84, -82.18],
      [-196.84, -72.2],
      [-180.36, -72.2],
    ],
    98.66,
    (w, i) => {
      if (i === 2) return
      cornice(w, 98.66)
      const count = i === 0 ? 4 : 2
      for (let j = 0; j < count; j++) opening(w, (w.len * (j + 0.5)) / count, 93.24, 4.04, true, j)
    },
  )
  terrace(b, world)
  grounds(b, world, lot)
  recordProfile(lot, parts)
}
