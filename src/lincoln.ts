import {
  bungalow,
  scalloped,
  whitePeak,
  blue,
  villa,
  outbuilding,
  tileRoof,
  terraGable,
  grey,
  dormers,
  timber,
  cypress,
} from './lincolnGardens'
import {
  windows,
  nineteenthPumps,
  washBuilding,
  rearUtility,
  whiteEnd,
  redEnd,
  cornerTower,
  creamGable,
} from './lincolnWest'
import type { MeshLambertMaterial } from 'three'
import { Wall, roof, type Point, type Batch, type Building } from './geometry'
import {
  bay,
  arch,
  garage,
  iron,
  ivory,
  point,
  panel,
  railing,
  ridge,
  shell,
  stair,
  volume,
  windowPane,
} from './houseDetails'
import { canopy, sign, shop, type Scene } from './irving'
import { fuelPump, priceSign } from './fuelStation'
import { recordProfile } from './surveyLevels'

const gold = 0xf6b82b,
  red = 0xb5362b,
  cream = 0xe6d4b7

// Lincoln and Seventh. Both curbs meet a shared slab that extends
// behind the canopy to a freestanding shop on the diagonal.
export function lincolnPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-5287.95, 2096.73)
  g.rotate(Math.atan(0.107))
  g.fillStyle = '#a49d92'
  g.fillRect(0, 0, 29.84, 34.1)
  g.fillStyle = '#c4b7a5'
  for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) g.fillRect(4.97 * i, 0.02 + 4.86 * j, 4.92, 4.81)
  for (const [u, v] of [
    [4.7, 3.4],
    [7.6, 18.1],
    [23.6, 28.1],
  ]) {
    g.beginPath()
    g.arc(u, v, 0.53, 0, Math.PI * 2)
    g.fillStyle = '#766c62'
    g.fill()
  }
  g.restore()
}
export function lincolnAprons(cut: (a: Point, b: Point, r: number) => void) {
  cut([-5284.65, 2096.25], [-5278.41, 2096.96], 1.53)
  cut([-5272.23, 2097.66], [-5267.39, 2098.18], 1.53)
  cut([-5256.8, 2105.47], [-5257.59, 2112.92], 1.48)
  cut([-5259.07, 2126.63], [-5259.66, 2132.18], 1.44)
}

function pumpCourt(s: Scene) {
  const { b, w, p, parts, near } = s
  const soffit = 86.06
  // Preserve the parallelogram. A rectangular slab intrudes into the drive.
  shell(b, parts, p, soffit, 86.33, ivory, 0xbebfc0)
  roof(b, p, soffit, ivory)
  for (const [j, start] of p.entries()) {
    const rim = new Wall(b, ...start, ...p[(j + 1) % 4])
    rim.ledge(ivory, rim.len / 2, 86.67, rim.len + 0.09, 1.23, 0.18, 0)
    rim.ledge(gold, rim.len / 2, 86.84, rim.len - 0.13, 0.47, 0.055, 0.107)
    rim.ledge(red, rim.len / 2, 86.46, rim.len - 0.13, 0.27, 0.055, 0.107)
    parts.push(volume(rim, rim.len / 2, 0, rim.len, 0.18, soffit, 87.29))
    if (j % 2 === 0) {
      rim.ledge(ivory, 2.1, 86.68, 1.69, 1.1, 0.06, 0.16)
      sign({ ...s, w: rim }, 'Shell', 1.34, 86.41, 1.52, 0.55, 0.201, '#b62621')
    }
  }
  for (const x of [1.44, 9.6]) {
    const foot = b.at(...point(w, x, -5.56))
    w.ledge(ivory, x, (foot + soffit) / 2 - 0.17, 0.7, soffit - foot + 0.34, 0.7, -5.56)
    parts.push(volume(w, x, -5.56, 0.7, 0.7, foot - 0.34, soffit))
    for (const v of [-2.74, -8.31]) {
      const y = b.at(...point(w, x, v))
      w.ledge(0x817d75, x, y - 0.09, 1.34, 0.52, 2.5, v)
      fuelPump(w, x, y, v, near, red)
      w.ledge(gold, x, y + 2.08, 0.82, 0.11, 1.26, v)
      parts.push(volume(w, x, v, 1.34, 2.5, y - 0.35, y + 2.15))
      if (near)
        for (const dir of [-1, 1]) {
          b.post(ivory, ...w.pt(x + 0.43 * dir, y, v + dir), 0.87, 0.12)
          w.ledge(0xfff4d4, x + dir * 2.29, soffit, 0.67, 0.044, 0.54, v)
        }
    }
  }
  const signWall = new Wall(b, -5262.49, 2100.28, -5262.78, 2102.59)
  priceSign(signWall, parts, 1.16, 0, 88.9, ivory, true)
  for (const f of [signWall, new Wall(b, ...point(signWall, signWall.len, 0), ...point(signWall, 0, 0))]) {
    f.ledge(gold, 1.16, 88.19, 1.73, 0.93, 0.035, 0.285)
    sign({ ...s, w: f }, 'Shell', 0.36, 87.86, 1.6, 0.71, 0.309, '#bd2718')
  }
}

