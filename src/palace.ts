// Palace of Fine Arts, modeled in metres against the six surveyed footprints.
// See the California landmark record linked in README for the architectural dimensions.
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { Batch, Wall, random, choose, type Elevation, type Finish, type V } from './geometry'
import { cx, cz, floor, water, shore, supports, wings, inLagoon } from './palaceSite'
import type { Walker } from './physics'
import { branch } from './trees'

const pi = Math.PI,
  tau = 2 * pi,
  eighth = pi / 4,
  halfSide = Math.tan(pi / 8)
const cream = 0xffe1ad,
  gold = 0xe4b47d,
  ochre = 0xcd9061,
  shade = 0x92563c
const radial = (angle: number, r: number, y: number): V => [r * Math.cos(angle), y, r * Math.sin(angle)]
const tangent = (b: Batch, a: number) => new Wall(b, 0, 0, Math.sin(a), -Math.cos(a))

// Each shaft shares the same tapered fluted profile. The capitals are built
// from successively projecting leaf courses, volutes and a square abacus.
function columns(b: Batch, root: T.Group, detail: boolean) {
  const shafts: { x: number; y: number; z: number; r: number; h: number; c: number }[] = []
  function add(x: number, z: number, base: number, top: number, r: number, red = false) {
    const c = red ? 0xc97958 : 0xedc998
    const post = (col: number, y: number, h: number, d: number) => b.post(col, x, y, z, h * r, d * r)
    if (!detail) {
      b.post(c, x, base, z, top - base, r * 2)
      b.box(gold, x, top - r * 0.5, z, r * 3, r, r * 3)
      return
    }
    b.box(ochre, x, base + 0.22 * r, z, 3.05 * r, 0.44 * r, 3.05 * r)
    post(cream, base + 0.4 * r, 0.22, 2.79)
    post(shade, base + 0.62 * r, 0.15, 2.38)
    post(gold, base + 0.77 * r, 0.27, 2.5)
    shafts.push({ x, y: base + r, z, r, h: top - base - 3.06 * r, c })
    post(cream, top - 2.13 * r, 0.22, 2)
    post(shade, top - 1.91 * r, 0.18, 1.93)
    post(ochre, top - 1.74 * r, 1.15, 2.16)
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10
      b.solid(
        'cone',
        gold,
        x + Math.cos(a) * 1.04 * r,
        top - 1.22 * r,
        z + Math.sin(a) * 1.04 * r,
        0.62 * r,
        1.24 * r,
        0.54 * r,
        -a,
      )
      b.solid(
        'ball',
        cream,
        x + Math.cos(a) * 1.21 * r,
        top - 0.77 * r,
        z + Math.sin(a) * 1.21 * r,
        0.48 * r,
        0.56 * r,
        0.48 * r,
      )
    }
    b.box(gold, x, top - 0.42 * r, z, 2.71 * r, 0.44 * r, 2.71 * r)
    b.box(cream, x, top - 0.12 * r, z, 3.1 * r, 0.25 * r, 3.1 * r)
  }
  function finish() {
    if (!shafts.length) return
    const shape = new T.CylinderGeometry(0.86, 1, 1, 80, 2, true)
    const p = shape.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const f =
        1 - 0.058 * (1 - Math.cos(20 * Math.atan2(p.getZ(i), p.getX(i)))) + 0.022 * (1 - 4 * p.getY(i) ** 2)
      p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f)
    }
    shape.computeVertexNormals()
    const mesh = new T.InstancedMesh(shape, b.materials.matte, shafts.length)
    const mat = new T.Matrix4()
    shafts.forEach(({ x, y, z, r, h, c }, i) => {
      mesh.setMatrixAt(i, mat.makeScale(r, h, r).setPosition(x, y + h / 2, z))
      mesh.setColorAt(i, new T.Color(c))
    })
    mesh.name = 'Fluted shafts'
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
  }
  return { add, finish }
}
type Order = ReturnType<typeof columns>

function ring(b: Batch, h: number, r: number, rise: number, delta: number, c: number, steps = 64) {
  const at = (i: number, t: number) => radial((i * tau) / steps, r + t * delta, h + t * rise)
  for (let i = 0; i < steps; i++)
    b.quad('flat', c, at(i + 1, 0), at(i, 0), at(i, 1), at(i + 1, 1), undefined, 0.8)
}

