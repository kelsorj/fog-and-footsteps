import { Batch, type Building, type Point, type V, Wall } from './geometry'
import { measuredHeight, recordProfile } from './surveyLevels'

// Fort Winfield Scott, around the old parade ground. The survey rings
// start at different corners. Use the two short ends as a local frame.
// First vertex X, side count, end edges, ridge elevation, chimney U/V.
// Heights and stack locations from the 2023 USGS cloud in game meters.
type Survey = [number, number, number, number, number, number, number]
const barracks: Record<string, Survey> = {
  '0003293': [-5547.03, 20, 0, 14, 85.6, 22.4, -0.1],
  '0003309': [-5556.82, 20, 0, 14, 86.9, 22.5, -0.3],
  '0003313': [-5566.43, 20, 0, 14, 88.5, 22.5, -0.4],
  '0003328': [-5576.34, 20, 0, 14, 90.9, 22.7, -0.2],
  '0003358': [-5586.08, 20, 0, 14, 93.3, 23.0, -0.4],
  '0003300': [-5606.32, 20, 0, 14, 93.4, 22.8, -0.5],
  '0003321': [-5612.8, 20, 0, 14, 93.6, 21.9, -1.6],
  '0003285': [-5468.98, 18, 17, 5, 87.0, -22.5, 3.0],
  '0003383': [-5433.69, 12, 0, 6, 83.9, -23.6, 3.4],
  '0003373': [-5440.52, 20, 0, 14, 83.5, -24.1, 2.8],
}

const plaster = 0xeee8d9,
  limestone = 0xd3cbb9,
  iron = 0x4c504c,
  clay = 0x865d55

function opening(w: Wall, x: number, bottom: number, near: boolean, door = false) {
  const width = door ? 1.19 : 1.06
  const h = door ? 2.42 : 1.78
  const left = x - width / 2
  w.face('flat', 0x948973, left - 0.07, bottom - 0.05, width + 0.14, h + 0.14, 0.015)
  w.face('flat', door ? 0x797668 : 0x334045, left, bottom, width, h, 0.025)
  if (!near) return
  for (let i = 0; i <= 3; i++) {
    w.face('flat', limestone, left + ((width - 0.045) * i) / 3, bottom, 0.045, h, 0.045)
  }
  for (let i = 1; i <= 4; i++)
    w.face('flat', limestone, left, bottom + (h * i) / 4 - 0.045, width, 0.045, 0.047)
  w.ledge(limestone, x, bottom - 0.05, width + 0.23, 0.11, 0.19, 0.06)
  if (door) {
    w.face('flat', 0xbeb8a9, left + 0.05, bottom, width - 0.1, 1.99, 0.065)
    w.ledge(iron, x + 0.4, bottom + 1, 0.08, 0.16, 0.1, 0.09)
  }
}

function landing(w: Wall, center: number, y: number) {
  w.ledge(iron, center, y, 3.95, 0.1, 1.02, 0.46)
  for (const x of [-1.93, 0, 1.93]) w.ledge(iron, center + x, y + 0.5, 0.05, 1, 0.05, 0.94)
  for (const h of [0.53, 1]) {
    w.ledge(iron, center, y + h, 3.93, 0.05, 0.05, 0.94)
    for (const x of [-1.93, 1.93]) w.ledge(iron, center + x, y + h, 0.05, 0.05, 0.96, 0.46)
  }
}

function roofVent(w: Wall, eave: number) {
  const u = w.len / 2
  const left = w.pt(u - 1.32, eave + 0.65, 0.95)
  const right = w.pt(u + 1.32, eave + 0.65, 0.95)
  const peak = w.pt(u, eave + 1.4, 0.95)
  const back = w.pt(u, eave + 1.4, -2.1)
  w.ledge(limestone, u, eave + 0.34, 2.64, 0.62, 1.5, 0.2)
  w.b.triangle('flat', limestone, left, right, peak)
  w.b.triangle('flat', clay, left, peak, back)
  w.b.triangle('flat', clay, peak, right, back)
  w.b.triangle(
    'flat',
    iron,
    w.pt(u - 0.72, eave + 0.76, 0.97),
    w.pt(u + 0.72, eave + 0.76, 0.97),
    w.pt(u, eave + 1.16, 0.97),
  )
  w.b.rod(clay, left, peak, 0.14)
  w.b.rod(clay, peak, right, 0.14)
}

function serviceDoor(w: Wall, x: number, near: boolean, raised: boolean) {
  const [a, , b] = w.pt(x, 0, 0.34)
  const level = w.b.at(a, b) + (raised ? 0.74 : 0.11)
  opening(w, x, level, near, true)
  if (!near) return
  w.ledge(0x8f8a80, x, level - 0.56, 1.74, 1.1, 1.02, 0.46)
  if (raised) {
    for (const dx of [-0.84, 0.84]) {
      w.ledge(iron, x + dx, level + 0.46, 0.05, 0.94, 0.05, 0.92)
      w.ledge(iron, x + dx, level + 0.93, 0.05, 0.05, 0.96, 0.47)
    }
    for (const h of [0.44, 0.93]) w.ledge(iron, x, level + h, 1.73, 0.05, 0.05, 0.92)
  }
}

