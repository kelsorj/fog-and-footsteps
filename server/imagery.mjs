// Development only. Accept local catalogue selections, never a URL or an arbitrary photo ID.
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { promisify } from 'node:util'

const run = promisify(execFile)
const python = '.venv/bin/python'
const base = '.cache/facades/tiles'
const hosts = new Set(['::1', '127.0.0.1', '::ffff:127.0.0.1'])

export function imagery(enabled) {
  const pending = new Map()
  return async (req, res, next) => {
    const url = req.url ?? ''
    if (!url.startsWith('/api/facades/')) return next()
    const respond = (code, data) => {
      res.writeHead(code, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Cross-Origin-Resource-Policy': 'same-origin',
      })
      res.end(JSON.stringify(data))
    }
    if (
      req.method !== 'GET' ||
      !hosts.has(req.socket.remoteAddress) ||
      req.headers['x-photo-map'] !== '1' ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return respond(403, {})
    const available = enabled && existsSync(python) && existsSync(base)
    if (url === '/api/facades/status') return respond(200, { available })
    const match = url.match(/^\/api\/facades\/(-?\d{1,3}_-?\d{1,3})(?:\/(\d{7}))?$/)
    if (!available || !match) return respond(404, {})
    const [, tile, id] = match
    try {
      if (!id) {
        const rows = JSON.parse(await readFile(base + '/' + tile + '.json', 'utf8'))
        return respond(
          200,
          rows
            .filter((b) => Object.keys(b.mapillary).length)
            .map(({ id, p, base, top }) => ({ id, p, base, top })),
        )
      }
      if (!pending.has(url)) {
        if (pending.size >= 3) return respond(429, {})
        pending.set(
          url,
          run(python, ['tools/preview.py', tile, id], { timeout: 35000, maxBuffer: 6 * 1024 * 1024 }).finally(
            () => pending.delete(url),
          ),
        )
      }
      const { stdout } = await pending.get(url)
      return respond(200, JSON.parse(stdout))
    } catch {
      // Child diagnostics may contain upstream details. Keep them out of the browser.
      return respond(502, {})
    }
  }
}
