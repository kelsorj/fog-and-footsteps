import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork, lettering } from './waterfrontGeometry'

const bronze = 0x49483e, dark = 0x232729, clay = 0xd69771, pale = 0xddd9cf

function label(w: Wall, owned: MeshLambertMaterial[], key: string, text: string, x: number, y: number, width: number, h: number, depth: number) {
  const material = lettering(w.b, key, text, '#ede9da')
  owned.push(w.b.materials[material] as MeshLambertMaterial)
  w.face(material, 0xffffff, x - width / 2, y, width, h, depth)
}

function panes(w: Wall, x: number, y: number, width: number, h: number, near: boolean, n: number, out: number, tint = 0x41565b) {
  const left = x - width / 2
  w.face('flat', tint, left, y, width, h, out)
  if (!near) return
  w.face('flat', 0x829393, left, y + h * 0.73, width, h * 0.27, out + 0.01)
  for (let i = 0; i <= n; i++) w.face('flat', dark, left + width * i / n - 0.04, y, 0.08, h, out + 0.026)
  for (const r of [0, 0.73, 1]) w.face('flat', dark, left, y + h * r - 0.04, width, 0.08, out + 0.028)
}

// The old footprint stops at a two-storey roof. The surveyed hotel steps
// down behind King Street, with a taller plant enclosure above the terrace.
export function hotelVia(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0004743' || p.length !== 6 || p[0][0] !== 1345.64 || p[0][1] !== 1635.77) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[1], ...p[2])
  shell(b, parts, p, 3.9, 30.8, clay)
  const side = new Wall(b, ...p[0], ...p[1])
  const tower = [point(side, 7.6, 0), ...p.slice(1, 5), [p[4][0] + (p[5][0] - p[4][0]) * 0.64,
    p[4][1] + (p[5][1] - p[4][1]) * 0.64] as [number, number]]
  shell(b, parts, tower, 30.8, 41.45, clay, 0xb6aba1)
  shell(b, parts, volume(w, 11.4, -24, 8, 5.5, 0, 0).p, 41.45, 43.8, 0xb8afa3)
  const floor = b.at(...point(w, 9, 0.55)) + 0.12
  const sill = 10.87
  w.face('flat', bronze, 0, floor - 0.48, w.len, sill - floor + 0.48, 0.035)
  const edges = [0, 5.37, 12.8, w.len]
  for (let j = 0; j < 3; j++) {
    const x = (edges[j] + edges[j + 1]) / 2
    const width = edges[j + 1] - edges[j]
    panes(w, x, floor, width - 0.33, sill - floor, near, 4, 0.08, 0x4c5954)
    w.ledge(clay, x, 26.04, width - 0.14, 30.51, 0.72, 0.34)
    if (j) w.face('flat', pale, x - width / 2 + 0.59, 11.41, width - 1.18, 29.46, 0.724)
    if (near) {
      for (let i = 0; i < 65; i++) w.face('flat', 0xbf8564, x - width / 2 + 0.09, 10.94 + i * 0.46, width - 0.18, 0.02, 0.713)
      w.ledge(clay, edges[j + 1] - 0.42, (floor + sill) / 2, 0.85, sill - floor + 0.81, 0.48, 0.19)
    }
    for (let i = 0; i < 10; i++) {
      const y = 11.54 + i * 3
      const count = j ? 2 : 1
      for (let k = 0; k < count; k++) {
        const mid = x + (k - (count - 1) / 2) * 3
        const span = j ? 2.13 : 4.02
        panes(w, mid, y, span, 1.98, near, 2, 0.77)
        if (near) w.ledge(dark, mid, y + 2.09, span + 0.22, 0.075, 0.74, 1.09)
      }
    }
  }
  const entry = 8.46
  panes(w, entry, floor, 2.63, 2.65, near, 2, 0.17, 0x353937)
  w.ledge(bronze, entry, floor + 2.74, 3.36, 0.14, 0.48, 0.3)
  w.face('flat', bronze, 15.5, floor - 0.26, 3.55, 3.43, 0.19)
  if (near) {
    for (let k = 0; k < 22; k++) w.face('flat', 0x8a887e, 15.63, floor + 0.12 + k * 0.13, 1.96, 0.06, 0.23)
    for (const x of [entry - 0.15, entry + 0.15]) w.ledge(0xbbb39d, x, floor + 1.12, 0.05, 0.67, 0.06, 0.27)
    label(w, owned, 'via-bar', 'Bar VIA', entry, floor + 2.84, 4.81, 0.62, 0.21)
    w.ledge(bronze, 0.56, 10.17, 1.11, 0.65, 0.9, 0.55)
    label(w, owned, 'via-blade', 'VIA', 0.56, 9.92, 3.76, 0.48, 1.02)
    for (const x of [7.13, 10.84]) {
      w.ledge(0x393936, x, floor + 0.45, 0.62, 1, 0.14, 2.15)
      for (const y of [0.32, 0.41, 0.65]) w.face('flat', 0xb1aa95, x - 0.19, floor + y, 0.38, 0.024, 2.24)
      w.ledge(0x383832, x, floor, 0.76, 0.1, 0.48, 2.15)
    }
  }
  panes(side, side.len - 8.4, floor, 16.79, sill - floor, near, 9, 0.07, 0x495451)
  for (let j = 0; j < 10; j++) {
    const y = 11.54 + j * 3
    for (const u of [10, 13.1, 22, 25.1, 34.8, 37.3]) panes(side, u, y, 1.68, 1.98, false, 1, 0.07)
    if (near) side.ledge(dark, 36.01, y + 2.09, 4.6, 0.076, 0.6, 0.32)
  }
  const back = new Wall(b, ...p[5], ...p[0])
  for (let j = 0; j < 7; j++) for (let k = 0; k < 4; k++)
    panes(back, (k + 0.5) * back.len / 4, 8.9 + j * 3, 2.2, 1.93, false, 2, 0.06)
  return recordProfile(lot, parts)
}

