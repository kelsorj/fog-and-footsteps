import { parkEdges } from './huntingtonPark'
import * as T from 'three'
import { Batch, choose, random, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { shadow } from './streets'

export const breeze = { value: new T.Vector3() }

export function branch() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!,
    r = random(65)
  for (let j = 0; j < 12; j++) {
    const x = 42 + r() * 172,
      y = 40 + r() * 165
    g.strokeStyle = '#695737'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(128, 132)
    g.lineTo(x, y)
    g.stroke()
    for (let i = 0; i < 53; i++) {
      g.fillStyle = choose(['#999366', '#cbcd88', '#c6c983', '#88904c', '#cbc67a', '#e9e0aa'], r)
      g.beginPath()
      g.ellipse(x + r() * 84 - 42, y + r() * 86 - 43, 4 + r() * 6, 2 + r() * 3, r() * Math.PI, 0, Math.PI * 2)
      g.fill()
    }
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshLambertMaterial({ map, alphaTest: 0.48, vertexColors: true, side: T.DoubleSide })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze
    shader.vertexShader =
      'uniform vec3 breeze;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       vec3 branchPoint = (modelMatrix*vec4(position,1.)).xyz;
       float flutter = 1.-smoothstep(55.,190.,distance(branchPoint,cameraPosition));
       if (flutter>0.) {
         float phase = dot(branchPoint, vec3(.31,.46,.17));
         float bend = .58*sin(phase+1.48*breeze.z) + .22*sin(phase*1.85+3.41*breeze.z);
         transformed.xz += breeze.xy*flutter*(.004+.012*bend);
         vColor.rgb *= 1.+.066*flutter*sin(phase);
       }`,
      )
  }
  return mat
}
export function groves(b: Batch, world: Walker, trees: V[]) {
  if (!b.materials.leaves) b.materials.leaves = branch()
  const r = random(265)
  for (const [tx, tz, scale] of trees) {
    // Either side of the 1170 Sacramento approach, in line with the piers.
    const x = tx === -246.72 && tz === -108.86 ? -248.45 : tx === -241 && tz === -108.96 ? -242.55 : tx
    const z = x === tx ? tz : -109
    const count = Math.abs(z) < 110 ? 7 : 4
    // Two mapped trunks stood across the Sacramento arcade. At Joice one
    // trunk was inside the building. The July 2025 views from both streets
    // show the full sidewalk in front of the two bays. Powell is clear
    // immediately beside the projecting entry canopy at the corner.
    // Preserve the random sequence for all other trees in the block.
    if (
      (x === -261.75 && z === -109.12) || (x === -264.43 && z === -109.1) ||
      (x === 64.89 && z === -109.49) || (x === 62.4 && z === -113.48) ||
      (x === 8.11 && z === -124.14)
    ) {
      for (let i = 0; i < 2 + count * (3 + 12 * 5); i++) r()
      continue
    }
    const y = b.at(x, z) + 0.15
    const h = 3.24 + scale * 1.72
    const trunk = choose([0x5c5143, 0x685541, 0x514538, 0x7a6754], r)
    b.solid('cone', trunk, x, y + h / 2, z, 0.33 * scale, h, 0.33 * scale)
    world.box(x, y + 1.65, z, 0.27 * scale, 3.32, 0.27 * scale)
    shadow(b, x, z, 2.46, 2.46, 0.189)
    // The two trees above Pine on Mason have burgundy foliage.
    const plum = x > -155 && x < -153 && z > 84 && z < 89
    const color = choose(plum ? [0x692e3d, 0x673544] : [0x8caa5b, 0x79a255, 0x587e43, 0x6b9146, 0xaeb871], r)
    for (let j = 0; j < count; j++) {
      const a = 2.4 * j + r() * 0.4
      const span = (0.9 + r() * 0.79) * scale
      const cx = x + Math.cos(a) * span,
        cz = z + Math.sin(a) * span,
        cy = y + h + (r() * 2 + 0.5) * scale
      const join: V = [x, y + h * (0.53 + j * 0.051), z]
      const end: V = [cx, cy, cz]
      b.rod(trunk, join, end, 0.165 * scale, 'matte', 'cone')
      for (let k = 0; k < 12; k++) {
        const dir = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize()
        const center = new T.Vector3(cx, cy, cz).addScaledVector(dir, scale * (0.53 + r() * 0.67))
        const u = new T.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(scale * (0.75 + r() * 0.76))
        const v = new T.Vector3().crossVectors(dir, u)
        const pt = (s: number, t: number): V => [
          center.x + s * u.x + t * v.x,
          center.y + s * u.y + t * v.y,
          center.z + s * u.z + t * v.z,
        ]
        b.quad('leaves', color, pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), undefined, 0.69)
      }
    }
  }
}
export function park(b: Batch, world: Walker) {
  parkEdges(b, world)
  const r = random(631)
  const trees: V[] = []
  for (let i = 0; i < 32; i++) {
    const x = -281 + r() * 46,
      z = -94 + r() * 78
    if (Math.abs(x + 258) > 4 && Math.abs(z + 54) > 6) {
      const scale = 0.7 + r() * 0.86
      if (Math.abs(x + 270) > 5.2 || Math.abs(z + 46) > 4) trees.push([x, z, scale])
    }
  }
  groves(b, world, trees)
  const stone = 0xd2c1a4,
    x = -258,
    z = -54,
    y = b.at(x, z) + 0.16
  b.post(stone, x, y - 0.57, z, 1.12, 9.2)
  b.post(0x519393, x, y + 0.56, z, 0.05, 8.59, 'paint')
  b.post(stone, x, y, z, 2, 1.62)
  for (let i = 0; i < 3; i++) {
    const h = y + 2 + i * 1.33
    b.post(stone, x, h, z, 0.27, 4 - i * 1.05)
    b.solid('cone', stone, x, h + 0.84, z, 1.5 - i * 0.32, 1.24, 1.5 - i * 0.32)
  }
  world.box(x, y, z, 7, 2, 7)
  for (const s of [-1, 1])
    for (const z of [-88, -77, -35, -23]) {
      const x = -258 + s * 2.7,
        y = b.at(x, z) + 0.22
      for (let k = 0; k < 4; k++) {
        b.box(0x70452d, x + 0.118 * k - 0.19, y + 0.42, z, 0.102, 0.074, 1.89)
        b.box(0x714931, x + 0.25 * s, y + 0.58 + k * 0.105, z, 0.084, 0.089, 1.89)
      }
      for (const a of [-1, 1]) b.post(0x222b29, x, y - 0.1, z + 0.78 * a, 0.53, 0.11)
      world.box(x, y + 0.43, z, 0.55, 0.95, 1.92)
    }
}

// Lower-cost canopy for streamed streets. The shared alpha-cutout leaf
// material gives trees a broken silhouette without a mesh per leaf.
export type TreeLocation = Point | [x: number, z: number, height: number]

export function urbanTrees(b: Batch, trees: TreeLocation[], size = 1, limits?: Map<string, number>) {
  if (!b.materials.leaves) b.materials.leaves = branch()
  const r = random(622)
  for (const [x, z, height] of trees) {
    const y = b.at(x, z),
      // Keep the surveyed positions and random sequence for the rest of
      // the tile. The smaller canopies on Quintara leave the upper windows visible.
      clipped = (x === -7124.6 && z === 4586.9) || (x === -7124.5 && z === 4581.4) ||
        (x === -4923.5 && z === 4782.9) || (x === -4920 && z === 4777.6) ||
        (x === -4917.2 && z === 4772.9) || (x === -4913.5 && z === 4768.7) ||
        (x === -5742.6 && z === 3904.5) || (x === -5748.3 && z === 3903.9) ||
        (x === -5737 && z === 3905.4),
      // The highest leaf card reaches roughly 6.4 times the model scale.
      full = height === undefined ? size * (clipped ? 0.57 + 0.09 * r() : 0.72 + 0.66 * r()) : height / 6.4,
      scale = Math.min(full, limits?.get(x + ',' + z) ?? full),
      h = 3.5 * scale
    // The red-leaved Jones row has a narrow upright crown.
    const jones = x >= -433.3 && x <= -433.1 && z >= -484.7 && z <= -462.2
    const plum = jones || (x === -155.8 && (z === -167.3 || z === -162.4))
    const c = choose(plum ? [0x80425d, 0x6f3451] : [0x88a553, 0x96a75b, 0x607c40, 0x748642], r)
    // Consume the same branch heights even for a removed tree so the rest of the tile stays unchanged.
    if (scale === 0) {
      for (let k = 0; k < 5; k++) r()
      continue
    }
    b.solid('cone', 0x635445, x, y + h / 2, z, 0.29 * scale, h, 0.29 * scale)
    for (let k = 0; k < 5; k++) {
      const a = k * 2.4,
        u = Math.sin(a) * (jones ? 0.41 : 0.96) * scale,
        v = Math.cos(a) * (jones ? 0.41 : 0.96) * scale,
        cy = y + h + 0.5 * scale + r() * scale
      b.rod(0x615044, [x, y + h * 0.58, z], [x + u, cy, z + v], 0.135 * scale, 'matte', 'cone')
      const d = scale * 1.8
      for (let j = 0; j < 3; j++) {
        const p = j * 1.047 + a,
          dx = Math.cos(p) * d * (jones ? 0.49 : 1),
          dz = Math.sin(p) * d * (jones ? 0.49 : 1)
        const pt = (s: number, t: number): V => [
          x + u + s * dx,
          cy + t * d * 0.84,
          z + v + s * dz + t * d * (jones ? 0.04 : 0.33),
        ]
        b.quad('leaves', c, pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), undefined, 0.65)
      }
    }
  }
}
