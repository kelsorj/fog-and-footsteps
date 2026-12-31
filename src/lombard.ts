import { urbanTrees } from './trees'
import { Wall, random, type Batch, type Building } from './geometry'
import { point, shrub, stair, panel, hip, shell, railing, arch, bow, palm, garage, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'
import type { Material } from 'three'
import route from './lombardPath.json'

// The brick run stops at the two crosswalks. Keep the joint texture on
// the existing ground canvas, with no additional render pass.
export function lombardBrick(g: CanvasRenderingContext2D, near: boolean) {
  g.save()
  g.beginPath()
  g.rect(-726.5, -1247, 128, 22)
  g.clip()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.beginPath()
  for (const [x, z] of route) g.lineTo(x, z)
  g.strokeStyle = '#c1b39d'
  g.lineWidth = 5.84
  g.stroke()
  g.strokeStyle = '#984f3f'
  g.lineWidth = 5.29
  g.stroke()
  if (near) {
    const c = document.createElement('canvas')
    c.width = 32
    c.height = 16
    const tile = c.getContext('2d')!
    tile.fillStyle = '#774639'
    tile.fillRect(0, 0, 32, 16)
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 4; i++) {
        tile.fillStyle = ['#a15b4b', '#955343', '#a96350', '#955141'][(i + 1 + j * 3) % 4]
        tile.fillRect(8 * i + (j % 2) * 4, 4 * j, 7, 3)
      }
    const pattern = g.createPattern(c, 'repeat')!
    pattern.setTransform(new DOMMatrix().scale(0.045))
    g.strokeStyle = pattern
    g.stroke()
  }
  g.restore()
}

// Mapillary 237643288386085. Face uphill arrivals on Leavenworth.
// The plate belongs to this streamed tile and unloads with it.
function exitSign(b: Batch, owned: Material[]) {
  const w = new Wall(b, -598.62, -1234.04, -598.62, -1235.04)
  const y = b.at(w.x, w.z)
  const key = artwork(b, 'lombardExit', 128, 128, (g) => {
    g.fillStyle = '#f9f6eb'
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = '#bf292d'
    g.beginPath()
    g.arc(64, 64, 62, 0, 2 * Math.PI)
    g.fill()
    g.fillStyle = '#fffdfa'
    g.fillRect(11, 56, 106, 16)
    g.textAlign = 'center'
    g.font = 'bold 21px sans-serif'
    g.fillText('DO NOT', 64, 44, 89)
    g.fillText('ENTER', 64, 100, 86)
  })
  owned.push(b.materials[key])
  b.post(0x767878, w.x, y - 0.15, w.z, 3.04, 0.066)
  w.ledge(0x959794, 0, y + 2.62, 0.78, 0.78, 0.045, 0.055)
  w.face(key, 0xffffff, -0.39, y + 2.23, 0.78, 0.78, 0.086)
}

// Hyde approach, Mapillary 1595204320876096. The small restriction
// plates are indistinct in this panorama. Only recreate the legible warning.
function hydeWarning(b: Batch, owned: Material[]) {
  const w = new Wall(b, -725.2, -1230.45, -725.2, -1229.45)
  const y = b.at(w.x, w.z)
  const key = artwork(b, 'lombardWarning', 128, 128, (g) => {
    g.translate(64, 64)
    g.rotate(Math.PI / 4)
    g.fillStyle = '#efaf23'
    g.fillRect(-44, -44, 88, 88)
    g.strokeStyle = '#302924'
    g.lineWidth = 2
    g.strokeRect(-41, -41, 82, 82)
    g.rotate(-Math.PI / 4)
    g.lineWidth = 9
    g.beginPath()
    g.moveTo(-5, 33)
    g.bezierCurveTo(22, -1, -38, 16, -11, -10)
    g.lineTo(0, -22)
    g.lineTo(0, -32)
    g.stroke()
    g.fillStyle = '#302924'
    g.beginPath()
    g.moveTo(-14, -26)
    g.lineTo(0, -46)
    g.lineTo(14, -26)
    g.fill()
    g.font = 'bold 31px sans-serif'
    g.fillText('5', 14, 12)
  })
  owned.push(b.materials[key])
  b.post(0x777675, w.x, y - 0.2, w.z, 2.53, 0.065)
  w.face(key, 0xffffff, -0.5, y + 1.66, 1, 1, 0.05)
}

// Mapillary 430871918857490 and 902725550396390. Retaining wall
// behind the north stair run, with a recessed gate below flowering shrubs.
function lowerGarden(b: Batch, near: boolean) {
  const gate = new Wall(b, -623, -1248.65, -618.8, -1248.65)
  const base = b.at(-620.9, -1247)
  gate.ledge(0x342e25, 2.1, base + 0.96, 4.2, 3.7, 0.25)
  gate.ledge(0x715942, 2.1, base + 2.8, 4.4, 0.33, 2.4, 1.04)
  for (const u of [0.16, 3.02, 4.04]) gate.ledge(0xb7a083, u, base + 0.98, 0.28, 3.74, 1.8, 0.78)
  if (near) {
    for (let i = 0; i < 16; i++) gate.ledge(0x514335, 0.39 + i * 0.16, base + 1, 0.12, 3.1, 0.07, 0.15)
    gate.ledge(0xe7c08e, 3.52, base + 2, 0.18, 0.24, 0.14, 0.2)
  }
  for (let i = 0; i < 26; i++) {
    const x = -634.5 + i * 1.25
    const z = -1247.95
    const y = b.at(x, z)
    const entry = x > -624 && x < -618.8
    const h = entry ? base + 3.15 : y + (x < -623 ? 1.48 : 2.18)
    if (!entry) b.box(0xded4be, x, (y + h) / 2 - 0.63, z, 1.27, h - y + 1.26, 0.52)
    const color = [0x3d592b, 0x4a6129, 0x394e22][i % 3]
    b.solid('crown', color, x, h + 0.18, z, 2.32, 1.48, 1.85, i)
    if (!near) continue
    if (!entry) b.solid('crown', color, x + 0.12, h - 0.43, z + 0.24, 1.3, 1.53, 1.04, i)
    if (i >= 7 && i <= 12) b.solid('crown', 0x963565, x, h + 0.84, z - 0.55, 1.69, 1.12, 1.62, i)
  }
  if (near) {
    urbanTrees(b, [
      [-627, -1249, 7.6],
      [-614, -1249, 8],
      [-608, -1249, 7.3],
      [-602, -1249, 8.2],
    ])
    return
  }
  for (const x of [-627, -614, -608, -602]) {
    const y = b.at(x, -1249)
    b.post(0x796044, x, y - 0.35, -1249, 5.6, 0.34)
    for (let k = 0; k < 4; k++)
      b.solid(
        'crown',
        k % 2 ? 0x758039 : 0x687234,
        x + 1.1 * Math.cos(k * 2),
        y + 5.1 + k * 0.38,
        -1249 + Math.sin(k * 2),
        3.9,
        4.1,
        3.6,
        k,
      )
  }
}

// Rounded shrubs in the spaces between successive turns. Leave the stair
// runs, the opening to Montclair and the inside of the bends clear.
export function lombardBeds(b: Batch, near: boolean, owned: Material[]) {
  if (near) {
    exitSign(b, owned)
    hydeWarning(b, owned)
  }
  if (near) stairs(b)
  lowerGarden(b, near)
  palm(new Wall(b, -688, -1225, -683, -1225), 1, 0, 11)
  for (let x = -723; x < -600; x += 1.27)
    for (let z = -1243; z < -1229; z += 1.28) {
      if (x > -607 || (x > -683 && x < -670 && z < -1237)) continue
      if (route.some(([a, c]) => (x - a) ** 2 + (z - c) ** 2 < 17)) continue
      const n = Math.abs(Math.round(x * 59 + z * 113))
      const y = b.at(x, z)
      const h = 1.15 + (n % 9) * 0.09
      b.solid(
        'crown',
        [0x466128, 0x375627, 0x617832][n % 3],
        x + 0.19 * Math.cos(n),
        y + 0.37,
        z + 0.22 * Math.sin(n),
        1.87,
        h,
        1.75,
        n,
      )
      if (!near || n % 3 === 0) continue
      for (let k = 0; k < 3; k++)
        b.solid(
          'crown',
          [0xe2dfc8, 0xc387ad, 0xa599d4, 0xdbb1bd][n % 4],
          x + 0.43 * Math.cos(n + k * 2),
          y + 0.31 + h * 0.46,
          z + 0.42 * Math.sin(n + k * 2),
          0.42,
          0.32,
          0.39,
          k,
        )
    }
}

// Hyde and Leavenworth views 1595204320876096 and 237643288386085.
// Retain the surveyed outlines and roof heights. Window divisions are estimates.
const paints: Record<string, number> = {
  '0143888': 0xbfc3a2,
  '0167721': 0xf6efde,
  '0123176': 0xd49372,
  '0147367': 0xe5d6b8,
  '0150764': 0xe8dcc3,
  '0143715': 0xe2bf92,
  '0031502': 0xeadbc4,
  '0093585': 0xeee6d2,
  '0020805': 0xd8bd9b,
  '0150617': 0xccc2aa,
  '0020610': 0xc6bdac,
  '0009299': 0x997f6c,
  '0016872': 0x918b83,
  '0017533': 0xeed7a5,
  '0032105': 0xb3cedd,
  '0021655': 0xe3e0ce,
  '0046886': 0xc78058,
  '0067998': 0xbabdc1,
  '0078342': 0xf3e6ca,
  '0042184': 0xeae8d8,
  '0015325': 0xf0d79c,
  '0080952': 0xd99f88,
  '0033339': 0xb56e56,
}
// Looking southeast from the upper turn, Mapillary 1070879093834025.
// Both projecting bays are in the survey outline. Use the existing faces.
function upperPair(w: Wall, id: string, edge: number, top: number, near: boolean) {
  const clay = id === '0046886'
  if (clay ? edge > 1 : id !== '0021655' || edge < 9 || edge > 12) return false
  const band = clay ? 0x984f37 : 0x91957c
  const frame = clay ? 0xe4b68c : 0xf4f0df
  const broad = clay && edge === 1
  const span = broad ? 2.22 : w.len
  const mid = span / 2
  for (const drop of [0.18, 3.28, 6.43]) {
    w.ledge(band, w.len / 2, top - drop, w.len, 0.22, 0.25, 0.1)
    if (near) w.ledge(frame, w.len / 2, top - drop + 0.14, w.len, 0.065, 0.29, 0.11)
  }
  for (const drop of [2.78, 5.88]) {
    const width = edge === 12 ? 1.45 : span * 0.76
    windowPane(w, mid, top - drop, width, 1.92, width > 1.2 ? 2 : 1, 0.04, frame)
  }
  if (!clay) {
    if (edge !== 12) windowPane(w, mid, top - 8.88, span * 0.83, 1.82, 2, 0.04, frame)
    return true
  }
  if (!broad) return true
  for (const u of [0.42, 1.12, 1.82]) {
    arch(w, u, top - 8.94, 0.27, 1.49, 0.36, 0.055, frame, 0x49302b)
    w.ledge(frame, u, top - 7.94, 0.54, 0.07, 0.09, 0.09)
  }
  const door = (span + w.len) / 2
  w.face('flat', 0x382622, door - 1.14, top - 6.24, 2.28, 2.55, 0.08)
  w.face('flat', 0x61372d, door - 0.5, top - 6.24, 1, 2.21, 0.105)
  for (const offset of [-1.21, 1.21]) w.ledge(frame, door + offset, top - 4.98, 0.16, 2.52, 0.32, 0.18)
  windowPane(w, door, top - 2.86, 2.18, 1.97, 3, 0.04, 0x794733)
  if (near) {
    w.ledge(0x76402c, door, top - 2.93, 2.32, 0.25, 0.48, 0.24)
    for (let j = -2; j <= 2; j++) {
      const [x, y, z] = w.pt(door + j * 0.39, top - 2.72, 0.28)
      w.b.solid('crown', 0x415d2d, x, y, z, 0.52, 0.34, 0.46, j)
    }
  }
  return true
}

// Compassdata 593365739187896. The terrace follows the two angled
// frontage edges. Use shaded openings behind the rail and support piers.
function middleTurn(w: Wall, id: string, edge: number, top: number, near: boolean) {
  if (id === '0150617') {
    if (edge > 1) return false
    const floor = top - 2.83
    const mid = w.len / 2
    w.face('flat', 0x242522, 0, floor - 4.25, w.len, 4.25, 0.045)
    w.face('flat', 0x393832, 0, floor, w.len, 2.7, 0.045)
    w.ledge(0xe7e2d4, mid, top - 0.13, w.len, 0.26, 0.91, 0.35)
    w.ledge(0xcfc7b2, mid, floor - 0.18, w.len, 0.36, 1.06, 0.4)
    w.ledge(0xa99579, 0.16, floor - 1.95, 0.32, 3.9, 0.48, 0.22)
    if (near) {
      railing(w, mid + (edge === 0 ? 0.13 : -0.13), floor, w.len + 0.26, 0.84, 0xedece1)
      w.ledge(0xe7e6df, mid, floor + 1.33, 0.075, 2.66, 0.075, 0.79)
    }
    return true
  }
  if (id !== '0020610' || edge < 8 || edge > 12) return false
  const upper = edge === 11
  const y = top - (upper ? 2.97 : 6.21)
  const width = w.len - 0.26
  const trim = 0xede9df
  if (upper) w.ledge(0xd5cbb7, w.len / 2, y + 0.83, w.len, 3.25, 0.39, 0.19)
  const out = upper ? 0.41 : 0.06
  windowPane(w, w.len / 2, y, width, 2.13, Math.max(2, Math.round(width / 0.55)), out, trim)
  if (near) for (const h of [0.48, 0.94, 1.8]) w.face('flat', trim, 0.13, y + h, width, 0.04, out + 0.065)
  w.ledge(trim, w.len / 2, top - 0.08, w.len, 0.16, 0.28, 0.12)
  return true
}

function hydeCorner(w: Wall, edge: number, top: number, near: boolean, parts: Part[]) {
  const street = edge === 4
  const trim = 0xece7da
  const y = w.b.at(w.x, w.z)
  w.ledge(trim, w.len / 2, top - 0.13, w.len, 0.24, 0.42, 0.2)
  if (street) {
    garage(w, 2.66, y, 3.5, 0xbebcb4, false)
    arch(w, 5.85, y, 0.67, 2.42, 0.37, 0.09, trim, 0x373130)
  } else {
    const [x, , z] = w.pt(10, 0)
    const floor = w.b.at(x, z)
    arch(w, 10, floor, 0.65, 2.48, 0.4, 0.1, trim, 0x302c29)
    for (const u of [8.32, 11.65]) windowPane(w, u, floor + 1.18, 0.85, 1.13, 2)
  }
  const u = street ? 1.56 : w.len - 1.56
  const start = top - 6.23
  w.ledge(0xbabdc1, u, (top + start) / 2, 3.12, top - start, 0.59, 0.26)
  const bay = bow(w, parts, street ? 5.65 : 9.94, 3.32, top - 6.23, top - 0.29, 0xaaaeb2)
  for (let j = 0; j < 3; j++) {
    const sill = top - 2.63 - j * 3.05
    if (j < 2) windowPane(w, u, sill, 1.86, 1.8, 1, 0.57, trim)
    if (!street) for (const at of [2, 5.6]) windowPane(w, at, sill, 1.42, 1.72, 2)
    if (j === 2) continue
    for (const panel of bay) windowPane(panel, panel.len / 2, sill, panel.len * 0.91, 1.85, 2)
  }
  if (near)
    for (const side of [-1, 1]) w.ledge(trim, (street ? 5.65 : 9.94) + side, top - 6.4, 0.19, 0.37, 0.6, 0.25)
}

function lowerFacade(w: Wall, id: string, top: number, near: boolean) {
  const west = id === '0093585'
  const count = Math.max(1, Math.round(w.len / 4))
  const step = w.len / count
  w.ledge(west ? 0xe6d9be : 0xa45d42, w.len / 2, top - 0.14, w.len, 0.28, 0.69, 0.21)
  if (near) w.ledge(0xeee3ce, w.len / 2, top - 0.38, w.len, 0.17, 0.54, 0.14)
  for (let j = 0; j < count; j++) {
    for (const drop of [3.13, 6.36])
      windowPane(w, (j + 0.5) * step, top - drop, step * 0.65, 2.09, 3, 0.04, west ? 0xf0ede1 : 0x624e3a)
  }
  if (near && w.dx > 0.8 && w.len > 4) {
    w.ledge(0xe5d4ba, w.len / 2, top - 3.55, w.len, 0.18, 0.89, 0.38)
    railing(w, w.len / 2, top - 3.46, w.len, 0.73, west ? 0xe7dbc6 : 0x4e4337)
  }
}

// Leavenworth above Lombard, Mapillary 482022340036874,
// 175302525177658 and 155933517036666. The curb runs near x=-593.25.
function leavenworthWall(b: Batch, parts: Part[], near: boolean) {
  const wall = new Wall(b, -596.6, -1249, -596.6, -1278)
  const cap = b.at(-596.6, -1265) + 5.1
  const cream = 0xe6d8c3,
    trim = 0x77766b
  const outline: [number, number][] = [
    [-596.6, -1249],
    [-596.6, -1278],
    [-597.1, -1278],
    [-597.1, -1249],
  ]
  shell(b, parts, outline, Math.min(b.at(-596.6, -1278), b.at(-596.6, -1249)) - 1, cap, cream)
  wall.ledge(trim, 14.5, cap, 29, 0.17, 0.64, -0.2)
  wall.ledge(0xd6c5aa, 14.5, cap - 0.29, 29, 0.22, 0.56, -0.18)
  const sill = b.at(-596.6, -1275) + 1.02
  arch(wall, 25.7, sill, 1.36, cap - sill - 1.26, 0.49, 0.042, 0xf1e4d2, 0xb4987d)
  wall.ledge(cream, 25.7, cap - 2.31, 3.45, 3.72, 0.28, -0.13)
  for (const offset of [-1.55, 1.55]) wall.ledge(cream, 25.7 + offset, cap - 2.55, 0.25, 4.18, 0.44, -0.02)
  for (const u of [1, 2.8, 4.5, 6.1, 7.9, 10, 22.3, 24, 25.7, 27.4, 28.4]) {
    const y = u > 20 ? b.at(-596.6, -1249 - u) + 0.66 : cap + 0.15
    b.solid('crown', u % 2 < 1 ? 0x364c27 : 0x293f22, -596.96, y, -1249 - u, 2.1, 2.32, 2.85, u)
    if (near && u < 11) b.solid('crown', 0x344524, -596.47, cap - 0.88, -1249 - u, 0.52, 2.61, 0.86, u)
  }
}

export function lombardHouse(b: Batch, lot: Building, near: boolean) {
  const paint = paints[lot.id]
  if (!paint) return
  const { p, base, top, id } = lot
  const north = p[0][1] < -1245
  const parts: Part[] = []
  // The little garden garage has a shallow gable, not a second floor.
  if (id === '0167721') {
    const floor = b.at(-578.6, -1298.5)
    const eave = floor + 2.68
    shell(b, parts, p, base - 4, eave, paint)
    const door = new Wall(b, ...p[2], ...p[3])
    garage(door, door.len / 2, floor, 3.03, 0xeeeadd, false)
    door.ledge(0x766353, door.len / 2, floor + 2.35, 3.12, 0.12, 0.16, 0.08)
    for (const [i, j] of [
      [2, 3],
      [0, 1],
    ]) {
      b.triangle(
        'flat',
        paint,
        [p[i][0], eave, p[i][1]],
        [p[j][0], eave, p[j][1]],
        [(p[i][0] + p[j][0]) / 2, eave + 0.46, (p[i][1] + p[j][1]) / 2],
      )
    }
    for (const side of [-1, 1]) {
      const z = -1298.44 + side * 1.98
      const [a, c] = side < 0 ? [-578.86, -573.43] : [-573.43, -578.86]
      b.quad('flat', 0x675d54, [a, eave, z], [a, eave + 0.5, -1298.44], [c, eave + 0.5, -1298.44], [c, eave, z])
    }
    for (const [start, end] of [
      [-1322.5, -1316.1],
      [-1314.1, -1300.24],
      [-1296.7, -1289.1],
    ]) {
      const height = (z: number) => b.at(-578.52, z) + 1.44
      b.quad(
        'flat',
        paint,
        [-578.52, base - 4, start],
        [-578.52, base - 4, end],
        [-578.52, height(end), end],
        [-578.52, height(start), start],
      )
      if (near) {
        const panels = new Wall(b, -578.52, start, -578.52, end)
        for (let u = 0; u < panels.len; u += 0.46)
          panels.ledge(0xd3caba, u, height(start + u) - 0.86, 0.024, 1.68, 0.035, 0.02)
      }
      for (let z = start + 0.8; z < end; z += 1.7)
        if (z > -1300.3 || z < -1316.1) b.solid('crown', 0x405524, -576.79, height(z) + 0.48, z, 3.2, 2.35, 3.2, z)
    }
    // The downhill entrance separates the two runs of fence (130762939580607).
    const gate = new Wall(b, -578.52, -1316.1, -578.52, -1314.1)
    for (const u of [0, 2]) gate.ledge(paint, u, b.at(-578.52, -1316.1 + u) + 0.65, 0.29, 2.05, 0.32, 0)
    for (const z of [-1317.2, -1313.1, -1301]) {
      const y = b.at(-578.9, z)
      b.solid('crown', 0x4b5835, -578.93, y + 0.23, z, 0.83, 0.68, 1.84, z)
      if (near)
        for (let n = -2; n <= 2; n++)
          b.solid('crown', 0x96658a, -579.07, y + 0.42 + 0.08 * Math.cos(n), z + n * 0.32, 0.45, 0.32, 0.49, n)
    }
    for (let z = -1314; z < -1299; z += 2.6) {
      b.solid('crown', 0x354826, -569, b.at(-569, z) + 2.7, z, 6.5, 6.9, 6, z)
    }
    // Garden pavilion visible behind the downhill fence in 388057883400950.
    for (const [cx, cz, radius, level] of [
      [-576.7, -1304.1, 1.62, floor],
      [-574.4, -1309.9, 1.37, floor - 1.34],
    ]) {
      const edge = (angle: number, scale = 1, rise = 0): [number, number, number] => [
        cx + scale * radius * Math.cos(angle),
        level + 2.42 + rise,
        cz + scale * radius * Math.sin(angle),
      ]
      for (let i = 0; i < 8; i++) {
        const a = edge((i * Math.PI) / 4),
          c = edge(((i + 1) * Math.PI) / 4)
        const innerA = edge((i * Math.PI) / 4, 0.38, 0.77)
        const innerC = edge(((i + 1) * Math.PI) / 4, 0.38, 0.77)
        b.quad('flat', 0x908a78, c, a, innerA, innerC)
        b.triangle('flat', 0x908a78, innerC, innerA, [cx, level + 4.21, cz])
        const rail = new Wall(b, a[0], a[2], c[0], c[2])
        rail.ledge(paint, 0, level + 0.94, 0.11, 3, 0.11, 0)
        rail.ledge(paint, rail.len / 2, level + 2.4, rail.len, 0.13, 0.16, 0)
      }
    }
    return recordProfile(lot, parts)
  }
  shell(b, parts, p, base - 4, top, paint, 0x918678)
  const hyde = id === '0067998',
    foot = id === '0078342'
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    // Leavenworth east, Mapillary 175302525177658 and 155933517036666.
    // The street runs below the homes here. Keep the lower masonry blind.
    if (id === '0123176' || id === '0147367' || id === '0150764' || id === '0143715' || id === '0143888') {
      const corner = id === '0123176'
      const front = i === (corner ? 3 : id === '0147367' ? 8 : id === '0143888' ? 6 : 4)
      const cap = 57.8
      if (front || (id === '0143888' && i === 4) || (corner && i >= 4 && i <= 6)) {
        w.face('flat', 0xb6aa96, -0.16, base - 4, w.len + 0.32, cap - base + 4, 0.035)
        w.ledge(0xd2c5ae, w.len / 2, cap, w.len, 0.17, 0.27, 0.06)
        if (near)
          for (let y = cap - 0.28; y > base - 1; y -= 0.23)
            w.face('flat', 0x908573, -0.16, y, w.len + 0.32, 0.019, 0.044)
      }
      if (w.len > 2) {
        w.ledge(0xe9d7bb, w.len / 2, top - 0.2, w.len, 0.29, 0.46, 0.09)
        const count = Math.ceil(w.len / 4)
        for (let j = 0; j < count; j++)
          for (const y of [cap + 0.52, cap + 3.69])
            windowPane(w, ((j + 0.5) * w.len) / count, y, 2.12, 1.87, 3, 0.04, 0xf9efdc)
        if (front && id === '0147367') {
          w.ledge(paint, 4.7, cap + 1.19, 1.52, 1.91, 0.84, 0.39)
          windowPane(w, 4.7, cap + 0.46, 1.36, 1.51, 2, 0.83, 0xf9efdc)
        }
      }
      continue
    }
    if (id === '0031502') {
      if (i === 0) leavenworthWall(b, parts, near)
      if (w.len > 2) {
        const count = Math.ceil(w.len / 4.5)
        const span = w.len / count
        for (const drop of [0.27, 3.6, 6.92]) w.ledge(0x888578, w.len / 2, top - drop, w.len, 0.21, 0.39, 0.1)
        for (let j = 0; j < count; j++)
          for (const drop of [2.91, 6.12])
            windowPane(w, span * (j + 0.5), top - drop, Math.min(2.68, span * 0.74), 1.92, 3, 0.05, 0xf6ebd7)
      }
      continue
    }
    if (id === '0093585' || id === '0020805') {
      if (w.len > 2) lowerFacade(w, id, top, near)
      continue
    }
    if (hyde && (i === 3 || i === 4)) {
      hydeCorner(w, i, top, near, parts)
      continue
    }
    if ((id === '0080952' && i === 4) || (id === '0033339' && i === 0)) {
      southBendFront(w, id, top, parts, near)
      continue
    }
    if (id === '0032105' && i === 4) {
      lombardTerrace(w,top,near)
      continue
    }
    if (upperPair(w, id, i, top, near) || middleTurn(w, id, i, top, near)) continue
    if (id === '0150617') continue
    if (w.len < 2) continue
    w.ledge(0xf3ecdb, w.len / 2, top - 0.12, w.len, 0.24, 0.36, 0.09)
    const front = north ? w.dx > 0.8 && w.z > -1250 : w.dx < -0.8 && w.z < -1224
    if (north && front && (id === '0009299' || id === '0016872')) {
      w.face('flat', 0x8b5041, 0, base - 4, w.len, 7, 0.08)
      w.ledge(0x604135, w.len / 2, base + 3, w.len, 0.17, 0.34, 0.12)
      if (near)
        for (let u = 1; u < w.len; u += 2.3) {
          const [x, , z] = w.pt(u, 0, 0.85)
          const y = Math.max(base + 3, b.at(x, z))
          b.box(0x855a46, x, (base - 3 + y) / 2, z, 2.32, y - base + 3, 0.88, w.yaw)
          b.solid('crown', 0x455827, x, y + 0.44, z, 2.68, 1.85, 1.6, u)
        }
    }
    if (front && id === '0017533') {
      w.ledge(0xf5ead5, w.len / 2, top - 3.22, w.len, 0.22, 1.12, 0.46)
      windowPane(w, w.len / 2, top - 5.92, w.len - 0.48, 2.42, 10, 0.18)
    }
    const end = (hyde && w.dz > 0.9) || (foot && w.dz < -0.9)
    if (foot && front) {
      // Two narrow windows follow the dark garage along the stair frontage.
      const floor = b.at(w.x, w.z)
      if (near) for (const u of [4.92, 6.38]) windowPane(w, u, floor + 1.48, 0.48, 1.05, 2)
    }
    const count = Math.max(1, Math.round(w.len / 3.8))
    const step = w.len / count
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * step
      const projecting =
        (north && front && id === '0009299' && j === 1) ||
        (front && (foot || hyde || id === '0015325') && j % 2 === 0) ||
        (end && j === 1)
      const garageBay = foot && front && j === 0
      const faces = projecting
        ? bow(w, parts, u, step * 0.89, top - (garageBay ? 6.2 : 9.1), top - 0.26, paint)
        : []
      if (foot && front && projecting) {
        for (const f of faces) {
          for (const y of [top - (garageBay ? 6.2 : 9.1), top - 3.23, top - 0.24])
            f.ledge(0x42564b, f.len / 2, y, f.len + 0.07, 0.17, 0.24, 0.065)
        }
      }
      for (let floor = 0; floor < 3; floor++) {
        const y = top - 2.48 - floor * 2.96
        if (front && id === '0017533' && floor === 1) continue
        if (floor === 2 && ((north && top - base < 12.35) || garageBay || (j === 0 && end && !foot))) continue
        if (!near) w.face('flat', 0x394752, u - step * 0.29, y, step * 0.58, 1.63, projecting ? 0.94 : 0.06)
        else if (projecting) {
          for (const f of faces) windowPane(f, f.len / 2, y, f.len * 0.94, 1.78, f.len > 1.5 ? 2 : 1)
        } else windowPane(w, u, y, Math.min(2.35, step * 0.68), 1.63, 2)
      }
      if (near && !north && (front || end) && step > 3 && j === 0) {
        const [x, , z] = w.pt(u, 0)
        const ground = b.at(x, z)
        if (foot && end) continue
        if (foot && front) garage(w, u, ground, step - 0.26, 0x46554d, false)
        else if (end) garage(w, u, ground, step - 0.36, 0xdddcd6, true)
        else if (ground + 2.65 < top - 9) garage(w, u, ground, step - 0.36, 0xd5d2c6, true)
      }
    }
  }
  return recordProfile(lot, parts)
}

// OSM stair ways flanking Lombard. Follow the local grade at each tread.
const flights = [
  {
    count: 0,
    path: [
      [-683.2, -1246.06],
      [-724.97, -1245.8],
    ],
  }, // 110803261
  {
    count: 0,
    path: [
      [-597.24, -1244.49],
      [-614.18, -1244.67],
      [-623.6, -1245.67],
      [-638.97, -1244.43],
      [-640.43, -1244.32],
      [-643.44, -1244.25],
      [-646.24, -1244.7],
      [-648.3, -1245.26],
    ],
  }, // 119458101
  {
    count: 0,
    path: [
      [-648.3, -1245.26],
      [-651.32, -1245.18],
      [-658.16, -1245.11],
      [-660.65, -1244.86],
      [-664.04, -1244.08],
      [-666.89, -1244.22],
      [-669.88, -1244.89],
      [-671.42, -1244.18],
    ],
  }, // 179749156
  {
    count: 169,
    path: [
      [-677.19, -1228.04],
      [-669.75, -1227.58],
      [-663.52, -1227.87],
      [-659.71, -1228.28],
      [-656.15, -1228.58],
      [-651.44, -1228.56],
      [-641.99, -1227.69],
      [-633.33, -1227.51],
      [-625.31, -1228.22],
      [-622.53, -1228.32],
      [-620.09, -1228.15],
      [-618.04, -1227.75],
      [-615.9, -1227.09],
      [-613.59, -1226.67],
      [-602.07, -1226.8],
      [-596.59, -1229.1],
    ],
  }, // 198877614
  {
    count: 29,
    path: [
      [-724.54, -1227.45],
      [-709.76, -1227.91],
    ],
  }, // 1011562143
  {
    count: 36,
    path: [
      [-702.15, -1227.76],
      [-697.18, -1227.78],
      [-686.55, -1228.48],
    ],
  }, // 1011562145
  {
    count: 5,
    path: [
      [-679.4, -1228.13],
      [-678.22, -1228.08],
      [-677.19, -1228.04],
    ],
  }, // 1011562146
  {
    count: 11,
    path: [
      [-686.55, -1228.48],
      [-683.94, -1228.24],
      [-681.85, -1228.06],
    ],
  }, // 1011562147
  {
    count: 16,
    path: [
      [-681.85, -1228.06],
      [-679.4, -1228.13],
    ],
  }, // 1011562148
]

function stairs(b: Batch) {
  for (const { count, path } of flights) {
    const run = Math.abs(path.at(-1)![0] - path[0][0])
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [a, c] = path[j]
      const wall = new Wall(b, x, z, a, c)
      const n = Math.max(1, Math.round(wall.len * (count ? count / run : 2)))
      const step = wall.len / n
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * step
        const [px, , pz] = wall.pt(u, 0)
        const y = b.at(px, pz)
        wall.ledge(0xbdb3a2, u, y + 0.035, step + 0.012, 0.36, 1.14)
      }
    }
  }
}

// Leavenworth and Chestnut, views 647602989722572 and 150640240544047.
// Leave the photographed Chestnut elevation in place.
export function chestnutCorner(w: Wall, edge: number, base: number, top: number, near: boolean) {
  if (edge < 4 || edge > 6) return false
  const cream = 0xebe5d7,
    trim = 0xfff6e3,
    stone = 0x576170
  const mid = w.len / 2
  const threshold = w.b.at(-579.5, -1324.4) + 0.48
  w.face('flat', cream, 0, base - 2, w.len, top - base + 2)
  w.face('flat', stone, 0, base - 2, w.len, threshold - base + 1.96, 0.018)
  for (const drop of [0.17, 0.51]) w.ledge(trim, mid, top - drop, w.len, 0.16, 0.31, 0.07)
  if (edge !== 6) {
    w.ledge(trim, mid, threshold, w.len, 0.14, 0.21, 0.06)
    for (const drop of [2.82, 5.94])
      windowPane(w, mid, top - drop, Math.min(w.len - 0.42, 1.42), 1.86, 1, 0.02, trim)
    if (edge === 4) windowPane(w, mid, threshold + 0.32, 1.05, 0.83, 2, 0.02, trim)
    return true
  }
  const door = 3.04
  for (const [u, span, lift] of [
    [0.74, 1.48, 0.23],
    [1.72, 0.48, 0.5],
    [4.78, 1.46, 0.78],
  ]) {
    w.face('flat', stone, u - span / 2, threshold - 0.06, span, lift, 0.03)
    w.ledge(trim, u, threshold + lift - 0.06, span, 0.1, 0.18, 0.06)
  }
  w.ledge(trim, door, threshold + 3.41, 2.8, 0.13, 0.63, 0.18)
  windowPane(w, door, top - 2.82, 1.42, 1.86, 1, 0.02, trim)
  w.face('flat', 0x514c45, door - 0.92, threshold, 1.84, 2.91, 0.035)
  w.face('flat', 0xd5cdba, door - 0.65, threshold, 1.3, 2.42, 0.06)
  for (const offset of [-1.04, 1.04]) {
    w.ledge(trim, door + offset, threshold + 1.44, 0.26, 2.92, 0.34, 0.15)
    w.ledge(trim, door + offset, threshold + 2.8, 0.38, 0.23, 0.42, 0.17)
  }
  w.ledge(trim, door, threshold + 3.04, 2.63, 0.35, 0.55, 0.2)
  if (near) {
    for (let i = 0; i < 4; i++)
      w.ledge(0x93918a, door, threshold - 0.09 - i * 0.16, 2.15, 0.18, 0.29, 0.16 + i * 0.27)
    w.ledge(0x59422b, door - 0.46, threshold + 1.02, 0.09, 0.13, 0.07, 0.1)
  }
  return true
}

// Northbound Leavenworth, Mapillary 647602989722572. The small plate is indistinct.
function stopPost(b: Batch, owned: Material[], sign: Wall, shared?: string) {
  const y = b.at(sign.x, sign.z)
  const key = shared ?? artwork(b, 'chestnutStop', 128, 128, (g) => {
    g.beginPath()
    for (let i = 0; i < 8; i++) {
      const angle = ((i + 0.5) * Math.PI) / 4
      g.lineTo(64 + 66 * Math.cos(angle), 64 + 66 * Math.sin(angle))
    }
    g.closePath()
    g.fillStyle = '#bf2024'
    g.fill()
    g.lineWidth = 4
    g.strokeStyle = '#fffaf2'
    g.stroke()
    g.fillStyle = '#fffaf2'
    g.textAlign = 'center'
    g.font = 'bold 47px sans-serif'
    g.fillText('STOP', 64, 81, 106)
  })
  if (!shared) owned.push(b.materials[key])
  b.post(0x505150, sign.x, y - 0.15, sign.z, 2.99, 0.06)
  // The lettering texture is double-sided. Cover its reverse with the
  // unpainted octagon, slightly behind the printed face and ahead of the pole.
  const rim = (i: number) => {
    const angle = (i + 0.5) * Math.PI / 4
    return sign.pt(0.426 * Math.cos(angle), y + 2.54 + 0.426 * Math.sin(angle), 0.032)
  }
  for (let i = 1; i < 7; i++) b.triangle('flat', 0x92928c, rim(0), rim(i + 1), rim(i))
  sign.face(key, 0xffffff, -0.4, y + 2.14, 0.8, 0.8, 0.044)
  sign.ledge(0x992423, 0, y + 2.04, 0.45, 0.14, 0.04, 0.045)
  return key

}

