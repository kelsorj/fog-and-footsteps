import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, shell, point as onWall } from './houseDetails'
import { recordProfile } from './surveyLevels'

const stone = 0xb7a597, trim = 0xe7ded3, frame = 0xb3c2c6, glass = 0x506875, dark = 0x253239
// Local metres along Townsend and Second from the clipped corner.
function point(u: number, v: number): Point {
  return [1441.52 + 0.81 * u + 0.586 * v, 1510.16 - 0.586 * u + 0.81 * v]
}

function windows(w: Wall, top: number, near: boolean, corner: boolean, street: boolean) {
  // At skyline distance one strip per floor replaces the internal window grids.
  if (!street && !near) {
    const rows = Math.round((top - 12.65) / 2.98)
    const pitch = (top - 12.65) / rows
    for (let i = 0; i < rows; i++) w.face('flat', glass, 0.45, 13.18 + pitch * i, w.len - 0.9, pitch * 0.6, 0.06)
    return
  }
  const n = corner ? 1 : Math.max(1, Math.round(w.len / 3.65))
  const pitch = w.len / n
  const floors = Math.round((top - 12.65) / 2.98)
  const step = (top - 12.92) / floors
  if (street) w.ledge(0x928478, w.len / 2, top - 0.1, w.len, 0.28, 0.54)
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * pitch
    const balcony = corner || (street && n >= 5 && (i === 2 || i === n - 3))
    const width = pitch * (balcony ? 0.94 : 0.61)
    if (near && street && !balcony && n >= 8 && (i === 3 || i === n - 4)) {
      const left = mid - width / 2, right = mid + width / 2
      w.ledge(trim, mid, (12.65 + top) / 2, width + 0.16, top - 12.65, 0.54, 0.26)
      for (let f = 0; f < floors; f++) {
        const y = 12.65 + step * f
        w.face('flat', glass, left, y + 0.21, width, step - 0.42, 0.54)
        for (const u of [left + width / 4, right - width / 4]) w.face('flat', trim, u, y + 0.2, 0.08, step - 0.4, 0.56)
        w.face('flat', frame, left, y + step * 0.72, width, 0.08, 0.57)
      }
      continue
    }
    if (street && !corner) w.face('flat', 0x93857a, i * pitch, 12.65, 0.19, top - 12.65, 0.035)
    for (let f = 0; f < floors; f++) {
      const y = 12.65 + step * f
      if (near && street) w.face('flat', trim, mid - width / 2 - 0.12, y + 0.24, width + 0.24, step - 0.36, 0.05)
      w.face('flat', balcony ? dark : glass, mid - width / 2, y + 0.36, width, step - 0.6, 0.075)
      if (!street) continue
      if (near && !balcony) {
        w.face('flat', frame, mid - width / 2, y + step * 0.71, width, 0.065, 0.1)
        w.face('flat', 0x6e8290, mid - width / 2, y + step * 0.71 + 0.07, width, step * 0.29 - 0.33, 0.094)
      }
      if (near) w.face('flat', frame, mid - 0.04, y + 0.36, 0.08, step - 0.6, 0.09)
      if (balcony && (near || corner)) {
        const out = corner ? 1.12 : 0.88
        w.ledge(stone, mid, y, width, 0.18, out + 0.12, out / 2)
        w.face('flat', 0x44555c, mid - width / 2, y + 0.08, width, 0.93, out)
        if (near) {
          for (const sign of [-1, 1]) {
            const x = mid + sign * width / 2
            const side = new Wall(w.b, ...onWall(w, x, 0), ...onWall(w, x, out))
            side.face('flat', 0x44555c, 0, y + 0.08, out, 0.93)
            side.face('flat', frame, 0, y + 0.98, out, 0.05)
          }
          w.ledge(frame, mid, y + 1, width, 0.06, 0.075, out)
          for (const x of [-0.5, 0, 0.5]) w.face('flat', frame, mid + x * width - 0.026, y, 0.052, 1, out + 0.02)
        }
      }
    }
  }
}