// Small service buildings among the trees. Use the dense roof returns rather
// than the canopy height. Only detail the openings visible from the street.
const sheds: Record<string, [end: number, rise: number, roof: number]> = {
  '0010058': [0, 1.36, 0x75695f],
  '0024315': [4, 1.38, 0xaa5138],
  '0141644': [1, 0.42, 0x686761],
  '0154317': [1, 1.06, 0x895341],
  '0158762': [1, 1.34, 0x6e7066],
  '0160274': [0, 0.85, 0x855144],
  '0160549': [2, 1.02, 0x74695c],
  '0161392': [1, 0.57, 0x5f615b],
}

function serviceBuilding(batch: Batch, lot: Building, near: boolean) {
  const { p, id } = lot
  const spec = sheds[id]
  if (!spec) return
  const height = measuredHeight(lot, 'Presidio')
  if (height === undefined) return
  const [end, rise, roof] = spec
  const base = Math.min(...p.map(([x, z]) => batch.at(x, z))) - 0.4
  const eave = lot.base + height - rise / 2
  const top = eave + rise
  const siding = id === '0024315' ? 0xc59972 : plaster
  const at = ([x, z]: Point): V => [x, eave, z]
  const peak = (a: Point, b: Point): V => [(a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2]
  const a = p[end],
    b = p[(end + 1) % p.length]
  let c = p[(end + 2) % p.length],
    d = p[(end + 3) % p.length]
  if (id === '0024315') {
    // The red shed at the fork has a narrow extension past the main gable.
    // Split on the actual long wall to keep the inside corner open.
    d = p[3]
    const side = new Wall(batch, ...p[0], ...b)
    const run = new Wall(batch, ...d, ...p[2])
    const t =
      ((p[2][0] - side.x) * run.dz - (p[2][1] - side.z) * run.dx) / (side.dx * run.dz - side.dz * run.dx)
    c = [side.x + t * side.dx, side.z + t * side.dz]
    batch.quad('flat', roof, at(c), at(p[0]), at(p[1]), at(p[2]))
  }
  const front = peak(a, b),
    back = peak(c, d)
  batch.triangle('flat', siding, at(a), at(b), front)
  batch.triangle('flat', siding, at(c), at(d), back)
  batch.quad('flat', roof, at(a), front, back, at(d))
  batch.quad('flat', roof, front, at(b), at(c), back)
  batch.rod(roof, front, back, 0.11)
  p.forEach((pt, i) => {
    const w = new Wall(batch, ...pt, ...p[(i + 1) % p.length])
    w.face('flat', siding, 0, base, w.len, eave - base, 0, undefined, 0.75)
    if (i !== end && i !== (end + 2) % p.length) w.ledge(roof, w.len / 2, eave - 0.08, w.len, 0.16, 0.32)
    if (id === '0154317' && i === 0) {
      const pitch = w.len / 3
      for (let j = 0; j < 3; j++) {
        const x = pitch * (j + 0.5)
        w.face('flat', iron, x - pitch * 0.46, base, pitch * 0.92, eave - base - 0.17, 0.02)
        w.face('flat', 0xdcd6c9, x - pitch * 0.43, base, pitch * 0.86, eave - base - 0.25, 0.03)
        if (near)
          for (let y = eave - 0.7; y > base; y -= 0.44)
            w.face('flat', 0xa7a095, x - pitch * 0.43, y, pitch * 0.86, 0.025, 0.04)
      }
    }
    if (id === '0160549' && i === end) {
      w.face('flat', 0x615d51, 0.22, eave - 1.99, w.len - 0.44, 1.77, 0.025)
      if (near)
        for (let j = 0; j < 10; j++)
          w.ledge(0x978f77, w.len / 2, eave - 1.91 + j * 0.17, w.len - 0.4, 0.09, 0.09, 0.06)
    }
    if (id === '0024315' && i === end) {
      w.face('flat', 0x84543d, 1.5, base, 1.6, eave - base - 0.22, 0.03)
      w.face('flat', iron, w.len - 3.1, eave - 1.6, 1.2, 1.24, 0.03)
    }
  })
  return recordProfile(lot, [{ p, base, top }])
}

export function fortScott(batch: Batch, lot: Building, near: boolean) {
  const record = barracks[lot.id]
  if (!record) return serviceBuilding(batch, lot, near)
  const [x, n, a, b, ridge, stack, offset] = record
  const { p } = lot
  if (p.length !== n || p[0][0] !== x) return
  const midpoint = (i: number, axis: number) => (p[i][axis] + p[(i + 1) % n][axis]) / 2
  const axis = new Wall(batch, midpoint(b, 0), midpoint(b, 1), midpoint(a, 0), midpoint(a, 1))
  if (Math.abs(axis.len - 50) > 1) return
  const point = (u: number, v: number, y: number) => axis.pt(u + axis.len / 2, y, v)
  const eave = ridge - 4.55
  const base = Math.min(...p.map(([x, z]) => batch.at(x, z))) - 0.6
  // The ridge is east of center in the north/south row. It ends sooner on
  // the chimney side, leaving a longer slope under the broad stack.
  const end = stack > 0 ? a : b
  const left = point(stack > 0 ? -19.6 : -18.4, 1.2, ridge)
  const right = point(stack > 0 ? 18.4 : 19.6, 1.2, ridge)
  const corners = [
    point(26, 10.15, eave),
    point(26, -10.15, eave),
    point(-26, -10.15, eave),
    point(-26, 10.15, eave),
  ]
  const [ne, nw, sw, se] = corners
  batch.triangle('flat', 0x89615a, ne, nw, right)
  batch.quad('flat', clay, nw, sw, left, right)
  batch.triangle('flat', 0x92675f, sw, se, left)
  batch.quad('flat', 0x94675f, se, ne, right, left)
  batch.rod(0x773523, left, right, 0.25)
  corners.forEach((corner, i) => {
    const next = corners[(i + 1) % 4]
    batch.rod(0x883e2c, corner, i === 0 || i === 1 ? right : left, 0.16)
    const down = ([x, y, z]: V): V => [x, y - 0.22, z]
    batch.quad('flat', 0x574233, down(corner), down(next), next, corner)
    batch.triangle('flat', 0x796550, down(next), down(corner), point(0, 0, eave - 0.22))
    if (near) {
      // Taper each course of tiles to the hip seams.
      const lerp = (v: V, peak: V, t: number): V => [
        v[0] + (peak[0] - v[0]) * t,
        eave + 0.018 + (ridge - eave) * t,
        v[2] + (peak[2] - v[2]) * t,
      ]
      const start = (t: number) => lerp(corner, i < 2 ? right : left, t)
      const finish = (t: number) => lerp(next, i === 0 || i === 3 ? right : left, t)
      const rows = i % 2 ? 26 : 19
      for (let j = 1; j < rows; j++) {
        const t = j / rows
        batch.quad('flat', 0x743d30, start(t), finish(t), finish(t + 0.005), start(t + 0.005))
      }
    }
  })
  const stackColor = lot.id === '0003383' ? 0x9db9ab : 0xddd6c6
  batch.box(stackColor, ...point(stack, offset, eave + 2.52), 1.18, 5.14, 1.95, axis.yaw)
  batch.box(limestone, ...point(stack, offset, ridge + 0.55), 1.28, 0.16, 2.05, axis.yaw)

  for (let i = 0; i < n; i++) {
    const w = new Wall(batch, ...p[i], ...p[(i + 1) % n])
    w.face('flat', plaster, 0, base, w.len, eave - base, 0, undefined, 0.78)
    w.face('flat', limestone, 0, base, w.len, Math.max(0.1, eave - base - 7.15), 0.008)
    if (w.len < 2.1) continue
    if (i === a || i === b) {
      const service = i === end
      const vented = service && (lot.id === '0003313' || lot.id === '0003328')
      if (!service) roofVent(w, eave)
      const bays = service ? [0.14, 0.34, 0.78] : [0.17, 0.39, 0.61, 0.83]
      for (const u of bays) {
        const door = service && u === 0.34
        const x = u * w.len
        opening(w, x, eave - 2.76, near)
        if (door && !vented) serviceDoor(w, x, near, lot.id === '0003309')
        else {
          opening(w, x, eave - 6.35, near)
          if (door) w.face('flat', iron, x - 0.48, eave - 7.26, 0.96, 0.78, 0.03)
          if (lot.id === '0003358' && u === 0.83)
            w.face('flat', 0xac795c, x - 0.52, eave - 6.35, 1.04, 1.78, 0.065)
        }
      }
      if (near && vented) {
        const u = w.len * 0.61
        const rim = w.pt(u, eave - 3.17, 0.9)
        batch.rod(0xa79e90, w.pt(u, eave - 4.74), rim, 0.77)
        batch.rod(lot.id === '0003313' ? 0x231f1c : 0xa9a295, rim, w.pt(u, eave - 3.1, 1.02), 0.68)
        const x = 0.14 * w.len
        w.face('flat', 0x776d61, x - 0.48, eave - 8.49, 0.96, 0.93, 0.025)
        for (let j = 0; j < 4; j++) w.ledge(iron, x - 0.39 + j * 0.26, eave - 8.03, 0.038, 0.94, 0.05, 0.05)
      }
    } else {
      const count = Math.max(1, Math.round(w.len / 3.32))
      for (let j = 0; j < count; j++) {
        const x = (w.len * (j + 0.5)) / count
        opening(w, x, eave - 2.76, near)
        opening(w, x, eave - 6.35, near)
      }
      if (near && w.len > 25) {
        for (const x of [2.45, w.len - 2.45]) landing(w, x, eave - 2.99)
      }
    }
    if (near && w.len > 9) {
      w.ledge(iron, 0.18, (base + eave) / 2, 0.085, eave - base, 0.09, 0.07)
      for (let x = 0.45; x < w.len; x += 1.12) w.ledge(0x7e7060, x, eave - 0.32, 0.105, 0.14, 0.68, 0.29)
    }
  }
  return recordProfile(lot, [{ p, base, top: ridge + 0.63 }])
}