export function northPointStop(b: Batch, owned: Material[]) {
  // Leavenworth looking north, WavyPanels 251557706632890.
  const sign = new Wall(b, -581.32, -1640.8, -580.32, -1640.8)
  stopPost(b, owned, sign)
  const key = artwork(b,'northPointOnly',128,160,g=>{
    g.fillStyle='#f7f5ec'
    g.fillRect(0,0,128,160)
    g.fillStyle=g.strokeStyle='#222'
    g.lineWidth=14
    g.beginPath()
    g.moveTo(33,98)
    g.quadraticCurveTo(30,47,77,47)
    g.stroke()
    g.beginPath()
    g.moveTo(70,14)
    g.lineTo(113,47)
    g.lineTo(70,78)
    g.fill()
    g.font='bold 39px sans-serif'
    g.fillText('ONLY',10,144,108)
  })
  owned.push(b.materials[key])
  sign.face(key,0xffffff,-0.39,b.at(sign.x,sign.z)+2.96,0.78,0.98,0.045)
}

export function chestnutStop(b: Batch, owned: Material[]) {
  stopPost(b, owned, new Wall(b, -581.33, -1328.14, -580.33, -1328.14))
  const pole = b.at(-581.35, -1329.64)
  b.post(0x584337, -581.35, pole - 0.2, -1329.64, 10.8, 0.24)
  b.box(0x514336, -581.35, pole + 9.53, -1329.64, 2.24, 0.13, 0.14)
  for (const x of [-582.24, -580.46]) b.post(0x777875, x, pole + 9.57, -1329.64, 0.19, 0.1)
}

// Lower Leavenworth, WavyPanels 362725882151777 and marker_geo1 1012937131865305.
export function franciscoWall(b: Batch, near: boolean) {
  franciscoSteps(b)
  const point = (z: number): [number, number] => [-591.85 - Math.max(0, -1438 - z) * 0.87, z]
  for (let z = -1398; z > -1446; z -= 2) {
    const w = new Wall(b, ...point(z), ...point(z - 2))
    const cap = b.at(-595, Math.max(-1438, z)) + 1.12
    const foot = b.at(-585, z - 2) - 1.5
    w.ledge(0x948b7c, w.len / 2, (foot + cap) / 2, w.len + 0.04, cap - foot, 0.44, -0.22)
    w.face('flat', 0x948b7c, 0, foot, w.len, cap - foot, 0.008)
    w.face('flat', 0x76736f, 0, foot, w.len, cap - foot - 2.55, 0.025)
    w.ledge(0xb2a695, w.len / 2, cap, w.len + 0.06, 0.19, 0.65, -0.12)
    w.ledge(0xa29887, w.len / 2, cap - 2.54, w.len, 0.13, 0.27, 0.02)
    if (near) {
      w.face('flat', 0x736c63, 0.14, cap - 2.13, w.len - 0.28, 1.72, 0.03)
      w.face('flat', 0x8d8477, 0.21, cap - 2.09, w.len - 0.37, 1.59, 0.05)
    }
  }
}

// Francisco lookout and stairs, Mapillary 128548283365424 and 1887224579373055.
function franciscoSteps(b: Batch) {
  const start = -598,
    end = -610,
    z = -1450
  const base = b.at(start, z)
  const rise = b.at(end, z) - base
  const count = 44
  for (let i = 0; i < count; i++) {
    const x = start - ((i + 0.5) * 12) / count
    b.box(0xbbb5ac, x, base + (rise * (i + 1)) / count - 0.18, z, 12 / count + 0.01, 0.48, 3.36)
  }
  for (const side of [-1, 1]) {
    const edge = z + side * 1.64
    b.rod(0x494743, [start, base + 1, edge], [end, base + rise + 1, edge], 0.07)
    for (let i = 0; i <= 8; i++) b.post(0x494743, start - i * 1.5, base + (rise * i) / 8, edge, 1.02, 0.06)
  }
  // Close the terrace behind the parapet where the relief grid turns downhill.
  b.quad(
    'flat',
    0xc3b9a6,
    [-609, 43.99, -1448.1],
    [-609, 43.99, -1442.8],
    [-599, 42.39, -1442.8],
    [-599, 42.39, -1448.1],
  )
  const wall = new Wall(b, -598.81, -1446, -598.81, -1448.28)
  wall.ledge(0x898579, 1.14, 39.4, 2.28, 8, 0.55, -0.2)
  wall.ledge(0xb6b1a3, 1.14, 43.46, 2.28, 0.19, 0.69, -0.2)
  for (let i = 0; i < 9; i++) {
    const x = -599.5 - i
    const cap = 43.43 + (i + 0.5) * 0.16
    b.box(0x898579, x, (cap + 35) / 2, -1448.15, 1.01, cap - 35, 0.41)
    b.box(0xb6b1a3, x, cap, -1448.15, 1.01, 0.14, 0.5)
  }
}

// The garden side is mostly blank. The east windows and small balconies
// sit above the ivy screen (Mapillary 1830025007916760 and 1468905831332070).
export function lookoutHouse(w: Wall, i: number, base: number, top: number, near: boolean) {
  if (i < 1 || i > 10) return false
  const stucco = 0xefe8db,
    iron = 0x293337
  w.face('flat', stucco, 0, base - 3, w.len, top - base + 3)
  if (i === 1) {
    for (const u of [2.4, 8.6]) windowPane(w, u, top - 1.97, 1.26, 1.41, 2, 0, iron)
    w.ledge(stucco, 3.95, top - 5.2, 7.9, 1.02, 1.26, 0.55)
    return true
  }
  if (w.len < 1.5) return true
  const count = Math.ceil(w.len / 3.8)
  for (let j = 0; j < count; j++) {
    const u = (w.len * (j + 0.5)) / count
    for (const y of [top - 2.5, top - 5.7, top - 8.9]) windowPane(w, u, y, 1.38, 1.83, 2, 0, iron)
    if (i === 4 || i === 8) {
      w.ledge(stucco, u, top - 2.62, 1.74, 0.18, 0.91, 0.4)
      if (near) railing(w, u, top - 2.54, 1.72, 0.83, iron)
    }
  }
  return true
}

export function lookoutGarden(b: Batch, near: boolean, owned: Material[]) {
  const ivy = new Wall(b, -597.3, -1469, -597.3, -1485)
  const bank = new Wall(b, -596.6, -1452.2, -596.6, -1469)
  ivy.ledge(0x363826, 8, 35, 16, 10, 0.5)
  bank.ledge(0x77736a, 8.4, 34.8, 16.8, 6.4, 0.54)
  bank.ledge(0x394525, 8.4, 38.8, 16.8, 2, 0.6)
  for (let i = 0; i < 10; i++) {
    const z = -1453.2 - i * 1.61
    b.solid('crown', i % 2 ? 0x354725 : 0x273921, -599.4, 39.3 + Math.sin(i), z, 4.6, 3.8, 3.2, i)
    b.solid('crown', i % 3 ? 0x384929 : 0x483039, -602, 41 + Math.cos(i), z, 5.1, 5.6, 4.9, i)
  }
  if (!near) return
  const rng = random(23796)
  const key = artwork(b, 'lookoutIvy', 512, 384, (g) => {
    const colors = ['#37331d', '#422327', '#516030', '#3a411f', '#734137', '#353e20']
    for (let i = 0; i < 2100; i++) {
      const x = rng() * 526 - 7,
        y = rng() * 398 - 7
      g.fillStyle = colors[Math.floor(rng() * colors.length)]
      for (let j = 0; j < 14; j++) {
        g.globalAlpha = 0.5 + rng() * 0.5
        g.beginPath()
        g.ellipse(
          x + rng() * 18 - 9,
          y + rng() * 18 - 9,
          1.2 + rng() * 2,
          2 + rng() * 3,
          rng() * 3,
          0,
          2 * Math.PI,
        )
        g.fill()
      }
    }
  })
  owned.push(b.materials[key])
  ivy.face(key, 0x907978, 0, 30, 16, 10.22, 0.28)
  bank.face(key, 0x68705a, 0, 35.45, 16.8, 4.36, 0.34)
  for (const [x, z] of [
    [-594, -1454.6],
    [-593.8, -1476.4],
  ]) {
    const y = b.at(x, z)
    b.post(0x767a76, x, y - 0.1, z, 2.92, 0.054)
    b.box(0xd2d4cc, x, y + 2.61, z, 0.34, 0.49, 0.04, 0.41)
    b.box(0x99332d, x + 0.011, y + 2.76, z + 0.025, 0.31, 0.06, 0.02, 0.41)
  }
  new Wall(b, -599.9, -1469, -597.3, -1469).face(key, 0x907978, 0, 31, 2.6, 9.2, 0)
  palm(ivy, 16.8, 1.3, 11, 0.94)
}

// Driveway and planted separation between 0059032 and the next building downhill.
export function leavenworthApron(b: Batch, near: boolean) {
  const joints = [-1487.6, -1490.8, -1493.5, -1495.9, -1498.2]
  for (let i = 1; i < joints.length; i++) {
    const z = joints[i - 1],
      end = joints[i]
    const x = z === -1487.6 ? -599.95 : -598.91
    const at = (u: number, v: number): [number, number, number] => [u, b.at(u, v) + 0.04, v]
    b.quad('flat', 0xafa99e, at(x, z), at(-596, z), at(-596, end), at(x, end))
  }
  for (let i = 0; i < 5; i++) {
    const x = -598.8 - i * 1.4
    const h = b.at(x, -1502)
    for (let n = 0; n < 7; n++)
      b.solid(
        'crown',
        n % 2 ? 0x304726 : 0x253b20,
        x + 0.46 * Math.cos(n),
        h + 0.42 + n * 0.72,
        -1502.1 + Math.sin(n) * 0.54,
        2.3,
        2.28,
        2.64,
        i + n,
      )
  }
  if (!near) return
  const y = b.at(-599, -1499.4)
  for (let i = 0; i < 13; i++) b.box(0x908a80, -599 - i * 0.32, y + 0.19 * i, -1499.4, 0.33, 0.28, 1.34)
  b.rod(0x555559, [-599, y + 1, -1499.98], [-602.84, y + 3.28, -1499.98], 0.06)
  for (let i = 0; i <= 12; i += 4) b.post(0x555559, -599 - i * 0.32, y + 0.19 * i, -1499.98, 1, 0.05)
}

// Leavenworth frontage at Bay. Keep the surveyed angled and square bays.
export function bayApartments(w: Wall, i: number, base: number, top: number, near: boolean) {
  if (i >= 37 && i <= 45) {
    const grade = w.b.at(-610, -1539)
    const sill = grade + 4.4
    const projected = i === 39 || i === 45
    const color = projected ? 0xb6c1ca : 0xe1e1dc
    w.face('flat', color, 0, base, w.len, top - base)
    if (w.len < 1) return true
    const panels = Math.ceil(w.len / 4.5)
    const span = w.len / panels
    const levels = Math.max(1, Math.round((top - sill) / 3))
    const pitch = (top - sill) / levels
    for (let j = 0; j < panels; j++) {
      const x = j * span
      const u = x + span / 2
      w.face('flat', 0x989490, x, base, span, sill - base, 0.02)
      w.face('flat', 0xbcc3c7, x + 0.18, base, span - 0.36, grade + 1.7 - base, 0.04)
      w.face('flat', 0x24292a, x + 0.18, grade + 1.7, span - 0.36, 2.32, 0.04)
      if (near) {
        for (let t = 0.24; t < span - 0.18; t += 0.19)
          w.ledge(0x656563, x + t, grade + 2.86, 0.026, 2.32, 0.035, 0.08)
        w.ledge(0x777673, u, grade + 2.9, span, 0.05, 0.05, 0.08)
      }
      for (let k = 0; k < levels; k++) {
        const y = sill + k * pitch + 0.28
        windowPane(w, u, y, span - 0.47, pitch * 0.68, 3, 0, 0xecebe7)
        if (near) railing(w, u, y, span - 0.38, 0.14, 0x646b71)
      }
    }
    w.ledge(color, w.len / 2, sill, w.len, 0.22, 0.38, 0.14)
    return true
  }
  if (i < 13 || i > 36) return false
  const u = w.len / 2
  const grade = w.b.at(w.x + u * w.dx, w.z + u * w.dz)
  const bay = w.len > 2.5
  const escape = i === 23 || i === 25
  const paint = bay ? 0xaebbc3 : 0xe3e4df
  w.face('flat', paint, 0, base, w.len, top - base)
  if (!bay) return true
  const floors = Math.max(2, Math.round((top - grade - 2.5) / 3))
  const pitch = (top - grade - 2.5) / floors
  for (let j = 1; j <= floors; j++) {
    const y = top - j * pitch + 0.42
    windowPane(w, u, y, w.len - 0.46, pitch * 0.63, 3, 0, 0xe6e5df)
    if (!near) continue
    if (escape && j > 1) {
      for (const x of [u - 0.28, u + 0.28]) w.ledge(0xd3d5d4, x, y + pitch / 2, 0.05, pitch, 0.05, 0.9)
      for (let n = 1; n < 10; n++) w.ledge(0xd3d5d4, u, y + pitch * n / 10, 0.56, 0.035, 0.05, 0.9)
    }
    const depth = escape ? 0.82 : 0.14
    w.ledge(paint, u, y - 0.08, w.len, 0.16, depth, depth / 2)
    railing(w, u, y, w.len - 0.2, depth, escape ? 0xcaccc9 : 0x565b60)
  }
  if (near && (i === 25 || i === 28 || i === 32 || i === 13)) garage(w, u, grade, w.len - 0.26, 0xc7cbcf, false)
  else w.face('flat', 0x41484b, 0.14, grade - 0.4, w.len - 0.28, 2.68, 0.025)
  return true
}

// Bay Street pair seen from both sides of the common stair, October 2026.
export function bayCourt(w: Wall, id: string, i: number, base: number, top: number, near: boolean) {
  const east = id === '0135171'
  const inner = east ? i >= 2 : i <= 6 || i === 9
  if (inner) top = w.b.at(-631.4, -1538) + 3.56
  const paint = 0xe6c48d
  const iron = 0x493e37
  const grade = w.b.at(w.x + w.dx * w.len / 2, -1538)
  w.face('flat', paint, 0, base, w.len, top - base)
  if (east && i === 5 && near) {
    const y = w.b.at(-631.4, -1538)
    for (let n = 0; n < 13; n++)
      w.b.box(0x89513d, -631.4, y + n * 0.17, -1537.94 + n * 0.29, 1.48, 0.2, 0.31, 0)
    w.b.box(0x974c39, -631.4, y + 2.64, -1538.05, 1.55, 0.16, 0.95, 0)
  }
  if (i !== (east ? 1 : 7) && i !== (east ? 5 : 3) && i !== (east ? 3 : 5)) return true
  const wide = w.len > 4
  const count = wide ? 2 : 1
  const span = w.len / count
  for (let j = 0; j < count; j++) {
    const u = (j + 0.5) * span
    garage(w, u, grade, span - 0.2, 0xc9a676, false)
    if (!wide) continue
    const pitch = (top - grade - 2.44) / 2
    for (let level = 0; level < 2; level++) {
      if (level && j !== (east ? 0 : 1)) continue
      const y = grade + 2.8 + level * pitch
      windowPane(w, u, y, 1.32, pitch * 0.68, 2, 0, 0xffefd8)
      w.ledge(0xcdab78, u, y, 1.7, 0.12, 0.42, 0.17)
      w.ledge(0xcdab78, u, y + pitch * 0.68 + 0.1, 1.57, 0.09, 0.18, 0.07)
      if (near) railing(w, u, y, 1.62, 0.35, iron)
    }
  }
  return true
}

// The grade behind the paired homes is retained behind garages on Bay.
export function bayGardenWall(b: Batch, near: boolean) {
  const limits = [-641.82, -648.2, -655.1, -662.79]
  for (let i = 0; i < 3; i++) {
    const x = limits[i]
    const width = x - limits[i + 1]
    const w = new Wall(b, x, -1538.2, limits[i + 1], -1538.2)
    const y = b.at(x - width / 2, -1538.2)
    const h = [2.85, 3.05, 4.35][i]
    b.box([0x945f50, 0x756c62, 0x777d7b][i], x - width / 2, y + h / 2 - 0.5, -1536.2, width, h + 1, 4)
    w.ledge(0xaaa297, width / 2, y + h, width, 0.13, 0.32, 0.04)
    if (i !== 1) {
      const count = i === 0 ? 1 : 2
      for (let j = 0; j < count; j++) {
        const u = width * (j + 0.5) / count
        const span = i === 0 ? 3.5 : 3.2
        w.face('flat', 0x39454b, u - span / 2, y - 0.4, span, 2.65, 0.04)
        if (near) for (let k = 1; k < 5; k++)
          w.ledge(0x283337, u, y + k * 0.45, span, 0.024, 0.04, 0.06)
      }
    }
    for (let n = 0; n < 4; n++) {
      const u = x - width * (n + 0.5) / 4
      b.solid('crown', n % 2 ? 0x284224 : 0x354d27, u, y + h + 1.3 + Math.sin(u), -1534.9, 4, 5, 5, n + i)
    }
  }
}

// Bay west of the planted retaining wall. The garage wing is lower than
// the house and its upper windows sit back from the sidewalk.
export function bayBlueHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const grade = b.at(-675, -1538.5)
  const base = grade - 2
  const blue = 0x526777
  const trim = 0xe5e2d7
  const eave = grade + 5.9
  const front = new Wall(b, -662.79, -1538.5, -683.37, -1538.5)
  shell(b, parts, [[-662.79,-1538.5],[-671,-1538.5],[-671,-1533.39],[-662.79,-1533.39]], base, grade + 3.35, blue)
  shell(b, parts, [[-671,-1538.5],[-683.37,-1538.5],...lot.p.slice(0, 16)], base, eave, blue, 0x49474a)
  // Tree canopy rising from the slope behind the garage.
  for (let n = 0; n < 7; n++) {
    const x = -663 - n * 1.25
    b.solid("crown", n % 2 ? 0x344828 : 0x253e24, x, grade + 5.5 + Math.sin(n), -1531, 4.1, 5.6, 5, n)
  }
  const upper = new Wall(b, -673.1, -1534.7, -683, -1534.7)
  shell(b, parts, [[-673.1,-1534.7],[-683,-1534.7],[-683,-1531.2],[-673.1,-1531.2]], eave, eave + 2.38, blue, 0x464449)
  front.ledge(trim, 14.43, eave, 12.5, 0.15, 0.45, 0.15)
  upper.ledge(trim, 4.95, eave + 2.38, 10, 0.12, 0.36, 0.12)
  b.box(0x676472, -677, eave + 2.6, -1532, 0.83, 2.9, 0.78)
  b.box(0x343136, -677, eave + 4.1, -1532, 1, 0.2, 1)
  for (const u of [10.75, 18.1])
    windowPane(front, u, grade + 3.72, 3.68, 1.76, 4, 0, trim)
  windowPane(upper, 4.1, eave + 0.39, 2.2, 1.56, 3, 0, trim)
  for (const u of [2.8, 9.2, 12.55, 15.9]) {
    const y = b.at(-662.79 - u, -1538.5)
    front.face('flat', 0x22272c, u - 1.61, y - 0.55, 3.22, 2.9, 0.045)
    if (near) for (let n = 1; n <= 4; n++)
      front.ledge(0x363d42, u, y + n * 0.46, 3.21, 0.028, 0.04, 0.07)
  }
  if (near) for (let n = 0; n < 6; n++)
    front.ledge(0x445663, 4.1, grade + 2.48 + n * 0.15, 8.2, 0.025, 0.04, 0.03)
  return recordProfile(lot, parts)
}

// Four projecting bays along Bay Street. Retain the narrow rear lightwell.
export function bayShingles(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const wall = new Wall(b, -683.37, -1538, -700.4, -1538)
  const y = b.at(-691.9, -1538)
  const top = y + 11.32
  const siding = 0x55443e
  const cream = 0xe7d6bd
  const rust = 0x8c4230
  shell(b, parts, [[-683.37,-1538],[-700.4,-1538],...lot.p.slice(12)], y - 3, top, siding)
  wall.ledge(0x352a26, wall.len / 2, top, wall.len, 0.18, 0.3, 0.1)
  for (const [index, u] of [1.95, 6.02, 10.85, 15.05].entries()) {
    const floor = b.at(wall.x - u, wall.z)
    if (index < 2) garage(wall, u, floor, 2.9, 0xb7a994, false)
    else if (index === 2) {
      wall.face('flat', rust, u - 1.14, floor - 0.35, 2.28, 2.95, 0.04)
      wall.face('flat', 0x352728, u - 0.82, floor - 0.35, 1.64, 2.65, 0.06)
      if (near) wall.ledge(0xd8ba85, u + 0.53, floor + 1, 0.06, 0.32, 0.09, 0.1)
    }
    if (index !== 2) {
      for (const shift of [-1, 0, 1]) windowPane(wall, u + shift, y + 3.13, 0.89, 1.52, 1, 0, cream)
      wall.ledge(rust, u, y + 3, 3.35, 0.16, 0.43, 0.18)
      if (near) railing(wall, u, y + 3.08, 3.25, 0.34, 0x392b25)
    }
    const faces = bow(wall, parts, u, 3.46, y + 5.14, top + 0.13, siding)
    for (const face of faces) {
      for (const level of [y + 5.59, y + 8.58]) {
        face.face('flat', cream, 0, level, face.len, 1.97, 0.015)
        windowPane(face, face.len / 2, level + 0.1, face.len - 0.19, 1.76, 1, 0.03, cream)
        face.ledge(rust, face.len / 2, level, face.len, 0.12, 0.16, 0.07)
      }
      face.ledge(0x392b25, face.len / 2, top + 0.1, face.len, 0.15, 0.23, 0.07)
    }
  }
  return recordProfile(lot, parts)
}

// The two homes east of Hyde share a sidewalk but have different floor counts.
export function bayHydeHomes(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const corner = lot.id === '0094576'
  const east = corner ? -717.46 : -702.01
  const west = corner ? -724.8 : -716.42
  const front = new Wall(b, east, -1538.3, west, -1538.3)
  const y = b.at((east + west) / 2, front.z)
  const levels = corner ? 2 : 3
  const top = y + 3 + levels * 2.92
  const paint = corner ? 0xe1dcba : 0xeac696
  const trim = corner ? 0xf6f4e8 : 0x483b32
  const rear = corner ? [lot.p[6], ...lot.p.slice(0, 3)] : [lot.p[3], lot.p[0]]
  shell(b, parts, [[east,front.z],[west,front.z],...rear], y - 2, top, paint)
  const windowRow = (wall: Wall, u: number, width: number) => {
    for (let i = 0; i < levels; i++)
      windowPane(wall, u, y + 3.46 + i * 2.92, width, 1.68, width > 1.4 ? 2 : 1, 0, trim)
  }
  for (const u of corner ? [2.35] : [3.38, 11.03]) {
    const faces = bow(front, parts, u, 3.74, y + 2.85, top, paint)
    for (const f of faces) windowRow(f, f.len / 2, f.len - 0.14)
  }
  front.ledge(paint, front.len / 2, top, front.len + 0.14, 0.17, 1.15, 0.49)
  if (!corner) {
    for (const u of [5.99, 8.42]) windowRow(front, u, 1.58)
    for (const u of [1.61, 4.5, 9.91, 12.8])
      garage(front, u, b.at(east - u, front.z), 2.72, 0xc89c65, false)
    front.face('flat', 0x433026, 6.04, y - 0.4, 2.32, 3.15, 0.03)
    front.ledge(paint, 7.2, y + 1.24, 0.14, 3, 0.2, 0.24)
  } else {
    garage(front, 2.35, y, 4.13, 0xe1dfd7, false)
    front.face('flat', 0x514941, 5.84, y - 0.2, 1.18, 2.64, 0.03)
    windowRow(front, 6.07, 1.46)
    const side = new Wall(b, west, front.z, ...lot.p[6])
    for (const u of [1.49, 6.87, 11.52]) windowRow(side, u, 2.29)
    const door = b.at(west, -1529)
    side.face('flat', 0x973c2a, 8.58, door - 0.42, 1.28, 2.66, 0.04)
    windowPane(side, 6.87, b.at(west, -1531.43) + 0.4, 1.28, 0.85, 1, 0, trim)
    if (near) {
      side.ledge(0x575550, 11.52, y + 6.18, 2.88, 0.1, 0.83, 0.38)
      railing(side, 11.52, y + 6.2, 2.83, 0.77)
      for (const u of [12.35, 12.88]) side.ledge(0x655f57, u, top - 1.05, 0.04, 3.65, 0.04, 0.86)
      for (let i = 0; i < 12; i++) side.ledge(0x655f57, 12.62, top - 2.72 + i * 0.3, 0.55, 0.035, 0.04, 0.86)
    }
  }
  return recordProfile(lot, parts)
}

// Hyde immediately uphill of Bay. The two gridded windows share a sill
// even though the sidewalk climbs across the garage.
export function hydeGarage(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p
  const w = new Wall(b, ...p[0], ...p[1])
  const grade = b.at(w.x + 2.65 * w.dx, w.z + 2.65 * w.dz)
  const top = grade + 6.32
  const trim = 0xf7f3e9
  shell(b, parts, p, grade - 2, top, 0xead588)
  const gate = new Wall(b, -725.3, -1517.62, -725.3, -1514.41)
  const gateBase = b.at(-725.3, -1516)
  parts.push({ p: [[-725.3,-1517.62],[-725.3,-1514.41],[-725.2,-1514.41],[-725.2,-1517.62]],
    base: gateBase - 1, top: gateBase + 2.45 })
  for (const height of [0.5, 1.52, 2.27])
    gate.ledge(0x393734, gate.len / 2, gateBase + height, gate.len, 0.05, 0.06)
  if (near) for (let n = 0; n <= 20; n++) {
    const u = n * gate.len / 20
    const low = b.at(-725.3, gate.z + u) - 0.16
    const high = gateBase + 2.44
    gate.ledge(0x393734, u, (low + high) / 2, 0.032, high - low, 0.035)
  }
  garage(w, 1.95, grade, 3.04, 0xf3eee7, false)
  w.ledge(0xddc784, 1.95, grade + 2.46, 3.45, 0.18, 0.44, 0.2)
  for (const [u, width, columns, rows] of [[1.95, 2.96, 6, 6], [5.47, 2.64, 2, 3]]) {
    const sill = grade + 2.76
    w.face('flat', 0x394853, u - width / 2, sill, width, 2.69, 0.04)
    for (let j = 0; j <= columns; j++)
      w.ledge(trim, u - width / 2 + width * j / columns, sill + 1.345, 0.066, 2.74, 0.07, 0.09)
    for (let j = 0; j <= rows; j++)
      w.ledge(trim, u, sill + 2.69 * j / rows, width, 0.069, 0.07, 0.09)
  }
  w.ledge(trim, w.len / 2, top, w.len, 0.14, 0.47, 0.17)
  if (near) {
    for (let i = 0; i <= 5; i++)
      w.ledge(0x747879, i * w.len / 5, top + 0.54, 0.045, 1.08, 0.045)
    for (const y of [0.4, 1.02]) w.ledge(0x747879, w.len / 2, top + y, w.len, 0.045, 0.045)
  }
  return recordProfile(lot, parts)
}

// Hyde above the yellow garage. Limit the pitched roof to the street wing.
export function hydeDormer(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p
  const w = new Wall(b, ...p[1], ...p[2])
  const grade = b.at(-725.95, -1508.7)
  const eave = grade + 4.62
  const ridge = eave + 3.32
  const siding = 0xa58e7c
  const trim = 0xf0e6d9
  const end = w.len
  const rear: [number, number][] = [[-717.9,-1514.4],[-717.98,-1503.04]]
  shell(b, parts, [p[1], p[2], rear[1], rear[0]], grade - 4, eave, siding)
  shell(b, parts, [rear[0], rear[1], p[3], p[0]], grade - 4, lot.top, siding)
  for (const u of [0, end]) {
    b.triangle('flat', siding, w.pt(u,eave,0), w.pt(u,ridge,-4), w.pt(u,eave,-8))
  }
  for (const depth of [0.22, -8.22])
    b.quad('flat', 0x484548, w.pt(-0.13,eave,depth), w.pt(-0.13,ridge,-4),
      w.pt(end+0.13,ridge,-4), w.pt(end+0.13,eave,depth))
  w.ledge(0x64584e, end / 2, eave, end + 0.28, 0.15, 0.42, 0.09)
  w.ledge(siding, end / 2, eave + 1.28, 6.45, 3, 3.78, -1.76)
  w.ledge(trim, end / 2, eave + 2.8, 6.64, 0.13, 3.85, -1.74)
  for (const u of [3.65, 5.68, 7.71]) {
    windowPane(w, u, eave + 0.46, u === 5.68 ? 0.85 : 1.07, 1.98, 1, 0.14, trim)
    if (u === 5.68) {
      w.face('flat', trim, u - 0.64, grade + 0.7, 1.28, 2.64, 0.04)
      w.face('flat', 0x52483b, u - 0.55, grade + 0.7, 1.1, 2.55, 0.06)
      windowPane(w, u, grade + 1.54, 0.92, 1.58, 1, 0.08, trim)
    } else windowPane(w, u, eave - 3.29, 1.19, 2.01, 1, 0, trim)
  }
  w.ledge(siding, 7.5, ridge + 0.24, 0.68, 1.4, 0.72, -3.8)
  w.ledge(0x817b73, 7.5, ridge + 1.4, 0.21, 1.1, 0.21, -3.8)
  if (near) {
    w.ledge(trim, end / 2, eave - 0.35, end, 0.12, 0.18, 0.05)
    for (let n = 0; n < 4; n++)
      w.ledge(0x927b67, 5.68, grade + 0.22 - n * 0.18, 1.55, 1.0, 0.34 + n * 0.28, 0.14 + n * 0.14)
  }
  return recordProfile(lot, parts)
}

// Between the dormer and Francisco. The small mapped structure remains
// behind vegetation. Share the ivy material already loaded on this tile.
export function hydeGarden(b: Batch, near: boolean) {
  const w = new Wall(b, -725.16, -1503.04, -725.16, -1472)
  const low = b.at(-725.16, -1503)
  w.ledge(0x9a8370, 3.35, low + 0.95, 6.7, 4.3, 0.5)
  if (near) {
    const gate = b.at(-725.16, -1495)
    for (let n = 0; n < 13; n++)
      w.ledge(0x2b302c, 6.72 + n * 0.16, gate + 1, 0.04, 2.9, 0.05, 0.22)
    for (const h of [0.5, 2.36]) w.ledge(0x30332f, 7.68, gate + h, 2, 0.055, 0.05, 0.22)
  }
  for (let i = 0; i < 11; i++) {
    const u = 8.66 + i * 2.03
    const y = b.at(w.x, w.z + u)
    const h = 3.75 + 0.38 * Math.cos(i)
    w.ledge(0x25341e, u + 1.02, y + h / 2 - 0.6, 2.06, h + 1.2, 1.04, -0.04)
    if (near) w.face('lookoutIvy', 0x65995e, u, y - 1.2, 2.04, h + 1.2, 0.68, [i % 4 / 4,0,(i % 4 + 1)/4,1])
    b.solid('crown', i % 2 ? 0x273f20 : 0x34462b, -723.8, y + h, w.z + u, 4.1, 3.55, 4.2, i)
  }
  for (let i = 0; i < 4; i++)
    w.ledge(0x60772b, 0.85 + i * 1.65, low + 3.65, 1.68, 1.23, 1.55, -0.28, 'crown')
  if (near) w.face('lookoutIvy', 0xaaff75, 0, low + 3.04, 6.65, 1.25, 0.52, [0,0,1,0.29])
}

// Francisco entrance and the downhill return on Hyde. Roof depths are
// estimates from the street silhouettes, keeping the rear footprint.
export function hydeGables(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p.map(([x,z], i): [number,number] => [x, i >= 2 && i <= 6 ? z - 2.2 : z])
  const front = new Wall(b, ...p[2], ...p[6])
  const side = new Wall(b, ...p[1], ...p[2])
  const y = b.at(-718.7, -1459)
  const eave = y + 6.86
  const paint = 0xeee9e0
  const stone = 0xc1ac8d
  const tile = 0x534846
  const frame = 0x383439
  shell(b, parts, p, b.at(...p[1]) - 2, eave, paint, tile)
  function gable(w: Wall, u: number, depth: number) {
    const peak = eave + 3.55
    w.ledge(paint, u, y + 3.37, 4.94, 6.92, 0.84, 0.32)
    b.triangle('flat', paint, w.pt(u-2.47,eave,0.74), w.pt(u+2.47,eave,0.74), w.pt(u,peak,0.74))
    for (const sign of [-1,1]) {
      const edge = u + sign * 2.69
      b.quad('flat', tile, w.pt(edge,eave-0.12,0.96), w.pt(u,peak+0.14,0.96),
        w.pt(u,peak+0.14,-depth), w.pt(edge,eave-0.12,-depth))
      w.ledge(paint, u + sign * 2.23, eave - 0.41, 0.29, 1.07, 0.35, 0.78)
    }
    windowPane(w, u, eave + 0.54, 0.87, 1.38, 2, 0.76, frame)
    for (const level of [0.79,4.04]) {
      for (const dx of [-1.25,0,1.25]) windowPane(w, u+dx, y+level, dx ? 0.99 : 1.18, 1.97, 1, 0.76, frame)
      w.ledge(paint, u, y+level-0.14, 5, 0.17, 0.33, 0.8)
    }
  }
  for (const u of [2.58,front.len-2.58]) {
    gable(front, u, 6.9)
    if (near) for (let n = -2; n <= 2; n++)
      b.solid('crown', n % 2 ? 0x48582a : 0x354325, ...front.pt(u+n*0.73,y+0.48,1.16), 1.13,1.53,1.1,n)
  }
  const mid = front.len/2
  arch(front, mid, y-0.34, 1.25, 3.01, 0.69, 0.63, stone, 0x382e29)
  if (near) {
    for (const dx of [-1.18,1.18]) {
      front.ledge(stone, mid+dx, y+1.24, 0.2, 3, 0.29, 0.76)
      front.ledge(stone, mid+dx, y+2.69, 0.37, 0.2, 0.39, 0.78)
    }
    for (const dx of [-0.51,0.51]) {
      front.face('flat', 0x4a3931, mid+dx-0.49, y-0.18, 0.98, 2.8, 0.69)
      for (const h of [0.23,1.43])
        front.face('flat', 0x332825, mid+dx-0.38, y+h, 0.76, 0.98, 0.7)
    }
  }
  front.ledge(stone, mid, y+4.67, 0.16, 1.76, 0.19, 0.67)
  front.ledge(stone, mid, y+4.98, 1.07, 0.16, 0.19, 0.67)
  gable(side, 3.04, 7.4)
  for (const u of [6.47,9.64]) windowPane(side,u,y+4.03,1.22,1.87,1,0,frame)
  for (const u of [8.87,10.22]) windowPane(side,u,y+0.78,1.11,1.91,1,0,frame)
  side.ledge(paint,side.len/2,y+3.38,side.len,0.16,0.42,0.16)
  for (let n = 0; n < 7; n++) {
    const [x,,z] = side.pt(1+n*1.55,0,0.94)
    const ground = b.at(x,z)
    b.solid('crown',0x354625,x,ground+0.65,z,2.08,2.35,1.37,n)
  }
  return recordProfile(lot, parts)
}

