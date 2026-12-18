import * as T from 'three'
import { Batch, type Finish, type Elevation } from '../geometry'
import type { Mode } from './service'

// Approximate subway and tunnel portals in the street grid. GTFS has no height dimension.
export function tunnel(kind: Mode, route: string, x: number, z: number) {
  if (kind === 'bart') return z < 6710
  if (kind === 'caltrain')
    return (z > 3100 && z < 3810) || (z > 4430 && z < 4970) || (z > 6460 && z < 6890) || (z > 8220 && z < 8680)
  if (kind !== 'tram' || route === 'F') return false
  if (route === 'T') return z < 1465
  if (route === 'J' || route === 'N')
    return (x > -2070 && x < 1510 && z < 2220) || (route === 'N' && x < -2630 && x > -3730)
  return x > -5740 && x < 1510
}

// A cutaway for following underground service. It moves with the camera,
// while sleepers and tunnel lights advance by the train's travelled distance.
export function bore(flat: Elevation, finish: Finish) {
  const group = new T.Group(),
    b = new Batch(flat, finish)
  b.box(0x494646, 0, -0.26, 0, 240, 0.33, 24)
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 16
    b.solid(
      'box',
      0x56585b,
      0,
      10 * Math.sin(a),
      10 * Math.cos(a),
      240,
      2.1,
      0.45,
      0,
      'matte',
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -a),
    )
  }
  for (const z of [-0.77, 0.77]) b.box(0x959490, 0, -0.02, z, 240, 0.13, 0.12, 0, 'metal')
  for (let i = -120; i < 120; i++) b.box(0x514436, i, -0.1, 0, 0.23, 0.09, 2.48)
  for (let i = -120; i < 120; i += 8) {
    b.box(0xf8e8cc, i, 6, 7.78, 2.8, 0.18, 0.12, 0, 'unlit')
    b.box(0x8a929a, i, 4.2, -8.9, 0.18, 8, 0.45)
  }
  b.box(0x1d292d, -119, 4, 0, 1, 16, 24)
  b.box(0x1d292d, 119, 4, 0, 1, 16, 24)
  b.build(group, false)
  group.visible = false
  return group
}
