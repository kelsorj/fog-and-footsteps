import { cleanPage, foundation } from './vehicleMasks'
import * as T from 'three'
import { white, type Point, type Wall, type Finish, type Rect, type Building } from './geometry'

export type ProjectedWall = {
  pose?: { y: number }
  a: Point
  b: Point
  top: number
  base: number
  page: number
  uv: Rect
  photo: string
}
export type Facades = Record<string, ProjectedWall>

export async function loadFacades(finish: Finish, folder = './facades/'): Promise<Facades> {
  const loader = new T.TextureLoader()
  try {
    const response = await fetch(folder + 'manifest.json')
    if (!response.ok) return {}
    const { pages, walls, photos } = await response.json()
    const link = document.getElementById('mly-credit')
    if (link) link.hidden = !Object.values(photos).some((p) => (p as { profile?: string }).profile)
    await Promise.all(
      Array.from({ length: pages }, async (_, i) => {
        try {
          const map = await loader.loadAsync(folder + 'walls-' + i + '.jpg')
          cleanPage(map, walls, i)
          map.colorSpace = T.SRGBColorSpace
          map.anisotropy = 8
          finish['facade-' + i] = new T.MeshLambertMaterial({ map, vertexColors: true })
        } catch {
          /* A missing atlas page leaves only its walls procedural. */
        }
      }),
    )
    return walls
  } catch {
    return {}
  }
}

export function projected(w: Wall, building: Building, edge: number, facades: Facades) {
  const entry = facades[building.id + '-' + edge]
  if (!entry) return false
  const key = 'facade-' + entry.page
  const p = building.p,
    end = p[(edge + 1) % p.length]
  // A new geometry bake may reorder edges or split an existing footprint.
  if (
    !w.b.materials[key] ||
    entry.top !== building.top ||
    entry.a[0] !== w.x ||
    entry.a[1] !== w.z ||
    entry.b[0] !== end[0] ||
    entry.b[1] !== end[1]
  )
    return false
  w.face(key, white, 0, entry.base, w.len, entry.top - entry.base, 0, entry.uv, 0.89)
  foundation(w, building.id + '-' + edge, entry)
  w.ledge(0xcfc5b3, w.len / 2, entry.top - 0.09, w.len + 0.06, 0.23, 0.21)
  return true
}
