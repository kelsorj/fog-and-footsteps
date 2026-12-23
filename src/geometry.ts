import * as T from 'three'

export type Point = [number, number]
export type V = [number, number, number]
export type Rect = [number, number, number, number]
export type Finish = Record<string, T.Material>
export type Building = { id: string; p: Point[]; base: number; top: number; roof?: V; absoluteRoof?: boolean }
export type Tile = { buildings: Building[]; trees: V[] }
export const white = 0xffffff
export const clamp = T.MathUtils.clamp
export function random(seed: number) {
  let state = seed | 0
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function choose<T>(a: T[], r: () => number) {
  return a[Math.floor(r() * a.length)]
}

export class Elevation {
  width: number
  depth: number
  west: number
  north: number
  constructor(
    public info: number[],
    public values: Float32Array,
  ) {
    this.west = info[0]
    this.north = info[1]
    this.width = (info[2] - 1) * info[4]
    this.depth = (info[3] - 1) * info[4]
  }
  at(x: number, z: number) {
    const [ox, oz, w, h, res] = this.info
    const u = clamp((x - ox) / res, 0, w - 1.001),
      v = clamp((z - oz) / res, 0, h - 1.001)
    const i = Math.floor(u),
      j = Math.floor(v),
      k = i + j * w
    const f = u - i,
      g = v - j,
      a = this.values
    return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + w] * (1 - f) + a[k + w + 1] * f) * g
  }
}

const color = new T.Color()
const palette = new Map<number, V>()
function rgb(c: number): V {
  if (!palette.has(c)) palette.set(c, color.setHex(c).toArray() as V)
  return palette.get(c)!
}

// Indexed triangle batches keep the draw count independent of the number of windows and props.
class Surface {
  xyz: number[] = []
  uv: number[] = []
  rgb: number[] = []
  index: number[] = []
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.index)
    g.computeVertexNormals()
    return g
  }
}
const full: Rect = [0, 0, 1, 1]
const solids: Record<string, T.BufferGeometry> = {
  box: new T.BoxGeometry(),
  post: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  wheel: new T.CylinderGeometry(0.5, 0.5, 1, 24),
  trunk: new T.CylinderGeometry(0.17, 0.5, 1, 4, 1, true),
  crown: new T.IcosahedronGeometry(0.56, 0),
  cone: new T.CylinderGeometry(0.18, 0.5, 1, 12),
  ball: new T.SphereGeometry(0.5, 12, 8),
  spire: new T.ConeGeometry(0.5, 1, 8),
}
// Reserve the upper half of the condenser atlas for the circular fan.
const unit = solids.condenser = new T.BoxGeometry()
const coords = unit.attributes.uv
for (let i = 0; i < coords.count; i++) {
  const fan = unit.attributes.normal.getY(i) > 0.5
  coords.setY(i, (fan ? 0.51 : 0.01) + coords.getY(i) * 0.48)
}
const mat = new T.Matrix4(),
  q = new T.Quaternion(),
  size = new T.Vector3(),
  pos = new T.Vector3()
