import { rackSize, townsendSlot, townsendStation } from './townsendBikes'
import type { CityWorld } from './world'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { CarFlow, Location } from './carFlow'
import type { CityFeeds } from './cityFeeds'

type Data = CityFeeds['data']
const rubber = 0x212932,
  steel = 0x8996a0,
  white = 0xf5f5eb,
  blue = 0x2189bf,
  orange = 0xff631f

// One shared draw call per prop type. X runs along the curb, +Z points
// into the sidewalk. Dock counts are scaled to a short illustrative rack.
function model(kind: 'dock' | 'bike' | 'kiosk' | 'barrier' | 'cone', count: number) {
  const pieces: T.BufferGeometry[] = []
  function add(g: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const c = new T.Color(color),
      colors = new Float32Array(g.attributes.position.count * 3)
    for (let j = 0; j < colors.length; j += 3) c.toArray(colors, j)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(g.translate(x, y, z))
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    add(new T.BoxGeometry(w, h, d), c, x, y, z)
  }
  if (kind === 'cone') {
    box(rubber, 0, 0.035, 0, 0.43, 0.07, 0.43)
    add(new T.CylinderGeometry(0.039, 0.18, 0.72, 8), orange, 0, 0.42, 0)
    add(new T.CylinderGeometry(0.082, 0.102, 0.09, 8), white, 0, 0.58, 0)
    add(new T.CylinderGeometry(0.123, 0.145, 0.1, 8), white, 0, 0.37, 0)
  } else if (kind === 'dock') {
    box(rubber, 0, 0.045, -0.49, 0.73, 0.09, 0.55)
    box(steel, 0, 0.35, -0.57, 0.22, 0.62, 0.25)
    box(rubber, 0, 0.67, -0.51, 0.24, 0.18, 0.39)
    box(0xadcf5d, 0, 0.77, -0.49, 0.22, 0.03, 0.21)
  } else if (kind === 'kiosk') {
    box(rubber, 0, 1.04, 0, 0.2, 2.1, 0.48)
    box(blue, 0, 1.98, 0, 0.23, 0.46, 0.51)
    box(white, 0, 1.78, 0, 0.24, 0.08, 0.52)
    box(0x9fced4, 0, 1.34, 0, 0.23, 0.39, 0.3)
    box(steel, 0, 1, 0, 0.26, 0.12, 0.39)
  } else if (kind === 'bike') {
    for (const z of [-0.49, 0.55]) {
      add(new T.TorusGeometry(0.313, 0.034, 5, 18).rotateY(Math.PI / 2), rubber, 0, 0.352, z)
      for (let i = 0; i < 4; i++)
        add(new T.BoxGeometry(0.009, 0.61, 0.012).rotateX((i * Math.PI) / 4), steel, 0, 0.352, z)
    }
    const tube = (c: number, y: number, z: number, h: number, d: number, w = 0.048) =>
      add(
        new T.BoxGeometry(w, Math.hypot(h - y, d - z), w).rotateX(Math.atan2(d - z, h - y)),
        c,
        0,
        (y + h) / 2,
        (z + d) / 2,
      )
    tube(steel, 0.35, 0.55, 0.36, 0.05)
    tube(blue, 0.35, 0.55, 0.72, 0.18)
    tube(blue, 0.35, 0.05, 0.79, -0.35, 0.1)
    tube(blue, 0.35, 0.05, 0.76, 0.19, 0.085)
    tube(steel, 0.76, 0.19, 0.93, 0.24)
    tube(steel, 0.35, -0.49, 1.08, -0.27)
    box(rubber, 0, 0.94, 0.24, 0.21, 0.07, 0.26)
    box(rubber, 0, 1.08, -0.27, 0.58, 0.047, 0.05)
    box(blue, 0, 0.81, -0.57, 0.36, 0.15, 0.28)
    box(white, 0, 0.85, -0.718, 0.18, 0.05, 0.018)
    box(0xc92728, 0, 0.71, 0.68, 0.1, 0.07, 0.055)
  } else {
    for (const z of [-1, 1]) {
      box(rubber, 0, 0.06, z, 0.7, 0.12, 0.24)
      box(steel, 0, 0.62, z, 0.1, 1.18, 0.1)
      box(orange, 0, 1.24, z, 0.17, 0.16, 0.17)
    }
    for (const h of [0.44, 0.92]) {
      box(white, 0, h, 0, 0.11, 0.21, 2.6)
      for (let i = -3; i <= 3; i++)
        add(new T.BoxGeometry(0.12, 0.224, 0.2).rotateX(-0.43), orange, 0, h, i * 0.365)
    }
  }
  const mesh = new T.InstancedMesh(
    mergeGeometries(pieces),
    new T.MeshLambertMaterial({ vertexColors: true }),
    count,
  )
  mesh.name = kind
  mesh.frustumCulled = false
  mesh.count = 0
  return mesh
}

