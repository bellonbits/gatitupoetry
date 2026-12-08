import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false
  const [salt, originalHash] = stored.split(':')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'))
}

function slugify(text) {
  return String(text || 'untitled-poem')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 6 * 1024 * 1024) {
        reject(new Error('Payload too large'))
      }
    })
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

export function gatituApiPlugin() {
  const dataDir = path.resolve(process.cwd(), 'server')
  const dbPath = path.join(dataDir, 'storage.json')

  function ensureDb() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    if (!fs.existsSync(dbPath)) {
      const initial = {
        users: [
          {
            id: 'admin-gatitu-mwangi',
            name: 'Gatitu Mwangi',
            penName: 'Gatitu Mwangi',
            username: 'gatitu',
            email: 'admin@gatitupoetry.com',
            role: 'admin',
            bio: 'Founder, Poet & Editor-in-Chief of Gatitu Literary Sanctuary.',
            passwordHash: hashPassword('Gatitu@2026'),
            createdAt: '2026-01-01T00:00:00.000Z'
          }
        ],
        sessions: {},
        customPoems: [],
        hiddenSlugs: [],
        featuredOverrides: {}
      }
      fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf-8')
    }
    try {
      return JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
    } catch {
      return { users: [], sessions: {}, customPoems: [], hiddenSlugs: [], featuredOverrides: {} }
    }
  }

  function saveDb(db) {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8')
  }

  function sanitizeUser(u) {
    if (!u) return null
    return {
      id: u.id,
      name: u.name,
      penName: u.penName || u.name,
      username: u.username || '',
      email: u.email,
      role: u.role,
      bio: u.bio || '',
      createdAt: u.createdAt
    }
  }

  function getAuthUser(req, db) {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    if (!token || !db.sessions[token]) return null
    const userId = db.sessions[token]
    return db.users.find((u) => u.id === userId) || null
  }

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
        const db = ensureDb()

        try {
          // 1. GET /api/bootstrap
          if (method === 'GET' && pathname === '/api/bootstrap') {
            const user = getAuthUser(req, db)
            const publicPoets = db.users.map((u) => ({
              id: u.id,
              name: u.penName || u.name,
              role: u.role,
              bio: u.bio || '',
              createdAt: u.createdAt
            }))
            return sendJson(res, 200, {
              user: sanitizeUser(user),
              customPoems: db.customPoems || [],
              hiddenSlugs: db.hiddenSlugs || [],
              featuredOverrides: db.featuredOverrides || {},
              poets: publicPoets
            })
          }

          // 2. POST /api/auth/register (Community Poet Registration)
          if (method === 'POST' && pathname === '/api/auth/register') {
            const body = await readBody(req)
            const name = String(body.name || '').trim()
            const penName = String(body.penName || name).trim()
            const email = String(body.email || '').trim().toLowerCase()
            const password = String(body.password || '')
            const bio = String(body.bio || '').trim().slice(0, 360)

            if (!name || name.length < 2) {
              return sendJson(res, 400, { error: 'Please enter your full name.' })
            }
            if (!email || !email.includes('@')) {
              return sendJson(res, 400, { error: 'Please enter a valid email address.' })
            }
            if (password.length < 6) {
              return sendJson(res, 400, { error: 'Password must be at least 6 characters.' })
            }
            if (db.users.some((u) => u.email.toLowerCase() === email)) {
              return sendJson(res, 409, { error: 'An account with this email already exists. Please sign in.' })
            }

            const newUser = {
              id: `poet-${crypto.randomBytes(6).toString('hex')}`,
              name,
              penName: penName || name,
              email,
              role: 'poet',
              bio: bio || 'Contributing poet in the Gatitu Literary Sanctuary.',
              passwordHash: hashPassword(password),
              createdAt: new Date().toISOString()
            }

            db.users.push(newUser)
            const token = crypto.randomBytes(28).toString('hex')
            db.sessions[token] = newUser.id
            saveDb(db)

            return sendJson(res, 201, {
              token,
              user: sanitizeUser(newUser)
            })
          }

          // 3. POST /api/auth/login (Poet & Admin Login)
          if (method === 'POST' && pathname === '/api/auth/login') {
            const body = await readBody(req)
            const identifier = String(body.identifier || body.email || '').trim().toLowerCase()
            const password = String(body.password || '')
            const requireAdmin = Boolean(body.requireAdmin)

            const user = db.users.find(
              (u) =>
                u.email.toLowerCase() === identifier ||
                (u.username && u.username.toLowerCase() === identifier)
            )

            if (!user || !verifyPassword(password, user.passwordHash)) {
              return sendJson(res, 401, {
                error: 'Invalid email/username or password.'
              })
            }

            if (requireAdmin && user.role !== 'admin') {
              return sendJson(res, 403, {
                error: 'This account does not have Editorial Admin privileges.'
              })
            }

            const token = crypto.randomBytes(28).toString('hex')
            db.sessions[token] = user.id
            saveDb(db)

            return sendJson(res, 200, {
              token,
              user: sanitizeUser(user)
            })
          }

          // 4. POST /api/auth/logout
          if (method === 'POST' && pathname === '/api/auth/logout') {
            const header = req.headers.authorization || ''
            const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
            if (token && db.sessions[token]) {
              delete db.sessions[token]
              saveDb(db)
            }
            return sendJson(res, 200, { ok: true })
          }

          // 5. POST /api/poems (Publish New Poem — Poet or Admin)
          if (method === 'POST' && pathname === '/api/poems') {
            const user = getAuthUser(req, db)
            if (!user) {
              return sendJson(res, 401, { error: 'Please sign in to publish a poem.' })
            }

            const body = await readBody(req)
            const title = String(body.title || '').trim()
            if (!title) {
              return sendJson(res, 400, { error: 'Poem title is required.' })
            }

            const stanzas = Array.isArray(body.stanzas) ? body.stanzas : []
            if (!stanzas.length) {
              return sendJson(res, 400, { error: 'Please write at least one stanza of verse.' })
            }

            let baseSlug = slugify(title)
            if (!baseSlug) baseSlug = `poem-${Date.now()}`
            let finalSlug = baseSlug
            let counter = 2
            while ((db.customPoems || []).some((p) => p.slug === finalSlug)) {
              finalSlug = `${baseSlug}-${counter++}`
            }

            const now = new Date()
            const formattedDate = now.toLocaleDateString('en-US', {
              month: 'long',
              day: '2-digit',
              year: 'numeric'
            })

            const isAdmin = user.role === 'admin'
            const authorName = isAdmin
              ? String(body.author || 'Gatitu Mwangi').trim()
              : user.penName || user.name

            const firstLines = stanzas[0]?.lines
              ?.slice(0, 2)
              .map((l) => (typeof l === 'string' ? l : l.text))
              .join(' / ')

            const totalLines = stanzas.reduce((acc, s) => acc + (s.lines?.length || 0), 0)
            const readingMinutes = Math.max(1, Math.round(totalLines / 14))

            const newPoem = {
              id: `poem-custom-${crypto.randomBytes(5).toString('hex')}`,
              slug: finalSlug,
              number: String(25 + (db.customPoems?.length || 0)).padStart(2, '0'),
              title,
              author: authorName,
              authorId: user.id,
              authorRole: user.role,
              isCommunityPoem: !isAdmin,
              date: formattedDate,
              isoDate: now.toISOString().slice(0, 10),
              collectionSlug: body.collectionSlug || 'life-and-existence',
              collectionTitle: body.collectionTitle || 'Life and Existence',
              category: body.category || 'Literature',
              form: body.form || 'Free Verse',
              emotions: Array.isArray(body.emotions) && body.emotions.length ? body.emotions : ['Contemplation'],
              themes: Array.isArray(body.themes) && body.themes.length ? body.themes : ['Original Verse'],
              natureElement: body.natureElement || 'Landscapes',
              illustrationMotif: body.illustrationMotif || 'landscape',
              customPaintingDataUrl: body.customPaintingDataUrl || '',
              readingMinutes,
              featured: isAdmin ? Boolean(body.featured) : false,
              heroPoem: isAdmin ? Boolean(body.heroPoem) : false,
              trackId: body.trackId || 'trk-soft-piano-strings',
              epigraph: String(body.epigraph || '').trim(),
              openingExcerpt: firstLines || title,
              syncProfile: {
                introIntensity: 0.26,
                peakStanzaIndex: Math.max(0, Math.floor(stanzas.length / 2)),
                peakIntensity: 0.78,
                outroIntensity: 0.36
              },
              stanzas,
              reflectionNote: String(body.reflectionNote || '').trim()
            }

            if (newPoem.heroPoem) {
              db.customPoems.forEach((p) => {
                p.heroPoem = false
              })
            }

            db.customPoems.unshift(newPoem)
            saveDb(db)

            return sendJson(res, 201, { poem: newPoem })
          }

          // 6. PUT /api/poems/:slug (Update Poem or Toggle Featured)
          if (method === 'PUT' && pathname.startsWith('/api/poems/')) {
            const user = getAuthUser(req, db)
            if (!user) return sendJson(res, 401, { error: 'Authentication required.' })

            const slug = decodeURIComponent(pathname.replace('/api/poems/', ''))
            const body = await readBody(req)
            const existingIdx = (db.customPoems || []).findIndex((p) => p.slug === slug)

            if (existingIdx >= 0) {
              const target = db.customPoems[existingIdx]
              if (user.role !== 'admin' && target.authorId !== user.id) {
                return sendJson(res, 403, { error: 'You may only edit your own poems.' })
              }
              if (user.role === 'admin' && body.heroPoem) {
                db.customPoems.forEach((p) => {
                  p.heroPoem = false
                })
              }
              db.customPoems[existingIdx] = {
                ...target,
                ...body,
                slug: target.slug,
                id: target.id,
                featured: user.role === 'admin' ? Boolean(body.featured ?? target.featured) : target.featured,
                heroPoem: user.role === 'admin' ? Boolean(body.heroPoem ?? target.heroPoem) : target.heroPoem
              }
              saveDb(db)
              return sendJson(res, 200, { poem: db.customPoems[existingIdx] })
            } else if (user.role === 'admin') {
              if (body.title && Array.isArray(body.stanzas)) {
                // Full edit of a seed archive poem: store edited copy in customPoems and hide seed slug
                db.customPoems = db.customPoems || []
                db.hiddenSlugs = db.hiddenSlugs || []
                if (body.heroPoem) {
                  db.customPoems.forEach((p) => {
                    p.heroPoem = false
                  })
                }
                const editedPoem = {
                  ...body,
                  id: body.id || slug,
                  slug,
                  isCommunityPoem: false,
                  authorRole: 'admin',
                  featured: Boolean(body.featured),
                  heroPoem: Boolean(body.heroPoem)
                }
                db.customPoems.unshift(editedPoem)
                if (!db.hiddenSlugs.includes(slug)) {
                  db.hiddenSlugs.push(slug)
                }
                saveDb(db)
                return sendJson(res, 200, { poem: editedPoem })
              }

              // Admin toggling featured override on a seed poem
              db.featuredOverrides = db.featuredOverrides || {}
              db.featuredOverrides[slug] = {
                featured: Boolean(body.featured)
              }
              saveDb(db)
              return sendJson(res, 200, { ok: true, featuredOverrides: db.featuredOverrides })
            }

            return sendJson(res, 404, { error: 'Poem not found.' })
          }

          // 7. DELETE /api/poems/:slug
          if (method === 'DELETE' && pathname.startsWith('/api/poems/')) {
            const user = getAuthUser(req, db)
            if (!user) return sendJson(res, 401, { error: 'Authentication required.' })

            const slug = decodeURIComponent(pathname.replace('/api/poems/', ''))
            const idx = (db.customPoems || []).findIndex((p) => p.slug === slug)

            if (idx >= 0) {
              const target = db.customPoems[idx]
              if (user.role !== 'admin' && target.authorId !== user.id) {
                return sendJson(res, 403, { error: 'You can only delete your own poems.' })
              }
              db.customPoems.splice(idx, 1)
              saveDb(db)
              return sendJson(res, 200, { ok: true })
            } else if (user.role === 'admin') {
              db.hiddenSlugs = db.hiddenSlugs || []
              if (!db.hiddenSlugs.includes(slug)) {
                db.hiddenSlugs.push(slug)
              }
              saveDb(db)
              return sendJson(res, 200, { ok: true })
            }

            return sendJson(res, 404, { error: 'Poem not found.' })
          }

          return sendJson(res, 404, { error: 'Endpoint not found.' })
        } catch (err) {
          return sendJson(res, 500, { error: err.message || 'Server error' })
        }
      })
    }
  }
}