const up = new T.Vector3(0, 1, 0)
export class Batch {
  surfaces = new Map<string, Surface>()
  instances = new Map<string, { matrices: number[]; colors: number[] }>()
  constructor(
    public terrain: Elevation,
    public materials: Finish,
  ) {}
  at(x: number, z: number) {
    return this.terrain.at(x, z)
  }
  surface(key: string) {
    if (!this.surfaces.has(key)) this.surfaces.set(key, new Surface())
    return this.surfaces.get(key)!
  }
  triangle(
    key: string,
    c: number | V,
    a: V,
    b: V,
    d: V,
    uv: Point[] = [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  ) {
    const m = this.surface(key),
      i = m.xyz.length / 3,
      r = typeof c === 'number' ? rgb(c) : c
    m.xyz.push(...a, ...b, ...d)
    m.uv.push(...uv[0], ...uv[1], ...uv[2])
    m.rgb.push(...r, ...r, ...r)
    m.index.push(i, i + 1, i + 2)
  }
  quad(key: string, c: number | V, a: V, b: V, d: V, e: V, uv: Rect = full, shade = 1) {
    const m = this.surface(key),
      i = m.xyz.length / 3,
      r = typeof c === 'number' ? rgb(c) : c
    m.xyz.push(...a, ...b, ...d, ...e)
    const [u, v, s, t] = uv
    m.uv.push(u, v, s, v, s, t, u, t)
    m.rgb.push(r[0] * shade, r[1] * shade, r[2] * shade, r[0] * shade, r[1] * shade, r[2] * shade, ...r, ...r)
    m.index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  solid(
    kind: string,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    key = 'matte',
    rot?: T.Quaternion,
  ) {
    const id = kind + ':' + key
    if (!this.instances.has(id)) this.instances.set(id, { matrices: [], colors: [] })
    const group = this.instances.get(id)!
    mat.compose(pos.set(x, y, z), rot ?? q.setFromAxisAngle(up, yaw), size.set(w, h, d))
    group.matrices.push(...mat.elements)
    group.colors.push(...rgb(c))
  }
  box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, key = 'matte') {
    this.solid('box', c, x, y, z, w, h, d, yaw, key)
  }
  post(c: number, x: number, y: number, z: number, h: number, d: number, key = 'matte') {
    this.solid('post', c, x, y + h / 2, z, d, h, d, 0, key)
  }
  rod(c: number, a: V, b: V, diam: number, key = 'matte', shape = 'post') {
    const vec = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const len = vec.length()
    this.solid(
      shape,
      c,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      diam,
      len,
      diam,
      0,
      key,
      q.setFromUnitVectors(up, vec.normalize()),
    )
  }
  build(parent: T.Object3D, shadows = true) {
    const add = (m: T.Mesh, k: string) => {
      m.castShadow =
        shadows && !['label', 'glass', 'shadow', 'lampPool', 'mark', 'unlit', 'chainLink'].includes(k)
      m.receiveShadow = shadows
      m.name = k
      parent.add(m)
    }
    for (const [key, b] of this.surfaces) {
      add(new T.Mesh(b.geometry(), this.materials[key]), key)
    }
    for (const [id, data] of this.instances) {
      const [kind, key] = id.split(':')
      const mesh = new T.InstancedMesh(solids[kind], this.materials[key], data.matrices.length / 16)
      mesh.instanceMatrix.array.set(data.matrices)
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(data.colors), 3)
      add(mesh, key)
    }
    this.surfaces.clear()
    this.instances.clear()
  }
}

// Inset the atlas rectangle so the neighboring panes do not bleed through.
export function cell(n: number, columns = 8): Rect {
  const left = n % columns,
    top = Math.floor(n / columns),
    pad = 0.008
  return [
    (left + pad) / columns,
    1 - (top + 1 - pad) / columns,
    (left + 1 - pad) / columns,
    1 - (top + pad) / columns,
  ]
}

// Work in meters along and out from a street-facing wall.
export class Wall {
  dx: number
  dz: number
  len: number
  yaw: number
  constructor(
    public b: Batch,
    public x: number,
    public z: number,
    x2: number,
    z2: number,
  ) {
    this.len = Math.hypot(x2 - x, z2 - z)
    this.dx = (x2 - x) / this.len
    this.dz = (z2 - z) / this.len
    this.yaw = Math.atan2(-this.dz, this.dx)
  }
  pt(u: number, y: number, out = 0): V {
    return [this.x + this.dx * u - this.dz * out, y, this.z + this.dz * u + this.dx * out]
  }
  face(k: string, c: number | V, u: number, y: number, w: number, h: number, out = 0, uv?: Rect, shade = 1) {
    this.b.quad(
      k,
      c,
      this.pt(u, y, out),
      this.pt(u + w, y, out),
      this.pt(u + w, y + h, out),
      this.pt(u, y + h, out),
      uv,
      shade,
    )
  }
  ledge(c: number, u: number, y: number, w: number, h: number, d: number, out = 0, key = 'matte') {
    this.b.box(c, ...this.pt(u, y, out), w, h, d, this.yaw, key)
  }
}

export function roof(b: Batch, p: Point[], y: number, c: number | V, key = 'flat') {
  const coords = p.map(([x, z]) => new T.Vector2(x, z))
  const m = b.surface(key),
    n = m.xyz.length / 3,
    tint = typeof c === 'number' ? rgb(c) : c
  const scale = key === 'roof' ? 12 : 6
  for (const [x, z] of p) {
    m.xyz.push(x, y, z)
    m.uv.push(x / scale, z / scale)
    m.rgb.push(...tint)
  }
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(coords, [])) m.index.push(n + k, n + j, n + i)
}

export function contains(p: Point[], x: number, z: number) {
  let inside = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside
  }
  return inside
}
