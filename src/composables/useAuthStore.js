import { reactive, computed } from 'vue'
import { POEMS, syncArchivePoems } from '@/data/poems'
import { getCollectionBySlug } from '@/data/collections'

const TOKEN_KEY = 'gatitu_auth_token_v1'
const LOCAL_FALLBACK_KEY = 'gatitu_local_archive_v1'

function loadLocalFallback() {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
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
        passwordPlain: 'Gatitu@2026',
        createdAt: '2026-01-01T00:00:00.000Z'
      }
    ],
    currentUserId: null,
    customPoems: [],
    hiddenSlugs: [],
    featuredOverrides: {}
  }
}

function saveLocalFallback(data) {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(data))
  } catch {}
}

const authState = reactive({
  token: typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) || '' : '',
  user: null,
  poets: [],
  customPoems: [],
  hiddenSlugs: [],
  featuredOverrides: {},
  initialized: false,
  loading: false
})

/**
 * Converts a raw literary manuscript string into structured stanzas & intentional lineation.
 * - Blank lines separate stanzas.
 * - Lines starting with "# " or "[...]" become stanza section headings (for long-form cantos).
 * - Leading spaces (2+ spaces) translate into intentional poetic spatial indentation (indent: 1..3).
 */
export function parseManuscriptToStanzas(rawText, form = 'Free Verse') {
  const normalized = String(rawText || '').replace(/\r\n/g, '\n').trim()
  if (!normalized) return []

  const blocks = normalized.split(/\n\s*\n+/)
  const stanzas = []

  for (const block of blocks) {
    const rawLines = block.split('\n').filter((l) => l.trim().length > 0)
    if (!rawLines.length) continue

    let sectionTitle = ''
    let contentLines = rawLines

    const firstTrimmed = rawLines[0].trim()
    if (
      rawLines.length > 1 &&
      (firstTrimmed.startsWith('# ') || (firstTrimmed.startsWith('[') && firstTrimmed.endsWith(']')))
    ) {
      sectionTitle = firstTrimmed.replace(/^#\s*/, '').replace(/^\[|\]$/g, '').trim()
      contentLines = rawLines.slice(1)
    }

    if (form === 'Prose Poetry') {
      const joined = contentLines.map((l) => l.trim()).join(' ')
      const st = { type: 'prose', lines: [joined] }
      if (sectionTitle) st.sectionTitle = sectionTitle
      stanzas.push(st)
      continue
    }

    const parsedLines = contentLines.map((line) => {
      const leadingSpaces = (line.match(/^\s*/) || [''])[0].length
      const indent = Math.min(3, Math.floor(leadingSpaces / 2))
      const cleanText = line.trim()
      return indent > 0 ? { text: cleanText, indent } : cleanText
    })

    const stanzaObj = {
      lines: parsedLines
    }
    if (form === 'Haiku Sequence') stanzaObj.type = 'haiku'
    if (sectionTitle) stanzaObj.sectionTitle = sectionTitle
    stanzas.push(stanzaObj)
  }

  return stanzas
}

export function stanzasToManuscript(stanzas = []) {
  return stanzas
    .map((s) => {
      const head = s.sectionTitle ? `# ${s.sectionTitle}\n` : ''
      const body = (s.lines || [])
        .map((l) => {
          if (typeof l === 'string') return l
          const pad = '  '.repeat(l.indent || 0)
          return `${pad}${l.text}`
        })
        .join('\n')
      return head + body
    })
    .join('\n\n')
}

async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  if (authState.token) {
    headers.Authorization = `Bearer ${authState.token}`
  }

  const res = await fetch(path, {
    ...options,
    headers
  })

  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('STATIC_FALLBACK')
  }

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || 'Request failed')
  }
  return data
}

function applyArchiveState(payload) {
  authState.customPoems = payload.customPoems || []
  authState.hiddenSlugs = payload.hiddenSlugs || []
  authState.featuredOverrides = payload.featuredOverrides || {}
  if (payload.poets) authState.poets = payload.poets
  syncArchivePoems({
    customPoems: authState.customPoems,
    hiddenSlugs: authState.hiddenSlugs,
    featuredOverrides: authState.featuredOverrides
  })
}

