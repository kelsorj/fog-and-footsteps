// A terminal-only prompt keeps the key out of browser storage, logs and command history.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { readFile, writeFile, rename, chmod } from 'node:fs/promises'
import { parseEnv } from 'node:util'
import { sources } from '../server/feeds.mjs'

const file = '.env.local'
const config = await readFile(file, 'utf8').catch((error) => {
  if (error.code === 'ENOENT') return ''
  throw error
})
let token = process.env.SF_511_TOKEN || parseEnv(config).SF_511_TOKEN
if (process.argv.includes('--replace') && !process.env.SF_511_TOKEN) token = undefined
const save = !token
if (!token) {
  console.log('Request or retrieve a free key for both agencies at https://511.org/open-data/token')
  if (!process.stdin.isTTY || process.argv.includes('--check')) {
    console.log('No 511 key configured. Run npm run connect:511 in a terminal to enable vehicle positions.')
    process.exit(1)
  }
  const prompt = createInterface({
    input: process.stdin,
    output: new Writable({
      write(_chunk, _enc, done) {
        done()
      },
    }),
    terminal: true,
  })
  process.stdout.write(
    'Enter your 511 key (hidden) and press Return. A valid key will be saved in .env.local. ',
  )
  try {
    token = (await prompt.question('')).trim()
  } finally {
    prompt.close()
    console.log()
  }
}
if (!/^[a-zA-Z0-9_-]{8,160}$/.test(token)) {
  console.log('Invalid key format. Enter just the token from 511.')
  process.exit(1)
}
const feeds = sources(token)
const results = await Promise.all(
  ['muni', 'caltrain'].map(async (name) => {
    const f = await feeds[name]()
    const label = name === 'muni' ? 'Muni (SF)' : 'Caltrain (CT)'
    console.log(
      label +
        ' · ' +
        (f.status === 'ok'
          ? f.vehicles.length + ' nearby positions · report ' + new Date(f.timestamp * 1000).toISOString()
          : (f.reason ?? 'unavailable')),
    )
    return f.status === 'ok'
  }),
)
if (!results.some(Boolean)) {
  console.log('No valid responses. The local configuration is unchanged.')
  process.exitCode = 1
} else if (save) {
  const next =
    config.replace(/^(?:export\s+)?SF_511_TOKEN\s*=.*$/gm, '').trimEnd() + '\nSF_511_TOKEN=' + token + '\n'
  const temp = file + '.' + process.pid
  await writeFile(temp, next, { mode: 0o600, flag: 'wx' })
  await chmod(temp, 0o600)
  await rename(temp, file)
  console.log('Saved. Restart Vite, then press T in the game to check each feed.')
}
if (!results.every(Boolean)) process.exitCode = 1