function stationShop(s: Scene) {
  const { b, w, p, parts, base } = s
  shell(b, parts, p, base, 85.57, ivory, 0xbdbfba)
  shop(w, 0.61, 81.32, w.len - 1.25, ivory, 0.49, 2.91)
  for (const face of [w, new Wall(b, ...p[1], ...p[2])]) {
    face.ledge(gold, face.len / 2, 84.23, face.len, 0.56, 0.18, 0.08)
    face.ledge(red, face.len / 2, 83.89, face.len, 0.14, 0.18, 0.08)
    face.ledge(ivory, face.len / 2, 85.29, face.len, 0.57, 0.22, 0.11)
  }
  w.ledge(ivory, w.len / 2, 84.14, 3.7, 1.04, 0.22, 0.19)
  sign(s, 'Food Mart', w.len / 2 - 1.79, 83.84, 3.58, 0.66, 0.313, '#9c2e1b')
  const side = new Wall(b, ...p[1], ...p[2])
  windowPane(side, 1.53, 81.69, 1.48, 1.78, 1)
}

function paired(s: Scene, style: 'rose' | 'olive' | 'plum') {
  const { b, w, p, parts, base } = s
  const rose = style === 'rose',
    olive = style === 'olive'
  const [grade, top, color, trim] = rose
    ? [80.44, 89.67, 0xb48b83, 0x472f36]
    : olive
      ? [79.89, 89.21, 0xb3b49b, ivory]
      : [79.77, 89.3, 0x67506c, ivory]
  const split = rose ? 5 : olive ? 5 : 4
  shell(b, parts, [p[0], ...p.slice(split)], base, top, color, 0xc2c2c0)
  const width = w.len / 2
  for (const l of [0, width]) windows(s, l + 0.02, width - 0.04, grade + 2.66, top, 2, color, trim)
  const entry = rose ? w.len - 1.23 : olive ? w.len - 1.05 : 1.06
  const garageU = rose ? 2.88 : olive ? 3.32 : 3.93
  garage(w, garageU, grade, rose ? 2.45 : 2.56, rose ? 0x786665 : olive ? ivory : 0x524554, olive)
  arch(w, entry, grade - 0.19, 0.92, 2.14, 0.39, 0.036, trim, 0x31292d, !rose)
  if (!rose)
    w.face('flat', olive ? ivory : 0x554b5c, olive ? 0.16 : w.len - 1.39, grade - 0.23, 1.2, 2.47, 0.028)
  if (rose) {
    const side = new Wall(b, ...p[18], ...p[0])
    for (let j = 0; j < 28; j++)
      side.ledge(0xb79283, side.len / 2, grade + j * 0.32, side.len, 0.025, 0.037, 0.003)
  }
}