function dome(b: Batch, detail: boolean) {
  // Broad drum and a shallow exterior cap terminating 162 ft above the paving.
  ring(b, 37.4, 20.1, 1.25, 0.3, ochre)
  ring(b, 38.65, 20.4, 0.28, -0.1, cream)
  ring(b, 38.93, 20.3, 0.55, -0.7, shade)
  const cap = (i: number) => [39.48 + 9.9 * Math.sin((i * pi) / 2), 19.6 * Math.cos((i * pi) / 2)]
  const steps = detail ? 22 : 9
  for (let j = 0; j < steps; j++) {
    const [h, r] = cap(j / steps),
      [y, d] = cap((j + 1) / steps)
    ring(b, h, r, y - h, d - r, 0xb8b3a4, detail ? 80 : 32)
  }
  if (!detail) return
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 9; j++) {
      const [h, r] = cap(j / 10),
        [y, d] = cap((j + 1) / 10)
      b.rod(0xafa592, radial((i * tau) / 32, r, h + 0.04), radial((i * tau) / 32, d, y + 0.04), 0.113)
    }
  // Recessed polygonal coffers on the separate inner shell, visible from below.
  ring(b, 26.28, 16.85, 0, -2.86, ochre)
  ring(b, 26.05, 14, 1.35, -0.1, cream, 32)
  for (let j = 0; j < 6; j++) {
    const count = 32
    const point = (i: number, t: number, h = 0) =>
      radial((i * tau) / count, 13.9 * Math.cos((t * 1.31) / 6), 27.4 + 12.9 * Math.sin((t * 1.31) / 6) + h)
    for (let i = 0; i < count; i++) {
      const band = (inset: number, h: number) => [
        point(i + inset, j + inset, h),
        point(i + 1 - inset, j + inset, h),
        point(i + 1 - inset, j + 1 - inset, h),
        point(i + inset, j + 1 - inset, h),
      ]
      const rim = band(0, 0),
        inner = band(0.09, 0),
        deep = band(0.15, 0.3)
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4
        b.quad('flat', gold, rim[k], rim[n], inner[n], inner[k])
        b.quad('flat', k % 2 ? ochre : shade, inner[k], inner[n], deep[n], deep[k])
      }
      b.quad('flat', 0xb97655, deep[0], deep[1], deep[2], deep[3])
    }
  }
  ring(b, 39.83, 3.65, 0.46, -0.34, cream, 32)
  ring(b, 40.27, 3.45, 0, -3.45, 0xffedbb, 32)
}

