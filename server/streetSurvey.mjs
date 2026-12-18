// The dev server exposes a single building's viewer link and local USDA photo.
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
      const photo = key.match(/^photo\/(\d{7}(?:\.\d+)?)$/)
      if (enabled && photo) {
        const id = photo[1]
        const key = (await index('leads.json'))[id]
        const aim = await index('aim.json').catch(() => ({}))
        const target = aim[id] ?? (await index('naip/index.json'))[id]
        if (!key || !/^\d+$/.test(key) || !target) return reply(404, '{}')
        if (loading.size >= 2 || loading.has(key)) return reply(429, '{}')
        loading.add(key)
        try {
          const { stdout } = await execute(
            '.venv/bin/python',
            ['tools/street_preview.py', key, String(target[0]), String(target[1])],
            { timeout: 42000, maxBuffer: 6 * 1024 * 1024 },
          )
          return reply(200, stdout)
        } finally {
          loading.delete(key)
        }
      }
      if (!/^\d{7}(?:\.\d+)?$/.test(key)) return reply(404, '{}')
      const [roofs, leads, uses, stories] = await Promise.all([
        index('naip/index.json').catch(() => ({})),
        index('leads.json').catch(() => ({})),
        index('land-use/index.json').catch(() => ({})),
        index('stories/index.json').catch(() => ({})),
      ])
      return reply(
        200,
        JSON.stringify({
          preview: enabled,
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