function lowHouse({ b, w, p, parts, base }: Scene) {
  shell(b, parts, p, base, 86.04, 0xe3d9c9, 0xc4c4c1)
  const [, upper] = bay(
    w,
    [
      [0.04, 0],
      [0.04, 0.71],
      [w.len - 0.05, 0.71],
      [w.len - 0.05, 0],
    ],
    82.65,
    86.05,
    0xe3d9c9,
    parts,
  )
  for (const u of [1.96, 5.42]) windowPane(upper, u, 83.32, 2.54, 1.81, 3, 0, 0x645344)
  upper.ledge(0x94593c, upper.len / 2, 85.99, upper.len + 0.25, 0.31, 0.32, 0.12)
  upper.ledge(0x70412d, upper.len / 2, 85.76, upper.len, 0.1, 0.23, 0.09)
  upper.ledge(cream, upper.len / 2, 86.39, 4.31, 0.53, 0.24, -0.29)
  ridge(panel(upper, 1.54, 5.82, -0.14), 0, 4.28, 86.65, 87.08, 0.46, iron, cream, false)
  parts.push(volume(w, 3.68, 0.29, 4.31, 0.55, 86.04, 87.08))
  garage(w, 1.9, 80.09, 2.32, 0xa99c8a, false)
  windowPane(w, 5.66, 80.69, 1.96, 1.68, 2, 0, iron)
  w.face('flat', iron, 3.66, 79.94, 0.95, 2.48, 0.05)
}

function terraCotta(s: Scene) {
  const { w, b, p, base, parts } = s
  const sand = 0xb89c84,
    brick = 0x853c30
  shell(b, parts, [p[14], ...p.slice(1, 14)], base, 88.74, sand, 0xbfbab2)
  garage(w, 5.4, 79.51, 3.12, brick, false)
  arch(w, 1.91, 79.3, 0.92, 2.07, 0.33, 0.026, sand, iron)
  windows(s, 3.87, 3.53, 82.16, 88.88, 2, sand, brick)
  for (const y of [82.79, 85.77]) {
    windowPane(w, 1.96, y, 2.31, 1.66, 3, 0, iron)
    for (const [u, width, d] of [
      [1.96, 2.2, 0.05],
      [5.65, 1.53, 0.75],
    ])
      w.ledge(brick, u, y + 2.1, width, 0.27, 0.14, d)
  }
  for (let j = 0; j < 13; j++)
    for (const u of [0.16, w.len - 0.16]) w.ledge(brick, u, 79.92 + j * 0.69, 0.31, 0.32, 0.13, 0.07)
}

function blueCorner({ w, b, p, base, parts, near }: Scene) {
  const blue = 0x8097ab,
    navy = 0x435a7f
  shell(b, parts, p, base, 88.45, blue, 0x9ca3a5)
  const side = new Wall(b, ...p[1], ...p[2])
  for (const f of [w, side]) {
    f.face('flat', navy, 0, base, f.len, 82.12 - base, 0.01)
    for (const y of [82.1, 88.01, 88.39]) f.ledge(ivory, f.len / 2, y, f.len + 0.12, 0.13, 0.21, 0.06)
    for (const y of [82.76, 85.64])
      for (const u of f === w ? [2.59, 7.9] : [2.1, 7.78, 12.52, 18.63]) windowPane(f, u, y, 2.61, 1.72, 3)
  }
  for (const u of [2.59, 7.9]) garage(w, u, 79.38, 2.6, navy, false)
  for (const u of [5.13, 15.53]) for (const y of [82.73, 85.71]) windowPane(side, u, y, 0.96, 1.58, 1)
  side.face('flat', 0x493434, 9.53, 82.13, 1.49, 2.26, 0.04)
  stair(side, 10.28, 79.65, 1.54, 2.48, 0x786b63, parts, near)
}

function redCorner(s: Scene) {
  const { b, w, p, base, parts, near } = s
  const brick = 0x984d46,
    trim = 0xf3dfc4
  shell(b, parts, p, base, 91.22, brick, 0x747779)
  const side = new Wall(b, ...p[6], ...p[7])
  for (const f of [w, side, new Wall(b, ...p[0], ...p[1])]) {
    f.ledge(trim, f.len / 2, 90.87, f.len + 0.26, 0.32, 0.47, 0.17)
    f.ledge(iron, f.len / 2, 90.61, f.len + 0.17, 0.084, 0.31, 0.13)
    f.ledge(trim, f.len / 2, 81.52, f.len, 0.14, 0.14, 0.05)
    if (near) for (let u = 0.09; u < f.len; u += 0.32) f.ledge(trim, u, 90.45, 0.11, 0.24, 0.28, 0.095)
  }
  for (const u of [2.21, 6.23, 10.88, 13.93])
    for (const y of [82.17, 85.06, 88.03]) windowPane(side, u, y, 1.84, 1.9, 2, 0, trim)
  for (const u of [2.09, 8.28]) {
    garage(w, u, 79.02, 2.48, 0x623d39, false)
    windowPane(w, u, 82.12, 2.46, 1.92, 2, 0, trim)
    windows(s, u - 1.72, 3.44, 84.28, 90.58, 2, brick, trim)
  }
  w.face('flat', iron, 4.26, 78.85, 1.82, 2.52, 0.04)
  w.ledge(brick, 1.04, 92.01, 2.08, 1.58, 0.44, -0.22)
  parts.push(volume(w, 1.04, -0.22, 2.08, 0.44, 91.22, 92.8))
}