function arch(w: Wall, detail: boolean) {
  const b = w.b,
    spring = 18.45,
    crown = 26.35,
    outer = 21.6,
    inner = 15.4
  const n = detail ? 28 : 10
  function curve(i: number, d: number, extra = 0) {
    const r = 4.45 + (d - inner) * 0.2 + extra
    return w.pt(-r * Math.cos((i * pi) / n), spring + r * Math.sin((i * pi) / n), d)
  }
  for (const d of [outer, inner]) {
    const span = d * halfSide,
      r = 4.45 + (d - inner) * 0.2
    for (const side of [-1, 1]) {
      const start = side > 0 ? r : -span
      w.face('flat', d === outer ? gold : ochre, start, -0.4, span - r, spring + 0.4, d, undefined, 0.55)
      w.face('flat', gold, start, spring, span - r, crown - spring, d)
      if (detail) {
        w.ledge(cream, ((span + r) / 2) * side, spring, span - r + 0.6, 0.7, 0.73, d)
        w.ledge(ochre, ((span + r) / 2) * side, spring - 0.58, span - r + 0.45, 0.48, 0.6, d)
      }
    }
    for (let j = 0; j < n; j++) {
      const a = curve(j, d),
        c = curve(j + 1, d)
      b.quad('flat', gold, a, c, [c[0], crown, c[2]], [a[0], crown, a[2]])
    }
  }
  for (const s of [-1, 1]) {
    const a = curve(s < 0 ? 0 : n, inner),
      c = curve(s < 0 ? 0 : n, outer)
    b.quad('flat', ochre, [a[0], -0.4, a[2]], [c[0], -0.4, c[2]], c, a, undefined, 0.5)
  }
  for (let j = 0; j < n; j++) {
    b.quad('flat', 0xc78c67, curve(j, outer), curve(j, inner), curve(j + 1, inner), curve(j + 1, outer))
    if (!detail) continue
    for (const [offset, width, col] of [
      [0, 0.18, shade],
      [0.18, 0.46, cream],
      [0.64, 0.24, ochre],
      [0.88, 0.13, cream],
    ]) {
      const a = outer + 0.2 + offset * 0.21
      b.quad(
        'flat',
        col,
        curve(j, a, offset),
        curve(j + 1, a, offset),
        curve(j + 1, a, offset + width),
        curve(j, a, offset + width),
      )
    }
    if (j % 2 === 0)
      for (let k = 0; k < 3; k++) {
        const d = inner + 2 * k + 0.25
        b.quad(
          'flat',
          shade,
          curve(j + 0.14, d, -0.06),
          curve(j + 1.86, d, -0.06),
          curve(j + 1.86, d + 1.7, -0.06),
          curve(j + 0.14, d + 1.7, -0.06),
        )
      }
  }
  const belt = (y: number, h: number, d: number, c: number) => {
    const span = d * halfSide
    w.face('flat', c, -span, y, span * 2, h, d, undefined, 0.77)
    b.quad(
      'flat',
      ochre,
      w.pt(-span, y, d),
      w.pt(span, y, d),
      w.pt(inner * halfSide, y, inner),
      w.pt(-inner * halfSide, y, inner),
    )
  }
  belt(26.3, 2.4, 22.5, ochre)
  belt(28.7, 1.2, 23, cream)
  belt(29.9, 6.7, 21.75, gold)
  belt(36.6, 1.08, 22.56, cream)
  belt(37.68, 0.45, 22.14, ochre)
  b.quad(
    'flat',
    gold,
    w.pt(-22.14 * halfSide, 38.13, 22.14),
    w.pt(22.14 * halfSide, 38.13, 22.14),
    w.pt(7, 38.13, 18),
    w.pt(-7, 38.13, 18),
  )
  if (!detail) return
  w.ledge(cream, 0, 24.86, 1.05, 2.27, 0.66, 22.22)
  w.ledge(shade, 0, 28.46, 18.75, 0.29, 0.32, 22.64)
  w.ledge(cream, 0, 26.45, 18.86, 0.41, 0.35, 22.61)
  // Deep framed attic reliefs and dentil cornice.
  w.ledge(ochre, 0, 33.25, 13.2, 5.45, 0.28, 21.92)
  for (const s of [-1, 1]) {
    w.ledge(cream, 0, 33.25 + s * 2.74, 13.6, 0.29, 0.44, 22.1)
    w.ledge(cream, s * 6.62, 33.25, 0.31, 5.3, 0.44, 22.1)
  }
  for (let i = -5; i <= 5; i++) {
    const h = 2.56 + 0.7 * Math.cos(i * 1.04),
      u = i * 1.12,
      lean = 0.28 * Math.sin(i * 1.31)
    const chest = 31.19 + h * 0.78
    b.solid('cone', gold, ...w.pt(u, 31.12 + h * 0.32, 22.1), 1.22, h * 0.72, 0.65)
    b.rod(gold, w.pt(u, 31.12 + h * 0.5, 22.16), w.pt(u + lean, chest, 22.15), 0.74)
    b.solid('ball', cream, ...w.pt(u + lean, chest + 0.54, 22.15), 0.53, 0.7, 0.58)
    for (const s of [-1, 1]) {
      b.rod(
        gold,
        w.pt(u + lean, chest, 22.25),
        w.pt(u + s * 0.68, chest + 0.63 * Math.sin(2 * i + s), 22.26),
        0.24,
      )
      b.rod(cream, w.pt(u + s * 0.43, 31.12, 22.24), w.pt(u + lean + s * 0.14, chest - 0.48, 22.34), 0.12)
    }
  }
  for (let i = -12; i <= 12; i++) w.ledge(gold, i * 0.69, 28.12, 0.32, 0.54, 0.43, 22.56)
}

