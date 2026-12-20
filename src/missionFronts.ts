import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, iron, ivory, panel, ridge, roundel, shell, volume, windowPane, type Part } from './houseDetails'
import { entry, shopWindow } from './judahShops'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

// Wall distances and elevations in metres. See the reference frames in docs/city-survey.md.
function block(w: Wall, parts: Part[], u: number, width: number, out: number, depth: number,
  base: number, top: number, color: number, cap?: number) {
  const part = volume(w, u, out - depth / 2, width, depth, base, top)
  shell(w.b, parts, part.p, base, top, color, cap)
}

function sign(w: Wall, owned: MeshLambertMaterial[], label: string, ink: string,
  u: number, bottom: number, width: number, height: number, out = 0.14) {
  if (typeof document === 'undefined') return
  const key = lettering(w.b, 'mission-' + label, label, ink)
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, u - width / 2, bottom, width, height, out)
}

// The landing needs a solid top but no wall collider across the last riser.
function stoop(w: Wall, u: number, width: number, floor: number, run: number, near: boolean,
  access: Access | undefined, color: number) {
  w.ledge(color, u, floor - 1, width, 2, 1.1, 0.55)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, 0.55), width, 0.2, 1.1, w.yaw))
  portalSteps(panel(w, u - width / 2, u + width / 2, 1.1), floor, run, near, access, [], color)
}

function church(b: Batch, lot: Building, near: boolean, access?: Access) {
  const w = new Wall(b, ...lot.p[4], ...lot.p[5])
  const parts: Part[] = []
  const pink = 0xecdcd7, trim = 0xfff7ea, glass = 0x313852, tile = 0x69676b
  const u = w.len / 2
  shell(b, parts, lot.p, 27, 35.08, pink)
  ridge(w, 0, w.len, 35.08, 42.06, 12.9, tile, pink, false)
  // The nave drops to a low cross wing and a short, narrow rear gable.
  for (let j = 0; j < 9; j++)
    parts.push(volume(w, u, -6.45, w.len * (9 - j) / 9, 12.9, 35.08, 35.08 + 6.98 * (j + 1) / 9))
  ridge(panel(w, 0, w.len, -12.9), 0, w.len, 35.08, 37.84, 6.4, tile, pink, true)
  parts.push(volume(w, u, -16.1, w.len, 6.4, 35.08, 37.84))
  const rear = new Wall(b, ...lot.p[0], ...lot.p[1])
  ridge(rear, 0, rear.len, 35.08, 37.75, 5.8, tile, pink, false)
  parts.push(volume(rear, rear.len / 2, -2.9, rear.len, 5.8, 35.08, 37.75))
  for (const side of [-1, 1]) {
    const x = u + side * (u - 1.35)
    const high = side < 0 ? 42.19 : 38.76
    block(w, parts, x, 2.7, 0.67, 2.94, 27, high, pink, tile)
    for (const offset of [-1.24, 1.24])
      w.ledge(trim, x + offset, high - (high - 28) / 2, 0.22, high - 28, 0.21, 0.73)
    for (const y of [31.44, 36.06, high]) w.ledge(trim, x, y, 2.88, 0.17, 0.36, 0.74)
    arch(w, x, 31.77, 0.51, 2.17, 0.81, 0.71, trim, glass, true)
    w.ledge(trim, x, 32.93, 1, 0.067, 0.05, 0.76)
    w.ledge(trim, x, 32.91, 0.045, 2.3, 0.05, 0.76)
    if (near) for (let j = 0; j < 24; j++)
      w.face('flat', 0xcebbb6, x - 1.17, 29.58 + j * 0.27, 2.34, 0.017, 0.69)
    if (side > 0) {
      roundel(w, x, 37.44, 0.53, 20, 0.71)
      for (let i = 0; i < 8; i++)
        b.rod(trim, w.pt(x, 37.44, 0.77), w.pt(x + 0.52 * Math.cos(i * Math.PI / 4), 37.44 + 0.52 * Math.sin(i * Math.PI / 4), 0.77), 0.062)
      continue
    }
    for (const offset of [-0.38, 0.38]) arch(w, x + offset, 36.73, 0.29, 1.14, 0.54, 0.71, trim, glass, true)
    arch(w, x, 39.31, 0.86, 1.14, 1.04, 0.71, trim, iron, true)
    if (near) for (let j = 0; j < 9; j++) w.ledge(trim, x, 39.44 + j * 0.14, 1.64, 0.051, 0.1, 0.76)
    w.ledge(trim, x, 40.26, 0.13, 2, 0.16, 0.76)
    const peak = w.pt(x, 47.25, -0.8)
    const corners = volume(w, x, -0.8, 2.86, 3, 42.19, 47.25).p
    const base = corners.map(([x, z]) => [x, high, z] as [number, number, number])
    for (let j = 0; j < 4; j++) {
      b.triangle('flat', 0xb8b6ae, base[j], base[(j + 1) % 4], peak)
      b.rod(trim, base[j], peak, 0.093)
    }
    for (let k = 0; k < 6; k++) parts.push(volume(w, x, -0.8, 2.86 * (6 - k) / 6, 3 * (6 - k) / 6, high, high + (47.25 - high) * (k + 1) / 6))
  }
  arch(w, u, 33.51, 1.47, 2.68, 1.87, 0.22, trim, glass, true)
  for (const x of [-0.5, 0.5]) w.ledge(trim, u + x, 35.49, 0.074, 3.96, 0.08, 0.27)
  for (const y of [34.32, 35.2, 36.13]) w.ledge(trim, u, y, 2.9, 0.08, 0.09, 0.27)
  if (near) for (let j = 0; j < 34; j++)
    w.face('flat', 0xc7b5aa, 2.7, 29.33 + j * 0.27, w.len - 5.4, 0.019, 0.2)
  for (const side of [-1, 1]) {
    b.rod(trim, w.pt(u, 42.06, 0.22), w.pt(u + side * 4.6, 36.75, 0.22), 0.24)
    w.ledge(trim, u + side * 1.24, 30.95, 0.2, 3.69, 0.35, 0.54)
    w.face('flat', 0xcec2b8, u + side * 0.5 - 0.49, 29.6, 0.98, 2.68, 0.24)
    for (const x of [-0.21, 0.21]) for (let j = 0; j < 3; j++)
      w.ledge(trim, u + side * 0.5 + x, 30.04 + j * 0.84, 0.34, 0.71, 0.05, 0.28)
  }
  ridge(w, u - 1.54, u + 1.54, 32.53, 34.32, 0.05, trim, pink, false, 1.05)
  w.ledge(trim, u, 32.45, 2.72, 0.2, 0.77, 0.38)
  stoop(w, u, 2.84, 29.61, 1.02, near, access, 0xaaa39c)
  return recordProfile(lot, parts)
}

