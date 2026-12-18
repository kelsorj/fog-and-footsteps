// Keep local collaborators' reviews in the workspace, outside public/ and git.
// Only the fixed schema may be appended. No user-supplied paths or overwrites.
import { mkdir, readFile, appendFile } from 'node:fs/promises'
import { join } from 'node:path'
import { validReview, modelRevision } from '../src/buildingReview.ts'

export function buildingReview(directory = '.cache/building-audit') {
  const file = join(directory, 'reviews.jsonl')
  let pending = Promise.resolve()
  return async (req, res, next) => {
    if (req.url !== '/api/building-reviews') return next()
    const reply = (status, data) => {
      res.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Cross-Origin-Resource-Policy': 'same-origin',
      })
      res.end(JSON.stringify(data))
    }
    if (
      !['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
      req.headers['x-building-review'] !== '1' ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host) ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return reply(403, {})
    try {
      if (req.method === 'GET') {
        await pending
        const log = await readFile(file, 'utf8').catch((err) => {
          if (err.code === 'ENOENT') return ''
          throw err
        })
        return reply(
          200,
          log
            .split('\n')
            .filter(Boolean)
            .map((line) => JSON.parse(line))
            .filter(validReview),
        )
      }
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return reply(400, {})
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 25000) return reply(413, {})
      }
      const { site, view, status, notes, passed, revision: version } = JSON.parse(body)
      const record = { site, view, status, notes, passed, revision: version, time: new Date().toISOString() }
      if (!validReview(record) || version !== modelRevision(site)) return reply(400, {})
      const write = pending.then(async () => {
        await mkdir(directory, { recursive: true })
        await appendFile(file, JSON.stringify(record) + '\n')
      })
      pending = write.catch(() => {})
      await write
      reply(201, record)
    } catch (e) {
      reply(e instanceof SyntaxError || e instanceof TypeError ? 400 : 500, {})
    }
  }
}