// Francisco east of Hyde. The projecting upper rooms sit behind a gated
// driveway. Their angled sides follow the survey outline.
export function franciscoCourt(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p
  const left = lot.id === '0027484'
  const y = b.at(p[2][0] + 4, -1456)
  const cream = 0xe1d4bf
  const iron = 0x373530
  if (!left) {
    const w = new Wall(b, ...p[2], ...p[3])
    shell(b, parts, p, y - 2, y + 9.4, cream)
    w.ledge(cream, w.len / 2, y + 9.28, w.len + 0.34, 0.32, 0.75)
    for (const u of [2.43, 7.3]) {
      for (const h of [3.68, 6.46]) {
        windowPane(w, u, y + h, 1.57, 1.83, 2, 0, 0xfff2df)
        for (const sign of [-1, 1]) w.ledge(0x33433d, u + sign * 1.12, y + h + 0.91, 0.62, 1.82, 0.07, 0.07)
      }
    }
    const gate = new Wall(b, -697.33, -1456.2, -687.48, -1456.2)
    gate.ledge(0xe6e4d8, 6.7, y + 1.09, 6.3, 2.85, 0.14)
    if (near) for (let n = 0; n < 37; n++)
      gate.ledge(0xbab7a9, 3.6 + n * 0.17, y + 1.09, 0.022, 2.85, 0.04, 0.09)
    gate.ledge(0x304626, 1.8, y + 1.21, 3.6, 3.4, 1.1, -0.5)
  } else {
    const top = y + 10.84
    shell(b, parts, [p[0],p[1],p[2],p[5],...p.slice(6)], y - 2, y + 2.93, 0x81644b)
    shell(b, parts, p, y + 2.92, top, 0xd1bba5)
    garage(new Wall(b, ...p[2], ...p[5]), 4.68, y, 5.48, 0x926d4e, false)
    for (const i of [2,3,4]) {
      const w = new Wall(b, ...p[i], ...p[i+1])
      w.ledge(cream, w.len / 2, y + 3, w.len, 0.19, 0.36, 0.11)
      const count = i === 3 ? 2 : 1
      for (let j = 0; j < count; j++) {
        const u = w.len * (j + 0.5) / count
        windowPane(w, u, y + 3.42, 1.39, 3.06, 2, 0, iron)
        if (near) railing(w, u, y + 3.4, 1.65, 0.24, iron)
        if (i === 2 || (i === 3 && !j)) {
          w.ledge(cream, u, y + 7.72, w.len / count, 0.22, 0.32, 0.13)
          windowPane(w, u, y + 7.85, 2.14, 2.75, 2, 0.03, 0x70665a)
          w.ledge(0x93a6a5, u, y+10.67, 2.25, 0.11, 0.88, 0.36)
        } else windowPane(w, u, y + 7.56, 1.4, 2.31, 2, 0, iron)
      }
    }
    const gate = new Wall(b, -711.84, -1456.2, -697.33, -1456.2)
    const sill = b.at(-704, -1456.2)
    gate.ledge(iron, 7.25, sill + 1.67, 14.5, 0.07, 0.07)
    if (near) for (let n = 0; n <= 90; n++)
      gate.ledge(iron, n * 0.16, sill + 0.58, 0.028, 2.2, 0.04)
    for (const u of [3.8,12.96]) {
      gate.ledge(0x35441f, u, y + 1, 1.72, 2.73, 1.57, -0.69)
      b.solid('crown', 0x50622c, ...gate.pt(u,y+0.41,0.49), 2.22,1.18,1.7,u)
    }
  }
  const x = left ? -711.84 : -697.33
  const end = left ? -697.33 : -687.48
  parts.push({p:[[x,-1456.2],[end,-1456.2],[end,-1456.34],[x,-1456.34]],base:y-1,top:y+1.9})
  return recordProfile(lot, parts)
}

// The August 2022 view shows the finished pale wall over June's brickwork.
// Leave the temporary street works out of the permanent scene.
export function franciscoVilla(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p
  const y = b.at(-675, -1457)
  const eave = y + 8.35
  const slate = 0x555559
  const trim = 0x201f22
  shell(b, parts, p, Math.min(y, lot.base) - 3, eave, slate, trim)
  const main = new Wall(b, ...p[8], ...p[9])
  const garden = new Wall(b, ...p[9], ...p[10])
  for (const u of [1.25, 2.64, 5.2, 7.66, 9.04, 11.54, 12.92])
    for (const level of [2.04, 5.76]) windowPane(garden, u, y + level, 1.11, 2.17, 1, 0, trim)
  garden.ledge(trim, garden.len / 2, eave, garden.len, 0.22, 0.96, 0.32)
  const wing = new Wall(b, ...p[6], ...p[7])
  hip(main, main.len, 8.4, eave, 1.71, trim, true)
  main.ledge(trim, main.len / 2, eave, main.len + 1.12, 0.19, 1.15, 0.37)
  wing.ledge(trim, 0.14, eave, 5.78, 0.21, 4.25, -1.25)
  for (const u of [0.58, 1.59]) {
    windowPane(wing, u, y + 2.04, 0.92, 2.51, 1, 0, trim)
    windowPane(wing, u, y + 5.84, 0.76, 1.94, 1, 0, trim)
  }
  for (const u of [2.97, 3.97, 4.97]) windowPane(main, u, y + 2.1, 0.94, 2.77, 1, 0, trim)
  windowPane(main, 3.97, y + 5.62, 1.98, 1.98, 2, 0, trim)
  main.ledge(trim, 3.97, y + 7.7, 2.45, 0.19, 0.35, 0.12)
  for (const sign of [-1,1])
    b.rod(trim, main.pt(3.97,y+8.18,0.16), main.pt(3.97+sign*1.21,y+7.73,0.16), 0.095)
  const fence = new Wall(b, -683.5,-1456.95,-670,-1456.95)
  fence.ledge(0xd3cdc3, 6.75, y + 0.56, 13.5, 3.47, 0.27)
  parts.push({p:[[-683.5,-1457.1],[-683.5,-1456.8],[-670,-1456.8],[-670,-1457.1]],base:y-1,top:y+2.29})
  if (near) {
    railing(wing, 0.79, y + 5.07, 3.12, 0.38, trim)
    wing.ledge(trim, 0.79, y + 5.04, 3.2, 0.14, 0.54, 0.2)
    for (let j = 0; j < 12; j++) {
      const u = 6 + j * 0.62
      const [x,,z] = fence.pt(u,0,0.44)
      b.solid('crown', j % 2 ? 0x34462c : 0x243a23, x,b.at(x,z)+0.23,z,0.87,0.77,0.74,j)
    }
  }
  return recordProfile(lot, parts)
}

// The open lot beside the villa has a lattice screen. Farther downhill
// the hedge breaks for a dark gate under a mature tree.
export function franciscoGarden(b: Batch, near: boolean, owned: Material[]) {
  const w = new Wall(b, -670, -1457, -640, -1457)
  const wood = 0x635343
  const lattice = near ? artwork(b, 'franciscoLattice', 128, 128, (g) => {
    g.strokeStyle = '#715f4e'
    g.lineWidth = 4
    for (let i = -128; i <= 256; i += 16) {
      g.beginPath()
      g.moveTo(i,0)
      g.lineTo(i+128,128)
      g.moveTo(i,0)
      g.lineTo(i-128,128)
      g.stroke()
    }
  }) : 'flat'
  if (near) owned.push(b.materials[lattice])
  for (let i = 0; i < 6; i++) {
    const u = i * 2.32
    const y = b.at(w.x + u + 1.16, w.z)
    w.face(lattice, near ? 0xffffff : wood, u, y - 0.29, 2.32, 2.64, 0.03)
    w.ledge(wood, u, y + 1, 0.1, 2.92, 0.11, 0.05)
    w.ledge(wood, u + 1.16, y + 2.35, 2.32, 0.08, 0.11, 0.05)
  }
  const gate = b.at(-648.5, w.z)
  w.ledge(0x43372f, 21.5, gate + 0.76, 5, 2.25, 0.2)
  for (const u of [19,24]) w.ledge(wood, u, gate + 0.9, 0.26, 2.56, 0.32)
  for (const u of [14.4,16,17.6,18.5,24.8,26.4,28,29.6]) {
    const x = w.x + u
    const y = b.at(x, w.z)
    w.ledge(0x344b27,u,y+1,1.84,3.45,1.1,-0.48)
    if (near) w.face('lookoutIvy',0x66994c,u-0.92,y-0.55,1.84,3.33,0.09,[0,0,0.35,0.67])
    if (!near) b.solid('crown',0x334c29,x,y+2.87,-1458.14,3.34,2.76,3.44,u)
  }
  if (near) {
    urbanTrees(b, [[-652,-1459,10],[-643,-1459,7],[-654,-1458,5],[-646,-1459,6]], 1)
    const lampY = b.at(-645, -1454.7)
    b.post(0x827e70, -645, lampY, -1454.7, 8.4, 0.12)
    b.rod(0x827e70, [-645,lampY+8.4,-1454.7], [-645,lampY+9.1,-1452.4], 0.07)
    b.box(0x696a62,-645,lampY+9.1,-1452.27,0.29,0.14,0.74)
  }
}

// Francisco below the lattice lot. The tall planting steps down to a
// gate between white posts. Reuse the ivy and tree materials on this tile.
export function franciscoHedge(b: Batch, near: boolean) {
  const w = new Wall(b, -640, -1457, -616, -1457)
  const trees: [number, number, number][] = []
  for (let i = 0; i < 10; i++) {
    const u = 1 + 2 * i
    const ground = b.at(w.x + u, w.z)
    const h = 3.6 + 0.38 * Math.sin(i) - (i >= 8 ? 1 : 0)
    w.ledge(0x263921, u, ground + h/2 - 0.5, 2.03, h + 1, 1.6, -0.7)
    if (near) {
      const start = (i % 4) / 4
      w.face('lookoutIvy', 0x528648, u-1, ground-1, 2.02, h+1, 0.13, [start,0,start+0.25,1])
      trees.push([w.x + u, -1458.4, h + 2.1])
    } else b.solid('crown', 0x304629, w.x+u, ground+h, -1458.4, 3.7, 2.9, 3.6, i)
  }
  const y = b.at(-618, -1457)
  for (const u of [20, 23.8]) w.ledge(0xeae5da, u, y+0.18, 0.42, 2.93, 0.46)
  w.ledge(0x282a26,21.9,y+0.2,3.56,1.18,0.09)
  w.ledge(0x282a26,21.9,y+1.41,3.56,0.07,0.09)
  if (near) {
    for (let i = 0; i < 22; i++) w.ledge(0x282a26,20.22+i*0.16,y+1.1,0.035,0.65,0.04)
    w.ledge(0x363632,23.8,y+1.22,0.24,0.16,0.04,0.24)
    trees.push([-638,-1461,9.4],[-631,-1462,8.9],[-623,-1463,10.4],[-621,-1460,7.2],[-627,-1462,9.2])
    urbanTrees(b, trees, 1)
  }
}

// Set the garage back from the gate and carry the dark parapet down
// the south side of the Francisco stair landing.
export function franciscoGarage(b: Batch, near: boolean) {
  const y = Math.max(b.at(-616, -1464), b.at(-616, -1457), b.at(-613, -1464)) + 0.1
  const plaster = 0xeee6dc
  const front = new Wall(b, -616, -1464, -610, -1464)
  front.ledge(plaster, 3, y-0.55, 6, 7, 5, -2.5)
  front.ledge(0x37472b, 3, y+3, 6.1, 0.29, 0.58)
  garage(front, 3, y, 5.45, 0xa8a29a, false)
  const landing = b.at(-613, -1456) + 0.1
  const grade = (z: number) => b.at(-610.2, z)
  const pole = b.at(-610.3, -1452.4)
  b.post(0x99856a, -610.3, pole-0.4, -1452.4, 8.8, 0.15)
  if (near) {
    b.box(0x515358,-610.75,pole+3.7,-1452.4,1.06,0.24,0.055)
    b.box(0x515358,-610.3,pole+3.42,-1452.93,0.055,0.24,1.17)
    b.box(0xe2e1db,-610.3,pole+2.68,-1452.28,0.43,0.65,0.04)
    b.box(0x45865b,-610.3,pole+2.92,-1452.25,0.4,0.13,0.03)
  }
  b.box(0x555451,-610.03,landing-2,-1454.4,0.34,5,4.45)
  b.box(0x77736b,-610.03,landing+0.54,-1454.4,0.45,0.12,4.45)
  b.box(plaster, -610.2, landing-1, -1457, 0.45, 4.3, 0.5)
  b.rod(0x292925, [-610.2, grade(-1457)+0.92, -1457], [-610.2,y+0.92,-1464], 0.08)
  if (near) for (let i = 0; i < 35; i++)
    b.box(0x292925, -610.2, grade(-1457-i*0.2)+0.47, -1457-i*0.2, 0.04, 0.93, 0.04)
  for (let i = 0; i < 12; i++) {
    const x = -609.5+i
    const cap = Math.max(b.at(x, -1452), b.at(-610, -1452) - 0.42*Math.floor(i/3)) + 1.05
    b.box(0x555451, x, cap-5, -1452, 1.01, 10, 0.38)
    b.box(0x77736b, x, cap, -1452, 1.02, 0.13, 0.5)
  }
}

// Bay looking east and west at the Hyde cable tracks, Mapillary
// 826693898408500 and 521485879881232. Reuse the road texture.
export function bayHydePaint(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-734.63, -1549.14)
  g.rotate(Math.PI / 2)
  g.fillStyle = 'rgba(250,247,230,0.89)'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold 48px sans-serif'
  g.scale(0.032, 0.066)
  for (const side of [-1,1]) {
    g.save()
    if (side < 0) g.rotate(Math.PI)
    g.fillText('KEEP', 3.2/0.032, 4.95/0.066, 106)
    g.fillText('CLEAR', 3.2/0.032, -5/0.066, 138)
    g.restore()
  }
  g.restore()
}

// Northeast corner of Bay and Hyde. Keep the surveyed plan,
// with a full gable over two storeys instead of three flat storeys.
export function bayGable(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const [east, backEast, backWest, west] = lot.p
  const front = new Wall(b, ...west, ...east)
  const side = new Wall(b, ...backWest, ...west)
  const y = b.at(-722, -1560.5)
  const eave = y + 7.55
  const brown = 0x976f59, trim = 0xe7cfad, tile = 0x993f2c
  shell(b, parts, lot.p, y-3, eave, brown)
  // Photo-derived pitch leaves space above the attic window.
  const crest = Math.max(lot.top, eave+3.95)
  const peak = front.pt(front.len/2, crest, 0.3)
  const ridge = front.pt(front.len/2, crest, -side.len-0.3)
  for (const w of [front,new Wall(b,...backEast,...backWest)]) {
    b.triangle('flat', brown, w.pt(0,eave), w.pt(w.len,eave), w.pt(w.len/2,crest))
    w.ledge(trim,w.len/2,eave,w.len+0.5,0.16,0.5,0.12)
  }
  for (const u of [-0.25,front.len+0.25]) {
    const a = front.pt(u,eave,0.3), c = front.pt(u,eave,-side.len-0.3)
    if (u < 0) b.quad('flat',tile,a,peak,ridge,c)
    else b.quad('flat',tile,peak,a,c,ridge)
    b.rod(trim,a,peak,0.18)
    b.rod(0x613529,a,c,0.17)
  }
  windowPane(front,4.38,eave+0.48,1.49,1.58,2,0,trim)
  for (const w of [front,side]) {
    w.face('flat',0xd7c4ac,0,y-3,w.len,6.63,0.012)
    w.ledge(trim,w.len/2,y+3.64,w.len,0.14,0.2,0.07)
    if (near) for (let i=0;i<11;i++)
      w.ledge(0x815c47,w.len/2,y+3.85+i*0.33,w.len,0.027,0.035,0.02)
  }
  for (const f of bow(front,parts,2.65,3.05,y+3.65,eave,brown))
    windowPane(f,f.len/2,y+4.31,f.len-0.08,2.58,1,0,trim)
  windowPane(front,6.78,y+4.47,1.57,2.41,1,0,trim)
  windowPane(front,4.95,y+0.56,4.19,2.21,3,0,0x4d453c)
  front.face('flat',0x43322a,0.32,y-0.44,1.74,3.66,0.05)
  front.ledge(trim,1.18,y+3.3,2.4,0.17,0.92,0.42)
  front.ledge(trim,0.19,y+1.29,0.23,3.98,0.23,0.82)
  for (const u of [3,7.6,11.6]) {
    windowPane(side,u,y+4.52,1.74,2.16,2,0,trim)
    side.face('flat',0x214336,u-1.57,y+0.51,3.14,2.31,0.06)
  }
  side.ledge(trim,15.95,y+1.44,0.22,4.33,0.21,0.11)
  for (const u of [3,7.6,11.6])
    side.ledge(0x766149,u,y+1.65,0.09,2.35,0.09,0.12)
  const fence = new Wall(b,...east,-712.45,east[1])
  fence.ledge(0x867e6e,2.5,y-0.55,5,2.65,0.3)
  fence.ledge(0x352b24,2.5,y+1.68,5,1.83,0.18)
  fence.ledge(0x334326,2.5,y+2.65,5,0.54,0.92,-0.45)
  if (near) for (let i=0;i<32;i++)
    fence.ledge(0x513c2d,0.09+i*0.155,y+1.68,0.13,1.82,0.04,0.1)
  return recordProfile(lot,parts)
}

// Bay east of Hyde. The arched openings are grouped 2–3–2 on both floors.
export function bayArches(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[12], ...lot.p[13])
  const y = b.at(-705,-1560.5)
  const top = lot.top
  const iron = 0x272325, trim = 0xbba995, brick = 0x995e49
  shell(b, parts, lot.p, y-3, top, brick, 0x75645c)
  arch(w,-0.99,y-0.48,0.99,2.55,0.95,0.05,trim,0x3e302a)
  for (const u of [-1.91,-0.08]) w.ledge(trim,u,y+0.95,0.2,2.92,0.41,0.09)
  for (const u of [2.05,6.03]) garage(w,u,y,3.07,0x4d362b,false)
  arch(w,10.02,y-0.35,1.51,2.68,0.65,0.07,0x824834,0x35231d)
  for (const u of [9.42,10.62]) windowPane(w,u,y+0.42,1.01,1.76,2,0.1,0x795443)
  for (const floor of [top-8.27,top-4.83]) {
    for (const center of [2.05,6.03,10.02]) {
      const middle = center === 6.03
      const span = middle ? 3.82 : 2.92
      for (const delta of middle ? [-1.23,0,1.23] : [-0.72,0.72]) {
        const u = center + delta
        arch(w,u,floor,0.53,2.04,0.51,0.07,trim,0x394149)
        if (near) {
          windowPane(w,u,floor,1.05,2.08,2,0.09,trim)
          w.ledge(trim,u,floor+2.27,0.045,0.48,0.045,0.12)
        }
      }
      w.ledge(iron,center,floor,span,0.12,0.58,0.27)
      if (near) {
        railing(w,center,floor,span,0.54,iron)
        for (const sign of [-1,1]) {
          const u = center+sign*(span/2-0.19)
          b.rod(iron,w.pt(u,floor-0.42,0.04),w.pt(u,floor,0.51),0.06)
        }
      }
    }
  }
  w.ledge(trim,6.03,top-0.7,12.38,0.25,0.78,0.32)
  w.ledge(0x754838,6.03,top-0.47,12.62,0.17,0.92,0.39)
  if (near) {
    for (let i=0;i<37;i++) w.ledge(trim,0.1+i*0.33,top-0.91,0.15,0.25,0.4,0.21)
    railing(w,5.6,top,9.2,-0.82,iron)
    palm(w,0.66,2.5,6.26,0.89)
  }
  return recordProfile(lot,parts)
}

// The two mapped lots share a single stair and cornice. Keep their
// rear outlines and mirror the street details about the common entrance.
export function bayTwins(b: Batch, lot: Building, near: boolean) {
  const west = lot.id === '0040981'
  const dir = west ? -1 : 1
  const parts: Part[] = []
  const w = new Wall(b,-698.16,-1560.6,-681.73,-1560.6)
  const mid = 8.59
  const y = b.at(-689.57,w.z)
  const base = y + 2.68
  const paint = 0xad7054, iron = 0x9b674e, slate = 0x41434a
  const first = west ? 0 : mid
  const last = west ? mid : w.len
  const p = lot.p.filter((_,i)=>i===0 || i >= (west ? 5 : 4))
  shell(b,parts,p,y-3,base+9.6,paint)
  w.face('flat',slate,first,y-3,last-first,5.7,0.08)
  const door = mid + dir*4.83
  garage(panel(w,0,w.len,0.1),door,b.at(w.x+door,w.z),3.76,0x25282e,false)
  w.ledge(0x543932,(first+last)/2,base+9.56,last-first,0.22,0.55,0.22)
  const outer = mid+dir*6.14
  for (const face of bow(w,parts,outer,3.26,base,base+9.63,paint)) {
    for (let i=0;i<3;i++) {
      const h = base+i*3.2
      windowPane(face,face.len/2,h+0.38,face.len-0.16,2.18,1,0,0xd5b698)
      face.ledge(0x543932,face.len/2,h+0.2,face.len,0.14,0.18,0.06)
      if (near && i) face.face('flat',0x724536,0.11,h-0.54,face.len-0.22,0.58,0.04)
    }
  }
  const inner = mid + dir*2.59
  windowPane(w,inner,base+3.67,2.23,2.12,2,0,0x623f32)
  for (const face of bow(w,parts,inner,2.78,base+6.2,base+9.55,paint))
    windowPane(face,face.len/2,base+6.83,face.len-0.1,2.06,1,0,0xe1c5a1)
  if (west) {
    w.face('flat',0x201e21,mid-2.57,base,5.14,3.05,0.15)
    w.ledge(slate,mid,base+3.08,5.64,0.3,0.82,0.42)
    for (const s of [-1,1]) w.ledge(slate,mid+s*1.1,base+1.44,0.24,3,0.55,0.34)
    for (let i=0;i<14;i++)
      w.ledge(0xb8b4ac,mid,y-0.12+i*0.095,2.04,0.45+i*0.19,0.24,2.72-i*0.19)
    for (const i of [0,6,13]) w.ledge(slate,mid,y+0.5+i*0.19,0.05,0.93,0.05,2.72-i*0.19)
    b.rod(slate,w.pt(mid,y+0.93,2.75),w.pt(mid,base+0.91,0.14),0.055)
  }
  if (near) for (let i=0;i<3;i++) {
    const h = base+3.2*i
    const u = mid+dir*(i ? 4.04 : 2)
    w.ledge(iron,u,h,1.86,0.09,1.17,0.63)
    railing(w,u,h,1.86,1.16,iron)
    const end = mid+dir*4.04
    for (const s of [-0.23,0.23]) b.rod(iron,w.pt(u+s,h,1.23),w.pt(end+s,h+3.2,1.23),0.048)
    for (let j=1;j<11;j++) w.ledge(iron,u+(end-u)*j/11,h+3.2*j/11,0.48,0.036,0.04,1.23)
  }
  return recordProfile(lot,parts)
}

// Bay Street raised garden. 0149844 is the street garage below the
// white house, not a third residential frontage.
export function bayTerrace(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const curb = new Wall(b,-681.7,-1560.65,-669.6,-1560.65)
  const y = b.at(-675,-1559.9)
  if (lot.id === '0149844') {
    const w = new Wall(b,...lot.p[3],...lot.p[0])
    const floor = b.at(-664,-1560)
    const cap = floor+3.18
    shell(b,parts,lot.p,floor-2,cap,0xe4dece)
    for (const u of [2.1,6.05,9.5])
      garage(w,u,b.at(w.x+u,-1560),u>8 ? 2.76 : 3.56,u>8 ? 0x605f56 : 0xe4e1d8,false)
    w.ledge(0xf2ebd8,4.1,cap,8.2,0.21,0.47,0.17)
    w.ledge(0x787e7c,4.1,cap+0.62,8.2,1.26,0.27,-0.52)
    if (near) railing(w,4.1,cap+1.21,8.2,-0.52,0xf4eee1)
    return recordProfile(lot,parts)
  }
  const red = lot.id === '0025738'
  const w = red ? new Wall(b,...lot.p[2],...lot.p[3]) : new Wall(b,...lot.p[4],...lot.p[5])
  const paint = red ? 0x8e4037 : 0xe6e2d8
  const top = red ? y+10.36 : lot.top-0.85
  shell(b,parts,lot.p,y-2,top,paint)
  for (const u of [w.len*0.26,w.len*0.74]) {
    for (const h of [top-6.05,top-2.86])
      windowPane(w,u,h,red ? 1.12 : 1.58,red ? 2.08 : 1.51,1,0,0xf2e9d9)
  }
  if (!red) {
    hip(w,w.len,9,top,1.62,0x706d65)
    w.ledge(0xf5f2e7,w.len/2,top,w.len+0.65,0.32,1.2)
    w.ledge(paint,5,top+0.69,2.18,1.41,2.3,-1.73)
    windowPane(w,5,top+0.23,1.62,0.94,2,-0.56)
    w.ledge(0x68645e,5,top+1.46,2.52,0.16,2.52,-1.7)
    return recordProfile(lot,parts)
  }
  const crest = w.pt(w.len/2,top+0.94)
  const rear = w.pt(w.len/2,top+0.94,-9)
  b.triangle('flat',paint,w.pt(0,top),w.pt(w.len,top),crest)
  b.quad('flat',0x614437,w.pt(0,top),crest,rear,w.pt(0,top,-9))
  b.quad('flat',0x614437,crest,w.pt(w.len,top),w.pt(w.len,top,-9),rear)
  for (const u of [0,w.len]) b.rod(0xe6cbb0,w.pt(u,top,0.08),w.pt(w.len/2,top+0.94,0.08),0.12)
  for (const u of [2.7,9.6]) {
    curb.ledge(0x998978,u,y-0.46,5.4,5.3,0.55,-0.25)
    curb.ledge(0xafa08a,u,y+2.2,5.46,0.11,0.64,-0.25)
    for (let i=0;i<6;i++)
      b.solid('crown',i%2 ? 0x40562f : 0x354624,...curb.pt(u-2.2+i*0.88,y+2.65,-0.95),1.76,1.6,1.74,i)
  }
  for (let i=0;i<17;i++) curb.ledge(0x786e60,6.15,y-0.45+i*0.09,1.54,1.1+i*0.18,0.29,-i*0.28)
  if (near) {
    palm(curb,5.26,-4.4,8.4,1.03)
    palm(curb,7.62,-3.6,7.5,0.98)
    urbanTrees(b,[[-671.3,-1564,7.1],[-673.1,-1566,5.5]],1)
  }
  return recordProfile(lot,parts)
}

// Bay Street setback pair. Separate the garage from the gabled cottage
// and leave the lower porch open to the driveway next door.
export function bayPorches(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const trim = 0xf1ebde
  if (lot.id === '0018136') {
    const front = new Wall(b,-657.31,-1560.62,-650.93,-1560.62)
    const y = b.at(-654,-1560.62)
    const deck = y+3.97
    const paint = 0x514d56
    shell(b,parts,[[-657.31,-1560.62],[-650.93,-1560.62],[-650.93,-1567],[-657.31,-1567]],y-2,deck,paint)
    garage(front,3.2,y,5.24,0x26242a,false)
    for (const u of [0.53,5.87]) front.ledge(trim,u,y+1.01,0.13,2.72,0.12,0.08)
    front.ledge(trim,3.2,y+2.38,5.47,0.14,0.13,0.08)
    front.ledge(trim,3.2,y+2.71,0.17,0.17,0.12,0.09)
    const w = panel(front,0,front.len,-6.38)
    const h = deck+4.22
    shell(b,parts,[lot.p[0],[-657.31,-1567],[-650.93,-1567],...lot.p.slice(4)],y-1,h,0x50505a)
    const peak = w.pt(3.19,h+2.18)
    const ridge = w.pt(3.19,h+2.18,-15)
    b.triangle('flat',paint,w.pt(0,h),w.pt(w.len,h),peak)
    b.quad('flat',0x55514f,w.pt(0,h),peak,ridge,w.pt(0,h,-15))
    b.quad('flat',0x55514f,peak,w.pt(w.len,h),w.pt(w.len,h,-15),ridge)
    for (const u of [0,w.len]) b.rod(trim,w.pt(u,h,0.09),w.pt(3.19,h+2.18,0.09),0.24)
    windowPane(w,3.19,h+0.36,0.8,1.06,1,0,trim)
    for (const u of [1.46,3.24]) windowPane(w,u,deck+0.94,1.12,2.2,1,0,trim)
    w.face('flat',trim,4.64,deck,1.09,2.82,0.02)
    w.face('flat',0x28252a,4.75,deck,0.87,2.7,0.04)
    w.ledge(paint,6.25,deck-0.12,2.65,0.24,0.63,0.3)
    const foot = b.at(-650.21,-1560.6)
    stair(w,7.1,foot,1.39,deck-foot,paint,parts,near)
  } else {
    const w = new Wall(b,-649.48,-1568.59,-642.8,-1568.59)
    const y = b.at(-648.8,-1560.9)
    const paint = 0xd3c9b5
    const top = y+10.5
    shell(b,parts,[[-649.48,-1568.59],...lot.p.slice(3,10)],y-2,top,paint)
    garage(w,3.59,y,4.78,0x6b4937,false)
    stair(w,0.73,y,1.47,5.74,0xb9b5ad,parts,near)
    for (const u of [1.39,6.49]) w.ledge(trim,u,y+1.09,0.22,3.35,0.24,1.43)
    for (const h of [y+2.78,y+5.74]) {
      w.ledge(trim,3.93,h,5.55,0.23,1.64,0.8)
      w.face('flat',0x574e42,2.96,h,1.03,2.48,0.04)
      for (const u of [2.1,5.39]) windowPane(w,u,h+0.64,1.22,1.64,1,0,trim)
      for (const u of [1.39,2.88,4.23,6.49]) w.ledge(trim,u,h+1.48,0.18,3.02,0.19,1.43)
      if (near) railing(w,3.93,h,5.46,1.47,trim)
    }
    w.ledge(trim,3.4,y+8.82,6.94,0.27,1.92,0.87)
    w.ledge(trim,3.4,top,6.94,0.23,0.66,0.25)
  }
  return recordProfile(lot,parts)
}

// Sage house between the photographed archway and the cream round bays.
// Preserve the deep west passage below the projecting upper room.
export function baySage(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = new Wall(b,-634.16,-1561.17,-626.56,-1561.17)
  const y = b.at(-630,-1560.8)
  const top = lot.top
  const paint = 0x82917a, trim = 0xe1dac6, cap = 0x424739
  shell(b,parts,[...lot.p.slice(0,7),[-632.08,w.z],lot.p[12]],y-3,top,paint)
  const back = panel(w,0,2.08,-4.61)
  back.face('flat',0x282724,0,y-1,2.08,6.92,0.02)
  w.ledge(paint,1.04,top-2.01,2.08,4.02,4.62,-2.31)
  w.ledge(cap,1.04,top-4.03,2.08,0.11,4.63,-2.31)
  garage(w,6.08,y-0.25,2.8,0x33382e,false)
  arch(w,2.94,y-0.3,0.7,2.8,0.64,0.08,paint,0x191e18)
  stair(w,2.94,y-0.07,1.24,1.09,0x807e73,parts,near)
  w.face('flat',0x37342b,3.77,y-0.26,0.84,3.01,0.07)
  for (const u of [3.72,5.98])
    windowPane(w,u,top-6.95,1.04,1.96,2,0,trim)
  w.ledge(cap,4.85,top-7.03,4.04,0.14,0.62,0.3)
  if (near) railing(w,4.85,top-7,3.88,0.56,trim)
  for (const u of [1.76,5.86]) {
    for (const f of bow(w,parts,u,3.36,top-4,top,paint,3)) {
      windowPane(f,f.len/2,top-3.63,f.len-0.17,1.93,f.len > 1 ? 2 : 1,0,trim)
      f.ledge(cap,f.len/2,top-3.96,f.len+0.03,0.14,0.18,0.07)
      f.ledge(cap,f.len/2,top,f.len+0.06,0.24,0.32,0.1)
      if (near) f.ledge(0x63715d,f.len/2,top-0.56,f.len,0.09,0.15,0.05)
    }
  }
  w.ledge(cap,3.8,top,7.64,0.22,0.42,0.14)
  return recordProfile(lot,parts)
}

// North side of Bay at Leavenworth. The two glazed bands on the
// clapboard house sit in different planes.
export function bayGlass(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  if (lot.id === '0016806') {
    const w = new Wall(b,...lot.p[8],...lot.p[9])
    const y = b.at(-613,w.z)
    const wood = 0xc6b39f, trim = 0xece3d6
    const h = y+7.46
    shell(b,parts,lot.p,y-2,h,wood)
    if (near) for (let i=0;i<44;i++)
      w.ledge(0x9d8976,w.len/2,y-1+i*0.19,w.len,0.021,0.035,0.01)
    w.face('flat',0x2b2522,0.29,y-0.38,2.44,3.44,0.06)
    w.face('flat',0x493831,0.7,y,1.68,2.35,0.09)
    windowPane(w,3.59,y+1.15,1.68,1.92,1,0.06,trim)
    w.face('flat',0x262329,4.57,y-0.64,1.05,3.75,0.07)
    windowPane(w,7.79,y+0.39,0.78,1.34,1,0.07,wood)
    windowPane(w,3.06,y+4.33,5.87,1.89,7,0.05,trim)
    windowPane(w,6.8,y+3.07,1.06,3.13,1,0.05,wood)
    w.ledge(trim,w.len/2,h,w.len,0.16,0.42,0.15)
    const upper = h+2.38
    b.quad('flat',0x546574,w.pt(0,h,0.18),w.pt(w.len,h,0.18),w.pt(w.len,upper,-0.96),w.pt(0,upper,-0.96))
    for (const u of [0,w.len])
      b.triangle('flat',wood,w.pt(u,h,0.18),w.pt(u,upper,-0.96),w.pt(u,h,-0.96))
    w.ledge(0x7b7469,w.len/2,upper-0.05,w.len,0.12,2.5,-2.2)
    w.ledge(trim,w.len/2,upper,w.len,0.17,0.17,-0.93)
    for (let i=0;i<=10;i++) {
      const u = i*w.len/10
      b.rod(trim,w.pt(u,h,0.21),w.pt(u,upper,-0.93),0.067)
    }
  } else {
    const w = new Wall(b,-608.99,-1561.38,-599.02,-1561.38)
    const y = b.at(-604,w.z)
    const top = y+9.82
    const white = 0xeeeae1, mint = 0xb2beac, trim = 0x4c3e39
    const side = new Wall(b,-599.8,w.z,-599.8,-1576.31)
    shell(b,parts,[lot.p[0],[-599.8,w.z],...lot.p.slice(12)],y-9,top,white)
    side.face('flat',mint,0,y-9,side.len,12.22,0.015)
    for (const u of [2.13,6.34,11.86]) {
      const grade = b.at(side.x,side.z-u)
      garage(side,u,grade,u<3 ? 3.12 : 2.58,0x9b9e87,false)
    }
    for (const u of [8.86,11.72,14.04]) windowPane(side,u,y+1.58,1.22,1.41,1,0.03,trim)
    windowPane(side,8.83,y-0.48,1.39,0.73,2,0.03,trim)
    for (const u of [2.03,11.65]) {
      for (const f of bow(side,parts,u,3.46,y+3.23,top+0.24,white))
        for (const h of [y+3.94,y+7.05]) windowPane(f,f.len/2,h,f.len-0.18,1.81,1,0,trim)
    }
    for (const h of [y+3.25,y+6.51]) {
      windowPane(side,7.64,h,1.52,2.44,2,0,trim)
      side.ledge(white,7.64,h,2.68,0.16,0.98,0.45)
      if (near) railing(side,7.64,h,2.58,0.91)
    }
    w.face('flat',mint,0,y-3,w.len,6.23,0.04)
    w.face('flat',0x302d28,0.45,y-0.3,2.68,2.93,0.08)
    for (const u of [0.79,2.83]) windowPane(w,u,y+0.36,0.46,2.04,1,0.12,trim)
    windowPane(w,8.11,y+0.46,1.67,1.79,2,0.09,trim)
    b.rod(trim,w.pt(5.18,y+2,0.07),w.pt(5.18,y+2,0.12),0.76)
    for (const u of [1.93,7.94]) {
      for (const f of bow(w,parts,u,3.5,y+3.21,top+0.48,white)) {
        for (const h of [y+3.94,y+7.05])
          windowPane(f,f.len/2,h,f.len-0.22,1.84,1,0,trim)
        f.ledge(white,f.len/2,top+0.51,f.len+0.04,0.16,0.18,0.06)
      }
      w.ledge(white,u,top+0.67,1.56,0.36,0.76,0.49)
    }
  }
  return recordProfile(lot,parts)
}