// The street camera faces the recessed school gate between edges 31 and 35.
function school(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p, parts: Part[] = []
  const salmon = 0xcf847e, red = 0x974e51, blue = 0x758599, navy = 0x26344f
  shell(b, parts, p, 11.5, 21.74, salmon, 0xaca7a2)
  const gate = new Wall(b, ...p[33], ...p[34])
  const u = gate.len / 2
  gate.face('flat', 0x3e2a35, 0, 17.15, gate.len, 2.8, 0.05)
  gate.face('flat', 0x85686e, u + 0.12, 17.4, 2.47, 0.59, 0.09)
  block(gate, parts, u, gate.len, 3.25, 0.25, 13.1, 17.54, 0xb76e6b)
  arch(gate, u, 13.66, 1.98, 2.53, 0.74, 3.31, blue, navy)
  gate.ledge(blue, u, 16.18, 3.96, 0.12, 0.1, 3.37)
  gate.ledge(blue, u, 15.29, 0.11, 3.24, 0.1, 3.37)
  if (near) {
    sign(gate, owned, 'GEORGE R. MOSCONE ELEMENTARY SCHOOL', '#392334', u, 17.02, 6.24, 0.41, 3.33)
    for (let i = -15; i <= 15; i++) gate.ledge(0x384967, u + i * 0.12, 14.97, 0.043, 2.33, 0.07, 3.36)
  }
  for (const i of [31, 35, 39, 0, 1, 14, 18]) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    const n = Math.floor(w.len / 6.2)
    const span = w.len / n
    w.ledge(red, w.len / 2, 20.33, w.len, 1.33, 0.16)
    w.ledge(red, w.len / 2, 14.02, w.len, 1.36, 0.14)
    for (let j = 0; j < n; j++) {
      const x = span * (j + 0.5)
      if (i === 35 && j === 0) continue
      if (i === 31 && j === n - 1) {
        w.face('flat', navy, x - 1.69, 18.43, 0.95, 0.9, 0.05)
        if (near) for (let k = 0; k < 3; k++) w.ledge(blue, x - 1.35, 16.81 + k * 0.17, 4.4, 0.05, 0.13)
        continue
      }
      windowPane(w, x, 18.1, span * 0.59, 1.49, 3, 0, red)
      windowPane(w, x, 15.11, span * 0.46, 1.08, 3, 0, red)
    }
  }
  block(gate, parts, -10.25, 15.78, -0.05, 30.91, 21.74, 24.47, salmon)
  block(gate, parts, 10.86, 8.62, 3.17, 7.4, 21.74, 24.63, salmon, red)
  const left = new Wall(b, ...p[31], ...p[32])
  block(left, parts, left.len - 1.34, 2.68, 0.15, 1.6, 12.99, 19.44, blue)
  const right = new Wall(b, ...p[35], ...p[36])
  for (const x of [1.08, 7.65]) {
    block(right, parts, x, 2.16, 0.26, 1.21, 13.12, 22.97, blue)
    right.ledge(0x9da7b8, x, 15.76, 2.15, 2.95, 0.05, 0.3)
    right.ledge(red, x, 13.86, 2.16, 0.92, 0.09, 0.29)
  }
  right.ledge(salmon, 4.38, 21.92, 4.5, 1.73, 0.2)
  for (let j = -1; j <= 1; j++) {
    right.face('flat', navy, 3.74 + j * 1.5, 19.11, 1.31, 1.62, 0.17)
    right.face('flat', navy, 3.97 + j * 1.5, 15.37, 0.86, 1.03, 0.15)
  }
  return recordProfile(lot, parts)
}