function rotunda(b: Batch, order: Order, detail: boolean) {
  for (let k = 0; k < 8; k++) {
    arch(tangent(b, k * eighth), detail)
    const w = tangent(b, (k + 0.5) * eighth)
    w.ledge(ochre, 0, 2.35, 7.05, 5.7, 5.8, 23.44)
    w.ledge(cream, 0, 5.34, 7.46, 0.56, 6.43, 23.44)
    for (const s of [-1, 1]) {
      const [x, , z] = w.pt(1.78 * s, 0, 24.48)
      order.add(x, z, 5.6, 26.35, 1.25, true)
    }
    const [x, , z] = w.pt(0, 0, 15.15)
    order.add(x, z, 0, 18.25, 1.06)
    w.ledge(gold, 0, 27.55, 7.5, 2.5, 5.2, 23.93)
    w.ledge(cream, 0, 29, 8.04, 0.85, 5.58, 23.93)
    w.ledge(gold, 0, 33.22, 5, 7.75, 3.9, 23.86)
    w.ledge(cream, 0, 37.47, 5.78, 0.76, 4.44, 23.86)
    if (!detail) continue
    for (let j = 0; j < 6; j++) w.ledge(j === 0 ? cream : gold, 0, 0.4 + j * 0.77, 7.21, 0.7, 5.99, 23.44)
    w.ledge(shade, 0, 33.25, 3.6, 6.44, 0.2, 25.86)
    for (const sign of [-1, 1]) {
      w.ledge(cream, sign * 1.93, 33.25, 0.41, 6.88, 0.64, 25.88)
      b.solid('cone', gold, ...w.pt(sign * 0.76, 32.14, 26), 1.46, 3.81, 1.27)
      b.solid('ball', cream, ...w.pt(sign * 0.76, 34, 26), 1.3, 1.75, 1.15)
      b.solid('ball', cream, ...w.pt(sign * 0.76, 35.08, 26), 0.78, 1, 0.82)
      b.solid('ball', ochre, ...w.pt(sign * 1.71, 38.78, 25), 1.1, 1.62, 1.1)
      w.ledge(cream, sign * 1.71, 39.43, 1.07, 0.25, 1.07, 25)
    }
  }
  dome(b, detail)
}

function colonnades(b: Batch, order: Order, detail: boolean) {
  for (const side of [-1, 1]) {
    for (let i = 1; i < wings.length; i++) {
      const [x, z] = wings[i - 1],
        [u, v] = wings[i]
      const w = new Wall(b, x, side * z, u, side * v)
      w.ledge(gold, w.len / 2, 15.78, w.len + 0.1, 2.08, 2.39)
      w.ledge(cream, w.len / 2, 17.08, w.len + 0.24, 0.56, 3.02)
      if (detail) {
        w.ledge(cream, w.len / 2, 15.12, w.len, 0.32, 2.62)
        for (let j = 1; j < w.len; j += 0.64) w.ledge(ochre, j, 16.51, 0.38, 0.46, 2.72)
      }
    }
  }
  for (const p of supports.slice(8)) {
    const { x, z, yaw, w } = p
    if (w < 2) {
      order.add(x, z, -0.32, 14.85, 0.73)
      continue
    }
    b.box(ochre, x, 0.46, z, w, 1.94, w, yaw)
    b.box(cream, x, 1.46, z, w + 0.38, 0.48, w + 0.38, yaw)
    b.box(ochre, x, 17.97, z, w, 2.21, w, yaw)
    b.box(gold, x, 18.46, z, w + 0.22, 0.81, w + 0.22, yaw)
    b.box(cream, x, 19.29, z, w + 0.45, 0.45, w + 0.45, yaw)
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const a = x + (u * Math.cos(yaw) + v * Math.sin(yaw)) * (w / 2 - 1.08)
        const c = z + (v * Math.cos(yaw) - u * Math.sin(yaw)) * (w / 2 - 1.08)
        order.add(a, c, 1.7, 17, 0.79)
        if (detail) {
          // Draped figures around the planter boxes.
          b.solid('cone', cream, a + (a - x) * 0.36, 18.4, c + (c - z) * 0.36, 1.24, 3.62, 1.24, yaw)
          b.solid('ball', gold, a + (a - x) * 0.29, 20.24, c + (c - z) * 0.29, 0.86, 0.94, 0.86)
        }
      }
  }
}