// Bay, northeast of Leavenworth. The two projected rooms turn the
// corner above a narrower plinth. A lower garage wing faces uphill.
export function bayTileCorner(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const trim = 0xf1f0e8
  if (lot.id === '0148759') {
    const w = new Wall(b,-569.38,-1563.51,-560.87,-1563.51)
    const y = b.at(-564,-1560.8)
    const paint = 0x454d54
    shell(b,parts,[...lot.p.slice(0,4),[-566.23,-1560.76],lot.p[7]],y-3,y+5.83,paint)
    const front = new Wall(b,-566.23,-1560.76,...lot.p[7])
    garage(front,front.len/2,y,4.62,0x282729,false)
    windowPane(front,1.1,y+3.48,1.14,1.27,1,0,trim)
    windowPane(front,3.77,y+3.53,2.32,1.33,3,0,trim)
    windowPane(w,1.12,y+3.55,0.72,1.05,1,0.13,trim)
    w.face('flat',0x212121,1.98,y+2.58,1.02,2.28,0.08)
    stair(w,2.34,y+0.28,1.32,2.35,paint,parts,near)
    hip(front,front.len,8.1,y+5.83,1.26,0x4e4a44)
    hip(w,3.27,7.6,y+5.83,0.72,0x4e4a44)
    return recordProfile(lot,parts)
  }
  const w = new Wall(b,-579.15,-1561.43,-570.68,-1561.43)
  const side = new Wall(b,-579.15,-1571.32,-579.15,-1561.43)
  const y = b.at(-575,-1560.4)
  const top = y+9.63
  const grey = 0x939193, light = 0xc6c4c4, tile = 0xb85d39
  shell(b,parts,[[-579.15,-1571.32],[w.x,w.z],[-570.68,w.z],...lot.p.slice(9)],y-4,top,grey)
  const corner = new Wall(b,-579.98,-1560.49,-576.57,-1560.49)
  shell(b,parts,[lot.p[4],lot.p[5],[-576.57,-1564.12],[-579.98,-1564.12]],y+3.12,top,light)
  const turn = new Wall(b,-579.98,-1564.12,...lot.p[4])
  const faces = bow(w,parts,6.59,3.21,y+3.12,top,light)
  for (const h of [y+3.85,y+7.06]) {
    for (const wall of [corner,turn]) {
      windowPane(wall,wall.len/2,h,1.75,1.97,1,0,trim)
      for (const s of [-1,1]) windowPane(wall,wall.len/2+s*1.22,h,0.64,1.97,1,0,trim)
    }
    for (const f of faces) windowPane(f,f.len/2,h,f.len-0.13,1.93,1,0,trim)
  }
  w.face('flat',0x343337,5.65,y-0.64,1.86,3.3,0.06)
  windowPane(w,2.72,y+0.88,0.87,1.14,2,0,trim)
  windowPane(side,8.27,y+0.7,1.45,1.33,2,0,trim)
  garage(side,2.16,b.at(side.x,-1569.16),3.53,0xeae7e0,false)
  for (const f of bow(side,parts,2.18,3.68,y+3.16,y+6.47,light))
    windowPane(f,f.len/2,y+3.73,f.len-0.12,1.91,1,0,trim)
  hip(panel(side,0.2,4.2,0.75),4,2.8,y+6.48,0.85,tile)
  hip(w,w.len,9.9,top,1.18,tile)
  hip(corner,corner.len,3.76,top,1.32,tile)
  hip(panel(w,4.94,8.28,0.86),3.34,3.8,top,1.21,tile)
  w.ledge(0xb9aba0,0.46,top+0.3,0.63,2.94,0.86,-4.58)
  return recordProfile(lot,parts)
}

// Bay west of Jones. Both homes have a single wide projection over
// the garage, with arched reliefs on the uphill house only.
export function bayReliefs(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const uphill = lot.id === '0059082'
  const w = uphill ? new Wall(b,...lot.p[8],...lot.p[10]) : new Wall(b,...lot.p[9],...lot.p[0])
  const y = b.at(w.x+w.len/2,w.z)
  const paint = uphill ? 0xe0bda1 : 0x486e81
  const cap = uphill ? 0xb38a70 : 0x355768
  const trim = 0xf4ede1
  const top = y+9.12
  shell(b,parts,lot.p.filter((_,i)=>i !== (uphill ? 9 : 10)),y-3,top,paint)
  const center = uphill ? 4.44 : 3.5
  garage(w,center,y,uphill ? 3.48 : 3.93,uphill ? 0x948675 : 0x324f61,false)
  if (uphill) {
    arch(w,0.93,y-0.38,0.73,4.66,0.78,0.06,cap,0x302722)
    stair(w,0.93,y+0.26,1.29,1.44,0x756760,parts,near)
    w.face('flat',0x8c816c,6.58,y-0.86,0.87,2.71,0.05)
    w.ledge(trim,7.01,y+1.91,1.08,0.08,0.21,0.09)
    if (near) {
      shrub(w,2.16,0.59,0.67)
      shrub(w,6.38,0.46,0.45)
    }
    hip(w,w.len,8,top,0.68,0x994b32)
    hip(panel(w,1.68,7.23,1.04),5.55,4.96,top+0.1,1.66,0xb45b37)
  } else w.ledge(cap,w.len/2,top,w.len+0.2,0.21,0.74,0.25)
  const span = uphill ? 5.28 : 5.89
  const faces = bow(w,parts,center,span,y+2.87,top,paint)
  for (const f of faces) {
    const u = f.len/2
    f.ledge(cap,u,top,f.len+0.08,0.16,0.42,0.16)
    f.ledge(paint,u,y+2.87,f.len+0.05,0.15,0.21,0.09)
    for (const h of [y+3.42,y+6.47]) {
      const width = f.len>2 ? 2.12 : f.len-0.21
      if (uphill && near) {
        arch(f,u,h,width/2,1.81,0.49,0.04,cap,paint)
        f.ledge(cap,u,h+2.16,0.12,0.25,0.08,0.13)
      }
      windowPane(f,u,h,width,1.78,width>1.6 ? 2 : 1,0.1,trim)
      f.ledge(cap,u,h,width+0.12,0.08,0.21,0.16)
    }
    if (!uphill) {
      f.face('flat',cap,0.11,y+5.54,f.len-0.22,0.94,0.025)
      f.face('flat',paint,0.18,y+5.61,f.len-0.36,0.8,0.04)
    }
  }
  return recordProfile(lot,parts)
}

// Pale stucco house beside the low courtyard building. The grilles
// and small circular reliefs are only visible from street distance.
export function bayGrilles(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = new Wall(b,...lot.p[0],...lot.p[2])
  const y = b.at(-541.7,w.z)
  const top = y+9.98
  const stucco = 0xdad7cc, trim = 0xece9e1, blue = 0x50667a
  shell(b,parts,lot.p.filter((_,i)=>i!==1),y-4,top,stucco)
  garage(w,4.45,y,3.41,blue,false)
  w.face('flat',blue,7.07,y-1.02,0.94,2.83,0.07)
  arch(w,0.86,y-0.57,0.68,5.21,0.84,0.06,stucco,0x231f1d)
  stair(w,0.86,y+0.39,1.16,1.65,0x514b46,parts,near)
  windowPane(w,0.88,top-2.98,1.03,1.65,2,0,trim)
  const faces = bow(w,parts,4.63,5.77,y+2.85,top,stucco)
  for (const f of faces) {
    const u = f.len/2
    const width = f.len>2 ? 2.16 : f.len-0.2
    f.ledge(blue,u,y+2.87,f.len+0.05,0.1,0.2,0.1)
    for (const h of [y+3.55,y+6.86]) {
      arch(f,u,h,width/2,1.76,0.52,0.034,0xc4bfb4,trim)
      windowPane(f,u,h,width,1.78,width>1.7 ? 3 : 2,0.08,trim)
      f.ledge(blue,u,h,width+0.12,0.08,0.26,0.12)
      if (near) {
        b.rod(0x728486,f.pt(u,h+2,0.07),f.pt(u,h+2,0.15),0.19)
        for (let j=1;j<5;j++) f.ledge(trim,u,h+j*0.35,width,0.032,0.035,0.17)
        const n = width>1.7 ? 6 : 4
        for (let j=1;j<n;j++) f.ledge(trim,u+width*(j/n-0.5),h+0.89,0.035,1.78,0.035,0.17)
      }
    }
  }
  hip(w,w.len,9,top,0.76,0x945238)
  hip(panel(w,1.68,7.58,0.98),5.9,5.5,top+0.06,1.66,0x9b573d)
  if (near) {
    shrub(w,2.31,0.72,0.86)
    shrub(w,6.55,0.57,1.54)
    const pole = b.at(-537.7,-1558)
    b.post(0x696864,-537.7,pole,-1558,8.12,0.14)
    b.rod(0x696864,[-537.7,pole+8,-1558],[-537.7,pole+8.8,-1555.1],0.08)
    b.box(0x606364,-537.7,pole+8.8,-1555,0.31,0.15,0.82)
  }
  return recordProfile(lot,parts)
}

// Bay courtyard west of Jones. The downhill walkways face inward,
// leaving a blank street wall beneath the deep red-edged canopy.
export function bayCourtLow(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const street = new Wall(b,...lot.p[4],...lot.p[5])
  const wing = new Wall(b,...lot.p[5],...lot.p[6])
  const rear = new Wall(b,...lot.p[6],...lot.p[7])
  const end = new Wall(b,...lot.p[8],...lot.p[9])
  const y = b.at(-532,-1561)
  const top = y+3.66
  const blue = 0x778193, red = 0xb56050, rail = 0x444953
  shell(b,parts,lot.p,lot.base-5,top,blue,0x484647)
  hip(street,street.len,12,top,1.05,0x494748)
  const canopy = (w: Wall, h: number, depth: number) => {
    w.ledge(0x969596,w.len/2,h-0.1,w.len+1.72,0.24,depth,depth/2-0.08)
    w.ledge(red,w.len/2,h+0.1,w.len+1.74,0.26,depth+0.08,depth/2)
  }
  canopy(street,top,0.92)
  street.ledge(0x52313a,7.53,top-1.01,3.63,1.06,0.13,0.13)
  street.face('flat',0x374266,5.82,top-1.44,3.42,0.86,0.21)
  for (const w of [wing,rear,end]) {
    canopy(w,top,1.58)
    for (let i=1;i<=3;i++) {
      const h = top-i*3.06
      w.ledge(rail,w.len/2,h,w.len,0.16,1.55,0.75)
      if (near) railing(w,w.len/2,h,w.len,1.46,rail)
      const n = Math.floor(w.len/3.7)
      for (let j=0;j<n;j++) {
        const u = (j+0.5)*w.len/n
        w.face('flat',0x313540,u-1.58,h,0.86,2.32,0.05)
        windowPane(w,u+0.54,h+0.78,1.92,1.39,2,0,0x9899a1)
      }
    }
  }
  if (near) {
    for (let i=0;i<6;i++) b.post(rail,-534+i*0.81,top+0.48,-1567,1.14,0.25)
    for (let i=0;i<17;i++) {
      const h = top-3.06-i*0.18
      wing.ledge(rail,8+i*0.26,h,0.29,0.14,1.2,2.12)
      wing.ledge(rail,8+i*0.26,h+0.47,0.04,0.93,0.04,2.68)
    }
    b.rod(rail,wing.pt(8,top-2.12,2.68),wing.pt(12.16,top-5,2.68),0.06)
    urbanTrees(b,[[-518.5,-1565.8,8.4],[-520.2,-1566.3,8.1]],1)
  }
  for (let i=0;i<16;i++) {
    const x = -526.95+i
    const h = b.at(x,-1561)
    if (i<8) b.box(blue,x,h-1.66,-1561,1.02,4.1,0.26)
    if (near) {
      const z = -1561
      b.rod(rail,[x-0.5,b.at(x-0.5,z)+1,z],[x+0.5,b.at(x+0.5,z)+1,z],0.066)
      for (let j=0;j<5;j++) {
        const u = x-0.5+j/5
        b.post(rail,u,b.at(u,z)-0.2,z,1.2,0.032)
      }
    }
  }
  // The advertising changes between captures. Model the board and
  // supports without inventing a current tenant or message.
  const board = new Wall(b,-537.12,-1562.6,-537.12,-1571.4)
  board.ledge(rail,4.4,21.25,8.8,4.02,0.25)
  board.face('flat',0x293a57,0.08,19.33,8.64,3.84,0.14)
  for (const u of [0.6,4.4,8.2]) board.ledge(rail,u,17.64,0.14,4,0.16)
  board.ledge(rail,4.4,18.97,9,0.13,0.74,0.28)
  return recordProfile(lot,parts)
}

// Bay and Columbus hotel. The two Bay panoramas show a solid sign
// wall, a rounded stair tower and projecting four-storey window bays.
export function bayHotel(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const top = 19.1, cream = 0xe8e2d6
  shell(b,parts,lot.p,lot.base-5,top,cream,0x858484)
  const sign = near ? artwork(b,'bayHotelName',256,64,g=>{
    g.fillStyle='#e8e2d6'
    g.fillRect(0,0,256,64)
    g.fillStyle='#9b2033'
    g.font='bold 59px serif'
    g.fillText('Marriott',8,53,240)
  }) : ''
  if (sign) owned.push(b.materials[sign])
  for (let i=0;i<lot.p.length;i++) {
    const w=new Wall(b,...lot.p[i],...lot.p[i===54?61:(i+1)%lot.p.length])
    if (w.len<0.5) continue
    // Columbus motor court and adjacent shop, June 2022 panoramas.
    if (i>=55 && i<=60) continue
    if (i===54) {
      const court = new Wall(b,...lot.p[54],...lot.p[61])
      const grade=b.at(-505,-1609)
      court.ledge(0xbc604c,9,11.43,15.6,1.02,3.3,1.54)
      court.ledge(0x913d36,9,11.85,15.7,0.1,3.42,1.54)
      court.face('flat',0x242326,2,grade-0.2,10.7,11.2-grade,0.68)
      court.ledge(cream,1,9.16,2,3.6,0.84,0.36)
      if (near) {
        court.face('flat',0x514942,6.7,grade,6,10.83-grade,0.71)
        court.ledge(0x80776a,7.3,grade+0.16,10.9,0.32,2.6,1.62)
        for (const u of [2.4,10.7]) {
          court.ledge(0x90806d,u,grade+0.53,0.83,0.6,0.83,1.45)
          court.ledge(0x39432d,u,grade+1,0.8,0.54,0.8,1.45)
        }
      }
    }
    if (i===61 || i===53 || i===54) {
      // Columbus, facing the garage. Keep the windows above the
      // continuous canopy separate from the recessed lobby glazing.
      const bays = i===54 ? 3 : i===53 ? 10 : 9
      const pitch = w.len/bays
      w.ledge(cream,w.len/2,11.35,w.len,0.84,1.66,0.75)
      if (i===53) {
        w.ledge(0x165b97,20,10.47,4.5,0.87,1.82,0.89)
        if (near) {
          const shop=artwork(b,'columbusShop',256,48,g=>{
            g.fillStyle='#165b97'
            g.fillRect(0,0,256,48)
            g.fillStyle='white'
            g.font='bold 30px sans-serif'
            g.fillText('The UPS Store',15,35,226)
          })
          owned.push(b.materials[shop])
          w.face(shop,0xffffff,17.9,10.07,4.2,0.78,1.82)
        }
      }
      for (let j=0;j<bays;j++) {
        const u=(j+0.5)*pitch
        const grade=b.at(w.x+w.dx*u,w.z+w.dz*u)
        const door=j===3 || j===1
        if (i===53) {
          w.face('flat',0x344448,u-pitch*0.43,grade,pitch*0.86,10.94-grade,0.04)
          if (near) w.ledge(0x212628,u,grade+2.35,pitch,0.08,0.14,0.08)
        } else if (i===61 && j>0) {
          w.face('flat',0x374447,u-pitch*0.34,grade,pitch*0.68,10.95-grade,0.04)
          if (near) {
            if (door) w.face('flat',0xc4b9ac,u-1,grade,2,2.43,0.06)
            w.ledge(0x252629,u,grade+1.6,0.07,3.2,0.13,0.09)
            w.ledge(0x252629,u,grade+2.43,2.6,0.07,0.13,0.09)
            if (!door) w.ledge(0x535039,u,grade+0.37,pitch-0.26,0.74,0.9,1.25)
          }
        }
        for (let k=0;k<3;k++) {
          const y=11.77+k*2.44
          const out=(i===54?0.58:0)+((j+k)%2?0.12:0.79)
          w.ledge(cream,u,y+1.22,pitch-0.03,2.44,out,out/2)
          w.face('flat',0x405961,u-1.17,y+0.37,2.34,1.71,out+0.03)
          if (near) for (const f of [-1,0,1])
            w.face('flat',0x202c36,u+f*0.58-0.04,y+0.37,0.08,1.71,out+0.05)
        }
      }
      continue
    }
    if (i===77 && near) {
      const dial=artwork(b,'bayHotelClock',128,128,g=>{
        g.fillStyle='#e8e2d6'
        g.fillRect(0,0,128,128)
        g.strokeStyle='#333335'
        g.lineWidth=7
        g.beginPath()
        g.arc(64,64,58,0,2*Math.PI)
        g.stroke()
        g.lineWidth=4
        g.beginPath()
        g.moveTo(29,48)
        g.lineTo(64,64)
        g.lineTo(108,69)
        g.stroke()
      })
      owned.push(b.materials[dial])
      w.face(dial,0xffffff,w.len/2-0.81,15.3,1.62,1.62,0.1)
    }
    const front = i>=64 && i<=90
    // Recessed base and alternating spandrels along North Point and Jones.
    const north = i<=42
    const side = north || i>=91
    if (near && side && w.len>2.4) {
      const grade = b.at(w.x,w.z)
      w.ledge(cream,w.len/2,7.95,w.len,0.94,0.49,0.19)
      if (north) {
        w.face('flat',0xb7b5ae,0,grade,w.len,Math.max(0.1,7.5-grade),0.02)
      }
      if ((!north && w.z>-1612 && w.z<-1580) || (north && w.x>-482 && w.x<-468))
        w.ledge(0x384427,w.len/2,grade+0.27,w.len+0.67,0.55,0.66,0.47)
    }
    const blank = i===73 || i===74 || i===75
    const count = Math.max(1,Math.round(w.len/3.8))
    for (let floor=0;floor<4;floor++) {
      const y=top-(side?2.73:2.95)*(4-floor)
      if (near && (front || side)) w.face('flat',0xa69f97,0,y,w.len,0.055,0.02)
      if (blank || w.len<2.4 || (i===77 && floor>0)) continue
      for (let j=0;j<count;j++) {
        if (i===77 && floor===0 && j===0) continue
        const u=w.len*(j+0.5)/count
        const width=w.len/count*(front || side?0.84:0.73)
        w.face('flat',side ? (north?0x345775:0x304440) : 0x26394a,u-width/2,y+0.69,width,1.85,0.04)
        if (!near || !(front || side)) continue
        if (north && floor>0 && (Math.round((w.x+456)/3.8)+floor)%2===0)
          w.ledge(cream,u,y+0.26,w.len,0.79,0.52,0.2)
        w.ledge(0xaca9a3,u,y+0.67,width+0.12,0.09,0.22)
        for (const f of [-1,0,1]) w.face('flat',side ? 0x192837 : 0x536471,u+width*f/4-0.03,y+0.69,side?0.085:0.06,1.85,0.07)
      }
    }
    if (sign && i===78) w.face(sign,0xffffff,0.48,11.96,2.8,0.8,0.12)
    if (sign && (i===77 || i===69))
      w.face(sign,0xffffff,w.len/2-1.45,i===77?14.3:15.6,2.9,0.78,0.12)
  }
  b.post(cream,-463.35,lot.base-2,-1562.55,top-lot.base+3.1,2.55)
  if (near) {
    for (let h=7;h<20;h+=1.68) b.post(0xb5afa6,-463.35,h,-1562.55,0.047,2.57)
    b.box(0x363c3c,-461.78,8.55,-1562.2,1.4,3.1,0.18)
    b.box(cream,-461.78,10.16,-1562.1,1.68,0.27,1.05)
  }
  return recordProfile(lot,parts)
}

// 0004753 spans several connected wings. Only the Leavenworth wing
// is visible in the two corner views. Retain the lower rear roof.
export function northPointHomes(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const sand=0xc4b7a4, dark=0x524b48, cedar=0x915e4a
  const top=21.1
  shell(b,parts,lot.p,lot.base-6,lot.top,sand)
  shell(b,parts,lot.p.slice(0,4),lot.top,top,dark)
  const face=new Wall(b,...lot.p[0],...lot.p[1])
  const side=new Wall(b,...lot.p[1],...lot.p[2])
  const pane=(w:Wall,u:number,y:number,width:number,out:number)=>{
    w.face('flat',0x28505c,u-width/2,y,width,2.04,out)
    if (!near) return
    for (const dx of [-0.5,0,0.5]) w.face('flat',0xbfc2bf,u+dx*width-0.03,y,0.06,2.04,out+0.02)
    for (const h of [0,0.42,2]) w.face('flat',0xbfc2bf,u-width/2,y+h,width,0.045,out+0.02)
  }
  for (let i=2;i<lot.p.length;i++) {
    const w=new Wall(b,...lot.p[i],...lot.p[(i+1)%lot.p.length])
    const count=Math.floor(w.len/3.5)
    for (let j=0;j<count;j++) for (const y of [10.1,13.25])
      w.face("flat",0x38505b,w.len*(j+0.5)/count-0.82,y,1.64,1.86,0.03)
  }
  for (const w of [face,side]) {
    const front=w===face
    const pitch=w.len/(front?3:8)
    for (let i=0;i<(front?3:8);i++) {
      const u=(i+0.5)*pitch
      const balcony=!front && i===1
      const color=balcony?0x272425:[cedar,dark,0x988c81,cedar,dark,sand][i%6]
      for (let floor=0;floor<3;floor++) {
        const y=11.2+3.3*floor
        const depth=balcony?0.08:floor>0 && (i%3===0 || i===2)?0.83:0.15
        w.ledge(floor===0 && i===0?sand:color,u,y+1.65,pitch,3.3,depth,depth/2)
        if (balcony) {
          w.ledge(sand,u,y,pitch,0.16,0.94,0.45)
          if (near) railing(w,u,y,pitch,0.87)
          w.face('flat',0x718489,u-1.49,y+1.32,0.48,0.49,0.1)
        } else pane(w,u,y+0.6,front?1.84:i===0?1.55:2.59,depth+0.04)
      }
      if (front) w.ledge(i===2?0x73665b:0x844431,u,9.52,pitch-0.14,3.32,0.12,0.08)
      else if (i>=2 && near) {
        const grade=b.at(w.x+w.dx*u,w.z+w.dz*u)
        w.ledge(0xe0d9cc,u,grade+0.34,pitch,0.8,0.55,0.68)
        w.ledge(0x35472d,u,grade+0.88,pitch-0.12,0.4,0.49,0.68)
      }
    }
  }
  return recordProfile(lot,parts)
}

// North Point gable and Leavenworth dining terrace, 0036669.
export function northPointCottage(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const rose=0xc1697a, trim=0xf1e5d9, slate=0x55545a
  const front=new Wall(b,...lot.p[2],...lot.p[3])
  const side=new Wall(b,...lot.p[3],...lot.p[4])
  const eave=15.58
  shell(b,parts,lot.p,lot.base-4,eave,rose,slate)
  const peak=front.pt(3,19.03,0.18)
  const back=front.pt(3,19.03,-18)
  const a=front.pt(-0.2,eave,0.18), c=front.pt(6.2,eave,0.18)
  b.triangle('flat',rose,a,c,peak)
  b.quad('flat',slate,a,peak,back,front.pt(-0.2,eave,-18))
  b.quad('flat',slate,peak,c,front.pt(6.2,eave,-18),back)
  for (const p of [a,c]) b.rod(trim,p,peak,0.21)
  side.ledge(trim,8.9,eave,18,0.22,0.5)
  const glass=(w:Wall,u:number,y:number,width:number,h:number,out=0.05)=>{
    w.ledge(trim,u,y,width+0.22,h+0.2,0.12,out)
    w.face('flat',0x384549,u-width/2,y-h/2,width,h,out+0.08)
    if (width>1) w.ledge(trim,u,y,0.05,h,0.06,out+0.1)
    else w.ledge(trim,u,y,width,0.055,0.06,out+0.1)
  }
  glass(front,3,16.64,0.78,1.58,0.26)
  glass(front,3.94,13.49,2.0,1.43)
  front.ledge(0x775242,1,13.03,1.21,2.38,0.13,0.08)
  front.ledge(0x703344,1,14.65,1.5,0.61,0.78,0.38)
  const grade=b.at(front.x,front.z)
  for (let i=0;i<7;i++) {
    const h=(12.0-grade)*(7-i)/7
    front.ledge(0x73665f,1,grade+h/2-0.1,1.43,h+0.2,0.29,0.18+i*0.28)
  }
  glass(side,6.12,13.56,0.54,1.72)
  glass(side,7.98,13.95,0.42,1.05)
  for (const u of [5.3,7.14]) glass(side,u,11.22,1.24,0.96)
  for (const [u,width] of [[5.85,1.42],[8.75,3.04]]) {
    side.ledge(rose,u,16.26,width,1.6,1.8,-0.48)
    side.ledge(trim,u,17.11,width+0.22,0.15,2.15,-0.48)
    glass(side,u,16.26,width*0.65,1.09,0.45)
  }
  side.ledge(0x514747,10.74,12.69,4.2,0.21,2.9,1.67)
  if (near) for (const u of [3.76,7.1]) {
    const [x,,z]=side.pt(u,0,2.2)
    const y=b.at(x,z)
    b.post(0x453b34,x,y,z,2.48,0.055)
    b.post(0x89583a,x,y+0.69,z,0.08,1.05)
    for (const offset of [-0.84,0.84]) {
      side.ledge(0x885638,u+offset,y+0.44,0.43,0.09,0.44,2.2)
      side.ledge(0x885638,u+offset*1.22,y+0.48,0.07,0.93,0.44,2.2)
      side.ledge(0x684534,u+offset*0.82,y+0.21,0.06,0.42,0.42,2.2)
    }
    for (let i=0;i<16;i++) {
      const rim=(n:number)=>side.pt(u+1.1*Math.cos(n*Math.PI/8),y+2.15,2.2+1.1*Math.sin(n*Math.PI/8))
      b.triangle('flat',i%2?trim:0x494843,rim(i),rim(i+1),side.pt(u,y+2.5,2.2))
    }
  }
  return recordProfile(lot,parts)
}

// Paired North Point views, June 2022. The taller western house has
// a projecting window stack. The eastern garage sits back from it.
export function northPointPair(b: Batch, lot: Building, near: boolean) {
  const west=lot.id==='0077196'
  const parts: Part[]=[]
  const index=west?10:12
  const w=new Wall(b,...lot.p[index],...lot.p[index+1])
  const base=b.at(w.x,w.z)
  const floors=west?3:2
  const top=base+3.1+floors*3.1
  const trim=0xe6dfd4, paint=west?0xc6ae8e:0x918d85
  shell(b,parts,lot.p,lot.base-4,top,paint,0x6c6965)
  const ground=west?panel(w,-1.95,w.len+0.56,-0.91):w
  if (west) {
    // The bay projects above the garage only.
    w.ledge(trim,2.15,base+2.82,4.4,0.19,0.35,0.08)
    garage(w,1.66,base,3.15,trim,true)
    w.face('flat',0x453834,3.42,base-0.16,0.85,2.53,0.06)
  } else {
    garage(w,4,base,4.76,0x403e3d,false)
    w.face('flat',0x342d2a,0.23,base-0.15,1.13,2.51,0.06)
    w.ledge(0x696561,3.36,base+2.83,6.82,0.27,1.05,0.46)
  }
  for (let j=0;j<floors;j++) {
    const y=base+3.02+3.1*j
    if (west) {
      windowPane(w,2.15,y+0.48,3.21,1.99,5,0.07,trim)
      windowPane(ground,0.95,y+0.48,1.38,1.99,2,0.06,trim)
      if (near) for (const h of [0.96,1.98])
        w.ledge(trim,2.15,y+h,3.22,0.045,0.05,0.16)
    } else {
      windowPane(w,1.91,y+0.78,2.84,1.46,3,0.08,trim)
      windowPane(w,5.13,y+0.14,1.87,2.16,2,0.06,trim)
      w.ledge(0x45464a,5.13,y,2.3,0.13,0.93,0.42)
      if (near) railing(w,5.13,y,2.27,0.83)
    }
  }
  ground.ledge(trim,ground.len/2,top,ground.len+0.23,0.18,0.83,0.33)
  if (west) {
    const a=w.pt(-0.15,top,0.31), c=w.pt(4.45,top,0.31)
    const peak=w.pt(2.15,top+1.85,0.31)
    const back=w.pt(2.15,top+1.85,-3.8)
    b.triangle('flat',paint,a,c,peak)
    b.quad('flat',0x545456,a,peak,back,w.pt(-0.15,top,-3.8))
    b.quad('flat',0x545456,peak,c,w.pt(4.45,top,-3.8),back)
    for (const corner of [a,c]) b.rod(trim,corner,peak,0.19)
    arch(w,2.15,top-0.45,1.19,0.47,0.98,0.36,trim,0x3a4851)
    w.ledge(trim,2.15,top,3.4,0.11,0.11,0.45)
    for (const u of [1.8,2.5]) w.ledge(trim,u,top+0.39,0.06,0.93,0.08,0.45)
  }
  else w.ledge(paint,5.22,top+0.12,3,0.29,1.2,0.39)
  return recordProfile(lot,parts)
}

// North Point 0079110. The small entrance projects beyond the
// sash windows. Run the ridge back over the narrow street wing.
export function northPointGable(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const w=new Wall(b,...lot.p[0],...lot.p[1])
  const entry=new Wall(b,...lot.p[2],...lot.p[3])
  const y=b.at(entry.x,entry.z)
  const wall=0xc7c9c4, red=0x743639, slate=0x525157
  const eave=y+4.67
  shell(b,parts,lot.p,lot.base-4,eave,wall,slate)
  const peak=w.pt(2.73,eave+3.15,1.17)
  const ridge=w.pt(2.73,eave+3.15,-19)
  const left=w.pt(-0.14,eave,1.17), right=w.pt(5.67,eave,1.17)
  b.triangle('flat',wall,left,right,peak)
  b.quad('flat',slate,left,peak,ridge,w.pt(-0.14,eave,-19))
  b.quad('flat',slate,peak,right,w.pt(5.67,eave,-19),ridge)
  for (const p of [left,right]) b.rod(red,p,peak,0.18)
  w.ledge(red,2.76,eave,5.79,0.19,1.27,0.62)
  const sash=(u:number,h:number,out:number)=>{
    w.ledge(red,u,h,1.09,1.87,0.11,out)
    w.face('flat',0x273239,u-0.44,h-0.83,0.88,1.66,out+0.07)
    w.ledge(0xe2e0d4,u,h,0.92,0.07,0.07,out+0.09)
    w.ledge(0xe2e0d4,u,h-0.84,1.04,0.07,0.11,out+0.1)
  }
  sash(1.02,y+2.72,0.08)
  sash(2.53,y+2.72,0.08)
  sash(2.73,eave+1.1,1.21)
  arch(entry,0.87,y+0.79,0.58,2.1,0.27,0.07,red,0x482927)
  if (near) {
    for (let i=0;i<5;i++) {
      const h=(5-i)*0.16
      entry.ledge(0x878079,0.87,y+h/2-0.14,1.41,h+0.28,0.29,0.18+i*0.28)
    }
    for (const u of [0.6,0.87,1.14]) for (const h of [2,2.34,2.68])
      entry.face('flat',0x889897,u-0.11,y+h,0.22,0.28,0.11)
  }
  return recordProfile(lot,parts)
}

// The August 2025 North Point view shows a charcoal roof over the
// arched windows and horizontal glazing on the next house west.
export function northPointArches(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const trim=0xeeeae1, iron=0x292b30
  if (lot.id==='0080636') {
    const w=new Wall(b,...lot.p[2],...lot.p[3])
    const y=b.at(w.x,w.z)
    const top=y+9.1
    shell(b,parts,lot.p,lot.base-4,top,0x818392,0x55555a)
    garage(w,4.02,y,4.63,trim,true)
    w.face('flat',0x292526,0.22,y-0.2,1.21,2.71,0.07)
    for (const h of [3.68,6.85]) {
      w.ledge(trim,3.35,y+h+0.81,5.31,1.68,0.12,0.07)
      w.face('flat',0x47626c,0.79,y+h+0.05,5.12,1.5,0.15)
      for (const u of [1.54,2.39,4.32,5.16])
        w.ledge(trim,u,y+h+0.81,0.071,1.55,0.08,0.18)
    }
    w.ledge(iron,3.32,top,6.73,0.17,0.45,0.18)
  } else {
    const w=new Wall(b,...lot.p[3],...lot.p[8])
    const y=b.at(w.x,w.z)
    const top=y+9.52
    const ground=[...lot.p.slice(0,4),...lot.p.slice(8)]
    shell(b,parts,ground,lot.base-4,y+2.98,0x8f503c)
    shell(b,parts,lot.p,y+2.98,top,0xe2dcd0,0x525157)
    garage(w,4.19,y,4.47,trim,true)
    arch(w,0.9,y-0.12,0.67,2.23,0.36,0.08,0x663c34,0x291e1b)
    for (let i=3;i<=7;i++) {
      const bay=new Wall(b,...lot.p[i],...lot.p[i+1])
      bay.ledge(trim,bay.len/2,top,bay.len+0.15,0.19,0.38,0.08)
      bay.ledge(0x545254,bay.len/2,top+0.49,bay.len+0.08,0.79,0.41,-0.18)
      if (i===3 || i===7) continue
      const n=i===5?2:1
      const half=bay.len/n*0.43
      for (let j=0;j<n;j++) for (const h of [3.86,7.01]) {
        const u=(j+0.5)*bay.len/n
        if (near) {
          arch(bay,u,y+h,half,1.42,0.62,0.065,iron,0x425563)
          bay.ledge(iron,u,y+h+1.42,half*2,0.063,0.08,0.11)
          bay.ledge(iron,u,y+h+0.71,0.045,1.42,0.08,0.11)
          bay.ledge(iron,u,y+h,half*2,0.09,0.12,0.11)
        } else bay.face('flat',0x374958,u-half,y+h,2*half,1.89,0.05)
      }
    }
  }
  return recordProfile(lot,parts)
}

// Three linked North Point fronts. Replace angular survey outlines
// with the rounded projections visible above the garage level.
export function northPointRow(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const east=lot.id==='0025652'
  const middle=lot.id==='0018227'
  const start=east?3:middle?4:5
  const end=east?0:middle?8:0
  const w=new Wall(b,...lot.p[start],...lot.p[end])
  const ground=lot.p.filter((_,i)=>i<=start || (end!==0 && i>=end))
  const paint=0x937862, steel=0x939591
  const base=b.at(w.x+w.dx*w.len/2,w.z+w.dz*w.len/2)
  const top=base+12.45
  shell(b,parts,ground,lot.base-4,top,paint,0x55514e)
  const center=w.len/2
  const u=east?1.5:w.len-1.5
  const bayCenter=east?(w.len+3)/2:(w.len-3)/2
  const panes=bow(w,parts,bayCenter,w.len-3.22,base+3.08,top,paint,5)
  for (const door of [center/2,center*1.5]) {
    w.face('flat',0x282624,door-center/2+0.18,base-0.38,center-0.36,2.99,0.03)
    w.ledge(0x453c34,door,base+2.63,center-0.33,0.13,0.33,0.14)
  }
  for (let j=0;j<3;j++) {
    const y=base+3.12+j*3.1
    for (const pane of panes) {
      pane.face('flat',0x506779,0,y+0.42,pane.len,1.98,0.035)
      if (near) {
        pane.ledge(0xe4dfd2,0,y+1.41,0.08,2,0.09,0.05)
        for (const h of [0.43,1.02,1.73,2.39])
          pane.ledge(0xd9d6c9,pane.len/2,y+h,pane.len,0.043,0.08,0.06)
      }
    }
    w.face('flat',0x312e2d,u-1.27,y,2.54,2.45,0.04)
    w.ledge(paint,u,y-0.19,2.8,0.4,0.93,0.42)
    if (!near) continue
    railing(w,u,y,2.54,0.85,steel)
    for (const offset of [-0.41,0.41])
      b.rod(steel,w.pt(u+offset+0.62,y,0.49),w.pt(u+offset-0.62,y+2.5,0.49),0.068)
    for (let k=1;k<8;k++)
      w.ledge(steel,u+0.62-1.24*k/8,y+k*2.5/8,0.85,0.045,0.1,0.49)
  }
  w.ledge(paint,u,top,2.9,0.33,0.94,0.42)
  if (near) railing(w,u,top,2.81,0.85,steel)
  return recordProfile(lot,parts)
}

