import { cityMiddleware } from './server/city.mjs'
import { streetSurvey } from './server/streetSurvey.mjs'
import { buildingReview } from './server/buildingReview.mjs'
import { readFile } from 'node:fs/promises'
import { defineConfig, loadEnv } from 'vite'
import { imagery } from './server/imagery.mjs'
import { middleware } from './server/feeds.mjs'

export default defineConfig(({ mode }) => {
  const { SF_511_TOKEN, SF_PERSONAL_AIR, MAPILLARY_ACCESS_TOKEN } = loadEnv(mode, process.cwd(), [
    'SF_',
    'MAPILLARY_ACCESS_TOKEN',
  ])
  function install(server) {
    // Vite indexes public files at startup. Serve new walls immediately even
    // when the dev watcher ignores them to prevent full-page reloads.
    server.middlewares.use(async (req, res, next) => {
      const path = req.url?.split('?')[0]
      if (
        !['GET', 'HEAD'].includes(req.method) ||
        !/^\/(?:world\/(?:(?:revision|photos)\.json|photos\/\d{7}-\d+\.webp)|facades\/audit\/[a-f0-9]{64}\.json)$/.test(
          path,
        )
      )
        return next()
      try {
        const data = await readFile('public' + path)
        res.setHeader('Content-Type', path.endsWith('webp') ? 'image/webp' : 'application/json')
        res.setHeader('Content-Length', data.length)
        res.setHeader('Cache-Control', 'no-store')
        res.end(req.method === 'HEAD' ? undefined : data)
      } catch (err) {
        next(err.code === 'ENOENT' ? undefined : err)
      }
    })
    server.middlewares.use(buildingReview())
    server.middlewares.use(streetSurvey(!!MAPILLARY_ACCESS_TOKEN))
    server.middlewares.use(
      middleware(SF_511_TOKEN, {
        personalAir: SF_PERSONAL_AIR === '1',
        cooldownFile: '.cache/traffic/air-cooldown.json',
      }),
    )
    server.middlewares.use(cityMiddleware(SF_511_TOKEN))
    server.middlewares.use(imagery(!!MAPILLARY_ACCESS_TOKEN))
  }
  return {
    // Browser checks start a second server in development mode. Keep its
    // optimizer from invalidating URLs in an open walk on port 5175.
    cacheDir: mode === 'play' ? 'node_modules/.vite-play' : 'node_modules/.vite',
    optimizeDeps: {
      include: ['three/addons/objects/Reflector.js', 'three/addons/utils/BufferGeometryUtils.js'],
    },
    // Keep Vite's default exclusions and protect the private imagery cache, too.
    server: {
      // Keep ongoing walks intact during city updates. A refresh picks up new models.
      hmr: mode === 'play' ? false : undefined,
      // The importer updates textures in place. The game polls the revision marker.
      watch: {
        ignored: [
          '**/.cache/**',
          '**/public/world/photos/**',
          '**/public/facades/audit/**',
          '**/public/world/photos.{json,tmp}',
          '**/public/world/revision.{json,tmp}',
        ],
      },
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem,key,p12,pfx,cer,der}',
          '.npmrc',
          '.yarnrc.yml',
          '**/.git/**',
          '**/.cache/**',
          '**/.venv/**',
        ],
      },
    },
    build: { rolldownOptions: { input: ['index.html', 'facades.html', 'survey.html', 'blocks.html'] } },
    plugins: [
      { name: 'sf-local-data', configureServer: install, configurePreviewServer: install },
      {
        name: 'sf-survey-updates',
        // A changed report should be available on the next visit without
        // resetting every running instance of the 3D game.
        hotUpdate({ file, modules, timestamp }) {
          if (!/\/docs\/(visual-audit|aerial-checks)\.json$/.test(file)) return
          const invalidated = new Set()
          for (const mod of modules) this.environment.moduleGraph.invalidateModule(mod, invalidated, timestamp, true)
          return []
        },
      },
    ],
  }
})