function exhibitionHall(b: Batch, detail: boolean) {
  const count = detail ? 44 : 20
  const at = (j: number, r: number, y: number): V => {
    const a = (j / count - 0.5) * 2.1
    return [62 - r * Math.cos(a), y, r * Math.sin(a)]
  }
  for (let i = 0; i < count; i++) {
    for (const r of [115, 157]) {
      const [x, , z] = at(i, r, 0),
        [u, , v] = at(i + 1, r, 0)
      const w = r === 115 ? new Wall(b, x, z, u, v) : new Wall(b, u, v, x, z)
      w.face('flat', 0xd9af80, 0, -1, w.len, 11.55, 0, undefined, 0.63)
      if (!detail) continue
      w.ledge(cream, w.len / 2, 10.36, w.len + 0.14, 0.4, 0.6)
      w.ledge(gold, 0, 4.75, 0.56, 11, 0.74)
      if (i % 4 === 0) {
        w.ledge(cream, w.len / 2, 3.45, 4.55, 7.3, 0.26)
        w.ledge(0x426665, w.len / 2, 3.15, 3.89, 6.9, 0.34)
        w.ledge(0x294744, w.len / 2, 3.15, 0.09, 6.9, 0.41)
      } else w.ledge(0x57716a, w.len / 2, 7.82, 3.8, 1.92, 0.16)
    }
    for (let q = 0; q < 6; q++) {
      const roof = (i: number, q: number) => at(i, 115 + q * 7, 10.45 + 3.7 * Math.sin((q * pi) / 6))
      b.quad(
        'flat',
        q % 2 ? 0x9f9789 : 0xa9a494,
        roof(i, q),
        roof(i, q + 1),
        roof(i + 1, q + 1),
        roof(i + 1, q),
      )
    }
  }
  for (const end of [0, count]) {
    b.quad('flat', gold, at(end, 115, -1), at(end, 157, -1), at(end, 157, 10.5), at(end, 115, 10.5))
    for (let j = 0; j < 6; j++) {
      const a = 115 + 7 * j
      b.quad(
        'flat',
        gold,
        at(end, a, 10.45),
        at(end, a + 7, 10.45),
        at(end, a + 7, 10.45 + 3.7 * Math.sin(((j + 1) * pi) / 6)),
        at(end, a, 10.45 + 3.7 * Math.sin((j * pi) / 6)),
      )
    }
  }
}