// North Point, June 2022. The wider red building has eight sashes
// per floor and a central escape. Its neighbor has offset landings.
export function northPointFlats(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const red=lot.id==='0012722'
  const index=red?11:9
  const w=new Wall(b,...lot.p[index],...lot.p[index+1])
  const y=b.at(w.x+w.len/2,w.z)
  const trim=0xeee7d8, metal=red?0x373232:0xb6bec0
  const top=y+12.65
  shell(b,parts,lot.p,lot.base-4,top,red?0x87483c:0xb3bdbe,0x535152)
  w.ledge(red?0x493b33:trim,w.len/2,top,w.len+0.14,0.22,0.67,0.23)
  if (red) {
    for (const u of [3.14,10.76]) {
      w.ledge(trim,u,y+1.21,2.83,2.9,0.14,0.04)
      w.face('flat',0x565456,u-1.29,y-0.27,2.58,2.79,0.13)
    }
    for (const u of [0.76,13.14])
      w.face('flat',0x302a29,u-0.48,y-0.31,0.96,2.61,0.05)
    arch(w,6.96,y-0.1,0.88,2.29,0.37,0.08,trim,0x251e1c)
    for (const u of [5.88,8.04]) b.rod(trim,w.pt(u,y+2.45,0.31),w.pt(6.96,y+2.87,0.31),0.15)
  } else {
    w.ledge(0x91a5a7,3.77,y+1.25,7.53,3.7,0.7,0.3)
    const apron=panel(w,0,w.len,0.67)
    garage(apron,2.82,y,4.71,0xd2ccbd,false)
    apron.face('flat',0x292b2b,5.47,y-0.22,1.38,2.67,0.05)
  }
  for (let j=0;j<3;j++) {
    const floor=y+3.04+3.12*j
    if (red) {
      for (const u of [0.82,2.49,4.03,6.1,7.76,9.88,11.47,13.08]) {
        windowPane(w,u,floor+0.56,1.25,1.86,1,0.04,trim)
        if (near) for (const offset of [-0.26,0,0.26])
          w.ledge(trim,u+offset,floor+1.94,0.035,0.82,0.045,0.13)
      }
    } else {
      windowPane(w,2.16,floor+0.52,2.06,1.84,2,0.04,metal)
      w.face('flat',0x586064,3.61,floor,3.45,3.12,0.035)
      windowPane(w,5.48,floor+0.19,1.57,2.07,2,0.06,metal)
    }
    if (!near || (red && j===0)) continue
    const u=red?6.96:5.33
    w.ledge(metal,u,floor,3.34,0.11,1.02,0.51)
    railing(w,u,floor,3.34,0.98,metal)
    const run=red?1.41:-1.81
    for (const side of [-0.37,0.37])
      b.rod(metal,w.pt(u+side-run/2,floor,0.55),w.pt(u+side+run/2,floor+3.12,0.55),0.062)
    for (let n=1;n<10;n++) w.ledge(metal,u+run*(n/10-0.5),floor+0.312*n,0.76,0.04,0.12,0.55)
  }
  return recordProfile(lot,parts)
}

// Survey footprint 0005411 links two very different North Point fronts.
export function northPointHall(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const hall=new Wall(b,...lot.p[1],...lot.p[2])
  const west=new Wall(b,...lot.p[11],...lot.p[12])
  const clay=0xa46c59, frame=0x50362e, glass=0x263335
  const y=b.at(-693,-1666), h=y+5.62
  const base=b.at(-716,-1666)
  shell(b,parts,lot.p,lot.base-5,h,clay,0x5f5553)
  const mid=hall.len/2
  const peak=hall.pt(mid,h+3.91,0.06)
  const rear=hall.pt(mid,h+3.91,-6.8)
  b.triangle("flat",clay,hall.pt(hall.len,h,-6.8),hall.pt(0,h,-6.8),rear)
  const left=hall.pt(0,h,0.06), right=hall.pt(hall.len,h,0.06)
  b.triangle('flat',clay,left,right,peak)
  b.quad('flat',0x645452,left,peak,rear,hall.pt(0,h,-6.8))
  b.quad('flat',0x645452,peak,right,hall.pt(hall.len,h,-6.8),rear)
  for (const edge of [left,right]) b.rod(frame,edge,peak,0.18)
  hall.ledge(clay,mid,h+3.55,3.05,1.92,0.52)
  hall.ledge(frame,mid,h+4.53,3.46,0.21,0.63)
  hall.ledge(frame,mid,h+2.68,3.63,0.76,0.23,0.19)
  for (const i of [-2,-1,0,1,2]) {
    const u=mid+i*3.37, width=i===0?3.56:2.62
    const low=y+(Math.abs(i)===2?1.16:-0.22)
    hall.face('flat',glass,u-width/2,low,width,y+3.48-low,0.05)
    if (!i) hall.ledge(frame,u,y+3.44,width,0.22,0.81,0.41)
    if (near) {
      for (let n=1;n<5;n++) hall.ledge(frame,u+width*(n/5-0.5),(low+y+3.48)/2,0.047,y+3.48-low,0.08,0.1)
      for (const k of [1.84,2.63,3.36]) hall.ledge(frame,u,y+k,width,0.05,0.09,0.1)
    }
    if (Math.abs(i)>1) continue
    const a=u-width/2, c=u+width/2
    const sill=y+4.58
    const lintel=(x:number)=>y+6.97-Math.max(0,Math.abs(x-mid)-1.5)*0.49
    b.quad('flat',glass,hall.pt(a,sill,0.12),hall.pt(c,sill,0.12),hall.pt(c,lintel(c),0.12),hall.pt(a,lintel(a),0.12))
    if (near) for (let n=1;n<5;n++) {
      const x=a+width*n/5
      hall.ledge(frame,x,(sill+lintel(x))/2,0.06,lintel(x)-sill,0.09,0.18)
    }
  }
  const cap=base+13.95
  shell(b,parts,lot.p.slice(9,13),h,cap,0xac916d,0x766d62)
  west.face('flat',0x898887,0,base-4,west.len,9.48,0.05)
  west.ledge(0x666461,west.len/2,base+5.55,west.len+0.36,0.23,0.78,0.33)
  for (const u of [5,10,15]) for (let j=0;j<3;j++)
    for (const dx of [-0.66,0.66]) windowPane(west,u+dx,base+3+j*3.68,1.15,1.95,1,0.11,0x393738)
  if (near) {
    west.ledge(0x903d36,10,base+3,4.22,0.17,1.65,1.65)
    for (const u of [8,12]) west.ledge(0x8c8983,u,base+1.45,0.09,3.1,0.09,2.38)
    west.ledge(0x564b43,10,base+1.47,4.09,2.91,0.1,0.87)
  }
  return recordProfile(lot,parts)
}

// Hyde at Bergen. Bays overhang the entry storey on both sides of
// the alley. Only the north house has the double bow and high stoop.
export function bergenHomes(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const north=lot.id==='0022756'
  const first=north?7:0, last=north?13:3
  const w=new Wall(b,...lot.p[first],...lot.p[last])
  const entry=north?6.58:2.32
  const y=b.at(w.x,w.z-entry)
  const rise=north?2.16:1.03
  const floor=y+rise, upper=floor+3.64, top=upper+3.47
  const paint=north?0x784a43:0x464952, trim=0xeee3ce
  const lower=lot.p.filter((_,i)=>i<=first || i>=last)
  shell(b,parts,lower,lot.base-5,upper,paint)
  shell(b,parts,lot.p,upper,top,paint,0x565457)
  stair(w,entry,y,1.5,rise,0x504945,parts,near)
  if (north) {
    arch(w,entry,floor,1,1.86,1,0.09,trim,0x261d1b)
    for (const dx of [-1.2,1.2]) w.ledge(trim,entry+dx,floor+1.76,0.14,3.52,0.24,0.12)
    w.face('flat',trim,4.08,y-0.12,1,1.94,0.08)
    windowPane(w,2.18,y+0.31,1.91,1.28,3,0.04,trim)
  } else {
    w.face('flat',0x201e20,1.43,floor,1.77,2.86,0.06)
    for (const u of [1.43,3.2]) w.ledge(trim,u,floor+1.4,0.1,2.86,0.13,0.12)
    if (near) ovalLight(b,w,0.66,floor,trim)
    windowPane(w,5.31,y+0.09,1.17,0.8,2,0.04,trim)
    windowPane(w,2.4,upper+0.68,1.45,1.94,1,0.05,trim)
  }
  const u=north?2.45:5.58
  windowPane(w,u,floor+0.48,2.51,2.27,3,0.07,trim)
  w.ledge(trim,w.len/2,floor,w.len,0.105,0.17,0.07)
  w.ledge(trim,u,floor+2.85,2.85,0.15,0.29,0.13)
  for (let i=first;i<last;i++) {
    const bayWall=new Wall(b,...lot.p[i],...lot.p[i+1])
    const span=bayWall.len
    if (north || i!==0)
      windowPane(bayWall,span/2,upper+0.58,span-0.11,2.12,span>1.8?2:1,0.06,trim)
    for (const h of [upper,top-0.25,top])
      bayWall.ledge(trim,span/2,h,span+0.1,0.13,0.32,0.1)
  }
  const flank=new Wall(b,...lot.p[north?4:8],...lot.p[north?5:9])
  for (let i=1;i<4;i++) for (const h of [floor,upper])
    windowPane(flank,flank.len*i/4,h+0.57,1.31,1.89,2,0.04,trim)
  return recordProfile(lot,parts)
}

function ovalLight(b: Batch, w: Wall, u: number, floor: number, trim: number) {
  const oval=(i:number)=>w.pt(u+0.39*Math.cos(i*Math.PI/8),floor+2.1+0.56*Math.sin(i*Math.PI/8),0.13)
  for (let i=0;i<16;i++) {
    b.triangle('flat',0x292835,w.pt(u,floor+2.1,0.13),oval(i),oval(i+1))
    b.rod(trim,oval(i),oval(i+1),0.085)
  }
}

// Matching oval lights flank paired entrances just south of Bergen.
export function bergenPair(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const blue=lot.id==='0076210'
  const start=blue?13:0
  const w=new Wall(b,...lot.p[start],...lot.p[start+4])
  const door=blue?2.13:4.65
  const grade=b.at(w.x,w.z-door)
  const floor=grade+1.14, top=floor+9.88
  const trim=0xeee5d5, paint=blue?0x8496ae:0xb5a983
  shell(b,parts,lot.p,lot.base-5,top,paint,0x55545a)
  for (let j=0;j<3;j++) {
    const y=floor+j*3.25
    for (let i=start;i<start+4;i++) {
      const face=new Wall(b,...lot.p[i],...lot.p[i+1])
      const entry=blue?i===start:i===start+3
      face.ledge(trim,face.len/2,y,face.len+0.09,0.14,0.23,0.08)
      if (entry && !j) {
        const u=blue?door:door-3.76
        face.face('flat',0x302828,u-0.69,y,1.38,2.8,0.11)
        face.face('flat',0x574437,u-0.44,y,0.88,2.34,0.13)
        face.face('flat',0x29333b,u-0.36,y+1.19,0.72,1.02,0.15)
        continue
      }
      const span=entry?1.32:face.len-0.16
      windowPane(face,face.len/2,y+0.55,span,1.97,span>1.65?2:1,0.06,trim)
      if (!j && span>1.65) windowPane(face,face.len/2,grade+0.1,1.08,0.72,2,0.05,trim)
    }
  }
  for (const dx of [-0.79,0.79]) w.ledge(trim,door+dx,floor+1.45,0.11,2.9,0.16,0.12)
  w.ledge(trim,door,floor+2.9,1.82,0.16,0.4,0.16)
  if (near) ovalLight(b,w,blue?0.62:w.len-0.44,floor,trim)
  stair(w,door,grade,1.4,1.14,0x57514d,parts,near)
  w.ledge(trim,w.len/2,top,w.len+0.06,0.19,1.25,0.39)
  return recordProfile(lot,parts)
}

// Northwest corner of Bay and Hyde. The corner storefront has a
// single upper floor, unlike the stepped apartment windows next door.
export function hydeBayShop(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const trim=0xf4eee4
  if (lot.id==='0073043') {
    const w=new Wall(b,...lot.p[4],...lot.p[5])
    const y=b.at(w.x,w.z-4)
    const top=y+9.48
    shell(b,parts,lot.p,lot.base-5,top,0x995b45,0x58514e)
    garage(w,3.65,y,2.95,0x372925,false)
    w.ledge(trim,7.02,y+2.53,2.28,0.11,0.52,0.23)
    w.face('flat',0x352b24,6.36,y-0.43,1.29,2.87,0.11)
    for (const h of [2.88,6.11]) {
      windowPane(w,2.08,y+h,2.55,2.27,3,0.06,0xc8bdae)
      windowPane(w,4.95,y+h+0.79,2.06,1.48,2,0.06,0xc8bdae)
      windowPane(w,7.13,y+h+0.79,1.78,1.48,2,0.06,0xc8bdae)
    }
  } else {
    const bay=new Wall(b,...lot.p[4],...lot.p[5])
    const hyde=new Wall(b,...lot.p[5],...lot.p[0])
    const y=b.at(-747,-1561)
    const top=y+8.35, pink=0xc8a9ac
    shell(b,parts,lot.p.filter((_,i)=>i!==6 && i!==7),lot.base-4,top,pink,0x646063)
    for (const w of [bay,hyde]) {
      if (near) for (let h=y-0.6;h<top-0.32;h+=0.23)
        w.face('flat',0x977f82,0,h,w.len,0.033,0.02)
      w.ledge(trim,w.len/2,top,w.len+0.43,0.21,0.62,0.2)
      w.ledge(trim,w.len/2,top-0.52,w.len,0.11,0.37,0.13)
      w.ledge(trim,w.len/2,y+3.66,w.len,0.14,0.28,0.1)
      if (near) for (let u=0.35;u<w.len;u+=0.81)
        w.ledge(trim,u,top-0.26,0.12,0.48,0.41,0.15)
    }
    for (const u of [2.14,6.03,8.62]) {
      windowPane(bay,u,y+4.89,1.12,2.36,1,0.06,trim)
      bay.ledge(trim,u,y+7.32,1.43,0.15,0.33,0.14)
    }
    for (const u of [2.6,6.46,9.7]) {
      bay.ledge(trim,u,y+2,2.51,2.41,0.15,0.11)
      bay.face('flat',0x788888,u-1.12,y+0.93,2.24,2.12,0.22)
    }
    bay.face('flat',0x394448,11.16,y,1.52,3.35,0.06)
    windowPane(hyde,2.27,y+0.87,3.27,2.62,3,0.05,trim)
    hyde.face('flat',0x433c36,6.52,y-0.48,1.33,3.42,0.07)
    windowPane(hyde,6.09,y+4.94,1.15,2.31,1,0.06,trim)
    const windows=bow(hyde,parts,2.45,3.94,y+3.72,top,pink)
    for (const w of windows) {
      windowPane(w,w.len/2,y+4.68,w.len-0.04,2.36,w.len>1.5?2:1,0.06,trim)
      for (const h of [3.79,4.56,7.18,8.32]) w.ledge(trim,w.len/2,y+h,w.len+0.11,0.12,0.28,0.08)
    }
  }
  return recordProfile(lot,parts)
}

// Bay west of Hyde. The two paired bays are already in the survey rings.
export function bayPastels(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const blue=lot.id==='0024478'
  const green=lot.id==='0075083'
  const trim=0xf5efe3
  const paint=blue?0x6383a0:green?0xcadca0:0xe4e5df
  const start=blue?2:green?4:6
  const front=new Wall(b,...lot.p[start],...lot.p[blue?3:start+6])
  const y=b.at(front.x,front.z)
  const top=y+(blue?9.18:9.88)
  if (!blue) {
    const lower=lot.p.filter((_,i)=>i<=start||i>=start+6)
    shell(b,parts,lower,lot.base-5,y+2.82,paint)
  }
  shell(b,parts,lot.p,blue?lot.base-5:y+2.82,top,paint,0x696564)
  garage(front,blue?4.53:5.21,y,blue?4.28:2.86,blue?0xd9cdbb:paint,false)
  front.face('flat',0x403c37,0.39,y-0.31,2.02,2.72,0.09)
  if (blue) {
    front.ledge(trim,3.45,top,7,0.19,0.55,0.25)
    for (const h of [3.14,6.39]) {
      windowPane(front,1.65,y+h,2,2.18,2,0.07,trim)
      windowPane(front,5.06,y+h+0.61,2.89,1.57,3,0.07,trim)
      front.ledge(0x383f47,1.65,y+h,3.16,0.1,1,0.5)
      if (near) railing(front,1.65,y+h,3.16,0.98)
    }
  } else {
    for (let i=start;i<start+6;i++) {
      const w=new Wall(b,...lot.p[i],...lot.p[i+1])
      const middle=(i-start)%3===1
      for (const h of [3.35,6.62])
        windowPane(w,w.len/2,y+h,w.len-0.21,2.09,middle?2:1,0.05,0x84847c)
      for (const h of [2.82,9.46,9.83])
        w.ledge(trim,w.len/2,y+h,w.len+0.09,0.14,0.26,0.09)
      if (middle && near) {
        w.ledge(0xa69c89,w.len/2,y+6,0.49,0.63,0.09,0.05)
        w.ledge(trim,w.len/2,y+6,0.34,0.51,0.09,0.08)
      }
    }
    if (near) railing(front,1.41,y,1.98,0.16)
  }
  return recordProfile(lot,parts)
}

// Paired garages and recessed balcony stack beside the raised blue cottage.
export function bayLoggia(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const cottage=lot.id==='0027892'
  const index=cottage?12:6
  const w=new Wall(b,...lot.p[index],...lot.p[index+1])
  const y=b.at(w.x,w.z)
  const trim=0xf5e9d7
  if (cottage) {
    const blue=0x526781
    shell(b,parts,lot.p,lot.base-5,y+8.46,blue,0x49484a)
    if (near) for (let i=0;i<41;i++)
      w.ledge(0x455871,w.len/2,y+i*0.2,w.len,0.023,0.024,0.01)
    garage(w,4.98,y-0.49,3.6,blue,false)
    stair(w,1.59,y,2.04,2,blue,parts,near)
    w.face('flat',0x632829,0.89,y+2,1.4,2.37,0.1)
    for (const u of [1.36,3.59,5.82,4.98]) {
      const low=u===4.98
      const h=y+(low?2.76:5.67)
      const width=low?1.92:1.08
      windowPane(w,u,h,width,1.86,low?2:1,0.08,trim)
      w.ledge(trim,u,h+1.98,width+0.4,0.19,0.28,0.12)
    }
    w.ledge(trim,1.59,y+4.52,2.43,0.22,0.68,0.31)
    w.ledge(trim,w.len/2,y+8.28,w.len+0.14,0.24,0.58,0.26)
  } else {
    const red=0x884839
    shell(b,parts,lot.p,lot.base-5,y+9.75,0xd4c5af,0x615651)
    w.face('flat',red,0,y-0.47,w.len,3.84,0.013)
    arch(w,5,y-0.23,1.23,2.51,0.56,0.09,red,0x321f1b)
    w.face("flat",0x69473b,3.91,y-0.21,2.18,1.29,0.14)
    railing(w,5,y+1.04,2.16,0.16,0x63514a)
    for (const u of [1.91,8.1]) {
      garage(w,u,y,3.13,0xd9cabe,true)
      arch(w,u,y+2.37,1.55,0.03,0.49,0.12,red,0x402f26)
      for (const side of bow(w,parts,u,2.78,y+3.37,y+9.86,0x968275)) {
        for (const h of [3.98,7.02])
          windowPane(side,side.len/2,y+h,side.len-0.1,1.65,side.len>1?2:1,0.04,trim)
        side.ledge(trim,side.len/2,y+9.8,side.len+0.15,0.18,0.3,0.1)
      }
    }
    for (const h of [3.42,6.51]) {
      windowPane(w,5,y+h,1.77,2.36,2,0.08,trim)
      w.ledge(0x71685e,5,y+h,3.52,0.11,0.95,0.46)
      railing(w,5,y+h,3.46,0.9)
    }
    if (near) for (const u of [4.48,4.94])
      b.rod(0x484744,w.pt(u,y+6.5,0.99),w.pt(u+1.12,y+3.44,0.99),0.04)
  }
  return recordProfile(lot,parts)
}

// Bay Street, immediately west of the recessed parking decks.
export function bayTeal(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const p=lot.p.filter((_,i)=>i!==12 && i!==13)
  const w=new Wall(b,...p[11],...p[12])
  const y=b.at(w.x,w.z)
  const teal=0x477273, trim=0xeeeae0
  shell(b,parts,p,lot.base-5,y+9.62,teal,0x535354)
  if (near) for (let i=0;i<60;i++)
    w.ledge(0x385e60,w.len/2,y+i*0.155,w.len,0.016,0.02,0.01)
  garage(w,6.53,y-0.16,2.21,teal,false)
  w.face('flat',trim,3.31,y-0.38,1.96,2.73,0.06)
  w.face('flat',0x251f23,3.45,y-0.39,1.68,2.58,0.09)
  windowPane(w,1.64,y+0.88,2.07,1.67,2,0.07,trim)
  windowPane(w,6.52,y+2.12,1.57,0.72,2,0.07,trim)
  for (const h of [3.42,6.48])
    windowPane(w,4.24,y+h,1.11,1.62,1,0.07,trim)
  for (const u of [1.64,6.52]) {
    for (const side of bow(w,parts,u,2.32,y+3.01,y+9.17,teal)) {
      for (const h of [3.12,6.18]) {
        windowPane(side,side.len/2,y+h+0.83,side.len-0.17,1.87,1,0.06,trim)
        side.ledge(trim,side.len/2,y+h,side.len+0.08,0.14,0.22,0.07)
        if (near && side.len>1) for (const x of [0.34,0.99]) {
          side.ledge(trim,x,y+h+0.43,0.52,0.43,0.065,0.05)
          side.ledge(teal,x,y+h+0.43,0.43,0.34,0.065,0.08)
        }
      }
      side.ledge(trim,side.len/2,y+9.1,side.len+0.12,0.19,0.27,0.1)
    }
  }
  w.ledge(trim,w.len/2,y+9.59,w.len+0.15,0.17,0.75,0.34)
  for (let i=0;i<10;i++) w.ledge(trim,0.36+i*0.81,y+9.38,0.11,0.32,0.53,0.23)
  return recordProfile(lot,parts)
}

// Bay Street east of Larkin. Both entries sit above the sidewalk.
export function bayStoops(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const yellow=lot.id==='0048932'
  const i=yellow?6:0
  const w=new Wall(b,...lot.p[i],...lot.p[i+1])
  const y=b.at(w.x,w.z)
  const paint=yellow?0xd7d4c8:0xc3afa1
  const trim=0xf4eee4
  const top=y+(yellow?9.13:8.72)
  shell(b,parts,lot.p,lot.base-5,top,paint,0x595656)
  if (near) for (let k=0;k<39;k++)
    w.ledge(yellow?0xbcb9ab:0xab9488,w.len/2,y+0.6+k*0.19,w.len,0.018,0.022,0.01)
  const entry=yellow?1.54:1.33
  const rise=yellow?1.96:1.57
  stair(w,entry,y,2.13,rise,0x797777,parts,near)
  w.face('flat',0x382f2a,entry-1,y+rise,2,2.54,0.06)
  w.face('flat',yellow?0xeeb915:0x41352f,entry-0.9,y+rise,1.8,2.18,0.1)
  for (const side of [-1,1]) {
    w.ledge(trim,entry+side*1.04,y+rise+1.28,0.17,2.56,0.29,0.16)
    b.rod(trim,w.pt(entry+side*1.04,y+rise+0.89),w.pt(entry+side*1.04,y+1.03,Math.round(rise/0.18)*0.26),0.13)
  }
  w.ledge(trim,entry,y+rise+2.64,2.79,0.2,0.96,0.46)
  for (const u of (yellow?[1.46,3.32,4.96]:[1.28,4.21,5.44])) {
    for (const h of u<2?[5.23]:[2.01,5.23]) {
      windowPane(w,u,y+h,1.1,2.09,1,0.06,trim)
      w.ledge(trim,u,y+h+2.19,1.41,0.14,0.26,0.1)
    }
  }
  for (const h of [top-0.72,top-0.44,top])
    w.ledge(trim,w.len/2,h,w.len+0.19,0.13,0.65,0.28)
  for (let j=0;j<9;j++) w.ledge(trim,(j+0.5)*w.len/9,top-0.23,0.11,0.42,0.58,0.25)
  if (!yellow) {
    w.ledge(trim,w.len/2,top+0.24,3.18,0.51,0.23,0.14)
    w.ledge(0x524842,4.8,y+0.38,4.15,1.04,0.22,4.38)
    for (const u of [3.37,4.88,6.13]) shrub(w,u,3.49,1.82)
    for (let j=0;j<9;j++) b.solid("crown",j%2?0x715134:0x795a40,
      ...w.pt(5.48+Math.sin(j*2.4)*1.04,y+2.38+0.49*Math.sin(j),3.14+0.52*Math.cos(j*2.4)),1.54,1.39,1.52)
  } else {
    w.face("flat",0x484540,2.89,y-0.25,3.18,1.96,0.06)
    for (let j=0;j<4;j++) w.ledge(trim,4.48,y+0.04+j*0.55,3.22,0.06,0.05,0.11)
    for (let j=0;j<4;j++) w.ledge(trim,2.89+j*1.06,y+0.83,0.06,1.73,0.05,0.11)
    w.ledge(0x875e19,entry,y+rise+1.09,0.03,2.18,0.03,0.13)
  }
  return recordProfile(lot,parts)
}

// The wide balcony bay begins above the garage, leaving a straight curb-level face.
export function bayBalcony(b: Batch, lot: Building) {
  const parts: Part[]=[]
  const p=lot.p.filter((_,i)=>i!==3 && i!==4)
  const w=new Wall(b,...p[2],...p[3])
  const y=b.at(w.x,w.z)
  const sand=0xc7a994, trim=0xead8c3
  shell(b,parts,p,lot.base-5,y+10.46,sand,0x665d58)
  w.face('flat',0x796253,0.17,y-0.34,1.13,2.62,0.07)
  garage(w,3.62,y,3.98,0x856e60,false)
  for (let j=0;j<5;j++) w.ledge(trim,3.62,y+0.04+j*0.56,4,0.04,0.04,0.13)
  for (let j=0;j<5;j++) w.ledge(trim,1.64+j*0.99,y+1.15,0.04,2.36,0.04,0.13)
  arch(w,6.88,y-0.28,0.78,2.73,0.41,0.09,sand,0x2d2221)
  for (const u of [6.02,7.71]) shrub(w,u,0.43,0.87)
  for (const u of [0.86,6.98]) w.ledge(trim,u,y+8.92,0.09,3,0.09,0.04)
  for (const side of bow(w,parts,3.92,4.34,y+3.14,y+10.61,sand)) {
    for (const h of [3.28,6.64]) {
      windowPane(side,side.len/2,y+h,side.len-0.21,2.76,side.len>2?2:1,0.06,trim)
      side.ledge(0x69524a,side.len/2,y+h,side.len+0.19,0.13,0.46,0.18)
      railing(side,side.len/2,y+h,side.len+0.15,0.39,0x352e2e)
    }
    side.ledge(trim,side.len/2,y+10.58,side.len+0.1,0.1,0.15,0.06)
  }
  return recordProfile(lot,parts)
}

// Bay and Larkin. Three projections over the recessed garage and gates.
export function bayLarkinHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const w=new Wall(b,...lot.p[10],...lot.p[15])
  const y=b.at(w.x,w.z)
  const base=[...lot.p.slice(0,7),[-872.52,-1561.22] as [number,number],[-855.03,-1561.19] as [number,number]]
  const rose=0xbb897b, plaster=0xd6b4a6, trim=0xf5ece0
  shell(b,parts,base,lot.base-5,y+3.16,rose)
  shell(b,parts,lot.p,y+3.16,y+10.15,plaster,0x615452)
  const ground=new Wall(b,...base[7],...base[8])
  garage(ground,2.7,y,3.58,plaster,false)
  for (const u of [6.22,9.72]) {
    ground.face('flat',0x292327,u-1,y-0.3,2,2.93,0.08)
    if (near) for (let j=0;j<10;j++)
      ground.ledge(0x473d39,u-0.89+j*0.2,y+1.28,0.036,2.51,0.04,0.14)
  }
  windowPane(ground,14.53,y+0.91,1.87,1.58,1,0.09,trim)
  for (const u of [4.83,8.19,11.49]) shrub(ground,u,1.96,1.73)
  for (const i of [7,8,12,14,16]) {
    const side=new Wall(b,...lot.p[i],...lot.p[i+1])
    for (const h of [3.83,6.98]) {
      const strip=i===14
      windowPane(side,side.len/2,y+h+(strip?0.41:0),side.len-(strip?1.46:0.36),strip?1.01:2.09,strip?4:3,0.08,trim)
    }
    if (i!==14) side.ledge(rose,side.len/2,y+9.44,side.len+0.17,0.17,0.45,0.21)
  }
  return recordProfile(lot,parts)
}

// Northwest corner. Larkin garage thresholds step downhill toward the bay.
export function bayLarkinBrick(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const front=new Wall(b,...lot.p[0],...lot.p[6])
  const side=new Wall(b,...lot.p[6],...lot.p[17])
  const y=b.at(front.x,front.z)
  const brick=0x994d38, trim=0xece5d8, tan=0xc9ac91
  const top=y+13.45
  const outline=lot.p.map(([x,z],i): [number,number] => [
    i>=6 && i<=11 ? -892.76 : x,
    i<=6 ? -1558.06 : z,
  ])
  shell(b,parts,outline,lot.base-5,top,0xc07b58,0x60544b)
  for (let i=0;i<lot.p.length;i++) {
    const w=new Wall(b,...outline[i],...outline[(i+1)%outline.length])
    w.face('flat',brick,0,lot.base-5,w.len,y+3.32-lot.base+5,0.018)
    if (i<10 || i===11) continue
    for (let j=0;j<Math.floor(w.len/2.33);j++)
      for (const h of [3.83,7.05,10.27])
        windowPane(w,1.18+j*2.33,y+h,1.17,1.88,1,0.07,trim)
  }
  for (const u of [2.31,10.93]) {
    for (const w of bow(new Wall(b,...outline[0],...outline[6]),parts,u,4.37,y+3.22,top,tan,4)) {
      for (const h of [3.59,6.81,10.03])
        windowPane(w,w.len/2,y+h,w.len-0.15,2.23,1,0.06,trim)
      w.ledge(trim,w.len/2,y+3.29,w.len+0.09,0.14,0.24,0.1)
    }
  }
  const recess=new Wall(b,...outline[3],...outline[4])
  arch(recess,1.95,y-0.29,1.11,2.61,0.46,0.1,brick,0x2c211e)
  garage(new Wall(b,...outline[1],...outline[2]),1.39,y,2.52,0xb39980,false)
  for (const h of [3.41,6.63,9.85]) {
    windowPane(recess,1.94,y+h,0.91,2.25,1,0.07,trim)
    recess.ledge(0x635756,1.92,y+h,3.78,0.09,1.02,0.48)
    railing(recess,1.92,y+h,3.74,0.97)
    if (near && h<9) for (const u of [0.51,1.13])
      b.rod(0x544b48,recess.pt(u,y+h,1),recess.pt(u+1.94,y+h+3.22,1),0.05)
  }
  for (const i of [6,8]) {
    const w=new Wall(b,...outline[i],...outline[i+1])
    for (const h of [3.59,6.81,10.03]) windowPane(w,w.len/2,y+h,3.66,2.21,3,0.07,trim)
  }
  for (const u of [2.32,5.34,8.36,11.38,14.4]) {
    const [,,z]=side.pt(u,y)
    const x=-892.76

    garage(new Wall(b,x,z+1.5,x,z-1.5),1.5,b.at(x,z),2.62,0xb59781,false)
  }
  return recordProfile(lot,parts)
}

// Bay west of Larkin. Brick fronts with three floors of cream bays.
export function bayCreamBays(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const wide=lot.id==='0012183'
  const six=lot.id==='0007667'
  const gate=lot.id==='0022335'
  // The survey follows the upper bays. Keep the garage wall straight below.
  const outline=six?lot.p.filter((_,j)=>j<=20 || j>=28):lot.p
  const i=six?20:gate?7:wide?15:14
  const w=new Wall(b,...outline[i],...outline[i+1])
  const y=b.at(w.x,w.z)
  const brick=wide?0xa35d41:0xaa674d
  const cream=gate?0xd8b7a8:six?0xe6dfc8:wide?0xe6d7c0:0xdbc3ab
  const trim=0xf6ecde
  const top=y+13.52
  shell(b,parts,outline,lot.base-5,top,brick,0x64564d)
  if (six) {
    for (let j=0;j<6;j++) garage(w,(j+0.5)*w.len/6,y,2.43,0xd4c8b7,false)
  } else if (gate || lot.id==='0025238') {
    const entry=gate?6.17:2.08
    garage(w,gate?2.33:6.19,y,2.99,0x827970,false)
    arch(w,entry,y-0.26,1.22,2.49,0.46,0.08,brick,0x302e2d)
    if (near) for (let j=-5;j<=5;j++)
      w.ledge(0x66615e,entry+j*0.2,y+1.14,0.032,2.48,0.04,0.14)
  } else {
    w.face('flat',0x261e1c,0.23,y-0.38,2.41,3.04,0.06)
    garage(w,5.44,y,4.79,trim,true)
    garage(w,9.95,y,2.78,trim,true)
    w.face('flat',trim,11.77,y-0.23,0.93,2.89,0.07)
  }
  for (const u of (six?[1.76,5.53,11.36,14.49]:wide?[1.57,5.86,10.72]:[1.79,6.46])) {
    for (const side of bow(w,parts,u,six?3.01:wide?2.89:3.18,y+3.12,top,cream)) {
      const mid=side.len>1.4
      for (const h of [3.36,6.68,10]) {
        windowPane(side,side.len/2,y+h,side.len-0.19,2.19,mid&&!wide?2:1,0.06,trim)
        if (near && wide) for (let k=1;k<5;k++)
          side.ledge(trim,k*side.len/5,y+h+1.99,0.03,0.34,0.04,0.13)
        if (mid && h<10) side.ledge(0x966c53,side.len/2,y+h+2.76,0.48,0.15,0.05,0.05)
      }
      for (const h of [3.13,13.22,13.51])
        side.ledge(trim,side.len/2,y+h,side.len+0.09,0.13,0.25,0.11)
    }
  }
  const u=six?8.71:wide?8.29:4.1
  for (let j=0;j<3;j++) {
    const h=y+3.25+j*3.32
    if (six) windowPane(w,u,y+h,1.3,2.35,2,0.06,trim)
    w.ledge(0x968474,u,h,2.63,0.09,1.31,0.73)
    railing(w,u,h,2.62,1.34,trim)
    if (!near || j===2) continue
    for (const dx of [-0.34,0.34])
      b.rod(trim,w.pt(u-0.73+dx,h,1.39),w.pt(u+0.73+dx,h+3.32,1.39),0.055)
    for (let k=1;k<12;k++)
      w.ledge(trim,u-0.73+1.46*k/12,h+3.32*k/12,0.69,0.034,0.09,1.39)
  }
  return recordProfile(lot,parts)
}

// The concrete court remains open to Bay across the surveyed curb line.
export function northViewPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-945.25,-1539.06)
  g.rotate(0.0092)
  g.fillStyle='#a69e90'
  g.fillRect(-3,0,6,34.6)
  g.fillStyle='#c8beac'
  for (let j=0;j<10;j++) for (let i=0;i<2;i++)
    g.fillRect(i*3-2.96,j*3.46,2.93,3.39)
  g.fillStyle='#aa4a39'
  for (const x of [-3.09,2.94]) g.fillRect(x,0,0.16,4.2)
  g.fillStyle='#e9bd45'
  for (const x of [-4.28,3.29]) g.fillRect(x,0.12,1,0.62)
  g.restore()
}

