// Install, inspect or remove the macOS login item that keeps `npm run play` serving.
import { spawnSync } from 'node:child_process'
import { accessSync, constants, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const LABEL = 'local.sf.walk.play'
const PROJECT = dirname(dirname(fileURLToPath(import.meta.url)))
const PLIST = join(homedir(), 'Library/LaunchAgents', LABEL + '.plist')
const LOG = join(PROJECT, '.cache/play/server.log')

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function element(value) {
  if (typeof value === 'string') return `<string>${escape(value)}</string>`
  if (typeof value === 'boolean') return value ? '<true/>' : '<false/>'
  if (typeof value === 'number') return `<integer>${value}</integer>`
  if (Array.isArray(value)) return `<array>\n${value.map(element).join('\n')}\n</array>`
  const entries = Object.entries(value).map(([key, item]) => `<key>${escape(key)}</key>\n${element(item)}`)
  return `<dict>\n${entries.join('\n')}\n</dict>`
}

export const plist = (value) =>
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n' +
  `<plist version="1.0">\n${element(value)}\n</plist>\n`

// The agent runs the play script's own Vite command. Without npm in between,
// launchd supervises the server process itself.
export function playArgs(script) {
  const [command, ...args] = script.trim().split(/\s+/)
  if (command !== 'vite') throw new Error('The play script must start with vite.')
  return args
}

export function config(project, node, args) {
  const log = join(project, '.cache/play/server.log')
  return {
    Label: LABEL,
    ProgramArguments: [node, join(project, 'node_modules/vite/bin/vite.js'), ...args],
    WorkingDirectory: project,
    RunAtLoad: true,
    KeepAlive: true,
    // Only spaces out a server that keeps failing at startup.
    ThrottleInterval: 30,
    // The game streams its models from this server, so skip background throttling.
    ProcessType: 'Interactive',
    EnvironmentVariables: { PATH: dirname(node) + ':/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin' },
    StandardOutPath: log,
    StandardErrorPath: log,
  }
}

// A version manager's stable path survives upgrades. The running binary's real path may not.
function findNode() {
  for (const dir of (process.env.PATH || '').split(delimiter)) {
    if (!isAbsolute(dir)) continue
    const file = join(dir, 'node')
    try {
      accessSync(file, constants.X_OK)
      return file
    } catch {}
  }
  return process.execPath
}

function fail(message) {
  console.error(message)
  process.exit(1)
}

function launchctl(...args) {
  const p = spawnSync('launchctl', args, { stdio: 'inherit' })
  if (p.status) process.exit(p.status)
}

function service(name) {
  const p = spawnSync('launchctl', ['print', name], { encoding: 'utf8' })
  if (p.error) fail('Starting at login uses launchd and needs macOS.')
  if (p.status) return null
  if (!p.stdout.includes(PROJECT)) fail('Another project already uses this LaunchAgent name.')
  return p.stdout
}

async function responding(url, wait = 0) {
  for (const end = Date.now() + wait; ; await new Promise((done) => setTimeout(done, 500))) {
    try {
      await fetch(url, { signal: AbortSignal.timeout(2000) })
      return true
    } catch {}
    if (Date.now() >= end) return false
  }
}

async function main(command) {
  if (!['start', 'stop', 'status'].includes(command)) fail('Usage: node tools/play-agent.mjs start|stop|status')
  const { scripts } = JSON.parse(readFileSync(join(PROJECT, 'package.json'), 'utf8'))
  const args = playArgs(scripts.play)
  const url = `http://${args[args.indexOf('--host') + 1]}:${args[args.indexOf('--port') + 1]}/`
  const domain = 'gui/' + process.getuid()
  const name = domain + '/' + LABEL
  let active = service(name)
  if (existsSync(PLIST) && !readFileSync(PLIST, 'utf8').includes(`<string>${escape(PROJECT)}</string>`))
    fail('Another checkout owns this LaunchAgent.')
  if (command === 'start' && !active) {
    if (!existsSync(join(PROJECT, 'node_modules/vite/bin/vite.js'))) fail('Run npm ci first.')
    if (await responding(url)) fail(`${url} already has a server. Stop that one, then run this again.`)
    mkdirSync(dirname(LOG), { recursive: true })
    mkdirSync(dirname(PLIST), { recursive: true })
    const tmp = PLIST.replace(/plist$/, 'tmp')
    writeFileSync(tmp, plist(config(PROJECT, findNode(), args)), { mode: 0o600 })
    renameSync(tmp, PLIST)
    launchctl('bootstrap', domain, PLIST)
    active = service(name)
  } else if (command === 'stop') {
    if (active) launchctl('bootout', name)
    rmSync(PLIST, { force: true })
    active = null
  }
  if (!active) return console.log('LaunchAgent stopped. The server will not start at login.')
  const state = [...active.matchAll(/^\t(state = .+|pid = \d+|last exit code = \d+)/gm)].slice(0, 3)
  console.log('LaunchAgent', ...state.map((match) => match[1]))
  if (await responding(url, command === 'start' ? 30000 : 0))
    return console.log(`Serving ${url}\nStarts at login and restarts after a crash.`)
  const recent = existsSync(LOG) ? readFileSync(LOG, 'utf8').trimEnd().split('\n').slice(-15).join('\n') : ''
  console.log(`No response from ${url}\nLog: ${LOG}`)
  if (recent) console.log(recent)
  if (/EPERM|not permitted/i.test(recent))
    console.log(
      'macOS privacy settings are keeping Node out of this folder. Allow node under System Settings, ' +
        'Privacy & Security, Files and Folders or Full Disk Access. Then stop and start again.',
    )
  process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv[2])
