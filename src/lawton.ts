import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { ivory, slate, garage, point, ridge, shell, volume, windowPane, type Part } from './houseDetails'
import { bowDrives } from './sunsetBows'
import { measuredHeight, recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const rose = 0xe6b9b4,
  wine = 0x6e3537,
  oak = 0x9c6341
const uphill = '0069330',
  downhill = '0075366',
  annex = '0155261'
const drives = new Map([
  [uphill, { edge: 1, u: 5.55, span: 3.62 }],
  [downhill, { edge: 1, u: 5.68, span: 3.25 }],
  [annex, { edge: 0, u: 1.81, span: 2.91 }],
  ['0172120', { edge: 1, u: 1.72, span: 2.89 }],
])

// The houses face the south lane of a divided block. The annex faces
// south across a different block with just one centerline.
export function lawtonDrives(lots: Building[], visit: (door: Point, curb: Point, width: number) => void) {
  bowDrives(lots, visit)
  for (const lot of lots) {
    const apron = drives.get(lot.id)
    if (!apron || measuredHeight(lot, 'Lawton') === undefined) continue
    const { edge, u, span } = apron
    const [x, z] = lot.p[edge],
      [a, c] = lot.p[edge + 1]
    const t = u / Math.hypot(a - x, c - z)
    const door: Point = [x + t * (a - x), z + t * (c - z)]
    const [ox, oz, rx, rz, offset] =
      lot.id === uphill || lot.id === downhill
        ? [-6290.45, 2819.68, -81.61, -8.45, 3.04]
        : [-6466.93, 2796.81, -98.54, -10.2, lot.id === annex ? -7.62 : 7.62]
    const len = Math.hypot(rx, rz),
      nx = rz / len,
      nz = -rx / len
    const depth = (door[0] - ox) * nx + (door[1] - oz) * nz - offset
    visit(door, [door[0] - nx * depth, door[1] - nz * depth], span + 0.18)
  }
}

function planting(w: Wall, u: number, out: number, height: number, width: number) {
  const [x, z] = point(w, u, out)
  w.b.solid('crown', 0x3d5933, x, w.b.at(x, z) + height * 0.44, z, width, height, width, w.yaw)
}

function hillside(w: Wall, id: string, top: number, side: Wall, near: boolean) {
  const { u, span } = drives.get(id)!
  const grade = w.b.at(...point(w, u, 0))
  const low = id === downhill
  const trim = low ? wine : ivory
  const n = w.len
  const entry = 1.97
  const threshold = w.b.at(...point(w, entry, 0))
  w.ledge(low ? wine : ivory, n / 2, top - 0.07, n, 0.14, 0.34, 0.13)
  w.face('flat', trim, entry - 1.15, threshold - 0.41, 2.3, 2.65, 0.045)
  w.face('flat', 0x30282b, entry - 1.06, threshold - 0.39, 2.12, 2.49, 0.065)
  if (near)
    for (let i = 0; i < 13; i++)
      w.ledge(0x181d1b, entry - 0.96 + i * 0.16, threshold + 1, 0.035, 2.2, 0.05, 0.1)
  // Align each garage to the ground below its own center. On this
  // slope the uphill entry and downhill garage differ by almost a metre.
  const left = u - span / 2,
    y = grade - 0.58,
    h = 3.05
  w.face('flat', low ? rose : slate, left, y, span, h, 0.045)
  for (let i = 0; i <= 4; i++) w.ledge(trim, u, y + (h * i) / 4, span + 0.07, 0.068, 0.09, 0.087)
  for (let i = 0; i <= 3; i++) w.ledge(trim, left + (span * i) / 3, y + h / 2, 0.071, h, 0.09, 0.087)
  if (low) {
    w.ledge(wine, 1.98, top - 0.013, 3.96, 0.19, 0.35, 0.12)
    windowPane(w, 1.99, top - 3.14, 2.27, 1.92, 3, 0, wine)
    windowPane(w, n - 1.73, top - 3.14, 3.45, 1.92, 3, 0, wine)
    w.ledge(wine, 1.97, top - 3.88, 3.86, 0.12, 0.22, 0.09)
    for (const x of [1.99, n - 1.73])
      for (const [du, dy] of [
        [-0.27, 0],
        [0.27, 0],
        [0, 0.22],
        [0, -0.22],
        [0, 0],
      ])
        w.ledge(wine, x + du, top - 0.72 + dy, 0.105, 0.105, 0.062, 0.064)
    windowPane(side, 1.13, top - 3.14, 2.25, 1.92, 1, 0, wine)
    for (const x of [8.45, 10.65]) windowPane(side, x, top - 3.5, 0.81, 1.26, 1, 0, wine)
    if (near) {
      planting(w, 3.36, 0.82, 2.49, 1.13)
      planting(w, 2.76, 1.24, 0.86, 1.46)
    }
  } else {
    w.ledge(oak, n / 2, top - 1.93, n - 0.43, 3.16, 0.16, 0.08)
    windowPane(w, 2.14, top - 2.68, 2.35, 1.82, 3, 0.16)
    windowPane(w, 5.35, top - 2.95, 3.18, 2.08, 1, 0.16, oak)
    w.ledge(ivory, n / 2, top - 0.23, n, 0.33, 0.96, 0.43)
    for (let j = 0; j < 5; j++)
      w.ledge(j % 2 ? oak : 0xb6774e, 2.06, top - 3.4 + j * 0.18, 3.51, 0.17, 0.58, 0.44)
    w.ledge(oak, 5.5, top - 3.28, 3.5, 0.47, 0.28, 0.23)
    if (near)
      for (const x of [0.62, 3.38]) {
        w.ledge(0x7c4a3c, x, threshold + 0.17, 0.76, 1.51, 0.78, 0.61)
        planting(w, x, 0.56, 4.25, 1.28)
      }
  }
}

function sanctuary(w: Wall, peak: number, parts: Part[], owned: MeshLambertMaterial[], near: boolean) {
  const n = w.len,
    center = n / 2,
    eave = 103.91,
    cream = 0xe6d7c4
  ridge(w, 0, n, eave, peak, 15, 0x9c6550, cream, false, 0.015)
  parts.push(volume(w, center, -7.5, n, 15, eave, peak))
  // The four vertical lights terminate just below the two slopes.
  for (let i = 0; i < 4; i++) {
    const x = center - 1.64 + i * 0.82
    const h = i === 0 || i === 3 ? 106.83 : 107.84
    const palette = [0x402828, 0x26303f, 0x59312a, 0x194664]
    for (const j of [0, 1, 2, 3]) {
      const y = 101.25 + j * 1.22
      w.face('flat', palette[(j + (i % 2)) % 4], x, y, 0.78, j === 3 ? h - y : 1.18, 0.054)
      if (j === 3)
        for (const k of [0, 1, 2])
          w.face('flat', [0x29798c, 0x612039, 0x1b293f][(k + i) % 3], x + k * 0.26, y, 0.225, h - y, 0.066)
    }
    w.ledge(ivory, x - 0.02, (101.25 + h) / 2, 0.058, h - 101.25, 0.15, 0.09)
  }
  w.ledge(ivory, center + 1.62, 104.04, 0.08, 5.66, 0.15, 0.09)
  w.ledge(cream, center, 100.94, n, 0.13, 0.22, 0.11)
  for (const x of [0.19, n - 2.96]) w.face('brick', 0xfff4db, x, 97.43, 2.77, 2.86, 0.03, [0, 0, 1.96, 2.09])
  w.face('flat', 0x675246, center - 0.96, 97.64, 1.92, 2.69, 0.06)
  for (const sign of [-1, 1]) {
    w.ledge(cream, center + sign * 1.2, 99.13, 0.39, 3.12, 0.36, 0.13)
    w.ledge(0xb5a28a, center + sign * 0.45, 98.9, 0.88, 2.14, 0.08, 0.09)
    w.ledge(0x655447, center + sign * 0.11, 99.1, 0.036, 0.33, 0.047, 0.16)
  }
  if (near && typeof document !== 'undefined') {
    const face = artwork(w.b, 'lawton-church', 512, 256, (g) => {
      g.fillStyle = '#403331'
      g.font = 'bold 54px Georgia'
      g.textAlign = 'right'
      ;['FIRST', 'ORTHODOX', 'PRESBYTERIAN', 'CHURCH'].forEach((line, j) =>
        g.fillText(line, 507, 54 + j * 56, 506),
      )
    })
    owned.push(w.b.materials[face] as MeshLambertMaterial)
    w.face(face, 0xffffff, 0.21, 102.06, 2.58, 1.29, 0.088)
  }
}

// The high returns over this small lot trace the canopy. At street level
// the site has two gate leaves, masonry posts and a cabinet behind them.
function gate(w: Wall, parts: Part[], top: number) {
  const n = w.len
  const y = w.b.at(...point(w, n / 2, 0))
  const cabinet = volume(w, n / 2, -1.8, n - 0.46, 1.72, y - 0.35, top)
  shell(w.b, parts, cabinet.p, cabinet.base, top, 0x405247, 0x526456)
  for (const x of [0.15, n - 0.15]) {
    w.ledge(0x84796a, x, y + 0.67, 0.3, 2.2, 0.42)
    w.ledge(0xa9a397, x, y + 1.76, 0.38, 0.12, 0.53)
  }
  const leaf = (n - 0.6) / 2
  for (const a of [0.3, 0.3 + leaf]) {
    for (const h of [0.09, 1.46]) w.ledge(0xb7bab8, a + leaf / 2, y + h, leaf, 0.055, 0.083)
    for (let i = 0; i <= 9; i++) w.ledge(0xa6adab, a + (i * leaf) / 9, y + 0.77, 0.031, 1.43, 0.04)
  }
  parts.push(volume(w, n / 2, 0, n, 0.28, y - 0.3, y + 1.8))
  for (const u of [-2.6, n + 2.6]) {
    w.ledge(0x84796a, u, y + 0.18, 5.2, 0.96, 0.32)
    for (let j = -2; j <= 2; j++) planting(w, u + j, -0.45, 1.56, 1.34)
  }
  const [x, z] = point(w, -3.4, 0)
  const g = w.b.at(x, z)
  w.b.post(0x745e47, x, g, z, 14, 0.88)
  for (const [dx, dz, h] of [
    [-3.5, -2, 15],
    [3, -2, 16],
    [0, 2, 18],
    [0, -2, 21],
  ]) {
    w.b.rod(0x745e47, [x, g + 8, z], [x + dx, g + h - 1, z + dz], 0.45)
    w.b.solid('crown', 0x394f39, x + dx, g + h, z + dz, 8.9, 7.8, 8.6)
  }
}

export function lawtonBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { id, p, top } = lot
  if (!drives.has(id) && id !== '0059245') return
  if (measuredHeight(lot, 'Lawton') === undefined) return
  const parts: Part[] = []
  const base = Math.min(...p.map((q) => b.at(...q))) - 0.91
  const edge = drives.get(id)?.edge ?? 0
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  if (id === '0059245') {
    shell(b, parts, p, base, 103.91, 0xe6d7c4)
    sanctuary(w, top, parts, owned, near)
  } else if (id === annex) {
    shell(b, parts, p, base, 101.88, 0xd1b99d, 0x857461)
    ridge(w, 0, w.len, 101.88, top, 5.7, 0x70665e, 0xd1b99d, true)
    parts.push(volume(w, w.len / 2, -2.85, w.len, 5.7, 101.88, top))
    garage(w, 1.81, b.at(...point(w, 1.81, 0)), 2.91, ivory, true)
    windowPane(w, 4.95, 99.46, 2.12, 1.64, 4)
  } else if (id === '0172120') gate(w, parts, top)
  else {
    shell(b, parts, p, base, top, id === uphill ? ivory : rose)
    hillside(w, id, top, new Wall(b, ...p[2], ...p[3]), near)
    if (near) {
      const rear = new Wall(b, ...p[3], ...p[0])
      for (const frac of [0.27, 0.72]) windowPane(rear, rear.len * frac, top - 2.53, 2.08, 1.65, 2)
    }
  }
  return recordProfile(lot, parts)
}
