import { type Batch, type Point, type V, Wall, random } from './geometry'

// 2700 Sloat. The survey ring includes shade structures, along with the shop.
// u runs along Sloat and v increases from Wawona toward the front gable.
const angle = 0.103
const c = Math.cos(angle), s = Math.sin(angle)
const point = (u: number, v: number): Point => [-9191.74 + u * c - v * s, 4836.93 + u * s + v * c]
const rect = (x: number, z: number, w: number, d: number) =>
  [point(x, z), point(x, z + d), point(x + w, z + d), point(x + w, z)]
const metal = 0x254d44, trim = 0x27332f, beam = 0x665947
const y = 10.26
const eave = y + 3.65, peak = y + 8.36
const pt = (u: number, v: number, h: number): V => {
  const [x, z] = point(u, v)
  return [x, h, z]
}

export function sloatGarden(b: Batch, near: boolean) {
  const shop = rect(-14.4, -8.2, 18.8, 36.7)
  const parts = [{ p: shop, base: y - 2, top: peak }]
  const box = (color: number, u: number, v: number, h: number, w: number, d: number, height: number) =>
    b.box(color, ...pt(u, v, h), w, height, d, -angle)
  const ground = (u: number, v: number) => b.at(...point(u, v))
  for (let i = 0; i < shop.length; i++) {
    const w = new Wall(b, ...shop[i], ...shop[(i + 1) % shop.length])
    w.face('flat', 0xb1815d, 0, y - 2, w.len, eave - y + 2)
    if (i % 2 === 0) {
      if (near) for (let u = 1.5; u < w.len; u += 3.6) {
        w.face('flat', trim, u - 1.1, y + 1.55, 2.2, 1.68, 0.02)
        for (const du of [-1.03, 0.03]) w.face('flat', 0x445659, u + du, y + 1.62, 1, 1.54, 0.04)
      }
      continue
    }
    const mid = w.len / 2
    b.triangle('flat', 0xb1815d, w.pt(0, eave), w.pt(w.len, eave), w.pt(mid, peak))
    if (!near) continue
    // The brick pier divides the two glazed triangles. Each light follows the rake.
    for (let j = -5; j < 5; j++) {
      const a = j * 1.44 + (j === 0 ? 0.31 : 0.05)
      const d = (j + 1) * 1.44 - (j === -1 ? 0.31 : 0.05)
      const head = (x: number) => w.pt(mid + x, peak - 0.37 - Math.abs(x) * 0.5, 0.05)
      w.face('flat', 0x2b4142, mid + a, y + 2.52, d - a, 1.67, 0.05)
      b.quad('flat', 0x405859, w.pt(mid + a, y + 4.3, 0.05), w.pt(mid + d, y + 4.3, 0.05), head(d), head(a))
    }
    w.ledge(0x956949, mid, y + 3.95, 0.58, 8.8, 0.32)
    for (const du of [-3.3, 3.3]) {
      w.face('flat', trim, mid + du - 1.35, y - 0.35, 2.7, 3.45, 0.1)
      for (const x of [-1.27, 0.04]) w.face('flat', 0x334644, mid + du + x, y + 0.33, 1.23, 2.66, 0.12)
    }
  }
  for (const side of [-1, 1]) {
    const roof = (u: number, v: number, raise = 0): V => pt(-5 + side * u, v, peak - 0.5 * u + raise)
    const [start, end] = side > 0 ? [-8.6, 28.9] : [28.9, -8.6]
    b.quad('flat', metal, roof(0, start), roof(0, end), roof(9.82, end), roof(9.82, start))
    for (const v of [start, end]) b.rod(metal, roof(0, v), roof(9.82, v), 0.31, 'matte', 'box')
    if (!near) continue
    for (let v = -8.5; v < 28.9; v += 0.62) b.rod(0x396055, roof(0, v), roof(9.82, v), 0.046)
    for (const v of [-4, 4, 12, 20]) {
      const a = v - side * 1.51, d = v + side * 1.51
      b.quad('flat', 0x8a9e96, roof(3, a, 0.1), roof(3, d, 0.1), roof(5.1, d, 0.1), roof(5.1, a, 0.1))
    }
  }

  // The scan has low returns through the rear bays and between the eastern
  // benches. Keep clear paths below the shade frames on both sides of the bend.
  function shade(u0: number, u1: number, v0: number, v1: number, h: number, count: number) {
    const span = (u1 - u0) / count
    for (const v of [v0, v1]) box(beam, (u0 + u1) / 2, v, h, u1 - u0 + 0.25, 0.13, 0.22)
    for (let j = 0; j <= count; j++) {
      const u = u0 + j * span
      for (const v of [v0, v1]) {
        const base = ground(u, v) - 0.15
        box(beam, u, v, (h + base) / 2, 0.14, 0.14, h - base)
        if (near) parts.push({ p: rect(u - 0.07, v - 0.07, 0.14, 0.14), base, top: h })
      }
      box(beam, u, (v0 + v1) / 2, h, 0.16, v1 - v0, 0.18)
    }
    for (let v = v0; v < v1; v += 0.58)
      box(0xb3ac95, (u0 + u1) / 2, v, h + 0.12, u1 - u0, 0.34, 0.07)
  }
  shade(-10.9, 6.5, -19, -8.55, y + 3.72, 4)
  shade(6.5, 25.5, -19, -8.55, y + 4.57, 5)
  shade(4.85, 13, 17, 28.3, y + 3.62, 2)
  if (!near) return parts
  const rand = random(2297)
  const greens = [0x456336, 0x68823e, 0x668c60, 0x294e35]
  function bench(u: number, v: number, count: number) {
    const width = count * 0.71
    const h = ground(u, v) + 0.57
    box(0x836a4d, u, v, h, width, 1.12, 0.15)
    parts.push({ p: rect(u - width / 2, v - 0.56, width, 1.12), base: h - 1, top: h + 0.84 })
    for (const x of [u - width / 2 + 0.2, u + width / 2 - 0.2])
      box(beam, x, v, h - 0.4, 0.15, 0.96, 0.8)
    for (let i = 0; i < count; i++) {
      const x = u - width / 2 + 0.355 + i * 0.71
      const size = 0.4 + rand() * 0.58
      b.post(i % 3 ? 0x453f32 : 0xbb785c, ...pt(x, v, h + 0.07), 0.36, 0.41)
      b.solid('crown', greens[Math.floor(rand() * 4)], ...pt(x, v, h + 0.35 + size / 2), 0.8, size, 0.8, rand() * 5)
    }
  }
  for (let v = -14; v <= 25; v += 3.2) {
    bench(8.9, v, 8)
    bench(18.5, v, 10)
  }
  for (const u of [-7.5, 0]) for (const v of [-12, -15.4]) bench(u, v, 7)

  // Sloat stop. Leave a through route behind the shelter and keep the
  // boarding side open. The sidewalk here is lower than the shop floor.
  const curb = ground(-2.5, 33)
  box(0x655450, -2.5, 33, curb + 2.9, 4.7, 1.78, 0.12)
  box(0xa64e3d, -2.5, 33.9, curb + 2.9, 4.75, 0.08, 0.14)
  for (const u of [-4.64, -2.5, -0.36]) box(0x9d9c90, u, 32.45, curb + 1.35, 0.09, 0.1, 3)
  for (const u of [-3.57, -1.43]) box(0x81948f, u, 32.45, curb + 1.52, 2.05, 0.06, 2.06)
  box(0x747571, -1.43, 32.74, curb + 0.5, 2, 0.48, 0.1)
  for (const u of [-2.23, -0.63]) box(0x555852, u, 32.74, curb + 0.19, 0.1, 0.4, 0.54)
  parts.push({ p: rect(-4.7, 32.4, 4.4, 0.1), base: curb - 0.3, top: curb + 2.9 })
  parts.push({ p: rect(-2.43, 32.5, 2, 0.48), base: curb - 0.3, top: curb + 0.55 })

  // Round canopy on the west side of the gable.
  const tr = ground(-11.5, 30.2)
  b.post(0x644933, ...pt(-11.5, 30.2, tr - 0.2), 4.6, 0.52)
  parts.push({ p: rect(-11.76, 29.94, 0.52, 0.52), base: tr, top: tr + 4.4 })
  for (let i = 0; i < 9; i++) {
    const pos = pt(-11.5 + Math.sin(i * 2.4) * 2.1, 30.2 + Math.cos(i * 2.4) * 1.9, tr + 4.5 + rand() * 1.4)
    b.rod(0x674d3a, pt(-11.5, 30.2, tr + 2), pos, 0.21)
    b.solid('crown', i % 2 ? 0x3c572e : 0x324926, ...pos, 4.7, 4.5, 4.6, i)
  }
  return parts
}