export function northViewCourt(b: Batch, owned: Material[]) {
  const sign=new Wall(b,-941.79,-1538.28,-940.79,-1538.28)
  stopPost(b,owned,sign)
  const y=b.at(sign.x,sign.z)
  const warning=artwork(b,'northViewWarning',128,128,g=>{
    g.translate(64,64)
    g.rotate(Math.PI/4)
    g.fillStyle='#e9ad29'
    g.fillRect(-43,-43,86,86)
    g.strokeStyle='#302922'
    g.lineWidth=3
    g.strokeRect(-39,-39,78,78)
  })
  const limit=artwork(b,'northViewSpeed',96,128,g=>{
    g.fillStyle='#f4f2e9'
    g.fillRect(0,0,96,128)
    g.fillStyle='#222'
    g.textAlign='center'
    g.font='bold 21px sans-serif'
    g.fillText('SPEED',48,24)
    g.fillText('LIMIT',48,47)
    g.font='bold 68px sans-serif'
    g.fillText('25',48,112)
  })
  owned.push(b.materials[warning],b.materials[limit])
  new Wall(b,sign.x,sign.z,sign.x-1,sign.z).face(warning,0xffffff,-0.52,y+2.02,1.04,1.04,0.07)
  new Wall(b,-940.84,-1538.8,-941.84,-1538.8).face(limit,0xffffff,-0.29,y+2.85,0.58,0.77,0.12)
  b.post(0x504e46,-940.84,b.at(-940.84,-1538.8),-1538.8,7.35,0.16)
  const west=new Wall(b,-949.75,-1533,-948.75,-1533)
  palm(west,0,0,5.79,0.81)
  for (const d of [-2,0,2,4]) shrub(west,-0.84,d,1.32)
  urbanTrees(b,[[-941.24,-1532.68],[-949.96,-1525.36],[-940.67,-1518.27]],0.73)
}

// South side of Bay on either side of North View Court.
export function northViewHomes(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const blue=lot.id==='0054594'
  const paint=blue?0x79829c:0xb34f40
  const trim=blue?0xefe6d7:0xd7b18e
  const w=blue?new Wall(b,-922.58,-1536.44,-939.65,-1536.38)
    :new Wall(b,-956.37,-1535.64,-973.82,-1537.76)
  const y=b.at(w.x,w.z)
  const top=y+(blue?6.55:6.86)
  const p=blue?lot.p.slice(6):lot.p.slice(4,13)
  const outline=blue?[[-922.58,-1536.44] as [number,number],...p]:p
  shell(b,parts,outline,lot.base-5,top,paint)
  hip(w,w.len,7.87,top,0.82,0x995340,true)
  if (near) for (let u=0;u<w.len;u+=0.19)
    b.rod(0xb46a4f,w.pt(u,top,-0.01),w.pt(u,top-0.04,0.29),0.13)
  if (blue) {
    for (const [u,width] of [[2.04,3.2],[8.85,4.42]]) {
      for (const side of bow(w,parts,u,width,y+2.66,top,paint))
        windowPane(side,side.len/2,y+3.49,side.len-0.15,1.89,side.len>1.6?3:1,0.06,trim)
    }
    garage(w,8.85,y,3.86,0x696473,false)
    for (let j=0;j<5;j++) w.ledge(trim,8.85,y+j*0.55,3.94,0.048,0.05,0.14)
    for (let j=0;j<4;j++) w.ledge(trim,6.92+j*1.28,y+1.12,0.054,2.25,0.05,0.14)
    for (const u of [2.12,5.35]) windowPane(w,u,y+0.91,1.11,1.4,1,0.06,trim)
    windowPane(w,5.39,y+4.02,1.57,1.39,2,0.06,trim)
    arch(w,11.99,y+2.92,0.79,1.79,0.43,0.08,paint,0x352627)
    w.ledge(paint,12.54,y+1.23,3.12,3.36,1.1,0.54)
    for (let j=0;j<5;j++) w.ledge(trim,11.28+j*0.32,y+3.18,0.12,0.59,0.16,1.03)
    w.ledge(trim,12.54,y+3.51,3.18,0.09,0.23,1.03)
    for (let j=0;j<15;j++) {
      const h=2.91*(1-j/15)
      w.ledge(paint,14.17+j*0.22,y+h/2-0.19,0.23,h+0.38,1.1,0.57)
    }
    b.rod(trim,w.pt(14.07,y+3.48,1.03),w.pt(17.31,y+0.78,1.03),0.09)
    w.ledge(paint,14.78,y+3.52,0.78,7.74,0.49,0.18)
    for (const u of [13.73,16.17]) windowPane(w,u,y+4.06,1.02,1.21,2,0.07,trim)
    for (const u of [1,2.3,3.6,4.9,6,12.96,14.39]) shrub(w,u,0.62,0.94)
  } else {
    garage(w,11.45,y,3.07,0x89382e,false)
    for (const u of [2.41,4.63,10.9,13.03,15.31])
      windowPane(w,u,y+4.01,1.26,1.76,2,0.06,trim)
    for (const u of [2.4,15.22]) windowPane(w,u,y+0.71,1.71,1.55,2,0.07,trim)
    w.face('flat',0x61352c,7.06,y+2.74,1.61,2.58,0.06)
    for (let j=0;j<16;j++) {
      const h=2.8*(j+1)/16
      w.ledge(paint,3.69+j*0.26,y+h/2-0.18,0.27,h+0.36,1.25,0.66)
    }
    b.rod(0x392721,w.pt(3.55,y+1,1.27),w.pt(7.72,y+3.64,1.27),0.05)
  }
  return recordProfile(lot,parts)
}

// Southeast corner of Bay and Polk. Stairwell openings sit half a floor
// below the windows on either side of the central Bay Street entrance.
export function bayPolkHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const bay=new Wall(b,...lot.p[4],...lot.p[5])
  const polk=new Wall(b,...lot.p[5],...lot.p[6])
  const y=b.at(polk.x,polk.z)
  const top=y+12.97
  const brick=0x9e5539, sand=0xc8ab8e, trim=0xeadccc
  shell(b,parts,lot.p,lot.base-5,top,brick,0x544841)
  for (const w of [bay,polk]) {
    const mid=w.len/2
    w.ledge(sand,mid,top,w.len+0.32,0.21,0.44,0.19)
    w.ledge(0x80412d,mid,y+2.92,w.len,0.18,0.15,0.07)
    for (const u of (w===bay?[2,6.5,w.len-6.5,w.len-2]:[2.08,w.len-2.08])) {
      for (const side of bow(w,parts,u,3.52,y+3,top,sand)) {
        for (const h of [3.82,6.97,10.12]) {
          windowPane(side,side.len/2,y+h,side.len-0.21,2.16,side.len>1.5?2:1,0.06,trim)
          if (near) side.ledge(0xac8c71,side.len/2,y+h-0.42,side.len-0.17,0.48,0.07,0.04)
        }
        side.ledge(trim,side.len/2,top,side.len+0.14,0.21,0.42,0.18)
      }
    }
    for (const dx of [-2.43,0,2.43]) {
      for (const h of [3.83,6.98,10.13])
        windowPane(w,mid+dx,y+h-(dx===0?0.76:0),1.06,1.89,2,0.07,trim)
    }
    if (w===bay) {
      w.face('flat',0x30231e,mid-0.59,y-0.44,1.18,2.98,0.08)
      for (const sign of [-1,1]) for (let j=0;j<3;j++)
        garage(w,mid+sign*(2.85+3.23*j),y,2.94,0xb59176,false)
    } else {
      w.face('flat',0x44332b,0.48,y+0.82,1.09,1.13,0.09)
      for (let j=0;j<4;j++) {
        const u=3.69+j*3.3
        const [x,,z]=w.pt(u,y)
        garage(w,u,b.at(x,z),2.83,0xb59176,false)
      }
    }
  }
  return recordProfile(lot,parts)
}

// Bay and Polk northeast. Straighten the footprint below the upper bays so
// the garage, arched entrance and downhill basement follow the street wall.
export function bayPolkArch(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const p=lot.p.filter((_,i)=>i<=7 || i===15 || i===18)
  const bay=new Wall(b,...p[8],...p[9])
  const polk=new Wall(b,...p[7],...p[8])
  const y=b.at(bay.x,bay.z)
  const paint=0xdab49a, trim=0xf4e1c7, stone=0xb08b71
  const top=y+23.61
  shell(b,parts,p,lot.base-7,top,paint,0x655b55)
  for (const w of [bay,polk]) {
    const front=w===bay
    w.ledge(trim,w.len/2,top,w.len+0.22,0.27,0.55,0.21)
    w.face('flat',trim,0,lot.base-7,w.len,y+7.83-lot.base,0.035)
    if (!front) w.ledge(stone,w.len/2,y+0.85,w.len,0.11,0.15,0.07)
    const bays=front?[2.34,15.42]:[2.63,10.56,19.24,27.93]
    for (const u of bays) {
      const faces=bow(w,parts,u,3.61,y+4.18,top,paint)
      for (const side of faces) {
        for (let j=0;j<6;j++) {
          const h=y+4.75+j*3.14
          windowPane(side,side.len/2,h,Math.min(1.18,side.len-0.13),2.12,near?2:1,0.05,trim)
          side.ledge(stone,side.len/2,h-0.04,side.len+0.08,0.14,0.26,0.12)
        }
      }
    }
    for (const u of (front?[5.65,6.84,9.09,10.28,12.46,13.54]:[5.62,7.43,13.11,14.42,16.25,21.99,23.4,25.18])) {
      for (let j=0;j<6;j++) {
        const h=y+4.75+j*3.14
        windowPane(w,u,h,1.07,2.12,near?2:1,0.06,trim)
        w.ledge(stone,u,h-0.05,1.26,0.12,0.24,0.11)
      }
    }
    const ladder=front?13.22:16.44
    for (let j=0;j<6;j++) {
      const h=y+4.32+j*3.14
      w.ledge(stone,ladder,h,3.11,0.11,1.19,0.64)
      railing(w,ladder,h,3.08,1.19,stone)
      if (near && j<5) {
        for (const dx of [-0.36,0.36])
          b.rod(stone,w.pt(ladder+dx-0.78,h,1.24),w.pt(ladder+dx+0.78,h+3.14,1.24),0.058)
        for (let k=1;k<11;k++) w.ledge(stone,ladder-0.78+k*0.156,h+k*0.314,0.73,0.04,0.09,1.24)
      }
    }
  }
  garage(bay,2.32,y,3.19,0xb6997c,false)
  arch(bay,9.72,y-0.24,1.53,3.36,1.65,0.14,trim,0x402b26)
  arch(bay,9.72,y+3.03,1.33,0.24,1.23,0.29,stone,0x9b2431)
  bay.ledge(0x971f2a,9.72,y+3.09,2.73,0.32,1.16,0.64)
  for (const [w,u] of [[bay,6.21],[bay,15.5],[polk,2.63],[polk,10.56],[polk,19.24],[polk,27.93]] as const)
    windowPane(w,u,y+1.19,1.14,2.13,2,0.12,stone)
  return recordProfile(lot,parts)
}

// Bay-facing classroom wing only. Keep the other school elevations and
// courtyard on the existing footprint and roof model.
export function galileoBayWall(w: Wall, base: number, top: number, near: boolean) {
  const y=w.b.at(w.x,w.z)
  const peach=0xca9883, plaster=0xeee0c9, trim=0xe2c7a8
  const band=y+4.46
  w.face('flat',peach,0,base,w.len,band-base)
  w.face('flat',plaster,0,band,w.len,top-band)
  w.ledge(trim,w.len/2,band,w.len,0.21,0.31,0.12)
  w.ledge(trim,w.len/2,top-0.16,w.len,0.29,0.4,0.16)
  const step=(top-band-0.41)/3
  for (let j=0;j<4;j++) {
    const h=j===0?y+0.99:band+(j-1)*step+0.59
    const height=j===0?2.51:step-1.12
    for (let k=0;k<13;k++) {
      const center=1.86+k*3.33
      const single=k===0 || k===12
      for (const dx of single?[0]:[-0.68,0.68]) {
        const u=center+dx
        windowPane(w,u,h,1.12,height,near?2:1,0.04,0x302f31)
        if (near) w.ledge(0x302f31,u,h+height*0.34,1.1,0.058,0.04,0.12)
      }
    }
  }
  for (const u of [1.86,w.len-2.06]) {
    for (const dx of [-1.23,1.23])
      w.ledge(trim,u+dx,(top+band)/2,0.24,top-band,0.27,0.12)
    w.ledge(peach,u,band-0.37,3.03,0.89,0.36,0.16)
    w.ledge(trim,u,band+step-0.24,3.14,0.22,0.47,0.2)
  }
  if (near) for (const u of [5.8,12.48,29.13,35.79]) shrub(w,u,0.76,1.37)
}

export function galileoGate(w: Wall, i: number, base: number, top: number, near: boolean) {
  const y=w.b.at(-1086,-1535)
  const trim=0xe4c9ac, peach=0xc59580
  w.face('flat',peach,0,base,w.len,y+4.54-base)
  w.face('flat',0xe9d8be,0,y+4.54,w.len,top-y-4.54)
  w.ledge(trim,w.len/2,y+4.54,w.len,0.2,0.32,0.13)
  if (i===0) {
    arch(w,1.82,y-0.24,1.09,3.65,0.36,0.08,peach,0x302728)
    if (near) for (let j=0;j<11;j++) w.ledge(0x504642,0.85+j*0.19,y+1.71,0.04,3.42,0.05,0.15)
  }
  if (i===2) {
    w.face('flat',0x382e2b,0,y-0.31,w.len,4.1,0.06)
    w.ledge(0x776456,w.len/2,y+4,w.len,0.18,3.3,1.63)
  }
  for (let j=0;j<3;j++) {
    const h=y+4.75+j*(top-y-4.72)/3
    const count=i===2?3:1
    for (let k=0;k<count;k++) {
      const u=w.len*(k+0.5)/count
      arch(w,u,h,1.16,1.69,1.14,0.08,trim,0x524841)
      railing(w,u,h,2.32,0.18,0x453d38)
    }
  }
}

// Athletic field across Bay. The east wing sits behind the perimeter wall
// and below street sightlines. Keep the gate closed as photographed.
export function galileoField(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[]=[]
  const p=lot.p
  const sand=0xd6ac88, cap=0xe2c39e, shadow=0x9f795e
  const grade=b.at(-1094,-1558)
  const annex=[p[0],p[1],p[2],[-1105.24,-1585.29] as [number,number]]
  const main=[annex[3],...p.slice(3,6),p[10],p[11],p[0]]
  shell(b,parts,annex,lot.base-4,grade+1.35,sand,0x805444)
  const bone=0xf0e4d2, frame=0x59514a
  const hall=new Wall(b,...p[10],...p[11])
  const floor=b.at(hall.x,hall.z)
  shell(b,parts,main,lot.base-4,floor+7.28,bone,0x704737)
  hall.ledge(cap,hall.len/2,floor+7.06,hall.len,0.28,0.57,0.15)
  hall.face('flat',sand,0,lot.base-4,hall.len,floor+6.37-lot.base,0.04)
  arch(hall,2.14,floor-0.24,1.77,5.33,0.62,0.13,cap,0x272423)
  railing(hall,2.14,floor+1.28,3.49,0.24)
  for (let j=0;j<4;j++) for (const dx of [-0.84,0.84])
    windowPane(hall,8.28+j*4.56+dx,floor+2.69,1.34,3.81,2,0.07,0x302d2b)
  arch(hall,27.72,floor+2.55,1.54,2.31,1.49,0.1,cap,0xad705c)
  for (const u of [25.32,30.06]) hall.ledge(sand,u,floor+4.63,0.53,4.29,0.24,0.13)

  const front=new Wall(b,...p[8],...p[9])
  const west=new Wall(b,...p[7],...p[8])
  const y=b.at(front.x,front.z)
  const top=y+11.31
  shell(b,parts,p.slice(5,10),lot.base-5,top,bone,0x866754)
  for (const w of [front,west]) {
    const south=w===front
    const band=y+2.71
    w.face('flat',sand,0,lot.base-5,w.len,band-lot.base+5,0.03)
    for (const h of [band,top-0.29,top])
      w.ledge(cap,w.len/2,h,w.len+0.22,0.18,0.41,0.17)
    const count=south?3:5
    for (let k=0;k<count;k++) {
      const u=w.len/2+(k-(count-1)/2)*4.92
      const high=south || k===0 || k===4
      const bottom=high?y+8.42:y+5.18
      for (const dx of [-1.74,1.74]) w.ledge(cap,u+dx,band+3.93,0.12,7.18,0.16,0.09)
      w.ledge(cap,u,band+0.53,3.46,0.12,0.16,0.09)
      windowPane(w,u,bottom,3.35,top-bottom-0.88,3,0.11,frame)
      if (near) for (let h=bottom+0.63;h<top-0.9;h+=0.66)
        w.ledge(frame,u,h,3.24,0.05,0.05,0.21)
      w.ledge(shadow,u,bottom-0.08,3.56,0.15,0.29,0.18)
    }
    for (const u of (south?[3.55,6.08,8.57,11.11,13.62,16.15]:[2.52,10.42,12.27,15.96,17.85,22.78]))
      windowPane(w,u,y+1.02,1.05,1.23,1,0.06,shadow)
  }
  west.face('flat',0x403b38,5.92,y-0.53,1.84,2.68,0.09)
  front.ledge(0x353342,4.94,y+6.35,2.67,1.48,0.48,0.32)
  if (near) {
    const key=artwork(b,'galileoGym',384,192,g=>{
      g.fillStyle='#443a35'
      g.textAlign='center'
      g.font='bold 48px sans-serif'
      for (const [i,label] of ['GALILEO','GYMNASIUM','1925'].entries())
        g.fillText(label,192,52+55*i)
    })
    owned.push(b.materials[key])
    front.face(key,0xffffff,8.24,y+5.26,3.12,1.56,0.19)
  }
  const bay=new Wall(b,-1105,-1558.42,-1037.8,-1558.42)
  const polk=new Wall(b,-1037.8,-1558.42,-1037.8,-1583.62)
  for (const w of [bay,polk]) {
    const n=Math.round(w.len/7.7)
    const span=w.len/n
    for (let j=0;j<n;j++) {
      const u=(j+0.5)*span
      const [x,,z]=w.pt(u,0)
      const y=b.at(x,z)
      const top=w===bay?grade+3.09:y+2.8
      w.ledge(sand,u,(y-1.4+top)/2,span+0.03,top-y+1.4,0.39,-0.18)
      w.ledge(cap,u,top,span+0.05,0.14,0.52,-0.18)
      w.ledge(sand,u+span/2,top-1.86,0.94,3.73,0.58,-0.17)
      if (near) for (let k=1;k<=7;k++)
        w.ledge(shadow,u+span/2,top-0.42*k,0.96,0.033,0.05,0.14)
    }
  }
  bay.ledge(0xba9173,12,grade+2.24,6.3,4.51,0.52,0.19)
  for (const u of [8.34,15.66]) {
    bay.ledge(sand,u,grade+2.07,1.89,5.43,0.99,0.33)
    bay.ledge(cap,u,grade+4.83,2.21,0.25,1.17,0.33)
    bay.face('flat',0x452d21,u-0.19,grade+1.69,0.38,0.98,0.85)
    if (near) for (let k=1;k<12;k++) bay.ledge(shadow,u,grade+0.4*k,1.9,0.036,0.04,0.84)
  }
  for (const u of [5.62,18.74,64.5]) shrub(bay,u,0.93,1.37)
  if (near) for (let j=0;j<11;j++)
    b.solid("crown",j%2?0x973359:0x81214d,...bay.pt(5.69+Math.sin(j*2.3)*0.82,grade+1.06+0.56*Math.cos(j),0.89+Math.sin(j)*0.43),1.37,1.48,1.28)
  for (const w of [bay,polk]) {
    const corner=(u:number,v:number):[number,number]=>{
      const [x,,z]=w.pt(u,0,v)
      return [x,z]
    }
    parts.push({p:[corner(0,0),corner(w.len,0),corner(w.len,-0.39),corner(0,-0.39)],base:lot.base-6,top:grade+3.09})
  }
  return recordProfile(lot,parts)
}

// North switchback, 0038369. The garden obscures the lower openings.
// Preserve the mapped ridge height and recess on the downhill side.
export function lombardMansard(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const p=lot.p, top=lot.top, eave=top-2.52
  const trim=0x302b2b, slate=0x686568
  shell(b,parts,p,lot.base-5,eave,0xd7bf94,slate)
  const cap: [number,number][]=p.map(([x,z])=>[x+(-660.8-x)*0.19,z+(-1258-z)*0.15])
  shell(b,parts,cap,eave,top,slate,slate)
  for (let i=0;i<p.length;i++) {
    const j=(i+1)%p.length
    const w=new Wall(b,...p[i],...p[j])
    const high=new Wall(b,...cap[i],...cap[j])
    b.quad('flat',slate,w.pt(0,eave),w.pt(w.len,eave),high.pt(high.len,top),high.pt(0,top))
    w.ledge(trim,w.len/2,eave,w.len+0.26,0.23,0.38)
    if (w.len<3) continue
    const count=i===5?3:Math.floor(w.len/2.55)
    for(let k=0;k<count;k++) {
      const u=w.len*(k+0.5)/count
      for(const h of [2.68,5.94,9.2]) {
        if(near) windowPane(w,u,eave-h,1.39,1.91,2,0.03,trim)
        else w.face('flat',0x343337,u-0.69,eave-h,1.38,1.91,0.04)
      }
    }
    if(near) for(let u=0.45;u<w.len;u+=1.48)
      w.ledge(trim,u,eave-0.23,0.16,0.34,0.31,0.08)
    for(const u of (count>=5?[3.3,w.len-3.3]:[w.len/2])) {
      w.ledge(trim,u,eave+0.94,3.08,1.8,1.05,-0.43)
      for(const offset of [-0.72,0.72])
        windowPane(w,u+offset,eave+0.23,1.24,1.45,2,0.13,trim)
      w.ledge(trim,u,eave+1.87,3.22,0.14,1.1,-0.39)
    }
  }
  const front=new Wall(b,...p[5],...p[0])
  for(let i=0;i<7;i++) {
    const u=0.45+i*1.25
    shrub(front,u,0.91,3.8+Math.sin(i)*0.45)
    b.solid('crown',i%2?0x496133:0x607440,...front.pt(u,eave-3.5+0.48*Math.cos(i*2),1.16+0.32*Math.sin(i)),2.65,3.35+0.6*Math.sin(i),2.1)
  }
  for(let i=0;i<10;i++)
    b.solid('crown',i%2?0xa22b60:0x7d2348,...front.pt(8.45+Math.sin(i)*0.68,eave-4+i*0.58,0.68),1.96,1.8,1.64)
  return recordProfile(lot,parts)
}

// South bend, Mapillary 801512411199582 and 4797828386916647.
// Heights relative to the roof keep the three levels aligned on the grade.
function southBendFront(w: Wall, id: string, top: number, parts: Part[], near: boolean) {
  const cream=0xf1e5cf, glass=0x38414a, tile=0x8a4734
  const mid=w.len/2
  w.ledge(tile,mid,top-0.13,w.len,0.22,0.52,0.15)
  if (id === '0033339') {
    for(const drop of [2.4,5.5]) {
      for(const u of [3.05,7.79]) windowPane(w,u,top-drop,4.52,1.74,4,0.02,cream)
    }
    garage(w,3.08,top-8.92,4.65,0x453632,false)
    if(near) for(const u of [6,7,8,9,10]) shrub(w,u,0.85,3.6+0.5*Math.sin(u))
    return
  }
  const bay=bow(w,parts,1.98,3.43,top-6.52,top-0.31,0xd99f88)
  for(const side of bay) {
    for(const drop of [2.77,5.86])
      windowPane(side,side.len/2,top-drop,side.len-0.11,1.75,side.len>1?2:1)
    side.ledge(tile,side.len/2,top-0.31,side.len+0.08,0.14,0.26)
  }
  windowPane(w,1.97,top-9,3.25,1.73,4)
  for(const drop of [2.77,5.86,9]) {
    const y=top-drop
    arch(w,5.32,y,1.2,1.54,0.47,0.052,cream,glass)
    windowPane(w,5.32,y,2.4,1.52,4,0.06,cream)
  }
  arch(w,8.36,top-9.42,0.82,2.43,0.67,0.08,cream,0x382722)
  arch(w,8.36,top-5.94,1.02,3.07,0.86,0.08,cream,glass)
  windowPane(w,8.36,top-5.94,2.05,3.08,3,0.09,cream)
  if(!near) return
  for(let i=1;i<6;i++){
    const a=i*Math.PI/6
    w.b.rod(cream,w.pt(8.36,top-2.87,0.17),w.pt(8.36+Math.cos(a),top-2.87+0.85*Math.sin(a),0.17),0.035)
  }
  for(let u=0.2;u<w.len;u+=0.22)
    w.ledge(0xaa5e42,u,top-0.1,0.14,0.15,0.52,0.19)
  for(const u of [7.16,9.56]) w.ledge(0x362f28,u,top-8.1,0.18,0.37,0.2,0.12)
  for(const u of [4.6,5.6]) shrub(w,u,0.72,1.42)
}

// North of the bend, Mapillary 420052893467644 and 3198046253854244.
// The winter view exposes the framework behind the seasonal vine.
function lombardTerrace(w: Wall, top: number, near: boolean) {
  const frame=0x35383c, white=0xf1f1e6, blue=0x91b6cd
  const floor=top-3.32
  w.ledge(white,w.len/2,top-0.12,w.len,0.25,0.4)
  w.ledge(blue,w.len/2,floor-0.18,w.len,0.36,1.36,0.6)
  w.ledge(white,w.len/2,floor,w.len,0.13,1.43,0.62)
  for(const u of [2.1,5.48,8.85]) windowPane(w,u,floor+0.12,2.91,2.48,3)
  windowPane(w,4.34,top-6.62,4.07,2.22,4)
  windowPane(w,4.34,top-7.99,4.07,1.18,6)
  windowPane(w,9.02,top-6.35,1.36,1.9,2)
  garage(w,4.34,top-10.43,3.72,white,false)
  if(!near) return
  railing(w,w.len/2,floor,w.len,1.26,frame)
  for(const u of [0.16,2.24,4.34,6.44,8.56,10.74]) {
    w.ledge(frame,u,floor+1.43,0.064,2.88,0.068,1.26)
    w.ledge(frame,u,floor+2.86,0.08,0.08,1.34,0.65)
    if(u<8) w.ledge(frame,u,floor-2.36,0.067,4.72,0.067,0.27)
  }
  w.ledge(frame,w.len/2,floor+2.86,w.len,0.09,0.09,1.26)
  for(const drop of [6.71,8.06]) {
    w.ledge(frame,4.34,top-drop,4.3,0.08,0.07,0.28)
    for(const sign of [-1,1])
      w.b.rod(frame,w.pt(4.34,top-drop,0.27),w.pt(4.34+sign*2.1,top-drop+1.03,0.27),0.045)
  }
  // Woody climber on the west pier, with trailers along two beams.
  for(let i=0;i<44;i++) {
    const stem=i<24
    const u=stem ? 0.68+0.47*Math.cos(i*2.4)+i*0.065 : 1.4+(i%10)*0.49
    const h=stem ? top-9.25+i*0.4 : top-(i<34?2.65:6.58)+0.35*Math.sin(i*1.7)
    const out=h>floor-0.4?1.42:0.63
    w.b.solid('crown',i%3===0?0x83274b:0x354929,...w.pt(u,h,out),1.48,1.65,1.13)
    w.b.solid('crown',i%2?0xb53167:0x93234f,...w.pt(u+0.12,h+0.21,out+0.33),1.12,1.17,0.79)
  }
  for(const u of [0.8,1.5,7.4,8.4,9.45,10.2]) shrub(w,u,0.83,2.8+Math.sin(u))
}

// West of Hyde, Mapillary 294961199656213 and 373481564239076.
export function lombardYellow(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[]
  const p=lot.p, top=b.at(-753,-1247.5)+11.86, cream=0xf2e9cf, paint=0xe8c77e
  shell(b,parts,p,lot.base-5,top,paint,0x996048)
  for(let i=0;i<p.length;i++) {
    const w=new Wall(b,...p[i],...p[(i+1)%p.length])
    if(w.len<3) continue
    w.ledge(0x994b33,w.len/2,top,w.len+0.55,0.17,0.74)
    w.ledge(cream,w.len/2,top-0.19,w.len+0.46,0.21,0.62)
    for(const drop of [2.56,5.77,8.88])
      w.ledge(0xd5ad69,w.len/2,top-drop,w.len,0.16,0.21)
    if(i!==2) {
      for(let u=1.2;u<w.len-0.6;u+=2.87)
        for(const drop of [2.12,5.04,8.13]) windowPane(w,u,top-drop,1.23,1.44,2)
      continue
    }
    garage(w,2.86,top-11.86,3.89,cream,true)
    garage(w,8.41,top-11.86,5.76,cream,true)
    w.face('flat',cream,0.08,top-12.4,0.67,2.83,0.05)
    for(const drop of [2.12,5.04,8.13]) {
      for(const u of [0.87,2.13,5.13,9.46,10.93]) {
        const y=top-drop
        windowPane(w,u,y,1.09,1.45,2,0.03,cream)
        if(near) for(const dy of [0.37,0.72]) w.ledge(cream,u,y+dy,1.05,0.035,0.04,0.11)
      }
      if(drop===2.12) continue
      w.ledge(cream,3.41,top-drop-0.19,5.44,0.13,0.94,0.43)
      if(near) railing(w,3.41,top-drop-0.12,5.38,0.88,cream)
    }
    w.ledge(cream,5.21,top-2.32,2.98,0.22,1.11,0.52)
    if(near) railing(w,5.21,top-2.21,2.9,1.02,cream)
    for(const u of [1.48,10.12]) w.ledge(0x824433,u,top-2.21,2.4,0.41,0.24,0.09)
    if(!near) continue
    for(let u=0.21;u<w.len;u+=0.49) w.ledge(0x976b42,u,top-0.35,0.1,0.19,0.48)
    for(const h of [2.12,5.16]) {
      for(const out of [0.26,0.8])
        b.rod(cream,w.pt(3.14,top-h,out),w.pt(4.84,top-h-3.07,out),0.055)
      for(let j=0;j<13;j++)
        w.ledge(cream,3.14+j*1.7/13,top-h-j*3.07/13,0.17,0.05,0.55,0.53)
    }
  }
  return recordProfile(lot,parts)
}

// White stucco west of Hyde, Mapillary 2900282123620154 and 968079380416820.
export function lombardWhite(b: Batch, lot: Building, near: boolean) {
  const parts: Part[]=[], p=lot.p
  const white=0xe3e4ec, trim=0xf6f4eb, tile=0xb6603b
  const w=new Wall(b,...p[8],...p[9])
  const y=b.at(-768,-1247.7), deck=y+9.36
  shell(b,parts,p,lot.base-5,deck,white)
  const upper:[number,number][]=[[-773.3,-1248.23],[-763.1,-1247.97],[-763.1,-1259.7],[-773.3,-1259.7]]
  const attic=new Wall(b,...upper[0],...upper[1])
  shell(b,parts,upper,deck,deck+2.79,white,tile)
  hip(attic,attic.len,11.6,deck+2.79,0.58,tile)
  w.ledge(trim,w.len/2,deck-0.23,w.len,0.32,0.51)
  w.ledge(tile,w.len/2,deck,w.len,0.14,0.58)
  for(const u of [2,16.26]) railing(w,u,deck,3.92,0,trim)
  const pane=(wall:Wall,u:number,h:number,width:number,height:number,balcony=false)=>{
    windowPane(wall,u,h,width,height,3,0,trim)
    if(near) for(let j=1;j<6;j++) wall.ledge(trim,u,h+height*j/6,width,0.03,0.035,0.078)
    if(!balcony) return
    wall.ledge(white,u,h-0.12,width+0.29,0.19,0.85,0.35)
    if(near) {
      railing(wall,u,h,width+0.23,0.74)
      for(const s of [-1,1]) wall.ledge(0x393837,u+s*(width/2+0.11),h+0.82,0.04,0.045,0.74,0.37)
    }
  }
  for(const u of [1.44,5.1,8.76]) pane(attic,u,deck+0.22,1.45,u===5.1?2.12:1.64,u===5.1)
  for(const h of [y+3.7,y+6.92]) {
    for(const u of [2.78,15.67]) pane(w,u,h,1.24,2.17,true)
    for(const u of [0.74,4.36,5.63,12.73,14,17.57]) pane(w,u,h+0.41,1,1.39)
  }
  for(const u of [6.99,10.98]) pane(w,u,y+7.33,1,1.39)
  garage(w,4.59,y,3.83,trim,true)
  arch(w,16.94,y-0.25,0.69,2.44,0.26,0.06,trim,0x857d78)
  for(const u of [12.24,14.6]) pane(w,u,y+1.03,1,1.18)
  w.face('flat',0x463932,7.97,y+3.26,2.03,2.06,0.06)
  w.ledge(trim,9,y+5.45,3.51,0.33,1.26,0.57)
  hip(panel(w,7.19,10.81,1.11),3.62,1.12,y+5.66,0.47,tile,true)
  w.ledge(white,8.27,y+1.53,3.33,3.5,1.88,0.92)
  for(let i=0;i<18;i++) {
    const h=3.25-i*0.18
    w.ledge(0xd5c7b9,10.06+i*0.28,y+h/2-0.09,0.29,h+0.18,1.68,0.88)
  }
  for(let i=0;i<17;i++) {
    const u=6.72+i*0.46,h=3.36-Math.max(0,u-9.6)*0.61
    w.ledge(white,u,y+h/2-0.15,0.47,h+0.35,0.23,1.74)
    b.solid('crown',i%2?0x46522e:0x576438,...w.pt(u,y+h-0.09+0.14*Math.sin(i),1.84),1.19,1.51,0.95)
    if (near) {
      const trail=0.38+0.57*Math.sin(3.9*i)**2
      b.solid('crown',0x39472b,...w.pt(u,y+h-trail,1.99),0.96,1.21,0.79)
      b.solid('crown',0x68753e,...w.pt(u+0.15,y+h+0.23*Math.cos(3*i),2.13),0.71,0.81,0.62)
    }
  }
  return recordProfile(lot,parts)
}

// Franklin looking north and south, Mapillary 1821915562220862 and 1569444424943593.
export function franklinFranciscoCorner(b: Batch, owned: Material[]) {
  const key = stopPost(b, owned, new Wall(b, -1313.1, -1428.9, -1312.1, -1428.9))
  stopPost(b, owned, new Wall(b, -1329.3, -1454.2, -1330.3, -1454.2), key)
  for (const [x,z,side] of [[-1312.1,-1431.8,-1],[-1330,-1432,1],[-1330,-1452,1],[-1312,-1452.7,-1]]) {
    const y = b.at(x,z)
    b.post(0x848584,x,y-0.1,z,9.1,0.18)
    b.rod(0x858685,[x,y+8.9,z],[x+side*2.9,y+9.45,z],0.09)
    b.box(0x666a65,x+side*3,y+9.45,z,0.93,0.17,0.36)
  }
}

// Northbound Scott, Mapillary 196357429574366.
export function scottCorner(b: Batch, owned: Material[]) {
  stopPost(b, owned, new Wall(b, -2635, -1429.4, -2634, -1429.4))
  for (const [x,z,side] of [[-2634.3,-1428,-1],[-2648.1,-1454,1]]) {
    const y = b.at(x,z)
    b.post(0x696962,x,y-0.1,z,9.1,0.18)
    b.rod(0x757572,[x,y+8.9,z],[x+side*2.9,y+9.45,z],0.09)
    b.box(0x666a65,x+side*3,y+9.45,z,0.93,0.17,0.36)
  }
}

// Baker stops at Francisco. Reuse one sign texture for both approaches.
export function bakerStops(b: Batch, owned: Material[]) {
  const key = stopPost(b, owned, new Wall(b, -3078.1, -1431.8, -3077.1, -1431.8))
  stopPost(b, owned, new Wall(b, -3090.8, -1452.1, -3091.8, -1452.1), key)
  for (const [x,z,side] of [[-3077.4,-1430.9,-1],[-3091.3,-1453.4,1]]) {
    const y = b.at(x,z)
    b.post(0x757776,x,y-0.1,z,9.1,0.17)
    b.rod(0x797b78,[x,y+8.9,z],[x+side*2.9,y+9.45,z],0.09)
    b.box(0x666a65,x+side*3,y+9.45,z,0.93,0.17,0.36)
  }
}

