import * as T from 'three'
import { colors, type Segment } from './traffic/flow'
import type { TrafficMap } from './traffic/map'
import { bikeColors } from './mapLayers'
import type { Elevation, Point } from './geometry'

const palette = colors.map((c) => new T.Color(c))
const lanes = { 1: new T.Color(bikeColors[1]), 2: new T.Color(bikeColors[2]), 4: new T.Color(bikeColors[4]) }
type Route = { path: Point[]; elevations?: number[] }
type Paint = { segment: Segment; start: number; end: number; level: number }

// The vertex shader expands a draped centreline into a ribbon. Zoom changes
// its screen width without rebuilding the mesh or adding a second outline pass.
function ink() {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    uniforms: { scale: { value: 1 }, altitude: { value: 0 } },
    vertexShader: `
      uniform float scale;
      uniform float altitude;
      attribute vec3 edge;
      attribute vec4 paint;
      varying vec4 tint;
      varying vec2 line;
      varying float opacity;
      void main(){
        vec4 center = modelViewMatrix * vec4(position,1.);
        float metres = max(0.,-center.z) * scale;
        float halfWidth = edge.z * mix(0.09,0.38,smoothstep(2.,95.,altitude));
        halfWidth = max(halfWidth, metres*edge.z);
        vec3 p = position + vec3(edge.x,0.,edge.y)*halfWidth;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
        line = uv;
        tint = paint;
        opacity = mix(0.6,0.92,smoothstep(0.,95.,altitude));
        // Bias in clip space, never lift a ribbon above the road in world space.
        gl_Position.z -= gl_Position.w * mix(0.000001,0.00006,smoothstep(170.,800.,altitude));
      }
    `,
    fragmentShader: `
      varying vec4 tint;
      varying vec2 line;
      varying float opacity;
      void main(){
        float along = line.y / max(0.9, fwidth(line.y));
        if(tint.w < 0. && mod(along,10.) > 6.) discard;
        vec3 ink = tint.w > 0. && mod(along,8.) < 3. ? vec3(1.,0.91,0.78) : tint.rgb;
        float aa = clamp(fwidth(line.x)*0.55,0.02,0.46);
        float border = smoothstep(0.8-aa,0.8+aa,abs(line.x));
        gl_FragColor = vec4(mix(ink,vec3(0.005,0.017,0.032),border),opacity);
        #include <colorspace_fragment>
      }
    `,
  })
  mat.forceSinglePass = true
  return mat
}

class Ribbons {
  private xyz: number[] = []
  private uv: number[] = []
  private edge: number[] = []
  private indices: number[] = []
  private paint: number[] = []
  readonly updates: Paint[] = []
  constructor(
    private ground: Elevation,
    private step: number,
  ) {}

  add({ path, elevations }: Route, width: number, color: T.Color, pattern: number, segment?: Segment) {
    const start = this.xyz.length / 3
    let along = 0
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [u, v] = path[i]
      const length = Math.hypot(u - a, v - b)
      if (length < 0.001) continue
      const count = Math.ceil(length / this.step)
      for (let j = this.xyz.length / 3 === start ? 0 : 1; j <= count; j++) {
        const t = j / count
        const x = a + (u - a) * t,
          z = b + (v - b) * t
        const y = elevations ? T.MathUtils.lerp(elevations[i - 1], elevations[i], t) : this.ground.at(x, z)
        const next = j === count && i + 1 < path.length ? path[i + 1] : path[i]
        const dx = next[0] - a,
          dz = next[1] - b,
          norm = Math.hypot(dx, dz) || 1
        const n = this.xyz.length / 3
        if (n > start) this.indices.push(n - 2, n - 1, n, n, n - 1, n + 1)
        for (const side of [-1, 1]) {
          this.xyz.push(x, y + 0.17, z)
          this.edge.push((-dz / norm) * side, (dx / norm) * side, width)
          this.uv.push(side, along + length * t)
          this.paint.push(color.r, color.g, color.b, pattern)
        }
      }
      along += length
    }
    if (segment) this.updates.push({ segment, start, end: this.xyz.length / 3, level: segment.level })
  }

  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('edge', new T.Float32BufferAttribute(this.edge, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('paint', new T.Float32BufferAttribute(this.paint, 4))
    g.setIndex(this.indices)
    return g
  }
}

