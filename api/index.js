import pg from 'pg'
import { createSeedDb, handleGatituApi } from '../server/gatituRouter.js'

const { Pool } = pg

let pool = null
let schemaReady = false

function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error('Missing DATABASE_URL environment variable.')
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5
    })
  }
  return pool
}

async function ensureSchema() {
  if (schemaReady) return
  const client = getPool()
  await client.query(`
    CREATE TABLE IF NOT EXISTS gatitu_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      pen_name TEXT NOT NULL,
      username TEXT,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'poet',
      bio TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS gatitu_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES gatitu_users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS gatitu_poems (
      slug TEXT PRIMARY KEY,
      id TEXT NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      author_id TEXT,
      author_role TEXT,
      is_community_poem BOOLEAN NOT NULL DEFAULT FALSE,
      date TEXT,
      iso_date TEXT,
      collection_slug TEXT,
      collection_title TEXT,
      form TEXT,
      emotions JSONB NOT NULL DEFAULT '[]'::jsonb,
      themes JSONB NOT NULL DEFAULT '[]'::jsonb,
      nature_element TEXT,
      illustration_motif TEXT,
      custom_painting_data_url TEXT,
      reading_minutes INTEGER NOT NULL DEFAULT 1,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      hero_poem BOOLEAN NOT NULL DEFAULT FALSE,
      track_id TEXT,
      epigraph TEXT,
      opening_excerpt TEXT,
      sync_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
      stanzas JSONB NOT NULL DEFAULT '[]'::jsonb,
      reflection_note TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS gatitu_poem_overrides (
      slug TEXT PRIMARY KEY,
      hidden BOOLEAN NOT NULL DEFAULT FALSE,
      featured BOOLEAN
    );
  `)
  schemaReady = true
}

function rowToUser(row) {
  return {
    id: row.id,
    name: row.name,
    penName: row.pen_name,
    username: row.username || '',
    email: row.email,
    role: row.role,
    bio: row.bio || '',
    passwordHash: row.password_hash,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
  }
}

function rowToPoem(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    authorId: row.author_id || '',
    authorRole: row.author_role || 'admin',
    isCommunityPoem: Boolean(row.is_community_poem),
    date: row.date || '',
    isoDate: row.iso_date || '',
    collectionSlug: row.collection_slug || 'nature-and-seasons',
    collectionTitle: row.collection_title || 'Nature and Seasons',
    form: row.form || 'Free Verse',
    emotions: Array.isArray(row.emotions) ? row.emotions : [],
    themes: Array.isArray(row.themes) ? row.themes : [],
    natureElement: row.nature_element || 'Landscapes',
    illustrationMotif: row.illustration_motif || 'landscape',
    customPaintingDataUrl: row.custom_painting_data_url || '',
    readingMinutes: row.reading_minutes || 1,
    featured: Boolean(row.featured),
    heroPoem: Boolean(row.hero_poem),
    trackId: row.track_id || 'trk-soft-piano-strings',
    epigraph: row.epigraph || '',
    openingExcerpt: row.opening_excerpt || row.title,
    syncProfile: row.sync_profile || {},
    stanzas: Array.isArray(row.stanzas) ? row.stanzas : [],
    reflectionNote: row.reflection_note || ''
  }
}

