// 10 Miller Place. Sacramento descends past three levels of the parking
// podium. The lobby and the second garage face the short return on Miller.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, panel, point, shell, shrub } from './houseDetails'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const concrete = 0xb2a497,
  enamel = 0x968476,
  limestone = 0xe8e4da,
  charcoal = 0x34312f

// One small atlas supplies the perforations and the raised street address.
// Each whole grille is one quad rather than hundreds of modeled openings.
function screenMaterial(b: Batch) {
  const key = 'miller-breeze-block'
  if (typeof document === 'undefined') return 'flat'
  if (!b.materials[key])
    artwork(b, key, 256, 160, (g) => {
      g.fillStyle = '#b8a99d'
      g.fillRect(0, 0, 256, 128)
      for (let x = 0; x < 256; x += 8)
        for (let y = 0; y < 128; y += 8) {
          g.fillStyle = '#decabe'
          g.fillRect(x + 1, y + 1, 6, 6)
          g.fillStyle = '#4b4341'
          g.fillRect(x + 1, y + 1, 5, 5)
          g.fillStyle = '#897e74'
          g.fillRect(x + 2, y + 4, 4, 2)
        }
      g.fillStyle = '#403a35'
      g.font = 'bold 22px Arial'
      g.textAlign = 'center'
      g.fillText('10 MILLER PLACE', 128, 153)
    })
  return key
}

function garage(w: Wall, center: number, width: number, base: number) {
  const l = center - width / 2
  w.face('flat', charcoal, l, base - 0.42, width, 2.87, 0.013)
  w.face('flat', enamel, l + 0.07, base - 0.4, width - 0.14, 2.68, 0.03)
  for (let i = 1; i <= 5; i++) w.face('flat', 0x776659, l + 0.07, base - 0.4 + i * 0.45, width - 0.14, 0.024, 0.042)
  for (const side of [-1, 1]) {
    const x = center + side * (width / 2 + 0.2)
    w.ledge(charcoal, x, base + 1.69, 0.16, 0.35, 0.12, 0.07)
    w.ledge(0xefeade, x, base + 1.69, 0.13, 0.26, 0.08, 0.14)
  }
}

function podium(front: Wall, side: Wall) {
  const key = screenMaterial(front.b)
  const screen = (w: Wall, u: number, y: number, width: number, h: number) => {
    w.face(key, 0xffffff, u, y, width, h, 0.034, [0.001, 0.206, 0.998, 1])
  }
  for (const y of [63.02, 66.03]) {
    screen(front, 0.58, y, 3.75, 1.72)
    screen(front, 7.56, y, 4.17, 1.72)
    screen(front, 12.33, y, 4.05, 1.72)
  }
  screen(front, 0.58, 60.1, 4.43, 1.65)
  screen(front, 12.33, 60.1, 4.05, 1.96)
  screen(front, 12.33, 57.1, 4.05, 1.97)
  front.face(key, 0xffffff, 0.79, 64.98, 3.6, 0.52, 0.05, [0, 0, 1, 0.192])
  garage(front, 8.82, 4.54, 59.9)
  for (const x of [1.2, 5.6, 11.8, 12.65]) {
    const h = front.b.at(...point(front, x, 0.2))
    front.ledge(concrete, x, h - 0.08, 0.91, 0.68, 0.51, 0.27)
    shrub(front, x, 0.27, x < 2 ? 1.54 : 0.75)
  }
  garage(side, side.len - 1.94, 3.18, 61.79)
  screen(side, side.len - 8.6, 65.61, 8, 1.72)
  // Two narrow planters beyond the north pillar leave the entry clear.
  for (const u of [side.len - 9.35, side.len - 10.55]) {
    const h = side.b.at(...point(side, u, 0.22))
    side.ledge(0x464340, u, h + 0.36, 1.11, 0.55, 0.42, 0.22)
    for (const dx of [-0.3, 0, 0.3])
      side.b.solid('crown', dx ? 0x4e662c : 0x718641, ...side.pt(u + dx, h + 0.99, 0.22), 0.62, 0.92, 0.62)
  }
  const lobby = panel(side, side.len - 8.2, side.len - 4, -1.42)
  lobby.face('glass', 0x918c81, 0.08, 61.77, 4.04, 2.87, 0.035, cell(21))
  for (const x of [0.08, 1.35, 2.85, 4.12]) lobby.ledge(charcoal, x, 63.15, 0.07, 2.85, 0.09, 0.107)
  side.ledge(0x272727, side.len - 6.1, 65.01, 4.68, 0.67, 1.58, 0.74)
  for (const x of [side.len - 8.41, side.len - 3.79]) side.ledge(0xb59878, x, 63.1, 0.41, 3.3, 0.28, 0.12)
}

