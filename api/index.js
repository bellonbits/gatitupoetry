import { createSeedDb, handleGatituApi } from '../server/gatituRouter.js'

const BUCKET = 'gatitu-data'
const OBJECT_PATH = 'archive.json'

function getSupabaseConfig() {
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

async function ensurePrivateBucket(url, headers) {
  await fetch(`${url}/storage/v1/bucket`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false })
  })
}

async function saveDbToSupabase(db) {
  const { url, headers } = getSupabaseConfig()
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${OBJECT_PATH}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'x-upsert': 'true'
    },
    body: JSON.stringify(db)
  })
  if (!res.ok) {
    await ensurePrivateBucket(url, headers)
    const retry = await fetch(`${url}/storage/v1/object/${BUCKET}/${OBJECT_PATH}`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        'x-upsert': 'true'
      },
      body: JSON.stringify(db)
    })
    if (!retry.ok) {
      throw new Error(`Failed to persist archive state (${retry.status}).`)
    }
  }
}

async function loadDbFromSupabase() {
  const { url, headers } = getSupabaseConfig()
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${OBJECT_PATH}`, {
    method: 'GET',
    headers
  })

  if (res.ok) {
    try {
      const parsed = await res.json()
      if (parsed && Array.isArray(parsed.users)) {
        return parsed
      }
    } catch {
      // Fall through to seed
    }
  }

  const seed = createSeedDb()
  await saveDbToSupabase(seed)
  return seed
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  const urlObj = new URL(req.url || '/api/bootstrap', 'https://localhost')
  const pathParam = urlObj.searchParams.get('path')
  const pathname = pathParam
    ? `/api/${pathParam.replace(/^\/+/, '')}`
    : urlObj.pathname

  try {
    const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await readJsonBody(req)
    const result = await handleGatituApi({
      method: req.method || 'GET',
      pathname,
      req,
      body,
      loadDb: loadDbFromSupabase,
      saveDb: saveDbToSupabase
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
