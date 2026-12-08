<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { POEMS } from '@/data/poems'
import { COLLECTIONS } from '@/data/collections'
import { useLibraryStore } from '@/composables/useLibraryStore'

const router = useRouter()
const { store, closeSearchModal, openSearchModal } = useLibraryStore()

const dialogRef = ref(null)
const inputRef = ref(null)
const query = ref('')
let pressedOutside = false

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return POEMS.slice(0, 5)
  return POEMS.filter((poem) => {
    const titleMatch = poem.title.toLowerCase().includes(q)
    const authorMatch = poem.author.toLowerCase().includes(q)
    const collectionMatch = poem.collectionTitle.toLowerCase().includes(q)
    const themeMatch = poem.themes.some((t) => t.toLowerCase().includes(q))
    const emotionMatch = poem.emotions.some((e) => e.toLowerCase().includes(q))
    const verseMatch = poem.stanzas.some((s) =>
      s.lines.some((l) => (typeof l === 'string' ? l : l.text).toLowerCase().includes(q))
    )
    return titleMatch || authorMatch || collectionMatch || themeMatch || emotionMatch || verseMatch
  }).slice(0, 7)
})

const matchingCollections = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return COLLECTIONS.slice(0, 4)
  return COLLECTIONS.filter(
    (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
  ).slice(0, 4)
})

watch(
  () => store.isSearchModalOpen,
  (isOpen) => {
    const dlg = dialogRef.value
    if (!dlg) return
    if (isOpen && !dlg.open) {
      dlg.showModal()
      requestAnimationFrame(() => inputRef.value?.focus())
    } else if (!isOpen && dlg.open) {
      dlg.close()
    }
  }
)

function onDialogClose() {
  if (dialogRef.value) dialogRef.value.returnValue = ''
  closeSearchModal()
}

// Safari progressive enhancement fallback for closedby="any" light dismiss
function isOutsideDialog(e) {
  const dlg = dialogRef.value
  if (!dlg) return false
  const r = dlg.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}

function onPointerDown(e) {
  pressedOutside = isOutsideDialog(e)
}

function onPointerUp(e) {
  if (pressedOutside && isOutsideDialog(e)) {
    dialogRef.value?.close()
  }
}

function navigateTo(path) {
  dialogRef.value?.close()
  router.push(path)
}

function openFullSearch() {
  const q = query.value.trim()
  dialogRef.value?.close()
  router.push(q ? { path: '/search', query: { q } } : '/search')
}

function onGlobalKeydown(e) {
  const tag = document.activeElement?.tagName
  const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    openSearchModal()
  } else if (e.key === '/' && !isInput && !store.isSearchModalOpen) {
    e.preventDefault()
    openSearchModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <dialog
    ref="dialogRef"
    class="search-dialog"
    closedby="any"
    aria-labelledby="quick-search-heading"
    @close="onDialogClose"
    @pointerdown="onPointerDown"
    @pointerup="onPointerUp"
  >
    <div class="dialog-body">
      <div class="dialog-header">
        <h1 id="quick-search-heading" class="dialog-title">Search the Literary Archive</h1>
        <form method="dialog">
          <button type="submit" value="close" class="close-btn" aria-label="Close search dialog">
            Esc
          </button>
        </form>
      </div>

      <div class="search-field-wrap">
        <label for="quick-search-input" class="visually-hidden">
          Search poems by verse, theme, emotion, or nature element
        </label>
        <input
          id="quick-search-input"
          ref="inputRef"
          v-model="query"
          type="search"
          placeholder="Search a phrase, emotion, tree, season, or poet…"
          class="search-input"
          autofocus
          @keydown.enter.prevent="results[0] ? navigateTo(`/poem/${results[0].slug}`) : openFullSearch()"
        />
      </div>

      <div class="dialog-results">
        <div class="result-section">
          <span class="eyebrow">{{ query ? 'Matching Poems' : 'Curated Selections' }}</span>
          <ul v-if="results.length" class="result-list" role="list">
            <li v-for="poem in results" :key="poem.slug">
              <button
                type="button"
                class="result-item"
                @click="navigateTo(`/poem/${poem.slug}`)"
              >
                <div>
                  <span class="res-title">{{ poem.title }}</span>
                  <span class="res-meta">{{ poem.author }} · {{ poem.collectionTitle }}</span>
                </div>
                <span class="res-form">{{ poem.form }}</span>
              </button>
            </li>
          </ul>
          <p v-else class="empty-msg">No verses matched “{{ query }}”.</p>
        </div>

        <div v-if="matchingCollections.length" class="result-section">
          <span class="eyebrow">Collections</span>
          <div class="collection-pills">
            <button
              v-for="col in matchingCollections"
              :key="col.slug"
              type="button"
              class="pill-tag"
              @click="navigateTo(`/collections/${col.slug}`)"
            >
              {{ col.roman }}. {{ col.title }}
            </button>
          </div>
        </div>
      </div>

      <div class="dialog-footer">
        <button type="button" class="full-search-link" @click="openFullSearch">
          Open Full Search &amp; Verse Concordance →
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="scss">
.search-dialog {
  width: min(44rem, calc(100vw - 2rem));
  max-block-size: min(82dvh, 42rem);
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--paper-elevated);
  color: var(--ink-primary);
  box-shadow: 0 28px 70px rgba(15, 20, 17, 0.28);
}

.dialog-body {
  padding: 1.5rem 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.dialog-title {
  font-size: 1.4rem;
}

.close-btn {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--border-hairline);
  border-radius: 6px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 0.72rem;
}

.search-input {
  width: 100%;
  padding: 0.9rem 1.1rem;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--paper-bg);
  color: var(--ink-primary);
  font-family: var(--font-verse);
  font-size: 1.1rem;

  &::placeholder {
    color: var(--ink-muted);
  }
}

.dialog-results {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  overflow-y: auto;
  max-block-size: 46dvh;
}

.result-list {
  list-style: none;
  margin: 0.55rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}

.result-item {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  text-align: left;
  padding: 0.65rem 0.75rem;
  border: 0;
  border-block-end: 1px solid var(--border-hairline);
  background: transparent;
  color: var(--ink-primary);
  border-radius: 6px;
  transition: background-color 0.2s ease;

  &:hover {
    background: var(--paper-warm);
  }

  .res-title {
    display: block;
    font-family: var(--font-display);
    font-size: 1.22rem;
    font-weight: 500;
  }

  .res-meta {
    font-size: 0.78rem;
    color: var(--ink-muted);
  }

  .res-form {
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-muted);
    white-space: nowrap;
  }
}

.collection-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-block-start: 0.55rem;
}

.empty-msg {
  margin-block-start: 0.5rem;
  font-family: var(--font-verse);
  font-style: italic;
  color: var(--ink-muted);
}

.dialog-footer {
  padding-block-start: 0.75rem;
  border-block-start: 1px solid var(--border-hairline);
  display: flex;
  justify-content: flex-end;
}

.full-search-link {
  border: 0;
  background: transparent;
  color: var(--forest-canopy);
  font-size: 0.82rem;
  font-weight: 500;
  letter-spacing: 0.04em;

  &:hover {
    text-decoration: underline;
  }
}

[data-surface-tone='nocturne'] .full-search-link {
  color: #9CC0A7;
}
</style>