// Corner tower above the two lower tiled roof strips along the bank.
function bank(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const w = new Wall(b, ...lot.p[0], ...lot.p[1]), side = new Wall(b, ...lot.p[1], ...lot.p[2])
  const parts: Part[] = []
  const cream = 0xe3d5b7, terra = 0x985438, tile = 0xa04b32
  shell(b, parts, lot.p, 22, 28.51, cream)
  const tower = w.len - 3.31
  block(w, parts, tower, 6.62, 0.04, 6.24, 28.51, 32.19, cream)
  const peak = w.pt(tower, 33.78, -3.1)
  const corners = volume(w, tower, -3.1, 8.32, 7.92, 32.19, 33.78).p
  for (let j = 0; j < 4; j++) {
    const [x, z] = corners[j], [x1, z1] = corners[(j + 1) % 4]
    b.triangle('flat', tile, [x, 32.19, z], [x1, 32.19, z1], peak)
    b.rod(terra, [x, 32.19, z], peak, 0.17)
    b.rod(iron, [x, 32.19, z], [x1, 32.19, z1], 0.19)
    parts.push(volume(w, tower, -3.1, 8.32 - j * 2, 7.92 - j * 1.96, 32.19, 32.19 + (j + 1) * 1.59 / 4))
  }
  for (const face of [w, side]) {
    const front = face === w
    const l = front ? 0.9 : 6.21, r = front ? tower - 3.28 : face.len
    const x = front ? tower : 3.1
    block(face, parts, (l + r) / 2, r - l, 0, 3.1, 28.51, 29.49, cream)
    ridge(face, l, r, 29.49, 30.77, 3.1, tile, cream, true, 0.32)
    parts.push(volume(face, (l + r) / 2, -1.55, r - l, 3.1, 29.49, 30.77))
    face.ledge(terra, face.len / 2, 23.63, face.len, 1.29, 0.24)
    face.ledge(0xc6b595, face.len / 2, 26.36, face.len, 0.13, 0.19)
    arch(face, x, 23.03, 1.94, 2.83, 1.62, 0.17, cream, 0x302a28)
    entry(face, x, 2.49, 2.73, iron, 0.18)
    arch(face, x, 29.22, 0.91, 0.66, 0.9, 0.16, cream, 0x5f5249)
    for (let j = -3; j <= 3; j++) face.ledge(cream, x + j * 0.21, 29.8, 0.08, 1.2, 0.06, 0.21)
    face.ledge(cream, x, 29.1, 3.08, 0.21, 0.66, 0.32)
    if (near) sign(face, owned, 'CHASE', '#343c46', x, 27.62, 4.21, 0.89)
    for (const a of front ? [6.12, 11.19] : [9.06, 14.37, 19.68]) {
      arch(face, a, 23.63, 2.07, 2.59, 1.86, 0.17, cream, 0x46555a)
      face.ledge(iron, a, 25.79, 0.11, 4.41, 0.1, 0.21)
      face.ledge(iron, a, 26.25, 4.15, 0.11, 0.1, 0.21)
    }
  }
  block(w, parts, 0.55, 1.1, 0.13, 2.97, 28.52, 31.03, cream)
  return recordProfile(lot, parts)
}

