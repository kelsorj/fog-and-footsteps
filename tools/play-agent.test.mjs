import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { config, playArgs, plist } from './play-agent.mjs'

test('The login agent supervises the play server on loopback and restarts it', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const args = playArgs(scripts.play)
  const job = config('/Users/a&b/SF', '/opt/homebrew/bin/node', args)
  assert.deepEqual(job.ProgramArguments.slice(0, 4), [
    '/opt/homebrew/bin/node',
    '/Users/a&b/SF/node_modules/vite/bin/vite.js',
    '--mode',
    'play',
  ])
  // A server that starts unattended at every login must stay private to this Mac.
  assert.equal(args[args.indexOf('--host') + 1], '127.0.0.1')
  assert.ok(args.includes('--strictPort'))
  assert.equal(job.WorkingDirectory, '/Users/a&b/SF')
  assert.equal(job.RunAtLoad, true)
  assert.equal(job.KeepAlive, true)
  assert.equal(job.EnvironmentVariables.PATH.split(':')[0], '/opt/homebrew/bin')
  assert.throws(() => playArgs('npm run dev'))
})

test('Property lists escape paths and keep value types', () => {
  const xml = plist({ Path: '/Users/a&b/<SF>', On: true, Off: false, Seconds: 30, List: ['x'] })
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist '))
  assert.ok(xml.includes('<key>Path</key>\n<string>/Users/a&amp;b/&lt;SF&gt;</string>'))
  assert.ok(xml.includes('<key>On</key>\n<true/>'))
  assert.ok(xml.includes('<key>Off</key>\n<false/>'))
  assert.ok(xml.includes('<key>Seconds</key>\n<integer>30</integer>'))
  assert.ok(xml.includes('<key>List</key>\n<array>\n<string>x</string>\n</array>'))
})