// Polk and Francisco, west and south views 209004494412222 and 1305750681285308.
export function polkFranciscoCorner(b: Batch, owned: Material[]) {
  const key = stopPost(b, owned, new Wall(b, -1040.6, -1435.2, -1040.6, -1434.2))
  stopPost(b, owned, new Wall(b, -1015.4, -1448.5, -1015.4, -1449.5), key)
  stopPost(b, owned, new Wall(b, -1020.4, -1431.3, -1019.4, -1431.3), key)
  stopPost(b, owned, new Wall(b, -1035.3, -1453.6, -1036.3, -1453.6), key)
  for (const [x,z,side] of [[-1038.2,-1434.8,1],[-1018,-1449.6,-1]]) {
    const y = b.at(x,z)
    b.post(0x797978,x,y-0.1,z,9.1,0.18)
    b.rod(0x858685,[x,y+8.9,z],[x+side*2.9,y+9.45,z],0.09)
    b.box(0x666a65,x+side*3,y+9.45,z,0.93,0.17,0.36)
  }
  const x = -1020.35, z = -1430.3, y = b.at(x,z)
  b.post(0xede9df,x,y,z,0.88,0.23)
  b.post(0xe8e4de,x,y+0.7,z,0.1,0.31)
  b.rod(0xf1ede3,[x-0.21,y+0.5,z],[x+0.21,y+0.5,z],0.13)
}

// Approximate positions from the four-way stop at Polk and Lombard.
export function polkStops(b: Batch, owned: Material[]) {
  const key = stopPost(b,owned,new Wall(b,-1040,-1224.45,-1040,-1223.45))
  stopPost(b,owned,new Wall(b,-1015.6,-1239.4,-1015.6,-1240.4),key)
  stopPost(b,owned,new Wall(b,-1020.2,-1220.5,-1019.2,-1220.5),key)
  stopPost(b,owned,new Wall(b,-1035.3,-1244.8,-1036.3,-1244.8),key)
}

// DonWhite 201973456169998, 976732793596930 and 742375657577740.
// Both garage pairs follow their own driveway grade below the common sill.
export function lombardArcade(b: Batch, lot: Building, near: boolean) {
  const p=lot.p, parts: Part[]=[]
  const stucco=0xe5d2bb, trim=0xf4ebda, tile=0xa55839
  const y=b.at(-813.6,-1249.2), top=y+8.86
  shell(b,parts,p,lot.base-8,top,stucco,0xb2977d)
  for(let i=0;i<p.length;i++) {
    const w=new Wall(b,...p[i],...p[(i+1)%p.length])
    if(w.len<2.4) continue
    const mid=w.len/2
    if(i>6 && i<70) {
      for(let u=1.28;u<w.len-0.59;u+=2.72)
        for(const drop of [2.55,5.78,9]) windowPane(w,u,top-drop,1.43,1.73,2)
      continue
    }
    w.ledge(trim,mid,top-0.18,w.len,0.25,0.39)
    w.ledge(trim,mid,y+5.18,w.len,0.16,0.29)
    if(i!==76) w.ledge(trim,mid,y+2.02,w.len,0.23,0.36)
    if(i===76) {
      arch(w,mid,y-0.5,1.22,2.1,0.93,0.08,trim,0x3f342d)
      arch(w,mid,y+3.12,1.25,1.03,0.83,0.08,trim,0x514138)
      w.ledge(trim,mid,y+3.04,w.len,0.16,0.34)
      for(const side of [-1,1]) {
        w.ledge(trim,mid+side*1.25,y+0.75,0.24,2.02,0.28,0.14)
        w.ledge(0x46372d,mid+side*1.62,y+2.23,0.16,0.59,0.21,0.16)
      }
    }
    const count=i===76?1:Math.max(1,Math.round(w.len/1.85))
    for(let j=0;j<count;j++) {
      const u=w.len*(j+0.5)/count, span=Math.min(2.4,w.len/count-0.34)
      windowPane(w,u,y+5.87,span,1.82,3,0,trim)
      if(i===76) continue
      windowPane(w,u,y+2.56,span,2.15,4,0,trim)
      if(near) for(const h of [3,3.43,3.86,4.28])
        w.ledge(trim,u,y+h,span,0.035,0.044,0.09)
    }
    if(i===74 || i===0) windowPane(w,mid,y+0.12,2.15,1.79,4)
    if(i===70 || i===2 || i===4) {
      const [x,,z]=w.pt(mid,0,0.41)
      const floor=b.at(x,z)
      const doors=i===70?2:1
      for(let j=0;j<doors;j++) garage(w,i===70?5.18+j*3.38:mid,floor,3.13,0xb9a690,false)
    }
    if(i===72 || i===2 || i===76) {
      hip(panel(w,0,w.len,0.28),w.len,3.8,top,0.56,tile,true)
      if(near) for(let u=0.12;u<w.len;u+=0.34)
        w.ledge(0x90553c,u,top-0.21,0.12,0.2,0.58,0.13)
    }
  }
  for(const x of [-820.1,-806.9]) {
    const ground=b.at(x,-1246.8)
    b.box(stucco,x,ground+0.23,-1246.8,4.85,0.64,1.5)
    b.post(0x68503a,x,ground,-1246.8,5.67,0.29)
    for(let i=0;i<7;i++) {
      const a=i*2.4
      b.solid('crown',i%2?0x445239:0x56673b,x+1.51*Math.cos(a),ground+5.21+i*0.49,-1246.8+1.18*Math.sin(a),3.1,3.55,2.84)
    }
  }
  return recordProfile(lot,parts)
}

// Baker and Francisco, southeast corner. GoProMAX3M, 9 June 2022,
// 1214932152711782 (Francisco) and 3368587476716089 (Baker).
export function bakerBlueHouse(b: Batch, lot: Building, near: boolean) {
  const p = lot.p, parts: Part[] = []
  const blue = 0xa7cce4, trim = 0xf6f3ea, clay = 0xa34f37
  const top = lot.top, floor = lot.base, belt = top - 6.04
  // The survey traces both projections. Keep the ground walls behind them.
  shell(b, parts, [p[0], p[1], p[6], p[8]], floor - 5, top, blue, 0x928b80)
  const front = new Wall(b, ...p[6], ...p[8])
  const side = new Wall(b, ...p[1], ...p[6])
  for (const w of [front, side]) {
    w.ledge(trim, w.len / 2, belt, w.len + 0.12, 0.13, 0.26)
    w.ledge(clay, w.len / 2, top, w.len + 0.07, 0.12, 0.21)
  }
  // Baker's segmented garage and peaked gate sit on opposite sides.
  front.face('flat', 0x536c7b, 0.59, floor - 0.27, 2.93, 2.53, 0.025)
  front.face('flat', 0x98bdd6, 0.65, floor - 0.27, 2.81, 2.47, 0.04)
  for (let i = 1; i <= 4; i++) front.face('flat', 0x7999ae, 0.65, floor + i * 0.44, 2.81, 0.033, 0.054)
  const door = front.len - 1.35
  arch(front, door, floor - 0.12, 0.89, 1.96, 0.49, 0.073, trim, 0x292830, true)
  if (near) {
    for (let i = -4; i <= 4; i++) front.ledge(0x494650, door + i * 0.18, floor + 1, 0.034, 2.1, 0.04, 0.12)
    front.ledge(trim, door, floor + 0.055, 1.92, 0.12, 0.38, 0.15)
  }
  const mid = front.len / 2
  for (const face of bow(front, parts, mid, 3.84, belt, top - 3.56, blue)) {
    windowPane(face, face.len / 2, top - 5.55, face.len - 0.19, 1.77, 1, 0, trim)
    face.ledge(trim, face.len / 2, belt, face.len + 0.09, 0.16, 0.25)
  }
  hip(panel(front, mid - 2, mid + 2, 0.74), 4, 1.06, top - 3.51, 0.41, clay)
  for (const du of [-1.36, 0, 1.36]) {
    const span = du ? 0.77 : 1.72
    windowPane(front, mid + du, top - 2.62, span, 1.56, 1, 0, trim)
    if (near) arch(front, mid + du, top - 0.97, span / 2, 0.04, du ? 0.23 : 0.44, 0.054, trim, blue)
  }
  front.ledge(blue, mid, top + 0.08, 3.96, 0.34, 0.26)
  front.ledge(trim, mid, top + 0.26, 4.04, 0.07, 0.31)
  shell(b, parts, p.slice(2, 6), belt, top, blue, clay)
  for (const i of [2, 3, 4]) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    for (const drop of [2.13, 5.46]) windowPane(w, w.len / 2, top - drop, w.len - 0.21, drop === 2.13 ? 1.56 : 1.95, 1, 0, trim)
    w.ledge(trim, w.len / 2, belt, w.len + 0.09, 0.15, 0.23)
    w.ledge(clay, w.len / 2, top, w.len + 0.08, 0.15, 0.31)
  }
  for (const u of [2, side.len - 1.87]) {
    windowPane(side, u, top - 2.28, 1.18, 1.49, 1, 0, trim)
    windowPane(side, u, top - 5.37, u === 2 ? 2.17 : 1.18, 1.67, u === 2 ? 2 : 1, 0, trim)
    windowPane(side, u, floor + 0.74, 1.1, 1.3, 1, 0, trim)
    if (near) {
      arch(side, u, top - 0.75, 0.56, 0.04, 0.31, 0.05, trim, blue)
      for (let i = -3; i <= 3; i++) side.ledge(trim, u + i * 0.14, floor + 1.39, 0.035, 1.31, 0.04, 0.11)
    }
  }
  if (near) for (const u of [1.2, 2.7, 4.2, 6.4, 7.9, 9.4, 10.6])
    shrub(side, u, 0.64, u === 7.9 ? 1.68 : 0.89)
  return recordProfile(lot, parts)
}

// Immediately south of the blue corner house. GoProMAX3M, June 2022,
// 692113878900324 and 3368587476716089. The two bays have different spans.
export function bakerIvoryHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = [], p = lot.p
  const cream = 0xf3e5cb, trim = 0xfff8ea, tile = 0x934a36
  const y = lot.base, top = lot.top
  // The mapped point between the two front edges is the projecting bay.
  shell(b, parts, [p[0], p[1], p[2], p[3], p[4], p[6]], y - 5, top, cream, 0x9a8e7f)
  const w = new Wall(b, ...p[4], ...p[6])
  const mid = w.len / 2
  arch(w, 1.03, y - 0.09, 0.76, 1.96, 0.27, 0.062, trim, 0x40312d)
  w.ledge(trim, 1.03, y + 0.08, 1.64, 0.16, 0.37, 0.15)
  garage(w, 3.23, y, 2.48, 0xede4d3, false)
  w.face('flat', 0xb5aea4, 4.78, y - 0.14, 0.85, 2.16, 0.033)
  w.face('flat', trim, 4.83, y - 0.14, 0.75, 2.06, 0.057)
  if (near) {
    for (const u of [0.56, 1.03, 1.5]) w.ledge(trim, u, y + 1.1, 0.045, 1.96, 0.05, 0.12)
    for (const h of [0.36, 1.86]) w.ledge(trim, 1.03, y + h, 1.45, 0.055, 0.05, 0.12)
    w.ledge(0x968774, 5.41, y + 0.95, 0.055, 0.14, 0.06, 0.1)
    for (const u of [2.39, 3.23, 4.07]) w.face('flat', 0xc5b4a0, u - 0.31, y + 1.83, 0.62, 0.26, 0.08)
  }
  w.ledge(tile, mid, top - 0.07, w.len, 0.13, 0.32)
  w.ledge(cream, mid, top + 0.04, 3.54, 0.32, 0.41)
  for (const sign of [-1, 1]) {
    const a = w.pt(mid + sign * 1.77, top + 0.18, 0.21)
    const apex = w.pt(mid, top + 0.43, 0.21)
    const center = w.pt(mid, top + 0.18, 0.21)
    b.triangle('flat', cream, sign < 0 ? a : center, sign < 0 ? center : a, apex)
    b.rod(trim, a, apex, 0.084)
  }
  for (const upper of [false, true]) {
    const width = upper ? 2.58 : 4.32
    const base = top - (upper ? 3.04 : 6.11)
    const cap = base + (upper ? 2.28 : 2.63)
    const faces = bow(w, parts, mid, width, base, cap, cream, upper ? 3 : 4)
    for (const face of faces) {
      const span = face.len - 0.23
      windowPane(face, face.len / 2, base + 0.19, span, upper ? 1.57 : 1.74, 2, 0.018, trim)
      face.ledge(trim, face.len / 2, base, face.len + 0.07, 0.13, 0.26)
      if (near) face.ledge(trim, face.len / 2, base + 1.02, span, 0.048, 0.055, 0.08)
    }
    hip(panel(w, mid - width / 2, mid + width / 2, 0.76), width, 1.05, cap, 0.32, tile)
  }
  if (near) {
    const x = -3075.2, z = -1417.4, ground = b.at(x,z)
    b.post(0x594736,x,ground,z,1.4,0.09)
    b.solid('crown',0x425532,x,ground+1.54,z,1.72,1.55,1.86)
  }
  return recordProfile(lot, parts)
}

// Baker south of Francisco. WavyPanels 541871680594294 and GoProMAX3M
// 3368587476716089 show a continuous two-storey bay over the garage.
export function bakerOliveHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = [], p = lot.p
  const paint = 0xb2ae96, trim = 0xf7f2e5, clay = 0x9f5039
  const w = new Wall(b, ...p[4], ...p[5])
  const floor = lot.base, top = lot.top, belt = top - 5.99
  shell(b, parts, p, floor - 5, top, paint, 0x938977)
  // Narrow utility door, flat sectional garage, then a recessed entry.
  w.face('flat', trim, 0.22, floor - 0.22, 0.98, 2.25, 0.035)
  w.face('flat', 0x999585, 0.29, floor - 0.22, 0.84, 2.18, 0.055)
  w.face('flat', trim, 1.47, floor - 0.29, 2.71, 2.62, 0.035)
  w.face('flat', 0xc3bda9, 1.56, floor - 0.29, 2.53, 2.51, 0.055)
  for (let i = 1; i < 4; i++)
    w.face('flat', 0x8a8575, 1.56, floor + i * 0.55, 2.53, 0.026, 0.068)
  arch(w, 5.27, floor - 0.13, 0.81, 2.01, 0.31, 0.048, paint, 0x302824)
  w.ledge(0xb09e89, 5.27, floor + 0.05, 1.6, 0.12, 0.36, 0.15)
  if (near) {
    w.ledge(0x635845, 1, floor + 0.94, 0.045, 0.14, 0.06, 0.085)
    w.ledge(0x4a4641, 0.71, floor + 2.26, 0.15, 0.24, 0.16, 0.1)
    for (const u of [4.64, 5.52, 5.7]) w.ledge(0x907969, u, floor + 1.11, 0.046, 1.97, 0.05, 0.097)
    for (let i = 0; i < 4; i++) {
      const d = 0.55 + i * 0.35
      const [x, , z] = w.pt(5.26, 0, d)
      w.ledge(0x97634d, 5.26, b.at(x, z) + 0.016, 1.56, 0.038, 0.34, d)
    }
  }
  const outline: [number, number][] = [[1.39, -0.02], [1.39, 0.28], [2.48, 0.84],
    [3.72, 0.84], [4.81, 0.28], [4.81, -0.02]]
  const bay = outline.map(([u, d]): [number, number] => {
    const [x, , z] = w.pt(u, 0, d)
    return [x, z]
  })
  shell(b, parts, bay, belt, top, paint, 0x938977)
  w.ledge(paint, 3.1, belt, 3.39, 0.12, 0.51, 0.245)
  w.ledge(paint, 3.1, belt, 1.91, 0.12, 0.37, 0.65)
  for (let i = 1; i <= 3; i++) {
    const face = new Wall(b, ...bay[i], ...bay[i + 1])
    for (const drop of [2.06, 5.42]) {
      const y = top - drop, h = drop === 2.06 ? 1.46 : 1.76
      windowPane(face, face.len / 2, y, face.len - 0.16, h, 1, 0.015, trim)
      if (near) face.ledge(trim, face.len / 2, y + h * 0.56, face.len - 0.25, 0.043, 0.05, 0.078)
    }
    face.ledge(0xebe3cf, face.len / 2, top - 0.19, face.len + 0.05, 0.12, 0.28)
    face.ledge(clay, face.len / 2, top - 0.06, face.len + 0.09, 0.16, 0.39)
    if (near) for (let u = 0.08; u < face.len; u += 0.18)
      b.rod(0xb76745, face.pt(u, top + 0.06, -0.08), face.pt(u, top - 0.04, 0.22), 0.115)
  }
  w.ledge(clay, w.len / 2, top - 0.06, w.len + 0.05, 0.16, 0.36)
  return recordProfile(lot, parts)
}

// Westbound stop at Jones, compassdata 1276558083146143.
export function jonesFranciscoStop(b: Batch, owned: Material[]) {
  stopPost(b, owned, new Wall(b, -429.8, -1451.4, -429.8, -1452.4))
}

// Northbound stops beside the south crossings at Aquatic Park.
export function beachStops(b: Batch, owned: Material[], key: string) {
  if (key === '-3_-8') {
    stopPost(b, owned, new Wall(b,-594.48,-1770.7,-595.48,-1770.7))
    return
  }
  if (key === '-3_-7') {
    const shared = stopPost(b, owned, new Wall(b,-581.6,-1747,-580.6,-1747))
    stopPost(b, owned, new Wall(b,-623.9,-1749.9,-622.9,-1749.9), shared)
    return
  }
  const [x,z] = key === '-4_-7' ? [-874.42,-1747.9] : [-1020.87,-1746.8]
  stopPost(b, owned, new Wall(b,x,z,x+1,z))
}

// Baker, south of Francisco. GoProMAX3M, 8 June 2022, frames
// 464889892370255, 201591725604172 and 163121706413354.
// The gable sits behind the window parapet. Its setback is approximate.
export function bakerGableHouse(b: Batch, lot: Building, near: boolean) {
  const p = lot.p, parts: Part[] = []
  const w = new Wall(b, ...p[7], ...p[8])
  const mid = w.len / 2, y = lot.base, top = lot.top
  const white = 0xf9f5ef, wood = 0x563c34, clay = 0xad5940
  const eave = top - 1.96, sill = y + 2.93
  shell(b, parts, p, y - 5, eave, white, 0x918777)
  // The service court behind the front volume cuts in from both sides.
  const setBack = (u: number, depth: number): [number, number] => {
    const [x, , z] = w.pt(u, 0, -depth)
    return [x, z]
  }
  const raised = [setBack(0.16, 6.52), setBack(0.16, 1.70),
    setBack(w.len - 0.16, 1.70), setBack(w.len - 0.16, 6.52)]
  const spring = top - 0.98
  shell(b, parts, raised, eave, spring, white, 0xb9775a)
  const g = new Wall(b, ...raised[1], ...raised[2])
  const ridge = g.pt(g.len / 2, top), back = g.pt(g.len / 2, top, -4.82)
  const left = g.pt(0, spring), right = g.pt(g.len, spring)
  const rearLeft = g.pt(0, spring, -4.82), rearRight = g.pt(g.len, spring, -4.82)
  b.triangle('flat', white, left, right, ridge)
  b.triangle('flat', white, rearRight, rearLeft, back)
  b.quad('flat', clay, left, ridge, back, rearLeft)
  b.quad('flat', clay, ridge, right, rearRight, back)
  for (const end of [left, right]) b.rod(clay, end, ridge, 0.13)
  g.face('flat', wood, g.len * 0.42, eave + 0.21, 1.65, 0.54, 0.05)
  w.ledge(white, w.len - 1.08, (eave + top) / 2, 0.47, top - eave + 0.18, 0.57, -2.55)
  w.ledge(wood, w.len - 1.08, top + 0.11, 0.29, 0.11, 0.31, -2.55)

  // Separate arched openings flank the small grille on the central pier.
  arch(w, 1.63, y - 0.13, 0.84, 2.02, 0.55, 0.055, white, 0x342323)
  w.face('flat', 0x71392b, 1, y + 0.12, 1.19, 1.77, 0.08)
  w.ledge(0xb87355, 1.63, y + 0.06, 1.74, 0.14, 0.39, 0.18)
  arch(w, 5.25, y - 0.29, 1.34, 2.17, 0.52, 0.055, white, 0x442e2b)
  w.face('flat', wood, 2.92, y + 1.06, 0.52, 0.79, 0.048)
  if (near) {
    for (const u of [3.03, 3.18, 3.33]) w.ledge(0xbca395, u, y + 1.45, 0.024, 0.76, 0.025, 0.078)
    for (const h of [1.03, 1.43, 1.86]) w.ledge(wood, 3.18, y + h, 0.64, 0.048, 0.11, 0.08)
    for (let j = 1; j < 10; j++) w.face('flat', 0x372422, 3.91 + j * 0.268, y - 0.09, 0.016, 1.98, 0.074)
    shrub(w, 0.34, 0.63, 1.18)
    shrub(w, 3.17, 0.54, 0.56)
    shrub(w, 7.06, 0.61, 1.26)
  }
  const faces = bow(w, parts, mid, 4.71, y + 2.55, eave + 0.24, white, 5)
  for (const f of faces) {
    f.face('flat', wood, 0, sill, f.len, 1.97, 0.025)
    f.face('flat', 0x35414a, 0.094, sill + 0.14, f.len - 0.188, 1.41, 0.05)
    f.face('flat', 0xa6aeb2, 0.094, sill + 1.65, f.len - 0.188, 0.22, 0.05)
    f.ledge(wood, f.len / 2, sill, f.len + 0.04, 0.11, 0.21)
    f.ledge(clay, f.len / 2, eave + 0.24, f.len + 0.07, 0.13, 0.21)
    if (near) {
      f.ledge(wood, f.len / 2, y + 2.51, 0.115, 0.16, 0.4, 0.04)
      f.ledge(wood, f.len / 2, sill + 1.76, 0.033, 0.23, 0.037, 0.078)
    }
  }
  for (const u of [0.65, w.len - 0.65]) {
    const wing = panel(w, u - 0.65, u + 0.65, 0.06)
    hip(wing, wing.len, 1.26, eave - 0.12, 0.39, clay)
  }
  return recordProfile(lot, parts)
}

// Beach at Larkin, 0003363. GoProMAX3M panoramas 808499353587416,
// 1767279376985069 and 840446023833236, June 2022. The cream fascia
// ends partway uphill. Setbacks and opening widths are estimates.
export function beachPharmacy(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const p: [number, number][] = [
    lot.p[0], [-851.81, -1746.87], [-871.78, -1746.90], [-871.94, -1707.79],
  ]
  const front = new Wall(b, ...p[1], ...p[2])
  const side = new Wall(b, ...p[2], ...p[3])
  const y = b.at(side.x - 1, side.z - 1)
  const top = Math.max(lot.top, y + 8.7)
  const iron = 0x252526, brick = 0xa35f48, trim = 0xd3b99d
  shell(b, parts, p, y - 3, top, brick, 0x67605b)
  const logo = artwork(b, 'beachPharmacy', 512, 64, g => {
    g.fillStyle = '#b11627'
    g.font = 'bold 62px Arial'
    g.fillText('♥CVS', 3, 53, 185)
    g.fillStyle = '#fffafa'
    g.shadowColor = '#583e37'
    g.shadowOffsetY = 3
    g.fillText('pharmacy', 190, 51, 315)
  })
  owned.push(b.materials[logo])
  for (const w of [front, side]) {
    const span = w === front ? w.len : 15.3
    w.face('brick', 0xffe2d1, 0, y - 3, w.len, top-y+3, 0.014, [0,0,w.len/2.2,(top-y+3)/2.2])
    w.ledge(0x604e44, w.len / 2, top, w.len, 0.14, 0.29, 0.075)
    w.ledge(brick, span / 2, top + 0.22, span, 0.47, 0.34, 0.05)
    w.ledge(0x804835, span / 2, top + 0.46, span, 0.1, 0.51, 0.08)
    w.face('flat', trim, 0, top - 2.41, span, 1.73, 0.04)
    for (const h of [-3.36, -2.43, -0.66, 0.16])
      w.ledge(0x824738, span / 2, top + h, span, 0.105, 0.19, 0.064)
    w.face(logo, 0xffffff, span / 2 - 4.53, top - 2.13, 9.06, 1.13, 0.135)
  }
  function glass(w: Wall, u: number, width: number, floor: number, height: number, panes: number) {
    w.face('flat', iron, u, floor, width, height, 0.052)
    for (let i = 0; i < panes; i++) {
      const x = u + width * i / panes + 0.06
      const span = width / panes - 0.12
      w.face('flat', 0x273a40, x, floor + 0.08, span, height - 0.16, 0.071)
      if (near && height > 2) {
        w.face('flat', 0x475f67, x, floor + height - 0.82, span, 0.73, 0.08)
        w.face('flat', iron, x, floor + height - 0.89, span, 0.07, 0.09)
      }
    }
    w.ledge(iron, u + width / 2, floor + height, width + 0.11, 0.09, 0.23, 0.11)
  }
  glass(front, 1.74, 5.48, y + 0.61, 2.88, 3)
  glass(front, 8.98, 2.52, y + 0.39, 3.1, 1)
  glass(front, 12.27, 3.23, y - 0.18, 3.67, 2)
  glass(front, 16.06, 3.68, y - 0.18, 3.67, 3)
  front.ledge(iron, 17.9, y + 3.54, 3.97, 0.16, 1.07, 0.51)
  if (near) {
    // The pair of red blade signs frames the corner entrance.
    const blade = artwork(b, 'beachBlade', 256, 128, g => {
      g.fillStyle = '#b72632'
      g.fillRect(0, 0, 256, 128)
      g.fillStyle = '#fffafa'
      g.font = 'bold 66px Arial'
      g.fillText('♥CVS', 18, 78, 220)
    })
    owned.push(b.materials[blade])
    for (const w of [front, side]) {
      const u = w === front ? w.len - 0.48 : 0.48
      w.ledge(0xa32129, u, y + 3.94, 0.13, 0.6, 1.2, 0.6)
      for (const sign of [-1,1]) {
        const x = u + sign * 0.07
        const edge = new Wall(b, ...point(w,x,sign > 0 ? 1.2 : 0), ...point(w,x,sign > 0 ? 0 : 1.2))
        edge.face(blade, 0xffffff, 0, y + 3.64, 1.2, 0.6)
      }
    }
    for (const u of [17.25, 18.49]) {
      front.ledge(iron, u, y + 1.17, 1.22, 0.12, 0.06, 0.11)
      front.ledge(0xb7b5ac, u, y + 1.23, 0.98, 0.035, 0.06, 0.15)
    }
  }
  glass(side, 2.02, 3.43, y + 0.74, 2.69, 2)
  glass(side, 9.12, 4.73, y + 2.04, 1.39, 2)
  glass(side, 16.38, 2.35, top - 3.8, 2.41, 1)
  glass(side, 16.38, 2.35, top - 7.28, 3.14, 1)
  glass(side, 21.15, 4.22, top - 4.07, 2.63, 2)
  const floor = b.at(side.x - 1, side.z + 29)
  glass(side, 27, 4.14, floor - 0.27, 3.14, 3)
  side.ledge(iron, 29.07, floor + 2.97, 4.55, 0.47, 1.26, 0.58)
  glass(side, 33.24, 4.58, floor + 0.52, 2.34, 2)
  return recordProfile(lot, parts)
}

// Beach at Leavenworth. The parcel includes separate retail frontage to the
// north. Limit the restaurant and hotel treatment to the south wing.
export function beachCourtyard(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const y = b.at(-552,-1769), top = y + 12.11, cream = 0xeee5cf, ink = 0x222026
  const p = lot.p
  const front = new Wall(b, ...p[15], ...p[34])
  const side = new Wall(b, ...p[14], ...p[15])
  const deck = y + 3.45
  const upper = [...p.slice(0,16), ...p.slice(34)]
  const ground = [...p.slice(0,15), point(front,0,-1.25), point(front,17,-1.25),
    point(front,17,-4), point(front,front.len,-4), ...p.slice(35)]
  shell(b, parts, ground, Math.min(y-3, lot.base-1), deck, 0x958c78)
  shell(b, parts, upper, deck, top, cream, 0x928e86)

  function pane(w: Wall, u: number, bottom: number, width: number, height: number, out: number) {
    w.face('flat',ink,u,bottom,width,height,out)
    const half = width/2
    for (const dx of [0,half]) {
      w.face('flat',bottom < deck ? 0x263036 : 0x37495b,u+dx+0.055,bottom+0.07,half-0.11,height-0.14,out+0.014)
      if (near) w.face('flat',0x526171,u+dx+0.055,bottom+height*0.64,half-0.11,height*0.36-0.07,out+0.025)
    }
  }
  for (let i=0; i<p.length; i++) {
    if (i>=14 && i<34) continue
    const w = new Wall(b,...p[i],...p[(i+1)%p.length])
    const n = Math.floor(w.len/3.2)
    for (let j=0;j<n;j++) {
      const u = (j+0.5)*w.len/n - 1.12
      for (const h of [4.3,7.08,9.86]) pane(w,u,y+h,2.24,1.62,0.04)
      if (i!==34) pane(w,u,y,2.24,2.91,0.04)
    }
  }
  for (const w of [front,side]) {
    if (w===side) {
      // Long balcony openings on Leavenworth, with a blank sign bay.
      for (const h of [4.15,6.98,9.81]) {
        w.face('flat',0x70695d,0.82,y+h,5.47,1.72,0.055)
        w.face('flat',ink,5.7,y+h,0.59,1.72,0.08)
        w.face('flat',0x4a4844,0.82,y+h+1.58,5.47,0.14,0.08)
      }
      continue
    }
    const count = 14
    const span = w.len/count
    w.ledge(cream,w.len/2,top,w.len,0.22,0.38)
    w.ledge(cream,w.len/2,deck,w.len,0.36,0.52)
    for (let j=0;j<count;j++) {
      const u = j*span
      const bay = j%2===1
      if (bay) w.ledge(cream,u+span/2,y+8.92,span,5.27,0.8,0.38)
      for (const h of [4.15,6.98,9.81]) {
        if (h < 5 && j >= 5 && j <= 8) continue
        if (h < 5 && (j===1 || j===4)) {
          w.face('flat',0x827865,u,y+h,span,1.72,0.05)
          for (const dx of [0,span-0.44]) w.face('flat',ink,u+dx,y+h,0.44,1.72,0.08)
          continue
        }
        const out = bay && h>6 ? 0.81 : 0.05
        pane(w,u+0.42,y+h,span-0.84,1.72,out)
        if (near) w.ledge(0xcfc6af,u+span/2,y+h-0.04,span-0.74,0.1,0.16,out)
      }
    }
  }
  for (let i=0;i<14;i++) {
    const u = i*front.len/14
    if (i!==7) front.ledge(cream,u+0.22,y+1.55,0.44,3.78,0.56,-0.34)
    if (i!==4 && i!==6 && i!==7) pane(front,u+0.48,y-0.12,3.24,3.23,i<4?-1.19:-3.93)
  }
  for (const w of [front, side]) {
    const length = w===front ? 17 : w.len
    const n = w===front ? 34 : 29
    for (let i=0;i<n;i++) {
      const cloth = w===front && i>=23 ? (i%2 ? ink : 0xfff9eb) : ((w===side ? i>=14 && i<=15 : i%10<2) ? 0xe6bb61 : 0xad2333)
      const a = i*length/n, c = (i+1)*length/n
      b.quad('flat',cloth,w.pt(a,y+2.64,1.35),w.pt(c,y+2.64,1.35),w.pt(c,y+3.46,0),w.pt(a,y+3.46,0))
      w.face('flat',cloth,a,y+2.38,c-a,0.27,1.35)
    }
  }
  for (let i=2;i<4;i++) pane(side,i*3.55+0.35,y,3.01,2.68,0.06)
  if (near) {
    const badge = artwork(b,'courtyardWest',384,208,g=>{
      g.fillStyle='#23563a'
      g.fillRect(0,0,384,208)
      g.fillStyle='#9d2836'
      g.fillRect(0,142,384,66)
      g.fillStyle='#fff9df'
      g.textAlign='center'
      g.font='bold 46px Georgia'
      g.fillText('COURTYARD',192,90,354)
      g.font='bold 34px Georgia'
      g.fillText('Marriott',192,129)
    })
    const menu = artwork(b,'courtyardMenu',1024,64,g=>{
      g.fillStyle='#fff2cf'
      g.textAlign='center'
      g.font='bold 42px Georgia'
      g.fillText('PASTA   •   HAMBURGERS   •   SALADS   •   APPETIZERS',512,49,990)
    })
    owned.push(b.materials[badge],b.materials[menu])
    side.ledge(ink,12.47,y+10.41,2.91,1.68,0.47,0.24)
    side.face(badge,0xffffff,11.04,y+9.61,2.86,1.6,0.49)
    side.face(menu,0xffffff,0.49,y+2.39,5.97,0.25,1.37)
  }
  // Recessed entry, with the paired sliding doors behind the colonnade.
  pane(front,15.82,y-0.12,1.14,3.23,-1.19)
  pane(front,17.04,y-0.12,2.45,3.23,-3.93)
  front.ledge(0x373634,27,y+3.13,12.4,0.14,6.3,-0.69)
  pane(front,23.52,y,1.58,3.03,-3.93)
  pane(front,25.1,y,3.8,3.03,-3.93)
  pane(front,28.9,y,1.64,3.03,-3.93)
  for (const u of [26.86,27.14]) {
    front.ledge(0xc0af8d,u,y+1.22,0.055,0.74,0.09,-3.81)
  }
  front.ledge(ink,27,y+3.9,12.4,1.55,2.6,1.18)
  if (near) {
    const sign = artwork(b,'courtyardBeach',512,128,g=>{
      g.fillStyle='#faf6ea'
      g.textAlign='center'
      g.font='bold 61px Georgia'
      g.fillText('COURTYARD',256,65,500)
      g.font='bold 45px Georgia'
      g.fillText('Marriott',256,115)
    })
    owned.push(b.materials[sign])
    front.face(sign,0xffffff,24.1,y+3.18,5.8,1.45,2.5)
    for (const u of [37,41,45]) {
      front.ledge(0xa39984,u,y+0.18,3.45,0.59,0.88,-0.75)
      for (const dx of [-1,0,1]) b.solid('crown',0x536039,...front.pt(u+dx,y+0.59,-0.76),1.13,0.66,0.9)
    }
  }
  return recordProfile(lot,parts)
}

// Jefferson at Jones, Mapillary 1564709894033443 and 159394306413017.
export function castagnolas(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const p = lot.p, w = new Wall(b,...p[3],...p[0])
  const y = b.at(-440,-1873), deck = y+3.65, eave = y+7.08
  const green = 0x234541, brick = 0xa14f37, ivory = 0xe5d9bf
  const inset = [point(w,0,-2.35),point(w,w.len,-2.35),p[1],p[2]]
  shell(b,parts,inset,Math.min(y-2,lot.base-1),deck,0x6d4538)
  const upper = [point(w,1,-2.2),point(w,w.len-1,-2.2),p[1],p[2]]
  shell(b,parts,upper,deck,eave,ivory)
  w.ledge(brick,w.len/2,deck-0.28,w.len,0.56,2.58,-1.2)
  w.ledge(0xbd6137,w.len/2,deck-0.67,w.len,0.22,2.62,-1.2)
  for (let i=0;i<=5;i++) {
    const u = 0.33+i*(w.len-0.66)/5
    w.ledge(brick,u,y+1.4,0.66,3.65,0.82,-0.34)
    w.ledge(0x354079,u,y+1.34,0.39,3.55,0.18,0.1)
    if (i<5) w.face('flat',0x2c2422,u+0.34,y-0.2,4.87,3.31,-2.31)
  }
  for (const wall of [w,new Wall(b,...upper[1],...p[1]),new Wall(b,...p[2],...upper[0]),new Wall(b,...p[1],...p[2])]) {
    const front = wall===w
    const count = front ? 15 : 12
    const span = (wall.len-2)/count
    for (let i=0;i<count;i++) {
      if (front && i<6 && i!==3) continue
      const u = 1+i*span
      const out = front ? -2.14 : 0.03
      wall.face('flat',green,u,deck+0.31,span,2.53,out)
      wall.face('flat',i%3 ? 0x394d56 : 0x50646d,u+0.06,deck+0.39,span-0.12,2.36,out+0.02)
    }
  }
  if (near) railing(w,w.len/2,deck,w.len,0,green)
  else w.ledge(green,w.len/2,deck+0.56,w.len,0.52,0.08)
  const tile = 0xaa5236
  const roofWall = panel(w,0.45,w.len-0.45,-0.91)
  hip(roofWall,roofWall.len,23.7,eave,1.32,tile)
  const width = roofWall.len
  b.quad('flat',tile,roofWall.pt(0,eave,0.22),roofWall.pt(width,eave,0.22),
    roofWall.pt(width-1,eave+1,-2.18),roofWall.pt(1,eave+1,-2.18))
  roofWall.ledge(ivory,width/2,eave+1.18,width-2.1,0.92,0.25,-2.32)
  if (near) {
    for (let i=1;i<120;i++) {
      const u = roofWall.len*i/120
      b.rod(0xc77b55,roofWall.pt(u,eave,0.22),roofWall.pt(1+u*(width-2)/width,eave+1,-2.18),0.063)
    }
    const sign = artwork(b,'castagnolas',512,64,g=>{
      g.fillStyle='#234a35'
      g.fillRect(0,0,512,64)
      g.fillStyle='#f5deb1'
      g.textAlign='center'
      g.font='bold 53px Georgia'
      g.fillText('CASTAGNOLA’S',256,52,498)
    })
    const letters = artwork(b,'castagnolasRoof',512,64,g=>{
      g.fillStyle='#252528'
      g.font='bold 55px Georgia'
      g.textAlign='center'
      g.fillText('CASTAGNOLA’S',256,52,504)
    })
    owned.push(b.materials[letters])
    roofWall.face(letters,0xffffff,width/2-3.55,eave+0.85,7.1,0.78,-2.16)
    owned.push(b.materials[sign])
    w.face(sign,0xffffff,w.len/2-2.55,y+2.54,5.1,0.64,0.24)
  }
  return recordProfile(lot,parts)
}