async function saveDbToPostgres(db) {
  await ensureSchema()
  const client = await getPool().connect()
  try {
    await client.query('BEGIN')

    for (const u of db.users || []) {
      await client.query(
        `INSERT INTO gatitu_users (id, name, pen_name, username, email, role, bio, password_hash, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           pen_name = EXCLUDED.pen_name,
           username = EXCLUDED.username,
           email = EXCLUDED.email,
           role = EXCLUDED.role,
           bio = EXCLUDED.bio,
           password_hash = EXCLUDED.password_hash`,
        [
          u.id,
          u.name,
          u.penName || u.name,
          u.username || null,
          u.email,
          u.role || 'poet',
          u.bio || '',
          u.passwordHash,
          u.createdAt || new Date().toISOString()
        ]
      )
    }

    const sessionTokens = Object.keys(db.sessions || {})
    if (sessionTokens.length === 0) {
      await client.query('DELETE FROM gatitu_sessions')
    } else {
      await client.query('DELETE FROM gatitu_sessions WHERE NOT (token = ANY($1::text[]))', [
        sessionTokens
      ])
      for (const token of sessionTokens) {
        await client.query(
          `INSERT INTO gatitu_sessions (token, user_id)
           VALUES ($1, $2)
           ON CONFLICT (token) DO UPDATE SET user_id = EXCLUDED.user_id`,
          [token, db.sessions[token]]
        )
      }
    }

    const poemSlugs = (db.customPoems || []).map((p) => p.slug)
    if (poemSlugs.length === 0) {
      await client.query('DELETE FROM gatitu_poems')
    } else {
      await client.query('DELETE FROM gatitu_poems WHERE NOT (slug = ANY($1::text[]))', [
        poemSlugs
      ])
      for (let i = 0; i < db.customPoems.length; i++) {
        const p = db.customPoems[i]
        await client.query(
          `INSERT INTO gatitu_poems (
             slug, id, title, author, author_id, author_role, is_community_poem,
             date, iso_date, collection_slug, collection_title, form,
             emotions, themes, nature_element, illustration_motif, custom_painting_data_url,
             reading_minutes, featured, hero_poem, track_id, epigraph, opening_excerpt,
             sync_profile, stanzas, reflection_note, sort_order
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7,
             $8, $9, $10, $11, $12,
             $13::jsonb, $14::jsonb, $15, $16, $17,
             $18, $19, $20, $21, $22, $23,
             $24::jsonb, $25::jsonb, $26, $27
           )
           ON CONFLICT (slug) DO UPDATE SET
             title = EXCLUDED.title,
             author = EXCLUDED.author,
             author_id = EXCLUDED.author_id,
             author_role = EXCLUDED.author_role,
             is_community_poem = EXCLUDED.is_community_poem,
             date = EXCLUDED.date,
             iso_date = EXCLUDED.iso_date,
             collection_slug = EXCLUDED.collection_slug,
             collection_title = EXCLUDED.collection_title,
             form = EXCLUDED.form,
             emotions = EXCLUDED.emotions,
             themes = EXCLUDED.themes,
             nature_element = EXCLUDED.nature_element,
             illustration_motif = EXCLUDED.illustration_motif,
             custom_painting_data_url = EXCLUDED.custom_painting_data_url,
             reading_minutes = EXCLUDED.reading_minutes,
             featured = EXCLUDED.featured,
             hero_poem = EXCLUDED.hero_poem,
             track_id = EXCLUDED.track_id,
             epigraph = EXCLUDED.epigraph,
             opening_excerpt = EXCLUDED.opening_excerpt,
             sync_profile = EXCLUDED.sync_profile,
             stanzas = EXCLUDED.stanzas,
             reflection_note = EXCLUDED.reflection_note,
             sort_order = EXCLUDED.sort_order`,
          [
            p.slug,
            p.id || p.slug,
            p.title,
            p.author || 'Gatitu Mwangi',
            p.authorId || null,
            p.authorRole || 'admin',
            Boolean(p.isCommunityPoem),
            p.date || '',
            p.isoDate || '',
            p.collectionSlug || 'nature-and-seasons',
            p.collectionTitle || 'Nature and Seasons',
            p.form || 'Free Verse',
            JSON.stringify(p.emotions || []),
            JSON.stringify(p.themes || []),
            p.natureElement || 'Landscapes',
            p.illustrationMotif || 'landscape',
            p.customPaintingDataUrl || '',
            p.readingMinutes || 1,
            Boolean(p.featured),
            Boolean(p.heroPoem),
            p.trackId || 'trk-soft-piano-strings',
            p.epigraph || '',
            p.openingExcerpt || p.title,
            JSON.stringify(p.syncProfile || {}),
            JSON.stringify(p.stanzas || []),
            p.reflectionNote || '',
            i
          ]
        )
      }
    }

    const overrideMap = new Map()
    for (const slug of db.hiddenSlugs || []) {
      overrideMap.set(slug, { hidden: true, featured: null })
    }
    for (const [slug, val] of Object.entries(db.featuredOverrides || {})) {
      const prev = overrideMap.get(slug) || { hidden: false, featured: null }
      overrideMap.set(slug, { ...prev, featured: Boolean(val?.featured) })
    }

    const overrideSlugs = Array.from(overrideMap.keys())
    if (overrideSlugs.length === 0) {
      await client.query('DELETE FROM gatitu_poem_overrides')
    } else {
      await client.query('DELETE FROM gatitu_poem_overrides WHERE NOT (slug = ANY($1::text[]))', [
        overrideSlugs
      ])
      for (const [slug, val] of overrideMap.entries()) {
        await client.query(
          `INSERT INTO gatitu_poem_overrides (slug, hidden, featured)
           VALUES ($1, $2, $3)
           ON CONFLICT (slug) DO UPDATE SET
             hidden = EXCLUDED.hidden,
             featured = EXCLUDED.featured`,
          [slug, Boolean(val.hidden), val.featured]
        )
      }
    }

    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

async function loadDbFromPostgres() {
  await ensureSchema()
  const client = getPool()
  const usersRes = await client.query('SELECT * FROM gatitu_users ORDER BY created_at ASC')

  if (usersRes.rows.length === 0) {
    const seed = createSeedDb()
    await saveDbToPostgres(seed)
    return seed
  }

  const [sessionsRes, poemsRes, overridesRes] = await Promise.all([
    client.query('SELECT token, user_id FROM gatitu_sessions'),
    client.query('SELECT * FROM gatitu_poems ORDER BY sort_order ASC, created_at DESC'),
    client.query('SELECT slug, hidden, featured FROM gatitu_poem_overrides')
  ])

  const sessions = {}
  for (const r of sessionsRes.rows) {
    sessions[r.token] = r.user_id
  }

  const hiddenSlugs = []
  const featuredOverrides = {}
  for (const r of overridesRes.rows) {
    if (r.hidden) hiddenSlugs.push(r.slug)
    if (typeof r.featured === 'boolean') {
      featuredOverrides[r.slug] = { featured: r.featured }
    }
  }

  return {
    users: usersRes.rows.map(rowToUser),
    sessions,
    customPoems: poemsRes.rows.map(rowToPoem),
    hiddenSlugs,
    featuredOverrides
  }
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body)
    } catch {
      return {}
    }
  }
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
    req.on('error', () => resolve({}))
  })
}

