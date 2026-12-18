import * as T from 'three'
import { type Batch, type Point, type Rect, type Wall, white } from './geometry'

// Reference coordinates are measured in pixels on 330 px-wide proofs. The
// unmodified, higher-resolution Commons files and attribution are in public/.
const heights = {
  cathedral: 384,
  fairmont: 229,
  club: 440,
  tower: 440,
  california: 250,
  brick: 218,
  cistern: 330,
  bell: 330,
}
type Photo = keyof typeof heights
export const photoKey = (id: Photo) => 'photo-' + id

export async function loadPhotos(loader: T.TextureLoader) {
  const photos: Record<string, T.MeshLambertMaterial> = {}
  await Promise.all(
    (Object.keys(heights) as Photo[]).map(async (id) => {
      const map = await loader.loadAsync('./photos/' + id + '.jpg')
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      photos[photoKey(id)] = new T.MeshLambertMaterial({ map, vertexColors: true })
    }),
  )
  return photos
}

// Sample the bare pavement below the cable car at California & Powell.
// Mirror inside the crop so the rest of the photograph never repeats on the
// street. Keep the existing normal map, ambient occlusion and road markings.
export function pavement(asphalt: T.MeshStandardMaterial, photo: T.Texture) {
  asphalt.onBeforeCompile = (shader) => {
    shader.uniforms.streetTexture = { value: photo }
    shader.fragmentShader =
      'uniform sampler2D streetTexture;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
       vec2 patchUV = abs(fract(vMapUv * vec2(.91, 1.27)) * 2. - 1.);
       vec2 roadUV = (vec2(126., 9.) + patchUV * vec2(190., 92.)) / vec2(330., 440.);
       vec3 road = texture2D(streetTexture, roadUV).rgb;
       diffuseColor.rgb *= mix(vec3(1.), road * 3.8, .57);`,
      )
  }
}

// Corners follow the rendered wall from bottom left counterclockwise. Use
// explicit photo corners for receding cornices and tapered bell towers.
export function panel(
  w: Wall,
  id: Photo,
  u: number,
  y: number,
  width: number,
  height: number,
  crop: Rect | [Point, Point, Point, Point],
  out = 0.048,
  tint = white,
) {
  const key = photoKey(id)
  if (typeof crop[0] === 'number') {
    const [x1, y1, x2, y2] = crop as Rect
    w.face(key, tint, u, y, width, height, out, [
      x1 / 330,
      1 - y2 / heights[id],
      x2 / 330,
      1 - y1 / heights[id],
    ])
  } else {
    w.face(key, tint, u, y, width, height, out)
    const uv = w.b.surface(key).uv
    uv.length -= 8
    for (const [x, y] of crop as Point[]) uv.push(x / 330, 1 - y / heights[id])
  }
}

export function cover(b: Batch, id: 'cistern' | 'bell', x: number, z: number) {
  const m = b.surface(photoKey(id)),
    start = m.xyz.length / 3
  const radius = id === 'cistern' ? 0.48 : 0.37
  for (let i = -1; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      dx = i < 0 ? 0 : Math.cos(a),
      dz = i < 0 ? 0 : -Math.sin(a)
    const px = x + dx * radius,
      pz = z + dz * radius
    m.xyz.push(px, b.at(px, pz) + 0.041, pz)
    m.rgb.push(0.57, 0.56, 0.55)
    m.uv.push(0.5 + dx * 0.479, 0.5 - dz * 0.479)
    if (i >= 0) m.index.push(start, start + i + 1, start + 1 + ((i + 1) % 32))
  }
}
