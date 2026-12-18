import { createRequire } from 'node:module'
import { projectPhoto } from '../../src/projection.ts'

function cpu({ data, width, height, w, h, camera, a, dx, dz, roof, bottom }) {
  const pose = camera
  const rgb = Buffer.alloc(w * h * 3)

  for (let i = 0; i < w; i++) {
    const f = (i + 0.5) / w
    for (let j = 0; j < h; j++) {
      const [u, v] = projectPhoto(
        camera,
        a[0] + dx * f,
        roof - ((j + 0.5) * (roof - bottom)) / h,
        a[1] + dz * f,
      )
      if (pose.lens && !(u >= 0.002 && u <= 0.998 && v >= 0.002 && v <= 0.998)) return null
      const x = (u - Math.floor(u)) * width,
        y = Math.max(0, Math.min(height - 1.001, (1 - v) * height)),
        ix = Math.floor(x),
        iy = Math.floor(y)
      const left = (ix + iy * width) * 3,
        right = (((ix + 1) % width) + iy * width) * 3,
        s = x - ix,
        t = y - iy
      const out = (i + w * j) * 3,
        stride = width * 3
      for (let c = 0; c < 3; c++) {
        const upper = data[left + c] * (1 - s) + data[right + c] * s
        const lower = data[left + c + stride] * (1 - s) + data[right + c + stride] * s
        rgb[out + c] = Math.round(upper * (1 - t) + lower * t)
      }
    }
  }

  return { rgb, w, h }
}

export function projector(accelerate, verify = false) {
  if (!accelerate) return cpu
  const gpu = createRequire(import.meta.url)('./project.node')
  return (job) => {
    const { data, width, height, w, h, camera, a, dx, dz, roof, bottom } = job
    if (camera.grade && !camera.frame) return cpu(job)
    const { x, y, z, heading, frame, lens } = camera
    const mode = !frame ? 0 : !lens ? 1 : lens.type === 'fisheye' ? 3 : 2
    const geometry = new Float64Array([
      width,
      height,
      w,
      h,
      a[0],
      a[1],
      dx,
      dz,
      roof,
      bottom,
      x,
      y,
      z,
      heading,
      mode,
      ...(frame ?? Array(9).fill(0)),
      ...(lens?.parameters ?? [0, 0, 0]),
      lens?.aspect ?? 1,
    ])
    const rgb = Buffer.allocUnsafe(w * h * 3)
    const output = gpu(data, rgb, Buffer.from(geometry.buffer)) ? { rgb, w, h } : null
    if (verify) {
      const expected = cpu(job)
      if (expected ? !output || !expected.rgb.equals(output.rgb) : output)
        throw Error('CPU / CUDA projection mismatch')
    }
    return output
  }
}
