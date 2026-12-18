// Run with node --experimental-strip-types tools/remote/test-project.mjs --gpu
import assert from 'node:assert/strict'
import { projector } from './project.mjs'
import { screen } from '../quality.mjs'

const cpu = projector(false)
const test = projector(process.argv.includes('--gpu'))
const width = 1024,
  height = 512
const data = Buffer.alloc(width * height * 3)
for (let i = 0; i < data.length; i++) data[i] = (i * 23 + Math.floor(i / 17)) % 251
const pose = { x: 0, y: 2.35, z: 0, heading: 84.21 }
const frame = [1, 0, 0, 0, -1, 0, 0, 0, 1]
const job = { data, width, height, w: 214, h: 193, a: [-5, 19], dx: 10, dz: 0, roof: 10, bottom: 0 }
const cameras = [
  pose,
  { ...pose, heading: 260 },
  { ...pose, frame },
  ...['perspective', 'fisheye'].map((type) => ({
    ...pose,
    frame,
    lens: { type, parameters: [0.4, -0.04, 0.003], aspect: 2 },
  })),
]
for (const camera of cameras) {
  for (const z of [19, -19, 1]) {
    const sample = { ...job, camera, a: [-5, z] }
    const a = cpu(sample),
      b = test(sample)
    if (camera.lens && z !== 19) assert.equal(a, null)
    if (!a) assert.equal(b, null)
    else {
      assert.ok(a.rgb.equals(b.rgb), 'Projection mismatch')
      assert.deepEqual(screen(a.rgb, a.w, a.h, 15), screen(b.rgb, b.w, b.h, 15))
    }
  }
}
console.log('15 projection checks passed including cropped frames, panoramas and calibrated lenses')