export function millerPlace(b: Batch, world: Walker, lot: Building): boolean {
  const { p } = lot
  if (lot.id !== '0007082' || p.length !== 6 || p[0][0] !== 34.62 || p[1][1] !== -112.55 || p[4][0] !== 51.74)
    return false
  const parts: Part[] = []
  const corner: Point = [34.73, -112.68]
  const left: Point = [34.73, -141.4]
  const side = new Wall(b, ...left, ...corner)
  const front = new Wall(b, ...corner, 51.69, -112.68)
  const base: Point[] = [left, corner, [51.69, -112.68], p[5]]
  const recess: Point[] = [
    left,
    [34.73, -120.88],
    [36.15, -120.88],
    [36.15, -116.68],
    [34.73, -116.68],
    ...base.slice(1),
  ]
  shell(b, parts, recess, lot.base, 64.77, concrete)
  shell(b, parts, base, 64.77, 68.39, concrete)
  podium(front, side)
  // Laser returns show a lower rear deck and two projecting window stacks.
  const tower: Point[] = [
    [34.8, -137.12],
    [34.8, -112.72],
    [47.31, -112.72],
    [47.31, -113.44],
    [49.9, -113.44],
    [49.9, -137.12],
  ]
  shell(b, parts, base, 68.39, 69.81, limestone)
  shell(b, parts, tower, 69.81, 130.12, limestone)
  for (const x of [2.48, 10.08]) {
    const u = x - 1.94,
      v = x + 1.94
    const face = panel(front, u, v, 0.46)
    shell(
      b,
      parts,
      [point(front, u, -0.08), point(front, u, 0.46), point(front, v, 0.46), point(front, v, -0.08)],
      68.05,
      130.12,
      limestone,
    )
    for (let level = 0; level < 21; level++) {
      const y = 68.61 + level * 2.92
      face.face('glass', 0xe4e8e8, 0.26, y, 3.42, 2.13, 0.03, cell(24 + (level % 8)))
      face.face('flat', limestone, 1.92, y, 0.072, 2.13, 0.056)
      face.face('flat', limestone, 0.26, y + 0.71, 3.42, 0.055, 0.057)
    }
  }
  for (let i = 0; i < tower.length; i++) {
    if (i === 1) continue
    const w = new Wall(b, ...tower[i], ...tower[(i + 1) % tower.length])
    const spans = Math.floor(w.len / 3.1)
    for (let j = 0; j < spans; j++)
      for (let k = 0; k < 20; k++)
        w.face(
          'glass',
          0xd2d8d9,
          ((j + 0.5) * w.len) / spans - 0.95,
          71.58 + 2.92 * k,
          1.9,
          1.72,
          0.04,
          cell(24 + ((j + k) % 8)),
        )
    if (w.len > 2) w.ledge(limestone, w.len / 2, 130.62, w.len, 1, 0.22)
  }
  shell(
    b,
    parts,
    [
      [39, -130],
      [39, -122],
      [47.78, -122],
      [47.78, -130],
    ],
    130.12,
    134.02,
    0xb9b6ae,
  )
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}
