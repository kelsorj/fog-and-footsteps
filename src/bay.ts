import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Ferry } from './cityFeeds'
import type { CityWorld } from './world'
import type { TrafficMap } from './traffic/map'

export const swell = { value: new T.Vector3(0, 0, 10) }

// One horizon-sized triangle can lose more depth precision than the
// 10 cm between the lowest tide and the harbor floor. Keep a single draw
// with 600 m cells across the city, stretching only the far perimeter.
export function waterGeometry() {
  const sea = new T.PlaneGeometry(24000, 24000, 40, 40)
  const p = sea.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    if (Math.abs(x) === 12000) p.setX(i, x * 5)
    if (Math.abs(y) === 12000) p.setY(i, y * 5)
  }
  return sea
}

// Perturb only the existing plane's lighting. Offshore conditions decay
// into sheltered water and short ripples fade out before they alias.
export function waterMaterial() {
  const m = new T.MeshStandardMaterial({ color: 0x427d90, roughness: 0.32 })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.swell = swell
    shader.vertexShader =
      'varying vec2 seaPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      seaPoint = position.xy;`,
      )
    shader.fragmentShader =
      'varying vec2 seaPoint; uniform vec3 swell;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
      float openSea = 1. - smoothstep(-9700.,-5000.,seaPoint.x);
      float ripple = (1.-smoothstep(180.,1500.,length(vViewPosition))) * .055;
      vec2 slope = sin(seaPoint.xy * vec2(2.2,3.8) + seaPoint.yx * .93 + swell.x * vec2(1.54,-1.1)) * ripple;
      float phase = swell.x * 6.28318 / swell.z;
      slope += vec2(.87,.32) * sin(dot(seaPoint,vec2(.135,-.05))-phase)
        * swell.y * (.013 + openSea*.035);
      normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));`,
      )
  }
  return m
}

// Representative twin-hull passenger ferry. All hulls, wheelhouses and
// windows share one material and one instanced draw, including distant boats.
function fleet() {
  const parts: T.BufferGeometry[] = []
  function box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, taper = 0) {
    const geo = new T.BoxGeometry(w, h, d)
    const rgb = new T.Color(color)
    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      rgb.toArray(colors, 3 * i)
      if (pos.getX(i) > 0) pos.setZ(i, pos.getZ(i) * (1 - taper))
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(geo.translate(x, y, z))
  }
  const navy = 0x173959,
    white = 0xf5f3e8
  for (const side of [-1, 1]) {
    box(navy, -3, 0.28, side * 4, 27, 2.4, 2.2)
    box(navy, 13.8, 0.28, side * 4, 6.6, 2.4, 2.2, 0.92)
  }
  box(white, -1, 1.65, 0, 31, 1, 11, 0.12)
  box(0x317aa0, -1, 1.65, 0, 31.1, 0.44, 11.1, 0.12)
  for (let i = 0; i < 2; i++) {
    const y = 2.55 + i * 2.7
    box(white, i * 1.7, y, 0, 25 - i * 6, 1.1, 9 - i * 2, 0.14)
    box(navy, i * 1.7, y + 1.2, 0, 24 - i * 6, 1.32, 8.8 - i * 2, 0.14)
    box(white, i * 1.7, y + 2, 0, 27 - i * 6, 0.35, 10 - i * 2, 0.14)
    for (let j = -10 + i * 4; j <= 10; j += 3) box(white, j, y + 1.2, 0, 0.15, 1.38, 8.35 - i * 2 - j * 0.049)
  }
  box(white, 1, 8.5, 0, 0.28, 3.6, 0.28)
  box(navy, 1, 9.6, 0, 0.35, 0.25, 3.4)
  const mesh = new T.InstancedMesh(
    mergeGeometries(parts),
    new T.MeshLambertMaterial({ vertexColors: true }),
    32,
  )
  mesh.name = '511 Bay ferries'
  mesh.frustumCulled = false
  mesh.count = 0
  mesh.visible = false
  return mesh
}

export function vessel(f: Ferry, now: number) {
  // Bearing is clockwise from true north. The world grid is rotated 9°.
  const angle = ((f.heading ?? 0) * Math.PI) / 180 + 0.1578
  const valid =
    f.heading !== undefined && f.heading >= 0 && f.heading <= 360 && f.speed && f.speed > 0 && f.speed < 30
  const distance = valid ? Math.min(20, Math.max(0, now - f.at)) * f.speed! : 0
  return { x: f.point[0] + Math.sin(angle) * distance, z: f.point[1] - Math.cos(angle) * distance, angle }
}

export class BayTraffic {
  private boats = fleet()
  private matrix = new T.Matrix4()
  constructor(scene: T.Scene) {
    scene.add(this.boats)
  }
  tick(world: CityWorld, map: TrafficMap, camera: T.Camera) {
    const { boats } = this
    boats.count = 0
    boats.visible = false
    if (!map.overlays.ferries || map.simulation) return
    const now = Date.now() / 1000
    for (const f of map.city.data.ferries ?? []) {
      if (now - f.at >= 180 || boats.count >= boats.instanceMatrix.count) continue
      const { x, z, angle } = vessel(f, now)
      if ((camera.position.x - x) ** 2 + (camera.position.z - z) ** 2 > 6000 ** 2) continue
      // Reject bad positions on land and never project a boat through a pier.
      if (world.terrain.at(...f.point) > 0.1) continue
      const docked =
        world.terrain.at(x, z) > 0.1 || world.terrain.at((x + f.point[0]) / 2, (z + f.point[1]) / 2) > 0.1
      this.matrix
        .makeRotationY(Math.PI / 2 - angle)
        .setPosition(docked ? f.point[0] : x, world.sea.position.y, docked ? f.point[1] : z)
      boats.setMatrixAt(boats.count++, this.matrix)
    }
    boats.visible = boats.count > 0
    if (boats.visible) boats.instanceMatrix.needsUpdate = true
  }
}
