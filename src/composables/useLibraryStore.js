import { reactive, computed, watch } from 'vue'
import { POEMS } from '@/data/poems'

const SAVED_KEY = 'gatitu_saved_poems_v1'
const NOTES_KEY = 'gatitu_reader_notes_v1'
const READING_PREFS_KEY = 'gatitu_reading_prefs_v1'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const initialPrefs = readJson(READING_PREFS_KEY, {
  surfaceTone: 'paper', // 'paper' | 'sepia' | 'nocturne'
  fontScale: 'normal' // 'normal' | 'large'
})

const store = reactive({
  savedSlugs: readJson(SAVED_KEY, ['what-the-table-remembers', 'grammar-of-the-watershed']),
  readerNotes: readJson(NOTES_KEY, {}),
  isReadingMode: false,
  surfaceTone: initialPrefs.surfaceTone || 'paper',
  fontScale: initialPrefs.fontScale || 'normal',
  isSearchModalOpen: false
})

function applySurfaceTone(tone) {
  if (typeof document === 'undefined') return
  if (tone === 'paper') {
    document.documentElement.removeAttribute('data-surface-tone')
  } else {
    document.documentElement.setAttribute('data-surface-tone', tone)
  }
}

applySurfaceTone(store.surfaceTone)

watch(
  () => [store.surfaceTone, store.fontScale],
  ([tone, scale]) => {
    applySurfaceTone(tone)
    try {
      localStorage.setItem(READING_PREFS_KEY, JSON.stringify({ surfaceTone: tone, fontScale: scale }))
    } catch {}
  }
)

export function useLibraryStore() {
  const savedPoems = computed(() =>
    store.savedSlugs
      .map((slug) => POEMS.find((p) => p.slug === slug))
      .filter(Boolean)
  )

  function isSaved(slug) {
    return store.savedSlugs.includes(slug)
  }

  function toggleSaved(slug) {
    const idx = store.savedSlugs.indexOf(slug)
    if (idx >= 0) {
      store.savedSlugs.splice(idx, 1)
    } else {
      store.savedSlugs.unshift(slug)
    }
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(store.savedSlugs))
    } catch {}
  }

  function getNote(slug) {
    return store.readerNotes[slug] || ''
  }

  function saveNote(slug, text) {
    store.readerNotes[slug] = text
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(store.readerNotes))
    } catch {}
  }

  function setSurfaceTone(tone) {
    store.surfaceTone = tone
  }

  function toggleReadingMode() {
    store.isReadingMode = !store.isReadingMode
  }

  function setFontScale(scale) {
    store.fontScale = scale
  }

  function openSearchModal() {
    store.isSearchModalOpen = true
  }

  function closeSearchModal() {
    store.isSearchModalOpen = false
  }

  return {
    store,
    savedPoems,
    isSaved,
    toggleSaved,
    getNote,
    saveNote,
    setSurfaceTone,
    toggleReadingMode,
    setFontScale,
    openSearchModal,
    closeSearchModal
  }
}
