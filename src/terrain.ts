import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Batch, Elevation, type Finish, type Tile, type Point } from './geometry'
import { Walker } from './physics'

export type District = {
  rotation: number
  tiles: { id: string; x: number; z: number }[]
  grid: number[]
  horizon: number[]
  checkpoints: number[][]
}
const path = './city/'
async function get(name: string) {
  const result = await fetch(path + name)
  if (!result.ok) throw new Error('Unable to load ' + name)
  return result
}
export async function data<T>(name: string): Promise<T> {
  return (await get(name + '.json')).json()
}
export async function elevation(info: number[], name: string) {
  return new Elevation(info, new Float32Array(await (await get(name + '.bin')).arrayBuffer()))
}

export async function tile(id: string, finish: Finish, walker: Walker, scene: T.Scene) {
  const [terrain, features] = await Promise.all([
    new GLTFLoader().loadAsync(path + id + '.glb'),
    data<Tile>(id),
  ])
  const { west, north, width, depth } = walker.terrain
  terrain.scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const g = obj.geometry,
      v = g.getAttribute('position')
    const uv = [],
      occlusion = []
    const scale = obj.name === 'asphalt' ? 5 : obj.name === 'lawn' ? 4 : 5.2
    for (let i = 0; i < v.count; i++) {
      uv.push(v.getX(i) / scale, -v.getZ(i) / scale)
      occlusion.push((v.getX(i) - west) / width, 1 - (v.getZ(i) - north) / depth)
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('uv1', new T.Float32BufferAttribute(occlusion, 2))
    g.computeVertexNormals()
    obj.material = finish[obj.name]
    obj.receiveShadow = true
    walker.ground(obj)
  })
  scene.add(terrain.scene)
  return features
}

export function ambientShade(tiles: Tile[], finish: Finish, { width, depth, west, north }: Elevation) {
  // Bake soft contact shadows at every facade, including distant sidewalk edges.
  const c = document.createElement('canvas')
  c.width = width * 4
  c.height = depth * 4
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  const blocks = new Path2D()
  for (const { buildings } of tiles)
    for (const { p } of buildings) {
      for (let i = 0; i < p.length; i++) {
        const x = (p[i][0] - west) * 4,
          z = (p[i][1] - north) * 4
        if (!i) blocks.moveTo(x, z)
        else blocks.lineTo(x, z)
      }
      blocks.closePath()
    }
  ctx.fillStyle = '#101010'
  ctx.shadowColor = '#000000bc'
  for (const blur of [55, 16, 5]) {
    ctx.shadowBlur = blur
    ctx.fill(blocks)
  }
  const map = new T.CanvasTexture(c)
  map.channel = 1
  for (const k of ['asphalt', 'concrete', 'lawn', 'curb']) {
    const material = finish[k] as T.MeshStandardMaterial
    material.aoMap = map
    material.aoMapIntensity = 0.93
  }
}

