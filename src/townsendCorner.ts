import type { MeshLambertMaterial } from 'three'
import { artwork } from './waterfrontGeometry'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'

const steel = 0x20272a, slate = 0x465159, stone = 0xadb4b4, cap = 0xd0d0c9

// Steel sash windows. Use the same batched surfaces as the shell. At a
// distance only the glass openings remain, without individual muntins.
function sash(w: Wall, x: number, y: number, width: number, h: number, near: boolean,
  cols: number, rows: number, glass: number) {
  w.face('flat', glass, x, y, width, h, 0.035)
  if (!near) return
  if (rows === 6 && cols > 4) {
    // Inset vent panels on the upper sash.
    for (let i = 2; i + 3 < cols; i += 7) {
      const start = x + width * i / cols, size = width * 3 / cols
      w.face('flat', 0x39424a, start, y + h / 3, size, h / 2, 0.05)
      for (const u of [start, start + size]) w.face('flat', steel, u, y + h / 3, 0.065, h / 2, 0.079)
    }
  }
  w.face('flat', 0x191f25, x, y + h - 0.11, width, 0.11, 0.049)
  for (let i = 0; i <= cols; i++) {
    const t = i % 4 === 0 ? 0.06 : 0.028
    w.face('flat', steel, x + (width - t) * i / cols, y, t, h, 0.064)
  }
  for (let j = 0; j <= rows; j++) {
    const t = j === rows || !j || rows <= 4 ? 0.073 : 0.032
    w.face('flat', steel, x, y + (h - t) * j / rows, width, t, 0.066)
  }
  w.ledge(0x757b79, x + width / 2, y - 0.042, width + 0.1, 0.084, 0.13, 0.048)
}

// 101 Townsend. The former four-floor extrusion hid the loading bays
// facing Second and put an apartment door at the wrong end of Townsend.
export function townsendCorner(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0002572' || p.length !== 4 || p[2][0] !== 1419.52 || p[2][1] !== 1526.32) return
  const parts: Part[] = []
  shell(b, parts, p, lot.base - 1, lot.top, stone, 0x989997)
  for (const i of [0, 1, 2]) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    const count = i === 2 ? 4 : i === 1 ? 8 : 5
    const pitch = w.len / count
    w.face('flat', slate, 0, lot.base - 1, w.len, 5.68, 0.012)
    w.ledge(cap, w.len / 2, 18.99, w.len, 0.24, 0.32, 0.055)
    w.ledge(0x959b9c, w.len / 2, 10.96, w.len, 0.2, 0.31, 0.055)
    if (near) {
      w.face('flat', 0x626a6b, 0, 10.69, w.len, 0.17, 0.03)
      w.ledge(0x828989, w.len / 2, 18.56, w.len, 0.13, 0.2, 0.06)
    }
    for (let j = 0; j < count; j++) {
      const mid = (j + 0.5) * pitch, width = pitch - (i === 2 ? 1.38 : 1.59)
      for (let floor = 0; floor < 2; floor++) {
        sash(w, mid - width / 2, 11.38 + 3.64 * floor, width, 2.62, near && i !== 0,
          i === 2 ? 16 : 9, 6, [0x515d66, 0x464948, 0x596776, 0x647484][(j % 2) + 2 * floor])
      }
      if (i === 0) continue
      const garage = i === 1 && j < 2
      const entry = (i === 2 && j === 3) || (i === 1 && j === 6)
      const low = entry ? 5.23 : garage ? 6.54 : 6.16
      const span = i === 2 ? 4.74 : 2.99
      sash(w, mid - span / 2, low, span, 9.71 - low, near, garage ? 3 : 4,
        garage ? 6 : 3, garage ? 0xa3b3b4 : entry ? 0x272c32 : 0x3b4449)
      if (near && entry) {
        w.ledge(steel, mid, 9.51, span + 0.39, 0.15, 1.24, 0.54)
        w.ledge(0x77828a, mid, 9.64, span + 0.39, 0.1, 1.24, 0.54)
        const [x, , z] = w.pt(mid, 0)
        const sill = b.at(x, z) + 0.16
        w.face('flat', 0x424953, mid - 0.92, sill, 1.84, 2.48, 0.08)
        for (const dx of [-0.92, 0, 0.92]) w.ledge(steel, mid + dx, sill + 1.24, 0.07, 2.48, 0.07, 0.13)
        for (const sign of [-1, 1]) w.ledge(0xc6bd9e, mid + sign * 0.12, sill + 1.1, 0.038, 0.59, 0.07, 0.15)
      }
      if (near && garage) {
        w.ledge(steel, mid, 6.38, span + 0.16, 0.27, 0.28, 0.13)
        w.ledge(0xe1aa36, mid - 1.72, 5.85, 0.11, 1.2, 0.11, 0.5)
      }
    }
    if (near && i === 2) {
      if (typeof document !== 'undefined') {
        const key = artwork(b, 'townsend101', 512, 96, g => {
          g.textAlign = 'center'
          g.fillStyle = '#18232d'
          g.font = 'bold 44px Arial'
          g.fillText('C L O U D F L A R E', 295, 40, 400)
          g.fillStyle = '#e88434'
          g.beginPath()
          g.arc(56, 37, 26, Math.PI, 2 * Math.PI)
          g.fill()
          g.fillRect(18, 31, 70, 10)
          g.font = 'bold 23px Arial'
          g.fillStyle = '#f6f4e9'
          g.fillText('101 TOWNSEND', 135, 91)
        })
        owned.push(b.materials[key] as MeshLambertMaterial)
        w.face(key, 0xffffff, w.len - 6.77, 9.67, 6.24, 1.11, 0.23)
      }
      // Blade sign at the intersection.
      w.ledge(0xb77026, 0.46, 15.3, 0.06, 4.22, 1.04, 0.64)
      for (const y of [13.14, 17.46]) w.ledge(steel, 0.46, y, 0.07, 0.07, 1.26, 0.63)
    }
  }
  // The lane between the loading doors and 0005658 has a steel gate,
  // set back from the sidewalk. Keep the walking barrier at both scales.
  const gate = new Wall(b, 1445.16, 1562.22, ...p[1])
  const base = b.at(gate.x, gate.z)
  parts.push(volume(gate, gate.len / 2, -0.46, gate.len, 0.1, base, base + 2.82))
  for (const h of [0.21, 2.71]) gate.ledge(steel, gate.len / 2, base + h, gate.len, 0.1, 0.1, -0.46)
  const bars = near ? 38 : 9
  for (let i = 0; i <= bars; i++) {
    const width = i % 19 === 0 ? 0.12 : 0.042
    gate.face('flat', steel, i / bars * (gate.len - width), base, width, 2.82, -0.46)
  }
  return recordProfile(lot, parts)
}