function drugstore(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const w = new Wall(b, ...lot.p[0], ...lot.p[1])
  const parts: Part[] = []
  const sand = 0xdedacb, red = 0xae2835
  shell(b, parts, lot.p, 20.6, 31.16, sand, 0xafaaa1)
  const u = w.len / 2
  block(w, parts, u, 13.5, -0.09, 37.5, 31.16, 31.59, sand)
  for (const y of [25.01, 28.13, 29.37, 30.78]) w.ledge(0xc6c1b0, u, y, w.len, 0.11, 0.19)
  for (let j = 0; j < 5; j++) {
    const x = 2.83 + 5.39 * j
    w.ledge(red, x, 22.37, 5.29, 0.99, 0.17)
    shopWindow(w, x, 5.29, 22.78, 25, 4, red)
    windowPane(w, x, 28.1, 4.73, 1.21, 3, 0, ivory)
    if (near) for (let k = 0; k < 4; k++)
      w.face('flat', [0x729aa1, 0x448f96, 0x78aeb5][(k + j) % 3], x - 2.53 + k * 1.32, 22.89, 1.15, 1.31, 0.12)
  }
  entry(w, 2.91, 2.49, 2.95, red, 0.17)
  if (near) {
    sign(w, owned, 'Walgreens', '#ad1728', 5.28, 26.28, 9.25, 1.38)
    sign(w, owned, 'PHARMACY', '#ad1728', 6.66, 25.6, 5.33, 0.68)
    sign(w, owned, '1-HR PHOTO', '#ad1728', 19.38, 25.62, 4.6, 0.75)
  }
  return recordProfile(lot, parts)
}

function workshop(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const w = new Wall(b, ...lot.p[4], ...lot.p[5])
  const parts: Part[] = []
  const gray = 0x515458, burgundy = 0x702c29
  shell(b, parts, lot.p, 20, 26.92, gray)
  block(w, parts, w.len / 2, w.len, 0.04, 0.38, 26.92, 27.61, gray)
  ridge(panel(w, 0, w.len, -3.54), 0, w.len, 26.92, 28.65, 15.21, 0x787777, gray, false)
  for (let j = 0; j < 7; j++) parts.push(volume(w, w.len / 2, -11.145, w.len * (7 - j) / 7, 15.21, 26.92, 26.92 + 1.73 * (j + 1) / 7))
  for (const x of [6.41, 12.23]) windowPane(w, x, 23.35, 2.48, 1.19, 2)
  for (const x of [1.61, 9.06, 15.24]) {
    const width = x === 1.61 ? 2.09 : 1.07
    w.face('flat', ivory, x - width / 2, 22.83, width, 1.98, 0.03)
    w.face('flat', 0x232428, x - width / 2 + 0.11, 22.83, width - 0.22, 1.87, 0.06)
    if (x === 1.61) w.ledge(ivory, x, 23.77, 0.07, 1.89, 0.09, 0.1)
    stoop(w, x, width + 0.42, 22.86, 2.02, near, access, burgundy)
    for (const side of [-1, 1]) {
      const end = x + side * (width / 2 + 0.25)
      block(w, parts, end, 0.12, 3.12, 3.1, 20, 23.16, burgundy)
      b.rod(burgundy, w.pt(end, 23.92, 1.06), w.pt(end, 23.17, 3.12), 0.096)
    }
  }
  if (near) sign(w, owned, 'B L O M B E R G', '#edb76a', 5.38, 25.41, 8.66, 1.01)
  return recordProfile(lot, parts)
}

function factory(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const p = lot.p, w = new Wall(b, ...p[3], ...p[0])
  const blue = 0x364762, cool = 0xa3a9ab
  shell(b, parts, p, 6.7, 21.11, cool)
  block(w, parts, 9.04, 6.53, -0.1, 5.2, 21.11, 24.56, cool)
  for (const i of [0, 2, 3]) {
    const side = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    const count = Math.round(side.len / 6.1), span = side.len / count
    for (let k = 0; k < count; k++) {
      if (i === 3 && k === 1) continue
      const x = span * (k + 0.5)
      for (let j = 0; j < 3; j++) {
        const y = 8.12 + 4.31 * j
        side.face('flat', blue, span * k + 0.14, y - 1.14, span - 0.28, 4.31, 0.03)
        windowPane(side, x, y, span - 0.32, 3.16, near ? 7 : 3, 0.04, cool)
        if (near) side.ledge(cool, x, y + 1.06, span - 0.36, 0.054, 0.04, 0.12)
      }
    }
  }
  w.ledge(blue, w.len / 2, 20.58, w.len, 1.17, 0.18)
  w.ledge(blue, w.len / 2, 7.72, w.len, 0.89, 0.18)
  return recordProfile(lot, parts)
}

export function missionFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { id, p } = lot
  if (id === '0014689' && p.length === 8 && p[0][0] === -1979.09) return church(b, lot, near, access)
  if (id === '0000320' && p.length === 40 && p[0][0] === -894.75) return school(b, lot, near, owned)
  if (id === '0006904' && p.length === 4 && p[0][0] === -1531.66) return bank(b, lot, near, owned)
  if (id === '0002718' && p.length === 4 && p[0][0] === -1499.2) return drugstore(b, lot, near, owned)
  if (id === '0010926' && p.length === 6 && p[0][0] === -306.28) return workshop(b, lot, near, owned, access)
  if (id === '0001110' && p.length === 4 && p[0][0] === -870.85) return factory(b, lot, near)
}
