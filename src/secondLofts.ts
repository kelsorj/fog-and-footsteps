import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'

const cream = 0xe7d6ba, trim = 0xf2e6cf, masonry = 0xb27259, header = 0x934d3c
const steel = 0x24343c, blue = 0x50646d
function pane(w: Wall, mid: number, y: number, width: number, h: number,
  near: boolean, divisions = 2, offset = 0.08, tint = 0x58676f) {
  const x = mid - width / 2
  w.face('flat', steel, x, y, width, h, offset)
  if (!near) return
  w.face('flat', tint, x + 0.1, y + 0.09, width - 0.2, h - 0.18, offset + 0.012)
  for (let i = 1; i < divisions; i++) {
    w.face('flat', steel, x + width * i / divisions - 0.033, y, 0.066, h, offset + 0.03)
  }
  w.face('flat', steel, x, y + h * 0.69, width, 0.065, offset + 0.033)
  w.ledge(steel, mid, y - 0.04, width + 0.08, 0.08, 0.14, offset)
}

function lower(w: Wall, front: boolean, near: boolean) {
  const pitch = w.len / 9
  w.ledge(trim, w.len / 2, 14.01, w.len, 0.26, 0.43, 0.13)
  w.ledge(0xb8a88e, w.len / 2, 13.63, w.len, 0.17, 0.25, 0.1)
  for (let j = 0; j < 9; j++) {
    const mid = (j + 0.5) * pitch
    const index = front ? j : 8 - j
    const garage = front && index === 6
    const sill = index < 3 || front ? 5.42 : 7.58
    if (garage) {
      w.face('flat', 0x42372f, mid - 1.91, 5.48, 3.82, 3.61, 0.06)
      if (near) for (let k = 0; k < 8; k++) w.face('flat', steel, mid - 1.91, 6.1 + k * 0.37, 3.82, 0.05, 0.078)
    } else {
      pane(w, mid, sill, front || index < 3 ? 2.92 : 3.98, 9.32 - sill, near, index < 3 ? 3 : 5, 0.09, 0x485a60)
    }
    pane(w, mid, 10.47, 2.17, 2.26, near, 2, 0.09)
    if (near) {
      w.face('flat', cream, mid - 0.112, 10.37, 0.224, 2.52, 0.21)
      if (front && j > 0) {
        w.ledge(cream, pitch * j, 9.64, 0.45, 7.8, 0.25)
        w.ledge(trim, pitch * j, 13.37, 0.68, 0.29, 0.36)
      }
    }
  }
  const awning = front ? pitch : w.len - pitch
  w.ledge(steel, awning, 10.03, pitch * 1.81, 0.15, 1.73, 0.82)
  if (near) {
    for (const j of [0.5, 1.5]) {
      const u = (front ? j : 9 - j) * pitch
      const [x, , z] = w.pt(u, 0)
      const y = w.b.at(x, z) + 0.18
      w.face('flat', 0x364854, u - 0.93, y, 1.86, 2.37, 0.16)
      for (const dx of [-0.94, 0, 0.94]) w.ledge(steel, u + dx, y + 1.19, 0.07, 2.38, 0.08, 0.18)
      for (const dx of [-0.11, 0.11]) w.ledge(0xb8b8ad, u + dx, y + 1.17, 0.04, 0.48, 0.06, 0.24)
      w.ledge(steel, u, y + 2.34, 1.94, 0.1, 0.11, 0.18)
    }
    for (const sign of [-1, 1]) w.ledge(steel, awning + sign * pitch * 0.75, 10.56, 0.034, 1.04, 0.04, 1.5)
  }
  if (!front) return
  for (const x of [7.8, 27.8]) {
    w.b.quad('flat', cream, w.pt(x - 4.2, 14.11, 0.07), w.pt(x + 4.2, 14.11, 0.07),
      w.pt(x + 1.13, 15.52, 0.07), w.pt(x - 1.13, 15.52, 0.07))
    w.ledge(trim, x, 15.55, 2.4, 0.14, 0.26, 0.04)
  }
}

function upper(w: Wall, front: boolean, near: boolean) {
  const pitch = w.len / 10
  const toWall = (s: number) => front ? s : w.len - s
  w.ledge(header, w.len / 2, 23.02, w.len, 0.2, 0.31)
  for (let i = 0; i < 10; i++) {
    const x = toWall((i + 0.5) * pitch)
    if (i === 0) {
      for (let j = 0; j < 3; j++) pane(w, x, 14.26 + j * 2.74, pitch + 0.04, 2.63, near, 5, 0.19, 0x67818d)
      continue
    }
    if (i === 4 || i === 7) {
      w.face('flat', blue, x - 2.04, 14.22, 4.08, 5.6, 0.123)
      for (let j = 0; j < 2; j++) {
        pane(w, x, 14.46 + j * 2.71, 3.75, 2.37, near, 4, 0.2, 0x58707c)
      }
      w.ledge(header, x, 19.9, 5.3, 0.27, 0.53, 0.11)
    } else {
      for (let j = 0; j < 2; j++) pane(w, x, 14.7 + j * 2.77, 1.5, 1.85, near)
    }
    pane(w, x, 20.58, i === 4 || i === 7 ? 2.68 : 1.54, 1.64, near)
  }
}

// North corner of Second and Townsend. The existing plan traces the
// courtyard returns. Keep them open at both levels. The upper front starts
// about 3 m behind Townsend and 1.5 m behind Second in the laser survey.
export function secondLofts(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0000830' || p.length !== 41 || p[12][0] !== 1425.36 || p[12][1] !== 1491.89) return
  const parts: Part[] = []
  const q = [...p]
  const local = (u: number, v: number): Point => [1425.36 + 0.811 * u - 0.585 * v, 1491.89 - 0.585 * u - 0.811 * v]
  q[11] = local(1.48, 42.15)
  q[12] = local(1.48, 3.14)
  q[13] = local(41.78, 3.14)
  shell(b, parts, p, 4.2, 14.19, cream, 0xbab3a8)
  shell(b, parts, q, 14.19, 23.23, masonry, 0xb5b4b2)
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length
    const a = new Wall(b, ...p[i], ...p[j]), c = new Wall(b, ...q[i], ...q[j])
    if (near && c.len > 1) c.face('brick', 0xffe2cc, 0, 14.19, c.len, 8.9, 0.012, [0, 0, c.len / 2.2, 4.05])
    if (i === 11 || i === 12) {
      lower(a, i === 12, near)
      upper(c, i === 12, near)
      continue
    }
    if (a.len < 3.2) continue
    const n = Math.max(1, Math.floor(c.len / 3.7))
    if (i < 11) {
      if (near) a.face('brick', 0xf6b698, 0, 4.2, a.len, 9.99, 0.023, [0, 0, a.len / 2.2, 4.54])
      else a.face('flat', header, 0, 4.2, a.len, 9.99, 0.023)
    }
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) / n
      for (const y of [9.62, 12.14]) pane(a, x * a.len, y, 1.61, 1.51, near && i < 10)
      for (const y of [14.78, 17.6, 20.46]) pane(c, x * c.len, y, 1.68, 1.72, near && i < 10)
    }
  }
  return recordProfile(lot, parts)
}
