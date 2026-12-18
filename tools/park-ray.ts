import * as T from 'three'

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