function segmentArch(w: Wall, x: number, y: number, width: number, rise: number) {
  const arc = (i: number, dy = 0) => w.pt(x + width * (i / 10 - 0.5), y + dy + rise * Math.sin(i * Math.PI / 10), 0.16)
  for (let i = 0; i < 10; i++) {
    if (width < 10) w.b.triangle('flat', dark, w.pt(x, y - 0.04, 0.16), arc(i), arc(i + 1))
    w.b.quad('flat', 0xd3b696, arc(i), arc(i + 1), arc(i + 1, 0.14), arc(i, 0.14))
  }
}

// One structure spans the entire block. The loading entrances on Townsend
// sit uphill from King, with three parking decks below the office windows.
export function kingGarage(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0000645' || p.length !== 6 || p[0][0] !== 1314.38 || p[0][1] !== 1602.57) return
  const parts: Part[] = []
  shell(b, parts, p, 3.86, 36.91, 0xa55745, 0xb6afa5)
  const king = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, volume(king, 19, -26, 19, 20, 0, 0).p, 36.91, 40.38, 0x92928e)
  shell(b, parts, volume(king, 19, -53, 13, 19, 0, 0).p, 36.91, 40.1, 0x938e82)
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    const end = i % 2 === 0
    if (near) w.face('brick', [1.74, 1.06, 0.91], 0, 4, w.len, 32.89, 0.018, [0, 0, w.len / 1.16, 28.1])
    w.ledge(0xc1a48a, w.len / 2, 19.38, w.len, 0.28, 0.43, 0.18)
    w.ledge(0x874237, w.len / 2, 36.83, w.len, 0.34, 0.52, 0.2)
    const columns = end ? 8 : 17
    for (let j = 0; j < columns; j++) {
      const width = w.len / columns
      const x = (j + 0.5) * width
      for (let k = 0; k < 7; k++) {
        const parking = k < 3
        const y = parking ? 10.92 + k * 2.84 : 20.56 + (k - 3) * 4.02
        const h = parking ? 1.76 : 2.43
        const span = width - (parking ? 0.92 : 1.33)
        panes(w, x, y, span, h, near && end && !parking, 3, 0.08, parking ? 0x312e31 : 0x839e9d)
        if (near && end && !(i === 0 && k === 0 && j > 0 && j < 4)) {
          w.ledge(parking ? 0x763c31 : 0xad8977, x, y - 0.09, span + 0.08, 0.15, 0.28, 0.11)
          if ((k === 2 || k === 5) && !(i === 0 && k === 2 && j === 0)) segmentArch(w, x, y + h, span, 0.21)
        }
      }
    }
    if (!end) {
      if (near) for (let j = 0; j < 15; j++) panes(w, (j + 0.5) * w.len / 15, 7.52, 3.35, 2.12, false, 1, 0.09, 0x332e2b)
      continue
    }
    for (const [a,c] of (i === 2 ? [[0,5],[5,14],[14,23],[23,32],[32,w.len]] : [[0,6],[6,16],[16,26],[26,w.len]])) {
      const x = (a + c) / 2, span = c - a - 0.94
      const y = b.at(...point(w, x, 0.55)) + 0.12
      const drive = i === 0 && a === 6
      panes(w, x, y - 0.32, span, 10.44 - y, near && !drive, 4, 0.084, drive ? 0x191b1a : 0x393938)
      if (!near) continue
      w.ledge(0xb6a18b, a + 0.24, y + 0.24, 0.45, 1.3, 0.27, 0.11)
      if (i === 2 && a > 0 && a < 32) {
        const central = a === 14
        if (central) segmentArch(w, x, 10.1, span, 0.63)
        else for (const s of [-1,1]) w.ledge(pale, x + s * (span / 2 - 0.5), (y + 10.1) / 2, 0.15, 10.3 - y, 0.28, 0.14)
        // Removable graphics shown in the August 2025 survey.
        const key = 'king-leasing'
        if (!b.materials[key]) {
          artwork(b, key, 512, 256, g => {
            g.fillStyle = '#dc6879'
            g.fillRect(0, 0, 512, 256)
            g.fillStyle = '#bdbe5c'
            g.fillRect(0, 227, 512, 29)
            g.fillStyle = '#e4d6c6'
            g.font = 'italic 46px Georgia'
            g.fillText('Retail', 28, 57)
            g.font = 'bold 82px Arial'
            g.fillText('FOR', 23, 140)
            g.fillText('LEASE', 23, 222)
          })
          owned.push(b.materials[key] as MeshLambertMaterial)
        }
        if (central) {
          for (const side of [-1,1]) w.face(key, 0xffffff, x + side * 2.32 - 1.38, y + 0.06, 2.76, 2.76, 0.17)
        } else w.face(key, 0xffffff, x - span / 2 + 0.6, y + 0.06, span - 1.2, 2.76, 0.17)
        if (central) panes(w, x, y, 1.63, 2.84, true, 2, 0.2)
      }
      if (drive) {
        w.face('flat', 0xc0c1be, a + 0.47, 9.45, span, 2.91, 0.31)
        for (let j = 0; j < 83; j++) {
          const size = 0.038 + j % 5 * 0.024
          w.face('flat', 0x454440, a + 0.57 + (j * 1.358) % 8.69, 9.55 + (j * j * 0.264) % 2.58, size, size, 0.33)
        }
      }
    }
    if (!near) continue
    label(w, owned, i ? 'king-office' : 'townsend-office', 'ancestry', i ? 34.1 : 3.1, 13.17, 6.23, 0.98, 0.36)
    if (i === 0) {
      for (const [x, key, text] of [[3,'bagel-bakery','the Bagel Bakery Cafe'],[31,'modern-dentistry','modern dentistry']] as const) {
        const id = lettering(b, key, text, '#252221', '#d5cfc1')
        owned.push(b.materials[id] as MeshLambertMaterial)
        w.face(id, 0xffffff, x - 2.48, 9.81, 4.96, 0.73, 0.28)
      }
      label(w, owned, 'townsend-number', '153', 21, 8.63, 6.2, 1.09, 0.27)
    } else {
      label(w, owned, 'audi-garage', 'Audi Premium Garage', 34.1, 7.27, 3.55, 0.45, 0.16)
      segmentArch(w, 18.5, 33.12, 16.8, 2.51)
    }
  }
  return recordProfile(lot, parts)
}
