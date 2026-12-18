import * as T from 'three'
import { stairHeight, tread } from '../src/stationLayout'
import type { StationModel } from '../src/stationModel'

export function topHeight(root: T.Object3D) {
  return new T.Box3().setFromObject(root).max.y
}

// Walking uses an analytic floor. Also check the actual triangles in the
// scene so a stray platform slab can't seal a flight that still passes walk().
export function checkClearance(model: StationModel) {
  model.scene.updateMatrixWorld(true)
  const meshes = model.scene.children.filter((o) => o instanceof T.Mesh)
  const ray = new T.Raycaster()
  ray.ray.direction.set(0, -1, 0)
  ray.far = 2.35
  for (const f of model.plan.flights) {
    for (let x = f.start + tread / 2; x < f.end; x += tread) {
      const y = stairHeight(f, x)
      ray.ray.origin.set(x, y + 2.03, f.z)
      const hit = ray.intersectObjects(meshes, false)[0]
      if (!hit || Math.abs(hit.point.y - y) > 0.18)
        throw Error(`Stair at ${x},${f.z} needs floor at ${y}, saw ${hit?.point.y}`)
    }
  }
}
