import { Wall, type Batch, type Building } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { moragaTenth, tenthGarage } from './moragaTenth'
import { measuredHeight, recordProfile } from './surveyLevels'

// Front edges in order looking uphill. Keep the step in the middle house.
// Each door center is measured along its own wall, including the curb cuts.
type Span = { edge: number; doors: number[]; entry?: number; windows: number[] }
const fronts = new Map<string, Span[]>([
  ['0022621', [{ edge: 14, doors: [tenthGarage], windows: [] }]],
  ['0109764', [{ edge: 0, doors: [1.72, 4.68], entry: 6.91, windows: [2.12, 5.92] }]],
  [
    '0111427',
    [
      { edge: 9, doors: [2.55], entry: 0.75, windows: [1.76] },
      { edge: 1, doors: [1.8], windows: [1.9] },
    ],
  ],
  ['0076781', [{ edge: 1, doors: [3.31, 6.39], entry: 0.99, windows: [2.29, 5.95] }]],
])

export function moragaFronts(lot: Building) {
  const row = fronts.get(lot.id)
  if (row && measuredHeight(lot, 'Moraga') !== undefined) return row
}

const chalk = 0xe7e4dc,
  steel = 0x646f80,
  dark = 0x252b34,
  red = 0x993d34

function overhead(w: Wall, u: number, lintel: number, width: number, blue: boolean, near: boolean) {
  const grade = w.b.at(...point(w, u, 0))
  const left = u - width / 2
  const y = grade - 0.34
  const h = lintel - y
  w.face('flat', dark, left - 0.05, y, width + 0.1, h + 0.06, 0.027)
  w.face('flat', blue ? 0x45536e : 0xd1cec6, left, y, width, h, 0.042)
  for (const x of [left - 0.05, left + width + 0.05]) w.ledge(chalk, x, y + h / 2, 0.1, h, 0.16, 0.07)
  w.ledge(chalk, u, lintel + 0.048, width + 0.2, 0.096, 0.16, 0.07)
  if (!near) return
  const step = (lintel - grade + 0.1) / 4
  for (let i = 0; i < 4; i++) {
    const base = lintel - (i + 1) * step
    w.face('flat', blue ? 0x313f57 : 0x98958d, left, base, width, 0.021, 0.05)
    for (let k = 0; k < 4; k++) {
      const a = left + (k * width) / 4 + 0.04
      w.face('flat', blue ? 0x39455e : 0xb4b1aa, a, base + 0.055, width / 4 - 0.08, step - 0.11, 0.053)
      w.face(
        'flat',
        blue ? 0x485673 : 0xdedbd5,
        a + 0.023,
        base + 0.063,
        width / 4 - 0.126,
        step - 0.14,
        0.059,
      )
    }
  }
  for (const offset of [-0.22, 0.22]) w.ledge(dark, u + offset, lintel - 2 * step, 0.13, 0.034, 0.05, 0.076)
}

function entrance(w: Wall, u: number, lintel: number, blue: boolean, near: boolean) {
  const grade = w.b.at(...point(w, u, 0.1))
  const h = lintel - grade
  w.face('flat', 0x242326, u - 0.59, grade - 0.3, 1.18, h + 0.3, 0.029)
  if (!near) return
  w.face('flat', 0x463b36, u - 0.46, grade + 0.09, 0.92, h - 0.18, 0.05)
  w.face('flat', 0x263744, u - 0.4, grade + 0.75, 0.8, h - 0.95, 0.063)
  for (let i = -2; i <= 2; i++) w.ledge(dark, u + i * 0.17, grade + h / 2, 0.028, h, 0.035, 0.088)
  w.ledge(0xb9aa89, u + 0.34, grade + 1, 0.05, 0.27, 0.06, 0.12)
  w.ledge(0x8b847a, u, grade - 0.07, 1.2, 0.34, 0.42, 0.2)
  if (blue)
    for (const x of [u - 0.74, u + 0.74]) {
      w.ledge(0x90766b, x, grade + 0.37, 0.34, 1.16, 0.34, 0.15)
      for (let j = 0; j < 10; j++)
        w.ledge(j % 3 === 0 ? 0x8d5343 : 0x775046, x, grade + 0.09 * j + 0.055, 0.35, 0.075, 0.35, 0.16)
      w.ledge(0xbaa797, x, grade + 0.95, 0.39, 0.09, 0.4, 0.18)
    }
}

