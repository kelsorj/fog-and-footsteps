import { loadPhotos, pavement, photoKey } from './photos'
import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { choose, random, type Finish, type Rect } from './geometry'

function canvas(size: number) {
  const el = document.createElement('canvas')
  el.width = el.height = size
  return el.getContext('2d')!
}
function texture(ctx: CanvasRenderingContext2D) {
  const tex = new T.CanvasTexture(ctx.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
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

// A single atlas contains variable reveals, reflected silhouettes, glazing bars,
// blinds, and curtains. The tint varies deterministically from room to room.
function windows() {
  const c = canvas(2048),
    r = random(873)
  for (let i = 0; i < 64; i++) {
    c.save()
    c.translate((i % 8) * 256, Math.floor(i / 8) * 256)
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const bright = i < 24,
      bar = bright ? '#c5bca9' : i < 48 ? '#4a4942' : '#252b2c'
    const win = i % 11 === 0
    rect('#2b2721', 0, 0, 256, 256)
    rect('#726b61', 5, 6, 246, 249)
    rect('#16191b', 10, 6, 236, 237)
    const glass = c.createLinearGradient(0, 0, 0, 250)
    glass.addColorStop(0, choose(['#647a8a', '#455662', '#678092', '#394d5b', '#39434d'], r))
    glass.addColorStop(0.67, win ? '#ac8054' : '#202c36')
    glass.addColorStop(1, win ? '#edb66d' : '#3c4247')
    c.fillStyle = glass
    c.fillRect(18, 15, 220, 222)
    for (let j = 0; j < 9; j++) {
      const height = 55 + r() * 96
      rect('rgba(10,16,22,.32)', j * 35, 242 - height, 36, height)
      for (let k = 0; k < 4; k++) rect('rgba(200,212,213,.08)', j * 35 + 8, 250 - height + 21 * k, 15, 11)
    }
    if (i % 4 === 1 || i % 5 === 0) {
      const drop = 30 + Math.floor(r() * 160)
      rect('rgba(205,197,181,.57)', 17, 15, 222, drop)
      for (let y = 17; y < drop + 15; y += 5) rect('#39363066', 17, y, 222, 1)
    } else {
      for (const edge of [17, 239]) {
        const extent = r() * 56
        for (let j = 0; j < extent; j += 4)
          rect('rgba(222,216,197,' + (0.12 + r() * 0.32) + ')', edge + (edge === 17 ? j : -j - 4), 15, 4, 221)
      }
    }
    for (const x of i % 3 === 0 ? [15, 87, 165, 234] : [15, 125, 234]) {
      rect('#12171c', x - 2, 12, 10, 230)
      rect(bar, x, 12, 6, 230)
    }
    for (const y of i % 2 === 0 ? [12, 80, 234] : [12, 137, 234]) {
      rect('#191e20', 12, y, 231, 9)
      rect(bar, 12, y, 231, 5)
    }
    rect('#10111577', 12, 12, 230, 12)
    rect('#00000044', 12, 12, 10, 230)
    rect('#f5eac966', 6, 246, 245, 6)
    c.restore()
  }
  return texture(c)
}

const signs = canvas(2048)
const signKeys = new Map<string, Rect>()
export function sign(label: string, bg = '#134539', fg = '#fffdf0', style = 'bold 100px Arial'): Rect {
  const key = label + bg + fg + style
  if (signKeys.has(key)) return signKeys.get(key)!
  const n = signKeys.size
  if (n >= 64) throw new Error('Street sign atlas full')
  signs.save()
  signs.translate((n % 4) * 512, Math.floor(n / 4) * 128)
  signs.fillStyle = bg
  signs.fillRect(0, 0, 512, 128)
  signs.lineWidth = 3
  signs.strokeStyle = fg
  signs.strokeRect(9, 9, 494, 110)
  signs.font = style
  signs.textAlign = 'center'
  signs.textBaseline = 'middle'
  signs.fillStyle = fg
  signs.fillText(label, 256, 69, 464)
  signs.restore()
  const x = (n % 4) * 0.25,
    y = 1 - Math.floor(n / 4) / 16
  const uv: Rect = [x + 0.001, y - 0.0615, x + 0.249, y - 0.001]
  signKeys.set(key, uv)
  return uv
}

function office(style: number) {
  const c = canvas(1024),
    r = random(819 + style)
  const facade = ['#87766b', '#a5adac', '#c8c2b9'][style]
  c.fillStyle = facade
  c.fillRect(0, 0, 1024, 1024)
  const width = [48, 58, 40][style]
  for (let row = 0; row < 16; row++)
    for (let col = 0; col < 16; col++) {
      const x = col * 64,
        y = row * 64
      const gradient = c.createLinearGradient(x, y, x + width, y + 50)
      gradient.addColorStop(0, choose(['#3a4958', '#54697c', '#748797', '#576776'], r))
      gradient.addColorStop(1, style === 0 ? '#211f22' : '#334453')
      c.fillStyle = gradient
      c.fillRect(x, y, width, style === 0 ? 58 : 49)
      c.fillStyle = '#171a1e77'
      c.fillRect(x, y, width, 5)
      c.fillRect(x, y, 5, 49)
      c.fillStyle = '#ecddc84d'
      c.fillRect(x + width, y, 4, 64)
      if (r() < 0.43) c.fillRect(x + 5, y + 5, width - 6, r() * 31)
      if (style === 1) {
        c.fillStyle = '#242e39'
        c.fillRect(x, y + 47, 64, 14)
        c.fillStyle = '#94adc8'
        c.fillRect(x + width, y, 3, 46)
      }
      if (style === 2 && row % 4 === 2) {
        c.fillStyle = '#746755'
        c.fillRect(x, y + 49, 64, 7)
        c.fillStyle = '#e0d7c4'
        c.fillRect(x, y + 56, 64, 7)
      }
    }
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map, vertexColors: true })
}