function gable(s: Scene) {
  const { b, w, p, parts, base, near } = s
  const blue = 0x657389
  shell(b, parts, p, base, 88.16, blue, 0x999795)
  w.face('flat', 0x433537, 0, base, w.len, 80.96 - base, 0.03)
  ridge(w, 0, w.len, 88.16, 92.3, 20.46, 0x888888, blue, false)
  parts.push(volume(w, w.len / 2, -10.23, w.len, 20.46, 88.16, 92.3))
  for (const x of [0, w.len]) b.rod(ivory, w.pt(x, 88.16, 0.3), w.pt(w.len / 2, 92.3, 0.3), 0.16)
  windowPane(w, w.len / 2, 88.88, 1.9, 1.41, 2, 0.21)
  w.ledge(ivory, w.len / 2, 88.03, w.len + 0.15, 0.22, 0.33, 0.16)
  windows(s, 0.1, 4.42, 80.96, 87.61, 2, blue, ivory)
  windowPane(w, 6.07, 84.71, 1.69, 2.15, 1)
  w.face('flat', 0x46322c, 5.26, 80.94, 1.6, 2.77, 0.057)
  for (const u of [4.94, 7.19]) {
    w.ledge(ivory, u, 82.49, 0.19, 3.12, 0.21, 0.41)
    for (const y of [81.05, 83.96]) w.ledge(ivory, u, y, 0.37, 0.2, 0.37, 0.41)
  }
  w.ledge(ivory, 6.06, 84.11, 2.82, 0.23, 0.86, 0.41)
  ridge(panel(w, 4.65, 7.47, 0.63), 0, 2.82, 84.2, 84.76, 0.68, ivory, cream, false)
  stair(w, 6.06, 78.88, 2.09, 2.08, 0x796d65, parts, near)
}

function balconies(s: Scene) {
  const { b, w, p, base, parts, near } = s
  const black = 0x24252b
  shell(b, parts, p, base, 87.83, black, 0x979596)
  garage(w, 2.85, 78.8, 3.55, 0x312529, false)
  w.face('flat', 0x382631, 5.37, 78.57, 1.71, 2.45, 0.038)
  sign(s, '775 Lincoln Way', 5.13, 81.07, 2.02, 0.33, 0.05)
  for (const y of [81.69, 84.58]) {
    for (const u of [1.96, 5.42]) {
      windowPane(w, u, y + 0.28, 2.45, 1.95, 3, 0, iron)
      if (y < 84) w.face('flat', 0xb6bec1, u - 1.09, y + 0.44, 2.18, 1.57, 0.063)
    }
    w.ledge(black, w.len / 2, y, w.len, 0.19, 0.94, 0.43)
    if (near) railing(w, w.len / 2, y, w.len, 0.85)
    for (const u of [0.045, w.len - 0.045]) w.ledge(iron, u, y + 0.82, 0.07, 0.05, 0.87, 0.43)
    parts.push(volume(w, w.len / 2, 0.43, w.len, 0.94, y - 0.095, y + 0.095))
  }
  w.ledge(black, w.len / 2, 87.69, w.len + 0.22, 0.28, 0.73, 0.34)
}