// Two pale houses with dark sashes and a lower slate house with a band
// of pale glazing. Roof levels come from the 2023 USGS survey.
export function moragaRow(b: Batch, lot: Building, near: boolean) {
  const spans = moragaFronts(lot)
  if (!spans) return
  if (lot.id === '0022621') return moragaTenth(b, lot, near)
  const { p, top, id } = lot
  const blue = id === '0076781',
    stepped = id === '0111427'
  const parts: Part[] = []
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.8
  const band = top - (blue ? 3.12 : 5.72)
  const floorColor = stepped ? red : blue ? steel : 0xcac5bb
  shell(b, parts, p, base, top, blue ? steel : 0xe2dfda, 0xbab7af)
  if (stepped) {
    const step = new Wall(b, ...p[0], ...p[1])
    step.face('flat', red, 0, base, step.len, band - base, 0.01)
  }
  for (const { edge, doors, entry, windows } of spans) {
    const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
    const n = w.len
    w.face('flat', floorColor, 0, base, n, band - base, 0.012)
    w.ledge(blue ? 0x4b5767 : stepped ? red : chalk, n / 2, band, n, 0.14, 0.34, 0.14)
    const lintel = band - 0.32
    for (const u of doors) overhead(w, u, lintel, stepped ? 2.36 : 2.62, blue, near)
    if (entry !== undefined) entrance(w, entry, lintel, blue, near)
    if (blue) {
      w.ledge(0x424f61, n / 2, top - 0.15, n, 0.23, 0.36, 0.15)
      for (const u of windows) {
        w.ledge(chalk, u, top - 1.59, 3.59, 1.95, 0.15, 0.09)
        for (const offset of [-1.34, 0, 1.34])
          w.face(
            'flat',
            offset ? 0xa3b2c1 : 0xbac4cf,
            u + offset - (offset ? 0.34 : 0.935),
            top - 2.47,
            offset ? 0.68 : 1.87,
            1.72,
            0.18,
          )
      }
      continue
    }
    w.ledge(chalk, n / 2, top - 0.06, n, 0.14, 0.23, 0.07)
    for (const u of windows) {
      for (const y of [top - 5.25, top - 2.47]) {
        w.ledge(0xbebcb8, u, y + 0.94, 2.26, 2.03, 0.08, 0.04)
        w.ledge(chalk, u, y + 0.94, 2.18, 1.96, 0.1, 0.06)
        w.face('flat', dark, u - 0.99, y + 0.05, 1.98, 1.78, 0.12)
        w.face('flat', 0x637989, u - 0.94, y + 0.1, 1.88, 0.36, 0.14)
        w.face('flat', 0x6b8093, u - 0.52, y + 0.54, 1.04, 1.23, 0.14)
        if (near) {
          for (const side of [-1, 1])
            w.face('flat', 0x364556, u + side * 0.77 - 0.17, y + 0.54, 0.34, 1.23, 0.14)
          if (!stepped && u > 3)
            for (const side of [-1, 1]) {
              const x = u + side * 1.35
              w.ledge(chalk, x, y + 0.96, 0.47, 1.95, 0.12, 0.08)
              for (let j = 1; j < 4; j++) w.ledge(0xcac6bd, x, y + 0.48 * j, 0.46, 0.028, 0.034, 0.145)
            }
        }
      }
    }
    if (edge !== 1) for (const x of [0.33, n - 0.33]) w.ledge(chalk, x, top - 0.14, 0.66, 0.96, 0.36, 0.08)
  }
  if (near) {
    const edge = blue ? 3 : stepped ? 7 : 2
    const rear = new Wall(b, ...p[edge], ...p[edge + 1])
    for (const y of blue ? [top - 2.4] : [top - 2.4, top - 5.1])
      for (const frac of [0.26, 0.74]) windowPane(rear, rear.len * frac, y, 2.33, 1.62, 2)
  }
  return recordProfile(lot, parts)
}