class Layer {
  private mesh = new T.Mesh(new T.BufferGeometry(), ink())
  private x = 0
  private z = 0
  private band = -1
  private revision = -1
  private closureRevision = -1
  private updates: Paint[] = []
  constructor(
    scene: T.Scene,
    private ground: Elevation,
    private bike: boolean,
  ) {
    this.mesh.name = bike ? 'Bike lanes' : 'Road traffic'
    this.mesh.visible = false
    this.mesh.renderOrder = bike ? 42 : 41
    scene.add(this.mesh)
  }

  tick(map: TrafficMap, x: number, z: number, height: number) {
    const { flow, overlays } = map
    const enabled = this.bike
      ? overlays.bike && overlays.routes.length > 0
      : overlays.traffic && flow.revision > 0
    if (!enabled) {
      if (this.mesh.visible) {
        this.mesh.visible = false
        this.mesh.geometry.dispose()
        this.mesh.geometry = new T.BufferGeometry()
        this.updates = []
        this.band = -1
      }
      return
    }
    this.mesh.visible = true
    const band = height < 440 ? 0 : height < 2100 ? 1 : 2
    const mat = this.mesh.material
    mat.uniforms.scale.value = 2 / (innerHeight * 1.63)
    mat.uniforms.altitude.value = height
    mat.depthTest = band !== 2
    const radius = [1350, 5300, Infinity][band]
    // Minor streets are normally omitted at distance, except during closures.
    const closuresChanged = !this.bike && band > 0 && this.closureRevision !== flow.closureRevision
    if (closuresChanged || band !== this.band || Math.hypot(x - this.x, z - this.z) > radius * 0.35) {
      this.closureRevision = flow.closureRevision
      this.x = x
      this.z = z
      this.band = band
      const batch = new Ribbons(this.ground, [5, 12, 35][band])
      const near = (r: { x: number; z: number; radius: number }) =>
        Math.hypot(r.x - x, r.z - z) < radius + r.radius
      if (this.bike) {
        for (const r of overlays.routes)
          if (near(r)) batch.add(r, [2, 1.55, 1.1][band], lanes[r.kind], r.kind === 1 ? -1 : 0)
      } else {
        for (const r of flow.routes) {
          if (!near(r) || (r.rank > 5 - band && r.level !== 4)) continue
          const w = r.highway ? 3.2 : r.rank <= 3 ? 2.45 : 1.65
          batch.add(r, w * [1, 0.76, 0.52][band], palette[r.level], r.level === 4 ? 1 : 0, r)
        }
      }
      this.mesh.geometry.dispose()
      this.mesh.geometry = batch.geometry()
      this.updates = batch.updates
      this.revision = flow.revision
    }
    if (!this.bike && this.revision !== flow.revision) {
      const buffer = this.mesh.geometry.getAttribute('paint')
      let dirty = false
      for (const entry of this.updates) {
        const level = entry.segment.level
        if (level === entry.level) continue
        entry.level = level
        const c = palette[level]
        for (let j = entry.start; j < entry.end; j++) buffer.setXYZW(j, c.r, c.g, c.b, level === 4 ? 1 : 0)
        dirty = true
      }
      if (dirty) buffer.needsUpdate = true
      this.revision = flow.revision
    }
  }
}

export class RoadOverlay {
  private layers: Layer[]
  constructor(
    scene: T.Scene,
    ground: Elevation,
    private map: TrafficMap,
  ) {
    this.layers = [new Layer(scene, ground, false), new Layer(scene, ground, true)]
  }
  tick(x: number, z: number, height: number) {
    for (const layer of this.layers) layer.tick(this.map, x, z, height)
  }
}