function wine(s: Scene) {
  const { b, w, p, parts, base } = s
  shell(b, parts, p, base, 83.07, 0x634553, 0xa79d9a)
  shop(w, 0.38, 78.7, w.len - 0.77, iron, 0.56, 2.95)
  canopy(w, 0.31, 81.26, w.len - 0.62, 0x25252a)
  w.face('flat', ivory, 1.82, 81.92, 3.27, 0.91, 0.031)
  w.face('flat', iron, 1.9, 82, 3.11, 0.75, 0.047)
  sign(s, 'SIP', 2.71, 82.06, 1.49, 0.63, 0.056)
}

function whiteHouse({ b, w, p, parts, base, near }: Scene) {
  shell(b, parts, p, base, 86.22, ivory, 0xb7afab)
  ridge(w, 0.02, w.len - 0.02, 86.22, 87.94, 16.8, 0x908479, ivory, true)
  parts.push(volume(w, w.len / 2, -8.4, w.len, 16.8, 86.22, 87.94))
  for (let i = 0; i < 20; i++) w.ledge(0xc6bdb4, w.len / 2, 78.6 + i * 0.18, w.len, 0.012, 0.021, 0.011)
  for (const u of [1.63, 4.58]) {
    garage(w, u, 78.58, 2.56, ivory, true)
    windowPane(w, u, 82.55, 2.14, 2.08, 2)
    w.ledge(iron, u, 82.48, 2.42, 0.13, 0.42, 0.18)
    if (near) railing(w, u, 82.52, 2.29, 0.33)
  }
  w.face('flat', iron, 6.33, 78.45, 0.94, 2.75, 0.04)
}

const sites = new Map<string, [number, number, number, number, (s: Scene) => void]>([
  ['0039234', [9, -7155.68, 3, 4, bungalow]],
  ['0150780', [13, -7172.36, 12, 0, scalloped]],
  ['0146129', [12, -7179.06, 0, 1, whitePeak]],
  ['0076740', [9, -7190.11, 5, 6, blue]],
  ['0028652', [20, -7256.09, 0, 1, villa]],
  ['0165271', [4, -7282.08, 1, 2, outbuilding]],
  ['0082959', [7, -7287.79, 2, 3, tileRoof]],
  ['0022841', [9, -7355.33, 7, 8, terraGable]],
  ['0132401', [7, -7360.26, 2, 3, grey]],
  ['0120778', [10, -7369.76, 2, 3, dormers]],
  ['0143416', [8, -7378.85, 0, 1, timber]],
  ['0033383', [13, -7394.64, 0, 1, cypress]],
  ['0025815', [4, -6363.88, 1, 2, nineteenthPumps]],
  ['0016949', [6, -6343.91, 0, 1, washBuilding]],
  ['0171914', [4, -6340.58, 0, 1, rearUtility]],
  ['0072134', [15, -6332.51, 14, 3, whiteEnd]],
  ['0126202', [11, -6323.12, 0, 1, redEnd]],
  ['0006205', [6, -6135.1, 5, 0, cornerTower]],
  ['0138549', [6, -6138.77, 5, 2, creamGable]],
  ['0025597', [4, -5264.22, 0, 1, pumpCourt]],
  ['0107865', [5, -5279.83, 0, 1, stationShop]],
  ['0050449', [19, -5288.07, 0, 5, (s) => paired(s, 'rose')]],
  ['0093909', [12, -5295.55, 0, 1, lowHouse]],
  ['0036710', [18, -5302.99, 0, 5, (s) => paired(s, 'olive')]],
  ['0058031', [18, -5310.66, 0, 4, (s) => paired(s, 'plum')]],
  ['0079955', [15, -5324.79, 14, 1, terraCotta]],
  ['0021620', [12, -5325.7, 0, 1, blueCorner]],
  ['0018869', [8, -5355.67, 1, 2, redCorner]],
  ['0033513', [8, -5368.84, 1, 2, gable]],
  ['0040104', [10, -5374.48, 0, 1, balconies]],
  ['0137033', [6, -5382.7, 0, 1, wine]],
  ['0035357', [6, -5389.68, 0, 1, whiteHouse]],
])
export function lincolnBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const site = sites.get(lot.id)
  const { p } = lot
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.46
  const w = new Wall(b, ...p[site[2]], ...p[site[3]])
  const s: Scene = { b, p, base, near, owned, w, parts: [] }
  site[4](s)
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