// Far-side poles and the two-way arrow facing northbound Jones.
export function jonesTerminus(b: Batch) {
  for (const x of [-452.3,-442.3,-436.1]) {
    const z = -1871.53, y = b.at(x,z)
    b.post(0x565b58,x,y-0.15,z,4.72,0.12)
    if (x === -442.3) {
      b.box(0x25201c,x,y+2.84,z,1.51,0.65,0.1)
      b.box(0xf2a721,x,y+2.84,z+0.06,1.45,0.59,0.05)
      b.box(0x191a18,x,y+2.84,z+0.1,1.05,0.1,0.03)
      for (const side of [-1,1]) {
        const tip = x+side*0.67, back = x+side*0.36
        b.triangle('flat',0x191a18,[tip,y+2.84,z+0.13],[back,y+2.84+side*0.2,z+0.13],[back,y+2.84-side*0.2,z+0.13])
      }
    } else {
      b.box(0x252e2c,x,y+3.78,z+0.16,0.47,1.32,0.4)
      for (const h of [3.39,3.78,4.17]) b.rod(0x101615,[x,y+h,z+0.35],[x,y+h,z+0.52],0.3)
    }
  }
}

// Fisherman's Wharf, northeast corner of Jefferson and Taylor.
// Approximate size and orientation from Mapillary 1201285847489806.
export function wharfWheel(b: Batch, owned: Material[]) {
  const x = -286.1, z = -1874.9, y = b.at(x,z)
  const w = new Wall(b,x,z,x+1,z+1)
  const metal = 0x31404a
  w.ledge(0x928779,0,y+1.49,1.55,3.24,1.25)
  w.ledge(0x80786c,0,y+0.14,2.13,0.53,1.86)
  const face = artwork(b,'wharfWheel',512,512,g=>{
    const disk = (r:number,c:string) => {
      g.fillStyle=c
      g.beginPath()
      g.arc(0,0,r,0,Math.PI*2)
      g.fill()
    }
    g.translate(256,256)
    disk(255,'#34434b')
    disk(235,'#a3aaa7')
    disk(222,'#f3e7c4')
    disk(148,'#62503c')
    disk(142,'#eedbae')
    g.fillStyle='#492e23'
    g.font='bold 43px Georgia'
    g.textAlign='center'
    const arc = (text:string,r:number,step:number) => {
      for (let i=0;i<text.length;i++) {
        g.save()
        g.rotate((i-(text.length-1)/2)*step)
        g.fillText(text[i],0,r)
        g.restore()
      }
    }
    arc('FISHERMAN’S WHARF',-163,0.187)
    arc('SAN FRANCISCO',196,-0.197)
    g.fillStyle='#bb5030'
    g.beginPath()
    g.ellipse(0,0,67,39,0,0,Math.PI*2)
    g.fill()
    g.strokeStyle='#bb5030'
    g.lineWidth=9
    for (const side of [-1,1]) {
      for(let i=0;i<4;i++){
        g.beginPath()
        g.moveTo(43*side,i*10-12)
        g.lineTo((98-9*i)*side,i*14-21)
        g.lineTo((116-10*i)*side,i*18-9)
        g.stroke()
      }
      g.beginPath()
      g.arc(82*side,-51,21,0.1,Math.PI-0.1)
      g.stroke()
    }
  })
  owned.push(b.materials[face])
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6
    const end=(r:number)=>w.pt(r*Math.cos(a),y+5.15+r*Math.sin(a))
    b.rod(metal,end(1.98),end(2.64),0.135)
  }
  w.ledge(metal,0,y+7.92,0.46,1.55,0.48)
  w.face(face,0xffffff,-2.21,y+2.94,4.42,4.42,0.19)
  new Wall(b,x,z,x-1,z-1).face(face,0xffffff,-2.21,y+2.94,4.42,4.42,0.19)
  for (const [px,pz] of [[-302.3,-1871.4],[-286.7,-1871.85],[-302.5,-1856.4],[-287,-1856]]) {
    const floor = b.at(px,pz)
    b.post(metal,px,floor-0.1,pz,5.3,0.15)
    b.box(0x1b2628,px,floor+3.81,pz,0.49,1.24,0.49)
    for (const h of [3.43,3.81,4.19]) b.rod(0x101615,[px,floor+h,pz+0.24],[px,floor+h,pz+0.4],0.3)
  }
  for (const u of [5,12,19]) palm(new Wall(b,-284,-1876,-283,-1876),u,0,6.8,1.15)
}

// Boudin's Jefferson elevation, from the 2021 and 2022 street panoramas.
// Distances along the facade start at the west corner.
export function boudinBakery(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const w = new Wall(b,...lot.p[6],...lot.p[7])
  const y = b.at(-212,-1874), top = y+9.55
  const iron = 0x192127, stucco = 0xd7cbb7, red = 0xbb2825
  shell(b,parts,lot.p,Math.min(y-2,lot.base-1),top,stucco,0x827e75)
  w.ledge(iron,w.len/2,top,w.len,0.25,1.12,0.4)
  const ribs = (u: number, width: number, h: number, height: number) => {
    w.face('flat',0xbfb9ac,u,y+h,width,height,0.035)
    if (near) for (let i=0;i<width;i+=0.2)
      w.face('flat',0x918c83,u+i,y+h,0.047,height,0.055)
  }
  const glazing = (wall: Wall,u: number,width: number,h: number,height: number) => {
    wall.face('flat',h<1 ? 0x394147 : 0x485866,u,y+h,width,height,0.066)
    wall.face('flat',h<1 ? 0x283038 : 0x303f50,u,y+h+height*0.6,width,height*0.4,0.078)
    const n = Math.ceil(width/(h<1 ? 1.8 : 1.06))
    for (let i=0;i<=n;i++)
      wall.face('flat',iron,u+i*width/n-0.045,y+h,0.09,height,0.093)
    for (const t of [0,0.6,1]) wall.face('flat',iron,u,y+h+t*height,width,0.09,0.1)
  }
  function awning(u: number,width: number) {
    b.quad('flat',red,w.pt(u,y+2.95,1.44),w.pt(u+width,y+2.95,1.44),
      w.pt(u+width,y+3.64,0.1),w.pt(u,y+3.64,0.1))
    w.ledge(0x8e1d20,u+width/2,y+2.84,width,0.23,0.08,1.44)
    if (near) for (const x of [u+0.2,u+width-0.2]) b.rod(iron,w.pt(x,y+2.72,0),w.pt(x,y+2.93,1.43),0.055)
  }
  for (const u of [1.1,9.8,18.5]) {
    glazing(w,u,7.62,0.42,4.22)
    ribs(u,7.62,4.72,1.94)
    glazing(w,u,7.62,6.7,2.15)
    awning(u-0.24,8.1)
  }
  glazing(w,27.2,11.8,-0.25,4.58)
  glazing(w,27.2,11.8,4.33,3.85)
  for (const u of [31.5,33.1]) {
    w.face('flat',0x40505a,u,y,1.54,2.8,0.15)
    w.ledge(0xbdbab2,u+0.77,y+1.2,1.54,0.06,0.08,0.22)
  }
  w.ledge(iron,33.1,y+4.52,13.5,0.18,1.94,0.92)
  for (let i=0;i<10;i++) {
    w.ledge(0x507880,27.16+i*1.32,y+4.41,1.23,0.065,1.85,0.94)
  }
  for (const x of [27.35,38.85]) b.rod(iron,w.pt(x,y+7.2),w.pt(x,y+4.62,1.84),0.09)
  for (const h of [0.2,2.9,4.4]) w.ledge(iron,33.1,y+h,11.8,0.1,0.16,0.12)
  glazing(w,40.8,5.1,2.8,5.68)
  for (const x of [41.36,42.94,44.52]) {
    b.post(0x353331,...w.pt(x,y+2.7,0.54),8.55,0.65)
    for (const h of [3.2,7.4,11.19]) b.post(iron,...w.pt(x,y+h,0.54),0.14,0.77)
  }
  glazing(w,49,10.25,0.6,3.02)
  glazing(w,49,10.25,3.65,4.12)
  awning(48.75,10.75)
  if (near) {
    // Jefferson display window railing and framed panel under the flues.
    for (const u of [49.1,51.6,54.1,56.6,59.1])
      w.ledge(0x88867b,u,y+0.56,0.1,1.12,0.1,0.83)
    for (const h of [0.38,1.1]) w.ledge(0xbcb9ab,54.1,y+h,10.1,0.07,0.08,0.83)
    w.face('flat',iron,40.82,y+0.92,5.04,1.5,0.1)
    for (let i=0;i<4;i++)
      w.face('flat',0xd5d0c0,40.96+i*1.2,y+1.05,1.16,1.24,0.13)
    for (const u of [31.5,33.1,34.7])
      w.ledge(0x899392,u,y+1.43,0.075,2.86,0.09,0.23)
  }
  ribs(61.3,6.54,0.24,8.92)
  b.post(0xedeae3,-169.1,y-0.55,-1885.15,10.5,3.35)
  for (const i of [0,5,7]) {
    const side = new Wall(b,...lot.p[i],...lot.p[i+1])
    glazing(side,0.6,side.len-1.2,5.12,3.18)
  }
  if (near) {
    const name = artwork(b,'boudinLetters',512,96,g=>{
      g.font='900 94px Arial'
      g.fillStyle='#e5342c'
      g.textAlign='center'
      g.fillText('BOUDIN',256,83,506)
    })
    const seal = artwork(b,'boudinSeal',256,256,g=>{
      g.translate(128,128)
      for (const [radius,color] of [[126,'#503424'],[120,'#edcd83'],[113,'#972a26'],[76,'#ebd092']] as const) {
        g.fillStyle=color
        g.beginPath()
        g.arc(0,0,radius,0,Math.PI*2)
        g.fill()
      }
      g.textAlign='center'
      g.fillStyle='#fff1ce'
      g.font='bold 27px Georgia'
      for (const word of ['BOUDIN','BAKERY']) {
        for (let i=0;i<6;i++) {
          g.save()
          g.rotate((i-2.5)*(word==='BOUDIN'?0.25:-0.25))
          g.fillText(word[i],0,word==='BOUDIN'?-84:104)
          g.restore()
        }
      }
      g.fillStyle='#752b20'
      g.font='bold 124px Georgia'
      g.fillText('B',0,43)
    })
    owned.push(b.materials[name],b.materials[seal])
    w.face(name,0xffffff,30.2,y+5.58,5.8,1.25,0.22)
    w.face(seal,0xffffff,63.51,y+3.56,3.14,3.14,0.21)
    for (const u of [2.1,4.5,6.9]) w.face(seal,0xffffff,u,y+2.03,0.97,0.97,0.18)
  }
  return recordProfile(lot,parts)
}

// OSM 11423890645 gives the wheel center, diameter and overall height.
// The oblique orientation is estimated from the west Jefferson panorama.
export function masonWharf(b: Batch, near: boolean) {
  const w = new Wall(b,-77.78,-1887.16,-76.82,-1886.88)
  const y = b.at(w.x,w.z), hub = y+24.8
  const white = 0xe6e6df, steel = 0x858c90
  w.ledge(steel,0,y+0.35,19,0.76,9)
  for (const side of [-1,1]) {
    for (const u of [-8,8]) b.rod(white,w.pt(u,y+0.5,side*4),w.pt(0,hub,side*1.9),0.81)
    b.rod(steel,w.pt(-6,y+6,side*3.5),w.pt(6,y+6,side*3.5),0.34)
  }
  b.rod(steel,w.pt(0,hub,-2.35),w.pt(0,hub,2.35),2.64)
  const angle = Math.PI/18
  for (let i=0;i<36;i++) {
    const pt = (r:number, d:number, t=i) => w.pt(r*Math.cos(angle*t),hub+r*Math.sin(angle*t),d)
    for (const side of [-1,1]) {
      b.rod(white,pt(20,side),pt(20,side,i+1),0.24)
      b.rod(steel,pt(1,side),pt(20,side),0.085)
      if (near) {
        b.rod(white,pt(18.8,side),pt(18.8,side,i+1),0.13)
        b.rod(white,pt(20,side),pt(18.8,side,i+1),0.12)
      }
    }
    b.rod(steel,pt(20,-1),pt(20,1),0.18)
    const [x,h,z] = pt(20,0)
    b.box(0x364455,x,h-0.21,z,1.96,1.65,2.32,w.yaw)
    b.box(white,x,h-1.1,z,1.92,0.33,2.32,w.yaw)
    b.box(white,x,h+0.71,z,2.06,0.22,2.42,w.yaw)
  }
  if (!near) return
  for (const [x,z] of [[-157.8,-1872],[-140.5,-1872],[-156.7,-1855.8],[-140.4,-1855.8]]) {
    const ground = b.at(x,z)
    b.post(0x384346,x,ground-0.2,z,4.8,0.14)
    b.box(0x1d2427,x,ground+3.66,z,0.42,1.26,0.42)
    if (z === -1872) {
      b.rod(0xbf2925,[x,ground+2.47,z],[x,ground+2.47,z+0.09],0.72)
      b.box(white,x,ground+2.47,z+0.11,0.54,0.14,0.04)
    }
  }
}

// Jefferson's photographed elevation remains in the normal facade pass.
// The arcade wraps around the chamfer onto Taylor (GoProMAX3M, June 2022).
export function taylorArcade(w: Wall, edge: number, base: number, top: number, near: boolean, owned: Material[]) {
  const brick = 0x983c30, dark = 0x282325, rail = 0x463332
  const y = w.b.at(w.x-0.4,w.z)
  const sill = y+4.05
  w.face('flat',brick,0,base,w.len,top-base)
  w.ledge(brick,w.len/2,top,w.len,0.38,0.45,0.12)
  w.ledge(dark,w.len/2,sill-0.24,w.len,0.31,1.03,0.43)
  if (edge!==6) {
    w.face('flat',dark,0.1,y-0.2,w.len-0.2,3.84,0.025)
    w.face('flat',0x253140,0.12,sill,w.len-0.24,top-sill-1.03,0.03)
    return
  }
  const span = w.len/7
  for (let i=0;i<7;i++) {
    const u = span*(i+0.5)
    const clear = span-0.46
    w.ledge(brick,u-span/2,y+1.76,0.42,4.06,0.46,0.12)
    w.face('flat',i>4 ? 0x324252 : dark,u-clear/2,y-0.28,clear,3.88,0.04)
    if (near) {
      for (const dx of [-1,0,1]) w.ledge(rail,u+dx,y+1.53,0.072,3.6,0.1,0.1)
      w.ledge(0x63574c,u,y+2.79,clear,0.1,0.1,0.1)
    }
    arch(w,u,sill,clear/2,Math.max(1,top-sill-2.17),1.86,0.09,0x823226,0x23313b)
    w.ledge(brick,u-span/2,(sill+top)/2,0.42,top-sill,0.41,0.14)
    w.face('flat',0x354b5a,u-clear/2,sill+2.7,clear,1.44,0.12)
    for (const dx of [-1,0,1]) w.face('flat',dark,u+dx-0.045,sill,0.09,top-sill-1.25,0.15)
    w.ledge(rail,u,sill+2.72,clear,0.12,0.21,0.15)
  }
  if (!near) return
  // Taylor, 204392578623714. The southernmost opening has a bank
  // of pale display panels flanked by blue side panels.
  const end = 6.5*span
  w.face('flat',0x7794a9,end-span/2+0.25,y,span-0.5,3.36,0.22)
  w.face('flat',0x263f52,end-1.09,y,2.18,3.12,0.25)
  for (let col=0;col<4;col++) {
    for (let row=0;row<6;row++) {
      const x = end-1.06+col*0.54
      const h = y+0.04+row*0.43
      w.face('flat',0x97b7bf,x,h,0.51,0.4,0.27)
      w.face('flat',0x658394,x,h,0.12,0.4,0.28)
    }
  }
  w.face('flat',0xb0b8b9,end-1.04,y+2.68,2.08,0.4,0.29)
  w.ledge(rail,end-span/2,y+1.67,0.26,3.54,0.4,0.21)
  w.ledge(dark,6*span,y+3.41,2*span,0.22,1.41,0.65)
  // Silver frames on the glazed doors just down the block from the canopy.
  const doors = 4.5*span
  for (const dx of [-1.14,0,1.14])
    w.ledge(0xaaa59c,doors+dx,y+1.28,0.055,2.56,0.1,0.22)
  for (const h of [0.15,1.06,2.56])
    w.ledge(0xaaa59c,doors,y+h,2.34,0.06,0.1,0.22)
  const name = artwork(w.b,'taylorApplebees',512,112,g=>{
    g.fillStyle='#fff8ed'
    g.font='bold 91px Georgia'
    g.textAlign='center'
    g.fillText('Applebee’s',256,92,508)
  })
  owned.push(w.b.materials[name])
  const corner = new Wall(w.b,-282.7,-1854.9,-286.49,-1850.5)
  corner.ledge(brick,2.89,top-0.34,6.45,1.68,2.95,0.05)
  corner.face(name,0xffffff,-0.32,top-0.78,6.46,1.41,1.62)
  corner.ledge(dark,2.89,sill-0.17,6.25,0.41,3.5,0.3)
  for (const u of [0.18,2.9,5.61]) corner.ledge(rail,u,y+1.7,0.21,4.6,0.24,1.25)
  for (const u of [0.5,2.8,5.1]) corner.ledge(dark,u,top+0.25,0.07,1.25,0.09,1.34)
  w.ledge(0xaca08d,13.2,y+3.39,10.44,0.49,1.82,0.87)
  w.ledge(0x722b29,13.2,y+3.84,5.94,0.92,0.18,1.53)
  w.face(name,0xffffff,10.25,y+3.69,5.9,1.29,1.68)
  w.ledge(0xddd1b9,13.2,y+3.4,10.44,0.39,0.14,1.82)
  w.ledge(dark,13.2,y+3.39,3.34,0.36,0.09,1.93)
  for (const u of [8.05,18.35])
    w.ledge(brick,u,y+1.55,0.28,3.25,0.34,0.58)
  // Painted street scenes on the panels above the storefronts.
  const panels = artwork(w.b,'taylorPanels',1024,128,g=>{
    g.fillStyle='#8abbd2'
    g.fillRect(0,0,1024,128)
    const paints=['#f6e3c7','#d18a67','#acc6bb','#eed7d0','#cdbca0']
    for(let i=0;i<22;i++){
      const x = i*48, h = 27+(i*17)%41
      g.fillStyle=paints[i%5]
      g.fillRect(x,h,47,128-h)
      g.beginPath()
      g.moveTo(x,h)
      g.lineTo(x+23,h-18)
      g.lineTo(x+47,h)
      g.fill()
      g.fillStyle='#3d596a'
      for(let j=0;j<3;j++) for(let k=0;k<2;k++) g.fillRect(x+6+j*13,h+6+k*23,8,15)
    }
  })
  owned.push(w.b.materials[panels])
  corner.ledge(rail,2.9,sill+1.4,6.08,2.89,2.92,0.04)
  corner.face(panels,0xffffff,-0.1,sill,6,2.82,1.54,[0,0,0.25,1])
  corner.ledge(0xb52d36,1.07,sill+1.36,2.28,2.73,0.08,1.61)
  corner.ledge(0x3e99a5,1.07,sill+1.58,2.28,0.81,0.05,1.68)
  for (const h of [0.43,0.63,2.28]) corner.ledge(0xe7d5b7,1.07,sill+h,1.76,0.07,0.05,1.68)
  for (const u of [10.2,11.8,13.4,15]) {
    w.face('flat',0x65544a,u,y,1.52,2.94,0.41)
    w.face('flat',0x413a36,u,y+1.4,1.52,1.54,0.43)
    w.ledge(0x96816b,u+0.76,y+1.04,1.52,0.055,0.07,0.5)
  }
  for (let i=0;i<7;i++) w.face(panels,0xffffff,i*span+0.24,sill+0.14,span-0.48,2.4,0.21,[i/7,0,(i+1)/7,1])
}

// ZK Gallery, Taylor and Jefferson. Edge 9 retains its photographed corner.
export function zkGallery(w: Wall, edge: number, base: number, top: number, near: boolean, owned: Material[]) {
  const y = w.b.at(w.x,w.z)
  const sand = 0xd3af70, metal = 0x999b9d, frame = 0x34383b
  w.face('flat',sand,0,base,w.len,top-base)
  w.ledge(sand,w.len/2,top,w.len,0.16,0.29)
  w.ledge(frame,w.len/2,y+0.37,w.len,0.86,0.06)
  function glass(u: number,width: number,h: number,height: number,n: number) {
    w.face('flat',h<1 ? 0x435254 : 0x435979,u,y+h,width,height,0.065)
    w.face('flat',h<1 ? 0x304349 : 0x344557,u,y+h+height*0.66,width,height*0.34,0.075)
    for (let i=0;i<=n;i++) w.face('flat',metal,u+i*width/n-0.034,y+h,0.068,height,0.085)
    w.face('flat',metal,u,y+h+height*0.66,width,0.065,0.09)
  }
  function silver(u: number,width: number) {
    w.face('flat',metal,u,y+0.86,width,top-y-0.86,0.04)
    if (near) {
      for (let j=1;j<width;j++) w.face('flat',0x646669,u+j,y+0.86,0.024,top-y-0.86,0.05)
      for (let j=1;y+j<top;j++) w.face('flat',0x646669,u,y+j,width,0.024,0.05)
    }
    if (edge===8) glass(u+0.29,width-0.58,4.8,2.58,Math.round(width/1.7))
    else glass(u+width*0.11,width*0.78,4.8,2.58,Math.max(2,Math.round(width/2.5)))
    glass(u+0.29,width-0.58,8.88,2.33,Math.round(width/1.7))
    w.ledge(frame,u+width/2,y+8.5,width,0.24,0.55,0.25)
  }
  if (edge===8) {
    silver(2.2,9.35)
    glass(2.4,8.95,0.82,2.65,6)
    if (near) {
      w.face('flat',0xa0b4b8,3.33,y+0.83,2.38,2.06,0.11)
      w.face('flat',0x8eb0b9,7.34,y+0.83,2.38,2.06,0.11)
      for (const x of [3.33,7.34]) {
        w.face('flat',frame,x,y+2.89,2.38,0.09,0.12)
        w.face('flat',metal,x+1.16,y+0.83,0.06,2.06,0.13)
      }
    }
    w.face('flat',frame,0,y,2.03,3.67,0.08)
    glass(0.12,1.89,4.21,6.78,2)
  }
  if (edge===8 || edge===10) {
    const u = edge===8 ? 12.6 : 0
    const width = w.len-u
    glass(u,width,0,3.38,4)
    glass(u,width,3.55,2.7,4)
    for (const dx of [-0.15,0.15]) w.ledge(metal,u+width/2+dx,y+1.21,0.047,0.71,0.1,0.15)
    glass(u,width,8.03,3.71,4)
    w.ledge(metal,u+width/2,y+3.49,width,0.2,1.48,0.7)
    return
  }
  if (edge!==12 && edge!==14 && edge!==15) return
  const bays = edge===15 ? 2 : 1
  const span = w.len/bays
  for (let j=0;j<bays;j++) {
    const u = j*span+0.53, width = span-1.06
    silver(u,width)
    glass(u,width,0.14,3.28,5)
    const middle = u+width/2
    w.face('flat',0x273337,middle-0.93,y,1.86,2.44,0.115)
    for (const dx of [-0.94,0,0.94]) w.ledge(frame,middle+dx,y+1.22,0.066,2.44,0.095,0.16)
    for (const dx of [-0.15,0.15]) w.ledge(0xc9c4b9,middle+dx,y+1.13,0.04,0.54,0.09,0.2)
    w.ledge(frame,middle,y+2.44,1.94,0.08,0.1,0.16)
    const fine = edge===14 || j===1
    const pale = edge===15
    w.ledge(pale && fine ? 0xc5c5c0 : 0x201f23,u+width/2,y+3.68,width,0.57,0.64,0.32)
    if (!near) continue
    const label = artwork(w.b,'zkShop'+edge+'_'+j,512,64,g=>{
      g.fillStyle=edge===14 ? '#e62c23' : pale && fine ? '#21232b' : '#faf8ed'
      g.font='bold 51px Georgia'
      g.textAlign='center'
      g.fillText(fine ? (pale ? 'FINE ART & DECOR' : 'FINE ART') : pale ? 'ZEA GALLERY' : 'ZK GALLERY',256,51,505)
    })
    owned.push(w.b.materials[label])
    const length = Math.min(width,fine ? 7 : 4.6)
    w.face(label,0xffffff,u+(width-length)/2,y+3.4,length,0.56,0.66)
    // June 2022 Jefferson views 138100509026158 and 122450463818894.
    // The west storefront is Zea. The Taylor corner retains its ZK sign.
    if (pale) {
      const pier = u-0.53
      w.ledge(frame,pier,y+0.66,1.05,1.44,0.14,0.13)
      w.ledge(frame,pier,y+4.32,0.48,0.23,0.39,0.23)
      w.ledge(metal,pier,y+4.3,0.41,0.15,0.08,0.46)
      if (fine) {
        w.ledge(0xbdb296,pier,y+2.26,0.87,1.12,0.08,0.14)
        w.face('flat',0x425e80,pier-0.37,y+1.78,0.74,0.96,0.2)
      }
      // Suggest the glazed displays without reproducing individual artworks.
      for (const dx of [0.12,width-2.69]) {
        const x = u+dx
        w.face('flat',fine ? 0x384046 : 0x27333a,x,y+0.27,2.57,2.81,0.12)
        for (const h of [0.46,1.48,2.58])
          w.face('flat',0x726d60,x,y+h,2.57,0.045,0.14)
        if (!fine && dx===0.12) {
          w.face('flat',0xa3b2ad,x,y+0.31,2.54,2.69,0.15)
          w.face('flat',0x415054,x+0.38,y+0.85,1.78,1.48,0.17)
        }
        w.face('flat',metal,x+1.26,y+0.27,0.038,2.81,0.19)
      }
    }
    if (edge===12) {
      for (const [i,color] of [0xb43b54,0xdf9955,0x43867f].entries()) {
        w.ledge(0xd7cebb,u+0.64+i*0.77,y+1.43,0.75,1.65,0.08,0.12)
        w.ledge(color,u+0.64+i*0.77,y+1.43,0.65,1.5,0.05,0.18)
      }
    }
    if (pale && fine) {
      for (let k=0;k<8;k++) {
        const a = k*width/8, c = (k+1)*width/8
        const depth = (x:number) => 0.3+Math.sin(Math.PI*x/width)*0.92
        const section = new Wall(w.b,...point(w,u+a,depth(a)),...point(w,u+c,depth(c)))
        w.b.quad('flat',metal,w.pt(u+a,y+8.51,0.05),w.pt(u+a,y+8.51,depth(a)),
          w.pt(u+c,y+8.51,depth(c)),w.pt(u+c,y+8.51,0.05))
        section.ledge(frame,section.len/2,y+8.52,section.len,0.25,0.16)
        railing(section,section.len/2,y+8.62,section.len,0,metal)
      }
    }
  }
}

// Wharf Inn, Beach and Mason. The guestrooms sit over open parking.
// GoProMAX3M 111572075005247, 186841397219401 and 117140424375305.
export function wharfInn(b: Batch, lot: Building, near: boolean, owned: Material[]) {
  const parts: Part[] = []
  const p = lot.p
  const front = new Wall(b,...p[14],...p[15])
  const side = new Wall(b,...p[15],...p[16])
  const y = b.at(-159,-1788), deck = y+2.84, top = deck+6.25
  const cream = 0xe5decb, rail = 0xad8442, navy = 0x203859
  const upper = [...p]
  upper[15] = point(side,0,-1.53)
  upper[16] = point(side,side.len,-1.53)
  upper.length = 17
  shell(b,parts,upper,deck,top,cream,0x91897d)
  const core = [point(side,9,-6),point(side,19,-6),point(side,19,-11),point(side,9,-11)]
  shell(b,parts,core,y-1,deck,0xa19d90)
  for (const d of [-0.55,-12.5]) {
    for (const u of [0.42,7,14,d === -0.55 ? 18.5 : 20,28,34,39]) {
      side.ledge(0x969187,u,y+1.26,0.44,3.13,0.51,d)
    }
  }
  side.ledge(0x726c63,20,deck-0.18,40,0.38,15.5,-7.72)
  for (const u of [-24,-17,-10,-5]) for (const d of [-38,-26])
    front.ledge(0x969187,u,y+1.26,0.44,3.13,0.51,d)
  const rooms = panel(side,0,side.len,-1.53)
  for (let floor=0;floor<2;floor++) {
    const h = deck+floor*3.08
    side.ledge(cream,side.len/2,h,side.len,0.35,1.87,-0.72)
    for (let j=0;j<10;j++) {
      const u = j*side.len/10
      rooms.face('flat',0x617896,u+0.23,h+0.14,0.93,2.28,0.05)
      rooms.face('flat',0x455565,u+1.39,h+0.54,2.31,1.84,0.05)
      rooms.face('flat',0x91a2aa,u+1.39,h+1.99,2.31,0.39,0.071)
      for (const dx of [1.39,2.53,3.67]) rooms.face('flat',cream,u+dx,h+0.54,0.055,1.85,0.09)
      side.ledge(cream,u+0.08,h+1.53,0.12,3.06,0.17,0.04)
    }
    if (near) railing(side,side.len/2,h+0.17,side.len,0.09,rail)
    else side.ledge(rail,side.len/2,h+0.66,side.len,0.7,0.09,0.09)
  }
  side.ledge(navy,side.len/2,top,side.len,0.22,2.04,-0.59)
  for (const i of [0,2,10,12,13]) {
    const wall = new Wall(b,...upper[i],...upper[i+1])
    const count = Math.floor(wall.len/3.6)
    for (let j=0;j<count;j++) for (const h of [0.72,3.8])
      wall.face('flat',0x465566,(j+0.5)*wall.len/count-1.12,deck+h,2.24,1.62,0.04)
  }
  front.ledge(cream,front.len/2,deck+3.11,front.len,6.22,0.27)
  front.ledge(navy,front.len/2,deck,front.len,0.27,0.53)
  if (near) {
    for (let u=0.6;u<16;u+=0.94) shrub(side,u,-0.36,1.83+0.17*Math.sin(u))
    for (let u=1;u<14;u++) shrub(front,u,-0.52,1.6)
    for(let u=0.11;u<front.len;u+=0.19)
      front.ledge(0xf7f2e9,u,deck+3.08,0.095,6.12,0.17,0.18)
    const logo = artwork(b,'wharfInnName',512,160,g=>{
      g.fillStyle='#192945'
      g.font='italic bold 90px Georgia'
      g.textAlign='center'
      g.fillText('Wharf Inn',256,108,500)
    })
    const parking = artwork(b,'wharfParking',512,112,g=>{
      g.fillStyle='#202538'
      g.fillRect(0,0,512,112)
      g.fillStyle='#fff9eb'
      g.font='bold 51px Georgia'
      g.textAlign='center'
      g.fillText('FREE PARKING',256,73,485)
    })
    owned.push(b.materials[logo],b.materials[parking])
    front.face(logo,0xffffff,5.2,deck+2.68,9.7,3,0.32)
    front.face(parking,0xffffff,10.12,deck+0.3,5.22,1.18,0.33)
    side.face(parking,0xffffff,0.23,deck+0.19,4.72,1.04,0.22)
    side.ledge(navy,22.1,deck+3.03,1.45,5.92,2.49,1.18)
    for (const depth of [0.3,0.59,0.88])
      side.ledge(0xab3d35,22.1,deck+3,1.73,5.76,0.11,depth)
    // Mason driveway clearance beam and cable car motif (117140424375305).
    side.ledge(cream,21.5,deck-0.26,6,0.27,1.9,0.85)
    side.ledge(0x252429,24.35,y+1.18,0.24,2.74,0.24,0.35)
    for (let u=35;u<side.len-0.4;u+=0.88) shrub(side,u,-0.58,1.47)
    const car = artwork(b,'wharfInnCableCar',256,128,g=>{
      g.fillStyle='#243e69'
      g.fillRect(0,0,256,128)
      g.strokeStyle='#faf3dc'
      g.lineWidth=4
      g.strokeRect(46,31,164,62)
      g.strokeRect(75,19,106,12)
      for(let x=54;x<200;x+=26) g.strokeRect(x,39,18,31)
      g.fillStyle='#faf3dc'
      g.fillRect(34,99,188,5)
    })
    owned.push(b.materials[car])
    for (const sign of [-1,1]) {
      const u = 22.1+sign*0.76
      const blade = new Wall(b,...point(side,u,sign<0?0:2.4),...point(side,u,sign<0?2.4:0))
      const start = sign<0 ? 1 : 0.04
      blade.face(car,0xffffff,start,deck+0.37,1.36,0.92,0.05)
      blade.face('flat',0xd25939,start+0.19,deck+0.13,0.98,0.11,0.055)
    }
  }
  return recordProfile(lot,parts)
}

// GoProMAX3M 1574741199616696 and 1177056449855720. Beach and Jones
// have different elevations: the end wall below the blade is blank.
export function altonCorner(w: Wall, edge: number, base: number, top: number, near: boolean, owned: Material[]) {
  const dark = 0x333339, trim = 0x22242d
  const [x,,z] = w.pt(0,0,0.3)
  const grade = w.b.at(x,z)
  const floor = (top-grade-3.05)/4
  w.face('flat',edge===1 ? 0x686362 : dark,0,base,w.len,top-base)
  w.ledge(trim,w.len/2,top-0.12,w.len+0.16,0.32,1.6,0.69)
  if (edge===1) {
    w.ledge(trim,0.28,(base+top)/2,0.54,top-base,0.29,0.15)
    w.ledge(trim,w.len-0.67,(base+top)/2,1.32,top-base,0.32,0.15)
    if (!near || typeof document==='undefined') return
    const key = artwork(w.b,'altonBlade',128,768,g=>{
      g.fillStyle='#272631'
      g.fillRect(0,0,128,768)
      g.fillStyle='#fff6e8'
      g.textAlign='center'
      g.font='92px Georgia'
      for (const [i,ch] of Array.from('ALTON').entries()) g.fillText(ch,64,124+i*146)
    })
    owned.push(w.b.materials[key])
    w.ledge(trim,0.81,top-5.38,1.16,7.83,0.33,0.26)
    w.face(key,0xffffff,0.24,top-9.21,1.14,7.66,0.44)
    return
  }
  if (edge===2) return
  const count = edge===0 ? 14 : 4
  const pitch = w.len/count
  for (let j=0;j<count;j++) {
    if (j%3===(edge===0 ? 0 : 1)) continue
    const u = (j+0.5)*pitch
    const width = pitch*0.73
    w.face('flat',trim,u-width/2,top-4*floor,width,4*floor-0.23,0.045)
    for (let k=1;k<=4;k++) {
      const y = top-k*floor+0.22
      w.face('flat',0x34516a,u-width/2+0.07,y,width-0.14,floor*0.61,0.07)
      if (near) {
        w.face('flat',0x5a7182,u-width/2+0.07,y+floor*0.46,width-0.14,floor*0.15,0.09)
        w.face('flat',trim,u-0.04,y,0.08,floor*0.61,0.12)
      }
    }
    w.face('flat',0x202732,u-width/2,base,width,grade+2.43-base,0.05)
  }
  if (edge===0) w.ledge(trim,w.len-5.5,grade+2.53,7,0.23,1.38,0.65)
}
