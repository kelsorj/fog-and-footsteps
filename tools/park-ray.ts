import * as T from 'three'
import type { IslandData } from '../src/islands'

// Check the actual triangles, independent of the 2D tests used for walking.
export function surfaceAt(group: T.Object3D, x: number, z: number) {
  group.updateWorldMatrix(true, true)
  const ray = new T.Raycaster(new T.Vector3(x, 500, z), new T.Vector3(0, -1, 0))
  const hit = ray.intersectObject(group)[0]
  return [hit?.object.name ?? null, hit?.point.y ?? null]
}

// Bridges can have more than one roadway over a given point. Exclude
// instanced columns and trusses when checking the height of each slab.
export function elevations(group: T.Object3D, x: number, z: number) {
  group.updateWorldMatrix(true, true)
  const ray = new T.Raycaster(new T.Vector3(x, 500, z), new T.Vector3(0, -1, 0))
  return ray.intersectObjects(group.children.filter((m) => m.name === 'flat')).map((hit) => hit.point.y)
}

// Check the actual column boxes under the Yerba Buena approach. Regular
// spacing alone put a pair of them in the bend of Healy Avenue.
export function islandPiers(group: T.Object3D, island: IslandData) {
  const lines = [...island.roads]
  for (const kind of ['trail', 'service', 'promenade']) {
    for (const path of island.ground[kind]) lines.push([kind, kind === 'trail' ? 2 : 4, path])
  }
  let count = 0,
    clearance = Infinity,
    nearest = ''
  const matrix = new T.Matrix4()
  const segment = new T.Line3(),
    point = new T.Vector3(),
    edge = new T.Vector3()
  for (const mesh of group.children) {
    if (!(mesh instanceof T.InstancedMesh)) continue
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      const m = matrix.elements
      const x = m[12],
        z = m[14]
      // Tall vertical shafts begin three meters below sea level.
      if (x < 4000 || x >= 4660 || z <= -2060 || m[5] < 20 || Math.abs(m[13] - m[5] / 2 + 3) > 0.01) continue
      count++
      point.set(x, 0, z)
      const radius = Math.hypot(m[0], m[10]) / 2
      for (const [name, width, path] of lines) {
        for (const [k, [u, v]] of path.entries()) {
          if (!k) continue
          segment.start.set(path[k - 1][0], 0, path[k - 1][1])
          segment.end.set(u, 0, v)
          segment.closestPointToPoint(point, true, edge)
          const distance = point.distanceTo(edge) - radius - width / 2
          if (distance < clearance) {
            clearance = distance
            nearest = name
          }
        }
      }
    }
  }
  return { count, clearance, nearest }
}