// Shore planting, cypresses behind the colonnades and spreading willow crowns.
function gardens(b: Batch, detail: boolean) {
  const r = random(1915)
  const green = [0xadbd7d, 0xc5bb84, 0xd0da93, 0x8cab65, 0x78904d]
  const base = (x: number, z: number) => b.at(cx + x, cz + z) - floor
  if (detail) {
    const leaves = branch()
    leaves.emissive.setHex(0x232807)
    b.materials.leaves = leaves
  }
  function spray(x: number, y: number, z: number, d: number, color: number) {
    if (!detail) {
      b.solid('ball', color, x, y, z, d * 1.6, d * 1.9, d * 1.6)
      return
    }
    for (let i = 0; i < 7; i++) {
      const theta = r() * tau,
        a = Math.cos(theta) * d,
        c = Math.sin(theta) * d,
        dx = (r() - 0.5) * d,
        dz = (r() - 0.5) * d
      const v = (s: number, t: number): V => [
        x + dx + a * s,
        y + d * (t + r() * 0.24),
        z + dz + c * s + t * d * 0.29,
      ]
      b.quad('leaves', color, v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), undefined, 0.49)
    }
  }
  function tree(x: number, z: number, h: number, slim = false) {
    if (inLagoon(cx + x, cz + z)) return
    const y = base(x, z)
    if (detail) b.solid('cone', 0x755540, x, y + h * 0.36, z, h * 0.058, h * 0.8, h * 0.058)
    for (let j = 0; j < (detail ? 14 : 3); j++) {
      const a = j * 2.4,
        t = r(),
        d = (slim ? 0.07 : 0.23) * h * t
      const u = x + d * Math.cos(a),
        v = z + d * Math.sin(a),
        k = y + h * (1 - (slim ? 0.65 : 0.42) * t)
      if (detail) b.rod(0x71513c, [x, y + h * 0.35, z], [u, k, v], h * 0.022, 'matte', 'cone')
      spray(
        u,
        k,
        v,
        h * (slim ? 0.14 : 0.214) * (detail ? 1 : 1.25),
        choose(slim ? [0x60825e, 0x8c9957, 0x648c45] : green, r),
      )
    }
  }
  for (const s of [-1, 1]) {
    for (const [x, z, h] of [
      [-41, 22, 21],
      [-37, 37, 24],
      [-33, 45, 19],
      [-21, 68, 20],
      [-9, 82, 19],
      [4, 94, 20],
      [16, 116, 16],
      [32, 117, 17],
      [39, 112, 13],
    ]) {
      tree(x, s * z, h * (0.93 + r() * 0.18), true)
    }
    for (const [x, z, h] of [
      [15, 35, s === 1 ? 14 : 11],
      [8, 36, 9],
      [-10, 33, 12],
      [24, 72, 9],
      [33, 91, 17],
      [39, 103, 10],
      // The north bank narrows against Jefferson Street.
      s < 0 ? [91, 113, 13] : [74, 124, 13],
      [106, 78, 10],
      [113, 45, 14],
      [117, 30, 9],
    ])
      tree(x, z * s, h * (0.89 + 0.19 * r()))
    for (let j = 0; j < 8; j++) tree(19 + r() * 8, s * (17 + r() * 5), 4 + r() * 3)
    // Irregular pendulous branches at the water's edge.
    if (detail) {
      const x = 24,
        z = s * 19
      for (let i = 0; i < 68; i++) {
        const a = i * 2.4,
          d = 3.2 + r() * 2.8,
          h = (s === 1 ? 8.4 : 10.8) - d * 0.36 + r() * 1.5
        const u = x + Math.cos(a) * d,
          v = z + Math.sin(a) * d
        if (i % 4 === 0) b.rod(0x6b5039, [x, 2.68, z], [u, h, v], 0.18, 'matte', 'cone')
        const n = 1 + Math.floor(r() * 4)
        for (let k = 0; k < n; k++) spray(u, h - k * 1.27, v, 1.32, choose(green, r))
      }
      b.solid('cone', 0x735337, x, 2.4, z, 0.57, 5.1, 0.57)
    }
  }
  for (let j = 0; j < shore.length; j++) {
    const [x, z] = shore[j]
    if ((Math.abs(z) < 15 && x > 70) || (x > 35 && j % 3)) continue
    const [a, c] = shore[(j + 1) % shore.length]
    const d = Math.hypot(c - z, a - x)
    for (let i = 0; i < (detail ? 4 : 1); i++) {
      const m = r(),
        u = x + (a - x) * m + (c - z) / d,
        v = z + (c - z) * m - (a - x) / d
      spray(u, base(u, v) + 0.36, v, 0.44 + r() * 0.74, choose(green, r))
    }
  }
}

// Project the game's existing plaster texture in site coordinates so ornament
// at different scales shares the same grain and stone patina.
function stone(materials: Finish, flat: boolean) {
  const m = new T.MeshStandardMaterial({
    vertexColors: flat,
    side: flat ? T.DoubleSide : T.FrontSide,
    roughness: 0.88,
  })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.stone = { value: (materials.stucco as T.MeshStandardMaterial).map }
    shader.vertexShader =
      'varying vec3 site;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 localPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        localPoint=instanceMatrix*localPoint;
      #endif
      site=localPoint.xyz;
      #include <project_vertex>
    `,
      )
    shader.fragmentShader =
      'varying vec3 site; uniform sampler2D stone;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 uvStone=(site.xy+site.z*vec2(.78,.31))*.113;
      float patina=texture2D(stone,uvStone).r;
      float grain=texture2D(stone,site.zy*.49+site.x*.34).g;
      diffuseColor.rgb*=clamp(.61+patina*.82+grain*.56,.66,1.16);
    `,
      )
  }
  return m
}