// Sixteen bays by sixteen floors. The shared glass has subtle variations in
// reflected sky and blinds; the surrounds distinguish steel, stone and precast.
function curtainWall(style: 'glass' | 'precast' | 'ribbon' | 'bronze') {
  const c = canvas(1024),
    r = random(9322)
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const stone = style === 'precast',
    ribbon = style === 'ribbon',
    bronze = style === 'bronze'
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 16; j++) {
      c.save()
      c.translate(i * 64, j * 64)
      const pane = c.createLinearGradient(0, 0, 10, 62)
      const light = 12 * Math.sin(i * 1.571) + r() * 13
      pane.addColorStop(0, bronze ? '#655952' : stone ? '#556677' : 'hsl(202 27% ' + (51 + light) + '%)')
      pane.addColorStop(1, bronze ? '#25252a' : stone ? '#272f39' : 'hsl(204 33% ' + (31 + light) + '%)')
      c.fillStyle = pane
      c.fillRect(0, 0, 64, 64)
      rect('#20384337', 0, 1, 64, 7)
      if (r() < 0.3) rect('#eff5ee4a', 0, 5, 64, 8 + 30 * r())
      if (r() < 0.05) rect('#fae2b361', 4, 11, 29, 3)
      for (const x of [0, 32]) {
        rect('#101c2c88', x, 0, 2, 64)
        rect('#d9eafa8c', x + 2, 0, 1, 64)
      }
      if (stone || bronze) {
        const trim = stone ? '#e3dccb' : '#926651'
        rect('#1a2029bb', 0, 0, 16, 64)
        rect('#1c2735b8', 0, 0, 64, 12)
        rect(trim, 0, 0, 64, stone ? 7 : 4)
        rect(trim, 0, 0, stone ? 12 : 9, 64)
        rect(stone ? '#afa99c' : '#603e34', stone ? 10 : 7, 0, 3, 64)
        rect(trim, 0, stone ? 49 : 57, 64, stone ? 15 : 7)
        rect('#ffffff80', 0, stone ? 49 : 57, 64, 2)
      } else if (ribbon) {
        rect('#23394f8a', 0, 40, 64, 12)
        rect('#dfded5', 0, 44, 64, 20)
        rect('#f8ffff', 0, 44, 64, 3)
        rect('#817f7b', 0, 61, 64, 3)
      } else {
        rect('#2a4a629c', 0, 48, 64, 14)
        rect('#a9c4d4', 0, 59, 64, 4)
        rect('#e6f4fe', 0, 59, 64, 1)
        rect('#d6e2e5bb', 0, 0, 2, 64)
      }
      c.restore()
    }
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: stone ? 0.66 : 0.29,
    metalness: stone ? 0.05 : 0.26,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: stone ? 0.067 : 0.16,
  })
}