export function backdrop(b: Batch, { west, north, width, depth }: Elevation, streets: Point[][]) {
  const [ox, oz, w, h, res] = b.terrain.info
  const c = document.createElement('canvas')
  c.width = b.terrain.width
  c.height = b.terrain.depth
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#887f73'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.translate(-ox, -oz)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const line of streets) {
    ctx.moveTo(...line[0])
    for (let j = 1; j < line.length; j++) ctx.lineTo(...line[j])
  }
  for (const [color, size] of [
    ['#a59783', 19],
    ['#424246', 12],
    ['#b5a174', 0.4],
  ] as const) {
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.stroke()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  b.materials.apron = new T.MeshLambertMaterial({ map })
  for (let i = 0; i < w - 1; i++)
    for (let j = 0; j < h - 1; j++) {
      const x = ox + i * res,
        z = oz + j * res
      if (x >= west && x + res <= west + width && z >= north && z + res <= north + depth) continue
      const at = (dx: number, dz: number): [number, number, number] => [
        x + dx,
        b.at(x + dx, z + dz) - 0.22,
        z + dz,
      ]
      b.quad('apron', 0xffffff, at(0, res), at(res, res), at(res, 0), at(0, 0), [
        i / (w - 1),
        1 - (j + 1) / (h - 1),
        (i + 1) / (w - 1),
        1 - j / (h - 1),
      ])
    }
  for (const [from, to] of [
    [-704, west],
    [west + width, 1104],
  ])
    for (let x = from; x < to; x += 8) {
      for (const [z, w, c] of [
        [0, 18.6, 0x454649],
        [-1.75, 2.2, 0x666461],
        [1.75, 2.2, 0x666461],
        [0, 0.23, 0xe0b545],
      ]) {
        const y = w > 10 ? -0.04 : w > 1 ? 0.02 : 0.06
        const left = b.at(x, 0) + y,
          right = b.at(x + 8, 0) + y
        b.quad(
          'flat',
          c,
          [x, left, z - w / 2],
          [x, left, z + w / 2],
          [x + 8, right, z + w / 2],
          [x + 8, right, z - w / 2],
        )
      }
    }
  // Low-detail neighborhood silhouettes beyond the imported survey.
  b.box(0x568ca5, 0, 0, 0, 7600, 0.4, 7600)
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    b.solid(
      'ball',
      0x657c77,
      2200 * Math.sin(a),
      -75,
      2200 * Math.cos(a),
      670,
      380 + 130 * Math.sin(a * 9),
      670,
    )
  }
}

// Golden Gate Bridge. The two Bay Bridge structures use the island survey.
// They are distant landmarks. The walk still ends at the shore.
export function bridge(b: Batch, scene: T.Scene) {
  function build(
    name: string,
    from: Point,
    to: Point,
    towers: number[],
    deck: number,
    top: number,
    steel: number,
  ) {
    const dx = to[0] - from[0],
      dz = to[1] - from[1],
      distance = Math.hypot(dx, dz)
    const half = 13.5
    b.box(0x716e67, 0, deck, distance / 2, half * 2, 4, distance)
    for (const side of [-1, 1]) {
      const x = side * half
      b.box(steel, x, deck + 1, distance / 2, 1.5, 3, distance)
      b.box(steel, x, deck - 4, distance / 2, 1.5, 6, distance)
      for (const tower of towers) {
        const z = distance * tower
        b.box(steel, x, top / 2 - 2, z, 8, top + 4, 10)
        b.box(0x625e59, x, 3, z, 17, 8, 23)
      }
      const anchors = [0, ...towers, 1]
      for (let j = 1; j < anchors.length; j++) {
        const start = anchors[j - 1] * distance
        const end = anchors[j] * distance
        const h = (t: number) => {
          const sag = top - deck - 9
          if (start === 0) return top - sag + sag * t * t
          if (end === distance) return top - sag + sag * (1 - t) ** 2
          return top - sag + sag * (2 * t - 1) ** 2
        }
        const steps = Math.ceil((end - start) / 18)
        for (let i = 0; i < steps; i++) {
          const t = i / steps,
            u = (i + 1) / steps
          const z = start + (end - start) * t
          b.rod(steel, [x, h(t), z], [x, h(u), start + (end - start) * u], 1.95)
          b.post(steel, x, deck, z, h(t) - deck, 0.56)
        }
      }
    }
    for (const t of towers) {
      const z = t * distance
      for (let i = 0; i < 6; i++) {
        const h = (top - deck - 25) / 5,
          y = deck + 19 + i * h
        b.box(steel, 0, y, z, half * 2, 5.8, 6)
      }
      b.box(steel, 0, deck - 10, z, half * 2, 6, 9)
    }
    const span = new T.Group()
    b.build(span, false)
    span.name = name
    span.position.set(from[0], 0, from[1])
    span.rotation.y = Math.atan2(dx, dz)
    scene.add(span)
  }
  build('Golden Gate Bridge', [-5625, -2870], [-5380, -5520], [0.26, 0.74], 71, 225, 0xb9422c)
}