export class StreetActivity {
  private layer = new T.Group()
  private dock = model('dock', 200)
  private bike = model('bike', 200)
  private kiosk = model('kiosk', 20)
  private cone = model('cone', 200)
  private barrier = model('barrier', 40)
  private pose = new T.Matrix4()
  private locations = new Map<string, Location>()
  private barriers: Location[] = []
  private roads?: Data['roads']
  constructor(scene: T.Scene) {
    this.layer.name = 'Bicycle docks and work zones'
    this.layer.add(this.dock, this.bike, this.kiosk, this.barrier, this.cone)
    scene.add(this.layer)
  }
  tick(
    data: Data,
    flow: CarFlow,
    x: number,
    z: number,
    world: CityWorld,
    live: boolean,
    visible: boolean,
    workZones = true,
  ) {
    const events = live ? data.roads : undefined
    if (this.roads !== events) {
      this.barriers = flow.applyEvents(events ?? [])
      this.roads = events
    }
    this.layer.visible = live && visible
    if (!this.layer.visible) return
    const at = (a: number, b: number) => world.terrain.at(a, b)
    const props = [this.dock, this.kiosk, this.bike, this.barrier, this.cone]
    for (const p of props) p.count = 0
    const put = (p: T.InstancedMesh) => {
      if (p.count < p.instanceMatrix.count) p.setMatrixAt(p.count++, this.pose)
    }
    if (workZones)
      for (const a of flow.workSites) {
        if ((x - a.x) ** 2 + (z - a.z) ** 2 > 160 ** 2) continue
        this.pose.makeTranslation(a.x, at(a.x, a.z) + 0.035, a.z)
        put(this.cone)
      }
    if (workZones)
      for (const a of this.barriers) {
        if (Math.hypot(x - a.x, z - a.z) > 220) continue
        this.pose.makeRotationY(-Math.atan2(a.dz, a.dx)).setPosition(a.x, at(a.x, a.z) + 0.025, a.z)
        put(this.barrier)
      }
    for (const b of data.bikes ?? []) {
      if ((x - b.point[0]) ** 2 + (z - b.point[1]) ** 2 > 140 ** 2) continue
      if (/^virtual station/i.test(b.name)) continue
      if (b.id === townsendStation) {
        if (b.rent) {
          const count = Math.min(rackSize, b.bikes)
          for (let i = 0; i < count; i++) {
            const slot = townsendSlot(Math.floor(i * rackSize / count))
            this.pose.makeRotationY(slot.yaw).setPosition(slot.x, at(slot.x, slot.z) + 0.035, slot.z)
            put(this.bike)
          }
        }
        continue
      }
      const key = b.point.join(',')
      const a = this.locations.get(key) ?? world.bikeCurb(b.point)
      if (!a) continue
      this.locations.set(key, a)
      const total = b.bikes + b.docks
      const count = Math.min(total, 12)
      if (!count) continue
      this.pose.makeRotationY(-Math.atan2(a.dz, a.dx))
      for (let i = -1; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 0.76,
          u = a.x + offset * a.dx,
          v = a.z + offset * a.dz
        this.pose.setPosition(u, at(u, v) + 0.14, v)
        if (i < 0) {
          put(this.kiosk)
          continue
        }
        put(this.dock)
        if (b.rent && Math.floor((i * total) / count) < b.bikes) put(this.bike)
      }
    }
    for (const p of props) {
      p.visible = p.count > 0
      if (p.visible) p.instanceMatrix.needsUpdate = true
    }
  }
}