export async function materials(scene: T.Scene) {
  const loader = new T.TextureLoader()
  const base = './materials/'
  const surface = async (name: string, color: number, strength: number, roughness = 0.9) => {
    const [map, normalMap] = await Promise.all(
      [name === 'brick_wall_001' ? 'diffuse' : 'diff', 'nor_gl'].map((s) =>
        loader.loadAsync(base + name + '_' + s + '_1k.jpg'),
      ),
    )
    map.colorSpace = T.SRGBColorSpace
    for (const t of [map, normalMap]) {
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 8
    }
    return new T.MeshStandardMaterial({
      color,
      map,
      normalMap,
      normalScale: new T.Vector2(strength, strength),
      roughness,
    })
  }
  const [asphalt, concrete, lawn, brick, stucco, sky, photos] = await Promise.all([
    surface('asphalt_02', 0xaaaeb4, 0.48),
    surface('concrete_pavement', 0xe2e0d8, 0.37),
    surface('grass_ground', 0xb9ce90, 0.65),
    surface('brick_wall_001', 0xffffff, 0.56),
    surface('grey_plaster', 0xffffff, 0.32),
    new HDRLoader().loadAsync(base + 'kloofendal_38d_partly_cloudy_puresky_1k.hdr'),
    loadPhotos(loader),
  ])
  pavement(asphalt, photos[photoKey('club')].map!)
  scene.environment = scene.background = sky
  sky.mapping = T.EquirectangularReflectionMapping
  scene.environmentIntensity = 0.34
  scene.backgroundIntensity = 0.86
  scene.backgroundRotation.y = scene.environmentRotation.y = 1.1
  brick.vertexColors = stucco.vertexColors = true
  const shadow = canvas(128)
  const gradient = shadow.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(22,14,10,.67)')
  gradient.addColorStop(0.56, 'rgba(22,14,10,.38)')
  gradient.addColorStop(1, 'rgba(22,14,10,0)')
  shadow.fillStyle = gradient
  shadow.fillRect(0, 0, 128, 128)
  const facade = canvas(512)
  facade.fillStyle = '#dddcd7'
  facade.fillRect(0, 0, 512, 512)
  const r = random(1)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      facade.fillStyle = choose(['#425060', '#62788c', '#63747c', '#333d43', '#898d8e'], r)
      facade.fillRect(i * 64 + 10, j * 64 + 8, 44, 42)
      facade.fillStyle = '#a2a09e'
      facade.fillRect(i * 64 + 10, j * 64 + 50, 45, 4)
    }
  const remote = texture(facade)
  remote.wrapS = remote.wrapT = T.RepeatWrapping
  const roadPaint = asphalt.map!.clone()
  roadPaint.repeat.set(0.35, 0.35)
  roadPaint.needsUpdate = true
  const finish: Finish = {
    ...photos,
    asphalt,
    concrete,
    lawn,
    brick,
    stucco,
    curb: new T.MeshStandardMaterial({ color: 0x938b7d, side: T.DoubleSide }),
    matte: new T.MeshStandardMaterial({ roughness: 0.78 }),
    metal: new T.MeshStandardMaterial({ metalness: 0.56, roughness: 0.33 }),
    paint: new T.MeshStandardMaterial({ metalness: 0.3, roughness: 0.22 }),
    unlit: new T.MeshBasicMaterial(),
    flat: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    roof: new T.MeshLambertMaterial({ vertexColors: true, map: stucco.map, side: T.DoubleSide }),
    curtain: curtainWall('glass'),
    precast: curtainWall('precast'),
    ribbon: curtainWall('ribbon'),
    bronze: curtainWall('bronze'),
    office0: office(0),
    office1: office(1),
    office2: office(2),
    distant: new T.MeshLambertMaterial({ vertexColors: true, map: remote }),
    glass: new T.MeshStandardMaterial({ map: windows(), vertexColors: true, roughness: 0.21, metalness: 0.32 }),
    label: new T.MeshStandardMaterial({ map: texture(signs), vertexColors: true, side: T.DoubleSide }),
    mark: new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    rails: new T.MeshStandardMaterial({
      map: roadPaint,
      vertexColors: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    shadow: new T.MeshBasicMaterial({
      map: texture(shadow),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  }
  return finish
}
