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
export { cell } from './geometry'

// Repeat the bronze scrollwork across a whole bay on a single quad.
function clubFence() {
  const c = canvas(128)
  c.strokeStyle = '#fff'
  c.lineWidth = 6
  for (const y of [4, 17, 111, 124]) {
    c.moveTo(0, y)
    c.lineTo(128, y)
  }
  for (const x of [0, 64, 128]) {
    c.moveTo(x, 0)
    c.lineTo(x, 128)
    for (const dir of [-1, 1]) {
      c.moveTo(x, 17)
      c.bezierCurveTo(x + 76 * dir, 18, x + 12 * dir, 55, x + 14 * dir, 36)
      c.moveTo(x, 111)
      c.bezierCurveTo(x + 76 * dir, 110, x + 12 * dir, 73, x + 14 * dir, 92)
      c.moveTo(x, 32)
      c.quadraticCurveTo(x + 64 * dir, 64, x, 96)
    }
  }
  c.stroke()
  const map = texture(c)
  map.wrapS = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.38, side: T.DoubleSide })
}

// A repeating diamond fades into a thin veil in the mipmaps. The tracks
// must remain visible through the yard fence even from across the street.
function chainLink() {
  const c = canvas(64)
  c.strokeStyle = '#fff'
  c.lineWidth = 2.5
  c.moveTo(0, 0)
  c.lineTo(64, 64)
  c.moveTo(0, 64)
  c.lineTo(64, 0)
  c.stroke()
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshBasicMaterial({
    map,
    color: 0x525c59,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
}

// A single atlas contains variable reveals, reflected silhouettes, glazing bars,
// blinds, and curtains. The tint varies deterministically from room to room.
export function glazeWindows(finish: Finish) {
  // Use only the upper stories of the existing, credited SF panels as a
  // reflection layer. No added texture, second scene render or per-frame work.
  const street = (finish['facade-0'] as T.MeshLambertMaterial | undefined)?.map?.image
  const stone = (finish[photoKey('california')] as T.MeshLambertMaterial).map?.image
  const brick = (finish[photoKey('brick')] as T.MeshLambertMaterial).map?.image
  const c = canvas(2048),
    r = random(873)
  for (let i = 0; i < 64; i++) {
    c.save()
    c.translate((i % 8) * 256, Math.floor(i / 8) * 256)
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const bright = i < 32,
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
    // The left and right upper facades on page zero are Panoramax and
    // Mapillary respectively. Reverse the view and vary it between rooms.
    const image = i % 4 < 2 ? street : i % 4 === 2 ? stone : brick
    if (image instanceof HTMLImageElement || image instanceof HTMLCanvasElement) {
      const u = i % 4 < 2 ? (i % 4 === 0 ? 0.024 : 0.579) : 0.04
      const width = i % 4 < 2 ? 0.16 : 0.45
      const height = i % 4 < 2 ? 0.22 : 0.36
      const x = u + (i % 7) * width / 7
      c.save()
      c.translate(239, 14)
      c.scale(-1, 1)
      c.globalAlpha = win ? 0.11 : 0.28
      c.drawImage(image, x * image.width, (0.04 + (i % 3) * 0.045) * image.height,
        width * image.width, height * image.height, 0, 0, 222, 222)
      c.restore()
    }
    // Integrate the head shadow, side reveal and a faint sky reflection
    // into the same glass atlas as the blinds. Keep frames out of the glare.
    const reveal = c.createLinearGradient(0, 14, 0, 238)
    reveal.addColorStop(0, '#04090ec9')
    reveal.addColorStop(0.18, '#0a0f1908')
    reveal.addColorStop(0.84, '#0a0f1900')
    reveal.addColorStop(1, '#05090e63')
    c.fillStyle = reveal
    c.fillRect(16, 14, 223, 224)
    const reflection = c.createLinearGradient(20, 8, 188, 240)
    reflection.addColorStop(0, '#e3f7ff42')
    reflection.addColorStop(0.43, '#cbeaff19')
    reflection.addColorStop(0.44, '#daeeff05')
    reflection.addColorStop(1, '#c4e3ff10')
    c.fillStyle = reflection
    c.fillRect(17, 15, 222, 221)
    for (const x of i < 16 ? [15, 87, 165, 234] : i < 48 ? [15, 125, 234] : [15, 234]) {
      rect('#12171c', x - 2, 12, 10, 230)
      rect(bar, x, 12, 6, 230)
      rect('#ffffff66', x, 12, 1, 230)
    }
    for (const y of i < 16 || i >= 48 ? [12, 80, 234] : [12, 137, 234]) {
      rect('#191e20', 12, y, 231, 9)
      rect(bar, 12, y, 231, 5)
      rect('#fff8e889', 12, y, 231, 1)
    }
    rect('#10111577', 12, 12, 230, 12)
    rect('#00000044', 12, 12, 10, 230)
    rect('#f5eac966', 6, 246, 245, 6)
    c.restore()
  }
  const glass = finish.glass as T.MeshStandardMaterial
  glass.map = texture(c)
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

// Bake daylight, reveals and glazing bars once for streamed walls and the
// skyline. Each of the 64 bays can mip down independently at city scale.
function distantWindows() {
  const c = canvas(512),
    r = random(621)
  c.fillStyle = '#efede8'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 64; i++) {
    c.save()
    c.translate((i % 8) * 64, Math.floor(i / 8) * 64)
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    rect('#d0ccc4', 0, 0, 64, 2)
    rect('#f9f9f9', 0, 2, 64, 1)
    rect('#c3bdb2', 10, 8, 44, 45)
    rect('#57534e', 11, 8, 42, 44)
    rect('#202833', 13, 10, 38, 41)
    const sky = c.createLinearGradient(0, 10, 0, 50)
    sky.addColorStop(0, choose(['#abc1cd', '#7695ae', '#b1c1cd', '#687a89'], r))
    sky.addColorStop(0.52, '#546371')
    sky.addColorStop(1, i % 13 === 0 ? '#edc583' : '#303942')
    c.fillStyle = sky
    c.fillRect(14, 11, 36, 39)
    for (let x = 14; x < 50; x += 6) rect('#171e2a55', x, 27 + r() * 12, 6, 12)
    if (r() < 0.54) rect('#dccfbeb0', 14, 11, 36, 6 + Math.floor(24 * r()))
    rect('#27272b88', 14, 11, 36, 4)
    rect('#27272b77', 14, 11, 3, 38)
    const trim = i % 3 === 0 ? '#dbd6c9' : '#343b3d'
    rect(trim, 31, 10, 2, 41)
    rect(trim, 13, 22, 38, 2)
    rect('#948f86', 9, 53, 46, 4)
    rect('#fffdf8', 8, 51, 48, 2)
    c.restore()
  }
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 1
  return map
}

// Match the mean of the plaster sample used to calibrate surveyed roof
// tints. Break up the surface with roll seams, patches and fine aggregate.
function roofing() {
  const c = canvas(512),
    r = random(1034)
  const image = c.createImageData(512, 512)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const i = (y * 512 + x) * 4
      const grain = (r() + r() - 1) * 23
      image.data.set([142 + grain, 136 + grain, 119 + grain, 255], i)
    }
  c.putImageData(image, 0, 0)
  for (let i = 0; i < 135; i++) {
    const size = 3 + r() * 62
    const x = size + r() * (512 - size * 2),
      y = size + r() * (512 - size * 2)
    const stain = c.createRadialGradient(x, y, 0, x, y, size)
    stain.addColorStop(0, r() < 0.65 ? '#342e220b' : '#e9dfca12')
    stain.addColorStop(1, 'transparent')
    c.fillStyle = stain
    c.fillRect(x - size, y - size, size * 2, size * 2)
  }
  for (let x = 0; x < 512; x += 64) {
    const joint = Math.floor(30 + r() * 450)
    c.fillStyle = '#29262146'
    c.fillRect(x, 0, 1, 512)
    c.fillRect(x, joint, 64, 1)
    c.fillStyle = '#fff4e02b'
    c.fillRect(x + 1, 0, 1, 512)
    c.fillRect(x, joint + 1, 64, 1)
    if (r() < 0.5) {
      c.fillStyle = '#39383426'
      c.fillRect(x + 12, joint - 12, 31, 23)
      c.fillStyle = '#d3caba26'
      c.fillRect(x + 14, joint - 10, 27, 19)
    }
  }
  const map = texture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

// One atlas and one instanced box replace each multi-part condenser.
function condenser() {
  const c = canvas(256)
  c.fillStyle = '#c6c5ba'
  c.fillRect(0, 0, 256, 256)
  c.save()
  c.translate(128, 64)
  c.scale(1, 0.43)
  function ring(radius: number, color: string) {
    c.beginPath()
    c.arc(0, 0, radius, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  ring(113, '#e5e4d8')
  ring(109, '#6b6c66')
  ring(101, '#192327')
  for (let i = 0; i < 7; i++) {
    c.rotate((Math.PI * 2) / 7)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(-16, -65, 36, -84)
    c.lineTo(61, -52)
    c.closePath()
    c.fillStyle = '#687075'
    c.fill()
  }
  c.strokeStyle = '#9ca19f'
  c.lineWidth = 2
  for (let radius = 22; radius < 102; radius += 9) {
    c.beginPath()
    c.arc(0, 0, radius, 0, 2 * Math.PI)
    c.stroke()
  }
  ring(18, '#acaea3')
  c.restore()
  c.fillStyle = '#414949'
  c.fillRect(9, 139, 200, 104)
  for (let y = 141; y < 242; y += 5) {
    c.fillStyle = '#95988e'
    c.fillRect(10, y, 198, 2)
  }
  c.fillStyle = '#bdbeb4'
  for (let x = 57; x < 204; x += 50) c.fillRect(x, 137, 4, 108)
  c.fillStyle = '#686a66'
  c.fillRect(220, 145, 25, 15)
  c.fillRect(0, 250, 256, 6)
  return new T.MeshLambertMaterial({ map: texture(c) })
}

// Add stains and hairline cracks once, before upload. The shared tile
// keeps the original dimensions, normal map, and number of texture samples.
function patina(map: T.Texture, road: boolean) {
  const source = map.image as HTMLImageElement
  const n = source.width
  const ctx = canvas(n),
    r = random(road ? 113 : 787)
  ctx.drawImage(source, 0, 0)
  for (let i = 0; i < 42; i++) {
    const x = r() * n,
      y = r() * n
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, road ? 0.5 + r() : 2 + r() * 2)
    const radius = 12 + r() * 68
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    shade.addColorStop(0, road ? '#201d1980' : '#59443531')
    shade.addColorStop(1, '#382d2100')
    ctx.fillStyle = shade
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
    ctx.restore()
  }
  if (road)
    for (let i = 0; i < 5; i++) {
      let x = 100 + r() * (n - 200),
        y = 120 + r() * (n - 320)
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let j = 0; j < 22; j++) {
        x += r() * 26 - 13
        y += r() * 14
        ctx.lineTo(x, y)
        if (j % 7 === 4) {
          ctx.lineTo(x - 9, y + 9)
          ctx.lineTo(x - 26, y + 11)
          ctx.moveTo(x, y)
        }
      }
    }
  map.image = ctx.canvas
  map.needsUpdate = true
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
    if (name === 'asphalt_02' || name === 'grey_plaster' || name === 'brick_wall_001')
      patina(map, name === 'asphalt_02')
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
  // Reuse both pavement textures. The district sidewalk contact map
  // darkens the recessed lobby and would turn the narrow lane black.
  const apron = concrete.clone()
  apron.color.setHex(0xbc6653)
  const paved = concrete.clone()
  paved.color.setHex(0xf1f1ef)
  pavement(asphalt, photos[photoKey('club')].map!)
  scene.environment = scene.background = sky
  sky.mapping = T.EquirectangularReflectionMapping
  scene.environmentIntensity = 0.34
  scene.backgroundIntensity = 0.86
  scene.backgroundRotation.y = scene.environmentRotation.y = 1.1
  brick.vertexColors = stucco.vertexColors = true
  // Share the plaster maps. The local V coordinate counts down from the
  // roof edge. Negative V marks horizontal siding on low residential rows.
  const cladding = stucco.clone()
  cladding.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float below = abs(vMapUv.y)*5.;
      float course = below*5.0;
      float fade = 1. - smoothstep(.18,.48,fwidth(course));
      float edge = fract(course);
      float joint = smoothstep(.82,1.,edge)*.27 - (1.-smoothstep(.0,.14,edge))*.09;
      float siding = step(vMapUv.y,0.)*fade;
      float eave = .29*(1.-smoothstep(.03,.46,below));
      diffuseColor.rgb *= (1.-siding*joint)*(1.-eave);`,
    )
  }
  const shadow = canvas(128)
  const gradient = shadow.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(22,14,10,.67)')
  gradient.addColorStop(0.56, 'rgba(22,14,10,.38)')
  gradient.addColorStop(1, 'rgba(22,14,10,0)')
  shadow.fillStyle = gradient
  shadow.fillRect(0, 0, 128, 128)
  const pool = canvas(64)
  const glow = pool.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, '#ffe0b1')
  glow.addColorStop(0.52, '#ffca7d6e')
  glow.addColorStop(1, '#ffbb6500')
  pool.fillStyle = glow
  pool.fillRect(0, 0, 64, 64)
  const finish: Finish = {
    lampPool: new T.MeshBasicMaterial({
      map: texture(pool),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      opacity: 0,
    }),
    ...photos,
    asphalt,
    paved,
    apron,
    concrete,
    lawn,
    brick,
    stucco,
    cladding,
    curb: new T.MeshStandardMaterial({ color: 0x938b7d, side: T.DoubleSide }),
    matte: new T.MeshStandardMaterial({ roughness: 0.78 }),
    metal: new T.MeshStandardMaterial({ metalness: 0.56, roughness: 0.33 }),
    paint: new T.MeshStandardMaterial({ metalness: 0.3, roughness: 0.22 }),
    unlit: new T.MeshBasicMaterial(),
    flat: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    chainLink: chainLink(),
    clubFence: clubFence(),
    roof: new T.MeshLambertMaterial({ vertexColors: true, map: roofing(), side: T.DoubleSide }),
    curtain: curtainWall('glass'),
    precast: curtainWall('precast'),
    ribbon: curtainWall('ribbon'),
    bronze: curtainWall('bronze'),
    office0: office(0),
    office1: office(1),
    office2: office(2),
    distant: new T.MeshLambertMaterial({ vertexColors: true, map: distantWindows() }),
    condenser: condenser(),
    glass: new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.21,
      metalness: 0.32,
    }),
    label: new T.MeshStandardMaterial({ map: texture(signs), vertexColors: true, side: T.DoubleSide }),
    mark: new T.MeshStandardMaterial({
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
