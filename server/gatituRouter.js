import crypto from 'node:crypto'

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false
  const [salt, original] = stored.split(':')
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(original, 'hex'))
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72)
}

export function createSeedDb() {
  return {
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
}

function sanitizeUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    penName: user.penName || user.name,
    username: user.username || '',
    email: user.email,
    role: user.role,
    bio: user.bio || '',
    createdAt: user.createdAt
  }
}

function getAuthUser(req, db) {
  const header = req.headers?.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token || !db.sessions?.[token]) return null
  const userId = db.sessions[token]
  return db.users.find((u) => u.id === userId) || null
}

/**
 * Handles all /api/* requests uniformly for both local Vite middleware and Vercel serverless.
 */
export async function handleGatituApi({ method, pathname, req, body, loadDb, saveDb }) {
  const db = await loadDb()

  // 1. GET /api/bootstrap
  if (method === 'GET' && pathname === '/api/bootstrap') {
    const user = getAuthUser(req, db)
    const publicPoets = (db.users || []).map((u) => ({
      id: u.id,
      name: u.penName || u.name,
      role: u.role,
      bio: u.bio || '',
      createdAt: u.createdAt
    }))
    return {
      status: 200,
      data: {
        user: sanitizeUser(user),
        customPoems: db.customPoems || [],
        hiddenSlugs: db.hiddenSlugs || [],
        featuredOverrides: db.featuredOverrides || {},
        poets: publicPoets
      }
    }
  }

  // 2. POST /api/auth/register
  if (method === 'POST' && pathname === '/api/auth/register') {
    const name = String(body.name || '').trim()
    const penName = String(body.penName || name).trim()
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const bio = String(body.bio || '').trim().slice(0, 360)

    if (!name || name.length < 2) {
      return { status: 400, data: { error: 'Please enter your full name.' } }
    }
    if (!email || !email.includes('@')) {
      return { status: 400, data: { error: 'Please enter a valid email address.' } }
    }
    if (password.length < 6) {
      return { status: 400, data: { error: 'Password must be at least 6 characters.' } }
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return { status: 409, data: { error: 'An account with this email already exists. Please sign in.' } }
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
    db.sessions = db.sessions || {}
    db.sessions[token] = newUser.id
    await saveDb(db)

    return { status: 201, data: { token, user: sanitizeUser(newUser) } }
  }

  // 3. POST /api/auth/login
  if (method === 'POST' && pathname === '/api/auth/login') {
    const identifier = String(body.identifier || body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const requireAdmin = Boolean(body.requireAdmin)

    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (u.username && u.username.toLowerCase() === identifier)
    )

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return { status: 401, data: { error: 'Invalid email/username or password.' } }
    }
    if (requireAdmin && user.role !== 'admin') {
      return { status: 403, data: { error: 'This account does not have Editorial Admin privileges.' } }
    }

    const token = crypto.randomBytes(28).toString('hex')
    db.sessions = db.sessions || {}
    db.sessions[token] = user.id
    await saveDb(db)

    return { status: 200, data: { token, user: sanitizeUser(user) } }
  }

  // 4. POST /api/auth/logout
  if (method === 'POST' && pathname === '/api/auth/logout') {
    const header = req.headers?.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    if (token && db.sessions?.[token]) {
      delete db.sessions[token]
      await saveDb(db)
    }
    return { status: 200, data: { ok: true } }
  }

  // 5. POST /api/poems
  if (method === 'POST' && pathname === '/api/poems') {
    const user = getAuthUser(req, db)
    if (!user) {
      return { status: 401, data: { error: 'Please sign in to publish a poem.' } }
    }

    const title = String(body.title || '').trim()
    if (!title) {
      return { status: 400, data: { error: 'Poem title is required.' } }
    }

    const stanzas = Array.isArray(body.stanzas) ? body.stanzas : []
    if (!stanzas.length) {
      return { status: 400, data: { error: 'Please write at least one stanza of verse.' } }
    }

    let baseSlug = slugify(title) || `poem-${Date.now()}`
    let slug = baseSlug
    let counter = 2
    while ((db.customPoems || []).some((p) => p.slug === slug)) {
      slug = `${baseSlug}-${counter++}`
    }

    const now = new Date()
    const isAdmin = user.role === 'admin'
    const firstLines = (stanzas[0]?.lines || [])
      .slice(0, 2)
      .map((l) => (typeof l === 'string' ? l : l.text))
      .join(' / ')

    const wordCount = stanzas
      .flatMap((s) => s.lines || [])
      .map((l) => (typeof l === 'string' ? l : l.text))
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length

    const newPoem = {
      id: `poem-${crypto.randomBytes(5).toString('hex')}`,
      slug,
      title,
      author: isAdmin ? String(body.author || 'Gatitu Mwangi').trim() : user.penName || user.name,
      authorId: user.id,
      authorRole: user.role,
      isCommunityPoem: !isAdmin,
      date: now.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      isoDate: now.toISOString().slice(0, 10),
      collectionSlug: body.collectionSlug || 'nature-and-seasons',
      collectionTitle: body.collectionTitle || 'Nature and Seasons',
      form: body.form || 'Free Verse',
      emotions: Array.isArray(body.emotions) && body.emotions.length ? body.emotions : ['Reflection'],
      themes: Array.isArray(body.themes) && body.themes.length ? body.themes : ['Quiet observation'],
      natureElement: body.natureElement || 'Landscapes',
      illustrationMotif: body.illustrationMotif || 'landscape',
      customPaintingDataUrl: body.customPaintingDataUrl || '',
      readingMinutes: Math.max(1, Math.round(wordCount / 115)),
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

    db.customPoems = db.customPoems || []
    if (newPoem.heroPoem) {
      db.customPoems.forEach((p) => {
        p.heroPoem = false
      })
    }
    db.customPoems.unshift(newPoem)
    await saveDb(db)

    return { status: 201, data: { poem: newPoem } }
  }

  // 6. PUT /api/poems/:slug
  if (method === 'PUT' && pathname.startsWith('/api/poems/')) {
    const user = getAuthUser(req, db)
    if (!user) return { status: 401, data: { error: 'Authentication required.' } }

    const slug = decodeURIComponent(pathname.replace('/api/poems/', ''))
    const existingIdx = (db.customPoems || []).findIndex((p) => p.slug === slug)

    if (existingIdx >= 0) {
      const target = db.customPoems[existingIdx]
      if (user.role !== 'admin' && target.authorId !== user.id) {
        return { status: 403, data: { error: 'You may only edit your own poems.' } }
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
      await saveDb(db)
      return { status: 200, data: { poem: db.customPoems[existingIdx] } }
    } else if (user.role === 'admin') {
      if (body.title && Array.isArray(body.stanzas)) {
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
        await saveDb(db)
        return { status: 200, data: { poem: editedPoem } }
      }

      db.featuredOverrides = db.featuredOverrides || {}
      db.featuredOverrides[slug] = { featured: Boolean(body.featured) }
      await saveDb(db)
      return { status: 200, data: { ok: true, featuredOverrides: db.featuredOverrides } }
    }

    return { status: 404, data: { error: 'Poem not found.' } }
  }

  // 7. DELETE /api/poems/:slug
  if (method === 'DELETE' && pathname.startsWith('/api/poems/')) {
    const user = getAuthUser(req, db)
    if (!user) return { status: 401, data: { error: 'Authentication required.' } }

    const slug = decodeURIComponent(pathname.replace('/api/poems/', ''))
    const idx = (db.customPoems || []).findIndex((p) => p.slug === slug)

    if (idx >= 0) {
      const target = db.customPoems[idx]
      if (user.role !== 'admin' && target.authorId !== user.id) {
        return { status: 403, data: { error: 'You can only delete your own poems.' } }
      }
      db.customPoems.splice(idx, 1)
      await saveDb(db)
      return { status: 200, data: { ok: true } }
    } else if (user.role === 'admin') {
      db.hiddenSlugs = db.hiddenSlugs || []
      if (!db.hiddenSlugs.includes(slug)) {
        db.hiddenSlugs.push(slug)
      }
      await saveDb(db)
      return { status: 200, data: { ok: true } }
    }

    return { status: 404, data: { error: 'Poem not found.' } }
  }

  return { status: 404, data: { error: 'Endpoint not found.' } }
}
