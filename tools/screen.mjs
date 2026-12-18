import { readFile, readdir, mkdir, writeFile, rename, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { createInterface } from 'node:readline'
import { projector } from './remote/project.mjs'
import { screen } from './quality.mjs'
import { projectPhoto } from '../src/projection.ts'
const batch = process.argv.includes('--batch')
const rectify = projector(batch && process.argv.includes('--gpu'), process.argv.includes('--verify-gpu'))
const scratch = ((batch && process.env.SF_SURVEY_DIR) || '.cache/facades/pipeline') + '/'
const input = batch ? scratch + 'batch/' : '.cache/facades/screens/',
  folder = 'public/world/'
const json = async (path) => JSON.parse(await readFile(path, 'utf8'))
const {
  grid: [ox, oz, nx, nz, res],
  tiles,
} = await json(folder + 'index.json')
const heights = new Int16Array((await readFile(folder + 'relief.bin')).buffer)
function at(x, z) {
  const u = (x - ox) / res,
    v = (z - oz) / res,
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    k = i + j * nx
  if (i < 0 || j < 0 || i + 1 >= nx || j + 1 >= nz) return -1
  return (
    ((heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) +
      (heights[k + nx] * (1 - a) + heights[k + nx + 1] * a) * b) /
    100
  )
}
async function run(probe) {
  const results = {}
  const retain = batch && probe && process.env.SF_RETAIN === '1'
  const candidates = {}
  const catalog = {},
    report = {},
    reasons = {},
    owners = new Map()
  const pending = (await readdir(input)).filter((file) => file.endsWith('.json')).sort()
  if (!pending.length) throw Error('No local camera records. Collect previews before screening.')
  // Preserve distributed assets on a checkout whose private JPEG cache is empty.
  if (!batch && existsSync(folder + 'photos.json')) {
    const previous = await json(folder + 'photos.json')
    const active = new Set(pending.map((file) => file.slice(0, -5)))
    for (const [tile, rows] of Object.entries(previous.catalog))
      for (const [key, wall] of Object.entries(rows)) {
        if (
          (!previous.pipeline && active.has(wall.photo)) ||
          !knownTile(tile) ||
          !existsSync(folder + 'photos/' + key + '.webp')
        )
          continue
        ;(catalog[tile] ??= {})[key] = wall
        report[key] = { accepted: true, score: wall.score, reasons: [], retained: true }
      }
  }
  function knownTile(tile) {
    return tiles.includes(tile)
  }
  await mkdir(folder + 'photos', { recursive: true })
  sharp.cache(false)
  // The probe already compared every wall. Only re-open the winning frames to bake textures.
  const chosen = batch && !probe ? (await json(scratch + 'result.json')).catalog : undefined
  const winners =
    chosen && new Set(Object.values(chosen).flatMap((rows) => Object.values(rows).map((w) => w.photo)))
  const known = new Set(tiles)
  for (const file of pending) {
    const { pose, path, jobs } = await json(input + file)
    if (winners && !winners.has(pose.id)) continue
    const result = (results[pose.id] = { tested: 0, passed: 0, status: 'decode' })
    let image
    try {
      image = await sharp(path).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true })
    } catch {
      continue
    }
    const {
      data,
      info: { width, height, channels },
    } = image
    const validSize = (w, h) => (pose.lens ? Math.abs(w / h / pose.lens.aspect - 1) < 0.005 : w === h * 2)
    if (channels !== 3 || !validSize(width, height)) continue
    result.status = 'checked'
    const camera = { ...pose, y: at(pose.x, pose.z) + 2.35 }
    let highRes
    for (const job of jobs) {
      const { key, a, b, tile, top, base } = job
      if (!known.has(tile) || (chosen && chosen[tile]?.[key]?.photo !== pose.id)) continue
      if (!owners.has(tile)) {
        const { b } = await json(folder + tile + '.json')
        owners.set(tile, new Map(b.map((item) => [item.id, item.p])))
      }
      const [id, edge] = key.split('-')
      const ring = owners.get(tile).get(id)
      if (
        !ring ||
        !ring[edge] ||
        ring[edge].some((v, k) => v !== a[k]) ||
        ring[(+edge + 1) % ring.length].some((v, k) => v !== b[k])
      )
        continue
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz)
      const distance = ((pose.z - a[1]) * dx - (pose.x - a[0]) * dz) / len
      const span = top - base
      const bottom = Math.min(at(...a), at(...b)) - 0.6
      const roof = Math.max(at(...a), at(...b), at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) + span
      const sampling = (w, h) =>
        pose.lens ? (pose.lens.parameters[0] * Math.max(w, h)) / distance : w / (Math.PI * 2 * distance)
      const density = sampling(width, height)
      result.tested++
      const ref = batch ? pose.id + '/' + key : key
      if (
        span > distance * 1.8 ||
        len > distance * 2.6 ||
        distance < 5 ||
        bottom < -1 ||
        span < 3 ||
        camera.y < 2.4 ||
        Math.abs(bottom - camera.y) > 11
      ) {
        report[ref] = { accepted: false, reasons: ['geometry'] }
        continue
      }
      function project(image, pixels, max) {
        const {
          data,
          info: { width, height },
        } = image
        const scale = Math.min(pixels, sampling(width, height), max / Math.max(len, roof - bottom))
        const w = Math.max(24, Math.round(len * scale)),
          h = Math.max(24, Math.round((roof - bottom) * scale))
        return rectify({ data, width, height, w, h, camera, a, dx, dz, roof, bottom })
      }
      // A batch bake receives the exact winning wall and score from this batch's
      // probe. Reuse that decision and project the preview only for a fallback.
      const winner = chosen?.[tile]?.[key]
      let pixels
      let score = winner?.score
      if (!winner) {
        pixels = project(image, 22, 500)
        // A clipped frame can be a useful donor for an adjoining view.
        // Keep the original projection inputs, never an authenticated URL.
        const save = (rank, fraction) => {
          const offset = ((pose.x - a[0]) * dx + (pose.z - a[1]) * dz) / len - len / 2
          ;(candidates[pose.id] ??= []).push({
            tile,
            key,
            a,
            b,
            roof,
            bottom,
            density,
            cameraY: camera.y,
            fraction,
            rank: rank + Math.min(density, 40) / 4 - 6 * Math.abs(offset / distance),
            angle: Math.atan2(offset, distance),
          })
        }
        if (!pixels) {
          report[ref] = { accepted: false, reasons: ['outside frame'] }
          if (retain && !job.best && pose.lens && density >= 8) {
            let visible = 0
            for (let x = 0; x < 6; x++)
              for (let y = 0; y < 6; y++) {
                const f = (x + 0.5) / 6
                const [u, v] = projectPhoto(
                  camera,
                  a[0] + dx * f,
                  bottom + ((roof - bottom) * (y + 0.5)) / 6,
                  a[1] + dz * f,
                )
                if (u > 0.003 && v > 0.003 && u < 0.997 && v < 0.997) visible++
              }
            if (visible >= 10) save(12 + visible, visible / 36)
          }
          continue
        }
        const check = (report[ref] = screen(pixels.rgb, pixels.w, pixels.h, density))
        if (
          retain &&
          !job.best &&
          !check.accepted &&
          density >= 8 &&
          check.metrics.detail >= 2 &&
          check.metrics.clipping < 0.65 &&
          check.metrics.obstruction < 0.75
        )
          save(check.score, 1)
        if (!check.accepted) continue
        result.passed++
        score = check.score
      }
      const current = catalog[tile]?.[key]
      const best = Math.max(job.best ?? 0, current?.score ?? 0)
      // A manual upgrade may have acquired a larger copy of the same source.
      const upgrade = !batch && current?.photo === pose.id && score === best
      if (score <= best && !upgrade) continue
      if (!probe) {
        const original = path.replace('-preview.jpg', '.jpg')
        if (existsSync(original) && existsSync(original.replace('.jpg', '.json'))) {
          const meta = await json(original.replace('.jpg', '.json'))
          if (meta.id === pose.id && meta.credit.by === pose.by) {
            highRes ??= await sharp(original)
              .toColourspace('srgb')
              .removeAlpha()
              .raw()
              .toBuffer({ resolveWithObject: true })
              .catch(() => null)
            if (highRes && validSize(highRes.info.width, highRes.info.height) && highRes.info.channels === 3) {
              pixels = project(highRes, 64, 1200) ?? pixels
            }
          }
        }
        pixels ??= project(image, 22, 500)
        if (!pixels) continue
        const { rgb, w, h } = pixels
        if (upgrade && w * h <= current.w * current.h) continue
        const target = (batch ? scratch + 'batch/' : folder + 'photos/') + key + '.webp'
        await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
          .webp({ quality: 90 })
          .toFile(target + '.tmp')
        await rename(target + '.tmp', target)
      }
      ;(catalog[tile] ??= {})[key] = {
        a,
        b,
        roof,
        bottom,
        score,
        w: pixels.w,
        h: pixels.h,
        photo: pose.id,
        by: pose.by,
        profile: pose.profile,
        date: pose.date,
        source: pose.source,
        license: pose.license,
        x: pose.x,
        z: pose.z,
      }
    }
  }
  for (const r of Object.values(report))
    for (const reason of r.reasons) reasons[reason] = (reasons[reason] || 0) + 1
  if (batch) {
    await writeFile(scratch + 'result.json', JSON.stringify({ catalog, results, reasons, candidates }))
  } else {
    const total = Object.keys(report).length,
      accepted = Object.values(catalog).reduce((n, row) => n + Object.keys(row).length, 0)
    const summary = { total, accepted, tiles: Object.keys(catalog).length, reasons }
    const revision = String(Date.now())
    await writeFile('.cache/facades/quality.json', JSON.stringify({ summary, report }))
    await writeFile(
      folder + 'photos.tmp',
      JSON.stringify({
        summary,
        catalog,
        pipeline: true,
        revision,
        changes: 'Rectified, cropped, resampled and lit in the game. Adaptations CC BY-SA 4.0.',
        license: 'https://creativecommons.org/licenses/by-sa/4.0/',
      }),
    )
    await rename(folder + 'photos.tmp', folder + 'photos.json')
    await writeFile(folder + 'revision.tmp', JSON.stringify({ revision, accepted }))
    await rename(folder + 'revision.tmp', folder + 'revision.json')
    // Remove only generated files from earlier passes that no longer qualify.
    const keep = new Set(Object.values(catalog).flatMap((t) => Object.keys(t)))
    for (const name of await readdir(folder + 'photos')) {
      if (/^\d{7}-\d+\.webp$/.test(name) && !keep.has(name.split('.')[0]))
        await unlink(folder + 'photos/' + name)
    }
    console.log(summary)
  }
}

if (batch && process.argv.includes('--serve')) {
  // Reuse decoded terrain, Node and the CUDA context for consecutive batches.
  const lines = createInterface({ input: process.stdin, terminal: false })
  for await (const task of lines) {
    if (task !== 'probe' && task !== 'bake') throw Error('Unknown screening task')
    await run(task === 'probe')
    console.log('ready')
  }
} else await run(batch && process.argv.includes('--probe'))
