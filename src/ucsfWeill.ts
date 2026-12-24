// Fourth Street. Absolute roof levels from USGS CA_SanFrancisco_1_B23.
// The screened wings flank an inset glazed atrium. Keep all of this in
// the waterfront batch, sharing the existing shell and collision ring.
import { Wall, white, type Batch, type Point } from './geometry'
import { campusPoint } from './koretQuad'
import { lettering, top } from './waterfrontGeometry'

export function weillBuilding(b: Batch, p: Point[], ground: number, roof: number) {
  const pale = 0xeaeae4,
    silver = 0xb4c0c1,
    dark = 0x284651
  const deck = 33.02
  top(b, p, deck, 0xb7babe, 'roof')
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[(i + 1) % p.length], ...p[i])
    const front = i === 7 || i === 11,
      atrium = i === 9
    const n = Math.round(w.len / 1.55)
    w.face('flat', dark, 0, ground - 2, w.len, deck - ground + 2)
    for (let story = 0; story < 6; story++) {
      const y = 6 + story * 4.5
      w.face('flat', story === 0 ? 0x24434b : story % 2 ? 0x527680 : 0x466675, 0, y, w.len, 4.37, 0.018)
      w.face('flat', atrium ? silver : pale, 0, y + 3.74, w.len, atrium ? 0.09 : 0.75, 0.054)
      w.face('flat', 0x72929c, 0, y + 2.86, w.len, 0.86, 0.025)
    }
    for (let j = 0; j <= n; j++) {
      const u = (j * w.len) / n
      w.face('flat', silver, u - 0.043, ground, 0.086, deck - ground, 0.077)
      if (!atrium && j % 4 === 0) w.ledge(pale, u, 19.5, 0.28, 27, 0.29, 0.11)
    }
    w.ledge(pale, w.len / 2, deck + 0.5, w.len, roof - deck + 0.1, 0.35, 0.12)
    if (front) {
      // Vertical blades at the two west screens. Deep returns read from
      // oblique approaches without transparency or another lighting pass.
      for (let j = 0; j < n * 3; j++) w.ledge(pale, ((j + 0.5) * w.len) / (n * 3), 22.84, 0.145, 22.49, 0.67, 0.59)
      for (let k = 0; k < 5; k++) w.ledge(pale, w.len / 2, 11.64 + k * 4.5, w.len, 0.22, 0.85, 0.45)
      for (let j = 1; j < n; j += 2) w.ledge(silver, (j * w.len) / n, 7.9, 0.14, 7.35, 0.56, 0.46)
    } else if (atrium) {
      const mid = w.len / 2
      w.ledge(0x9b714a, mid, 10.35, w.len + 0.1, 0.32, 12.4, 6.2)
      for (let j = 1; j < 34; j++) w.ledge(0x714932, (j * w.len) / 34, 10.18, 0.045, 0.055, 12.4, 6.2)
      w.ledge(pale, mid, 10.56, w.len + 0.1, 0.74, 0.4, 12.29)
      for (const u of [1.1, w.len - 1.1]) {
        for (const depth of [6.5, 10.75]) {
          const [x, , z] = w.pt(u, 0, depth)
          b.post(silver, x, ground - 0.4, z, 10.64 - ground, 0.29)
        }
      }
      for (const u of [mid - 2.43, mid, mid + 2.43]) {
        w.ledge(silver, u, ground + 1.56, 2.38, 3.12, 0.22, 0.22)
        for (const dx of [-0.55, 0.55]) w.face('flat', dark, u + dx - 0.51, ground + 0.12, 1.02, 2.88, 0.36)
      }
      const sign = lettering(b, 'ucsf-weill', 'Joan and Sanford I. Weill Neurosciences Building', '#213943', '#ebece7')
      w.face(sign, white, 0.6, 10.24, w.len - 1.2, 0.64, 12.52)
    }
  }
  const box = (c: number, u: number, v: number, w: number, d: number, y: number, h: number) => {
    const [x, z] = campusPoint(u, v)
    b.box(c, x, y + h / 2, z, w, h, d, -Math.atan2(12, 146.15))
  }
  for (const [v, end, riser] of [
    [21, 46, 41],
    [61, 91, 66],
  ]) {
    box(0xa9afb0, 203, (v + end) / 2, 42, end - v, deck, 4.33)
    for (let j = 1; j < 9; j++) box(0xcbd0d0, 203, (v + end) / 2, 42.13, end - v + 0.12, deck + j * 0.46, 0.1)
    box(0x919b9c, 189, riser, 4.7, 5, 37.35, 6.45)
    box(0x667276, 189, riser, 4.85, 5.14, 43.58, 0.26)
  }
  box(0x688794, 201, 53.5, 52, 5, deck, 0.84)
  for (let u = 175; u <= 227; u += 2) box(silver, u, 53.5, 0.1, 5.25, deck, 0.92)
}