function model(terrain: Elevation, materials: Finish, detail: boolean) {
  const group = new T.Group()
  group.name = detail ? 'Palace of Fine Arts' : 'Palace skyline'
  group.position.set(cx, floor, cz)
  const b = new Batch(terrain, { ...materials })
  if (detail) {
    b.materials.flat = stone(materials, true)
    b.materials.matte = stone(materials, false)
  }
  const order = columns(b, group, detail)
  rotunda(b, order, detail)
  colonnades(b, order, detail)
  exhibitionHall(b, detail)
  gardens(b, detail)
  b.build(group, detail)
  order.finish()
  group.traverse((m) => m.layers.enable(2))
  return group
}

function lagoon() {
  // Only the landmark, its planting and the adjacent ground need a second draw.
  const plane = new Reflector(new T.PlaneGeometry(138, 249), {
    textureWidth: 896,
    textureHeight: 512,
    multisample: 0,
    clipBias: 0.001,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        color: { value: null },
        seconds: { value: 0 },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec3 point;
        void main(){
          projected=textureMatrix*vec4(position,1.);
          point=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float seconds;
        varying vec4 projected;
        varying vec3 point;
        void main(){
          vec2 p=point.xz;
          float ripples=sin(p.x*8.6+sin(p.y*3.7+seconds*.8)+seconds*1.7)
            +.6*sin(p.x*15.+p.y*2.3+seconds*.7)+.4*cos(p.y*11.+p.x*9.7-seconds);
          vec2 uv=projected.xy/projected.w+vec2(.0018*sin(p.y*12.+p.x*4.+seconds),.005* ripples);
          vec3 mirror=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
          float up=abs(normalize(cameraPosition-point).y);
          vec3 tint=vec3(.030,.138,.136)+ripples*.006;
          gl_FragColor=vec4(mix(tint,mirror*vec3(.73,.84,.89),.14+.72*pow(1.-up,4.)),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  })
  plane.name = 'Palace lagoon'
  plane.rotation.x = -pi / 2
  plane.position.set(cx + 43, water, cz - 3)
  const reflect = plane.onBeforeRender
  plane.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    this.getReflectionCamera(camera).layers.set(2)
    ;(this.material as T.ShaderMaterial).uniforms.seconds.value = performance.now() / 1000
    reflect.call(this, renderer, scene, camera, geometry, material, group)
  }
  return plane
}

export class Palace {
  private distant: T.Group
  private close?: T.Group
  private mirror?: Reflector
  private pond: T.Mesh
  constructor(
    private scene: T.Scene,
    private terrain: Elevation,
    private finish: Finish,
    player: Walker,
  ) {
    this.distant = model(terrain, finish, false)
    const outline = new T.Shape(shore.map(([x, z]) => new T.Vector2(x, -z)))
    const bed = new T.ShapeGeometry(outline)
    const uv = bed.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 17, uv.getY(i) / 12)
    this.pond = new T.Mesh(
      bed,
      new T.MeshStandardMaterial({
        color: 0x315f65,
        roughness: 0.57,
        metalness: 0.1,
        normalMap: (finish.stucco as T.MeshStandardMaterial).normalMap,
        normalScale: new T.Vector2(0.36, 0.5),
      }),
    )
    this.pond.receiveShadow = true
    this.pond.rotation.x = -pi / 2
    this.pond.position.set(cx, water + 0.12, cz)
    scene.add(this.distant, this.pond)
    for (const light of scene.children) if (light instanceof T.Light) light.layers.enable(2)
    for (const p of supports) player.box(cx + p.x, floor + 8, cz + p.z, p.w, 18, p.d, p.yaw)
  }
  tick(x: number, z: number, zoom: number, range: number, sun: T.DirectionalLight) {
    const distance = Math.hypot(x - cx, z - cz)
    const near = distance < 570 && zoom <= 1.23
    if (near && !this.close) {
      this.close = model(this.terrain, this.finish, true)
      this.mirror = lagoon()
      this.scene.add(this.close, this.mirror)
      sun.shadow.needsUpdate = true
    }
    const visible = distance < range + 160 || zoom > 1.23
    this.distant.visible = visible && !near
    const reflect = near && distance < 270 && zoom < 0.68
    this.pond.visible = visible && !reflect
    if (this.close && this.mirror) {
      if (this.close.visible !== near) sun.shadow.needsUpdate = true
      this.close.visible = near
      this.mirror.visible = reflect
    }
  }
}