const STORAGE_BUCKET = 'gatitu-data'
const STORAGE_OBJECT = 'archive.json'

function getSupabaseStorageConfig() {
  const url = process.env.SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY
  if (!url || !secretKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY environment variables.')
  }
  return {
    url: url.replace(/\/+$/, ''),
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`
    }
  }
}

async function saveDbToStorage(db) {
  const { url, headers } = getSupabaseStorageConfig()
  const res = await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}/${STORAGE_OBJECT}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'x-upsert': 'true'
    },
    body: JSON.stringify(db)
  })
  if (!res.ok) {
    await fetch(`${url}/storage/v1/bucket`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: STORAGE_BUCKET, name: STORAGE_BUCKET, public: false })
    })
    const retry = await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}/${STORAGE_OBJECT}`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        'x-upsert': 'true'
      },
      body: JSON.stringify(db)
    })
    if (!retry.ok) throw new Error(`Failed to persist archive state (${retry.status}).`)
  }
}

async function loadDbFromStorage() {
  const { url, headers } = getSupabaseStorageConfig()
  const res = await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}/${STORAGE_OBJECT}`, {
    method: 'GET',
    headers
  })
  if (res.ok) {
    try {
      const parsed = await res.json()
      if (parsed && Array.isArray(parsed.users)) return parsed
    } catch {}
  }
  const seed = createSeedDb()
  await saveDbToStorage(seed)
  return seed
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  const urlObj = new URL(req.url || '/api/bootstrap', 'https://localhost')
  const pathParam = urlObj.searchParams.get('path')
  const pathname = pathParam
    ? `/api/${pathParam.replace(/^\/+/, '')}`
    : urlObj.pathname

  let usePostgres = Boolean(process.env.DATABASE_URL)
  if (usePostgres) {
    try {
      await ensureSchema()
    } catch {
      // Fallback to Supabase Storage HTTPS if direct Postgres host is IPv6-only/unreachable
      usePostgres = false
    }
  }

  try {
    const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await readJsonBody(req)
    const result = await handleGatituApi({
      method: req.method || 'GET',
      pathname,
      req,
      body,
      loadDb: usePostgres ? loadDbFromPostgres : loadDbFromStorage,
      saveDb: usePostgres ? saveDbToPostgres : saveDbToStorage
    })
    res.statusCode = result.status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(result.data))
  } catch (err) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: err.message || 'Server error' }))
  }
}
