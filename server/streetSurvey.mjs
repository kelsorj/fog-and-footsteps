// The dev server exposes a single building or street sample's viewer link and local USDA photo.
// Never serve queue contents, private photos, credentials or user-supplied paths.
import { readFile, stat } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
const execute = promisify(execFile)
const loading = new Set()
const root = '.cache/building-audit/'
const cache = new Map()
async function index(file) {
  const path = root + file
  const mtime = (await stat(path)).mtimeMs
  let entry = cache.get(file)
  if (entry?.mtime !== mtime) {
    entry = { mtime, data: readFile(path, 'utf8').then(JSON.parse) }
    cache.set(file, entry)
  }
  return entry.data
}
async function alternateAngles(id, primary) {
  if (!primary) return []
  const group = (await index('angles.json').catch(() => ({})))[id]
  return group?.[0] === primary ? group.slice(1, 4) : []
}

async function previewArgs(ref, frame, slot) {
  if (/^registered\/\d{7}(?:\.\d+)?$/.test(ref)) return ['--registered', ref.slice(11)]
  if (!frame && !/^\d{7}(?:\.\d+)?$/.test(ref)) return
  const primary = frame ? frame[2] : (await index('leads.json'))[ref]
  const angle = slot && (await alternateAngles(ref, primary))[Number(slot[2]) - 1]
  if (slot && !angle) return
  const key = angle ? angle[0] : primary
  const target = angle
    ? angle.slice(1)
    : frame ?? (await index('aim.json').catch(() => ({})))[ref] ?? (await index('naip/index.json'))[ref]
  if (key && /^\d+$/.test(key) && target) return [key, String(target[0]), String(target[1])]
}

export function streetSurvey(enabled = false) {
  return async (req, res, next) => {
    if (!req.url?.startsWith('/api/street-survey/')) return next()
    const reply = (code, content, type = 'application/json') => {
      res.writeHead(code, {
        'Content-Type': type,
        'Cache-Control': type === 'image/jpeg' ? 'private, max-age=3600' : 'no-store',
        'Cross-Origin-Resource-Policy': 'same-origin',
      })
      res.end(content)
    }
    if (
      req.method !== 'GET' ||
      !['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host) ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return reply(403, '{}')
    const key = req.url.slice('/api/street-survey/'.length)
    try {
      if (/^\d{6}_\d{7}\.jpg$/.test(key))
        return reply(200, await readFile(root + 'naip/' + key), 'image/jpeg')
      if (req.headers['x-street-survey'] !== '1') return reply(403, '{}')
      if (key === 'progress') {
        const { updated, processed, eligible, service, phase, published, audit, recovery } = JSON.parse(
          await readFile('.cache/facades/pipeline/remote-status.json', 'utf8'),
        )
        return reply(
          200,
          JSON.stringify({
            updated,
            processed,
            eligible,
            service,
            phase,
            published,
            audit: audit && {
              stage: audit.stage,
              checked: audit.checked,
              total: audit.total,
              updated: audit.updated,
            },
            recovery: recovery && {
              phase: recovery.phase,
              checked: recovery.checked,
              total: recovery.total,
              updated: recovery.updated,
              added: recovery.new_footprints,
            },
          }),
        )
      }
      // The same restricted lookup serves both links and perspective previews.
      // Accept only indexed views. Never relay a caller-provided photo ID or pose.
      const preview = key.startsWith('photo/')
      const slot = preview && /^photo\/(\d{7}(?:\.\d+)?)\/([123])$/.exec(key)
      const ref = slot ? slot[1] : preview ? key.slice(6) : key
      const side = /^side\/(\d{6,8}\/[01])\/(\d{1,4})$/.exec(ref)
      const footprint = /^\d{7}(?:\.\d+)?$/.test(ref)
      let frame
      if (side) {
        frame = (await index('side-views.json'))[side[1]]?.[Number(side[2])]
        if (!frame) return reply(404, '{}')
        if (!preview) {
          const [e, n, lead, x, z, aerial] = frame
          return reply(
            200,
            JSON.stringify({ preview: enabled, lead, center: [x, z], target: aerial ? [e, n] : null }),
          )
        }
      }
      if (preview) {
        if (!enabled) return reply(404, '{}')
        const args = await previewArgs(ref, frame, slot)
        if (!args) return reply(404, '{}')
        const key = args[0] === '--registered' ? ref : args[0]
        if (loading.size >= 2 || loading.has(key)) return reply(429, '{}')
        loading.add(key)
        try {
          const { stdout } = await execute(
            '.venv/bin/python',
            ['tools/street_preview.py', ...args],
            { timeout: 42000, maxBuffer: 6 * 1024 * 1024 },
          )
          return reply(200, stdout)
        } finally {
          loading.delete(key)
        }
      }
      if (!footprint) return reply(404, '{}')
      const [roofs, leads, uses, stories, offAxis] = await Promise.all([
        index('naip/index.json').catch(() => ({})),
        index('leads.json').catch(() => ({})),
        index('land-use/index.json').catch(() => ({})),
        index('stories/index.json').catch(() => ({})),
        enabled ? index('off-axis.json').catch(() => ({})) : {},
      ])
      const alternates = enabled ? (await alternateAngles(key, leads[key])).length : 0
      return reply(
        200,
        JSON.stringify({
          preview: enabled,
          alternates,
          preferAlternate: alternates > 0 && offAxis[key] === leads[key],
          roof: roofs[key],
          lead: leads[key],
          use: uses[key],
          story: stories[key],
        }),
      )
    } catch {
      return reply(404, '{}')
    }
  }
}