export function useAuthStore() {
  const isAuthenticated = computed(() => Boolean(authState.user))
  const isAdmin = computed(() => authState.user?.role === 'admin')

  const myPoems = computed(() => {
    if (!authState.user) return []
    if (authState.user.role === 'admin') {
      return POEMS.filter((p) => p.author === 'Gatitu Mwangi' || p.authorId === authState.user.id)
    }
    return POEMS.filter((p) => p.authorId === authState.user.id)
  })

  const communityPoems = computed(() => POEMS.filter((p) => p.isCommunityPoem))

  async function bootstrapAuth() {
    if (authState.initialized) return
    try {
      const data = await apiRequest('/api/bootstrap', { method: 'GET' })
      authState.user = data.user || null
      applyArchiveState(data)
    } catch {
      // Static preview fallback
      const local = loadLocalFallback()
      authState.user = local.users.find((u) => u.id === local.currentUserId) || null
      applyArchiveState({
        customPoems: local.customPoems,
        hiddenSlugs: local.hiddenSlugs,
        featuredOverrides: local.featuredOverrides,
        poets: local.users
      })
    } finally {
      authState.initialized = true
    }
  }

  function setSession(token, user) {
    authState.token = token || ''
    authState.user = user || null
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {}
  }

  async function registerPoet({ name, penName, email, password, bio }) {
    authState.loading = true
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, penName, email, password, bio })
      })
      setSession(data.token, data.user)
      authState.initialized = false
      await bootstrapAuth()
      return data.user
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        const local = loadLocalFallback()
        const cleanEmail = String(email || '').trim().toLowerCase()
        if (local.users.some((u) => u.email === cleanEmail)) {
          throw new Error('An account with this email already exists.')
        }
        const newUser = {
          id: `poet-${Date.now()}`,
          name: name.trim(),
          penName: (penName || name).trim(),
          email: cleanEmail,
          role: 'poet',
          bio: bio || 'Contributing poet in the Gatitu Literary Sanctuary.',
          passwordPlain: password,
          createdAt: new Date().toISOString()
        }
        local.users.push(newUser)
        local.currentUserId = newUser.id
        saveLocalFallback(local)
        setSession('local-token', newUser)
        applyArchiveState({ ...local, poets: local.users })
        return newUser
      }
      throw err
    } finally {
      authState.loading = false
    }
  }

  async function login({ identifier, password, requireAdmin = false }) {
    authState.loading = true
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, requireAdmin })
      })
      setSession(data.token, data.user)
      authState.initialized = false
      await bootstrapAuth()
      return data.user
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        const local = loadLocalFallback()
        const idClean = String(identifier || '').trim().toLowerCase()
        const found = local.users.find(
          (u) => u.email === idClean || (u.username && u.username.toLowerCase() === idClean)
        )
        if (!found || found.passwordPlain !== password) {
          throw new Error('Invalid email/username or password.')
        }
        if (requireAdmin && found.role !== 'admin') {
          throw new Error('This account does not have Editorial Admin privileges.')
        }
        local.currentUserId = found.id
        saveLocalFallback(local)
        setSession('local-token', found)
        return found
      }
      throw err
    } finally {
      authState.loading = false
    }
  }

  async function logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' })
    } catch {
      const local = loadLocalFallback()
      local.currentUserId = null
      saveLocalFallback(local)
    }
    setSession('', null)
  }

  async function publishPoem(formPayload) {
    const col = getCollectionBySlug(formPayload.collectionSlug)
    const stanzas = parseManuscriptToStanzas(formPayload.manuscript, formPayload.form)
    if (!stanzas.length) {
      throw new Error('Please write at least one stanza for your poem.')
    }

    const payload = {
      title: formPayload.title,
      author: formPayload.author,
      epigraph: formPayload.epigraph || '',
      collectionSlug: formPayload.collectionSlug,
      collectionTitle: col ? col.title : 'Life and Existence',
      category: col ? col.category : formPayload.category || 'Literature',
      form: formPayload.form || 'Free Verse',
      emotions: formPayload.emotions?.length ? formPayload.emotions : ['Contemplation'],
      themes: formPayload.themes?.length ? formPayload.themes : ['Original Verse'],
      natureElement: formPayload.natureElement || 'Landscapes',
      illustrationMotif: formPayload.illustrationMotif || 'landscape',
      customPaintingDataUrl: formPayload.customPaintingDataUrl || '',
      trackId: formPayload.trackId || (col ? col.defaultTrackId : 'trk-soft-piano-strings'),
      featured: Boolean(formPayload.featured),
      heroPoem: Boolean(formPayload.heroPoem),
      reflectionNote: formPayload.reflectionNote || '',
      stanzas
    }

    try {
      const data = await apiRequest('/api/poems', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
      authState.initialized = false
      await bootstrapAuth()
      return data.poem
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        if (!authState.user) throw new Error('Please sign in to publish a poem.')
        const local = loadLocalFallback()
        const slugBase = String(payload.title)
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-')
        const slug = `${slugBase || 'poem'}-${Date.now().toString(36)}`
        const now = new Date()
        const newPoem = {
          ...payload,
          id: `poem-local-${Date.now()}`,
          slug,
          author:
            authState.user.role === 'admin'
              ? payload.author || 'Gatitu Mwangi'
              : authState.user.penName || authState.user.name,
          authorId: authState.user.id,
          authorRole: authState.user.role,
          isCommunityPoem: authState.user.role !== 'admin',
          date: now.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
          isoDate: now.toISOString().slice(0, 10),
          readingMinutes: Math.max(1, Math.round(stanzas.length * 0.6)),
          openingExcerpt: stanzas[0].lines
            .slice(0, 2)
            .map((l) => (typeof l === 'string' ? l : l.text))
            .join(' / ')
        }
        local.customPoems.unshift(newPoem)
        saveLocalFallback(local)
        applyArchiveState({ ...local, poets: local.users })
        return newPoem
      }
      throw err
    }
  }

  async function updatePoem(slug, formPayload) {
    const stanzas = parseManuscriptToStanzas(formPayload.manuscript, formPayload.form)
    if (!stanzas.length) {
      throw new Error('Please write at least one stanza for your poem.')
    }
    const col = COLLECTIONS.find((c) => c.slug === formPayload.collectionSlug)
    const firstLines = (stanzas[0]?.lines || [])
      .slice(0, 2)
      .map((l) => (typeof l === 'string' ? l : l.text))
      .join(' / ')

    const payload = {
      title: String(formPayload.title || '').trim(),
      author:
        authState.user?.role === 'admin'
          ? String(formPayload.author || 'Gatitu Mwangi').trim()
          : authState.user?.penName || authState.user?.name,
      epigraph: String(formPayload.epigraph || '').trim(),
      collectionSlug: formPayload.collectionSlug,
      collectionTitle: col ? col.title : formPayload.collectionTitle || 'Nature and Seasons',
      form: formPayload.form,
      emotions: Array.isArray(formPayload.emotions) ? formPayload.emotions : [],
      themes: Array.isArray(formPayload.themes) ? formPayload.themes : [],
      natureElement: formPayload.natureElement || (col ? col.natureElement : 'Forests'),
      illustrationMotif: formPayload.illustrationMotif || (col ? col.motif : 'landscape'),
      customPaintingDataUrl: formPayload.customPaintingDataUrl || '',
      trackId: formPayload.trackId || (col ? col.defaultTrackId : 'trk-soft-piano-strings'),
      featured: Boolean(formPayload.featured),
      heroPoem: Boolean(formPayload.heroPoem),
      reflectionNote: String(formPayload.reflectionNote || '').trim(),
      readingMinutes: Math.max(1, Math.round(stanzas.length * 0.6)),
      openingExcerpt: firstLines || String(formPayload.title || '').trim(),
      stanzas
    }

    try {
      const data = await apiRequest(`/api/poems/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      })
      authState.initialized = false
      await bootstrapAuth()
      return data.poem || { ...payload, slug }
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        if (!authState.user) throw new Error('Please sign in to edit a poem.')
        const local = loadLocalFallback()
        if (payload.heroPoem) {
          local.customPoems.forEach((p) => {
            p.heroPoem = false
          })
        }
        const cIdx = local.customPoems.findIndex((p) => p.slug === slug)
        let savedPoem
        if (cIdx >= 0) {
          local.customPoems[cIdx] = {
            ...local.customPoems[cIdx],
            ...payload,
            slug
          }
          savedPoem = local.customPoems[cIdx]
        } else {
          const existingSeed = POEMS.find((p) => p.slug === slug)
          savedPoem = {
            ...(existingSeed || {}),
            ...payload,
            id: existingSeed?.id || slug,
            slug,
            date:
              existingSeed?.date ||
              new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
            isoDate: existingSeed?.isoDate || new Date().toISOString().slice(0, 10),
            isCommunityPoem: false,
            authorRole: 'admin'
          }
          local.customPoems.unshift(savedPoem)
          if (!local.hiddenSlugs.includes(slug)) {
            local.hiddenSlugs.push(slug)
          }
        }
        saveLocalFallback(local)
        applyArchiveState({ ...local, poets: local.users })
        return savedPoem
      }
      throw err
    }
  }

  async function togglePoemFeatured(poem) {
    const nextFeatured = !poem.featured
    try {
      await apiRequest(`/api/poems/${encodeURIComponent(poem.slug)}`, {
        method: 'PUT',
        body: JSON.stringify({ featured: nextFeatured })
      })
      authState.initialized = false
      await bootstrapAuth()
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        const local = loadLocalFallback()
        const cIdx = local.customPoems.findIndex((p) => p.slug === poem.slug)
        if (cIdx >= 0) {
          local.customPoems[cIdx].featured = nextFeatured
        } else {
          local.featuredOverrides[poem.slug] = { featured: nextFeatured }
        }
        saveLocalFallback(local)
        applyArchiveState({ ...local, poets: local.users })
        return
      }
      throw err
    }
  }

  async function deletePoem(slug) {
    try {
      await apiRequest(`/api/poems/${encodeURIComponent(slug)}`, {
        method: 'DELETE'
      })
      authState.initialized = false
      await bootstrapAuth()
    } catch (err) {
      if (err.message === 'STATIC_FALLBACK') {
        const local = loadLocalFallback()
        const idx = local.customPoems.findIndex((p) => p.slug === slug)
        if (idx >= 0) local.customPoems.splice(idx, 1)
        else if (!local.hiddenSlugs.includes(slug)) local.hiddenSlugs.push(slug)
        saveLocalFallback(local)
        applyArchiveState({ ...local, poets: local.users })
        return
      }
      throw err
    }
  }

  return {
    authState,
    isAuthenticated,
    isAdmin,
    myPoems,
    communityPoems,
    bootstrapAuth,
    registerPoet,
    login,
    logout,
    publishPoem,
    updatePoem,
    togglePoemFeatured,
    deletePoem
  }
}
