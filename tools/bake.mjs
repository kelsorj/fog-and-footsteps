// Reproject each facade at build time. Large source panoramas stay outside
// public/ and neither API keys nor remote requests are needed during play.
import sharp from 'sharp'
import { readFile, writeFile, rename, mkdir, unlink, readdir } from 'node:fs/promises'
import { projectPhoto } from '../src/projection.ts'

const tile = process.argv[2]
if (tile && !/^-?\d+_-?\d+$/.test(tile)) throw Error('Invalid tile')
const folder = 'public/facades/' + (tile ? 'tiles/' + tile + '/' : '')
await mkdir(folder, { recursive: true })
const { jobs, buildings } = JSON.parse(
  await readFile('.cache/facades/jobs' + (tile ? '-' + tile : '') + '.json', 'utf8'),
)
const size = 2048,
  pad = 6
const pages = [],
  walls = {},
  photos = {}
const clamp = (x, max) => Math.min(max, Math.max(0, x))

function project(job, image, width, height) {
  const { w, h, a, b, top, base, photo, page, x, y } = job
  for (let col = -pad; col < w + pad; col++) {
    const f = (clamp(col, w - 1) + 0.5) / w,
      wx = a[0] + (b[0] - a[0]) * f,
      wz = a[1] + (b[1] - a[1]) * f
    for (let row = -pad; row < h + pad; row++) {
      const wy = top - ((top - base) * (clamp(row, h - 1) + 0.5)) / h
      const [u, v] = projectPhoto(photo, wx, wy, wz)
      // Bilinear sample across the panorama seam and dilate edges into
      // the gutter so neighbouring facades do not bleed through mipmaps.
      const px = (u - Math.floor(u)) * width - 0.5,
        py = clamp((1 - v) * height - 0.5, height - 1.001)
      const ix = Math.floor(px),
        iy = Math.floor(py),
        s = px - ix,
        t = py - iy
      const left = (((ix + width) % width) + iy * width) * 3,
        right = (((ix + 1) % width) + iy * width) * 3
      const dst = ((y + row) * size + x + col) * 3
      for (let k = 0; k < 3; k++) {
        const a0 = image[left + k] * (1 - s) + image[right + k] * s
        const a1 = image[left + width * 3 + k] * (1 - s) + image[right + width * 3 + k] * s
        pages[page][dst + k] = Math.round(a0 * (1 - t) + a1 * t)
      }
    }
  }
}
for (const job of jobs) {
  const width = Math.hypot(job.b[0] - job.a[0], job.b[1] - job.a[1]),
    height = job.top - job.base
  const density = Math.min(24, 1340 / Math.max(width, height))
  job.w = Math.ceil(density * width)
  job.h = Math.ceil(density * height)
}
if (!jobs.length) throw Error('No facade projections selected')
let x = pad,
  y = pad,
  row = 0
const nextPage = () => {
  pages.push(Buffer.alloc(size * size * 3, 125))
  x = y = pad
  row = 0
}
nextPage()
for (const job of jobs.sort((a, b) => b.h - a.h)) {
  const { w, h } = job
  if (x + w + pad > size) {
    x = pad
    y += row + pad * 2
    row = 0
  }
  if (y + h + pad > size) nextPage()
  Object.assign(job, { x, y, page: pages.length - 1 })
  x += w + pad * 2
  row = Math.max(row, h)
}
sharp.cache(false)
for (const [path, list] of Object.entries(Object.groupBy(jobs, (j) => j.path))) {
  const { data, info } = await sharp(path)
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  if (info.channels !== 3 || info.width !== 2 * info.height)
    throw Error('Expected an equirectangular photo at ' + path)
  for (const job of list) {
    const { key, photo, page, x, y, w, h, a, b, top, base } = job
    project(job, data, info.width, info.height)
    const { x: cx, y: cy, z: cz, grade, heading, frame, ...credit } = photo
    walls[key] = {
      photo: photo.id,
      pose: { x: cx, y: cy, z: cz, grade, heading, frame },
      page,
      a,
      b,
      base,
      top,
      uv: [x / size, 1 - (y + h) / size, (x + w) / size, 1 - y / size],
    }
    photos[photo.id] = credit
  }
}
for (const [i, data] of pages.entries()) {
  const target = folder + 'walls-' + i + '.jpg'
  await sharp(data, { raw: { width: size, height: size, channels: 3 } })
    .jpeg({ quality: 93, chromaSubsampling: '4:4:4' })
    .toFile(target + '.tmp')
  await rename(target + '.tmp', target)
}
await writeFile(
  folder + 'manifest.json',
  JSON.stringify({
    buildings,
    pages: pages.length,
    walls,
    photos,
    changes:
      'Panoramas projected, cropped and resampled onto 3D walls, with in-game lighting. Adaptations licensed under CC BY-SA 4.0.',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  }),
)
console.log(jobs.length, 'walls from', Object.keys(photos).length, 'cameras on', pages.length, 'atlas pages')

for (const file of await readdir(folder)) {
  const match = file.match(/^walls-(\d+)\.jpg$/)
  if (match && Number(match[1]) >= pages.length) await unlink(folder + file)
}
