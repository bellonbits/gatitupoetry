import fs from 'node:fs'
import path from 'node:path'
import { createSeedDb, handleGatituApi } from './gatituRouter.js'

const STORAGE_PATH = path.resolve(process.cwd(), 'server', 'storage.json')

function ensureDb() {
  if (!fs.existsSync(STORAGE_PATH)) {
    const seed = createSeedDb()
    fs.mkdirSync(path.dirname(STORAGE_PATH), { recursive: true })
    fs.writeFileSync(STORAGE_PATH, JSON.stringify(seed, null, 2), 'utf8')
    return seed
  }
  try {
    const raw = fs.readFileSync(STORAGE_PATH, 'utf8')
    return JSON.parse(raw)
  } catch {
    return createSeedDb()
  }
}

function saveDb(db) {
  fs.writeFileSync(STORAGE_PATH, JSON.stringify(db, null, 2), 'utf8')
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        resolve({})
      }
    })
  })
}

export function gatituApiPlugin() {
  return {
    name: 'gatitu-literary-api',
    configureServer(server) {
      ensureDb()

      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next()
        }

        const urlObj = new URL(req.url, 'http://localhost')
        const pathname = urlObj.pathname
        const method = req.method || 'GET'

        try {
          const body = method === 'GET' || method === 'HEAD' ? {} : await readBody(req)
          const result = await handleGatituApi({
            method,
            pathname,
            req,
            body,
            loadDb: () => ensureDb(),
            saveDb
          })
          res.statusCode = result.status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(result.data))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: err.message || 'Server error' }))
        }
      })
    }
  }
}