function frontage(w: Wall, second: boolean, corner: boolean, near: boolean) {
  const n = corner ? 1 : Math.round(w.len / 5)
  const pitch = w.len / n
  if (near) w.face('brick', 0xe0bda9, 0, 3, w.len, 9.5, 0.026, [0, 0, w.len / 3, 3.2])
  for (const y of [10.97, 11.94, 12.56]) w.ledge(y > 12 ? stone : 0xc7aba0, w.len / 2, y, w.len, 0.18, 0.32)
  for (let i = 0; i < n; i++) {
    const x = pitch * (i + 0.5)
    const grade = w.b.at(...onWall(w, x, 0))
    const townhouse = second && (i > 0 || w.len < 60)
    const base = grade + (townhouse ? 0.83 : 0.26)
    const garage = !second && !corner && (i === 4 || i === 5)
    const width = pitch * (garage ? 0.84 : 0.68)
    const h = (garage ? 9.7 : 10.46) - base
    w.face('flat', second ? trim : dark, x - width / 2 - 0.11, base, width + 0.22, h + 0.15, 0.07)
    w.face('flat', garage ? 0x48494c : glass, x - width / 2, base, width, h, 0.1)
    if (!near) continue
    if (garage) {
      w.ledge(stone, x, 9.84, width + 0.44, 0.36, 0.3, 0.14)
      for (const sign of [-1, 1]) w.ledge(stone, x + sign * (width / 2 + 0.12), base + h / 2, 0.24, h, 0.32, 0.16)
      for (let j = 1; j < 11; j++) w.face('flat', dark, x - width / 2, base + h * j / 11, width, 0.04, 0.12)
      continue
    }
    if (townhouse) {
      const door = i % 3 === 2
      const span = pitch - 0.03
      w.ledge(0x8a5040, x, base - 0.57, span, 1.08, 1.72, 0.86)
      w.ledge(stone, x, base, span, 0.12, 1.76, 0.88)
      if (door) {
        w.face('flat', trim, x - 1.15, base, 2.3, 2.82, 0.19)
        for (const sign of [-1, 1]) w.face('flat', dark, x + sign * 0.515 - 0.46, base + 0.12, 0.92, 2.27, 0.22)
        for (let j = 0; j < 4; j++) w.ledge(stone, x, base - 0.56 - j * 0.1, 2.32, 0.84 - j * 0.2, 0.27, 1.88 + j * 0.27)
      } else {
        w.ledge(0x6e473b, x, base + 0.18, span, 0.36, 0.23, 1.61)
        for (const dy of [0.39, 1.14]) w.ledge(dark, x, base + dy, span, 0.05, 0.06, 1.61)
        for (let j = 0; j < 22; j++) w.face('flat', dark, x + (j / 22 - 0.5) * span, base + 0.38, 0.035, 0.78, 1.61)
        w.ledge(stone, x, 10.72, width + 0.48, 0.34, 0.53, 0.22)
      }
    } else {
      if (!second && !corner && i >= 6 && i < 10) {
        w.face('flat', dark, x - pitch / 2 + 0.2, 10.53, pitch - 0.4, 1.1, 0.24)
        for (let j = 0; j < 6; j++) w.face('flat', 0x424444, x - pitch / 2 + 0.2, 10.6 + 0.17 * j, pitch - 0.4, 0.06, 0.26)
      }
      if (corner || (!second && i >= n - 2)) {
        w.ledge(dark, x, 9.16, width + 0.7, 0.26, 0.96, 0.45)
        w.ledge(dark, x, 10.56, width + 0.39, 0.49, 0.34, 0.2)
        if (corner) {
          w.face('flat', dark, x - 1.24, base, 2.48, 3.11, 0.18)
          for (const dx of [-1.12, 0.07]) w.face('flat', glass, x + dx, base + 0.12, 1.05, 2.63, 0.19)
        }
      }
    }
    const tint = second ? trim : dark
    for (const dx of [-1, 1]) w.face('flat', tint, x + dx * width / 6, base, 0.09, h, 0.14)
    w.face('flat', tint, x - width / 2, base + h * 0.57, width, 0.12, 0.15)
  }
}

export function townsendTowers(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0000294' || p.length !== 27 || p[6][0] !== 1444.78 || p[6][1] !== 1507.75) return
  const parts: Part[] = []
  shell(b, parts, p, 3, 12.65, 0x8f5246)
  for (const i of [5, 6, 7, 8]) frontage(new Wall(b, ...p[i], ...p[i+1]), i >= 7, i === 6, near)
  // CA_SanFrancisco_1_B23 roof returns separate the corner, both high
  // wings and the lower rear ranges above the common masonry base.
  function wing(plan: Point[], top: number, streets: number[], corner = -1) {
    shell(b, parts, plan, 12.65, top, stone, 0xaaa8a4)
    for (let i = 0; i < plan.length; i++) {
      const w = new Wall(b, ...plan[i], ...plan[(i + 1) % plan.length])
      if (w.len > 2.7) windows(w, top, near, i === corner, streets.includes(i))
    }
  }
  const a = point(35.7, 0.87), c = point(35.7, 26.25)
  const d = point(-0.3, 34.8), e = point(25.6, 34.8)
  const f = point(-0.3, 70.9)
  const h = point(70.7, 1.9), j = point(70.7, 28.7)
  wing([a,p[6],p[7],d,e,p[17],p[18],c], 30.78, [0,1,2], 1)
  wing([h,a,c,...p.slice(19,24),j], 45.32, [0])
  wing([d,f,point(28.4,71.34),p[12],p[13],p[14],p[15],p[16],e], 48.48, [0])
  wing([f,p[8],p[9],p[10],p[11]], 27.68, [0,1])
  wing([p[5],h,j,p[23],p[24],point(67.7,41),point(81.6,41)], 27.58, [0])
  for (const [u,v,w,l,base,top] of [[39,8,25,10,45.32,49.9],[55,18,10,8,45.32,52],[7,43,14,15,48.48,53],[14,58,10,9,48.48,55]]) {
    shell(b, parts, [point(u,v),point(u,v+l),point(u+w,v+l),point(u+w,v)], base, top, 0x948d85)
  }
  return recordProfile(lot, parts)
}
